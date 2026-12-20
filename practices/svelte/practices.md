---
stack: svelte
sources:
  - https://svelte.dev/docs/svelte/$state
  - https://svelte.dev/docs/svelte/$derived
  - https://svelte.dev/docs/svelte/$effect
  - https://svelte.dev/docs/svelte/$props
  - https://svelte.dev/docs/svelte/svelte-js-files
  - https://svelte.dev/docs/svelte/stores
  - https://svelte.dev/docs/svelte/basic-markup
  - https://svelte.dev/docs/svelte/snippet
  - https://svelte.dev/docs/svelte/each
  - https://svelte.dev/docs/svelte/@html
  - https://svelte.dev/docs/svelte/typescript
  - https://svelte.dev/docs/svelte/testing
  - https://svelte.dev/docs/svelte/v5-migration-guide
  - https://svelte.dev/docs/cli/sv-create
  - https://svelte.dev/docs/cli/sv-check
  - https://svelte.dev/docs/cli/vitest
  - https://sveltejs.github.io/eslint-plugin-svelte/user-guide/
  - https://sveltejs.github.io/eslint-plugin-svelte/rules/require-each-key/
  - https://sveltejs.github.io/eslint-plugin-svelte/rules/no-at-html-tags/
  - https://github.com/sveltejs/prettier-plugin-svelte
  - https://vite.dev/guide/env-and-mode
last_verified: 2026-12-20
---
## Defaults (new project)
- Package manager: `npm` (`npm ci`, lockfile committed); scaffolding: `npx sv create`
- Linter: `eslint` with `eslint-plugin-svelte` (flat config); formatter: `prettier` with `prettier-plugin-svelte`
- Type checking: `svelte-check`; tests: `vitest` (`npx sv add vitest`)

## Practices
- [judgment] Svelte 5 runes: `$state`, `$derived`, `$effect` and `$props` instead of the legacy reactive `let`, `$:` and `export let`.
- [judgment] Compute values from state with `$derived`, not by assigning state inside an `$effect`: `$effect` is an escape hatch for side effects (DOM, network, third-party libraries).
- [judgment] An `$effect` that sets up a timer, listener or subscription returns a teardown function that cleans it up.
- [judgment] `$state` makes objects and arrays deeply reactive proxies; use `$state.raw` for large values that are only reassigned, and `$state.snapshot` to pass a plain copy to an external API.
- [judgment] Shared reactive state lives in `.svelte.ts` (or `.svelte.js`) modules; a `$state` that is reassigned cannot be exported directly: export an object whose properties are mutated, or getter functions.
- [judgment] Runes replace stores for most shared state; keep stores for complex asynchronous streams or when manual control over updates is needed.
- [judgment] Type props by annotating the destructuring: `let { a, b }: Props = $props()`; do not mutate a prop unless it is declared with `$bindable()`.
- [judgment] Communicate from child to parent with callback props, and listen to DOM events with attributes (`onclick={…}`) rather than `on:click` and `createEventDispatcher` (`createEventDispatcher` is deprecated in Svelte 5).
- [judgment] Pass markup with snippets (`{#snippet}`, `{@render}`) rather than slots, which are deprecated in Svelte 5.
- [tool] A key on every `{#each}` block whose items can be reordered, inserted or removed (`{#each items as item (item.id)}`): rule `svelte/require-each-key`.
- [tool] `{@html}` does not sanitize its content: never pass it untrusted input (XSS); rule `svelte/no-at-html-tags`.
- [tool] Check types with `svelte-check` (`sv check` wraps it): Vite and the Svelte compiler do not do the cross-file analysis that some TypeScript features need; `lang="ts"` on component scripts.
- [tool] ESLint with `eslint-plugin-svelte`'s `svelte.configs.recommended` flat config; with TypeScript, set `languageOptions.parserOptions.parser` to the `typescript-eslint` parser in a block whose `files` matches `**/*.svelte`.
- [tool] Format with Prettier and `prettier-plugin-svelte` (listed in `plugins` of the Prettier configuration).
- [judgment] Variables prefixed with `VITE_` (prefix configurable with `envPrefix`) are exposed in the client-side code after bundling: never put secrets in them.
- [judgment] Test with Vitest; a test file that uses runes must have `.svelte` in its name (e.g. `multiplier.svelte.test.ts` for a TypeScript project); if the code under test uses effects, wrap the test in `$effect.root(() => { ... })` and call the returned function at the end.
