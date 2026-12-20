#!/usr/bin/env node
// Stop hook: run the project's "verify" command; a failure sends Claude back to work once.
//
// Usage in .claude/settings.json (exec form, no shell, same line on every system):
//   {"type": "command", "command": "node",
//    "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/verify.mjs", "npm", "test"], "timeout": 120}
//
// To save tokens:
// - nothing changed in the working tree since the last passing run (same commit, same diff, same
//   untracked files): the command is not run again;
// - Claude was already sent back by a Stop hook in this turn (`stop_hook_active`) and the check
//   still fails: the hook does not block a second time, it warns the user instead.
// The detail goes to stderr (Claude receives it on a block). A line on stdout keeps a failure whose
// message contains "No such file" from being taken for a missing script. Exit code 2 blocks.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const STATE_FILE = "superdev-verify-pass";

/**
 * True if the hook input says a Stop hook already sent Claude back in this turn.
 * @returns {boolean}
 */
function alreadyContinued() {
  try {
    /** @type {unknown} */
    const payload = JSON.parse(readFileSync(0, "utf8"));
    return (
      typeof payload === "object" &&
      payload !== null &&
      "stop_hook_active" in payload &&
      payload.stop_hook_active === true
    );
  } catch {
    return false;
  }
}

/**
 * Output of a git command run at the root, or undefined if it fails.
 * @param {string} root
 * @param {string[]} args
 * @returns {string | undefined}
 */
function git(root, args) {
  const result = spawnSync("git", args, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
  });
  return result.status === 0 ? result.stdout : undefined;
}

/**
 * Fingerprint of the working tree (commit, diff, untracked files) and of the command, with the
 * file that keeps the last passing one; undefined outside a git repository.
 * @param {string} root
 * @param {string[]} command
 * @returns {{ hash: string, file: string } | undefined}
 */
function fingerprint(root, command) {
  const gitDir = git(root, ["rev-parse", "--absolute-git-dir"])?.trim();
  const status = git(root, ["status", "--porcelain=v1", "-z", "--untracked-files=all"]);
  if (gitDir === undefined || status === undefined) return undefined;
  const hash = createHash("sha256");
  hash.update(JSON.stringify(command));
  hash.update(git(root, ["rev-parse", "HEAD"]) ?? "no commit");
  hash.update(status);
  hash.update(git(root, ["diff", "HEAD", "--binary"]) ?? git(root, ["diff", "--binary"]) ?? "");
  for (const entry of status.split("\0")) {
    if (!entry.startsWith("?? ")) continue;
    try {
      const info = statSync(resolve(root, entry.slice(3)));
      hash.update(`${entry}:${String(info.size)}:${String(info.mtimeMs)}`);
    } catch {
      hash.update(entry);
    }
  }
  return { hash: hash.digest("hex"), file: resolve(gitDir, STATE_FILE) };
}

/**
 * The fingerprint of the last passing run, if any.
 * @param {string} file
 * @returns {string | undefined}
 */
function lastPass(file) {
  try {
    return readFileSync(file, "utf8").trim();
  } catch {
    return undefined;
  }
}

const command = process.argv.slice(2);
const [program, ...args] = command;
if (program === undefined) {
  process.stderr.write("verify: verification command missing\n");
  process.exit(0);
}

const continued = alreadyContinued();
const dir = process.env.CLAUDE_PROJECT_DIR;
const root = resolve(dir === undefined || dir === "" ? "." : dir);
const state = fingerprint(root, command);
if (state !== undefined && lastPass(state.file) === state.hash) process.exit(0);

// On Windows, npx and friends are .cmd files: they need a shell, so every part is quoted.
const windows = process.platform === "win32";
/** @param {string} part */
const quote = (part) => (windows ? `"${part}"` : part);
const result = spawnSync(quote(program), args.map(quote), {
  cwd: root,
  stdio: ["ignore", process.stderr, process.stderr],
  shell: windows,
});
if (result.error !== undefined) {
  process.stderr.write(`verify: command not found: ${program}\n`);
  process.exit(0);
}
if (result.status === 0) {
  if (state !== undefined) writeFileSync(state.file, `${state.hash}\n`);
  process.exit(0);
}
if (state !== undefined) rmSync(state.file, { force: true });
if (continued) {
  // Second failure in the same turn: hand over to the user rather than loop on tokens.
  const message = `Verification still fails after one more attempt: ${command.join(" ")}`;
  process.stdout.write(`${JSON.stringify({ systemMessage: message })}\n`);
  process.exit(0);
}
process.stdout.write("Verification failed: see the details above.\n");
process.exit(2);
