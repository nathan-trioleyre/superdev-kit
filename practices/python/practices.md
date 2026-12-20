---
stack: python
sources:
  - https://docs.astral.sh/uv/concepts/projects/layout/
  - https://docs.astral.sh/uv/concepts/projects/dependencies/
  - https://docs.astral.sh/ruff/rules/
  - https://docs.astral.sh/ruff/rules/unsorted-imports/
  - https://docs.astral.sh/ruff/rules/mutable-parameter-default/
  - https://docs.astral.sh/ruff/rules/bare-except/
  - https://docs.astral.sh/ruff/rules/assert/
  - https://docs.astral.sh/ruff/settings/
  - https://docs.astral.sh/ruff/formatter/
  - https://mypy.readthedocs.io/en/stable/command_line.html
  - https://mypy.readthedocs.io/en/stable/config_file.html
  - https://docs.pytest.org/en/stable/explanation/fixtures.html
  - https://docs.pytest.org/en/stable/explanation/goodpractices.html
  - https://docs.python.org/3/howto/logging.html
last_verified: 2026-12-20
---
## Defaults (new project)
- Package manager and virtual environment: `uv` (`pyproject.toml` + `uv.lock`, `uv sync`, `uv add`)
- Linter and formatter: `ruff` (`ruff check`, `ruff format`)
- Type checking: `mypy` in strict mode
- Tests: `pytest` (`uv run pytest`)

## Practices
- [judgment] Add a dependency with `uv add` rather than editing `pyproject.toml` versions by hand, and commit `uv.lock` (uv manages it; never edit it manually).
- [tool] Sorted imports: ruff `I` rules (`I001`; `ruff check --select I --fix`, run before `ruff format`, which does not sort imports).
- [tool] Every function definition annotated: mypy's `strict = True` (enables `disallow_untyped_defs` among other flags).
- [tool] No mutable default argument (take `None`, then create the object inside the function): ruff rule `B006`.
- [tool] No bare `except:` (use `except Exception:` or a more specific exception): ruff rule `E722`.
- [judgment] Tests in a `tests/` directory outside the application code; provide the context tests need (data, services, state) through `@pytest.fixture` fixtures.
- [judgment] `logging` for events reported during normal operation; `print()` only for a command-line program's ordinary console output.
- [judgment] Do not run `black` alongside `ruff format` (a drop-in replacement for Black), unless the project already uses it.
- [tool] Ruff rule families to enable: `lint.select = ["E", "F", "I", "B", "UP", "SIM", "C90", "S", "RUF"]`, with `lint.mccabe.max-complexity` at 12 (kit threshold; Ruff default 10) and `S101` allowed in tests via `lint.per-file-ignores`.
- [tool] Unreachable code reported, which `strict` does not enable: mypy's `warn_unreachable = True`.
