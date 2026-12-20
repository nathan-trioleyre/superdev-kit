---
stack: vue
sources:
  - https://vuejs.org/guide/scaling-up/tooling.html
  - https://vuejs.org/guide/essentials/reactivity-fundamentals.html
  - https://eslint.vuejs.org/user-guide/
  - https://vite.dev/guide/
  - https://vite.dev/guide/env-and-mode
  - https://vitest.dev/guide/
  - https://eslint.org/docs/latest/rules/complexity
  - https://eslint.org/docs/latest/rules/max-depth
last_verified: 2026-11-28
---
## Defaults (new project)
- Package manager: `npm` (`npm ci`, lockfile committed); scaffolding: `npm create vue@latest`
- Linter: `eslint` with `eslint-plugin-vue`; formatter: `prettier`
- Type checking: `vue-tsc`; tests: `vitest`

## Practices
- [judgment] Build with Vite and single-file components using `<script setup lang="ts">`.
- [judgment] `ref()` as the main reactivity API; `reactive()` only holds objects and loses reactivity if replaced or destructured.
- [judgment] Check types with `vue-tsc` (a wrapper around `tsc` that understands single-file components; documented as `vue-tsc --noEmit`, create-vue scripts use `vue-tsc --build`).
- [tool] ESLint on `eslint-plugin-vue`'s `flat/recommended` config; with TypeScript, set `parserOptions.parser` (not `parser`) to the TS parser.
- [tool] Multi-word component names, a unique `key` on every `v-for`, never `v-if` on the same element as a `v-for`: rules `vue/multi-word-component-names`, `vue/require-v-for-key` and `vue/no-use-v-if-with-v-for` (`flat/recommended`).
- [judgment] Declare props and emits with types (`defineProps`, `defineEmits`); do not mutate props.
- [judgment] Only variables prefixed with `VITE_` reach the client (`import.meta.env`) and are frozen at build time: never put secrets in them.
- [judgment] Test with Vitest (`vitest run` runs once): it reads `vite.config.*`, so plugins and Vite configuration carry over.
- [judgment] `npm ci` for reproducible installs; do not edit `package-lock.json` by hand.
- [tool] Limit code complexity: ESLint rules `complexity` (kit threshold: 12, ESLint's default is 20) and `max-depth` (4), as warnings.
