---
stack: csharp-dotnet
sources:
  - https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-test
  - https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/coding-style/coding-conventions
  - https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/configuration-files
  - https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/overview
  - https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-format
  - https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/null-safety/nullable-reference-types
  - https://learn.microsoft.com/en-us/visualstudio/msbuild/customize-by-directory
  - https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/guidelines
  - https://learn.microsoft.com/en-us/dotnet/core/extensions/logging/overview
  - https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets
last_verified: 2026-12-20
---
## Defaults (new project)
- Packages: NuGet (`dotnet restore`)
- Formatter: `dotnet format` (`dotnet format --verify-no-changes` for verification); the SDK's Roslyn analyzers, configured in `.editorconfig` or `.globalconfig`
- Build and tests: `dotnet build`, `dotnet test`

## Practices
- [judgment] Follow Microsoft's C# coding conventions (a starting point to adapt) and the repository's `.editorconfig` (`dotnet format` applies EditorConfig; `--verify-no-changes` fails if files would change).
- [tool] Nullable reference types enabled: `<Nullable>enable</Nullable>` in the project file, or in `Directory.Build.props` to apply it to every project under a folder; fix the warnings rather than silence them.
- [judgment] Use the `!` (null-forgiving) operator sparingly.
- [judgment] Keep DI factories fast and synchronous: calling `.Result` on an async call inside a DI factory can cause a deadlock.
- [judgment] Avoid stateful static classes and members, static access to services and the service locator pattern; use DI rather than instantiating dependencies inside services.
- [judgment] `ILogger<T>` with message templates; avoid string interpolation (`CA2254` flags it); `[LoggerMessage]` source generation is usually a better alternative to the `LogInformation` extension methods.
- [judgment] Secrets: user secrets (development only, not encrypted) or environment variables (commonly plain text) in development; in production, a controlled means such as Azure Key Vault; never in configuration files such as `appsettings.json`.
- [tool] Code-style rules (`IDExxxx`) are disabled by default on command-line builds: set `EnforceCodeStyleInBuild` to `true` (for example in `Directory.Build.props`) and configure each rule's severity in `.editorconfig` so that the build and the CI apply them.
