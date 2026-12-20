---
stack: rust
sources:
  - https://doc.rust-lang.org/cargo/guide/cargo-toml-vs-cargo-lock.html
  - https://doc.rust-lang.org/cargo/commands/cargo-add.html
  - https://doc.rust-lang.org/cargo/commands/cargo-test.html
  - https://doc.rust-lang.org/cargo/reference/config.html
  - https://doc.rust-lang.org/cargo/CHANGELOG.html
  - https://github.com/rust-lang/rustfmt/blob/master/README.md
  - https://doc.rust-lang.org/clippy/configuration.html
  - https://doc.rust-lang.org/clippy/usage.html
  - https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html
  - https://doc.rust-lang.org/book/ch04-03-slices.html
  - https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html
  - https://doc.rust-lang.org/book/ch09-03-to-panic-or-not-to-panic.html
  - https://doc.rust-lang.org/book/ch11-03-test-organization.html
  - https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html
last_verified: 2026-12-20
---
## Defaults (new project)
- Package manager: `cargo` (`cargo add`, `Cargo.lock` committed when in doubt)
- Formatter: `cargo fmt` (`rustfmt.toml`); lint: `cargo clippy` (`clippy.toml`)
- Tests: `cargo test --workspace`

## Practices
- [tool] Before wrapping up, run `cargo fmt`, `cargo clippy` and `cargo test --workspace`, failing on warnings: `build.warnings = "deny"` (Cargo 1.97+); before that `cargo clippy -- -Dwarnings`, which invalidates build caches.
- [judgment] When in doubt, commit `Cargo.lock`; add dependencies with `cargo add` rather than editing `Cargo.toml` versions by hand.
- [judgment] Return `Result` by default and propagate with `?`; `.unwrap()` and `.expect()` are acceptable in tests and prototypes, otherwise only for errors proven impossible (explain why in the `expect` message).
- [judgment] Keep `unsafe` blocks small, wrap them in a safe abstraction and explain each unsafe operation with a `// SAFETY:` comment.
- [judgment] Pass references (`&T`, `&str`) to functions that only read a value, rather than taking ownership; prefer `&str` over `&String` in signatures.
- [judgment] Unit tests in a `tests` module annotated `#[cfg(test)]` in the same file as the code, integration tests in the top-level `tests/` directory.
