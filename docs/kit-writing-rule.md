# Writing rule in the kit

Read by `/audit-practices`, `/update-practices`, `/learn` and `/configure-project`. A single copy, so that a change only has to be made once.

The session is in the kit repository if the current folder contains `.claude-plugin/plugin.json` with `"name": "superdev-kit"`. If so, write into the kit (a sheet in `practices/`, the template in `skills/configure-project/templates/` or the guide in `docs/guide/`), then show the diff and let the user review and commit. Otherwise, write `docs/practice-sheet-<stack>.md` in the project (or `docs/lessons-for-the-kit.md` for a lesson that is not a sheet), without writing anything into the plugin folder, and say to open the kit repository and run `/update-practices <path of the file>` to integrate it.

For a lesson that does not belong in a sheet, the proposed text goes into the project's `docs/lessons-for-the-kit.md` as long as the session is not in the kit repository; `/update-practices docs/lessons-for-the-kit.md` then integrates it from the kit repository.

## Independent verification before saving a sheet

A practice sheet (new, updated or integrated from a project) is never saved on the word of the agent that wrote it. Before saving, launch the `superdev-kit:practices-verifier` agent (read-only, light model, a fresh context that did not write the sheet) on the sheet. Remove or rewrite every bullet it does not confirm, and run it again on the rewritten bullets, until it reports no unconfirmed bullet. Only then save the sheet, with `last_verified` set to today's date. This verification replaces the user's review: show the user a short summary of what changed (added, modified, removed bullets), without waiting for an agreement on each line. A lesson that is not a sheet (template, guide) follows the same rule when it states a fact taken from a source.
