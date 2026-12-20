"""Behaviour of the reference hook scripts (Node)."""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HOOKS = (
    Path(__file__).resolve().parent.parent / "skills" / "configure-project" / "templates" / "hooks"
)
NODE = shutil.which("node")


class TestNodeHooks(unittest.TestCase):
    def setUp(self) -> None:
        if NODE is None:
            self.fail("node is required to test the reference hooks (the hooks run on Node)")
        self._dir = tempfile.TemporaryDirectory()
        self.addCleanup(self._dir.cleanup)
        self.project = Path(self._dir.name)
        # A tiny "formatter" written in Python, run with the current interpreter.
        self.formatter = self.project / "fmt.py"
        self.formatter.write_text(
            "import sys, pathlib\n"
            "for f in sys.argv[1:]:\n"
            "    p = pathlib.Path(f)\n"
            "    p.write_text(p.read_text().upper())\n",
            encoding="utf-8",
        )

    def hook(self, name: str, args: list[str], stdin: str = "") -> subprocess.CompletedProcess[str]:
        env = {**os.environ, "CLAUDE_PROJECT_DIR": str(self.project)}
        return subprocess.run(  # noqa: S603
            [NODE or "node", str(HOOKS / f"{name}.mjs"), *args],
            input=stdin,
            capture_output=True,
            text=True,
            encoding="utf-8",
            env=env,
            cwd=tempfile.gettempdir(),
            check=False,
        )

    def test_format_touches_only_the_edited_file(self) -> None:
        edited = self.project / "a.txt"
        other = self.project / "b.txt"
        edited.write_text("abc", encoding="utf-8")
        other.write_text("xyz", encoding="utf-8")
        payload = json.dumps({"tool_input": {"file_path": str(edited)}})
        result = self.hook("format-file", [sys.executable, str(self.formatter)], payload)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(edited.read_text(encoding="utf-8"), "ABC")
        self.assertEqual(other.read_text(encoding="utf-8"), "xyz")

    def test_format_ignores_bad_input(self) -> None:
        for stdin in ("", "not json", json.dumps({"tool_input": {}})):
            with self.subTest(stdin=stdin):
                self.assertEqual(self.hook("format-file", [sys.executable], stdin).returncode, 0)

    def test_verify_passes_then_blocks(self) -> None:
        ok = self.hook("verify", [sys.executable, "-c", "raise SystemExit(0)"])
        self.assertEqual(ok.returncode, 0)
        ko = self.hook(
            "verify",
            [sys.executable, "-c", "import sys; print('boom', file=sys.stderr); sys.exit(1)"],
        )
        self.assertEqual(ko.returncode, 2)
        self.assertIn("Verification failed", ko.stdout)
        self.assertIn("boom", ko.stderr)

    def test_handover_prints_the_note_only_if_present(self) -> None:
        self.assertEqual(self.hook("handover", []).stdout, "")
        note = self.project / ".claude" / "handover.md"
        note.parent.mkdir()
        note.write_text("## Objective\nfinish", encoding="utf-8")
        self.assertIn("finish", self.hook("handover", []).stdout)


if __name__ == "__main__":
    unittest.main()
