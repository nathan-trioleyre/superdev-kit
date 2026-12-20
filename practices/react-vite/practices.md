---
stack: react-vite
sources:
  - https://vite.dev/guide/
  - https://vite.dev/guide/features.html
  - https://vite.dev/guide/env-and-mode
  - https://vitest.dev/guide/
  - https://react.dev/learn/you-might-not-need-an-effect
  - https://react.dev/learn/synchronizing-with-effects
  - https://react.dev/learn/removing-effect-dependencies
  - https://react.dev/reference/eslint-plugin-react-hooks
last_verified: 2026-12-20
---
## Defaults (new project)
- Package manager: `npm` (`npm ci`, lockfile committed)
- Linter: `eslint` with `eslint-plugin-react-hooks`; formatter: `prettier`
- Type checking: `tsc -b`; tests: `vitest` (`npm test`)
- Build: Vite (`npm run dev`, `npm run build`)

## Practices
- [judgment] Structure the project with Vite (`dev`, `build`, `preview` scripts) and configure the build in `vite.config.*`.
- [judgment] Vite only transpiles TypeScript and does not type-check: run `tsc --noEmit` next to `vite build`.
- [judgment] Only variables prefixed with `VITE_` reach the client bundle and are statically replaced at build time: never put secrets in them.
- [judgment] Compute derived values during rendering; do not copy props or state into state plus an Effect.
- [judgment] Handle user events in event handlers; reserve Effects for synchronizing with external systems, and give Effects that fetch a cleanup that aborts the request (`AbortController`) or ignores its stale result.
- [judgment] Reset a subtree's state by changing its `key`, not with Effects.
- [tool] Keep `eslint-plugin-react-hooks` enabled (`recommended` config) and never suppress `react-hooks/exhaustive-deps`: fix the Effect's dependencies instead.
- [judgment] Test with Vitest (`vitest run` runs once, `vitest` watches): it reads `vite.config.*`, so existing Vite plugins and configuration carry over.
