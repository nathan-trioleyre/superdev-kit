#!/usr/bin/env node
// PostToolUse hook: format only the file Claude has just written.
//
// Usage in .claude/settings.json (exec form, no shell, same line on every system; the file path
// is appended to the command):
//   {"type": "command", "command": "node",
//    "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/format-file.mjs", "npx", "prettier", "--write"]}
//
// A formatter failure never blocks Claude: the message goes to stderr, the exit code stays 0.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";

/**
 * The path of the file the tool call wrote, if the hook input carries one.
 * @param {unknown} payload The parsed JSON input of the hook.
 * @returns {string | undefined}
 */
function editedFile(payload) {
  if (typeof payload !== "object" || payload === null || !("tool_input" in payload)) {
    return undefined;
  }
  const input = payload.tool_input;
  if (typeof input !== "object" || input === null || !("file_path" in input)) return undefined;
  const file = input.file_path;
  return typeof file === "string" && file !== "" ? file : undefined;
}

/**
 * The project root, from CLAUDE_PROJECT_DIR (the current folder if it is not set).
 * @returns {string}
 */
function projectRoot() {
  const dir = process.env.CLAUDE_PROJECT_DIR;
  return resolve(dir === undefined || dir === "" ? "." : dir);
}

const [program, ...args] = process.argv.slice(2);
if (program === undefined) {
  process.stderr.write("format-file: formatter command missing\n");
  process.exit(0);
}

/** @type {unknown} */
let payload;
try {
  payload = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0);
}
const file = editedFile(payload);
if (file === undefined) process.exit(0);

const root = projectRoot();
const path = isAbsolute(file) ? file : resolve(root, file);
if (!existsSync(path) || !statSync(path).isFile()) process.exit(0);

const windows = process.platform === "win32";
// On Windows, npx and friends are .cmd files: they need a shell, so every part is quoted.
/** @param {string} part */
const quote = (part) => (windows ? `"${part}"` : part);
spawnSync(quote(program), [...args, path].map(quote), {
  cwd: root,
  stdio: ["ignore", "inherit", "inherit"],
  shell: windows,
});
process.exit(0);
