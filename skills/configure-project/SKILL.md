---
name: configure-project
description: Configure Claude Code for the current project, new or existing, whatever its stack: reads the code, interviews the user, writes a short CLAUDE.md and the business context, sets up base permissions and hooks, proposes the stack's linter, writes the practice rules of the stack, targeted by folder (and, on a new project, a temporary rule listing the architecture topics to settle). Run when arriving on a project, or to redo its configuration.
disable-model-invocation: true
argument-hint: "[project path]"
---

# /configure-project: prepare Claude Code for this project

You configure the current project, or the one whose path is given in `$ARGUMENTS`. The result must be short, exact and useful in every session.

## Rules

- Nothing is written without a preview and the user's agreement.
- Invent nothing: a topic without an answer stays empty. No secret in the written files or in the interview answers.
- Never overwrite: a file that already exists is merged (step 5).
- Hooks and permissions go in the **project's** `.claude/settings.json` (versioned). No hook references `${CLAUDE_PLUGIN_ROOT}` or a script of the plugin: the project must work for someone who does not have the plugin.
- The generated `CLAUDE.md` stays under 60 lines. It contains neither generic practices (Claude knows them, the linter enforces them, `/audit-practices` checks them) nor an architecture description the code already shows.
- The generated files (`CLAUDE.md`, `.claude/context/project.md`, rules) are written in the project's language: the one of its code, README and commits. If it is not obvious, ask it as part of the interview. The headings of the template are translated accordingly, except `## Lessons`, which `/learn` reads.
- Never present a `deny` rule or a hook as a security boundary: a `sh -c` or an absolute path gets around them.

## Step 1: read the project (read-only)

1. Read the root, the manifests (`pyproject.toml`, `package.json`, `*.csproj`, `go.mod`, `Cargo.toml`, `composer.json`, `pom.xml`…), the CI (`.github/workflows`, `.gitlab-ci.yml`), the README and the `Makefile` if there is one.
2. List **all** the stacks (a monorepo has several) and their major version, read from the manifest, following `${CLAUDE_SKILL_DIR}/../../practices/detection.md` (which marker matches which sheet).
3. Note the **real commands**: install, run, test, lint, format, build, and the single "verify" command (lint, types, tests). They take precedence over any default. If there is no single "verify" command, propose one in step 3 (a `verify` script in the manifest, the `Makefile` or the build tool, chaining the existing checks): `CLAUDE.md`, the `Stop` hook and the CI all rely on it.
4. Take stock of what exists: `CLAUDE.md`, `.claude/` (settings, hooks, agents, rules), configured linter and formatter, `.editorconfig`, git hooks, package manager (lockfile), editors in use (`.vscode/`, `.idea/`, `*.sln` or `*.slnx` with `.vs/`) and what the CI runs.
5. **Temporary architecture rule**. If `.claude/rules/practices-architecture.md` exists (earlier run), whatever the project's state (code may have appeared since), look for the design document and settle it as point 6 of step 3 says. **New project**: no business code yet (a skeleton from a generator such as `ng new`, `create-next-app` or `dotnet new` counts as new). Say so, and let the user refuse the architecture step. Look for a design document (`docs/**/*design*.md`, `docs/**/specs/*.md`, or the path the user gives); if several match or the match is unclear, ask which one is the architecture design.
6. For each stack, read the sheet `${CLAUDE_SKILL_DIR}/../../practices/<stack>/practices.md`. Here it gives the "Defaults (new project)" section, if the project is empty or has no tooling yet, and the default linter and formatter; its `[judgment]` bullets go into rules files (step 3, point 5). Do not copy its practices into `CLAUDE.md` (step 3 puts them in rules files). **A stack without a sheet** (the kit is generic: any language or framework can be met): say so, then write its sheet before going on, from the official documentation of the stack and of its tools (WebSearch, WebFetch), in the kit's format (frontmatter `stack`, `sources`, `last_verified`; "Defaults (new project)" of 3 to 5 bullets; "Practices" of at most 20 bullets tagged `[tool]` or `[judgment]`; official sources only). Have it verified independently, then save it, following `${CLAUDE_SKILL_DIR}/../../docs/kit-writing-rule.md`. Its "Defaults" then give the linter, formatter and tests of step 4. If the user does not want it, continue with the commands read in the project and propose `/audit-practices` at the end.

## Step 2: interview

No fixed number of questions: ask a question only if the code does not give the answer and the answer changes a written file (`CLAUDE.md`, the business context, the rules). One at a time, each pre-filled with what you read; the user confirms, corrects or skips. Ask the editor only if none is detected (several possible).

Possible topics: the project's purpose and its users; the business rules never to break; the constraints (sensitive data, integrations, deployment); the vocabulary Claude might misread. A library has no deployment question; a regulated domain (health, finance, personal data) calls for a compliance question.

## Step 3: prepare and write (after preview and agreement)

Show the list of files with their content first, then write them only after agreement.

1. **`CLAUDE.md`**, from `${CLAUDE_SKILL_DIR}/templates/CLAUDE.md.template`: the project's name and description, the line `@.claude/context/project.md`, the real commands, the observed pitfalls, the non-negotiable rules, the decisions invisible in the code. Remove the template's comments and the empty sections except `## Lessons`.
2. **`.claude/context/project.md`**: the business context from the interview (purpose, users, vocabulary, rules, constraints), about 40 lines at most.
3. **`.claude/settings.json`**, from `${CLAUDE_SKILL_DIR}/templates/settings.json`:
   - keep the `deny` rules on secrets, forced pushes and `reset --hard`;
   - add to `allow` the project's precise commands (`Bash(uv run pytest*)`), never `Bash(*)` nor a command that runs arbitrary code (`python *`, `bash *`, `npx *`, `curl *`), nor any deletion;
   - add the hooks below.
4. **Empty project**: apply the "Defaults (new project)" section of the stack's sheet (package manager, linter, formatter, tests) and tell the user.

5. **Practice rules**: put the practices where every agent that writes or reviews code will see them, not only where the audit finds a gap. For each stack, write `.claude/rules/practices-<stack>.md` with the `[judgment]` bullets of the stack sheet and of the version sheets loaded for it (same loading as `/audit-practices`: the exact major and each "and later" sheet of a lower major). For each general sheet chosen from the second table of `detection.md`, write `.claude/rules/practices-<theme>.md`: only the `[judgment]` bullets, never the `[tool]` ones (the linter enforces them), never the `dependencies` sheet (it concerns CI and delivery, not writing code). On a new project without a design document, skip this point: there are no folders to target yet; it runs when `/configure-project` is run again after the design.
   - **`paths:` targeted**, never `**` alone: the stack's files for a stack file (`src/app/**` for Angular, `api/**` for C#), the smallest relevant set for a general sheet (`database`: the data-access folders; `api`: controllers or routes; `security` and `tests`: the project's code and tests). A multi-stack project gets `paths:` that do not overlap; when two sheets target the same files (a framework and `typescript`), write a single file named after the framework. On an existing project the `paths:` come from the real folders; on a new project, from the folder layout the design decided (point 6).
   - **Form**: one short line per practice, condensed without changing its meaning or the name of its tool or rule, written in the project's language; no bullet is dropped silently. If a file would load more than about 40 lines for the same code file, say so in the preview and propose narrower `paths:`: this is a guideline, not a hard limit.
   - **Stamp**: the first line is an HTML comment (removed at load time) that lists each source sheet with its date, for example `<!-- superdev-kit: practices/angular/practices.md 2026-12-20, practices/angular/versions/22.md 2026-12-20 -->`.
   - A kit file is one whose first line is the `<!-- superdev-kit: …-->` stamp (the temporary rule below is the exception). The kit owns those files only: it never touches a file of `.claude/rules/` without the `practices-` prefix, whoever wrote it.

6. **New project, architecture** (the kit does not design the architecture: the user does it in a separate session, with the workflow of their choice):
   - **No design document yet**: after agreement, write `.claude/rules/practices-architecture.md` without `paths:` (it loads in every session and every ordinary subagent, since there is no code file yet). It says: before writing application code, the design document settles the topics below, then `/superdev-kit:configure-project` is run again. The topics come from the sheets that concern the project: error handling strategy (and API error format, RFC 9457, if an API is exposed), folder layout and layering, validation at the boundaries, data access and transactions, configuration and secrets, logging, test strategy, authentication and authorization if needed. A topic that does not apply is left out. The rule does not propose answers: the design decides.
   - **Design document present**: write one line per decision that answers a topic (about 10 lines at most, with the reason in a few words when it is not obvious) in `## Decisions` of `CLAUDE.md`, after a preview. The `paths:` of the practice rules (point 5) follow the folder layout the design decided; a topic the design did not settle is reported, never invented; then, after agreement, delete `.claude/rules/practices-architecture.md` (list its deletion in the preview). If that rule exists but no design document is found, ask for its path; without one, keep the rule.
   - **Existing project**: no temporary rule (the architecture is in the code; the audit compares). A design document the user gives is still brought into `## Decisions`.

### Proposed hooks

Each hook must work for every member of the team (Linux, macOS, WSL, Git Bash, native Windows). The kit therefore provides **reference scripts** in Node, which is the same command (`node`) on every platform: `${CLAUDE_SKILL_DIR}/templates/hooks/format-file.mjs`, `${CLAUDE_SKILL_DIR}/templates/hooks/verify.mjs` and `${CLAUDE_SKILL_DIR}/templates/hooks/handover.mjs`. Copy them **as they are** into `.claude/hooks/` (the project then has no dependency on the plugin); the command to run is passed as arguments, nothing needs editing in the script. The only requirement is Node on the team's machines: say so, and if a project cannot have it, propose a short script in its own runtime that does the same. Running `/configure-project` again offers to update them if the template changed.

A hook runs in the current directory, which changes if Claude enters a subfolder: the script path starts from `${CLAUDE_PROJECT_DIR}`, and the script runs the command from the project root. The hooks use the **exec form** (`"command"` plus `"args"`): no shell runs it, Claude Code replaces `${CLAUDE_PROJECT_DIR}` itself, so the same committed line works on Linux, macOS, WSL, Git Bash and native Windows with PowerShell alone. Never write the shell form (`"node \"$CLAUDE_PROJECT_DIR/...\""`) in a shared file: `$CLAUDE_PROJECT_DIR` only expands in a POSIX shell, and a teammate without Git Bash runs hooks in PowerShell. Each element of `"args"` is one argument: split the project's command into words.

- **Formatting**, `PostToolUse` with the matcher `Edit|Write`: the script formats only the **modified file** (its path is read from the hook's JSON input and appended to the command). Never the whole project: on an old project it would drown the change in a reformat and slow down every edit. The global reformat is done once, in a separate commit (see step 4). The command is the project's formatter: `uv run ruff format`, `npx prettier --write`, `dotnet format --include`…
  ```json
  "PostToolUse": [{"matcher": "Edit|Write", "hooks": [{"type": "command", "command": "node", "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/format-file.mjs", "npx", "prettier", "--write"], "timeout": 30}]}]
  ```
- **End-of-turn verification**, `Stop`: **proposed, disabled by default**. A failure sends Claude back to work, which costs tokens: enable it only if the "verify" command is fast. To limit that cost the script does not run the command again when nothing changed in the working tree since its last pass, and it sends Claude back **once** per turn: if the check still fails after that attempt (`stop_hook_active`), it warns the user instead of blocking again. It sends the details to stderr, which Claude receives, and exits with `exit 2` on failure.
  ```json
  "Stop": [{"hooks": [{"type": "command", "command": "node", "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/verify.mjs", "npm", "test"], "timeout": 120}]}]
  ```
- **Handover note**, `SessionStart`: optional, for users of `/handover`. The script injects the note into the context, with its date, at a new session or after `/clear` only (matcher `startup|clear`): a resumed or compacted session already has the work in its context.
  ```json
  "SessionStart": [{"matcher": "startup|clear", "hooks": [{"type": "command", "command": "node", "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/handover.mjs"]}]}]
  ```

## Step 4: linter, formatter, editor, CI and options

1. If the project has **no** linter or formatter: propose those of the "Defaults (new project)" section of the stack's sheet. After agreement, write their configuration at the usual location from the `[tool]` bullets of the sheet and the tool's official documentation, adapted to the project's folders and version. Then list the packages to install with the package manager's command (`uv add --dev ruff mypy`) and wait for agreement before installing. Without agreement, write and install nothing: note it in one line and point to the stack's generator or documentation.
2. An equivalent tool already configured (black instead of ruff, for example) is not replaced: note it in `## Decisions` of `CLAUDE.md`, and propose installing only if nothing is configured.
3. **Editor and CI**, each with agreement. Principle: the editor and the CI apply the rules of the project's tool, that is its configuration; the competing checker is turned off (for example Pylance's type checking when mypy is the project's tool). The settings are written from the official documentation of the editor and of the tool's extension. Handle each detected or mentioned editor, not only the first:
   - **VS Code**: merge into `.vscode/settings.json` (project's formatter and linter, competing checker off) and `.vscode/extensions.json` (recommended extensions), show the diff, never overwrite an existing key without agreement;
   - **Visual Studio**: nothing to write, it reads `.editorconfig` and `Directory.Build.props`; check that the rules are there and that `EnforceCodeStyleInBuild` applies them at build time;
   - **JetBrains** (PyCharm, IntelliJ, Rider…): give in a few lines the settings to change in the interface (the tool's extension, competing inspections disabled), without modifying `.idea/`;
   - **other editor**: same principle, from its documentation;
   - **CI** (`.github/workflows`, `.gitlab-ci.yml`): it runs the same "verify" command as locally. Report a gap (a check too many or too few) and propose the fix from the platform's sheet (`github-actions`, `gitlab-ci`). Without CI, propose the one in the "Defaults (new project)" section of that sheet, without creating it unasked.
4. **Options**, each with agreement:
   - **initial reformat**: if the project has a formatter and its check mode command (`ruff format --check`, `prettier --check .`, `dotnet format --verify-no-changes`…) reports files, the global reformat is legitimate, but it is done **once, alone in its commit** (`style: apply the formatter`), before any other change, so as not to drown the useful changes nor distort `git blame`. Then write that commit's hash in `.git-blame-ignore-revs` and run `git config blame.ignoreRevsFile .git-blame-ignore-revs` (GitHub and GitLab also read this file). Without agreement, reformat nothing;
   - `.editorconfig` if absent: copy `${CLAUDE_SKILL_DIR}/templates/.editorconfig`;
   - git pre-commit hook (fast checks and `gitleaks` if installed), only if there is no git hook manager (`.husky/`, `.pre-commit-config.yaml`, `lefthook.yml`, `.githooks/`), if `git config core.hooksPath` is not already set and if `.git/hooks/` contains no real hook (other than a `*.sample` file): copy `${CLAUDE_SKILL_DIR}/templates/pre-commit` to `.githooks/pre-commit`, make it executable (`chmod +x` and `git update-index --chmod=+x .githooks/pre-commit` so the executable bit is kept from Windows), then run `git config core.hooksPath .githooks`. That setting is local to each clone: add the command to the `## Commands` of `CLAUDE.md` (and to the README if it has a setup section) so that every teammate enables the hook. The template checks Python, JavaScript and TypeScript, Rust, Go and C#, from the folder of the nearest manifest (monorepo); Java and PHP are not covered: tell the user.

## Step 5: project that already has a configuration

An existing file is never overwritten.

- **`.claude/rules/practices-*.md`** (written by an earlier run): compare the dates in the stamp with the `last_verified` of the current sheets. Regenerate a file when a `last_verified` date differs, when the set of source sheets differs (a new major, a newly relevant general sheet) or when the `paths:` no longer match the folders (design decided, layout changed); show the before and after, and write it after agreement; otherwise propose nothing. This is except `practices-architecture.md`, which has no stamp and is handled by point 6 of step 3. A kit file is one whose first line is the `<!-- superdev-kit: …-->` stamp: a `practices-*.md` file without it is the team's, never touched; report the name clash and write the kit's file under another name, or ask. No line-by-line comparison with the sheets: the lines are condensed. Never touches a file of `.claude/rules/` without the `practices-` prefix, including the `<stack>.md` and `general.md` files written by `/audit-practices`.

- **`CLAUDE.md`**: compare section by section with the template (only in the template, only in the user's, different). Ask the conflict questions one at a time, then propose a merge that keeps the existing content. Remove content only if the user asks.
- **`.claude/settings.json`**: additive merge of the `allow`, `deny` and `hooks` lists. Save the old file as `settings.json.bak` before changing it, remove no existing rule, and delete the `.bak` once the user has checked the result.
- **`.claude/context/project.md`**: same method as `CLAUDE.md`.
- **`.vscode/settings.json`** and **`.vscode/extensions.json`**: additive merge, key by key; an existing key that differs is settled with the user.

## Step 6: conclude

1. Summarize what was created or modified (ready to commit), and the sections still empty.
2. Remind the user to **restart the session** to load the hooks, and to check with `/hooks`.
3. On a new project, remind the order: design in a separate session (the temporary rule lists the topics), then run `/configure-project` again. Propose `/audit-practices` if the code is old or heterogeneous, or if a stack has no sheet.
4. Remind that `deny` rules and hooks are a safety net, not a security boundary: for real isolation, work in WSL2 or a development container (Claude Code's sandbox does not work on native Windows).
