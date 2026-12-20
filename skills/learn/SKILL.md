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

Read the `## Lessons` section of the project's `CLAUDE.md`, format `- [YYYY-MM-DD] Rule — Cause`, and the repeated corrections the user mentions.

## Step 2: sort

For each lesson, ask: **would it help in another project of the same stack?** If not, it stays in this project. If so, propose its destination with the **exact text** to write:

| Destination | When |
|---|---|
| `practices/<stack>/practices.md` (or a `general/` sheet) | a practice of the stack, tagged `[tool]` or `[judgment]` |
| `skills/configure-project/templates/CLAUDE.md.template` | the `CLAUDE.md` template must change |
| `docs/guide/` | a practice of working with Claude |

A practice without an official source does not enter a sheet: propose `/update-practices` to source it first.

## Step 3: write

After agreement, apply the writing rule, run `python tools/check.py` for a sheet, and let the user review and commit.
