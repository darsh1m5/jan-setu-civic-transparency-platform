# Jan Setu — Civic Reporting & Public Tender Transparency Platform

Jan Setu is a web application prototype for connecting citizen-reported civic issues with department workflows, public tender information, contractor applications, and exploratory spending analytics. It is designed around four application roles: citizen, department, administrator, and contractor.

**Live deployment:** https://jansetu-portal-iota.vercel.app/

> **Prototype and data notice:** The analytics dataset in `lib/data.ts` is deterministic seeded/demo data. It is not an official government dataset and must not be represented as verified public expenditure or live civic-service data. Database-backed records and seeded analytical examples serve different purposes in this project.

## Features represented in the codebase

- Citizen-facing civic issue reporting with description and geolocation inputs, plus an optional evidence image URL.
- Rule-based complaint categorisation using weighted phrase matches, ambiguity and negation penalties, confidence scoring, and review flags. This is a heuristic classifier, not a trained machine-learning model or image-recognition system.
- Department complaint views and status updates.
- Administrator workflows for creating tenders, reviewing applications, awarding tenders, and recording utilisation.
- Contractor views for open tenders and submitting proposals.
- Data exploration, grouped aggregation, charts, and a least-squares linear regression view over the included demonstration dataset.
- Email/password authentication using Better Auth.

## Technology stack

- Next.js 16, React 19, TypeScript
- Tailwind CSS 4 and component primitives from Base UI / shadcn-style components
- PostgreSQL with Drizzle ORM and `pg`
- Better Auth
- Recharts, SWR, Lucide React, and Vercel Analytics

## Repository layout

```text
app/                 Next.js routes, layout, styles, API and server actions
components/          Application UI and reusable components
lib/                 Authentication, classification, data and database modules
lib/db/schema.ts     Drizzle table definitions
public/              Static assets
```

## Run locally

### Prerequisites

- Node.js version compatible with the installed Next.js release
- pnpm
- A PostgreSQL database

### Setup

1. Clone the repository.
2. Install dependencies: `pnpm install`.
3. Copy `.env.example` to `.env.local` and set the required values.
4. Ensure the PostgreSQL database has the tables defined in `lib/db/schema.ts`. This repository currently contains schema definitions but no checked-in migration files or migration command.
5. Start the development server: `pnpm dev`.
6. Open `http://localhost:3000`.

Build commands:

```bash
pnpm build
pnpm start
```

## Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string; required by the database pool. |
| `BETTER_AUTH_SECRET` | Better Auth secret; configure a strong private value for the deployment. |
| `BETTER_AUTH_URL` | Canonical application URL used by Better Auth. |
| `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL` | Optional Vercel deployment-origin values referenced by the auth configuration. |
| `V0_RUNTIME_URL`, `V0_DEV_APP_URL`, `V0_BUILD_URL`, `V0_SANDBOX_URL` | Optional v0 runtime origin values referenced by the existing auth configuration. |

Never commit `.env.local`, real credentials, tokens, or production secrets.

## Important implementation and security notes

This repository is being published as a project/codebase showcase, not as a security-audited production service. Before using it with real users or sensitive data, review and address at least the following:

- `lib/auth.ts` configures `role` and `department` as additional authentication fields with `input: true`. Public self-registration should not be allowed to assign privileged roles. Enforce role assignment on the server through a trusted provisioning/admin process.
- `getAllComplaints()` in `app/actions/complaints.ts` currently checks only that a user is signed in; it does not restrict the returned records to an administrator or department role.
- Server actions should validate input types, ranges, lengths, allowed status values, and ownership/role permissions on the server. Review complaint status changes and tender utilisation updates in particular.
- Review all access-control paths and database operations before connecting real citizen or contractor information.
- `next.config.mjs` currently sets `typescript.ignoreBuildErrors: true`. Remove this bypass and resolve TypeScript errors before treating a production build as a quality gate.
- Add and test database migrations and document the schema setup process before expecting a fresh clone to initialise its database reliably.

## Classification approach

The complaint classifier in `lib/classify.ts` uses category-specific strong and weak keyword/phrase signals, then applies detail, evidence-presence, ambiguity, and negation adjustments to produce a heuristic confidence score and review flag. The presence of an image URL contributes to the heuristic score; the current classifier does not inspect image pixels.

## Analytics approach

`lib/data.ts` builds a deterministic synthetic dataset for demonstration and visualisation. The analytics components use that dataset for exploration, aggregation, and regression. Treat all displayed sample counts and monetary values as illustrative, not official records.

## Screenshots

Add genuine screenshots from the running application under `docs/screenshots/` and embed them here. Do not use mockups or unrelated reference images as proof of implemented functionality.

## Contributions and attribution

If this project was developed collaboratively or started from a generated scaffold, document the contributors and the work each person completed. Preserve the original attribution and history; do not imply that inherited code was written entirely by one contributor.

## License

No license is included yet. Add a license only after deciding how the project may be reused and confirming that you have the right to license all included contributions and assets.
