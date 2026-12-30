# Architecture

Jan Setu is a single Next.js 16 App Router application backed by PostgreSQL. There is
no separate API service: the browser calls **server actions**, and Better Auth owns
one catch-all route handler.

```mermaid
flowchart TB
  subgraph Browser
    UI["React 19 client components"]
    Demo["Analytics views<br/>(aggregation, regression, explorer, ledger)"]
    Preview["classify() preview"]
  end
  subgraph Next["Next.js server"]
    Page["app/page.tsx<br/>reads session"]
    Actions["Server actions<br/>app/actions/*"]
    Guard["session, role and input checks<br/>lib/session.ts, lib/validation.ts"]
    Auth["Better Auth<br/>/api/auth/[...all]"]
    Classify["classify()"]
    ORM["Drizzle ORM + pg pool"]
  end
  DB[("PostgreSQL")]
  Data["lib/data.ts<br/>seeded demo data"]

  UI -->|initial request| Page
  UI -->|SWR reads and mutations| Actions
  UI -->|sign up, in, out| Auth
  Page --> Auth
  Actions --> Guard
  Guard --> Auth
  Actions --> Classify
  Actions --> ORM
  Auth --> ORM
  ORM --> DB
  Demo --> Data
  Preview --> Data
  Classify --> Data
```

## Two separate data worlds

This is the most important thing to understand about the codebase.

| Source | Used by |
|---|---|
| **PostgreSQL** | Accounts, citizen reports, department queue, admin tenders, contractor applications |
| **`lib/data.ts`** (generated, not real) | Overview figures, Data Explorer, Aggregation, Regression, Tender Ledger |

A tender created by an admin appears to contractors but **not** in the Tender Ledger or
analytics, and reports are not linked to database tenders. Connecting the two is the
main piece of future work.

## Rendering and navigation

`app/page.tsx` is a server component. It shows `Login` without a session and
`AppShell` with one. Views inside `AppShell` are switched with React state, so they
have no individual URLs.

The role-based menu only controls what is shown. Permissions are enforced inside each
server action (see [security.md](security.md)).

## Server-side conventions

- `lib/session.ts` resolves the user from the session cookie; client-sent identities are never used.
- `lib/validation.ts` checks every argument at runtime.
- Mutations return `{ ok, data }` or `{ ok, error }` (`lib/errors.ts`), because Next.js hides thrown messages in production.
- Awarding a tender runs in one database transaction.
