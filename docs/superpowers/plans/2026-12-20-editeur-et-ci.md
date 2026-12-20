# Aligner l'éditeur et la CI — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** Donner au kit deux fiches de CI sourcées (GitHub Actions, GitLab CI), faire aligner l'éditeur et la CI d'un projet sur ses règles par `/configurer-projet` et `/audit-pratiques`, puis remettre la CI du kit d'aplomb d'après sa fiche.

**Architecture :** Les fiches de CI sont des fiches de stack ordinaires (`pratiques/<plateforme>/pratiques.md`), contrôlées par `outils/verifier.py` sans changement. Les skills portent le principe (« l'éditeur et la CI appliquent les règles de l'outil du projet ; on coupe le contrôleur concurrent ») ; le détail vient de la documentation officielle au moment de l'usage, sans fichier modèle.

**Tech Stack :** Markdown, YAML (GitHub Actions), Python `unittest` (`py -m unittest discover -s tests -v`), `py outils/verifier.py`.

**Spec :** `docs/superpowers/specs/2026-12-20-editeur-et-ci-design.md`

## Global Constraints

- Tout est en français ; restent en anglais `SKILL.md`, `settings.json`, clés JSON et YAML, noms d'événements de hook.
- Une fiche : frontmatter `stack` (= nom du dossier), `sources`, `derniere_verification` ; « Choix par défaut (projet neuf) » de 3 à 5 puces ; « Pratiques » de 20 puces au plus, chacune `[outil]` (règle ou option entre backticks) ou `[jugement]`.
- Sources officielles uniquement (documentation de la plateforme, dépôt ou site officiel de l'outil cité). Chaque affirmation vérifiée sur le texte intégral de la page, jamais sur un résumé automatique (un résumé de WebFetch s'est trompé lors du chantier précédent).
- Aucune fiche enregistrée sans l'accord de Nathan.
- `derniere_verification: 2026-12-20` pour les fiches neuves (relecture réelle).
- `SKILL.md` : moins de 500 lignes.
- Aucune modification d'un projet sans accord ; ne jamais écraser une clé de réglage existante sans accord ; ne pas toucher à `.idea/`.
- Commits `type(scope): description en français`, un changement logique par commit, sur `main`, sans pousser ; fin de message : `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- `py outils/verifier.py` rend 0 avant chaque commit. Sous Windows, `python` pointe vers le raccourci du Store : utiliser `py`.
- Version finale du plugin : `2.2.0`.

## Review Focus

- Un projet qui a déjà `.vscode/settings.json` avec des réglages d'un collègue : fusion clé par clé, rien d'écrasé sans accord.
- Une équipe mixte (VS Code et Visual Studio, ou JetBrains) : chaque éditeur détecté est traité, pas seulement le premier.
- Un projet avec les deux CI (`.github/workflows/` et `.gitlab-ci.yml`) : les deux fiches sont chargées.
- Une CI qui lance des contrôles absents de la commande « vérifier » (ou l'inverse) : signalé comme écart, correction proposée et non imposée.
- Un projet sans CI : `/configurer-projet` ne crée pas de pipeline sans demande ; il peut la proposer d'après « Choix par défaut ».

---

### Task 1 : Fiche GitHub Actions

**Files :**
- Create : `pratiques/github-actions/pratiques.md`
- Test : `tests/test_contrats_skills.py`

**Interfaces :**
- Produces : classe `TestFichesCI` avec `test_la_fiche_github_actions_existe(self)` ; Task 2 y ajoute `test_la_fiche_gitlab_ci_existe`. La fiche `github-actions` est lue par la Task 4.

- [ ] **Step 1 : test qui échoue.** `TestFichesCI.test_la_fiche_github_actions_existe` : `(RACINE / "pratiques" / "github-actions" / "pratiques.md").is_file()`.
- [ ] **Step 2 : lancer** `py -m unittest tests.test_contrats_skills.TestFichesCI -v`. Attendu : FAIL.
- [ ] **Step 3 : recherche.** Lire sur docs.github.com, en texte intégral : durcissement de sécurité des actions (épinglage par SHA complet, `permissions` minimales du `GITHUB_TOKEN`, `pull_request_target`, injection de scripts par les expressions), syntaxe des workflows (`concurrency`, `timeout-minutes`, `strategy.matrix`), mise en cache des dépendances, Dependabot pour les actions (`package-ecosystem: github-actions`), environnements et secrets. Pour l'outil de lint, le dépôt officiel d'`actionlint`. Garder la liste des URL lues.
- [ ] **Step 4 : rédiger** la fiche au format du kit. « Choix par défaut » : un workflow qui lance la même commande « vérifier » qu'en local, le lint des workflows, la mise à jour des actions. « Pratiques » : 20 puces au plus, chacune rattachée à une URL de `sources`.
- [ ] **Step 5 : montrer la fiche à Nathan** et attendre son accord (règle du dépôt). Intégrer ses corrections.
- [ ] **Step 6 : lancer** la suite et `py outils/verifier.py`. Attendu : PASS, code 0.
- [ ] **Step 7 : commit** `feat(pratiques): ajouter la fiche GitHub Actions`.

### Task 2 : Fiche GitLab CI

**Files :**
- Create : `pratiques/gitlab-ci/pratiques.md`
- Test : `tests/test_contrats_skills.py`

**Interfaces :**
- Consumes : `TestFichesCI` (Task 1).

- [ ] **Step 1 : test qui échoue.** `test_la_fiche_gitlab_ci_existe`, même forme.
- [ ] **Step 2 : lancer** la classe. Attendu : FAIL sur ce test seul.
- [ ] **Step 3 : recherche.** Lire sur docs.gitlab.com, en texte intégral : référence `.gitlab-ci.yml` (`rules`, `workflow:rules`, `needs`, `interruptible`, `timeout`, `cache`, `artifacts:expire_in`), efficacité des pipelines, variables CI/CD protégées et masquées, sécurité des pipelines, validation (CI Lint, `glab ci lint`), `include` et composants CI/CD. Garder la liste des URL lues.
- [ ] **Step 4 : rédiger** la fiche, même structure que la Task 1.
- [ ] **Step 5 : montrer à Nathan** et attendre son accord.
- [ ] **Step 6 : lancer** la suite et le vérificateur. Attendu : PASS, code 0.
- [ ] **Step 7 : commit** `feat(pratiques): ajouter la fiche GitLab CI`.

### Task 3 : Skills qui alignent l'éditeur et la CI

**Files :**
- Modify : `skills/configurer-projet/SKILL.md` (étape 1 point 4 : inventorier l'éditeur ; nouvelle sous-partie « Éditeur et CI » dans l'étape 4 ; étape 2 : la question de l'éditeur ne se pose que si rien n'est détecté, dans la limite des 4 questions)
- Modify : `skills/audit-pratiques/SKILL.md` (étape 1 : charger `github-actions` si `.github/workflows/` existe, `gitlab-ci` si `.gitlab-ci.yml` existe ; écarts éditeur et CI)
- Modify : `README.md` (CI dans la liste des stacks ; ligne de `/configurer-projet`)
- Test : `tests/test_contrats_skills.py`

**Interfaces :**
- Consumes : les fiches `github-actions` et `gitlab-ci` (Tasks 1 et 2).

- [ ] **Step 1 : tests qui échouent.** Classe `TestEditeurEtCI` :
  - `test_configurer_projet_traite_chaque_editeur` : le texte de `skills/configurer-projet/SKILL.md` contient `.vscode/settings.json`, `.vscode/extensions.json`, `Visual Studio`, `.idea/` et `JetBrains`.
  - `test_configurer_projet_compare_la_ci_a_verifier` : il contient `.gitlab-ci.yml`, `.github/workflows` et la phrase-clé `même commande « vérifier »`.
  - `test_audit_charge_les_fiches_de_ci` : `skills/audit-pratiques/SKILL.md` contient `github-actions` et `gitlab-ci`.
- [ ] **Step 2 : lancer** la classe. Attendu : FAIL sur les trois.
- [ ] **Step 3 : `configurer-projet`.** Étape 1 point 4 : ajouter l'éditeur (`.vscode/`, `.idea/`, `*.sln` avec `.vs/`). Étape 2 : si aucun éditeur n'est détecté, demander lesquels l'équipe utilise (plusieurs possibles), en comptant dans les 4 questions. Étape 4, nouvelle sous-partie « Éditeur et CI », chacune avec accord :
  - principe : l'éditeur et la CI appliquent les règles de l'outil du projet (sa configuration) ; couper le contrôleur concurrent (exemple : contrôle de types de Pylance quand mypy est l'outil) ; réglages écrits d'après la documentation officielle de l'éditeur et de l'extension ;
  - VS Code : fusionner dans `.vscode/settings.json` et `.vscode/extensions.json`, montrer le diff, ne jamais écraser une clé existante sans accord ;
  - Visual Studio : rien à écrire ; vérifier que `.editorconfig` et `Directory.Build.props` portent les règles (et `EnforceCodeStyleInBuild`) ;
  - JetBrains : donner les consignes en quelques lignes, ne pas modifier `.idea/` ;
  - autre éditeur : même principe ;
  - CI (`.github/workflows`, `.gitlab-ci.yml`) : elle doit lancer la même commande « vérifier » qu'en local ; signaler un écart et proposer la correction ; sans CI, proposer celle de « Choix par défaut » de la fiche de la plateforme, sans la créer sans demande.
- [ ] **Step 4 : `audit-pratiques`.** Étape 1 : charger la fiche de la plateforme de CI présente (les deux si les deux existent). Dans les écarts : éditeur qui applique d'autres règles que l'outil du projet ; CI qui ne lance pas la même chose que « vérifier ».
- [ ] **Step 5 : README.** Ajouter GitHub Actions et GitLab CI à la liste des stacks ; ligne `/configurer-projet` : « … propose le linter de la stack, aligne l'éditeur et la CI ».
- [ ] **Step 6 : lancer** la suite, le vérificateur, et `wc -l skills/*/SKILL.md` (chaque fichier < 500). Attendu : PASS, code 0.
- [ ] **Step 7 : commit** `feat(skills): aligner l'éditeur et la CI sur les règles du projet`.

### Task 4 : La CI du kit d'après sa fiche, version 2.2.0

**Files :**
- Modify : `.github/workflows/verifier.yml`
- Create (si la fiche le recommande) : `.github/dependabot.yml`
- Modify : `.claude-plugin/plugin.json` (`version` → `2.2.0`)
- Test : `tests/test_contrats_skills.py`

**Interfaces :**
- Consumes : la fiche `pratiques/github-actions/pratiques.md` (Task 1).

- [ ] **Step 1 : comparer** `verifier.yml` à chaque puce de la fiche `github-actions` ; lister les écarts (garder la liste pour le message final).
- [ ] **Step 2 : tests qui échouent.** Pour chaque écart vérifiable par lecture du fichier, un test dans une classe `TestCIDuKit`. Si la fiche demande l'épinglage par SHA : `test_les_actions_sont_epinglees_par_sha` — chaque ligne `uses:` de `verifier.yml` correspond à `@[0-9a-f]{40}`. Si elle demande Dependabot pour les actions : `test_dependabot_surveille_les_actions` — `.github/dependabot.yml` contient `package-ecosystem: "github-actions"` (ou sans guillemets).
- [ ] **Step 3 : lancer** `TestCIDuKit`. Attendu : FAIL.
- [ ] **Step 4 : corriger** `verifier.yml` (et créer `dependabot.yml`). Les SHA viennent des pages de publication officielles des actions (`actions/checkout`, `actions/setup-python`), avec la version en commentaire (`# v4.x.y`). Ne pas inventer un SHA : s'il ne peut pas être lu, laisser le tag et le noter.
- [ ] **Step 5 : version** `2.2.0`.
- [ ] **Step 6 : lancer** la suite et le vérificateur. Attendu : PASS, code 0. (La CI elle-même ne tourne qu'au prochain push, que Nathan décide.)
- [ ] **Step 7 : commit** `ci(verifier): appliquer la fiche GitHub Actions` (version 2.2.0 incluse).
