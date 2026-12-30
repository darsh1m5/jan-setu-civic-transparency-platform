# Contribution Guide

## Workflow

1. Fork, then branch from `main` (`feat/…`, `fix/…`, `docs/…`).
2. Set up the project with the [setup guide](setup-guide.md).
3. Make one focused change with tests for new rules.
4. Run `pnpm check` (with `TEST_DATABASE_URL` for database tests).
5. Open a pull request and fill in the template.

Commit messages: a short imperative summary, such as `fix: reject past tender deadlines`.

## Conventions

- TypeScript strict mode; avoid `any`.
- Kebab-case file names, PascalCase components.
- Style: two spaces, single quotes, no semicolons (`.editorconfig`, `.prettierrc`).
- New server actions: check the role with `requireRole`, validate every argument in `lib/validation.ts`, return mutations through `runAction`, and filter by owner in the query itself.
- Schema changes: `pnpm db:generate` and commit the migration. Never edit an applied one.
- Label demonstration data as such in the UI and docs.
