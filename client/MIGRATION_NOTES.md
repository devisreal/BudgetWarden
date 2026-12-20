# Migration Notes

## TypeScript

- Keep `allowJs` enabled while migrating one layer at a time.
- Prefer converting shared utilities and API contracts before contexts and pages.
- `strictNullChecks` is on, so TypeScript warns about values that might be empty. The rest of `strict` is off on purpose, to keep the code beginner friendly.

## Server

- The step by step plan for moving the server to TypeScript is in `server/MIGRATION_NOTES.md`.

## Performance Follow-Ups

- Review font loading after the TypeScript migration. The current variable fonts are among the largest built assets, so consider limiting weights/styles, preloading only the primary font, or serving a smaller subset.
