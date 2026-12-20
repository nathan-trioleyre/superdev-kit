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
last_verified: 2026-11-28
---
## Defaults (new project)
- Package manager: `npm` (`npm ci`, lockfile committed)
- Linter: `eslint`; formatter: `prettier`
- Type checking: `tsc --noEmit`
- Tests: `npm test`; build: `npm run build`

## Practices
- [judgment] Never import server modules, database clients or secrets other than `NEXT_PUBLIC_*` into client bundles.
- [judgment] Validate inputs and authentication in server endpoints and actions; never trust identifiers or roles sent by the client.
- [judgment] `next/image` and `next/link` for images and internal navigation, rather than raw `<img>` or `<a>`.
- [tool] TypeScript `strict: true` and no `any`: `strict` (`tsconfig.json`) and `@typescript-eslint/no-explicit-any`.
- [judgment] `npm ci` for reproducible installs; do not edit `package-lock.json` by hand.
- [tool] Limit code complexity: ESLint rules `complexity` (kit threshold: 12, ESLint's default is 20) and `max-depth` (4), as warnings.
- [tool] Checked indexed access and overrides, outside `strict`: `noUncheckedIndexedAccess` and `noImplicitOverride` in `tsconfig.json`.
