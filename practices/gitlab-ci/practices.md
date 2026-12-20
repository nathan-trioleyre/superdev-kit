---
stack: gitlab-ci
sources:
  - https://docs.gitlab.com/ci/yaml/
  - https://docs.gitlab.com/ci/yaml/deprecated_keywords/
  - https://docs.gitlab.com/ci/jobs/job_rules/
  - https://docs.gitlab.com/ci/yaml/workflow/
  - https://docs.gitlab.com/ci/pipelines/pipeline_efficiency/
  - https://docs.gitlab.com/ci/pipelines/settings/
  - https://docs.gitlab.com/ci/variables/
  - https://docs.gitlab.com/ci/pipeline_security/
  - https://docs.gitlab.com/ci/components/
  - https://docs.gitlab.com/ci/yaml/lint/
  - https://docs.gitlab.com/cli/ci/lint/
last_verified: 2026-12-20
---
## Defaults (new project)
- Pipeline: `.gitlab-ci.yml`, which runs the same "verify" command as locally, driven by `workflow:rules` (default branch and merge requests)
- Syntax validation: CI Lint (pipeline editor, or `glab ci lint`)
- Cache: `cache:key:files` on the lock file

## Practices
- [tool] Launch conditions with `rules`: `only` and `except` are deprecated keywords; do not mix `only/except` jobs and `rules` jobs in the same pipeline.
- [tool] Avoid duplicate pipelines (branch and merge request) with `workflow:rules` and `$CI_OPEN_MERGE_REQUESTS`.
- [tool] Run a job out of stage order, as soon as its dependencies are ready: `needs`.
- [tool] `interruptible: true` on jobs that can be safely canceled, with the project's "Auto-cancel redundant pipelines" setting: a job is canceled if a pipeline starts on the same ref for a new commit.
- [tool] Cache key computed from the content of the lock file: `cache:key:files`; stick to lock files, because the 10-file cap depends on the `increase_ci_cache_key_files_limit` feature flag, which is disabled by default.
- [tool] Bound how long artifacts are kept: `artifacts:expire_in`.
- [judgment] Put the checks that fail fast (syntax, lint) in a first stage.
- [tool] Only run a job if its files changed: `rules:changes`.
- [tool] Reuse configuration with `include` and CI/CD components rather than duplicating it.
- [tool] Pin images by digest (`image: node@sha256:...`) or, failing that, pull from a trusted registry; do not put a variable in an image reference (`image: node:${VERSION}`).
- [tool] Pin every `include`: `ref:` on a commit SHA or a protected tag, `version:` for a component; no unversioned inclusion, and copy a `remote:` file into the repository to include it as `local:`.
- [judgment] For a catalog component, pin a published version rather than `~latest` or a Git reference, and update it regularly.
- [tool] Install dependencies at the exact versions of the lock file: `npm ci`, `yarn install --frozen-lockfile`, `pip install -r requirements.txt --require-hashes`, `go mod verify`.
- [judgment] No secret in `.gitlab-ci.yml`: the most sensitive ones in a secrets manager; failing that, in masked, hidden and protected CI/CD variables.
- [judgment] Masking a variable does not guarantee that malicious code will not leak it: the review of `.gitlab-ci.yml` changes must catch it.
- [judgment] Parameterize a pipeline with CI/CD `inputs` rather than pipeline variables, and consider disabling the latter.
- [tool] Validate `.gitlab-ci.yml` with CI Lint, which also checks the configuration added by `include`.
