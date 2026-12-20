---
theme: tests
sources:
  - https://martinfowler.com/bliki/TestPyramid.html
  - https://martinfowler.com/articles/practical-test-pyramid.html
  - https://martinfowler.com/articles/2021-test-shapes.html
  - https://testing.googleblog.com/2015/04/just-say-no-to-more-end-to-end-tests.html
last_verified: 2026-12-04
---
Testing practices valid for all stacks. Tooling details (pytest, Vitest, JUnit…) are in each stack's practice sheet.

## Practices
- [judgment] Balance tests by granularity (the test pyramid): many fast unit tests, fewer integration tests, very few end-to-end tests.
- [judgment] End-to-end tests are slower, more fragile and more costly to maintain than unit or integration tests: reserve them for critical journeys.
- [judgment] Tests that are fast, reliable and specific: a failure must point to the cause.
- [judgment] The shape of the suite (pyramid, honeycomb…) matters less than the speed and determinism of its tests.
- [judgment] Write each test at the lowest possible level: if a high-level test catches an error while no lower-level test fails, add a lower-level test.
- [judgment] Test observable behavior through the public interface, not implementation details or private methods.
- [judgment] Structure each test in three steps: arrange, act, assert.
- [judgment] Cover each integration point (database, file system, external API) with targeted integration tests, and replace slow or unstable external services with test doubles in the other tests.
- [judgment] For a third-party service, verify the exchanged contract (contract tests) rather than calling the real service in every test.
