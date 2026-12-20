---
stack: php
sources:
  - https://getcomposer.org/doc/03-cli.md
  - https://laravel.com/docs/pint
  - https://github.com/PHP-CS-Fixer/PHP-CS-Fixer/blob/master/doc/usage.rst
  - https://phpstan.org/config-reference
  - https://docs.phpunit.de/en/12.0/textui.html
  - https://www.php.net/manual/en/language.types.declarations.php
  - https://www.php-fig.org/per/coding-style/
last_verified: 2026-11-28
---
## Defaults (new project)
- Dependencies: Composer (`composer install`, never edit versions by hand)
- Formatter: Laravel Pint with the `per` rules (`pint.json`); static analysis: PHPStan level 6 (`phpstan.neon.dist`)
- Tests: PHPUnit (`vendor/bin/phpunit`)

## Practices
- [judgment] Commit `composer.json` and `composer.lock`; install with `composer install` (reproducible) and change versions with `composer require` or `update`, never by hand.
- [judgment] Run `composer validate --strict` before committing a manifest change and `composer audit` before releases.
- [judgment] Start every file with `declare(strict_types=1);` right after `<?php` (the directive applies per file, to the calls it makes).
- [tool] Follow PER Coding Style (successor to PSR-12): 4-space indentation, `declare` before the namespace; Pint or PHP-CS-Fixer enforces it (`per` rules, `pint.json`).
- [judgment] PSR-4 autoloading from `composer.json`; no `require` or `include` of classes.
- [tool] PHPStan at the level set in `phpstan.neon*`, raised gradually, without baselining new errors: `level: 6`.
- [tool] Analyse only the code you write (`src`, `tests`), not `vendor/`: PHPStan's `paths` key.
- [judgment] Tests in `tests/`, run with `vendor/bin/phpunit` (or Pest if the project uses it); `--filter <name>` for a single test.
- [judgment] Never commit `.env` or secrets; read configuration from the environment.
