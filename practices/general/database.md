---
theme: database
sources:
  - https://www.postgresql.org/docs/current/tutorial-transactions.html
  - https://www.postgresql.org/docs/current/transaction-iso.html
  - https://www.postgresql.org/docs/current/explicit-locking.html
  - https://www.postgresql.org/docs/current/ddl-constraints.html
  - https://learn.microsoft.com/en-us/sql/t-sql/language-elements/transactions-transact-sql?view=sql-server-ver17
  - https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide?view=sql-server-ver17
  - https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-deadlocks-guide?view=sql-server-ver17
  - https://learn.microsoft.com/en-us/sql/relational-databases/tables/unique-constraints-and-check-constraints?view=sql-server-ver17
  - https://dev.mysql.com/doc/refman/8.4/en/commit.html
  - https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html
  - https://dev.mysql.com/doc/refman/8.4/en/innodb-deadlocks-handling.html
  - https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html
  - https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html
  - https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html
  - https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html
last_verified: 2026-12-20
---
Practices for a relational database, based on the PostgreSQL, SQL Server and MySQL (InnoDB) documentation. The principles (atomicity, isolation, constraints) hold for all three databases; differences are flagged when a source confirms them.

## Practices
- [judgment] Group the related writes of a single business operation into one transaction: everything is committed (`COMMIT`) or everything is rolled back (`ROLLBACK`). Without an explicit transaction, each statement is its own transaction (autocommit on SQL Server and MySQL, implicit `BEGIN`/`COMMIT` on PostgreSQL), so open the transaction explicitly.
- [judgment] Keep transactions short: do not open a transaction while browsing through data, start it once the modifications are known, then end it immediately (SQL Server); locks are held until the end of the transaction.
- [judgment] Know the default isolation level, which differs by database: `READ COMMITTED` on PostgreSQL and SQL Server, `REPEATABLE READ` on MySQL InnoDB.
- [judgment] On PostgreSQL, `READ UNCOMMITTED` behaves like `READ COMMITTED`; on SQL Server and MySQL it allows dirty reads: avoid it.
- [judgment] A `SELECT` followed by an unprotected `UPDATE` can act on stale data: lock the row that was read with `SELECT ... FOR UPDATE` (PostgreSQL, MySQL; `UPDLOCK` on SQL Server) or choose a stricter isolation level.
- [judgment] Choose `SERIALIZABLE` when concurrent transactions must behave as if they ran one after the other; this is the most isolated level (on SQL Server it keeps read and write locks until the end of the transaction), and on PostgreSQL the application must be prepared to retry transactions that fail with a serialization failure (SQLSTATE `40001`).
- [judgment] Plan to retry a transaction rolled back because of a deadlock: the database picks a victim and rolls it back (PostgreSQL, SQL Server error 1205, MySQL). On SQL Server, wait briefly, for a random duration, before retrying.
- [judgment] To limit deadlocks, always access tables and rows in the same order (PostgreSQL, SQL Server, MySQL).
- [judgment] Put invariants in the schema (`NOT NULL`, `UNIQUE`, `CHECK`, `FOREIGN KEY`) rather than only in application code; PostgreSQL raises an error when a constraint is violated, MySQL enforces `CHECK` unless it is declared `NOT ENFORCED`, and InnoDB checks foreign keys.
- [judgment] Do not guarantee uniqueness with a `SELECT` followed by an `INSERT`: rely on a `UNIQUE` constraint, which makes the database reject the duplicate, and handle the violation error. Beware: on SQL Server, a `UNIQUE` constraint accepts only one `NULL` value per column.
- [judgment] Use parameterized queries rather than SQL built by concatenation (see the security sheet).
