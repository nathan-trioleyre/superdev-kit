#!/usr/bin/env node
// SessionStart hook: give Claude the handover note left by /handover, if there is one.
//
// Usage in .claude/settings.json:
//   node "$CLAUDE_PROJECT_DIR/.claude/hooks/handover.mjs"
//
// What the hook prints on stdout is added to the session context.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const dir = process.env.CLAUDE_PROJECT_DIR;
const root = resolve(dir === undefined || dir === "" ? "." : dir);
const note = resolve(root, ".claude", "handover.md");
if (existsSync(note)) {
  const text = readFileSync(note, "utf8").trim();
  process.stdout.write(`Handover note (.claude/handover.md):\n\n${text}\n`);
}
