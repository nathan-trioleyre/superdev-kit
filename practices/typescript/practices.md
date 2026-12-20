---
stack: typescript
sources:
  - https://www.typescriptlang.org/tsconfig/
  - https://typescript-eslint.io/getting-started/
  - https://eslint.org/docs/latest/use/configure/configuration-files
  - https://typescript-eslint.io/rules/no-explicit-any/
  - https://typescript-eslint.io/rules/explicit-module-boundary-types/
  - https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-8.html
  - https://docs.npmjs.com/cli/v11/commands/npm-ci
  - https://eslint.org/docs/latest/rules/complexity
  - https://eslint.org/docs/latest/rules/max-depth
  - https://www.typescriptlang.org/tsconfig/verbatimModuleSyntax.html
last_verified: 2026-12-20
---
## Defaults (new project)
- Package manager: `npm` (`npm ci`, lockfile committed)
- Linter: `eslint` with `typescript-eslint` in flat config; formatter: `prettier`
- Type checking: `tsc --noEmit`
- Tests: `npm test`

## Practices
- [tool] `strict: true` in `tsconfig.json` (enabled by default since TypeScript 6.0).
- [tool] No `any`: rule `@typescript-eslint/no-explicit-any`; prefer `unknown` and narrow the type before use.
- [judgment] Run `tsc --noEmit` alongside tests and lint when type checking is separate from the build (`noEmit` makes it a pure type checker).
- [judgment] `npm ci` for reproducible installs (requires a lockfile, never rewrites it); do not edit `package-lock.json` by hand.
- [judgment] Explicit types on the arguments and return of exported functions (`explicit-module-boundary-types`).
- [judgment] `import type` or `import { type X }` for type-only imports; `verbatimModuleSyntax` keeps imports without a `type` modifier and drops the ones with it.
- [tool] Limit code complexity: ESLint rules `complexity` (kit threshold: 12, ESLint's default is 20) and `max-depth` (4), as warnings.
- [tool] Checked indexed access and overrides, outside `strict`: `noUncheckedIndexedAccess` and `noImplicitOverride` in `tsconfig.json`.
