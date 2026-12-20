---
theme: api
sources:
  - https://opensource.zalando.com/restful-api-guidelines/
  - https://github.com/microsoft/api-guidelines
  - https://www.rfc-editor.org/rfc/rfc9110.html
  - https://www.rfc-editor.org/rfc/rfc9457.html
last_verified: 2026-12-04
---
Practices for designing an HTTP API. They draw on the Zalando and Microsoft API guidelines and on RFC 9110 and RFC 9457.

## Practices
- [judgment] Aim for level 2 of the REST maturity model (resources, HTTP verbs, status codes); level 3 (HATEOAS) remains optional.
- [judgment] Describe the API in an OpenAPI contract maintained alongside the code ("API first" principle).
- [judgment] Respect the properties of HTTP methods: `GET`, `HEAD` and `OPTIONS` are safe (no side effects), `PUT` and `DELETE` are idempotent, `POST` is not by default.
- [judgment] For a non-idempotent creation (payment, order), accept an idempotency key (`Idempotency-Key` header) so that a retry after a timeout does not create a duplicate.
- [judgment] Return the right status code (4xx for a client error, 5xx for a server error), never a `200` that carries an error in its body.
- [judgment] Errors in `application/problem+json` format (RFC 9457), with the fields `type`, `title`, `status`, `detail` and `instance`.
- [judgment] Paginate every collection, preferably by cursor rather than by offset on large collections.
- [judgment] For a long-running operation, respond `202 Accepted` and provide a way to track its progress.
- [judgment] Do not break compatibility: version the API explicitly for any incompatible change.
- [judgment] Plural resource names, lowercase hyphen-separated URL segments, and a single JSON property naming style applied everywhere (Zalando mandates `snake_case`).
