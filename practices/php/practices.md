---
stack: php
sources:
  - https://getcomposer.org/doc/01-basic-usage.md
  - https://getcomposer.org/doc/03-cli.md
  - https://getcomposer.org/doc/04-schema.md
  - https://www.php-fig.org/per/coding-style/
  - https://www.php-fig.org/psr/psr-4/
  - https://laravel.com/docs/pint
  - https://cs.symfony.com/doc/ruleSets/PER-CS.html
  - https://phpstan.org/config-reference
  - https://phpstan.org/user-guide/rule-levels
  - https://phpstan.org/user-guide/baseline
  - https://docs.phpunit.de/en/13.0/installation.html
  - https://docs.phpunit.de/en/13.0/textui.html
  - https://www.php.net/manual/en/language.types.declarations.php
  - https://laravel.com/docs/configuration
  - https://pestphp.com/docs/installation
last_verified: 2026-12-20
---
## Defaults (new project)
- Dependencies: Composer (`composer install`, never edit versions by hand)
- Formatter: Laravel Pint with the `per` rules (`pint.json`); static analysis: PHPStan level 6 (`phpstan.neon.dist`)
- Tests: PHPUnit (`vendor/bin/phpunit`)

## Practices
- [judgment] Commit `composer.json` and `composer.lock`; install with `composer install` (uses the locked versions) and change versions with `composer require` or `composer update`, never by hand.
- [judgment] Run `composer validate --strict` before tagging a release, and `composer audit` to check the installed packages against security advisories.
- [judgment] Start every file with `declare(strict_types=1);` in the file header (before the namespace, per PER Coding Style); strict typing is per file and applies to the calls made from that file.
- [tool] Follow PER Coding Style (extends and replaces PSR-12): 4-space indentation, `declare` statements before the namespace; Pint's `per` rules or PHP-CS-Fixer's `@PER-CS` ruleset enforces it.
- [judgment] PSR-4 autoloading from `composer.json` (`autoload.psr-4`, namespace prefix mapped to a directory).
- [tool] PHPStan at the `level` set in `phpstan.neon*` (0 to 10), raised gradually; a baseline only holds existing errors and is meant to shrink, not to absorb new ones: `level`.
- [tool] Analyse only the code you write (`src`, `tests`), not `vendor/`: PHPStan's `paths` key.
- [judgment] Tests in `tests/`, run with `vendor/bin/phpunit` (or `vendor/bin/pest` if the project uses Pest); `--filter <pattern>` for a single test.
- [judgment] Never commit the `.env` file (with Laravel, only an encrypted env file may be committed).
