---
stack: github-actions
sources:
  - https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions
  - https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax
  - https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/caching-dependencies-to-speed-up-workflows
  - https://docs.github.com/en/code-security/dependabot/working-with-dependabot/keeping-your-actions-up-to-date-with-dependabot
  - https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets
  - https://github.com/rhysd/actionlint
  - https://github.com/rhysd/actionlint/blob/main/docs/usage.md
derniere_verification: 2026-12-20
---
## Choix par défaut (projet neuf)
- Workflow : `.github/workflows/ci.yml`, qui lance la même commande « vérifier » qu'en local, sur `push` de la branche principale et sur `pull_request`
- Lint des workflows : `actionlint`
- Mises à jour des actions : Dependabot (`package-ecosystem: "github-actions"`, chaque semaine)

## Pratiques
- [outil] Épingler chaque action par SHA de commit complet : `uses: owner/action@<SHA de 40 caractères>`, avec la version en commentaire ; prendre le SHA dans le dépôt de l'action, pas dans un fork.
- [outil] Jeton en lecture seule par défaut : `permissions: contents: read` au niveau du workflow ; toute permission non listée passe à `none`.
- [outil] Élever les droits seulement dans le job qui en a besoin : `jobs.<id>.permissions` ; jamais `write-all`.
- [outil] Éviter le déclencheur `pull_request_target` sauf besoin réel ; s'il est utilisé, ne jamais extraire le code de la pull request (forks compris).
- [outil] Pas d'expression `${{ }}` sur une donnée contrôlable par un tiers (titre, corps, nom de branche) directement dans `run:` : la passer par `env:` puis l'utiliser entre guillemets (`"$TITRE"`).
- [jugement] Pour traiter une valeur de contexte non fiable, préférer une action à un script en ligne.
- [outil] Annuler les exécutions devenues inutiles : `concurrency` avec `cancel-in-progress: true`.
- [outil] Borner chaque job : `timeout-minutes` (sans cette clé, GitHub attend 360 minutes).
- [jugement] `strategy.fail-fast` vaut `true` par défaut ; ne le passer à `false` que pour voir tous les résultats d'une matrice.
- [outil] Mettre en cache les dépendances avec le cache intégré des actions `setup-*` ou `actions/cache`, la clé tirée du fichier de verrouillage par `hashFiles()`.
- [jugement] Ne rien mettre de sensible (jetons, identifiants) dans un cache, et ne pas exécuter sans contrôle un contenu restauré : le cache n'est ni signé ni vérifié.
- [jugement] Ne jamais afficher un secret dans les journaux ni le passer en argument de ligne de commande : préférer une variable d'environnement ou l'entrée standard.
- [outil] Masquer toute valeur sensible qui n'est pas un secret GitHub : `::add-mask::`.
- [outil] Linter les workflows avec `actionlint` (sans argument, il parcourt `.github/workflows`) : syntaxe, types des expressions `${{ }}`, scripts `run:` passés à shellcheck.
- [outil] Garder les actions épinglées à jour avec Dependabot : `package-ecosystem: "github-actions"` dans `.github/dependabot.yml`.
