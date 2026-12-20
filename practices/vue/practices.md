---
stack: vue
sources:
  - https://vuejs.org/guide/scaling-up/tooling.html
  - https://vuejs.org/guide/typescript/overview.html
  - https://vuejs.org/guide/typescript/composition-api.html
  - https://vuejs.org/guide/essentials/reactivity-fundamentals.html
  - https://vuejs.org/guide/components/props.html
  - https://vuejs.org/guide/components/events.html
  - https://github.com/vuejs/language-tools/blob/master/packages/tsc/README.md
  - https://github.com/vuejs/create-vue/blob/main/template/config/typescript/package.json
  - https://eslint.vuejs.org/user-guide/
  - https://eslint.vuejs.org/rules/multi-word-component-names.html
  - https://eslint.vuejs.org/rules/require-v-for-key.html
  - https://eslint.vuejs.org/rules/no-use-v-if-with-v-for.html
  - https://vite.dev/guide/env-and-mode
  - https://vitest.dev/guide/
last_verified: 2026-12-20
---
## Defaults (new project)
- Package manager: `npm` (`npm ci`, lockfile committed); scaffolding: `npm create vue@latest`
- Linter: `eslint` with `eslint-plugin-vue`; formatter: `prettier`
- Type checking: `vue-tsc`; tests: `vitest`

## Practices
- [judgment] Build with Vite (scaffolded by `create-vue`) and single-file components using `<script setup lang="ts">`.
- [judgment] `ref()` as the main reactivity API; `reactive()` only holds objects and loses reactivity if replaced or destructured.
- [judgment] Check types with `vue-tsc` (a wrapper around `tsc` that understands single-file components): Vite does not type-check; run `vue-tsc --noEmit` (its README) or `vue-tsc --build` (the create-vue `type-check` script).
- [tool] ESLint on `eslint-plugin-vue`'s `flat/recommended` config; with TypeScript, set `parserOptions.parser` (not `parser`) to the TS parser.
- [tool] Multi-word component names, a unique `key` on every `v-for`, never `v-if` on the same element as a `v-for`: rules `vue/multi-word-component-names`, `vue/require-v-for-key` and `vue/no-use-v-if-with-v-for` (`flat/recommended`).
- [judgment] Declare props and emits with types (`defineProps<{…}>()`, `defineEmits<{…}>()`); do not mutate props: copy into a `ref`, derive with `computed`, or emit an event to the parent.
- [judgment] Only variables prefixed with `VITE_` reach the client (`import.meta.env`) and are statically replaced at build time: never put secrets in them.
- [judgment] Test with Vitest (`vitest run` runs once): it reads `vite.config.*`, so existing Vite plugins and configuration carry over.
