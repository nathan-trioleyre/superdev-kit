---
theme: security
sources:
  - https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/
  - https://top10.owasp.org/2025/A03_2025-Software_Supply_Chain_Failures/
  - https://top10.owasp.org/2025/A05_2025-Injection/
  - https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html
  - https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
  - https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
  - https://github.com/gitleaks/gitleaks
last_verified: 2026-12-20
---
Application security practices valid for all stacks, drawn from the OWASP Top 10 (2025 edition) and the OWASP cheat sheets.

## Practices
- [judgment] Separate data from commands: parameterized queries (or an ORM) rather than concatenating user input into a query (A05:2025 Injection).
- [judgment] A stored procedure that builds dynamic SQL remains vulnerable: pass the inputs of that dynamic SQL as bound variables.
- [judgment] For the remaining dynamic queries, escape special characters according to the syntax of the targeted interpreter; table or column names cannot be escaped, so user-supplied table or column names are dangerous.
- [judgment] Validate user-supplied data on the server side, using an allow list of permitted values (positive validation); this is not a sufficient defense on its own.
- [judgment] Access control denied by default, except for public resources (A01:2025 Broken Access Control).
- [judgment] The access control model enforces record ownership: a user acts only on their own records.
- [judgment] Rate-limit APIs and controllers to reduce the impact of automated attack tools, and log access control failures with an alert when necessary.
- [judgment] Store passwords with Argon2id (minimum m=19456, i.e. 19 MiB, t=2, p=1); use scrypt if Argon2id is not available, PBKDF2 when FIPS-140 compliance is required, and keep bcrypt only for legacy systems where Argon2 and scrypt are not available.
- [judgment] Any pepper is kept outside the password database, in a secrets vault or an HSM; it provides defense in depth and, if compromised, must be changed.
- [judgment] Do not hard-code secrets in source code in plaintext (nor in Docker `ENV` or `ARG` instructions); let the workload fetch the secrets it needs from a secrets manager.
- [judgment] Apply least privilege across all secrets infrastructure; rotate according to credential privilege and exposure, immediately when a compromise is suspected; revoke an exposed secret immediately and remove it from the exposed system (including code or logs).
- [tool] Detect committed secrets with a dedicated tool such as `gitleaks`, which can be used as a pre-commit hook or a GitHub action.
- [tool] Inventory dependencies (including transitive ones), scan them continuously with a software composition analysis tool (for example OWASP `dependency-check`) and monitor vulnerability sources (CVE, NVD, OSV); update or replace vulnerable or unmaintained components (A03:2025 Software Supply Chain Failures).
