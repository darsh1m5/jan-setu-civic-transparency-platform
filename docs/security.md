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

## Fixed in the hardening pass

| Issue | Severity | Fix |
|---|---|---|
| Anyone could register as admin or department staff | Critical | Sign-up hook restricts roles |
| Any user could change their own role via `/api/auth/update-user` | Critical | Update hook rejects the fields |
| `next` 16.3.3 and `better-auth` 1.7.3 had published critical advisories | Critical | Upgraded |
| Any signed-in user could read all complaints | High | Admin only |
| Any admin could read proposals for, award and edit any tender | Medium | Creator only |
| Tenders could be re-awarded; writes were not atomic | Medium | Status condition and transaction |
| Server actions accepted unchecked values | Medium | Validation layer |
| TypeScript errors were ignored at build | Low | Bypass removed |

## Existing deployments

Accounts created before the fix keep whatever role they chose. After deploying, review them:

```sql
SELECT email, role, department, "createdAt" FROM "user" WHERE role IN ('admin', 'department') ORDER BY "createdAt";
```

Demote unknown ones with `pnpm user:set-role <email> citizen`. Also review tenders and
complaint updates made by those accounts.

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
