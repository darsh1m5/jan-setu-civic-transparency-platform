# Setup Guide

## Prerequisites

- Node.js 22 or newer
- pnpm 10 (`corepack enable`)
- PostgreSQL (tested with 16); a hosted database such as Neon also works

## Local development

```bash
git clone https://github.com/darsh1m5/jan-setu-civic-transparency-platform.git
cd jan-setu-civic-transparency-platform
pnpm install
cp .env.example .env.local    # then edit it
createdb jansetu              # local PostgreSQL only
pnpm db:migrate
pnpm dev                      # http://localhost:3000
```

`pnpm db:migrate` is for an empty database. For one that already has the tables, see
[database-schema.md](database-schema.md#upgrading-a-database-that-already-has-the-tables).

## Creating staff and admin accounts

Sign up normally as a citizen, then:

```bash
pnpm user:set-role you@example.com admin
pnpm user:set-role staff@example.com department "Roads & Bridges"
```

Departments: `Electricity Board`, `Roads & Bridges`, `Water & Sewage`, `Municipal Corp`, `PWD`.

The script reads `DATABASE_URL` from the environment or `.env.local`.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test        # unit tests
pnpm build
pnpm check       # all of the above
```

Database tests are skipped unless `TEST_DATABASE_URL` is set. **That database is wiped.**

```bash
createdb jansetu_test
TEST_DATABASE_URL=postgresql://localhost:5432/jansetu_test pnpm test
```

The build downloads Noto Sans from Google Fonts, so it needs network access.

## Production build

```bash
pnpm build
pnpm start
```

## Deploying to Vercel

1. Import the repository.
2. Set `DATABASE_URL`, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` (your public URL).
3. Prepare the database (above) from your machine.
4. Deploy, then grant your admin role with `pnpm user:set-role` against that database.

Migrations are not run automatically during deployment.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Sign-in rejected with an origin error | `BETTER_AUTH_URL` does not match the address in the browser |
| `relation "user" does not exist` | Migrations have not been applied |
| HTTP 429 on sign-up | Better Auth's rate limit; wait a few seconds |
| Login does not persist in development on plain HTTP | Development cookies are `Secure`; use `localhost`, not a LAN IP |
