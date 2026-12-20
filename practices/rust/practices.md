---
stack: rust
sources:
  - https://doc.rust-lang.org/cargo/
  - https://doc.rust-lang.org/clippy/
  - https://rust-lang.github.io/rustfmt/
  - https://doc.rust-lang.org/clippy/usage.html
  - https://doc.rust-lang.org/book/ch09-03-to-panic-or-not-to-panic.html
  - https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html
  - https://doc.rust-lang.org/book/ch11-03-test-organization.html
last_verified: 2026-11-28
---
## Defaults (new project)
- Package manager: `cargo` (`cargo add`, `Cargo.lock` committed when in doubt)
- Formatter: `cargo fmt` (`rustfmt.toml`); lint: `cargo clippy` (`clippy.toml`)
- Tests: `cargo test --workspace`

## Practices
- [tool] Before wrapping up, run fmt, clippy and the tests on the whole workspace (`--workspace`), failing on warnings (Cargo 1.97+: `build.warnings = "deny"`; before that: `-D warnings`, which invalidates build caches).
- [judgment] Commit `Cargo.lock` when in doubt (deterministic builds); use `cargo add` rather than editing versions by hand.
- [judgment] Return `Result` by default and propagate with `?`; `.unwrap()` and `.expect()` are acceptable in tests and prototypes, otherwise only for errors proven impossible (explain why in the `expect` message).
- [judgment] Keep `unsafe` blocks small, wrap them in a safe abstraction and document each with a `// SAFETY:` comment.
- [judgment] Prefer borrowing (`&T`, `&str`, `&[T]`) over taking ownership or cloning, unless ownership is needed.
- [judgment] Unit tests in `#[cfg(test)] mod tests` next to the code, integration tests under `tests/`.
