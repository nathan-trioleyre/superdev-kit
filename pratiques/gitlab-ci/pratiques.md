---
stack: gitlab-ci
sources:
  - https://docs.gitlab.com/ci/yaml/
  - https://docs.gitlab.com/ci/yaml/deprecated_keywords/
  - https://docs.gitlab.com/ci/jobs/job_rules/
  - https://docs.gitlab.com/ci/yaml/workflow/
  - https://docs.gitlab.com/ci/pipelines/pipeline_efficiency/
  - https://docs.gitlab.com/ci/pipelines/settings/
  - https://docs.gitlab.com/ci/variables/
  - https://docs.gitlab.com/ci/pipeline_security/
  - https://docs.gitlab.com/ci/components/
  - https://docs.gitlab.com/ci/yaml/lint/
  - https://docs.gitlab.com/cli/ci/lint/
derniere_verification: 2026-12-20
---
## Choix par défaut (projet neuf)
- Pipeline : `.gitlab-ci.yml`, qui lance la même commande « vérifier » qu'en local, piloté par `workflow:rules` (branche par défaut et merge requests)
- Validation de la syntaxe : CI Lint (éditeur de pipeline, ou `glab ci lint`)
- Cache : `cache:key:files` sur le fichier de verrouillage

## Pratiques
- [outil] Conditions de lancement avec `rules` : `only` et `except` sont des mots-clés dépréciés ; ne pas mélanger des jobs `only/except` et des jobs `rules` dans un même pipeline.
- [outil] Éviter les pipelines en double (branche et merge request) avec `workflow:rules` et `$CI_OPEN_MERGE_REQUESTS`.
- [outil] Lancer un job hors de l'ordre des stages, dès que ses dépendances sont prêtes : `needs`.
- [outil] `interruptible: true` sur les jobs qu'on peut annuler sans risque, avec le réglage « Auto-cancel redundant pipelines » du projet : un job est annulé si un pipeline démarre sur la même référence pour un nouveau commit.
- [outil] Clé de cache calculée sur le contenu du fichier de verrouillage : `cache:key:files` ; s'en tenir aux fichiers de verrouillage, car le plafond de 10 fichiers dépend du feature flag `increase_ci_cache_key_files_limit`, désactivé par défaut.
- [outil] Borner la durée de conservation des artefacts : `artifacts:expire_in`.
- [jugement] Placer les contrôles qui échouent vite (syntaxe, lint) dans un premier stage.
- [outil] Ne lancer un job que si ses fichiers ont changé : `rules:changes`.
- [outil] Réutiliser la configuration avec `include` et les composants CI/CD plutôt que de la dupliquer.
- [outil] Épingler les images par digest (`image: node@sha256:...`) ou, à défaut, tirer d'un registre de confiance ; ne pas mettre de variable dans une référence d'image (`image: node:${VERSION}`).
- [outil] Épingler tout `include` : `ref:` sur un SHA de commit ou un tag protégé, `version:` pour un composant ; pas d'inclusion sans version, et copier un fichier `remote:` dans le dépôt pour l'inclure en `local:`.
- [jugement] Pour un composant du catalogue, épingler une version publiée plutôt que `~latest` ou une référence Git, et la mettre à jour régulièrement.
- [outil] Installer les dépendances aux versions exactes du fichier de verrouillage : `npm ci`, `yarn install --frozen-lockfile`, `pip install -r requirements.txt --require-hashes`, `go mod verify`.
- [jugement] Aucun secret dans `.gitlab-ci.yml` : les plus sensibles dans un gestionnaire de secrets ; à défaut, en variables CI/CD masquées, cachées et protégées.
- [jugement] Masquer une variable ne garantit pas qu'un code malveillant ne la fera pas fuiter : la revue des changements de `.gitlab-ci.yml` doit l'attraper.
- [jugement] Paramétrer un pipeline avec des `inputs` CI/CD plutôt qu'avec des variables de pipeline, et envisager de désactiver ces dernières.
- [outil] Valider `.gitlab-ci.yml` avec CI Lint, qui vérifie aussi la configuration ajoutée par `include`.
