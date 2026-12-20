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
last_verified: 2026-11-28
---
## Defaults (new project)
- Package manager: `npm` (`npm ci`, lockfile committed)
- Linter: `eslint` with `typescript-eslint` in flat config; formatter: `prettier`
- Type checking: `tsc --noEmit`
- Tests: `npm test`

## Practices
- [tool] `strict: true` in `tsconfig.json` (the default in recent TypeScript versions).
- [tool] No `any`: rule `@typescript-eslint/no-explicit-any`; prefer `unknown` and narrow the type before use.
- [judgment] Run `tsc --noEmit` alongside tests and lint when type checking is separate from the build (`noEmit` makes it a pure type checker).
- [judgment] `npm ci` for reproducible installs (requires a lockfile, never rewrites it); do not edit `package-lock.json` by hand.
- [judgment] Explicit types on the arguments and return of exported functions (`explicit-module-boundary-types`).
- [judgment] `import type` or `import { type X }` for type-only imports; `verbatimModuleSyntax` enforces it.
- [tool] Limit code complexity: ESLint rules `complexity` (kit threshold: 12, ESLint's default is 20) and `max-depth` (4), as warnings.
- [tool] Checked indexed access and overrides, outside `strict`: `noUncheckedIndexedAccess` and `noImplicitOverride` in `tsconfig.json`.
