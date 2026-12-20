# Journal des changements

## 2.6.0 : 2026-12-20

### Ajouté
- Fiche de pratiques `svelte` (Svelte 5 : runes, snippets, `sv`, `eslint-plugin-svelte`, `svelte-check`, Vitest), venue du projet flemmargement et vérifiée contre ses sources ; détectée par `svelte` dans `package.json`.

## 2.5.0 : 2026-12-20

### Ajouté
- `/configure-project` pose les pratiques `[judgment]` de la stack et des principes généraux en règles ciblées `.claude/rules/practices-*.md` (au lieu de ne charger que les écarts trouvés par l'audit) : elles sont sous les yeux de tout agent qui écrit ou relit du code, quel que soit le workflow. Elles sont régénérées quand une fiche change ; les autres règles du projet ne sont jamais touchées.
- Sur un projet neuf, une règle temporaire liste les sujets d'architecture que la conception doit trancher ; relancé, `/configure-project` reporte les décisions du document de conception dans `## Decisions` de `CLAUDE.md` et la retire.
- `/audit-practices diff [<ref>]` : relecture des seuls changements contre les fiches, en lecture seule, appelable par le relecteur de n'importe quel workflow.

### Changé
- L'interview de `/configure-project` n'est plus limitée à 4 questions : seulement ce que le code ne dit pas et qui change un fichier écrit.
- Guide : chapitres 2, 5, 6 et 7 complétés ; anti-objectif de la conception d'origine précisé.

## 2.4.0 : 2026-12-20

### Corrigé
- Pre-commit : une erreur d'ESLint ou de Prettier bloque enfin le commit (elle était affichée puis ignorée) ; les noms de fichiers avec espaces passent ; ruff du projet (uv, `.venv`) avant le ruff global ; rustfmt prend l'édition du `Cargo.toml` au lieu de 2021 ; gofmt ne tourne plus sans fichier Go. Testé (`tests/pre-commit.test.ts`).
- Hooks déclarés en forme exec (`"command": "node"` et `"args"`) : une seule ligne commitée pour Linux, macOS, Git Bash et PowerShell, au lieu d'une variante PowerShell incompatible avec un `settings.json` partagé.
- Hook de vérification (`Stop`) : ne relance pas la commande si rien n'a changé depuis son dernier succès, et ne renvoie Claude au travail qu'une fois par tour (`stop_hook_active`), puis prévient l'utilisateur.
- Note de passation : injectée seulement au démarrage et après `/clear` (matcher `startup|clear`), avec sa date, et signalée comme ancienne après 7 jours.
- `/configure-project` : propose une commande « vérifier » si le projet n'en a pas, rappelle que `core.hooksPath` est à activer par chaque collègue, supprime le `settings.json.bak` après relecture.
- README et `CLAUDE.md` : plus de référence à `tools/check.py`. Détection de `*.slnx`. Le workflow mensuel complète l'issue ouverte au lieu d'en créer une nouvelle.
- Restes de la refonte supprimés (dossier `.worktrees/refonte`, worktree et branche fusionnée).

### Changé
- Fiches : la fiche `typescript` devient la base de tout projet npm ; les puces qu'elle porte déjà (complexité, `any`, `npm ci`, options de `tsconfig`) sont retirées des fiches Angular, Next.js, React-Vite et Vue. Angular : `strictTemplates` en `[tool]`. C# : `EnforceCodeStyleInBuild` remplace la puce d'information sur `.slnx`.
- `/configure-project` écrit la fiche d'une stack qui n'en a pas (au lieu de seulement le signaler), pour que le kit reste utilisable sur n'importe quelle stack.

- Fiches de stack et de version relues puce par puce : chaque puce est appuyée par une page officielle précise (et non plus une page d'accueil), reformulée selon sa source ou retirée ; sources mortes ou périmées remplacées (PHPUnit 13, pages Pages Router de Next.js 12, documentation archivée d'Angular 11).
- Une fiche n'est plus enregistrée sur l'accord ligne à ligne de Nathan, mais après la vérification d'un agent neuf qui ne l'a pas écrite (`practices-verifier`, règle d'écriture).

### Ajouté
- Agent `practices-verifier` (lecture seule, modèle léger) : vérifie chaque puce d'une fiche contre ses sources avant l'enregistrement.
- `/learn` lit aussi la mémoire automatique du projet (entrées `feedback` et `project`).
- `/audit-practices` propose de retirer de `.claude/rules/` les règles dont l'écart est corrigé.
- `npm run check:links` : ouvre chaque source des fiches et du guide (échec seulement sur un lien mort) ; lancé chaque mois par le workflow de fraîcheur.
- `npm run check` vérifie que la première entrée du journal porte la version de `plugin.json`.
- `$schema` dans le modèle de `settings.json` ; `claude plugin validate` dans la CI.
- Guide : retirer l'ancien kit d'un projet, mettre à jour le plugin.

## 2.3.0 : 2026-12-20

### Changé
- Ce que Claude lit est en anglais (corps des skills, fiches de pratiques, modèles, agent, messages des hooks) ; ce que lisent les humains reste en français. Les fichiers générés dans un projet suivent la langue du projet.
- Les hooks de référence sont écrits en Node (même commande `node` sur tous les systèmes).
- Skills, dossiers, fiches et documents renommés en anglais : `/configure-project`, `/audit-practices`, `/update-practices`, `/learn`, `/handover`, `practices/`, `templates/`, `practices-explorer`, fiches générales `security`, `database`, `dependencies`, `personal-data`, `observability`, `accessibility`, chapitres du guide.
- L'outillage du dépôt passe de Python à Node et TypeScript (`npm run verify` : eslint, prettier, tsc, tests `node:test`, cohérence) : un seul runtime pour le kit et ses hooks.
- Licence MIT.

### Corrigé
- Le hook de formatage ne reformate plus tout le projet à chaque modification : il formate le seul fichier modifié. Le reformatage global devient une étape à part, dans un commit seul, avec `.git-blame-ignore-revs`.
- Les hooks sont des scripts de référence portables (Node) copiés tels quels dans le projet, au lieu d'une commande à réécrire à chaque fois (formatage, vérification, passation de session). Testés sous Windows et Linux.
- Le hook de passation injecte la note dans le contexte au lieu de seulement la signaler.
- Modèle pre-commit : contrôle par dossier de manifeste (monorepo), Rust sur les seuls fichiers indexés, C# ajouté, avertissements pour gitleaks absent et fichiers partiellement indexés.
- Règles `deny` élargies : `.env.staging`, `.env.development`, `.env.test`, `git push <remote> <branche> --force`, `git clean`.
- Fiches générales : `solid` (sources de référence), `security` (OWASP Top 10:2025), `database` (PostgreSQL, SQL Server et MySQL).
- La règle d'écriture dans le kit n'existe plus qu'en un exemplaire (`docs/kit-writing-rule.md`).

### Ajouté
- `practices/detection.md` : table repère du projet vers fiches à charger, utilisée par `/configure-project` et `/audit-practices`.
- Fiches générales : `dependencies`, `personal-data`, `observability`, `accessibility`.
- Gestion des fiches de version (guide, chapitre 6).
- `tools/check.ts` : avertissement des fiches de plus de 90 jours, option `--stale`, contrôle de la table de détection. Workflow mensuel `freshness.yml` qui ouvre une issue.
- Agent `practices-explorer` (lecture seule, Haiku) pour l'audit des gros dépôts ; l'audit compare au rapport précédent.
- Description du marketplace.
