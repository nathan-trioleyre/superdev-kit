---
stack: nextjs
sources:
  - https://nextjs.org/docs/app/getting-started
  - https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns
  - https://nextjs.org/docs/app/api-reference/config/eslint
  - https://nextjs.org/blog/next-16
  - https://eslint.org/docs/latest/rules/complexity
  - https://eslint.org/docs/latest/rules/max-depth
  - https://www.typescriptlang.org/tsconfig/
derniere_verification: 2026-11-28
---
## Choix par défaut (projet neuf)
- Gestionnaire de paquets : `npm` (`npm ci`, lockfile commité)
- Linter : `eslint` ; formateur : `prettier`
- Vérification des types : `tsc --noEmit`
- Tests : `npm test` ; build : `npm run build`

## Pratiques
- [jugement] Ne jamais importer de modules serveur, de clients de base de données ni de secrets hors `NEXT_PUBLIC_*` dans les bundles client.
- [jugement] Valider les entrées et l'authentification dans les endpoints et actions serveur ; ne jamais faire confiance aux identifiants ou aux rôles envoyés par le client.
- [jugement] `next/image` et `next/link` pour les images et la navigation interne, plutôt que des `<img>` ou `<a>` bruts.
- [outil] TypeScript `strict: true` et pas de `any` : `strict` (`tsconfig.json`) et `@typescript-eslint/no-explicit-any`.
- [jugement] `npm ci` pour des installations reproductibles ; ne pas modifier `package-lock.json` à la main.
- [outil] Limiter la complexité du code : règles ESLint `complexity` (seuil du kit : 12, le défaut d'ESLint est 20) et `max-depth` (4), en avertissement.
- [outil] Accès indexés et surcharges contrôlés, hors de `strict` : `noUncheckedIndexedAccess` et `noImplicitOverride` dans `tsconfig.json`.
