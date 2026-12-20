---
stack: go
sources:
  - https://go.dev/wiki/CodeReviewComments
  - https://go.dev/doc/effective_go
  - https://go.dev/wiki/TableDrivenTests
  - https://go.dev/doc/tutorial/add-a-test
  - https://pkg.go.dev/cmd/vet
  - https://go.dev/doc/modules/managing-dependencies
  - https://go.dev/ref/mod
  - https://go.dev/doc/security/vuln/
  - https://golangci-lint.run/docs/linters/
  - https://golangci-lint.run/docs/configuration/file/
  - https://golangci-lint.run/docs/linters/configuration/
last_verified: 2026-12-20
---
## Defaults (new project)
- Dependencies: Go modules (`go mod download`, `go mod tidy`)
- Formatting and lint: `gofmt` and `goimports`, `golangci-lint run` and `go vet ./...`
- Tests: `go test ./...`, table-driven tests

## Practices
- [tool] Format with `gofmt` (and `goimports`, a superset that also manages imports), never by hand; golangci-lint runs both as formatters (`formatters` section).
- [tool] Lint with `go vet ./...` (reports suspicious constructs such as mismatched `Printf` arguments) and `golangci-lint run`.
- [tool] Check every returned error: `errcheck` in golangci-lint reports unchecked errors; set its `check-blank: true` option to also report errors discarded with `_`.
- [judgment] Happy path left-aligned: handle the error first and return early rather than writing an `else` after it.
- [judgment] Error messages that name their origin (`"image: unknown format"`) and are not capitalized; `panic` is not for normal error handling, return an `error`.
- [judgment] Short, lowercase, single-word package names; no `Get` prefix on getters; single-method interfaces end in `-er`.
- [judgment] Interfaces belong in the package that uses them; the implementing package returns concrete types.
- [judgment] Share memory by communicating, and when spawning a goroutine make it clear when (or whether) it exits.
- [judgment] `go mod tidy` after a change of imports (adds missing modules, removes unused ones); keep `go.sum` with `go.mod`, since it lets other developers verify downloaded modules.
- [judgment] Table-driven tests (one table entry per case) in `*_test.go` files in the same directory as the code.
- [tool] Scan with `govulncheck ./...` (reports only vulnerabilities your code calls); kit habit: before each release.
