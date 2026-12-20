---
theme: observability
sources:
  - https://opentelemetry.io/docs/concepts/signals/
  - https://opentelemetry.io/docs/specs/otel/logs/data-model/
  - https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
last_verified: 2026-12-20
---
Observability practices (logs, metrics, traces) valid for all stacks. They draw on the OpenTelemetry documentation and the OWASP logging cheat sheet.

## Practices
- [judgment] Cover the three main OpenTelemetry signals: traces (the path of a request through the application), metrics (a measurement taken at runtime, such as memory) and logs (an event that occurred in the system).
- [judgment] Instrument with OpenTelemetry rather than a vendor-specific format, so you can change backend without rewriting code.
- [judgment] Log in a structured format (JSON) rather than free text: it is also OWASP's first measure against log injection.
- [judgment] Use the standardized severity levels (TRACE, DEBUG, INFO, WARN, ERROR, FATAL) and reserve ERROR and FATAL for erroneous situations, so that alerts and severity comparisons remain reliable.
- [judgment] Attach the trace identifier (`TraceId`) and span identifier (`SpanId`) to every log written during a request, so that logs and traces can be linked; these are top-level fields of the OpenTelemetry data model.
- [judgment] Each entry makes it possible to know when, where, who and what; avoid logging too much or too little.
- [judgment] Log security events: authentication successes and failures, access control failures, input validation failures, application errors, configuration changes, administrative actions and access to sensitive data.
- [judgment] Never log secrets: passwords, access tokens, encryption keys, database connection strings, session identifiers (replace them with a hashed value if tracking is useful).
- [judgment] Do not log sensitive personal data or banking data (card or account numbers); pseudonymize the rest (name, email, phone) when identity is not needed.
- [judgment] Neutralize log injection (CWE-117): sanitize CR and LF characters and delimiters in user-supplied values, and limit their size.
- [judgment] Do not concatenate data into the log message (in Java, use a constant template with parameters, combined with a structured encoder).
- [judgment] Protect logs: restricted and reviewed read access, secure transport to the collector, storage outside web-accessible locations, rapid copy to a read-only medium.
