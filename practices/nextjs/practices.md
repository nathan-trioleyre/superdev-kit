---
stack: nextjs
sources:
  - https://nextjs.org/docs/app/getting-started/server-and-client-components
  - https://nextjs.org/docs/app/guides/data-security
  - https://nextjs.org/docs/app/guides/authentication
  - https://nextjs.org/docs/app/getting-started/images
  - https://nextjs.org/docs/app/api-reference/components/link
last_verified: 2026-12-20
---
## Defaults (new project)
- Package manager: `npm` (`npm ci`, lockfile committed)
- Linter: `eslint`; formatter: `prettier`
- Type checking: `tsc --noEmit`
- Tests: `npm test`; build: `npm run build`

## Practices
- [judgment] Never import server modules, database clients or secrets into client bundles: only `NEXT_PUBLIC_*` variables reach the client, and `import 'server-only'` turns an accidental client import into a build error.
- [judgment] Validate client input (form data, params, headers, `searchParams`) and re-verify authentication and authorization inside every Server Action and Route Handler; never trust identifiers or roles sent by the client.
- [judgment] `next/image` and `next/link` for images and page navigation, rather than raw `<img>` or `<a>` (a plain `<a>` stays right for Route Handlers and file downloads).
