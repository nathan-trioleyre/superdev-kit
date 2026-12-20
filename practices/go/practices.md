---
stack: go
sources:
  - https://go.dev/doc/effective_go
  - https://go.dev/doc/modules/managing-dependencies
  - https://golangci-lint.run/docs/configuration/file/
last_verified: 2026-11-28
---
## Defaults (new project)
- Dependencies: Go modules (`go mod download`, `go mod tidy`)
- Formatting and lint: `gofmt` and `goimports`, `golangci-lint run` and `go vet ./...`
- Tests: `go test ./...`, table-driven tests

## Practices
- [tool] Format with `gofmt`, never by hand: formatters `gofmt` and `goimports`.
- [tool] Lint with `golangci-lint run` and `go vet ./...`.
- [tool] Error returned as the last value and checked immediately, never discarded with `_`: `errcheck`, included in `default: standard`.
- [judgment] Happy path left-aligned: return early rather than writing an `else` after a `return`.
- [judgment] Error messages that name their origin (`"image: unknown format"`); `panic` only for impossible states, never in library code.
- [judgment] Short, lowercase, single-word package names; no `Get` prefix on getters; single-method interfaces end in `-er`.
- [judgment] Small interfaces defined where they are consumed; types implement them implicitly.
- [judgment] Share memory by communicating: channels, concurrency bounded by a fixed number of workers, and always know when a goroutine ends.
- [judgment] `go mod tidy` after a change of imports; commit `go.mod` and `go.sum`.
- [judgment] Table-driven tests in `*_test.go` files next to the code.
- [judgment] Scan dependencies with `govulncheck ./...` before releases.
