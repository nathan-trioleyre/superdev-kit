---
stack: java-spring
sources:
  - https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html
  - https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html
  - https://github.com/diffplug/spotless/tree/main/plugin-maven
  - https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html
  - https://docs.gradle.org/current/userguide/gradle_wrapper.html
  - https://checkstyle.org/index.html
  - https://docs.spring.io/spring-boot/reference/features/external-config.html
last_verified: 2026-11-28
---
## Defaults (new project)
- Build: Maven Wrapper (`./mvnw`), never a global installation; commit the wrapper files
- Formatter: Spotless with google-java-format (`./mvnw spotless:apply`); lint: Checkstyle (`./mvnw checkstyle:check`)
- Tests: JUnit Jupiter via `spring-boot-starter-test` (`./mvnw test`)

## Practices
- [judgment] `@SpringBootApplication` class in the root package, above everything else; never in the default package.
- [judgment] Group code by feature (`customer/`, `order/`), as in the official typical layout.
- [judgment] Constructor injection (a single constructor does not need `@Autowired`).
- [judgment] Typed configuration with `@ConfigurationProperties` records rather than scattered `@Value`.
- [tool] `./mvnw verify` runs the build and the quality checks bound to `verify` (Spotless `check`, Checkstyle); the Gradle equivalent is `./gradlew check`.
- [tool] Format with `./mvnw spotless:apply` (or `./gradlew spotlessApply`), without reformatting by hand.
- [judgment] Tests: prefer test slices (`@WebMvcTest`, `@JsonTest`) to `@SpringBootTest`; do not combine several slices.
- [judgment] Replace beans in tests with `@MockitoBean` or `@MockitoSpyBean`; use Testcontainers for real infrastructure.
- [judgment] A `@Transactional` test with `RANDOM_PORT` or `DEFINED_PORT` does not roll back work done on the server side.
- [judgment] No secrets in `application*.properties`; environment variables have drawbacks for secrets: prefer mounted secrets (`spring.config.import=optional:configtree:/run/secrets/`) or a secrets manager.
