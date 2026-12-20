---
stack: csharp-dotnet
sources:
  - https://learn.microsoft.com/en-us/dotnet/core/tools/
  - https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/coding-style/coding-conventions
  - https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/configuration-files
  - https://learn.microsoft.com/en-us/aspnet/core/
  - https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets
  - https://learn.microsoft.com/en-us/dotnet/core/extensions/logging
  - https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-format
  - https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-sln
  - https://learn.microsoft.com/en-us/dotnet/csharp/nullable-references
  - https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/guidelines
last_verified: 2026-11-28
---
## Defaults (new project)
- Packages: NuGet (`dotnet restore`)
- Formatter: `dotnet format` (`dotnet format --verify-no-changes` for verification); Roslyn analyzers (`Directory.Build.props`, `.globalconfig`)
- Build and tests: `dotnet build`, `dotnet test`

## Practices
- [judgment] Follow Microsoft's C# coding conventions and the repository's `.editorconfig` (`dotnet format` applies EditorConfig; `--verify-no-changes` fails if files would change).
- [tool] Nullable reference types enabled and warnings fixed: `<Nullable>enable</Nullable>` (`Directory.Build.props`) and `CS8602` (`.globalconfig`).
- [judgment] Use the `!` (null-forgiving) operator sparingly.
- [judgment] Do not block on asynchronous code (no `.Result` or `.Wait()`: blocking async DI factories can cause a deadlock); use `await`.
- [judgment] Constructor injection; avoid static classes or members with state, static access to services and the service locator.
- [judgment] `ILogger<T>` with message templates, never string interpolation (`CA2254` flags it); `[LoggerMessage]` (source generation) is often preferable for performance.
- [judgment] Secrets: user secrets or environment variables in development (user secrets are for development only and not encrypted; environment variables are plain text); in production, a controlled vault (Azure Key Vault or equivalent); never in committed `appsettings*.json`.
- [judgment] `dotnet new sln` creates a `.slnx` from the .NET 10 SDK (`.sln` in .NET 9 and earlier); `dotnet sln migrate` converts a `.sln`.
