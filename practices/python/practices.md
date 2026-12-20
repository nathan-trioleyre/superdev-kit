---
stack: python
sources:
  - https://docs.astral.sh/uv/
  - https://docs.astral.sh/ruff/
  - https://mypy.readthedocs.io/en/stable/config_file.html
  - https://docs.pytest.org/
  - https://peps.python.org/pep-0008/
  - https://docs.astral.sh/uv/concepts/projects/layout/
  - https://docs.astral.sh/ruff/formatter/
  - https://docs.pytest.org/en/stable/explanation/goodpractices.html
  - https://docs.python.org/3/tutorial/controlflow.html
  - https://docs.python.org/3/howto/logging.html
last_verified: 2026-11-28
---
## Defaults (new project)
- Package manager and virtual environment: `uv` (`pyproject.toml` + `uv.lock`, `uv sync`, `uv add`)
- Linter and formatter: `ruff` (`ruff check`, `ruff format`)
- Type checking: `mypy` in strict mode
- Tests: `pytest` (`uv run pytest`)

## Practices
- [judgment] Never run `pip install` in the global interpreter; add a dependency with `uv add` rather than editing versions by hand, and commit `uv.lock`.
- [tool] Sorted imports: ruff rule `I` (`ruff check --select I --fix`).
- [tool] Typed public functions (PEP 484): mypy's `strict = True`.
- [tool] No mutable default argument (use `None`, then create the object inside the function): ruff rule `B006`.
- [tool] No bare `except:` (use `except Exception:`): ruff rule `E722`.
- [judgment] Tests in `tests/`, one behavior per test, fixtures rather than setup code.
- [judgment] `logging` for events worth tracking; `print()` only for a CLI's normal output.
- [judgment] Do not mix black, isort or flake8 with ruff, unless the project already uses them.
- [tool] Ruff rule families to enable: `select = ["E", "F", "I", "B", "UP", "SIM", "C90", "S", "RUF"]`, with `lint.mccabe.max-complexity` at 12 (kit threshold) and `S101` allowed in tests via `lint.per-file-ignores`.
- [tool] Unreachable code reported, outside `strict`: mypy's `warn_unreachable = True`.
