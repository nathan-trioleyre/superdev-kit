#!/usr/bin/env node
// Stop hook: run the project's "verify" command; a failure sends Claude back to work.
//
// Usage in .claude/settings.json:
//   node "$CLAUDE_PROJECT_DIR/.claude/hooks/verify.mjs" npm test
//
// The detail goes to stderr (Claude receives it). A line on stdout keeps a failure whose
// message contains "No such file" from being taken for a missing script. Exit code 2 blocks.
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const [program, ...args] = process.argv.slice(2);
if (program === undefined) {
  process.stderr.write("verify: verification command missing\n");
  process.exit(0);
}

const dir = process.env.CLAUDE_PROJECT_DIR;
const root = resolve(dir === undefined || dir === "" ? "." : dir);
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
if (result.status !== 0) {
  process.stdout.write("Verification failed: see the details above.\n");
  process.exit(2);
}
process.exit(0);
