---
stack: docker
sources:
  - https://docs.docker.com/build/building/best-practices/
  - https://docs.docker.com/compose/compose-file/
  - https://github.com/hadolint/hadolint
  - https://docs.docker.com/build/building/secrets/
  - https://docs.docker.com/build/cache/optimize/
  - https://docs.docker.com/compose/how-tos/use-secrets/
  - https://docs.docker.com/reference/cli/docker/compose/config/
last_verified: 2026-11-28
---
## Defaults (new project)
- Dockerfile lint: `hadolint`
- Compose validation: `docker compose config --quiet`
- Build: `docker build .`; development: `docker compose up --build`

## Practices
- [judgment] Multi-stage builds to keep the final image small and free of the build toolchain.
- [judgment] Pin base images to a specific version tag or a digest (tags are mutable) and keep the pins up to date (for example with Dependabot) so as not to miss a security fix.
- [judgment] Maintain a `.dockerignore` (`.gitignore`-style patterns) to keep files that are useless to the build out of the context.
- [tool] Non-root container: explicit `USER`, with explicit UID/GID and no `sudo`, when the service does not need privileges; rule `DL3002`.
- [judgment] Order layers from least to most frequently changing: copy the manifests and lockfile, install dependencies, then copy the source code.
- [judgment] Never secrets via `ENV` or `ARG` (they persist in the image layers); use build secret mounts (`RUN --mount=type=secret`) and Compose `secrets` rather than plain-text environment variables.
- [tool] Validate Compose changes with `docker compose config --quiet` before committing (it only validates and prints nothing).
- [tool] Lint Dockerfiles with `hadolint Dockerfile`; any violation makes the exit code fail unless `--failure-threshold` is raised.
