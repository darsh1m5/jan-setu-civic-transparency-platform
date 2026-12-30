# Database Schema Notes

The Drizzle schema is defined in `lib/db/schema.ts`. It declares the Better Auth tables `user`, `session`, `account`, and `verification`, plus application tables `complaints`, `tenders`, and `applications`.

## Application tables

- **complaints:** reporter user ID, issue title and description, category, department, status, priority, coordinates, locality/address, evidence image URL, assignment, resolution note, and timestamps.
- **tenders:** title and description, department/category, budget and utilised amount, warranty duration, deadline/status, coordinates/locality, creator, awarded contractor, and timestamps.
- **applications:** tender ID, contractor ID, company name, proposal amount/text, status, and timestamps.

## Setup caveat

The ZIP contains schema definitions but no checked-in migration files. A fresh database setup/migration workflow therefore needs to be created and verified before another developer can reliably initialise the database from this repository alone.
