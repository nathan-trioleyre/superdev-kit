---
theme: solid
sources:
  - https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html
  - https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles
last_verified: 2026-12-20
---
The five SOLID design principles, formulated by Robert C. Martin. Martin states the open/closed principle for modules and the dependency inversion principle for architectural boundaries; Microsoft presents the single responsibility principle as an architectural principle too.

## Practices
- [judgment] Single responsibility: group what changes for the same reason and separate what changes for different reasons (for example, do not mix business rules and UI code, or SQL and protocol); an object has only one reason to change.
- [judgment] Open/closed: extend a behavior without modifying existing code, by separating abstract concepts from details.
- [judgment] Liskov substitution: code that uses an interface must not be surprised by any of its implementations; the principle concerns subtyping, not inheritance.
- [judgment] Interface segregation: keep interfaces small so that a client does not depend on methods it does not use.
- [judgment] Dependency inversion: high-level business logic depends on abstractions rather than details (database, HTTP, files), especially at architectural boundaries; infrastructure depends on the abstractions defined on the business side.
- [judgment] Declare dependencies explicitly (constructor or method parameters) rather than assuming global or infrastructure components; this makes the code more testable and more honest with its clients.
- [judgment] Do not bind together behavior that is only coincidentally repetitive: duplication is always preferable to coupling to the wrong abstraction (DRY).
