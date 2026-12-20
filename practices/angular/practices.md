---
stack: angular
sources:
  - https://angular.dev/style-guide
  - https://angular.dev/cli/generate
  - https://angular.dev/cli/update
  - https://angular.dev/reference/releases
  - https://angular.dev/tools/cli/template-typecheck
  - https://angular.dev/api/common/AsyncPipe
  - https://angular.dev/ecosystem/rxjs-interop
  - https://angular.dev/api/core/rxjs-interop/takeUntilDestroyed
  - https://angular.dev/guide/testing
  - https://angular.dev/guide/testing/components-basics
last_verified: 2026-12-20
---
## Defaults (new project)
- Package manager: `npm` (`npm ci`, lockfile committed)
- Linter: `angular-eslint` (`npm run lint`); formatter: `prettier` (`npm run format`)
- Tests: `npm test -- --no-watch` (single run)

## Practices
- [judgment] Follow the Angular style guide (naming, project structure) and generate code with `ng generate`, which runs schematics.
- [judgment] Keep templates simple: move complex logic into TypeScript, typically a `computed`.
- [judgment] Let Angular unsubscribe for you (`async` pipe, `toSignal()`, `takeUntilDestroyed()`); never leave a manual `subscribe` that is not cleaned up.
- [tool] Keep strict template type checking, the default: never set `strictTemplates` to `false` in the Angular compiler options (the documented opt-out is a last resort).
- [judgment] Test components so that class and template are exercised together (rendered output and user input), not the class alone.
- [judgment] Update with `ng update`; when crossing several majors, do one major version at a time.
