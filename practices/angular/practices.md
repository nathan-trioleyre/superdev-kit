---
stack: angular
sources:
  - https://angular.dev/style-guide
  - https://angular.dev/tools/cli
  - https://angular.dev/best-practices
  - https://angular.dev/guide/zoneless
  - https://angular.dev/guide/testing/migrating-to-vitest
  - https://github.com/angular-eslint/angular-eslint/blob/main/docs/CONFIGURING_ESLINT.md
  - https://angular.dev/guide/testing
  - https://angular.dev/guide/testing/karma
  - https://angular.dev/reference/versions
  - https://github.com/angular/angular/blob/main/CHANGELOG.md
  - https://angular.dev/guide/di/creating-and-using-services
  - https://angular.dev/guide/di/lazy-loading-services
  - https://angular.dev/guide/templates/control-flow
  - https://angular.dev/api/router/withExperimentalPlatformNavigation
  - https://eslint.org/docs/latest/rules/complexity
  - https://eslint.org/docs/latest/rules/max-depth
last_verified: 2026-11-28
---
## Defaults (new project)
- Package manager: `npm` (`npm ci`, lockfile committed)
- Linter: `angular-eslint` (`npm run lint`); formatter: `prettier` (`npm run format`)
- Tests: `npm test -- --no-watch` (single run)

## Practices
- [judgment] Follow the Angular style guide and generate code with `ng generate` so file names and structure stay standard.
- [judgment] No logic in templates: derived state goes in `computed`, getters or pipes.
- [judgment] Unsubscribe automatically (`async` pipe or a framework mechanism); never a manual `subscribe` that leaks.
- [tool] No `any`: rule `@typescript-eslint/no-explicit-any`.
- [judgment] Keep TypeScript `strict` and strict templates enabled.
- [judgment] Do not edit `package-lock.json` by hand.
- [judgment] Test component behavior through the DOM, not their private members.
- [judgment] Update with `ng update`, one major version at a time, rather than hand-editing the `@angular/*` versions.
- [tool] Limit code complexity: ESLint rules `complexity` (kit threshold: 12, the ESLint default is 20) and `max-depth` (4), as warnings.
