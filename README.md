<div align="center">

<img src="docs/assets/banner.svg" width="100%" alt="Jan Setu: from a civic complaint to a public tender" />

<br />

**A full-stack civic-tech platform that routes citizen complaints to departments and manages public tenders, with spending analytics on demonstration data.**

[![Live demo](https://img.shields.io/badge/Live_demo-Open_Jan_Setu-d8c99d?style=for-the-badge&logo=vercel&logoColor=black)](https://jansetu-portal-iota.vercel.app/)

[![CI](https://github.com/darsh1m5/jan-setu-civic-transparency-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/darsh1m5/jan-setu-civic-transparency-platform/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle-4169E1?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

[Overview](#overview) · [How it works](#how-it-works) · [Features](#features) · [Screenshots](#screenshots) · [Architecture](#architecture) · [Engineering](#engineering-highlights) · [Quick start](#quick-start) · [Docs](#documentation)

</div>

## Overview

Reporting a pothole or a dead streetlight often ends in silence: it is unclear which
department owns it, whether anyone is acting, and what public money relates to it.

**Jan Setu** (*jan setu*, "people's bridge") connects those steps. Citizens report issues with a
location, rules route each report to a department, staff update its progress, and
administrators publish tenders that contractors can bid on.

| 4 user roles | 8 issue categories | 5 departments | 47 automated tests |
|:---:|:---:|:---:|:---:|

> [!NOTE]
> This is a hackathon prototype. The ledger and analytics use generated demonstration
> data, not government records. The live demo may be an earlier build than this repository.

## How it works

```mermaid
flowchart LR
  A["Citizen reports<br/>with geotag"] --> B["Rules classify<br/>and route"]
  B --> C["Department updates<br/>status"]
  D["Admin publishes<br/>tender"] --> E["Contractors<br/>apply"]
  E --> F["Admin awards<br/>one proposal"]
```

Reports and tenders are not yet linked to each other; that is the next milestone.

| Role | What they can do |
|---|---|
| **Citizen** | Report an issue, preview its category, track their reports |
| **Department** | See reports routed to their department and update status |
| **Contractor** | Browse open tenders and submit one proposal each |
| **Admin** | Publish tenders, review proposals and award them |

## Features

| Feature | Status | Notes |
|---|---|---|
| Email/password accounts and four roles | ✅ Implemented | Citizen, department, contractor, admin |
| Citizen report with geotag | ✅ Implemented | Browser location or a demo point |
| Keyword-based categorisation and routing | ✅ Implemented | Heuristic, not AI/ML |
| "My reports" status tracking | ✅ Implemented | |
| Department queue and status updates | ✅ Implemented | |
| Tender creation and awarding | ✅ Implemented | No edit or cancel |
| Contractor proposals | ✅ Implemented | One per tender |
| Data explorer, aggregation, regression | ✅ Implemented | On demonstration data |
| Public tender ledger | 🟡 Partial | Demonstration data; sign-in required |
| Photo evidence | 🟡 Partial | Local preview only; not uploaded or stored |
| Resolution notes and spend recording | 🟡 Partial | Server actions exist; no UI |
| Linking reports to live tenders | ⬜ Planned | |
| Repeat-defect detection, notifications, maps | ⬜ Planned | |

## Screenshots

Captured from the repository version running locally with test accounts and demonstration data.

| Sign in | Report and classify |
|---|---|
| ![Sign-in page](docs/screenshots/sign-in.png) | ![Report form with classification result](docs/screenshots/report-classification.png) |
| **Department queue** | **Proposals awaiting award** |
| ![Department complaint list](docs/screenshots/department-complaints.png) | ![Admin reviewing a proposal](docs/screenshots/admin-applications.png) |
| **Aggregation** | **Regression** |
| ![Grouped bar chart](docs/screenshots/aggregation.png) | ![Scatter plot with trend line](docs/screenshots/regression.png) |

<details>
<summary>More screenshots</summary>

![Citizen overview](docs/screenshots/citizen-overview.png)
![My reports](docs/screenshots/my-reports.png)
![Data explorer](docs/screenshots/data-explorer.png)
![Tender ledger](docs/screenshots/tender-ledger.png)
![Tender detail](docs/screenshots/tender-detail.png)
![Contractor tenders](docs/screenshots/contractor-tenders.png)
![Sign up](docs/screenshots/sign-up.png)
<img src="docs/screenshots/mobile-sign-in.png" width="300" alt="Sign-in on a narrow screen" />

</details>

## Technology

| Technology | Role here |
|---|---|
| **Next.js 16** (App Router) | Server rendering and server actions, so no separate API service |
| **React 19** | Role-specific client views |
| **TypeScript** | Types shared from database schema to UI |
| **Tailwind CSS 4** | Styling |
| **PostgreSQL** | Accounts, reports, tenders, proposals |
| **Drizzle ORM** + `pg` | Typed queries, transactions, SQL migrations |
| **Better Auth** | Password hashing, sessions, sign-up hooks |
| **SWR** | Client-side loading and refresh |
| **Recharts** | Bar and scatter charts |
| **Lucide React** | Icons |
| **Vercel Analytics** | Page analytics in production builds |
| **Vitest**, **ESLint** | Tests and linting |

## Architecture

```mermaid
flowchart LR
  B["Browser<br/>React components"] -->|server actions| A["Next.js<br/>auth, role and input checks"]
  B -->|sign-in| AU["Better Auth"]
  A --> AU
  A --> C["Rule-based classifier"]
  A --> D["Drizzle ORM"]
  AU --> D
  D --> P[("PostgreSQL")]
  B --> X["Analytics views"]
  X --> S["Seeded demo data"]
  C --> S
```

The detailed diagram and data flow are in [docs/architecture.md](docs/architecture.md).

## Project structure

```text
app/
  actions/          Server actions: complaints, tenders, applications
  api/auth/         Better Auth route handler
  page.tsx          Sign-in or app shell, decided on the server
components/         One file per view; ui/chart.tsx wraps Recharts
lib/
  db/               Drizzle schema and connection pool
  auth.ts           Authentication config and role hooks
  roles.ts          Who may choose which role
  session.ts        Server-side session and role guards
  validation.ts     Runtime input validation
  classify.ts       Complaint categorisation
  analytics.ts      Aggregation and regression
  data.ts           Category rules, localities and demo dataset
drizzle/            SQL migrations
scripts/            Role administration
tests/              Unit and database integration tests
docs/               Technical documentation
```

## Engineering highlights

- **Roles are decided on the server.** A sign-up hook rejects privileged roles and an update hook blocks self-promotion.
- **Ownership lives in the query.** Department updates and tender awards filter by owner in the `WHERE` clause.
- **Atomic awarding.** One transaction accepts a proposal and rejects the others; a status condition stops a second award.
- **Errors users can read.** Mutations return expected failures as values, because Next.js hides thrown messages in production.
- **Never trust the preview.** The browser previews the classification; the server recomputes it from the same inputs.
- **Explainable classification.** Weighted phrases with a written rationale: [methodology](docs/classification-methodology.md).
- **Small, testable analytics.** Least-squares regression and grouping are pure functions: [methodology](docs/analytics-methodology.md).

## Quick start

Requires Node.js 22+, pnpm 10 and PostgreSQL.

```bash
git clone https://github.com/darsh1m5/jan-setu-civic-transparency-platform.git
cd jan-setu-civic-transparency-platform
pnpm install
cp .env.example .env.local   # fill in the values
pnpm db:migrate              # empty database only
pnpm dev
```

Open <http://localhost:3000>, create an account, and grant yourself admin if needed:

```bash
pnpm user:set-role you@example.com admin
```

Build for production with `pnpm build && pnpm start`. Deployment and troubleshooting
are in the [setup guide](docs/setup-guide.md).

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Yes | Signs sessions (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | Yes* | Public application URL |
| `ENABLE_DEMO_ROLE_SIGNUP` | No | `true` allows any role at sign-up; disposable databases only |
| `TEST_DATABASE_URL` | No | Database for integration tests; it is wiped |
| `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL` | No | Set by Vercel; used as trusted origins |
| `V0_RUNTIME_URL`, `V0_DEV_APP_URL`, `V0_BUILD_URL`, `V0_SANDBOX_URL` | No | v0 sandbox origins |

\* Falls back to the Vercel URL when unset.

## Testing

```bash
pnpm test                                        # unit tests
TEST_DATABASE_URL=postgresql://... pnpm test     # plus integration tests (wipes that database)
```

Tests cover classification, validation, role rules, analytics maths and, with a
database, authorisation and the tender workflow. CI runs lint, type check, all tests
and a production build. There are no automated browser tests.

## Limitations and roadmap

- Ledger and analytics are not connected to database records.
- Photos are not stored.
- Classification is English keyword matching with no measured accuracy.
- Views have no separate URLs; the layout is designed mainly for desktop.
- No email verification, password reset, audit log or contractor verification.

Next, in order: link reports to database tenders, add validated photo storage, add
audit history, then evaluate a better classifier on labelled data. See
[security gaps](docs/security.md#known-gaps).

## Documentation

[Architecture](docs/architecture.md) ·
[Database](docs/database-schema.md) ·
[Server interface](docs/api-documentation.md) ·
[Classification](docs/classification-methodology.md) ·
[Analytics](docs/analytics-methodology.md) ·
[Security](docs/security.md) ·
[Setup](docs/setup-guide.md) ·
[Contributing](docs/contribution-guide.md)

## Team

Built together for SIH (Smart India Hackathon) by [Darsh Mahobia](https://github.com/darsh1m5) and the team.

The initial application was scaffolded with v0 by Vercel. A later security, testing and
documentation pass was done with AI assistance (Claude).

## License

No license has been chosen yet, so default copyright applies.

<div align="center">
<sub>If you find the idea useful, consider giving the repository a ⭐</sub>
</div>
