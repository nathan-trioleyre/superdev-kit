"""Contracts of the skills and the guide.

Key phrases that a change must not make disappear.
"""

from __future__ import annotations

import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOOKS = ROOT / "skills" / "configure-project" / "templates" / "hooks"
SKILLS_WITH_RULE = ("audit-practices", "update-practices", "learn")


def read(relative: str) -> str:
    return (ROOT / relative).read_text(encoding="utf-8")


def writing_rule() -> str:
    return read("docs/kit-writing-rule.md")


class TestConfigureProjectHooks(unittest.TestCase):
    def setUp(self) -> None:
        self.text = read("skills/configure-project/SKILL.md")
        self.hook_lines = [line for line in self.text.splitlines() if '"type": "command"' in line]

    def test_three_hooks_documented(self) -> None:
        self.assertEqual(len(self.hook_lines), 3, self.hook_lines)

    def test_each_hook_command_starts_from_project_root(self) -> None:
        for line in self.hook_lines:
            with self.subTest(line=line[:60]):
                self.assertIn("CLAUDE_PROJECT_DIR", line)

    def test_hooks_call_the_reference_scripts(self) -> None:
        for script in ("format-file", "verify", "handover"):
            with self.subTest(script=script):
                self.assertTrue(any(f"hooks/{script}.mjs" in line for line in self.hook_lines))
                self.assertTrue((HOOKS / f"{script}.mjs").is_file())

    def test_format_hook_only_formats_the_edited_file(self) -> None:
        self.assertIn("modified file", self.text)
        self.assertNotIn("ruff format .", self.text)
        self.assertIn(".git-blame-ignore-revs", self.text)

    def test_detection_table_is_used_by_both_skills(self) -> None:
        for skill in ("configure-project", "audit-practices"):
            with self.subTest(skill=skill):
                self.assertIn("practices/detection.md", read(f"skills/{skill}/SKILL.md"))

    def test_pre_commit_does_not_replace_existing_git_hook(self) -> None:
        self.assertIn("is not already set", self.text)
        self.assertIn(".git/hooks/", self.text)

    def test_hooks_cover_windows_and_posix(self) -> None:
        self.assertIn("native Windows", self.text)
        self.assertIn("POSIX", self.text)


class TestNoPresetReferences(unittest.TestCase):
    def test_sheets_do_not_cite_presets(self) -> None:
        for sheet in sorted((ROOT / "practices").glob("*/practices.md")):
            with self.subTest(stack=sheet.parent.name):
                text = sheet.read_text(encoding="utf-8").lower()
                self.assertNotIn("preset", text)

    def test_skills_do_not_cite_presets(self) -> None:
        for skill in sorted((ROOT / "skills").glob("*/SKILL.md")):
            with self.subTest(skill=skill.parent.name):
                text = skill.read_text(encoding="utf-8").lower()
                self.assertNotIn("preset", text)


class TestCISheets(unittest.TestCase):
    def test_each_ci_sheet_carries_its_folder_name(self) -> None:
        for stack in ("github-actions", "gitlab-ci"):
            with self.subTest(stack=stack):
                sheet = ROOT / "practices" / stack / "practices.md"
                self.assertTrue(sheet.is_file())
                self.assertRegex(sheet.read_text(encoding="utf-8"), rf"(?m)^stack: {stack}$")


def paragraph(text: str, start: str) -> str:
    """The block starting at the line containing `start`.

    It stops at the first blank line or at the next heading.
    """
    lines = text.splitlines()
    index = next(i for i, line in enumerate(lines) if start in line)
    block = [lines[index]]
    for line in lines[index + 1 :]:
        if not line.strip() or line.startswith("#"):
            break
        block.append(line)
    return "\n".join(block)


class TestEditorAndCI(unittest.TestCase):
    configure = read("skills/configure-project/SKILL.md")
    audit = read("skills/audit-practices/SKILL.md")

    def test_configure_project_handles_each_editor(self) -> None:
        block = paragraph(self.configure, "**Editor and CI**")
        for editor, expected in (
            ("VS Code", ".vscode/settings.json"),
            ("VS Code", ".vscode/extensions.json"),
            ("Visual Studio", "Directory.Build.props"),
            ("JetBrains", "without modifying `.idea/`"),
        ):
            with self.subTest(editor=editor, expected=expected):
                line = next(line for line in block.splitlines() if f"**{editor}**" in line)
                self.assertIn(expected, line)

    def test_configure_project_compares_ci_to_check(self) -> None:
        block = paragraph(self.configure, "**Editor and CI**")
        line = next(line for line in block.splitlines() if "**CI**" in line)
        for expected in (
            ".gitlab-ci.yml",
            ".github/workflows",
            'same "verify" command',
            "`github-actions`",
            "`gitlab-ci`",
        ):
            with self.subTest(expected=expected):
                self.assertIn(expected, line)

    def test_audit_loads_each_ci_sheet_by_platform(self) -> None:
        line = next(line for line in self.audit.splitlines() if line.startswith("5. **CI**"))
        self.assertRegex(line, r"github-actions/practices\.md` if `\.github/workflows/` exists")
        self.assertRegex(line, r"gitlab-ci/practices\.md` if `\.gitlab-ci\.yml` exists")

    def test_audit_compares_editor_and_ci(self) -> None:
        line = next(
            line for line in self.audit.splitlines() if line.startswith("- **Editor and CI**")
        )
        for expected in ("competing checker", 'same "verify" command', "Important"):
            with self.subTest(expected=expected):
                self.assertIn(expected, line)


class TestCitedTemplates(unittest.TestCase):
    def test_each_template_cited_by_a_skill_exists(self) -> None:
        cited = 0
        for skill in sorted((ROOT / "skills").glob("*/SKILL.md")):
            text = skill.read_text(encoding="utf-8")
            for name in re.findall(r"\$\{CLAUDE_SKILL_DIR\}/templates/([^`\s]+)", text):
                cited += 1
                with self.subTest(skill=skill.parent.name, modele=name):
                    self.assertTrue((skill.parent / "templates" / name).is_file())
        self.assertGreater(cited, 0, "aucun modèle cité : l'expression ne trouve plus rien")


class TestKitCI(unittest.TestCase):
    WORKFLOW = ROOT / ".github" / "workflows" / "check.yml"

    def active_lines(self) -> list[str]:
        return [
            line
            for line in self.WORKFLOW.read_text(encoding="utf-8").splitlines()
            if line.strip() and not line.lstrip().startswith("#")
        ]

    def job(self, name: str) -> str:
        lines = self.active_lines()
        index = lines.index(f"  {name}:")
        block = []
        for line in lines[index + 1 :]:
            if re.match(r"^ {0,2}\S", line):
                break
            block.append(line)
        return "\n".join(block)

    def test_actions_are_pinned_by_sha(self) -> None:
        uses = re.findall(r"uses:\s*(\S+)", "\n".join(self.active_lines()))
        self.assertTrue(uses)
        for action in uses:
            with self.subTest(action=action):
                if action.startswith("docker://"):
                    self.assertRegex(action, r"@sha256:[0-9a-f]{64}$")
                else:
                    self.assertRegex(action, r"@[0-9a-f]{40}$")

    def test_dependabot_watches_actions(self) -> None:
        dependabot = ROOT / ".github" / "dependabot.yml"
        self.assertTrue(dependabot.is_file())
        self.assertRegex(
            dependabot.read_text(encoding="utf-8"), r'package-ecosystem:\s*"?github-actions"?'
        )

    def test_a_job_runs_ruff_and_mypy_at_kit_versions(self) -> None:
        job = self.job("quality")
        for command in ("ruff check", "ruff format --check", "mypy"):
            with self.subTest(command=command):
                self.assertRegex(job, rf"run:.*\b{command}")
        self.assertRegex(job, r"ruff==\d+\.\d+\.\d+")
        self.assertRegex(job, r"mypy==\d+\.\d+\.\d+")

    def test_a_job_runs_actionlint(self) -> None:
        job = self.job("actionlint")
        self.assertIn("download-actionlint.bash", job)
        self.assertRegex(job, r"run:\s*\$\{\{\s*steps\.get_actionlint\.outputs\.executable\s*\}\}")


class TestPracticesAudit(unittest.TestCase):
    def setUp(self) -> None:
        self.text = read("skills/audit-practices/SKILL.md")

    def test_version_sheets_are_cumulative(self) -> None:
        self.assertIn("and later", self.text)

    def test_two_sheets_targeting_same_files_give_one_rules_file(
        self,
    ) -> None:
        self.assertIn("a single rules file", self.text)

    def test_general_rules_have_their_file(self) -> None:
        self.assertIn(".claude/rules/general.md", self.text)


class TestKitWritingRule(unittest.TestCase):
    def test_the_rule_lives_in_one_file_cited_by_the_three_skills(self) -> None:
        for skill in SKILLS_WITH_RULE:
            with self.subTest(skill=skill):
                text = read(f"skills/{skill}/SKILL.md")
                self.assertIn("docs/kit-writing-rule.md", text)
                self.assertNotIn("The session is in the kit repository", text)
        self.assertEqual(writing_rule().count("The session is in the kit repository"), 1)

    def test_it_covers_sheets_template_and_guide(self) -> None:
        for destination in ("practices/", "templates/", "docs/guide/"):
            self.assertIn(destination, writing_rule())

    def test_it_provides_lessons_file_outside_the_kit(self) -> None:
        self.assertIn("docs/lessons-for-the-kit.md", writing_rule())


class TestUpdateAndLearn(unittest.TestCase):
    def test_update_reads_plugin_library_outside_the_kit(self) -> None:
        self.assertIn(
            "${CLAUDE_SKILL_DIR}/../../practices",
            read("skills/update-practices/SKILL.md"),
        )

    def test_update_accepts_a_lessons_file(self) -> None:
        text = read("skills/update-practices/SKILL.md")
        self.assertIn("lessons-for-the-kit.md", text.split("---", 2)[1])  # argument-hint
        self.assertIn("Lessons that come from another project", text)

    def test_learn_points_to_update_to_integrate_lessons(self) -> None:
        self.assertIn(
            "/update-practices docs/lessons-for-the-kit.md",
            read("skills/learn/SKILL.md"),
        )


if __name__ == "__main__":
    unittest.main()
