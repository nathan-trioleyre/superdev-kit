---
stack: docker
sources:
  - https://docs.docker.com/build/building/best-practices/
  - https://github.com/hadolint/hadolint
  - https://docs.docker.com/build/building/secrets/
  - https://docs.docker.com/build/cache/optimize/
  - https://docs.docker.com/compose/how-tos/use-secrets/
  - https://docs.docker.com/reference/cli/docker/compose/config/
last_verified: 2026-12-20
---
## Defaults (new project)
- Dockerfile lint: `hadolint`
- Compose validation: `docker compose config --quiet`
- Build: `docker build .`; development: `docker compose up --build`

## Practices
- [judgment] Multi-stage builds to keep the final image small by limiting it to the files the application needs.
- [judgment] Pin base images to a specific version tag or a digest (tags are mutable) and keep the pins up to date (for example with Dependabot, `package-ecosystem: "docker"`).
- [judgment] Maintain a `.dockerignore` (`.gitignore`-style exclusion patterns) to keep files that are useless to the build out of the context.
- [tool] Non-root container: when the service can run without privileges, set an explicit `USER`, with explicit UID/GID, and avoid `sudo`; rule `DL3002` (last user should not be root).
- [judgment] Put steps that change often near the end of the Dockerfile: copy the dependency manifests and lockfile, install dependencies, then copy the source code.
- [judgment] Never secrets via `ENV` or `ARG` (they persist in the final image); use build secret mounts (`RUN --mount=type=secret`) and Compose `secrets` rather than plain-text environment variables.
- [tool] Validate Compose changes with `docker compose config --quiet` before committing (it only validates and prints nothing).
- [tool] Lint Dockerfiles with `hadolint Dockerfile`; the exit code fails when a rule at or above the `--failure-threshold` severity is violated (`--no-fail` disables it).
