# La fiche, seule source de l'outillage — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** Supprimer les presets d'outils (`pratiques/<stack>/presets/`) et faire de la fiche de pratiques la seule source des règles d'outillage.

**Architecture :** Les puces `[outil]` des fiches gardent l'outil et la règle entre backticks, sans renvoi à un fichier. Les skills `configurer-projet` et `audit-pratiques` demandent à Claude d'écrire la configuration du projet à partir de la fiche et de la doc officielle de l'outil, avec l'accord de l'utilisateur avant toute installation. Un test de contrat interdit toute réapparition des renvois à `presets/`.

**Tech Stack :** Markdown, Python `unittest` (`python -m unittest discover -s tests -v`), `python outils/verifier.py`.

**Spec :** `docs/superpowers/specs/2026-12-20-fiche-source-unique-outillage-design.md`

## Global Constraints

- Tout est en français ; restent en anglais `SKILL.md`, `settings.json`, clés JSON et YAML, noms d'événements de hook.
- `derniere_verification` des fiches ne change pas (les règles ne bougent pas, seuls les renvois disparaissent).
- Une puce `[outil]` garde une règle entre backticks (le vérificateur l'exige).
- `SKILL.md` : moins de 500 lignes.
- Commits `type(scope): description en français`, un changement logique par commit, directement sur `main`, sans pousser.
- Fin de chaque message de commit : `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- `python outils/verifier.py` doit rendre 0 avant chaque commit.
- Le pre-commit avec gitleaks (`skills/configurer-projet/modeles/pre-commit`) ne change pas.

## Review Focus

- Un réglage présent dans un preset mais dans aucune puce de sa fiche (ex. liste de règles `select` de ruff, `level` de PHPStan) disparaît avec la suppression : le signaler à Nathan avant de supprimer, sans ajouter de puce sans source.
- Une puce dont le renvoi au preset est retiré ne doit pas perdre sa règle entre backticks.
- Un renvoi `presets/` oublié dans une fiche, un skill ou un test ne doit pas passer la suite de tests.
- Un projet déjà outillé (black au lieu de ruff) ne doit toujours pas se voir proposer de remplacement.
- `/configurer-projet` ne doit rien installer sans accord, même sur un projet vide.

---

### Task 1 : Fiches sans renvoi aux presets

**Files :**
- Modify : `pratiques/*/pratiques.md` (angular, csharp-dotnet, docker, go, java-spring, nextjs, php, python, react-vite, rust, typescript, vue : 36 lignes ; repérer avec `grep -rn "preset" pratiques --include=*.md`)
- Modify : `tests/test_verifier.py` (constante `PRATIQUES`, ligne de `errcheck`)
- Test : `tests/test_contrats_skills.py`

**Interfaces :**
- Produces : classe `TestAucunRenvoiAuxPresets` dans `tests/test_contrats_skills.py`, méthode `test_les_fiches_ne_citent_pas_de_preset(self)` ; Task 2 y ajoute `test_les_skills_ne_citent_pas_de_preset`.

- [ ] **Step 1 : écrire le test qui échoue.** Dans `tests/test_contrats_skills.py`, ajouter `TestAucunRenvoiAuxPresets.test_les_fiches_ne_citent_pas_de_preset` : pour chaque `RACINE / "pratiques" / "*" / "pratiques.md"`, `assertNotIn("presets/", texte)` et `assertNotIn("preset", texte.lower())` en sous-test nommé par la stack.
- [ ] **Step 2 : lancer** `python -m unittest tests.test_contrats_skills.TestAucunRenvoiAuxPresets -v`. Attendu : FAIL sur les 12 stacks.
- [ ] **Step 3 : inventaire des réglages perdus.** Pour chaque stack, lire ses fichiers `presets/*.template` et noter les réglages qu'aucune puce ni « Choix par défaut » de la fiche ne mentionne. Ne rien ajouter aux fiches pour eux ; garder la liste pour le message final à Nathan.
- [ ] **Step 4 : réécrire les 36 lignes.** Retirer chaque renvoi `(presets/…)` ou `` `presets/…` `` ; dans « Choix par défaut », garder l'outil et la commande (ex. `ruff` (`ruff check`, `ruff format`)). Pour PHP, garder « Laravel Pint avec le preset `per` » (c'est un réglage de Pint, pas un fichier du kit) mais sans chemin ; le test ci-dessus interdit alors le mot « preset » : reformuler en « règles `per` de Pint ». Retirer aussi l'exemple de `tests/test_verifier.py` : `[outil] Erreur jamais ignorée : `errcheck`.`
- [ ] **Step 5 : lancer** la suite complète et `python outils/verifier.py`. Attendu : tests de ce test PASS (le test de couverture des presets passe encore, les dossiers existent), vérificateur code 0.
- [ ] **Step 6 : commit** `refactor(pratiques): retirer les renvois aux presets des fiches`.

### Task 2 : Skills qui écrivent la configuration d'après la fiche

**Files :**
- Modify : `skills/configurer-projet/SKILL.md` (lignes 27, 70, 71)
- Modify : `skills/audit-pratiques/SKILL.md` (lignes 31, 78)
- Modify : `skills/actualiser-pratiques/SKILL.md` (lignes 29, 60, 65, 68)
- Test : `tests/test_contrats_skills.py`

**Interfaces :**
- Consumes : `TestAucunRenvoiAuxPresets` de la Task 1.

- [ ] **Step 1 : test qui échoue.** Ajouter `test_les_skills_ne_citent_pas_de_preset` : pour chaque `skills/*/SKILL.md`, `assertNotIn("presets/", texte)` et `assertNotIn("preset", texte.lower())`.
- [ ] **Step 2 : lancer** la classe. Attendu : FAIL sur les trois skills.
- [ ] **Step 3 : `configurer-projet`.** Étape 4, point 1 : si le projet n'a aucun linter ni formateur, proposer ceux de la section « Choix par défaut » de la fiche ; après accord, écrire leur configuration à l'emplacement habituel à partir des puces `[outil]` de la fiche et de la doc officielle de l'outil (version du projet), puis lister les paquets à installer avec la commande du gestionnaire et attendre l'accord avant d'installer. Point 2 inchangé sauf retrait de « le preset » (« ne proposer l'installation que si rien n'est configuré »). Ligne 27 : « le preset de linter » devient « le linter par défaut ».
- [ ] **Step 4 : `audit-pratiques`.** Ligne 31 : « la règle du linter est active dans la configuration ». Ligne 78 : « activer la règle dans la configuration du linter du projet, écrite d'après la fiche et la doc officielle de l'outil, avec accord » ; ajouter que l'absence de linter ou de formateur est un écart important du rapport, avec l'outil recommandé par la fiche et la doc officielle.
- [ ] **Step 5 : `actualiser-pratiques`.** Ligne 29 : lire la fiche et ses `versions/*.md` seulement. Ligne 60 : exemple `- [outil] Pas de `any` : règle `@typescript-eslint/no-explicit-any`.` Ligne 65 : « (citer l'outil et la règle) ». Supprimer la ligne 68 (presets).
- [ ] **Step 6 : lancer** la suite complète et `python outils/verifier.py`. Attendu : PASS, code 0.
- [ ] **Step 7 : commit** `feat(skills): écrire la configuration d'outillage d'après la fiche`.

### Task 3 : Supprimer les presets, mettre à jour la documentation et la version

**Files :**
- Delete : `pratiques/*/presets/` (23 fichiers)
- Modify : `tests/test_contrats_skills.py` (supprimer `TestCouvertureDesPresets`)
- Modify : `CLAUDE.md` (ligne 10 : retirer « le contenu des presets d'outils »)
- Modify : `docs/superpowers/specs/2026-12-04-refonte-plugin-design.md` (lignes 29, 33, 56, 62, 86, 95, 117, 122, 137 : retirer ou reformuler les presets de linter)
- Modify : `.claude-plugin/plugin.json` (`version` : `2.0.0` → `2.1.0`)

- [ ] **Step 1 : avant de supprimer,** montrer à Nathan l'inventaire des réglages perdus (Task 1, step 3) et attendre son avis ; ne supprimer qu'après son accord.
- [ ] **Step 2 : supprimer** les dossiers `presets/` avec `git rm -r pratiques/*/presets` et la classe `TestCouvertureDesPresets`.
- [ ] **Step 3 : documentation.** Dans la conception du 2026-12-04, remplacer chaque mention par « la configuration du linter est écrite d'après la fiche » et retirer `presets/` de l'arborescence (ligne 86) ; garder la mention des modèles `.editorconfig` et `pre-commit` (ligne 98). Vérifier README et `docs/guide/*` : aucune mention à retirer d'après `grep` (confirmer par `grep -rn preset README.md docs/guide`).
- [ ] **Step 4 : version** `2.1.0` dans `.claude-plugin/plugin.json`.
- [ ] **Step 5 : vérifier.** `python -m unittest discover -s tests -v` (PASS) ; `python outils/verifier.py` (code 0) ; `grep -rniE "preset" --include=*.md --include=*.py --include=*.json . --exclude-dir=.worktrees --exclude-dir=plans --exclude-dir=specs` ne rend plus de renvoi aux fichiers supprimés (la conception du 2026-12-20 et ce plan en parlent, c'est normal).
- [ ] **Step 6 : commit** `chore(pratiques): supprimer les presets d'outils` (version 2.1.0 incluse).
