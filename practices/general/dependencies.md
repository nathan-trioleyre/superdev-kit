---
theme: dependencies
sources:
  - https://scorecard.dev/
  - https://slsa.dev/spec/v1.0/about
  - https://docs.npmjs.com/cli/v10/commands/npm-ci
  - https://docs.npmjs.com/cli/v10/commands/npm-audit
  - https://pip.pypa.io/en/stable/topics/secure-installs/
  - https://learn.microsoft.com/en-us/nuget/consume-packages/package-references-in-project-files
  - https://learn.microsoft.com/en-us/nuget/concepts/auditing-packages
  - https://maven.apache.org/guides/introduction/introduction-to-dependency-mechanism.html
  - https://docs.github.com/en/code-security/dependabot/dependabot-version-updates/about-dependabot-version-updates
  - https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference
last_verified: 2026-12-20
---
Practices for controlling dependencies and the software supply chain, valid for all stacks. They draw on the OpenSSF Scorecard, the SLSA specification, the npm, pip, NuGet and Maven documentation, and the GitHub Dependabot documentation.

## Practices
- [judgment] Version the dependency lock file of an application (`package-lock.json`, `packages.lock.json`, `requirements.txt` with hashes); for a published NuGet library, it is not useful (a library's lock file is not applied to the projects that depend on it).
- [tool] Install in continuous integration with `npm ci`: the command fails if `package-lock.json` does not match `package.json`, instead of updating it.
- [tool] On .NET, enable `RestorePackagesWithLockFile` and restore in CI with `dotnet restore --locked-mode` (property `RestoreLockedMode`): the restore fails if the dependencies have changed since the lock file was generated.
- [tool] On Python, pin versions with `==` and install with `pip install --require-hashes` (`sha256` hash), preferably with `--only-binary :all:`; the mode is all-or-nothing: all dependencies, transitive ones included, must carry a hash.
- [judgment] On Maven, fix versions in `dependencyManagement` (or through a BOM imported with `<scope>import</scope>`) so that transitive versions do not change from one build to the next; do not use the `system` scope, which is discouraged.
- [judgment] Do not use floating versions (`4.*` in NuGet, unbounded ranges) in an application without a lock file: the restore result then depends on the day.
- [tool] Audit known vulnerabilities at every delivery and fail CI above a threshold: `npm audit --audit-level=high` (without this setting, any vulnerability yields a non-zero exit code); on .NET, `NuGetAudit` with `NuGetAuditLevel` and the warnings `NU1903` and `NU1904` treated as errors in a dedicated pipeline.
- [tool] Set up Dependabot (`.github/dependabot.yml`, keys `package-ecosystem`, `directory`, `schedule.interval`) to automatically open update pull requests, including for the `github-actions` ecosystem.
- [judgment] Read the changelog and let the tests pass before merging an automatic update; group minor updates with `groups` to limit noise, and use `cooldown` to avoid adopting a version that was just published.
- [judgment] Assess the value of each new dependency (maintenance, real necessity, standard library alternative): each addition widens the attack surface; on .NET, prefer updating the package closest to the direct references when a vulnerability is transitive.
- [tool] Measure the repository's security health with OpenSSF Scorecard, notably the checks `Pinned-Dependencies`, `Dependency-Update-Tool`, `Vulnerabilities`, `Token-Permissions`, `Dangerous-Workflow` and `Signed-Releases`.
- [judgment] For shipped software, produce artifacts built by the CI platform with verifiable provenance: this is the purpose of levels 1 to 3 of the SLSA v1.0 Build Track (an artifact's level does not take its dependencies' level into account).
