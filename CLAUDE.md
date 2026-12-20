# superdev-kit

Plugin Claude Code (`/superdev-kit:<skill>`) : configuration de projet, audit des bonnes pratiques, guide. Voir [README.md](README.md). Conception : `docs/superpowers/specs/2026-12-04-refonte-plugin-design.md`.

## Commandes
- Tests du vérificateur : `python -m unittest discover -s tests -v`
- Cohérence du dépôt (fiches, skills, manifestes, modèle de settings) : `python tools/check.py` (code 0 attendu avant chaque commit)
- Lint, formatage et types : `uvx ruff@0.17.8 check`, `uvx ruff@0.17.8 format`, `uvx mypy@2.5.0` (réglages dans `pyproject.toml`, mêmes versions que la CI)

## Règles
- Tout est en français. Restent en anglais : `SKILL.md`, `settings.json`, les clés JSON et YAML, les noms d'événements de hook, et le code (identifiants, commentaires, docstrings, noms de tests, de fichiers et de dossiers). Dans le code, restent en français les messages affichés et les textes comparés au contenu des fiches et des skills.
- Une fiche de pratiques (`pratiques/<stack>/pratiques.md`) a un frontmatter (`stack`, `sources`, `derniere_verification`), une section « Choix par défaut (projet neuf) » de 3 à 5 puces et une section « Pratiques » de 20 puces au plus, chacune étiquetée `[outil]` ou `[jugement]`. Détails dans la conception.
- Jamais de fiche sans source officielle ni sans l'accord de Nathan ; `derniere_verification` ne change qu'après une vraie relecture des sources.
- `SKILL.md` : moins de 500 lignes, cas d'usage au début de la description.
- Les hooks posés dans un projet ne dépendent jamais du plugin.
- Chaque publication incrémente `version` dans `.claude-plugin/plugin.json`.

## Git
- Commits `type(scope): description en français` (types en anglais : `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`), un changement logique par commit.
- Directement sur `main` (dépôt personnel), sans pousser sauf demande.
