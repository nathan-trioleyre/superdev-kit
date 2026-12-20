---
stack: react-vite
sources:
  - https://vite.dev/guide/
  - https://vite.dev/guide/env-and-mode
  - https://vitest.dev/guide/
  - https://react.dev/learn/you-might-not-need-an-effect
  - https://react.dev/reference/eslint-plugin-react-hooks
  - https://typescript-eslint.io/getting-started/
  - https://eslint.org/docs/latest/rules/complexity
  - https://eslint.org/docs/latest/rules/max-depth
last_verified: 2026-11-28
---
## Defaults (new project)
- Package manager: `npm` (`npm ci`, lockfile committed)
- Linter: `eslint` with `eslint-plugin-react-hooks`; formatter: `prettier`
- Type checking: `tsc -b`; tests: `vitest` (`npm test`)
- Build: Vite (`npm run dev`, `npm run build`)

## Practices
- [judgment] Structure the project with Vite (`dev`, `build`, `preview`); `vite.config.*` and `tsconfig*.json` remain the single source of build and type settings.
- [judgment] Only variables prefixed with `VITE_` reach the client bundle and are frozen at build time: never put secrets in them.
- [tool] TypeScript `strict: true` and no `any` (prefer `unknown`, then narrow): `@typescript-eslint/no-explicit-any`, with `tsc -b` for types.
- [judgment] Compute derived values during rendering; do not copy props or state into state plus an Effect.
- [judgment] Handle user events in event handlers; reserve Effects for synchronizing with external systems and clean up requests (cancellation flag or `AbortController`).
- [judgment] Reset a subtree's state by changing its `key`, not with Effects.
- [tool] Keep `eslint-plugin-react-hooks` enabled and fix its warnings instead of disabling them.
- [judgment] Test with Vitest (`vitest run` runs once, `vitest` watches): it reads `vite.config.*`, so aliases and plugins carry over.
- [judgment] `npm ci` for reproducible installs; do not edit `package-lock.json` by hand.
- [tool] Limit code complexity: ESLint rules `complexity` (kit threshold: 12, ESLint's default is 20) and `max-depth` (4), as warnings.
