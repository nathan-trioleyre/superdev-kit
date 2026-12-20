# Aligner l'éditeur et la CI sur les règles du projet — conception

Date : 2026-12-20. Taille : projet de taille moyenne, en trois parties indépendantes.

## Intention

Un projet n'a qu'un seul juge : les règles de la fiche, appliquées par l'outil du projet (ruff, ESLint, `dotnet format`…). Aujourd'hui l'éditeur (par exemple Pylance à côté de ruff et mypy) et la CI peuvent appliquer d'autres règles, ce qui donne des erreurs « ça passe chez moi » et trompe Claude. Le kit doit aussi savoir ce qu'est une bonne CI, au même titre qu'il connaît les bonnes pratiques d'une stack.

## Objectifs

1. **Éditeur.** `/configurer-projet` détecte l'éditeur (`.vscode/`, `.idea/`, `*.sln` et `.vs/`) ou le demande une fois si rien n'est détecté (équipe mixte possible). Il règle l'éditeur pour qu'il lise la configuration de l'outil du projet et coupe le contrôleur concurrent.
   - VS Code : fusion dans `.vscode/settings.json` et `.vscode/extensions.json`, sans écraser une clé existante sans accord.
   - Visual Studio : rien à écrire (il lit `.editorconfig` et `Directory.Build.props`), seulement vérifier que les analyseurs s'appliquent à la compilation.
   - JetBrains : quelques lignes de consignes à l'utilisateur, sans toucher à `.idea/`.
   - Autre éditeur : même principe, d'après la documentation de l'éditeur et de l'extension de l'outil.
2. **CI.** Deux nouvelles fiches de pratiques, une par plateforme : `pratiques/github-actions/pratiques.md` et `pratiques/gitlab-ci/pratiques.md`, au format habituel (frontmatter, « Choix par défaut », 20 puces au plus `[outil]` ou `[jugement]`), écrites d'après les sources officielles de chaque plateforme, avec l'accord de Nathan avant enregistrement. `/audit-pratiques` les charge quand `.github/workflows/` ou `.gitlab-ci.yml` existe. `/configurer-projet` compare ce que lance la CI à la commande « vérifier » et propose la correction (avec accord). Il ne crée pas de pipeline de zéro sans demande.
3. **CI du kit.** Relire `.github/workflows/verifier.yml` d'après la fiche `github-actions` une fois écrite, et corriger les écarts.
4. `/audit-pratiques` signale en écart un éditeur ou une CI qui ne suivent pas les règles du projet.

## Non-objectifs

- Le garde-fou qui empêche l'implémenteur de modifier les tests (chantier ultérieur).
- Des fichiers modèles pour l'éditeur ou la CI : la fiche et la documentation officielle font foi, comme pour le linter.
- Configurer `.idea/` à la main.
- D'autres plateformes de CI que GitHub Actions et GitLab CI (une fiche se crée plus tard au même format).

## Anti-objectifs

- Écraser les réglages d'éditeur existants d'un collègue sans accord.
- Qu'une fiche de CI contienne des pratiques sans source officielle.
- Une CI qui lance une liste de contrôles différente de la commande « vérifier » locale.

## Approches

- **A. Fichiers modèles par éditeur et par CI.** Rapide à poser, mais ce sont de nouveaux doublons à entretenir, ce que le chantier précédent vient de supprimer.
- **B. Principe + documentation officielle (retenue).** La règle (« l'éditeur lit la configuration de l'outil ; on coupe le contrôleur concurrent ») est dans les skills, le détail vient de la documentation officielle au moment de l'usage. Aucun fichier à entretenir. Contrepartie : les réglages écrits peuvent varier d'un projet à l'autre.
- **C. Détecter et signaler seulement.** Écartée : elle laisse l'alignement à l'utilisateur, alors que le but est de démarrer vite sur une base cohérente.

## Contraintes

- Une fiche : sources officielles uniquement, `derniere_verification` après une vraie relecture, accord de Nathan avant enregistrement (règle du dépôt).
- Tout est en français ; `SKILL.md` en moins de 500 lignes.
- Aucune modification du projet sans accord ; aucune installation sans accord.
- Les hooks posés dans un projet ne dépendent jamais du plugin.
- Version du plugin incrémentée (`2.2.0`).

## Laissé au constructeur

- Le contenu des deux fiches, issu de la recherche dans les sources officielles (docs.github.com, docs.gitlab.com).
- La place exacte de l'étape « éditeur et CI » dans `/configurer-projet`, et le nombre de questions (4 au plus au total, l'éditeur ne se demande que si rien n'est détecté).
- La détection d'une fiche de CI par `/audit-pratiques` (même mécanisme que les stacks).
- Le découpage en plans : fiches de CI d'abord (elles nourrissent le reste), puis éditeur, puis CI du kit.
