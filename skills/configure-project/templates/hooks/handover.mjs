#!/usr/bin/env node
// SessionStart hook: give Claude the handover note left by /handover, if there is one.
//
// Usage in .claude/settings.json (exec form, no shell, same line on every system), with the
// matcher "startup|clear" so that a resumed or compacted session does not receive it again:
//   {"matcher": "startup|clear", "hooks": [{"type": "command", "command": "node",
//    "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/handover.mjs"]}]}
//
// What the hook prints on stdout is added to the session context. The note's date is given so
// that Claude can tell an old note from a fresh one.
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

const MS_PER_DAY = 86_400_000;
const OLD_AFTER_DAYS = 7;

const dir = process.env.CLAUDE_PROJECT_DIR;
const root = resolve(dir === undefined || dir === "" ? "." : dir);
const note = resolve(root, ".claude", "handover.md");
if (existsSync(note)) {
  const text = readFileSync(note, "utf8").trim();
  const written = statSync(note).mtime;
  const days = Math.floor((Date.now() - written.getTime()) / MS_PER_DAY);
  const age =
    days > OLD_AFTER_DAYS
      ? `, ${String(days)} days ago: check it against the current state before relying on it`
      : "";
  const date = written.toISOString().slice(0, 16).replace("T", " ");
  process.stdout.write(
    `Handover note (.claude/handover.md, written ${date} UTC${age}):\n\n${text}\n`,
  );
}
