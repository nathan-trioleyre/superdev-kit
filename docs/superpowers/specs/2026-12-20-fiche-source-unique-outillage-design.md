# La fiche, seule source de l'outillage — conception

Date : 2026-12-20. Taille : petit changement.

## Intention

Le kit pose une base solide pour développer avec Claude : le harnais (CLAUDE.md, hooks, permissions, skills), la boucle de vérification sans token (tests, linter, formateur, types, commande « vérifier ») et les pratiques de la stack. Le linter fait partie de cette boucle et reste dans le périmètre du kit.

Le problème est le doublon : les 23 fichiers `pratiques/<stack>/presets/*.template` répètent sous une autre forme les puces `[outil]` des fiches. Il faut donc relire les mêmes règles à deux endroits, sur 13 stacks, alors que la syntaxe de ces outils change souvent.

## Objectifs

- La fiche est la seule source des règles d'outillage : chaque puce `[outil]` nomme l'outil et la règle.
- Sur un projet sans linter ni formateur, `/configurer-projet` propose toujours de les installer, avec accord. Claude écrit la configuration à partir des puces `[outil]` et de la section « Choix par défaut » de la fiche, en suivant la doc officielle de l'outil.
- Pour un écart `[outil]`, `/audit-pratiques` propose d'activer la règle dans la configuration du projet de la même façon. « Pas de linter » est un écart important.

## Non-objectifs

- L'alignement de l'éditeur et de la CI sur les règles (chantier suivant).
- Le garde-fou qui empêche l'implémenteur de modifier les tests (chantier ultérieur).
- Le pre-commit avec gitleaks (`skills/configurer-projet/modeles/pre-commit`), qui relève du harnais : inchangé.

## Anti-objectifs

- Remplacer un outil déjà configuré (black au lieu de ruff) : on le garde, comme aujourd'hui.
- Installer quoi que ce soit sans accord.

## Approches

- **A. Garder les presets.** Ça marche, mais le doublon fiche/preset reste à entretenir.
- **B. La fiche comme seule source (retenue).** On supprime les presets et Claude écrit la configuration d'après la fiche et la doc officielle. Une seule chose à relire. Contrepartie : la configuration générée peut varier un peu d'un projet à l'autre.
- **C. Repérer seulement, sans rien installer.** Écartée : elle va à l'encontre du but, démarrer vite sur une base solide.

## Changements

- Supprimer les dossiers `pratiques/<stack>/presets/` (23 fichiers).
- Fiches : retirer les renvois aux presets dans les puces `[outil]` (36 lignes), en gardant l'outil et la règle entre backticks. `derniere_verification` ne change pas : les règles elles-mêmes ne bougent pas.
- `skills/configurer-projet/SKILL.md` (étape 4) : écrire la configuration à partir de la fiche, et non plus copier un preset.
- `skills/audit-pratiques/SKILL.md` : un écart `[outil]` se corrige dans la configuration du projet, d'après la fiche et la doc officielle. « Pas de linter » est un écart important.
- `skills/actualiser-pratiques/SKILL.md` : retirer la lecture et le format des presets ; une puce `[outil]` cite l'outil et la règle.
- Tests : supprimer `TestCouvertureDesPresets` et retirer la mention du preset dans l'exemple de `tests/test_verifier.py`.
- La conception du 2026-12-04, le README et le guide : retirer les presets.
- Incrémenter `version` dans `.claude-plugin/plugin.json`.

## Laissé au constructeur

- La formulation exacte des puces `[outil]` réécrites, du moment que l'outil et la règle restent visibles.
- Le découpage en commits, un changement logique par commit.
