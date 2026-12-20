---
name: audit-practices
argument-hint: "[diff [<ref>]]"
description: Audits the project's practices against the official best practices of its stack and against general principles (SOLID, database, security, tests, API, dependencies, personal data, observability, accessibility), then produces a prioritized gap report with evidence. Use to bring an old or heterogeneous project back in shape, when asked to audit practices, code quality or technical debt, or, with `diff`, to review the changes of a task or branch against the practices before merging.
---

# /audit-practices: measure the gap to best practices

You compare the project's code with the kit's practice sheets, you return a prioritized report, then you help put each fix in the right place. **You change nothing in the code during the audit.**

## Diff mode: `/audit-practices diff [<ref>]`

`$ARGUMENTS` starting with `diff` reviews only the changes, for a reviewer (a person or a subagent of any workflow) to call at the end of a task or feature. Without it, run the full audit below.

- **Scope**: `git diff <ref>` plus the untracked files; `<ref>` defaults to the merge-base with the main branch, else `HEAD`. Load the sheets of the stacks the changed files belong to (step 1, items 1 to 3; in item 2, report an old sheet in one line instead of proposing `/update-practices`) and the relevant general sheets. If the changed files include `.github/workflows/` or `.gitlab-ci.yml`, also load the CI sheet of the platform they belong to.
- **Check**: each `[judgment]` practice against the changed lines only; a gap outside the changes is not reported. The `[tool]` practices are the linter's job. Each gap gives `file:line`, the practice, its source and a severity (Critical, Important, Minor); an observation outside the sheets has no severity.
- **Output**: a summary in the conversation, Critical and Important first, each with the fix to make. "No gap" is a valid, short answer, but on an empty diff say "no changes since <ref>", not "no gap". On the main branch, pass the base commit of the task (`diff <sha>`): the default reference is then `HEAD` and the diff is empty. On a large diff, delegate the search to `superdev-kit:practices-explorer` if you can launch agents; otherwise search inline and say the review covers a sample.
- **In diff mode, write nothing and ask nothing**: no report, no rules file, no sheet, no cleanup proposal; a stack without a sheet is reported in one line. A subagent can call it with nobody to answer.

## Principles

- No evidence, no gap: each gap cites `file:line` and a number of occurrences.
- Invent no practice: only those of the sheets count. An observation outside the sheets goes under "Other observations", without severity.
- (full audit) The report is written without asking; any change to the project (linter, rules) needs the user's agreement.

## Step 1: identify and load the sheets

1. Find all the stacks and their major version in the manifests, then read `${CLAUDE_SKILL_DIR}/../../practices/detection.md`: it says which project marker loads which sheet (do not guess). For each stack, read `${CLAUDE_SKILL_DIR}/../../practices/<stack>/practices.md`, then the version sheet of the exact major (`versions/<major>.md`) and each version sheet of a lower major whose text says "and later": they stay valid for the following versions (a Next.js 16 project loads `16.md` and `15.md`, an Angular 22 project loads `22.md` and `21.md`).
2. A sheet whose `last_verified` is more than 90 days old is **old**: report it and propose `/update-practices`, then continue.
3. Choose among `${CLAUDE_SKILL_DIR}/../../practices/general/*.md` the relevant sheets from the second table of `detection.md`, saying which ones and why.
4. **Stack without a sheet**: look for the best practices in the official documentation (WebSearch, WebFetch) for this project, write a sheet in the kit's format (frontmatter `stack`, `sources`, `last_verified`, a "Defaults (new project)" section of 3 to 5 bullets, a "Practices" section of at most 20 bullets tagged `[tool]` or `[judgment]`, official sources only), have it verified independently, then save it, following the rule below.
5. **CI**: read `${CLAUDE_SKILL_DIR}/../../practices/github-actions/practices.md` if `.github/workflows/` exists, and `${CLAUDE_SKILL_DIR}/../../practices/gitlab-ci/practices.md` if `.gitlab-ci.yml` exists (both if both exist).

### Rule for writing into the kit

See `${CLAUDE_SKILL_DIR}/../../docs/kit-writing-rule.md`: it says where to write (in the kit if the session is in its repository, otherwise `docs/practice-sheet-<stack>.md` or `docs/lessons-for-the-kit.md` in the project).

## Step 2: compare the code with the practices

For each practice of the loaded sheets:

- **`[tool]`**: check whether the linter rule is active in the project's configuration, then whether the code complies. Run the project's linter only if it exists and its command is already allowed; otherwise search the code.
- **`[judgment]`**: look for counter-examples (Grep), then read a representative sample of files. Do not read the whole repository.
- **Editor and CI**: does the project's editor (`.vscode/`, `.idea/`, `*.sln` or `*.slnx`) apply the rules of the project's tool, without a competing checker (for example Pylance's type checking next to mypy)? Does the CI run the same "verify" command as locally? A gap is classed Important.
- On a large repository, delegate the search for occurrences to the `superdev-kit:practices-explorer` agent (read-only, light model; pass it the practices and the folder, at most 3 agents at a time), and say the audit covers a sample.

For each gap note: the evidence (`file:line`), the number of occurrences, the source (the sheet's URL), the effort to fix (S, M or L) and the severity:

| Severity | Meaning |
|---|---|
| Critical | security risk, data loss risk or probable bug (SQL built by concatenation, missing transaction…) |
| Important | debt that grows or slows maintenance |
| Minor | convention or comfort |

## Step 3: write the report

Create `docs/practices-audit-YYYY-MM-DD.md` in the project (create `docs/` if needed), written in the project's language:

```markdown
# Practices audit: <project>, YYYY-MM-DD

Stacks: <stack> <version>. Sheets used: <list>. Scope: <whole repository | sample of N files>.

## Critical
| Practice | Gap | Evidence | Effort | Source |
|---|---|---|---|---|

## Important
(same table)

## Minor
(same table)

## Evolution since <date of the previous report>
<fixed, new, still present; section omitted without a previous report>

## Practices followed
<short list>

## Old or missing sheets
<list>

## Other observations
<list, without severity>
```

If an older `docs/practices-audit-*.md` report exists, read it and fill in the "Evolution" section: a gap already present is "still present", a gap that disappeared is "fixed", the others are "new". For each "fixed" gap whose practice has a line in the `<stack>.md` or `general.md` files the audit wrote (never a `practices-*.md` file or a team rule), propose to delete that line (and the file once it is empty): the rule only existed so that Claude would not copy the old pattern, and it now costs context for nothing.

Then present a summary: the number of gaps per severity and the three most urgent.

## Step 4: put each practice in the right place

Propose, with agreement for each change:

- **`[tool]` in gap**: enable the rule in the project's linter configuration, written from the sheet and the tool's official documentation, so the machine checks it at no cost. If the project has neither linter nor formatter, it is an important gap in the report: cite the tool the sheet recommends and its official documentation, and propose to install and configure it (with agreement).
- **`[judgment]` that the code contradicts**: write it in `.claude/rules/<stack>.md`, with a targeted `paths:`, so Claude does not copy the bad pattern present in the code. The rule stays until the code is brought up to standard, then is deleted. One line per practice, with the right form to follow:
  ```markdown
  ---
  paths:
    - "src/**/*.py"
  ---
  - Do not imitate the mutable default arguments already present: use `None` and create the object inside the function.
  ```
- **Practice already followed**: nothing. Claude sees it in the code.

The `practices-*.md` files belong to `/configure-project`: the audit neither writes nor deletes them. Its own rules stay in `<stack>.md` and `general.md`.

**Multi-stack project**: one rules file per stack, with `paths:` that do not overlap (for example `src/app/**` for Angular and `api/**` for C#). When two sheets target the same files (a framework and `typescript`, for example Angular and TypeScript), write a single rules file, named after the framework, that covers both. The `[judgment]` practices of the general sheets (`security`, `database`…) go in `.claude/rules/general.md`, with `paths:` limited to the files concerned.

## Step 5: what comes next

Propose to continue with `superpowers:writing-plans` to plan the fixes from the report, critical gaps first. The fixes are then made in small tested changes, and any global reformat in a separate commit.
