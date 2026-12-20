# Writing rule in the kit

Read by `/audit-practices`, `/update-practices` and `/learn`. A single copy, so that a change only has to be made once.

The session is in the kit repository if the current folder contains `.claude-plugin/plugin.json` with `"name": "superdev-kit"`. If so, write into the kit (a sheet in `practices/`, the template in `skills/configure-project/templates/` or the guide in `docs/guide/`), then show the diff and let the user review and commit. Otherwise, write `docs/practice-sheet-<stack>.md` in the project (or `docs/lessons-for-the-kit.md` for a lesson that is not a sheet), without writing anything into the plugin folder, and say to open the kit repository and run `/update-practices <path of the file>` to integrate it.

For a lesson that does not belong in a sheet, the proposed text goes into the project's `docs/lessons-for-the-kit.md` as long as the session is not in the kit repository; `/update-practices docs/lessons-for-the-kit.md` then integrates it from the kit repository.
