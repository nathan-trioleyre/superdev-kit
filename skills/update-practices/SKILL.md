---
name: update-practices
description: Updates, creates or integrates a practice sheet of the kit by rereading the official sources of the stack (new version, deprecated tool, changed command, new recommendation). Run when a sheet is old, for a stack without a sheet, or to integrate a sheet written in another project.
disable-model-invocation: true
argument-hint: "[stack | all | path of a sheet or of docs/lessons-for-the-kit.md]"
---

# /update-practices: keep the practice library up to date

The library is in `practices/`: one sheet per stack (`practices/<stack>/practices.md`), version sheets (`versions/<major>.md`) and general sheets (`practices/general/`). A sheet is a **piece of research paid for once** and reused by every project: it must be sourced and exact.

## Rules

- Never a sheet without an official source, and never saved before the independent verification of the writing rule (a fresh `superdev-kit:practices-verifier` agent confirms each bullet). Keep only findings confirmed by an official source; without reliable confirmation, change nothing.
- Write nothing into the installed plugin's folder: see the writing rule below.
- Sheets are written in English (they are read by Claude); the guide, README and changelog stay in French.

### Rule for writing into the kit

See `${CLAUDE_SKILL_DIR}/../../docs/kit-writing-rule.md`: it says where to write (in the kit if the session is in its repository, otherwise `docs/practice-sheet-<stack>.md` or `docs/lessons-for-the-kit.md` in the project).

## Step 1: choose the target

`$ARGUMENTS` can be a stack name, `all`, or the path of a sheet that comes from another project. If it is empty, list the sheets with their `last_verified` and ask which one to process. With `all`, process the sheets older than 90 days first, then ask about the others.

## Step 2: reread the sources

For each targeted sheet:

1. Read the sheet and its `versions/*.md` files: in the kit's repository they are in `practices/`; elsewhere, in `${CLAUDE_SKILL_DIR}/../../practices/`, read-only.
2. Open each URL of `sources` and make at least one targeted search for news: new major version, deprecated or replaced tool, changed command or option, new official recommendation.
3. Compare with the sheet.

**Sheet that comes from another project** (`docs/practice-sheet-<stack>.md`): reopen its sources to check each claim, check the format, then merge it with the stack's existing sheet, or create the sheet if it does not exist.

**Lessons that come from another project** (`docs/lessons-for-the-kit.md`, written by `/learn`): for each lesson, check its sources, propose its destination (practice sheet, `CLAUDE.md` template or guide) and write it in the kit after the independent verification.

**Stack without a sheet**: search the official documentation, then write the sheet in the format below.

## Step 3: verify independently

List the changes line by line: **added, modified or removed**, the reason in one sentence, and the source (URL). Then run the independent verification of the writing rule on the resulting sheet, and drop or rewrite what it does not confirm. If there is nothing to change, say so: the only update is then the verification date. The user sees the summary and can still refuse a change, but no line-by-line agreement is awaited.

## Step 4: write

Once the verification passes, apply the writing rule, set `last_verified` to today's date, add the new sources, then, in the kit's repository, run `npm run check` and fix what it reports.

## Sheet format

```markdown
---
stack: angular
sources:
  - https://angular.dev/style-guide
last_verified: 2026-11-28
---
## Defaults (new project)
- Package manager: `npm` (`npm ci`)

## Practices
- [tool] No `any`: rule `@typescript-eslint/no-explicit-any`.
- [judgment] No logic in templates: derived state in `computed` or pipes.
```

- **Defaults (new project)**: 3 to 5 bullets, the tooling decisions for an empty project.
- **Practices**: at most 20 bullets, concrete and verifiable. `[tool]` when a linter can check it (cite the tool and the rule between backticks), `[judgment]` when the code has to be read.
- `versions/<major>.md`: frontmatter `stack`, `version`, `sources`, `last_verified`, no "Defaults" section, at most 8 bullets, only what changes for this version (see the guide, chapter 6, "Les fiches de version").
- `practices/general/<theme>.md`: frontmatter `theme` instead of `stack`, no "Defaults" section.
