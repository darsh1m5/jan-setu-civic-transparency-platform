# Architecture Overview

## High-level structure

- **Presentation:** Next.js App Router pages and React components in `app/` and `components/`.
- **Server operations:** Server actions in `app/actions/` handle complaint, tender, and application workflows.
- **Authentication:** Better Auth is configured in `lib/auth.ts`; the route handler is under `app/api/auth/[...all]/route.ts`.
- **Persistence:** Drizzle ORM uses the PostgreSQL driver from `lib/db/index.ts`; table definitions are in `lib/db/schema.ts`.
- **Classification and locality helpers:** `lib/classify.ts` implements heuristic complaint classification; `lib/data.ts` provides locality lookup and deterministic demo data.
- **Analytics UI:** Components such as `aggregation.tsx`, `data-explorer.tsx`, and `regression.tsx` present exploratory views over the demonstration dataset.

## Main flows

1. A signed-in citizen submits a description and coordinates. The server action classifies the text, finds the nearest configured locality, and stores a complaint record.
2. Department users retrieve complaints for their configured department and can update complaint status.
3. Administrators create tenders, review contractor applications, award tenders, and update utilisation.
4. Contractors view open tenders and submit proposals.
5. Analytics components explore the deterministic sample dataset in `lib/data.ts`.

## Role model

The application code defines `citizen`, `department`, `admin`, and `contractor` roles. Role enforcement is not yet comprehensive; see the security notes in the root README. Do not use this architecture as evidence of production-grade access control.
