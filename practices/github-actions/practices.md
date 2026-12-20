---
stack: github-actions
sources:
  - https://docs.github.com/en/actions/reference/security/secure-use
  - https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax
  - https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching
  - https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/auto-update-actions
  - https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets
  - https://github.com/rhysd/actionlint
  - https://github.com/rhysd/actionlint/blob/main/docs/usage.md
last_verified: 2026-12-20
---
## Defaults (new project)
- Workflow: `.github/workflows/ci.yml`, which runs the same "verify" command as locally, on `push` to the main branch and on `pull_request`
- Workflow lint: `actionlint`
- Action updates: Dependabot (`package-ecosystem: "github-actions"`, weekly)

## Practices
- [tool] Pin each action to a full commit SHA: `uses: owner/action@<40-character SHA>`, with the version in a comment; take the SHA from the action's repository, not from a fork.
- [tool] Read-only token by default: `permissions: contents: read` at workflow level; any unlisted permission becomes `none`.
- [tool] Elevate permissions only in the job that needs them: `jobs.<id>.permissions`; never `write-all`.
- [tool] Avoid the `pull_request_target` trigger unless really needed; if it is used, never check out the pull request's code (forks included).
- [tool] No `${{ }}` expression on third-party-controllable data (title, body, branch name) directly in `run:`: pass it through `env:` then use it in quotes (`"$TITLE"`).
- [judgment] To process an untrusted context value, prefer an action over an inline script.
- [tool] Cancel runs that have become useless: `concurrency` with `cancel-in-progress: true`.
- [tool] Bound each job: `timeout-minutes` (without this key, GitHub waits 360 minutes).
- [judgment] `strategy.fail-fast` is `true` by default; only set it to `false` to see all the results of a matrix.
- [tool] Cache dependencies with the built-in cache of the `setup-*` actions or `actions/cache`, with the key derived from the lock file by `hashFiles()`.
- [judgment] Put nothing sensitive (tokens, credentials) in a cache, and do not run restored content without checking it: the cache is neither signed nor verified.
- [judgment] Never print a secret in the logs or pass it as a command-line argument: prefer an environment variable or standard input.
- [tool] Mask any sensitive value that is not a GitHub secret: `::add-mask::`.
- [tool] Lint workflows with `actionlint` (with no argument, it scans `.github/workflows`): syntax, types of `${{ }}` expressions, `run:` scripts passed to shellcheck.
- [tool] Keep pinned actions up to date with Dependabot: `package-ecosystem: "github-actions"` in `.github/dependabot.yml`.
