---
stack: typescript
sources:
  - https://www.typescriptlang.org/tsconfig/
  - https://nodejs.org/en/learn/getting-started/introduction-to-nodejs
  - https://typescript-eslint.io/getting-started/
  - https://eslint.org/docs/latest/use/configure/configuration-files
  - https://typescript-eslint.io/rules/no-explicit-any/
  - https://typescript-eslint.io/rules/explicit-module-boundary-types/
  - https://docs.npmjs.com/cli/v11/commands/npm-ci
  - https://eslint.org/docs/latest/rules/complexity
  - https://eslint.org/docs/latest/rules/max-depth
derniere_verification: 2026-11-28
---
## Choix par défaut (projet neuf)
- Gestionnaire de paquets : `npm` (`npm ci`, lockfile commité)
- Linter : `eslint` avec `typescript-eslint` en configuration plate ; formateur : `prettier`
- Vérification des types : `tsc --noEmit`
- Tests : `npm test`

## Pratiques
- [outil] `strict: true` dans `tsconfig.json` (valeur par défaut des versions récentes de TypeScript).
- [outil] Pas de `any` : règle `@typescript-eslint/no-explicit-any` ; préférer `unknown` et restreindre le type avant usage.
- [jugement] Lancer `tsc --noEmit` avec les tests et le lint quand la vérification des types est séparée du build (`noEmit` en fait un pur vérificateur de types).
- [jugement] `npm ci` pour des installations reproductibles (exige un lockfile, ne le réécrit jamais) ; ne pas modifier `package-lock.json` à la main.
- [jugement] Types explicites sur les arguments et le retour des fonctions exportées (`explicit-module-boundary-types`).
- [jugement] `import type` ou `import { type X }` pour les imports de types seuls ; `verbatimModuleSyntax` l'impose.
- [outil] Limiter la complexité du code : règles ESLint `complexity` (seuil du kit : 12, le défaut d'ESLint est 20) et `max-depth` (4), en avertissement.
- [outil] Accès indexés et surcharges contrôlés, hors de `strict` : `noUncheckedIndexedAccess` et `noImplicitOverride` dans `tsconfig.json`.
