# Database Schema

Defined in [`lib/db/schema.ts`](../lib/db/schema.ts); migrations are in [`drizzle/`](../drizzle).

```mermaid
erDiagram
  user ||--o{ session : has
  user ||--o{ account : has
  user ||--o{ complaints : reports
  user ||--o{ tenders : creates
  user ||--o{ applications : submits
  tenders ||--o{ applications : receives
```

`verification` is a standalone Better Auth table.

## Better Auth tables

| Table | Columns |
|---|---|
| `user` | `id` PK, `name`, `email` unique, `emailVerified`, `image`, `role` (default `citizen`), `department`, `createdAt`, `updatedAt` |
| `session` | `id` PK, `expiresAt`, `token` unique, `createdAt`, `updatedAt`, `ipAddress`, `userAgent`, `userId` → `user` (cascade) |
| `account` | `id` PK, `accountId`, `providerId`, `userId` → `user` (cascade), OAuth token columns and expiries, `scope`, `password` (hash), timestamps |
| `verification` | `id` PK, `identifier`, `value`, `expiresAt`, `createdAt`, `updatedAt` |

`role` and `department` are the project's additions.

## Application tables

All IDs are text UUIDs. Columns are required unless marked *nullable*.

### complaints

| Column | Type | Notes |
|---|---|---|
| `id` | text | PK |
| `userId` | text | FK → `user.id` |
| `title`, `description`, `category`, `department` | text | Category and department come from the classifier |
| `status` | text | default `reported` |
| `priority` | text | default `medium` |
| `lat`, `lng` | double precision | |
| `locality` | text | Nearest configured locality |
| `address`, `imageUrl` | text, nullable | Not currently written |
| `assignedTo` | text, nullable | FK → `user.id`; last staff member to update |
| `resolutionNote` | text, nullable | |
| `createdAt`, `updatedAt` | timestamp | |

Indexes: `userId`, `department`.

### tenders

| Column | Type | Notes |
|---|---|---|
| `id` | text | PK |
| `title`, `description`, `department`, `category` | text | |
| `budget` | numeric | |
| `utilisedAmount` | numeric | default `0` |
| `warrantyMonths` | integer | default `12` |
| `deadline` | timestamp | End of the chosen day, India time |
| `status` | text | default `open`; then `awarded`, `completed` |
| `lat`, `lng` | double precision | |
| `locality` | text | |
| `createdBy` | text | FK → `user.id` |
| `awardedTo` | text, nullable | FK → `user.id` |
| `createdAt`, `updatedAt` | timestamp | |

Indexes: `status`, `createdBy`.

### applications

| Column | Type | Notes |
|---|---|---|
| `id` | text | PK |
| `tenderId` | text | FK → `tenders.id` (cascade) |
| `contractorId` | text | FK → `user.id` |
| `companyName`, `proposalText` | text | |
| `proposalAmount` | numeric | |
| `status` | text | default `pending`; then `accepted` or `rejected` |
| `createdAt`, `updatedAt` | timestamp | |

Unique index: (`tenderId`, `contractorId`) — one proposal per contractor per tender.

Status, role and category values are enforced in application code, not by database
`CHECK` constraints or enums.

## Migrations

| File | Contents |
|---|---|
| `0000_baseline.sql` | The original schema |
| `0001_constraints_and_indexes.sql` | Foreign keys, the unique index and lookup indexes |

**New database:** `pnpm db:migrate`.

**After editing the schema:** `pnpm db:generate`, review the SQL, commit it, then `pnpm db:migrate`.

### Upgrading a database that already has the tables

Do not run `pnpm db:migrate` there: it would try to create existing tables. The
application works without `0001`, but to add the constraints, **back up first**, then
check that these return no rows:

```sql
SELECT "tenderId", "contractorId" FROM applications GROUP BY 1, 2 HAVING count(*) > 1;
SELECT id FROM applications a WHERE NOT EXISTS (SELECT 1 FROM tenders t WHERE t.id = a."tenderId");
SELECT id FROM applications a WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u.id = a."contractorId");
SELECT id FROM complaints c WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u.id = c."userId");
SELECT id FROM tenders t WHERE NOT EXISTS (SELECT 1 FROM "user" u WHERE u.id = t."createdBy");
```

Then apply it:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -1 -f drizzle/0001_constraints_and_indexes.sql
```

`drizzle-kit` will not know this database's history, so apply later migrations the same way.
