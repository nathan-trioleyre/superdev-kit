---
stack: java-spring
sources:
  - https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html
  - https://docs.spring.io/spring-boot/reference/using/spring-beans-and-dependency-injection.html
  - https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html
  - https://docs.spring.io/spring-boot/reference/testing/test-scope-dependencies.html
  - https://docs.spring.io/spring-boot/reference/testing/testcontainers.html
  - https://docs.spring.io/spring-boot/reference/features/external-config.html
  - https://maven.apache.org/tools/wrapper/
  - https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html
  - https://maven.apache.org/plugins/maven-checkstyle-plugin/check-mojo.html
  - https://github.com/diffplug/spotless/tree/main/plugin-maven
  - https://github.com/diffplug/spotless/tree/main/plugin-gradle
  - https://docs.gradle.org/current/userguide/gradle_wrapper.html
  - https://docs.gradle.org/current/userguide/java_plugin.html
last_verified: 2026-12-20
---
## Defaults (new project)
- Build: Maven Wrapper (`./mvnw`), never a global installation; commit the wrapper files
- Formatter: Spotless with google-java-format (`./mvnw spotless:apply`); lint: Checkstyle (`./mvnw checkstyle:check`)
- Tests: JUnit via `spring-boot-starter-test` (`./mvnw test`)

## Practices
- [judgment] `@SpringBootApplication` class in a root package above the other classes; never in the default package.
- [judgment] Group code by feature (`customer/`, `order/`), as in the official typical layout.
- [judgment] Constructor injection to wire dependencies, as Spring Boot recommends (with several constructors, mark the one to use with `@Autowired`).
- [judgment] Group your own configuration keys in a `@ConfigurationProperties` class (records work with constructor binding) rather than scattered `@Value`.
- [judgment] Maven Wrapper `./mvnw`: downloads the Maven version set in `.mvn/wrapper/maven-wrapper.properties` when it is missing, so no global installation is needed; `mvn wrapper:wrapper` adds or updates its files in the project.
- [tool] `./mvnw verify` runs every phase up to `verify`, including the checks bound to it: `spotless:check` is bound to `verify` by default, and so is `checkstyle:check`, which fails the build on violations by default (`failOnViolation`).
- [tool] Gradle: run builds with the Wrapper (`./gradlew`) checked into version control; `check` aggregates the verification tasks (tests) and Spotless adds `spotlessCheck` as a dependency of it.
- [tool] Format with `./mvnw spotless:apply` (or `./gradlew spotlessApply`), without reformatting by hand.
- [judgment] Tests: use a slice (`@WebMvcTest`, `@JsonTest`) to focus on one layer instead of a full `@SpringBootTest` context; using several `@…Test` slice annotations in one test is not supported.
- [judgment] Define mocks and spies of context beans in tests with `@MockitoBean` or `@MockitoSpyBean`.
- [judgment] Use Testcontainers for integration tests against real services (database, broker).
- [judgment] A `@Transactional` test with `RANDOM_PORT` or `DEFINED_PORT` does not roll back work done on the server side.
- [judgment] Environment variables have drawbacks for secrets: prefer mounted secrets (`spring.config.import=optional:configtree:/run/secrets/`) or a secrets manager such as Spring Cloud Vault.
