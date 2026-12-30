# Security

This is a prototype. It has not had an independent audit and is not claimed to be production-ready.

## Controls in place

| Area | Control |
|---|---|
| Passwords | Hashed by Better Auth; minimum length 8 |
| Roles | Only citizen and contractor can be self-selected; role and department cannot be changed through the app |
| Access | Every server action checks the session and role on the server |
| Ownership | Departments reach only their own reports; admins only manage tenders they created |
| Input | Runtime type, range, length and allow-list checks |
| SQL | Parameterised queries through Drizzle |
| Integrity | Transactional award; unique proposal index; foreign keys |
| Errors | Unexpected errors are logged and replaced by a generic message |
| Headers | `nosniff`, `Referrer-Policy`, HSTS, `X-Frame-Options`, `Permissions-Policy` |

`tests/authorization.test.ts` exercises the role and ownership rules against a real database.

## Operating a deployment

Department and admin roles are granted with `pnpm user:set-role`. Review who holds
them after each upgrade.

## Demo mode

`ENABLE_DEMO_ROLE_SIGNUP=true` deliberately lets visitors pick any role. Use it only
with a disposable database: a demo "department" user can read real reports,
including locations, filed by others.

## Known gaps

- No email verification or password reset.
- No rate limiting on server actions. Better Auth's built-in limiter keeps counts in memory, so it is weak on serverless hosting.
- No Content-Security-Policy.
- No audit log of status changes or awards.
- Staff and admin roles are granted by script; there is no approval workflow or MFA.
- Contractors are not verified.
- No data retention or account deletion process for reports and locations.
- `pnpm audit` reports one moderate advisory in `esbuild`, pulled in through `drizzle-kit` tooling.
