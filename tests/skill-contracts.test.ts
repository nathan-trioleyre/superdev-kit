/**
 * Contracts of the skills and the guide.
 *
 * Key phrases that a change must not make disappear.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = path.resolve(import.meta.dirname, "..");
const HOOKS = path.join(ROOT, "skills", "configure-project", "templates", "hooks");
const SKILLS_WITH_RULE = ["audit-practices", "update-practices", "learn"] as const;

function readAbsolute(file: string): string {
  return readFileSync(file, "utf-8");
}

function read(relative: string): string {
  return readAbsolute(path.join(ROOT, relative));
}

function isFile(file: string): boolean {
  return existsSync(file) && statSync(file).isFile();
}

function writingRule(): string {
  return read("docs/kit-writing-rule.md");
}

function lines(text: string): string[] {
  return text.split(/\r?\n/);
}

function countOccurrences(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

/** Names of the sub-folders of `dir` that contain `file`, sorted. */
function foldersWith(dir: string, file: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && isFile(path.join(dir, entry.name, file)))
    .map((entry) => entry.name)
    .sort();
}

function findLine(text: string, predicate: (line: string) => boolean): string {
  const found = lines(text).find(predicate);
  assert.ok(found !== undefined, "no line matches the expected condition");
  return found;
}

/**
 * The block starting at the line containing `start`.
 *
 * It stops at the first blank line or at the next heading.
 */
function paragraph(text: string, start: string): string {
  const all = lines(text);
  const index = all.findIndex((line) => line.includes(start));
  assert.ok(index >= 0, `no line contains ${start}`);
  const block = [all[index] ?? ""];
  for (const line of all.slice(index + 1)) {
    if (line.trim() === "" || line.startsWith("#")) {
      break;
    }
    block.push(line);
  }
  return block.join("\n");
}

describe("configure-project hooks", () => {
  const text = read("skills/configure-project/SKILL.md");
  const hookLines = lines(text).filter((line) => line.includes('"type": "command"'));

  it("documents three hooks", () => {
    assert.equal(hookLines.length, 3, hookLines.join("\n"));
  });

  it("starts each hook command from the project root", () => {
    for (const line of hookLines) {
      assert.ok(line.includes("CLAUDE_PROJECT_DIR"), line.slice(0, 60));
    }
  });

  it("uses the exec form, which needs no shell", () => {
    for (const line of hookLines) {
      assert.ok(line.includes('"command": "node", "args": ["${CLAUDE_PROJECT_DIR}/'), line);
    }
  });

  it("asks only what the code does not answer, without a fixed cap", () => {
    assert.doesNotMatch(text, /At most \*\*4 questions\*\*/);
    assert.match(
      text,
      /only if the code does not give the answer and the answer changes a written file/,
    );
  });

  it("injects the handover note at startup and after /clear only", () => {
    const line = findLine(text, (l) => l.includes('"SessionStart"'));
    assert.ok(line.includes('"matcher": "startup|clear"'), line);
  });

  it("calls the reference scripts", () => {
    for (const script of ["format-file", "verify", "handover"]) {
      assert.ok(
        hookLines.some((line) => line.includes(`hooks/${script}.mjs`)),
        script,
      );
      assert.ok(isFile(path.join(HOOKS, `${script}.mjs`)), script);
    }
  });

  it("only formats the edited file", () => {
    assert.match(text, /modified file/);
    assert.doesNotMatch(text, /ruff format \./);
    assert.match(text, /\.git-blame-ignore-revs/);
  });

  it("uses the detection table in both skills", () => {
    for (const skill of ["configure-project", "audit-practices"]) {
      assert.match(read(`skills/${skill}/SKILL.md`), /practices\/detection\.md/, skill);
    }
  });

  it("does not replace an existing git hook", () => {
    assert.match(text, /is not already set/);
    assert.match(text, /\.git\/hooks\//);
  });

  it("covers Windows and POSIX", () => {
    assert.match(text, /native Windows/);
    assert.match(text, /POSIX/);
  });
});

describe("no preset references", () => {
  it("keeps the practice sheets free of presets", () => {
    const dir = path.join(ROOT, "practices");
    for (const stack of foldersWith(dir, "practices.md")) {
      const text = readAbsolute(path.join(dir, stack, "practices.md")).toLowerCase();
      assert.ok(!text.includes("preset"), stack);
    }
  });

  it("keeps the skills free of presets", () => {
    const dir = path.join(ROOT, "skills");
    for (const skill of foldersWith(dir, "SKILL.md")) {
      const text = readAbsolute(path.join(dir, skill, "SKILL.md")).toLowerCase();
      assert.ok(!text.includes("preset"), skill);
    }
  });
});

describe("CI sheets", () => {
  it("carries the folder name in each CI sheet", () => {
    for (const stack of ["github-actions", "gitlab-ci"]) {
      const sheet = path.join(ROOT, "practices", stack, "practices.md");
      assert.ok(isFile(sheet), stack);
      assert.match(readAbsolute(sheet), new RegExp(`^stack: ${stack}$`, "m"), stack);
    }
  });
});

describe("editor and CI", () => {
  const configure = read("skills/configure-project/SKILL.md");
  const audit = read("skills/audit-practices/SKILL.md");

  it("handles each editor in configure-project", () => {
    const block = paragraph(configure, "**Editor and CI**");
    const cases: readonly (readonly [string, string])[] = [
      ["VS Code", ".vscode/settings.json"],
      ["VS Code", ".vscode/extensions.json"],
      ["Visual Studio", "Directory.Build.props"],
      ["JetBrains", "without modifying `.idea/`"],
    ];
    for (const [editor, expected] of cases) {
      const line = findLine(block, (candidate) => candidate.includes(`**${editor}**`));
      assert.ok(line.includes(expected), `${editor}: ${expected}`);
    }
  });

  it("compares the CI to the check in configure-project", () => {
    const block = paragraph(configure, "**Editor and CI**");
    const line = findLine(block, (candidate) => candidate.includes("**CI**"));
    for (const expected of [
      ".gitlab-ci.yml",
      ".github/workflows",
      'same "verify" command',
      "`github-actions`",
      "`gitlab-ci`",
    ]) {
      assert.ok(line.includes(expected), expected);
    }
  });

  it("loads each CI sheet by platform in the audit", () => {
    const line = findLine(audit, (candidate) => candidate.startsWith("5. **CI**"));
    assert.match(line, /github-actions\/practices\.md` if `\.github\/workflows\/` exists/);
    assert.match(line, /gitlab-ci\/practices\.md` if `\.gitlab-ci\.yml` exists/);
  });

  it("compares editor and CI in the audit", () => {
    const line = findLine(audit, (candidate) => candidate.startsWith("- **Editor and CI**"));
    for (const expected of ["competing checker", 'same "verify" command', "Important"]) {
      assert.ok(line.includes(expected), expected);
    }
  });
});

describe("cited paths", () => {
  it("has every file and folder cited by a skill", () => {
    const dir = path.join(ROOT, "skills");
    let cited = 0;
    for (const skill of foldersWith(dir, "SKILL.md")) {
      const text = readAbsolute(path.join(dir, skill, "SKILL.md"));
      for (const match of text.matchAll(/\$\{CLAUDE_SKILL_DIR\}\/([^`\s]+)/g)) {
        const name = match[1] ?? "";
        if (name.includes("<") || name.includes("*")) continue;
        cited += 1;
        assert.ok(existsSync(path.join(dir, skill, name)), `${skill}: ${name}`);
      }
    }
    assert.ok(cited > 5, "too few paths found: the expression no longer finds them");
  });
});

describe("kit CI", () => {
  const workflow = path.join(ROOT, ".github", "workflows", "check.yml");

  function activeLines(): string[] {
    return lines(readAbsolute(workflow)).filter(
      (line) => line.trim() !== "" && !line.trimStart().startsWith("#"),
    );
  }

  /** The block of the job `name`, without its own header line. */
  function job(name: string): string {
    const all = activeLines();
    const index = all.indexOf(`  ${name}:`);
    assert.ok(index >= 0, `job ${name} not found`);
    const block: string[] = [];
    for (const line of all.slice(index + 1)) {
      if (/^ {0,2}\S/.test(line)) {
        break;
      }
      block.push(line);
    }
    return block.join("\n");
  }

  /** Position of the first line of `block` that runs `command`, or -1. */
  function runIndex(block: string, command: string): number {
    const pattern = new RegExp(`run:\\s*${command}(\\s|$)`);
    return lines(block).findIndex((line) => pattern.test(line));
  }

  it("pins the actions by SHA", () => {
    const uses = [
      ...activeLines()
        .join("\n")
        .matchAll(/uses:\s*(\S+)/g),
    ].map((match) => match[1] ?? "");
    assert.ok(uses.length > 0);
    for (const action of uses) {
      if (action.startsWith("docker://")) {
        assert.match(action, /@sha256:[0-9a-f]{64}$/, action);
      } else {
        assert.match(action, /@[0-9a-f]{40}$/, action);
      }
    }
  });

  it("has dependabot watching actions and npm", () => {
    const dependabot = path.join(ROOT, ".github", "dependabot.yml");
    assert.ok(isFile(dependabot));
    const text = readAbsolute(dependabot);
    assert.match(text, /package-ecosystem:\s*"?github-actions"?/);
    assert.match(text, /package-ecosystem:\s*"?npm"?/);
  });

  it("runs install, tests and check in order in the check job", () => {
    const block = job("check");
    const install = runIndex(block, "npm ci");
    const test = runIndex(block, "npm test");
    const check = runIndex(block, "npm run check");
    assert.ok(install >= 0, "npm ci missing");
    assert.ok(test > install, "npm test must follow npm ci");
    assert.ok(check > test, "npm run check must follow npm test");
  });

  it("runs lint, format check and typecheck in the quality job", () => {
    const block = job("quality");
    for (const command of ["npm run lint", "npm run format:check", "npm run typecheck"]) {
      assert.ok(runIndex(block, command) >= 0, command);
    }
  });

  it("runs actionlint in a job", () => {
    const block = job("actionlint");
    assert.match(block, /download-actionlint\.bash/);
    assert.match(block, /run:\s*\$\{\{\s*steps\.get_actionlint\.outputs\.executable\s*\}\}/);
  });
});

describe("practices audit", () => {
  const text = read("skills/audit-practices/SKILL.md");

  it("makes version sheets cumulative", () => {
    assert.match(text, /and later/);
  });

  it("gives a single rules file for two sheets targeting the same files", () => {
    assert.match(text, /a single rules file/);
  });

  it("has a file for the general rules", () => {
    assert.match(text, /\.claude\/rules\/general\.md/);
  });
});

describe("kit writing rule", () => {
  const sentence = "The session is in the kit repository";

  it("lives in one file cited by the three skills", () => {
    for (const skill of SKILLS_WITH_RULE) {
      const text = read(`skills/${skill}/SKILL.md`);
      assert.ok(text.includes("docs/kit-writing-rule.md"), skill);
      assert.ok(!text.includes(sentence), skill);
    }
    assert.equal(countOccurrences(writingRule(), sentence), 1);
  });

  it("covers sheets, template and guide", () => {
    for (const destination of ["practices/", "templates/", "docs/guide/"]) {
      assert.ok(writingRule().includes(destination), destination);
    }
  });

  it("provides a lessons file outside the kit", () => {
    assert.ok(writingRule().includes("docs/lessons-for-the-kit.md"));
  });
});

describe("independent verification of sheets", () => {
  it("has a read-only verifier agent", () => {
    const agent = read("agents/practices-verifier.md");
    assert.match(agent, /^tools: Read, WebFetch$/m);
    assert.doesNotMatch(agent, /^tools:.*\b(Edit|Write|Bash)\b/m);
  });

  it("requires it before saving a sheet, in the writing rule", () => {
    assert.match(writingRule(), /superdev-kit:practices-verifier/);
    assert.match(writingRule(), /did not write the sheet/);
  });

  it("no longer waits for a line-by-line agreement in update", () => {
    assert.doesNotMatch(read("skills/update-practices/SKILL.md"), /without the user's agreement/);
  });
});

describe("update and learn", () => {
  it("reads the plugin library outside the kit in update", () => {
    assert.ok(
      read("skills/update-practices/SKILL.md").includes("${CLAUDE_SKILL_DIR}/../../practices"),
    );
  });

  it("accepts a lessons file in update", () => {
    const text = read("skills/update-practices/SKILL.md");
    const argumentHint = text.split("---", 2)[1] ?? "";
    assert.ok(argumentHint.includes("lessons-for-the-kit.md"), "argument-hint");
    assert.ok(text.includes("Lessons that come from another project"));
  });

  it("points learn to update to integrate lessons", () => {
    assert.ok(
      read("skills/learn/SKILL.md").includes("/update-practices docs/lessons-for-the-kit.md"),
    );
  });
});

describe("practice rules", () => {
  const text = read("skills/configure-project/SKILL.md");

  it("writes the [judgment] bullets into practices-* rules files", () => {
    assert.match(text, /\.claude\/rules\/practices-<stack>\.md/);
    assert.match(text, /\.claude\/rules\/practices-<theme>\.md/);
    assert.match(text, /only the `\[judgment\]` bullets/);
    assert.match(text, /never the `dependencies` sheet/);
  });

  it("writes one file per stack", () => {
    assert.match(text, /a single file named after the framework/);
    assert.match(text, /`paths:` that do not overlap/);
  });

  it("never targets the whole repository", () => {
    assert.match(text, /never `\*\*` alone/);
  });

  it("stamps each source sheet and updates only on a changed date", () => {
    assert.match(text, /<!-- superdev-kit: /);
    assert.match(text, /when a `last_verified` date differs/);
  });

  it("adds a temporary architecture rule on a new project", () => {
    assert.match(text, /\.claude\/rules\/practices-architecture\.md/);
    assert.match(text, /without `paths:`/);
    assert.match(text, /does not propose answers: the design decides/);
  });

  it("brings the design decisions back into CLAUDE.md", () => {
    assert.match(text, /## Decisions/);
    assert.match(text, /delete `\.claude\/rules\/practices-architecture\.md`/);
  });

  it("never invents a decision", () => {
    assert.match(text, /a topic the design did not settle is reported, never invented/);
    assert.match(text, /ask for its path/);
  });

  it("tells where to plug the diff review in any workflow", () => {
    assert.match(read("docs/guide/05-workflow.md"), /audit-practices diff/);
  });

  it("leaves other rules files alone", () => {
    assert.match(
      text,
      /never touches a file of `\.claude\/rules\/` without the `practices-` prefix/,
    );
    assert.match(
      read("skills/audit-practices/SKILL.md"),
      /`practices-\*\.md` files belong to `\/configure-project`/,
    );
  });
});

describe("audit diff mode", () => {
  const audit = read("skills/audit-practices/SKILL.md");

  it("accepts a diff scope", () => {
    assert.match(audit, /argument-hint: "\[diff \[<ref>\]\]"/);
    assert.match(audit, /merge-base with the main branch/);
  });

  it("checks only the changed lines", () => {
    assert.match(audit, /a gap outside the changes is not reported/);
    assert.match(audit, /`file:line`/);
  });

  it("diff mode writes nothing", () => {
    assert.match(audit, /In diff mode, write nothing and ask nothing/);
    assert.match(audit, /a stack without a sheet is reported in one line/);
  });
});

describe("final review fixes", () => {
  const cp = read("skills/configure-project/SKILL.md");
  const audit = read("skills/audit-practices/SKILL.md");

  it("treats the temporary rule as its own trigger, before the new/existing split", () => {
    assert.match(
      cp,
      /If `\.claude\/rules\/practices-architecture\.md` exists \(earlier run\), whatever the project's state/,
    );
  });

  it("skips the practice rules on the first run of a new project", () => {
    assert.match(cp, /On a new project without a design document, skip this point/);
  });

  it("regenerates when the sheets, the dates or the paths changed", () => {
    assert.match(cp, /when the set of source sheets differs/);
    assert.match(cp, /when the `paths:` no longer match the folders/);
    assert.match(cp, /except `practices-architecture.md`/);
  });

  it("recognizes a kit file by its stamp, not by its name", () => {
    assert.match(cp, /A kit file is one whose first line is the `<!-- superdev-kit: /);
    assert.match(cp, /report the name clash/);
  });

  it("never proposes to delete lines of practices-* or team rules", () => {
    assert.match(audit, /never a `practices-\*\.md` file or a team rule/);
  });

  it("does not report 'no gap' on an empty diff", () => {
    assert.match(audit, /say "no changes since <ref>", not "no gap"/);
    assert.match(audit, /On the main branch, pass the base commit of the task/);
    assert.match(read("docs/guide/05-workflow.md"), /commit de départ de la tâche/);
  });
});

describe("minor review fixes", () => {
  const cp = read("skills/configure-project/SKILL.md");
  const audit = read("skills/audit-practices/SKILL.md");

  it("explains what the stack sheet is read for, without 'only two purposes'", () => {
    assert.doesNotMatch(cp, /it serves only two purposes/);
    assert.match(cp, /its `\[judgment\]` bullets go into rules files/);
  });

  it("asks which design document when several match", () => {
    assert.match(
      cp,
      /if several match or the match is unclear, ask which one is the architecture design/,
    );
  });

  it("lists the deletion of the temporary rule in the preview", () => {
    assert.match(cp, /list its deletion in the preview/);
  });

  it("mentions the practice rules in the description", () => {
    const description = cp.split("\n").find((line) => line.startsWith("description:")) ?? "";
    assert.match(description, /practice rules/);
  });

  it("diff mode: no subagent spawn, old sheet in one line, CI sheets, scoped principle", () => {
    assert.match(
      audit,
      /if you can launch agents; otherwise search inline and say the review covers a sample/,
    );
    assert.match(audit, /report an old sheet in one line/);
    assert.match(audit, /also load the CI sheet of the platform they belong to/);
    assert.match(audit, /\(full audit\) The report is written without asking/);
  });

  it("guide: new-project step in chapter 7, scope of rule cleanup in chapter 6", () => {
    assert.match(read("docs/guide/07-install.md"), /session à part/);
    assert.match(read("docs/guide/06-evolve.md"), /pas les fichiers `practices-\*`/);
  });

  it("marks the 4-question line of the 2026-12-04 design as superseded", () => {
    assert.match(
      read("docs/superpowers/specs/2026-12-04-refonte-plugin-design.md"),
      /remplacé le 2026-12-20/,
    );
  });
});
