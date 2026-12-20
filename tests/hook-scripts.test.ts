// Behavior of the reference hook scripts shipped in skills/configure-project/templates/hooks.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

const HOOKS = path.resolve(
  import.meta.dirname,
  "..",
  "skills",
  "configure-project",
  "templates",
  "hooks",
);

interface HookResult {
  status: number | null;
  stdout: string;
  stderr: string;
}

describe("reference hook scripts", () => {
  let project = "";
  let formatter = "";

  beforeEach(() => {
    project = mkdtempSync(path.join(tmpdir(), "hooks-"));
    // A tiny "formatter" that upper-cases every file it receives.
    formatter = path.join(project, "fmt.mjs");
    writeFileSync(
      formatter,
      'import { readFileSync, writeFileSync } from "node:fs";\n' +
        "for (const file of process.argv.slice(2)) {\n" +
        '  writeFileSync(file, readFileSync(file, "utf8").toUpperCase());\n' +
        "}\n",
    );
  });

  afterEach(() => {
    rmSync(project, { recursive: true, force: true });
  });

  function hook(name: string, args: string[] = [], stdin = ""): HookResult {
    const result = spawnSync(process.execPath, [path.join(HOOKS, `${name}.mjs`), ...args], {
      input: stdin,
      encoding: "utf8",
      env: { ...process.env, CLAUDE_PROJECT_DIR: project },
      cwd: tmpdir(),
    });
    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  }

  it("format-file formats only the edited file", () => {
    const edited = path.join(project, "a.txt");
    const other = path.join(project, "b.txt");
    writeFileSync(edited, "abc");
    writeFileSync(other, "xyz");
    const payload = JSON.stringify({ tool_input: { file_path: edited } });
    const result = hook("format-file", [process.execPath, formatter], payload);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(edited, "utf8"), "ABC");
    assert.equal(readFileSync(other, "utf8"), "xyz");
  });

  it("format-file ignores bad input", () => {
    for (const stdin of ["", "not json", JSON.stringify({ tool_input: {} })]) {
      assert.equal(hook("format-file", [process.execPath], stdin).status, 0);
    }
  });

  it("verify lets a passing command through", () => {
    const result = hook("verify", [process.execPath, "-e", "process.exit(0)"]);
    assert.equal(result.status, 0);
  });

  it("verify blocks with exit 2 and reports the details", () => {
    const result = hook("verify", [
      process.execPath,
      "-e",
      "console.error('boom'); process.exit(1)",
    ]);
    assert.equal(result.status, 2);
    assert.match(result.stdout, /Verification failed/);
    assert.match(result.stderr, /boom/);
  });

  it("handover prints the note only if it exists", () => {
    assert.equal(hook("handover").stdout, "");
    mkdirSync(path.join(project, ".claude"));
    writeFileSync(path.join(project, ".claude", "handover.md"), "## Objective\nfinish");
    assert.match(hook("handover").stdout, /finish/);
  });
});
