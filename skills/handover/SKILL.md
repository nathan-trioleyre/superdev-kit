---
name: handover
description: Writes a short handover note in .claude/handover.md before /clear, /compact or the end of a session, to resume the work cleanly later. Use when the user types /handover or wants to take a break.
disable-model-invocation: true
argument-hint: "[optional goal or next step]"
---

# /handover: save the session state in .claude/handover.md

1. Run `git status -sb` and `git branch --show-current`.
2. **Overwrite** `.claude/handover.md` (create `.claude/` if needed) with 40 lines at most:
   - `## Objective`: what this work is for (include `$ARGUMENTS` if given);
   - `## Done`: what is finished;
   - `## In progress`: the current task and its exact state;
   - `## Next steps`: ordered, concrete actions;
   - `## Pitfalls`: blockers, failing checks, workarounds, decisions to remember;
   - `## Branch`: the branch name and the state of the uncommitted changes.
3. The file is never committed. Check that git ignores it (`git check-ignore .claude/handover.md`); otherwise, with the user's agreement, add the line `.claude/handover.md` to `.git/info/exclude`.
4. Show the note and tell the user they can `/clear` safely. If a pitfall is durable, suggest `/superdev-kit:learn`.
5. At the start of the next session, the `SessionStart` hook proposed by `/superdev-kit:configure-project` injects the note into the context, if it was set up. Without that hook, read it by hand. Difference with `/resume` and `--continue`: those reopen a whole conversation (so its noise); the note keeps only the essentials, and stays readable in a fresh session after `/clear`.
