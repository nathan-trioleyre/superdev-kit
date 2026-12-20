# Les bonnes pratiques dans la boucle : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** que les pratiques `[judgment]` du kit soient sous les yeux de Claude à la conception, à l'écriture et à la relecture, quel que soit le workflow.

**Architecture :** tout passe par des skills en Markdown (`configure-project`, `audit-practices`) et par ce que toute session Claude Code lit (`CLAUDE.md`, `.claude/rules/`). Aucun code exécutable nouveau : chaque comportement est protégé par un test de contrat dans `tests/skill-contracts.test.ts` (phrases clés qui ne doivent pas disparaître), comme le reste du dépôt.

**Tech Stack :** Markdown (skills, anglais), TypeScript exécuté par Node 22.18+ (`node:test`), ESLint, Prettier, `tools/check.ts`.

**Spec :** `docs/superpowers/specs/2026-12-20-pratiques-dans-la-boucle-design.md` (à lire en entier avant toute tâche).

## Global Constraints

- Ce que Claude lit est en anglais (corps des `SKILL.md`) ; README, guide, journal et conception en français.
- `SKILL.md` : moins de 500 lignes (contrôlé par `npm run check`).
- Les règles posées dans un projet ne dépendent jamais du plugin : elles sont copiées, jamais référencées par un chemin du plugin.
- Le kit n'écrit dans `.claude/rules/` que des fichiers préfixés `practices-` ; il ne touche jamais un autre fichier de ce dossier. Les fichiers `<stack>.md` et `general.md` de `/audit-practices` gardent leur nom et leur forme.
- Seules les puces `[judgment]` vont dans les règles ; jamais les `[tool]` ; jamais la fiche `dependencies`.
- `paths:` jamais `**` seul ; la règle temporaire `practices-architecture.md` est la seule sans `paths:`.
- Le mode `diff` de l'audit n'écrit rien et ne pose aucune question.
- Plus de plafond de 4 questions dans l'interview : une question seulement si le code ne donne pas la réponse et si elle change un fichier écrit.
- Commits `type(scope): description en français`, sur `main`, avec la ligne `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` ; `npm run verify` vert avant chaque commit.
- Version `2.5.0` dans `.claude-plugin/plugin.json`, entrée `## 2.5.0 : <date>` en tête de `CHANGELOG.md` (contrôlé par `npm run check`).

## Review Focus

1. Projet existant qui a déjà des fichiers `.claude/rules/` écrits par l'équipe ou par l'ancien audit : ils ne doivent être ni renommés, ni fusionnés, ni modifiés (test : Task 2, `leaves other rules files alone`).
2. Projet neuf relancé sans document de conception : `/configure-project` doit demander le chemin ou garder la règle temporaire, jamais inventer des décisions (test : Task 3, `never invents a decision`).
3. Relecture `diff` appelée par un sous-agent sur une stack sans fiche : une ligne, aucune création de fiche (test : Task 4, `diff mode writes nothing`).
4. Fichiers `practices-*.md` d'un projet dont une fiche a changé : mise à jour proposée seulement si une date `last_verified` diffère (test : Task 2, `stamps each source sheet`).
5. Projet en multi-stack (Angular et C#) : un fichier par stack, `paths:` disjoints, framework et `typescript` réunis en un seul fichier (test : Task 2, `one file per stack`).

---

### Task 1 : interview sans plafond fixe (D)

**Files:**
- Modify: `skills/configure-project/SKILL.md` (étape 2), `README.md` (ligne `/superdev-kit:configure-project`), `docs/guide/07-install.md` (étape 1 de « Démarrer un projet »)
- Test: `tests/skill-contracts.test.ts`

**Interfaces:**
- Produces : la phrase de principe de l'étape 2, reprise par la Task 3 (la question « projet neuf ? » est une question de l'interview).

- [ ] **Step 1 : test qui échoue.** Dans `describe("configure-project hooks")`, ajouter :

```ts
it("asks only what the code does not answer, without a fixed cap", () => {
  assert.doesNotMatch(text, /At most \*\*4 questions\*\*/);
  assert.match(text, /only if the code does not give the answer and the answer changes a written file/);
});
```

- [ ] **Step 2 : lancer** `node --test tests/skill-contracts.test.ts`. Attendu : FAIL sur ce test.
- [ ] **Step 3 : réécrire le premier paragraphe de l'étape 2** de `configure-project` : une question à la fois, pré-remplie, que l'utilisateur confirme, corrige ou passe ; posée « only if the code does not give the answer and the answer changes a written file » (`CLAUDE.md`, contexte métier, règles) ; pas de nombre maximal ; l'éditeur n'est demandé que s'il n'est pas détecté. Dans le README et le guide, remplacer « quatre questions au plus » par « quelques questions, seulement celles auxquelles le code ne répond pas ».
- [ ] **Step 4 : lancer** `npm run verify`. Attendu : PASS.
- [ ] **Step 5 : commit** `feat(configure-project): interview sans plafond fixe, seulement ce que le code ne dit pas`.

### Task 2 : pratiques posées en règles `practices-*.md` (A)

**Files:**
- Modify: `skills/configure-project/SKILL.md` (nouvelle sous-étape de l'étape 3 et étape 5 « existing configuration »), `skills/audit-practices/SKILL.md` (une phrase dans l'étape 4)
- Test: `tests/skill-contracts.test.ts`

**Interfaces:**
- Consumes : `practices/detection.md` (fiches de stack, fiches de version « et après », seconde table des fiches générales), comme l'étape 1 de l'audit.
- Produces : les noms de fichiers `.claude/rules/practices-<stack>.md` et `.claude/rules/practices-<theme>.md`, et le commentaire de tête `<!-- superdev-kit: <chemin de fiche> <last_verified>, ... -->` ; la Task 3 s'appuie sur « les `paths:` viennent de l'organisation des dossiers ».

- [ ] **Step 1 : tests qui échouent.** Nouveau `describe("practice rules")` sur `skills/configure-project/SKILL.md` :

```ts
it("writes the [judgment] bullets into practices-* rules files", () => {
  assert.match(text, /\.claude\/rules\/practices-<stack>\.md/);
  assert.match(text, /\.claude\/rules\/practices-<theme>\.md/);
  assert.match(text, /only the `\[judgment\]` bullets/);
  assert.match(text, /never the `dependencies` sheet/);
});
it("one file per stack", () => {
  assert.match(text, /a single file named after the framework/);
  assert.match(text, /`paths:` that do not overlap/);
});
it("never targets the whole repository", () => {
  assert.match(text, /never `\*\*` alone/);
});
it("stamps each source sheet", () => {
  assert.match(text, /<!-- superdev-kit: /);
  assert.match(text, /only if a `last_verified` date differs/);
});
it("leaves other rules files alone", () => {
  assert.match(text, /never touches a file of `\.claude\/rules\/` without the `practices-` prefix/);
  assert.match(read("skills/audit-practices/SKILL.md"), /`practices-\*\.md` files belong to `\/configure-project`/);
});
```

- [ ] **Step 2 : lancer** `node --test tests/skill-contracts.test.ts`. Attendu : FAIL sur ces cinq tests.
- [ ] **Step 3 : `configure-project`, étape 3** : ajouter le point **Practice rules** selon la spec, section A (fichiers, ciblage, une ligne courte par puce sans changer le sens ni le nom de l'outil, traduite dans la langue du projet, aucune puce retirée sans le dire, alerte dans l'aperçu au-delà d'environ 40 lignes chargées pour un même fichier de code avec proposition de resserrer les `paths:`, commentaire de tête qui liste chaque fiche source et son `last_verified`). Les tests attendent ces formulations exactes : « only the `[judgment]` bullets », « never the `dependencies` sheet », « a single file named after the framework », « `paths:` that do not overlap », « never `**` alone », « `<!-- superdev-kit: ` ». Étape 5 : un `practices-*.md` existant est régénéré « only if a `last_verified` date differs », avec avant/après et accord ; « never touches a file of `.claude/rules/` without the `practices-` prefix ».
- [ ] **Step 4 : `audit-practices`, étape 4** : ajouter « The `practices-*.md` files belong to `/configure-project`: the audit neither writes nor deletes them; its own rules stay in `<stack>.md` and `general.md`. »
- [ ] **Step 5 : lancer** `npm run verify` (et `wc -l skills/*/SKILL.md`, chaque fichier < 500). Attendu : PASS.
- [ ] **Step 6 : commit** `feat(configure-project): poser les pratiques [judgment] en règles ciblées`.

### Task 3 : règle temporaire d'architecture et report des décisions (B)

**Files:**
- Modify: `skills/configure-project/SKILL.md` (étapes 1, 3 et 6), `skills/configure-project/templates/CLAUDE.md.template` (commentaire de `## Decisions`)
- Test: `tests/skill-contracts.test.ts`

**Interfaces:**
- Consumes : la phrase de l'interview (Task 1), les fichiers `practices-*` et leurs `paths:` (Task 2).
- Produces : le fichier `.claude/rules/practices-architecture.md` (sans `paths:`), supprimé au report des décisions.

- [ ] **Step 1 : tests qui échouent.** Dans `describe("practice rules")` :

```ts
it("adds a temporary architecture rule on a new project", () => {
  assert.match(text, /\.claude\/rules\/practices-architecture\.md/);
  assert.match(text, /without `paths:`/);
  assert.match(text, /does not propose answers: the design decides/);
});
it("brings the design decisions back into CLAUDE.md", () => {
  assert.match(text, /## Decisions/);
  assert.match(text, /then delete `\.claude\/rules\/practices-architecture\.md`/);
});
it("never invents a decision", () => {
  assert.match(text, /a topic the design did not settle is reported, never invented/);
  assert.match(text, /ask for its path/);
});
```

- [ ] **Step 2 : lancer** la suite de contrats. Attendu : FAIL sur ces trois tests.
- [ ] **Step 3 : `configure-project`** :
  - étape 1 : reconnaître un **projet neuf** (pas de code métier ; un squelette de générateur compte comme neuf) et chercher un document de conception (`docs/**/*design*.md`, `docs/**/specs/*.md`, ou le chemin donné) ;
  - étape 3, projet neuf sans document de conception : avec accord, écrire `.claude/rules/practices-architecture.md` sans `paths:` (liste des sujets tirés des fiches qui concernent le projet, sujets sans objet retirés, « does not propose answers: the design decides », et la consigne de relancer `/superdev-kit:configure-project` une fois la conception écrite) ;
  - étape 3, document de conception présent : une ligne par décision qui répond à un sujet, environ 10 au plus, dans `## Decisions` de `CLAUDE.md`, avec aperçu ; « a topic the design did not settle is reported, never invented » ; les `paths:` des règles de la Task 2 viennent de l'organisation des dossiers décidée ; « then delete `.claude/rules/practices-architecture.md` » ; document introuvable alors que la règle temporaire existe : « ask for its path », sinon garder la règle ;
  - étape 6 : sur un projet neuf, rappeler l'ordre (concevoir dans une session à part, puis relancer `/configure-project`).
  - `CLAUDE.md.template` : le commentaire de `## Decisions` mentionne qu'on y reporte les décisions du document de conception.
- [ ] **Step 4 : lancer** `npm run verify`. Attendu : PASS, `SKILL.md` < 500 lignes.
- [ ] **Step 5 : commit** `feat(configure-project): règle temporaire d'architecture et report des décisions de conception`.

### Task 4 : relecture d'un diff, `/audit-practices diff [<ref>]` (C)

**Files:**
- Modify: `skills/audit-practices/SKILL.md` (frontmatter `argument-hint`, nouvelle section « Diff mode »)
- Test: `tests/skill-contracts.test.ts`

**Interfaces:**
- Consumes : l'étape 1 actuelle de l'audit (chargement des fiches), l'agent `superdev-kit:practices-explorer`.
- Produces : l'appel `/superdev-kit:audit-practices diff [<ref>]`, cité par le guide (Task 5).

- [ ] **Step 1 : tests qui échouent.** Nouveau `describe("audit diff mode")` :

```ts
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
```

- [ ] **Step 2 : lancer** la suite de contrats. Attendu : FAIL sur ces trois tests.
- [ ] **Step 3 : `audit-practices`** : `argument-hint: "[diff [<ref>]]"` ; section « Diff mode » selon la spec, section C (référence par défaut : le merge-base with the main branch, sinon `HEAD` ; portée `git diff <ref>` plus les fichiers non suivis ; fiches des stacks touchées et fiches générales pertinentes ; `[judgment]` seulement, sur les changements, « a gap outside the changes is not reported » ; écart = `file:line`, pratique, source, gravité ; sortie en conversation, Critique et Important d'abord, « no gap » est une réponse valide ; « In diff mode, write nothing and ask nothing » : pas de rapport, pas de règle, pas de fiche, « a stack without a sheet is reported in one line » ; gros diff : `practices-explorer`). Sans argument, l'audit complet est inchangé. Mettre le cas d'usage dans la description (« or to review a diff against the practices before merging »).
- [ ] **Step 4 : lancer** `npm run verify`. Attendu : PASS.
- [ ] **Step 5 : commit** `feat(audit-practices): relecture d'un diff contre les pratiques, en lecture seule`.

### Task 5 : guide, conception d'origine, journal et version 2.5.0

**Files:**
- Modify: `docs/guide/02-context.md`, `docs/guide/05-workflow.md`, `docs/guide/06-evolve.md`, `docs/guide/07-install.md`, `README.md`, `docs/superpowers/specs/2026-12-04-refonte-plugin-design.md`, `CHANGELOG.md`, `.claude-plugin/plugin.json`
- Test: `tests/skill-contracts.test.ts`

**Interfaces:**
- Consumes : les noms produits par les Tasks 1 à 4.

- [ ] **Step 1 : test qui échoue.** Dans `describe("practice rules")` :

```ts
it("tells where to plug the diff review in any workflow", () => {
  assert.match(read("docs/guide/05-workflow.md"), /audit-practices diff/);
});
```

- [ ] **Step 2 : lancer** la suite. Attendu : FAIL.
- [ ] **Step 3 : documenter**, en français :
  - chapitre 2 : les fichiers `practices-*.md` posés par le kit (ce qu'ils contiennent, quand ils se chargent) ;
  - chapitre 5 : sur un projet neuf, l'ordre configurer → concevoir (la règle temporaire liste les sujets) → reconfigurer ; faire appeler `/superdev-kit:audit-practices diff` par le relecteur de chaque tâche ou à la fin de chaque fonctionnalité, quel que soit le workflow ;
  - chapitre 6 : entretien des règles `practices-*` (relancer `/configure-project` après une mise à jour des fiches) ;
  - chapitre 7 et README : la ligne de `audit-practices` mentionne le mode `diff` ;
  - conception du 2026-12-04 : remplacer l'anti-objectif « Des pratiques chargées à chaque session alors que le projet les respecte déjà » par le texte de la spec, section Documentation ;
  - `CHANGELOG.md` : entrée `## 2.5.0 : <date du jour>` (Ajouté : règles `practices-*`, règle temporaire d'architecture et report des décisions, mode `diff` ; Changé : interview sans plafond fixe) ; `plugin.json` : `2.5.0`.
- [ ] **Step 4 : lancer** `npm run verify` et `npm run check:links`. Attendu : PASS, aucun lien mort.
- [ ] **Step 5 : commit** `docs: les pratiques dans la boucle (guide, conception, journal) et version 2.5.0`.
