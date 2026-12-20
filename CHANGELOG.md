# Journal des changements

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
