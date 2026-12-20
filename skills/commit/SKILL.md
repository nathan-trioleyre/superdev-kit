---
name: commit
description: Stages, checks and creates a clean commit following the project's git conventions (Conventional Commits by default). Use when the user types /commit or asks to commit changes.
disable-model-invocation: true
argument-hint: "[optional hint or message]"
---

# /commit: clean, checked commits that follow the conventions

## Step 1: examine the state and the conventions

1. Run `git status -sb`, `git diff --stat` and `git log -n 10 --oneline`.
2. Read `CLAUDE.md` (and `CLAUDE.local.md` if it exists) for the project's git rules: message format, language, allowed types and scopes, branch policy.
3. If the project defines no convention, follow **Conventional Commits 1.0.0** (`https://www.conventionalcommits.org/en/v1.0.0/`):
   - header `<type>[optional scope][!]: <description>`, in the imperative, 72 characters at most, no final period;
   - types: `feat` (new feature), `fix` (bug fix), `build`, `chore`, `ci`, `docs`, `perf`, `refactor`, `revert`, `style`, `test`;
   - breaking change: `!` before the colon (`feat(api)!: remove v1`) or a `BREAKING CHANGE: <explanation>` footer;
   - optional body after a blank line (explain the *why*, not the *what*); optional footers (`Refs: #123`).

## Step 2: safety and scope

- **Never stage secrets or local artifacts**: `.env*` (except `.env.example`, `.env.template`, `.env.sample`), `*.pem`, `*.key`, `credentials*`, `*.bak`, `.claude/handover.md`.
- **Look at untracked files**: stage those that belong to the change, report the others.
- **One logical change per commit**: if the working tree mixes unrelated changes, split them into several commits.
- **Targeted checks, not the full verification**: run the tests of the modified files (the targeted test command in `CLAUDE.md`, if there is one) and the linter on those files only. Skip for plain documentation or comment changes. The full "verify" command runs before pushing or opening a merge request.

## Step 3: stage and commit

1. Propose the files to stage and the commit message (taking `$ARGUMENTS` into account if given).
2. Stage explicitly (`git add <paths>`), then run `git commit -m "<message>"`.
3. Never run `git push` without an explicit request from the user.
4. Never amend or rewrite a commit already pushed: make a new commit.
