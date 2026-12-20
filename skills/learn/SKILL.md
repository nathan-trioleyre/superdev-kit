---
name: learn
description: Brings back into the kit the durable lessons learned on a project (the "Lessons" section of CLAUDE.md, repeated corrections): practice sheet, CLAUDE.md template or guide. Run when a lesson would help other projects, not only this one.
disable-model-invocation: true
---

# /learn: let the kit benefit from what this project learned

A project accumulates lessons: mistakes Claude repeated, pitfalls discovered. Some only apply to this project and stay there. Others apply to every project of the same stack: they deserve to enter the kit.

## Rule for writing into the kit

See `${CLAUDE_SKILL_DIR}/../../docs/kit-writing-rule.md`: it says where to write (in the kit if the session is in its repository, otherwise `docs/practice-sheet-<stack>.md` or `docs/lessons-for-the-kit.md` in the project). For a lesson that is not a sheet, the proposed text goes in the project's `docs/lessons-for-the-kit.md` until the session is in the kit's repository; `/update-practices docs/lessons-for-the-kit.md` then integrates it from the kit's repository.

## Step 1: gather the lessons

Read three sources:

1. the `## Lessons` section of the project's `CLAUDE.md`, format `- [YYYY-MM-DD] Rule — Cause`;
2. Claude Code's **auto memory** of the project, where most corrections end up today: `~/.claude/projects/<project>/memory/`, where `<project>` is the project's absolute path with `:`, `/` and `\` replaced by `-` (`/memory` shows the folder if it is elsewhere). Read its `MEMORY.md` index, then the entries of type `feedback` (corrections and confirmed ways of working) and `project`. If the folder does not exist, skip it;
3. the repeated corrections the user mentions.

Auto memory is personal: carry over only the rule and its cause, never a name, an email address, a client or any private detail.

## Step 2: sort

For each lesson, ask: **would it help in another project of the same stack?** If not, it stays in this project. If so, propose its destination with the **exact text** to write:

| Destination | When |
|---|---|
| `practices/<stack>/practices.md` (or a `general/` sheet) | a practice of the stack, tagged `[tool]` or `[judgment]` |
| `skills/configure-project/templates/CLAUDE.md.template` | the `CLAUDE.md` template must change |
| `docs/guide/` | a practice of working with Claude |

A practice without an official source does not enter a sheet: propose `/update-practices` to source it first.

## Step 3: write

After the user has chosen the lessons to bring back, apply the writing rule (a sheet bullet goes through its independent verification), run `npm run check` for a sheet, and let the user commit.
