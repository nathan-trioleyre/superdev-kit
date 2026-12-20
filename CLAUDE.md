# superdev-kit

Plugin Claude Code (`/superdev-kit:<skill>`) : configuration de projet, audit des bonnes pratiques, guide. Voir [README.md](README.md). Conception : `docs/superpowers/specs/2026-12-04-refonte-plugin-design.md`.

## Commandes
- Tout vérifier (lint, format, types, tests, cohérence) : `npm run verify`
- Tests du vérificateur et des hooks : `npm test`
- Cohérence du dépôt (fiches, skills, manifestes, modèle de settings) : `npm run check` (code 0 attendu avant chaque commit)
- Fiches de plus de 90 jours : `npm run check:stale`
- Lint, formatage et types : `npm run lint`, `npm run format:check`, `npm run typecheck` (réglages dans `eslint.config.js`, `.prettierrc.json` et `tsconfig.json`, les mêmes que la CI)
- Outillage : Node 22.18 ou plus, TypeScript exécuté directement (pas de compilation), dépendances de dev épinglées et `package-lock.json` commité ; le dépôt applique sa propre fiche `practices/typescript/practices.md`.

## Règles
- Langues : ce que Claude lit est en **anglais** (corps des `SKILL.md`, fiches de pratiques, modèles de `CLAUDE.md`, règle d'écriture, agents, messages des scripts de hooks) ; ce que lisent les humains reste en **français** (README, CHANGELOG, guide, conception et plans). Le code est en anglais (identifiants, commentaires, docstrings, noms de tests, de fichiers et de dossiers, clés JSON et YAML, noms d'événements de hook) ; seuls les messages affichés par `tools/check.py` restent en français. Les noms des skills, fichiers et dossiers sont en anglais (`/configure-project`, `practices/`, `templates/`).
- Une fiche de pratiques (`practices/<stack>/practices.md`) a un frontmatter (`stack`, `sources`, `last_verified`), une section `## Defaults (new project)` de 3 à 5 puces et une section `## Practices` de 20 puces au plus, chacune étiquetée `[tool]` ou `[judgment]`. Détails dans la conception.
- Jamais de fiche sans source officielle ni sans l'accord de Nathan ; `last_verified` ne change qu'après une vraie relecture des sources.
- `SKILL.md` : moins de 500 lignes, cas d'usage au début de la description.
- Les hooks posés dans un projet ne dépendent jamais du plugin.
- Chaque publication incrémente `version` dans `.claude-plugin/plugin.json`.

## Git
- Commits `type(scope): description en français` (types en anglais : `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`), un changement logique par commit.
- Directement sur `main` (dépôt personnel), sans pousser sauf demande.
