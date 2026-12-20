"""Tests for the repository consistency checker (tools/check.py)."""

from __future__ import annotations

import contextlib
import copy
import datetime
import io
import json
import sys
import tempfile
import unittest
from collections.abc import Sequence
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools"))

import check

DESCRIPTION = "Prépare Claude Code pour n'importe quel projet."

DEFAULT_CHOICES = [
    "Gestionnaire de paquets : modules Go",
    "Tests : `go test ./...`",
    "Linter : golangci-lint",
]
PRACTICES = [
    "[tool] Erreur jamais ignorée : `errcheck`.",
    "[judgment] Interfaces petites, définies côté consommateur.",
]


def sheet(
    key: str = "stack",
    value: str = "go",
    sources: Sequence[str] = ("https://go.dev/doc",),
    date: str = "2026-11-28",
    choices: Sequence[str] | None = DEFAULT_CHOICES,
    practices: Sequence[str] = PRACTICES,
    extra: str = "",
) -> str:
    """Build the text of a sheet; `choices=None` omits the section."""
    lines = ["---", f"{key}: {value}", extra] if extra else ["---", f"{key}: {value}"]
    lines.append("sources:")
    lines += [f"  - {s}" for s in sources]
    lines += [f"last_verified: {date}", "---"]
    if choices is not None:
        lines += ["## Defaults (new project)"] + [f"- {c}" for c in choices] + [""]
    lines += ["## Practices"] + [f"- {p}" for p in practices]
    return "\n".join(lines) + "\n"


def write(root: str | Path, relative: str, content: str) -> Path:
    path = Path(root) / relative
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")
    return path


def valid_settings() -> dict[str, Any]:
    return {
        "permissions": {
            "allow": ["Bash(git status *)"],
            "deny": [
                "Read(**/.env)",
                "Read(**/.env.local)",
                "Read(**/.env.*.local)",
                "Read(**/secrets/**)",
                "Read(**/*.pem)",
                "Read(**/*.key)",
                "Bash(git push --force*)",
                "Bash(git reset --hard*)",
            ],
        }
    }


def valid_manifests(root: str | Path) -> None:
    write(
        root,
        ".claude-plugin/plugin.json",
        json.dumps({"name": "superdev-kit", "version": "2.0.0", "description": DESCRIPTION}),
    )
    write(
        root,
        ".claude-plugin/marketplace.json",
        json.dumps(
            {
                "name": "superdev-kit",
                "owner": {"name": "Nathan Trioleyre"},
                "plugins": [
                    {
                        "name": "superdev-kit",
                        "source": "./",
                        "description": DESCRIPTION,
                    }
                ],
            }
        ),
    )


class TestReadFrontmatter(unittest.TestCase):
    def test_frontmatter_list_and_scalars(self) -> None:
        text = "---\nstack: go\nsources:\n  - https://go.dev\n---\ncorps"
        self.assertEqual(
            check.read_frontmatter(text),
            ({"stack": "go", "sources": ["https://go.dev"]}, "corps"),
        )

    def test_without_frontmatter_returns_text_unchanged(self) -> None:
        self.assertEqual(check.read_frontmatter("juste du texte"), ({}, "juste du texte"))


class TestStackSheet(unittest.TestCase):
    def run_check(self, text: str, stack: str = "go") -> list[str]:
        with tempfile.TemporaryDirectory() as tmp:
            path = write(tmp, f"practices/{stack}/practices.md", text)
            return check.check_stack_sheet(path)

    def test_valid_stack_sheet_has_no_error(self) -> None:
        self.assertEqual(self.run_check(sheet()), [])

    def test_stack_sheet_stack_differs_from_folder(self) -> None:
        errors = self.run_check(sheet(value="rust"))
        self.assertTrue(any("stack" in e for e in errors), errors)

    def test_stack_sheet_non_https_source(self) -> None:
        errors = self.run_check(sheet(sources=("http://go.dev/doc",)))
        self.assertTrue(any("sources" in e for e in errors), errors)

    def test_stack_sheet_without_source(self) -> None:
        errors = self.run_check(sheet(sources=()))
        self.assertTrue(any("sources" in e for e in errors), errors)

    def test_stack_sheet_invalid_date(self) -> None:
        errors = self.run_check(sheet(date="2026-13-01"))
        self.assertTrue(any("last_verified" in e for e in errors), errors)

    def test_stack_sheet_too_many_choices(self) -> None:
        errors = self.run_check(sheet(choices=[f"Choice {i}" for i in range(6)]))
        self.assertTrue(any("Defaults (new project)" in e for e in errors), errors)

    def test_stack_sheet_without_choices(self) -> None:
        errors = self.run_check(sheet(choices=None))
        self.assertTrue(any("Defaults (new project)" in e for e in errors), errors)

    def test_stack_sheet_21_practices(self) -> None:
        practices = [f"[judgment] Pratique numéro {i}." for i in range(21)]
        errors = self.run_check(sheet(practices=practices))
        self.assertTrue(any("Practices" in e for e in errors), errors)

    def test_stack_sheet_20_practices_accepted(self) -> None:
        practices = [f"[judgment] Pratique numéro {i}." for i in range(20)]
        self.assertEqual(self.run_check(sheet(practices=practices)), [])

    def test_stack_sheet_untagged_bullet(self) -> None:
        errors = self.run_check(sheet(practices=["Une pratique sans étiquette."]))
        self.assertTrue(any("étiquette" in e for e in errors), errors)

    def test_stack_sheet_tool_bullet_without_quoted_rule(self) -> None:
        errors = self.run_check(sheet(practices=["[tool] Une pratique sans règle de linter."]))
        self.assertTrue(any("backticks" in e for e in errors), errors)


class TestVersionSheet(unittest.TestCase):
    def run_check(self, text: str, name: str = "21") -> list[str]:
        with tempfile.TemporaryDirectory() as tmp:
            path = write(tmp, f"practices/angular/versions/{name}.md", text)
            return check.check_version_sheet(path)

    def version(self, extra: str = "version: 21", **kw: Any) -> str:
        return sheet(key="stack", value="angular", choices=None, extra=extra, **kw)

    def test_valid_version_sheet_has_no_error(self) -> None:
        self.assertEqual(self.run_check(self.version()), [])

    def test_version_sheet_9_practices_rejected(self) -> None:
        practices = [f"[judgment] Pratique numéro {i}." for i in range(9)]
        errors = self.run_check(self.version(practices=practices))
        self.assertTrue(any("Practices" in e for e in errors), errors)

    def test_version_sheet_with_choices_rejected(self) -> None:
        text = sheet(key="stack", value="angular", extra="version: 21")
        errors = self.run_check(text)
        self.assertTrue(any("Defaults (new project)" in e for e in errors), errors)

    def test_version_sheet_version_differs_from_file(self) -> None:
        errors = self.run_check(self.version(extra="version: 22"))
        self.assertTrue(any("version « 22 » différent de « 21 »" in e for e in errors), errors)


class TestGeneralSheet(unittest.TestCase):
    def run_check(self, text: str, name: str = "security") -> list[str]:
        with tempfile.TemporaryDirectory() as tmp:
            path = write(tmp, f"practices/general/{name}.md", text)
            return check.check_general_sheet(path)

    def test_valid_general_sheet_has_no_error(self) -> None:
        text = sheet(key="theme", value="security", choices=None)
        self.assertEqual(self.run_check(text), [])

    def test_general_sheet_theme_differs_from_file(self) -> None:
        text = sheet(key="theme", value="tests", choices=None)
        errors = self.run_check(text)
        self.assertTrue(any("theme" in e for e in errors), errors)


class TestSkill(unittest.TestCase):
    def run_check(self, content: str, folder: str = "mon-skill") -> list[str]:
        with tempfile.TemporaryDirectory() as tmp:
            write(tmp, f"skills/{folder}/SKILL.md", content)
            return check.check_skill(Path(tmp) / "skills" / folder)

    def skill(
        self,
        name: str = "mon-skill",
        description: str = "Fait quelque chose.",
        extra_lines: int = 0,
    ) -> str:
        body = "\n".join(f"ligne {i}" for i in range(extra_lines))
        return f"---\nname: {name}\ndescription: {description}\n---\n{body}\n"

    def test_valid_skill_has_no_error(self) -> None:
        self.assertEqual(self.run_check(self.skill()), [])

    def test_skill_without_frontmatter_on_line_1(self) -> None:
        errors = self.run_check("\n" + self.skill())
        self.assertTrue(any("ligne 1" in e for e in errors), errors)

    def test_skill_name_differs_from_folder(self) -> None:
        errors = self.run_check(self.skill(name="autre-nom"))
        self.assertTrue(any("name" in e for e in errors), errors)

    def test_skill_description_too_long(self) -> None:
        errors = self.run_check(self.skill(description="x" * 1537))
        self.assertTrue(any("description" in e for e in errors), errors)

    def test_skill_description_of_1536_characters_accepted(self) -> None:
        self.assertEqual(self.run_check(self.skill(description="x" * 1536)), [])

    def test_skill_empty_description(self) -> None:
        errors = self.run_check(self.skill(description=""))
        self.assertTrue(any("description" in e for e in errors), errors)

    def test_skill_500_lines_rejected(self) -> None:
        # 4 lines de frontmatter + 496 lines de body = 500 lines
        errors = self.run_check(self.skill(extra_lines=496))
        self.assertTrue(any("500" in e for e in errors), errors)

    def test_skill_499_lines_accepted(self) -> None:
        self.assertEqual(self.run_check(self.skill(extra_lines=495)), [])

    def test_skill_without_skill_md_file(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            (Path(tmp) / "skills" / "vide").mkdir(parents=True)
            errors = check.check_skill(Path(tmp) / "skills" / "vide")
        self.assertTrue(any("SKILL.md" in e for e in errors), errors)


class TestManifests(unittest.TestCase):
    def test_valid_manifests(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            valid_manifests(tmp)
            self.assertEqual(check.check_manifests(Path(tmp)), [])

    def test_missing_manifests(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            errors = check.check_manifests(Path(tmp))
        self.assertTrue(any("plugin.json" in e for e in errors), errors)
        self.assertTrue(any("marketplace.json" in e for e in errors), errors)

    def test_manifests_non_semver_version(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            valid_manifests(tmp)
            write(
                tmp,
                ".claude-plugin/plugin.json",
                json.dumps(
                    {
                        "name": "superdev-kit",
                        "version": "2.0",
                        "description": DESCRIPTION,
                    }
                ),
            )
            errors = check.check_manifests(Path(tmp))
        self.assertTrue(any("version" in e for e in errors), errors)

    def test_marketplace_source_differs(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            valid_manifests(tmp)
            write(
                tmp,
                ".claude-plugin/marketplace.json",
                json.dumps(
                    {
                        "name": "superdev-kit",
                        "owner": {"name": "Nathan Trioleyre"},
                        "plugins": [{"name": "superdev-kit", "source": "./autre"}],
                    }
                ),
            )
            errors = check.check_manifests(Path(tmp))
        self.assertTrue(any("source" in e for e in errors), errors)


class TestSettingsTemplate(unittest.TestCase):
    def run_check(self, settings: dict[str, Any]) -> list[str]:
        with tempfile.TemporaryDirectory() as tmp:
            path = write(
                tmp,
                "skills/configure-project/templates/settings.json",
                json.dumps(settings),
            )
            return check.check_settings_template(path)

    def test_valid_settings_template(self) -> None:
        self.assertEqual(self.run_check(valid_settings()), [])

    def test_settings_template_with_hooks_rejected(self) -> None:
        settings = valid_settings()
        settings["hooks"] = {}
        errors = self.run_check(settings)
        self.assertTrue(any("hooks" in e for e in errors), errors)

    def test_settings_template_missing_deny(self) -> None:
        settings = valid_settings()
        settings["permissions"]["deny"].remove("Read(**/.env)")
        errors = self.run_check(settings)
        self.assertTrue(any("Read(**/.env)" in e for e in errors), errors)

    def test_settings_template_keeps_env_example_readable(self) -> None:
        for pattern in ("Read(**/.env*)", "Read(./.env*)"):
            with self.subTest(pattern=pattern):
                settings = copy.deepcopy(valid_settings())
                settings["permissions"]["deny"].append(pattern)
                errors = self.run_check(settings)
                self.assertTrue(any(".env.example" in e for e in errors), errors)

    def test_settings_template_invalid_json(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            path = write(tmp, "settings.json", "{pas du json")
            errors = check.check_settings_template(path)
        self.assertTrue(any("JSON" in e for e in errors), errors)


class TestMain(unittest.TestCase):
    def launch(self, root: str | Path) -> int:
        with contextlib.redirect_stdout(io.StringIO()):
            return check.main([str(root)])

    def test_main_returns_0_on_valid_empty_repo(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            valid_manifests(tmp)
            self.assertEqual(self.launch(tmp), 0)

    def test_main_returns_1_on_error(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            valid_manifests(tmp)
            write(tmp, "practices/go/practices.md", sheet(value="rust"))
            self.assertEqual(self.launch(tmp), 1)

    def test_repo_aggregates_errors_from_all_families(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            valid_manifests(tmp)
            write(tmp, "practices/go/practices.md", sheet(value="rust"))
            write(tmp, "skills/mon-skill/SKILL.md", "pas de frontmatter\n")
            errors = check.check_repo(Path(tmp))
        self.assertTrue(any(e.startswith("practices/go/practices.md") for e in errors), errors)
        self.assertTrue(any(e.startswith("skills/mon-skill/SKILL.md") for e in errors), errors)


class TestStaleAndDetection(unittest.TestCase):
    TODAY = datetime.date(2027, 1, 1)

    def test_old_sheet_is_reported_and_recent_one_is_not(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            write(tmp, "practices/go/practices.md", sheet(date="2026-09-01"))
            write(tmp, "practices/rust/practices.md", sheet(value="rust", date="2026-12-20"))
            stale = check.stale_sheets(Path(tmp), self.TODAY)
        self.assertEqual(len(stale), 1, stale)
        self.assertIn("practices/go/practices.md", stale[0])

    def test_ninety_days_exactly_is_not_stale(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            write(tmp, "practices/go/practices.md", sheet(date="2026-10-03"))
            self.assertEqual(check.stale_sheets(Path(tmp), self.TODAY), [])

    def test_stale_option_fails_only_on_age(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            write(tmp, "practices/go/practices.md", sheet(date="2020-01-01"))
            with contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(check.main(["--stale", tmp]), 1)

    def test_a_stale_sheet_is_a_warning_not_an_error(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            valid_manifests(tmp)
            write(tmp, "practices/go/practices.md", sheet(date="2020-01-01"))
            write(tmp, "practices/detection.md", "| a | b |\n")
            out = io.StringIO()
            with contextlib.redirect_stdout(out):
                code = check.main([tmp])
        self.assertEqual(code, 0, out.getvalue())
        self.assertIn("Avertissement", out.getvalue())

    def test_detection_table_must_name_existing_sheets(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            write(tmp, "practices/go/practices.md", sheet())
            write(
                tmp,
                "practices/detection.md",
                "| Repère | Fiches |\n|---|---|\n| `go.mod` | `go` |\n| `x` | `inconnue` |\n",
            )
            errors = check.check_detection(Path(tmp))
        self.assertEqual(len(errors), 1, errors)
        self.assertIn("inconnue", errors[0])

    def test_real_detection_table_is_consistent(self) -> None:
        root = Path(__file__).resolve().parent.parent
        self.assertEqual(check.check_detection(root), [])


if __name__ == "__main__":
    unittest.main()
