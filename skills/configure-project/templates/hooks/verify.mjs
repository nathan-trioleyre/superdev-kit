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

const command = process.argv.slice(2);
if (command.length === 0) {
  process.stderr.write("verify: verification command missing\n");
  process.exit(0);
}
const root = resolve(process.env.CLAUDE_PROJECT_DIR || ".");
// On Windows, npx and friends are .cmd files: they need a shell, so every part is quoted.
const windows = process.platform === "win32";
const quote = (part) => (windows ? `"${part}"` : part);
const result = spawnSync(quote(command[0]), command.slice(1).map(quote), {
  cwd: root,
  stdio: ["ignore", process.stderr, process.stderr],
  shell: windows,
});
if (result.error) {
  process.stderr.write(`verify: command not found: ${command[0]}\n`);
  process.exit(0);
}
if (result.status !== 0) {
  process.stdout.write("Verification failed: see the details above.\n");
  process.exit(2);
}
process.exit(0);
