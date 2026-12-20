/** Tests for the repository consistency checker (tools/check.ts). */

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, test } from "node:test";

import {
  checkChangelog,
  checkDetection,
  checkLinks,
  checkGeneralSheet,
  checkManifests,
  checkRepo,
  checkSettingsTemplate,
  checkSkill,
  checkStackSheet,
  checkVersionSheet,
  main,
  mainLinks,
  readFrontmatter,
  sourceUrls,
  staleSheets,
} from "../tools/check.ts";

const DESCRIPTION = "Prépare Claude Code pour n'importe quel projet.";

const DEFAULT_CHOICES: readonly string[] = [
  "Gestionnaire de paquets : modules Go",
  "Tests : `go test ./...`",
  "Linter : golangci-lint",
];
const PRACTICES: readonly string[] = [
  "[tool] Erreur jamais ignorée : `errcheck`.",
  "[judgment] Interfaces petites, définies côté consommateur.",
];

interface SheetOptions {
  key?: string;
  value?: string;
  sources?: readonly string[];
  date?: string;
  choices?: readonly string[] | null;
  practices?: readonly string[];
  extra?: string;
}

/** Build the text of a sheet; `choices: null` omits the section. */
function sheet(options: SheetOptions = {}): string {
  const {
    key = "stack",
    value = "go",
    sources = ["https://go.dev/doc"],
    date = "2026-11-28",
    choices = DEFAULT_CHOICES,
    practices = PRACTICES,
    extra = "",
  } = options;
  const lines = ["---", `${key}: ${value}`];
  if (extra !== "") {
    lines.push(extra);
  }
  lines.push("sources:", ...sources.map((s) => `  - ${s}`), `last_verified: ${date}`, "---");
  if (choices !== null) {
    lines.push("## Defaults (new project)", ...choices.map((c) => `- ${c}`), "");
  }
  lines.push("## Practices", ...practices.map((p) => `- ${p}`));
  return `${lines.join("\n")}\n`;
}

function write(root: string, relative: string, content: string): string {
  const file = path.join(root, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, "utf-8");
  return file;
}

/** Run `action` with a fresh temporary folder, removed afterwards. */
function withTempDir<T>(action: (tmp: string) => T): T {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "superdev-check-"));
  try {
    return action(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

async function withTempDirAsync(action: (tmp: string) => Promise<void>): Promise<void> {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "superdev-check-"));
  try {
    await action(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

interface Settings {
  permissions: { allow: string[]; deny: string[] };
  hooks?: object;
}

function validSettings(): Settings {
  return {
    permissions: {
      allow: ["Bash(git status *)"],
      deny: [
        "Read(**/.env)",
        "Read(**/.env.local)",
        "Read(**/.env.*.local)",
        "Read(**/secrets/**)",
        "Read(**/*.pem)",
        "Read(**/*.key)",
        "Bash(git push --force*)",
        "Bash(git reset --hard*)",
      ],
    },
  };
}

function validManifests(root: string): void {
  write(
    root,
    ".claude-plugin/plugin.json",
    JSON.stringify({ name: "superdev-kit", version: "2.0.0", description: DESCRIPTION }),
  );
  write(
    root,
    ".claude-plugin/marketplace.json",
    JSON.stringify({
      name: "superdev-kit",
      owner: { name: "Nathan Trioleyre" },
      plugins: [{ name: "superdev-kit", source: "./", description: DESCRIPTION }],
    }),
  );
}

function anyContains(errors: string[], text: string): boolean {
  return errors.some((e) => e.includes(text));
}

/** Run `main` and collect its output lines. */
function runMain(argv: string[]): { code: number; output: string } {
  const lines: string[] = [];
  const code = main(argv, (line) => lines.push(line));
  return { code, output: lines.join("\n") };
}

function numbered(count: number): string[] {
  return Array.from({ length: count }, (_, i) => `[judgment] Pratique numéro ${String(i)}.`);
}

describe("readFrontmatter", () => {
  test("frontmatter list and scalars", () => {
    const text = "---\nstack: go\nsources:\n  - https://go.dev\n---\ncorps";
    assert.deepEqual(readFrontmatter(text), [
      { stack: "go", sources: ["https://go.dev"] },
      "corps",
    ]);
  });

  test("without frontmatter returns text unchanged", () => {
    assert.deepEqual(readFrontmatter("juste du texte"), [{}, "juste du texte"]);
  });
});

describe("stack sheet", () => {
  function runCheck(text: string, stack = "go"): string[] {
    return withTempDir((tmp) =>
      checkStackSheet(write(tmp, `practices/${stack}/practices.md`, text)),
    );
  }

  test("valid stack sheet has no error", () => {
    assert.deepEqual(runCheck(sheet()), []);
  });

  test("stack differs from folder", () => {
    assert.ok(anyContains(runCheck(sheet({ value: "rust" })), "stack"));
  });

  test("non-https source", () => {
    assert.ok(anyContains(runCheck(sheet({ sources: ["http://go.dev/doc"] })), "sources"));
  });

  test("without source", () => {
    assert.ok(anyContains(runCheck(sheet({ sources: [] })), "sources"));
  });

  test("invalid date", () => {
    assert.ok(anyContains(runCheck(sheet({ date: "2026-13-01" })), "last_verified"));
  });

  test("too many choices", () => {
    const choices = Array.from({ length: 6 }, (_, i) => `Choice ${String(i)}`);
    assert.ok(anyContains(runCheck(sheet({ choices })), "Defaults (new project)"));
  });

  test("without choices", () => {
    assert.ok(anyContains(runCheck(sheet({ choices: null })), "Defaults (new project)"));
  });

  test("21 practices rejected", () => {
    assert.ok(anyContains(runCheck(sheet({ practices: numbered(21) })), "Practices"));
  });

  test("20 practices accepted", () => {
    assert.deepEqual(runCheck(sheet({ practices: numbered(20) })), []);
  });

  test("untagged bullet", () => {
    const errors = runCheck(sheet({ practices: ["Une pratique sans étiquette."] }));
    assert.ok(anyContains(errors, "étiquette"));
  });

  test("tool bullet without quoted rule", () => {
    const errors = runCheck(sheet({ practices: ["[tool] Une pratique sans règle de linter."] }));
    assert.ok(anyContains(errors, "backticks"));
  });
});

describe("version sheet", () => {
  function runCheck(text: string, name = "21"): string[] {
    return withTempDir((tmp) =>
      checkVersionSheet(write(tmp, `practices/angular/versions/${name}.md`, text)),
    );
  }

  function version(options: SheetOptions = {}): string {
    return sheet({
      key: "stack",
      value: "angular",
      choices: null,
      extra: "version: 21",
      ...options,
    });
  }

  test("valid version sheet has no error", () => {
    assert.deepEqual(runCheck(version()), []);
  });

  test("9 practices rejected", () => {
    assert.ok(anyContains(runCheck(version({ practices: numbered(9) })), "Practices"));
  });

  test("with choices rejected", () => {
    const text = sheet({ key: "stack", value: "angular", extra: "version: 21" });
    assert.ok(anyContains(runCheck(text), "Defaults (new project)"));
  });

  test("version differs from file", () => {
    const errors = runCheck(version({ extra: "version: 22" }));
    assert.ok(anyContains(errors, "version « 22 » différent de « 21 »"));
  });
});

describe("general sheet", () => {
  function runCheck(text: string, name = "security"): string[] {
    return withTempDir((tmp) =>
      checkGeneralSheet(write(tmp, `practices/general/${name}.md`, text)),
    );
  }

  test("valid general sheet has no error", () => {
    assert.deepEqual(runCheck(sheet({ key: "theme", value: "security", choices: null })), []);
  });

  test("theme differs from file", () => {
    const errors = runCheck(sheet({ key: "theme", value: "tests", choices: null }));
    assert.ok(anyContains(errors, "theme"));
  });
});

describe("skill", () => {
  function runCheck(content: string, folder = "mon-skill"): string[] {
    return withTempDir((tmp) => {
      write(tmp, `skills/${folder}/SKILL.md`, content);
      return checkSkill(path.join(tmp, "skills", folder));
    });
  }

  function skill(name = "mon-skill", description = "Fait quelque chose.", extraLines = 0): string {
    const body = Array.from({ length: extraLines }, (_, i) => `ligne ${String(i)}`).join("\n");
    return `---\nname: ${name}\ndescription: ${description}\n---\n${body}\n`;
  }

  test("valid skill has no error", () => {
    assert.deepEqual(runCheck(skill()), []);
  });

  test("without frontmatter on line 1", () => {
    assert.ok(anyContains(runCheck(`\n${skill()}`), "ligne 1"));
  });

  test("name differs from folder", () => {
    assert.ok(anyContains(runCheck(skill("autre-nom")), "name"));
  });

  test("description too long", () => {
    assert.ok(anyContains(runCheck(skill("mon-skill", "x".repeat(1537))), "description"));
  });

  test("description of 1536 characters accepted", () => {
    assert.deepEqual(runCheck(skill("mon-skill", "x".repeat(1536))), []);
  });

  test("empty description", () => {
    assert.ok(anyContains(runCheck(skill("mon-skill", "")), "description"));
  });

  test("500 lines rejected", () => {
    // 4 lines of frontmatter + 496 lines of body = 500 lines
    assert.ok(anyContains(runCheck(skill("mon-skill", "Fait quelque chose.", 496)), "500"));
  });

  test("499 lines accepted", () => {
    assert.deepEqual(runCheck(skill("mon-skill", "Fait quelque chose.", 495)), []);
  });

  test("without SKILL.md file", () => {
    const errors = withTempDir((tmp) => {
      fs.mkdirSync(path.join(tmp, "skills", "vide"), { recursive: true });
      return checkSkill(path.join(tmp, "skills", "vide"));
    });
    assert.ok(anyContains(errors, "SKILL.md"));
  });
});

describe("manifests", () => {
  test("valid manifests", () => {
    withTempDir((tmp) => {
      validManifests(tmp);
      assert.deepEqual(checkManifests(tmp), []);
    });
  });

  test("missing manifests", () => {
    const errors = withTempDir((tmp) => checkManifests(tmp));
    assert.ok(anyContains(errors, "plugin.json"));
    assert.ok(anyContains(errors, "marketplace.json"));
  });

  test("non-semver version", () => {
    const errors = withTempDir((tmp) => {
      validManifests(tmp);
      write(
        tmp,
        ".claude-plugin/plugin.json",
        JSON.stringify({ name: "superdev-kit", version: "2.0", description: DESCRIPTION }),
      );
      return checkManifests(tmp);
    });
    assert.ok(anyContains(errors, "version"));
  });

  test("marketplace source differs", () => {
    const errors = withTempDir((tmp) => {
      validManifests(tmp);
      write(
        tmp,
        ".claude-plugin/marketplace.json",
        JSON.stringify({
          name: "superdev-kit",
          owner: { name: "Nathan Trioleyre" },
          plugins: [{ name: "superdev-kit", source: "./autre" }],
        }),
      );
      return checkManifests(tmp);
    });
    assert.ok(anyContains(errors, "source"));
  });
});

describe("settings template", () => {
  function runCheck(settings: Settings): string[] {
    return withTempDir((tmp) =>
      checkSettingsTemplate(
        write(tmp, "skills/configure-project/templates/settings.json", JSON.stringify(settings)),
      ),
    );
  }

  test("valid settings template", () => {
    assert.deepEqual(runCheck(validSettings()), []);
  });

  test("with hooks rejected", () => {
    const settings = validSettings();
    settings.hooks = {};
    assert.ok(anyContains(runCheck(settings), "hooks"));
  });

  test("missing deny rule", () => {
    const settings = validSettings();
    settings.permissions.deny = settings.permissions.deny.filter((r) => r !== "Read(**/.env)");
    assert.ok(anyContains(runCheck(settings), "Read(**/.env)"));
  });

  test("keeps .env.example readable", () => {
    for (const pattern of ["Read(**/.env*)", "Read(./.env*)"]) {
      const settings = validSettings();
      settings.permissions.deny.push(pattern);
      assert.ok(anyContains(runCheck(settings), ".env.example"), pattern);
    }
  });

  test("invalid JSON", () => {
    const errors = withTempDir((tmp) =>
      checkSettingsTemplate(write(tmp, "settings.json", "{pas du json")),
    );
    assert.ok(anyContains(errors, "JSON"));
  });
});

describe("main", () => {
  test("returns 0 on valid empty repo", () => {
    withTempDir((tmp) => {
      validManifests(tmp);
      assert.equal(runMain([tmp]).code, 0);
    });
  });

  test("returns 1 on error", () => {
    withTempDir((tmp) => {
      validManifests(tmp);
      write(tmp, "practices/go/practices.md", sheet({ value: "rust" }));
      assert.equal(runMain([tmp]).code, 1);
    });
  });

  test("repo aggregates errors from all families", () => {
    const errors = withTempDir((tmp) => {
      validManifests(tmp);
      write(tmp, "practices/go/practices.md", sheet({ value: "rust" }));
      write(tmp, "skills/mon-skill/SKILL.md", "pas de frontmatter\n");
      return checkRepo(tmp);
    });
    assert.ok(errors.some((e) => e.startsWith("practices/go/practices.md")));
    assert.ok(errors.some((e) => e.startsWith("skills/mon-skill/SKILL.md")));
  });
});

describe("stale sheets and detection", () => {
  const today = new Date(2027, 0, 1);

  test("old sheet is reported and recent one is not", () => {
    const stale = withTempDir((tmp) => {
      write(tmp, "practices/go/practices.md", sheet({ date: "2026-09-01" }));
      write(tmp, "practices/rust/practices.md", sheet({ value: "rust", date: "2026-12-20" }));
      return staleSheets(tmp, today);
    });
    assert.equal(stale.length, 1, stale.join("\n"));
    assert.ok(stale[0]?.includes("practices/go/practices.md"));
  });

  test("ninety days exactly is not stale", () => {
    const stale = withTempDir((tmp) => {
      write(tmp, "practices/go/practices.md", sheet({ date: "2026-10-03" }));
      return staleSheets(tmp, today);
    });
    assert.deepEqual(stale, []);
  });

  test("stale option fails only on age", () => {
    withTempDir((tmp) => {
      write(tmp, "practices/go/practices.md", sheet({ date: "2020-01-01" }));
      assert.equal(runMain(["--stale", tmp]).code, 1);
    });
  });

  test("a stale sheet is a warning, not an error", () => {
    withTempDir((tmp) => {
      validManifests(tmp);
      write(tmp, "practices/go/practices.md", sheet({ date: "2020-01-01" }));
      write(tmp, "practices/detection.md", "| a | b |\n");
      const { code, output } = runMain([tmp]);
      assert.equal(code, 0, output);
      assert.ok(output.includes("Avertissement"));
    });
  });

  test("detection table must name existing sheets", () => {
    const errors = withTempDir((tmp) => {
      write(tmp, "practices/go/practices.md", sheet());
      write(
        tmp,
        "practices/detection.md",
        "| Repère | Fiches |\n|---|---|\n| `go.mod` | `go` |\n| `x` | `inconnue` |\n",
      );
      return checkDetection(tmp);
    });
    assert.equal(errors.length, 1, errors.join("\n"));
    assert.ok(errors[0]?.includes("inconnue"));
  });

  test("real detection table is consistent", () => {
    const root = path.resolve(import.meta.dirname, "..");
    assert.deepEqual(checkDetection(root), []);
  });
});

describe("source links", () => {
  /** A fetcher that answers from a table, and throws an error with a code for the others. */
  function fakeFetcher(answers: Record<string, number>, code = "ENOTFOUND") {
    return (url: string): Promise<number> => {
      const status = answers[url];
      if (status === undefined) {
        return Promise.reject(new TypeError("fetch failed", { cause: { code } }));
      }
      return Promise.resolve(status);
    };
  }

  test("collects sheet sources and guide sources once", () => {
    const urls = withTempDir((tmp) => {
      write(tmp, "practices/go/practices.md", sheet());
      write(
        tmp,
        "docs/guide/01-a.md",
        "# A\n\n## Sources\n\n- https://example.org/guide\n- https://go.dev/doc/effective_go\n",
      );
      return sourceUrls(tmp);
    });
    assert.ok(urls.includes("https://example.org/guide"), urls.join("\n"));
    assert.equal(urls.filter((url) => url === "https://go.dev/doc/effective_go").length, 1);
  });

  test("404, 410 and an unknown host are dead; a refusal is only unverified", async () => {
    const results = await checkLinks(
      [
        "https://a.test/ok",
        "https://a.test/gone",
        "https://a.test/old",
        "https://a.test/no",
        "https://x.test/",
      ],
      fakeFetcher({
        "https://a.test/ok": 200,
        "https://a.test/gone": 404,
        "https://a.test/old": 410,
        "https://a.test/no": 403,
      }),
    );
    const states = Object.fromEntries(results.map((r) => [r.url, r.state]));
    assert.deepEqual(states, {
      "https://a.test/gone": "dead",
      "https://a.test/old": "dead",
      "https://a.test/no": "unverified",
      "https://x.test/": "dead",
    });
  });

  test("a timeout is unverified, not dead", async () => {
    const results = await checkLinks(
      ["https://slow.test/"],
      fakeFetcher({}, "UND_ERR_CONNECT_TIMEOUT"),
    );
    assert.equal(results[0]?.state, "unverified");
  });

  test("links option fails only on a dead link", async () => {
    await withTempDirAsync(async (tmp) => {
      write(tmp, "docs/guide/01-a.md", "## Sources\n\n- https://a.test/x\n");
      const lines: string[] = [];
      const log = (line: string): void => {
        lines.push(line);
      };
      assert.equal(await mainLinks(tmp, log, fakeFetcher({ "https://a.test/x": 403 })), 0);
      assert.equal(await mainLinks(tmp, log, fakeFetcher({ "https://a.test/x": 404 })), 1);
      assert.ok(
        lines.some((line) => line.startsWith("Lien mort")),
        lines.join("\n"),
      );
    });
  });
});

describe("changelog", () => {
  test("first entry must match the plugin version", () => {
    withTempDir((tmp) => {
      write(tmp, ".claude-plugin/plugin.json", JSON.stringify({ version: "1.2.0" }));
      write(tmp, "CHANGELOG.md", "# Journal\n\n## 1.1.0 : 2026-01-01\n");
      assert.equal(checkChangelog(tmp).length, 1);
      write(tmp, "CHANGELOG.md", "# Journal\n\n## 1.2.0 : 2026-02-01\n\n## 1.1.0 : 2026-01-01\n");
      assert.deepEqual(checkChangelog(tmp), []);
    });
  });

  test("real changelog matches the plugin version", () => {
    assert.deepEqual(checkChangelog(path.resolve(import.meta.dirname, "..")), []);
  });
});
