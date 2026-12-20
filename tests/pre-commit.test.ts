// Behavior of the pre-commit template shipped in skills/configure-project/templates.
// The JavaScript checks are exercised with fake eslint and prettier binaries, so the test needs
// only git and a POSIX shell (Git Bash on Windows); it is skipped when no shell is found.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

const PRE_COMMIT = path.resolve(
  import.meta.dirname,
  "..",
  "skills",
  "configure-project",
  "templates",
  "pre-commit",
);
const HAS_SHELL = spawnSync("sh", ["-c", "exit 0"]).status === 0;

/** A fake tool that logs its arguments and exits with the status found in `variable`. */
function fakeTool(file: string, log: string, variable: string): void {
  writeFileSync(file, `#!/bin/sh\nprintf '%s\\n' "$@" >> "${log}"\nexit "\${${variable}:-0}"\n`);
  chmodSync(file, 0o755);
}

describe("pre-commit template", { skip: HAS_SHELL ? false : "no POSIX shell" }, () => {
  let repo = "";

  function git(...args: string[]): void {
    const result = spawnSync("git", args, { cwd: repo, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
  }

  function preCommit(env: Record<string, string> = {}): number | null {
    // If gitleaks is installed it scans the staged files too: they hold no secret.
    return spawnSync("sh", [PRE_COMMIT], {
      cwd: repo,
      encoding: "utf8",
      env: { ...process.env, ...env },
    }).status;
  }

  function stage(name: string): void {
    writeFileSync(path.join(repo, name), "export const a = 1;\n");
    git("add", "--", name);
  }

  beforeEach(() => {
    repo = mkdtempSync(path.join(tmpdir(), "pre-commit-"));
    git("init", "--quiet");
    writeFileSync(path.join(repo, "package.json"), "{}\n");
    const bin = path.join(repo, "node_modules", ".bin");
    mkdirSync(bin, { recursive: true });
    fakeTool(path.join(bin, "eslint"), path.join(repo, "eslint.log"), "FAKE_ESLINT");
    fakeTool(path.join(bin, "prettier"), path.join(repo, "prettier.log"), "FAKE_PRETTIER");
  });

  afterEach(() => {
    rmSync(repo, { recursive: true, force: true });
  });

  it("lets a clean JavaScript file through", () => {
    stage("a.js");
    assert.equal(preCommit(), 0);
  });

  it("blocks the commit when eslint fails", () => {
    stage("a.js");
    assert.notEqual(preCommit({ FAKE_ESLINT: "1" }), 0);
  });

  it("blocks the commit when prettier fails", () => {
    stage("a.js");
    assert.notEqual(preCommit({ FAKE_PRETTIER: "1" }), 0);
  });

  it("passes a path with spaces as one argument", () => {
    stage("my file.js");
    assert.equal(preCommit(), 0);
    const logged = readFileSync(path.join(repo, "eslint.log"), "utf8").split("\n");
    assert.ok(logged.includes("my file.js"), logged.join("|"));
  });

  it("skips the checks when the tools are not installed", () => {
    rmSync(path.join(repo, "node_modules"), { recursive: true, force: true });
    stage("a.js");
    assert.equal(preCommit(), 0);
  });

  it("does nothing without staged files", () => {
    assert.equal(preCommit({ FAKE_ESLINT: "1" }), 0);
  });
});
