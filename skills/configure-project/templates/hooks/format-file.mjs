#!/usr/bin/env node
// PostToolUse hook: format only the file Claude has just written.
//
// Usage in .claude/settings.json (the file path is appended to the command):
//   node "$CLAUDE_PROJECT_DIR/.claude/hooks/format-file.mjs" npx prettier --write
//
// A formatter failure never blocks Claude: the message goes to stderr, the exit code stays 0.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";

const command = process.argv.slice(2);
if (command.length === 0) {
  process.stderr.write("format-file: formatter command missing\n");
  process.exit(0);
}
let file;
try {
  file = JSON.parse(readFileSync(0, "utf8"))?.tool_input?.file_path;
} catch {
  process.exit(0);
}
if (typeof file !== "string" || file === "") process.exit(0);
const root = resolve(process.env.CLAUDE_PROJECT_DIR || ".");
const path = isAbsolute(file) ? file : resolve(root, file);
if (!existsSync(path) || !statSync(path).isFile()) process.exit(0);

const windows = process.platform === "win32";
// On Windows, npx and friends are .cmd files: they need a shell, so every part is quoted.
const quote = (part) => (windows ? `"${part}"` : part);
spawnSync(quote(command[0]), [...command.slice(1), path].map(quote), {
  cwd: root,
  stdio: ["ignore", "inherit", "inherit"],
  shell: windows,
});
process.exit(0);
