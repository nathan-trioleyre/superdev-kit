# Detection: from the project to the sheets

Reference table for `/configure-project` and `/audit-practices`: which project file loads which sheet. Both skills apply it instead of guessing. A version sheet is then chosen using the major version read from the manifest (see `docs/guide/06-evolve.md`, section « Les fiches de version »).

| Marker in the project | Sheets to load |
|---|---|
| `pyproject.toml`, `requirements*.txt`, `setup.py` | `python` |
| `package.json` (JavaScript or TypeScript), or a `tsconfig.json` | `typescript`, the base sheet of every npm project, in addition to the sheets below (in plain JavaScript, skip its bullets on the TypeScript configuration and types) |
| `package.json` with `@angular/core` | `angular` (+ `versions/<major>.md`) |
| `package.json` with `next` | `nextjs` (+ `versions/<major>.md`) |
| `package.json` with `react` and `vite` (without `next`) | `react-vite` |
| `package.json` with `vue` | `vue` |
| `package.json` with `svelte` | `svelte` |
| `*.csproj`, `*.sln`, `*.slnx` | `csharp-dotnet` |
| `pom.xml`, `build.gradle`, `build.gradle.kts` with Spring | `java-spring` |
| `go.mod` | `go` |
| `Cargo.toml` | `rust` |
| `composer.json` | `php` |
| `Dockerfile`, `compose.yaml`, `docker-compose.yml` | `docker` |
| `.github/workflows/` | `github-actions` |
| `.gitlab-ci.yml` | `gitlab-ci` |

General sheets (`practices/general/`):

| Condition | Sheets |
|---|---|
| always | `security`, `tests`, `dependencies` |
| code structured in classes or modules | `solid` |
| database access | `database` |
| HTTP API exposed or consumed | `api` |
| data on natural persons (customers, users, employees) | `personal-data` |
| deployed service that produces logs | `observability` |
| web or mobile interface for users | `accessibility` |

A monorepo accumulates the rows: each subfolder that has its own manifest is detected separately. A stack absent from this table has no sheet: say so, then suggest `/update-practices`.
