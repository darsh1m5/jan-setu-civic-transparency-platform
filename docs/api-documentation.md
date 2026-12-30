# Server Interface

The application has no custom REST API.

## HTTP routes

| Route | Purpose |
|---|---|
| `GET /` | Server-rendered sign-in page or application shell |
| `GET`, `POST /api/auth/[...all]` | Better Auth handler |

The UI uses the Better Auth client for email sign-up, email sign-in, sign-out and
sessions. Sign-up refuses privileged roles unless demo mode is on; `update-user`
refuses any change to `role` or `department`. See the Better Auth documentation for
the full endpoint set.

## Server actions

Server actions are reachable by HTTP, so each one checks the session itself.

**Reads** return rows and throw on a permission failure.
**Mutations** return `{ ok: true, data }` or `{ ok: false, error }`.

### `app/actions/complaints.ts`

| Action | Role | Input rules and behaviour | Used by UI |
|---|---|---|---|
| `createComplaint({ description, lat, lng, hasPhoto?, fileName? })` | citizen | Description 3–2000 characters; valid coordinates. Classifies on the server. Returns `{ row, analysis }`. | Yes |
| `getMyComplaints()` | signed in | Caller's own reports | Yes |
| `getDepartmentComplaints()` | department | Reports for the caller's department | Yes |
| `updateComplaintStatus(id, status, resolutionNote?)` | department | Status: `reported`, `acknowledged`, `in_progress`, `resolved`; note ≤1000; own department only | Status only |
| `getAllComplaints()` | admin | Every report | No |

### `app/actions/tenders.ts`

| Action | Role | Input rules and behaviour | Used by UI |
|---|---|---|---|
| `createTender(input)` | admin | Title 3–160; scope ≤4000; known department and category; budget 1 to 10¹²; warranty 0–120 whole months; deadline `YYYY-MM-DD`, not past; valid coordinates | Yes |
| `getOpenTenders()` | signed in | Tenders with status `open` | Yes |
| `getAllTenders()` | signed in | All tenders | No |
| `getTendersCreatedByMe()` | admin | Caller's tenders | Yes |
| `awardTender(tenderId, applicationId)` | admin who created it | Tender must be open and proposal pending; accepts one, rejects the rest, in a transaction | Yes |
| `updateTenderUtilisation(tenderId, amount, status?)` | admin who created it | Awarded or completed tender; 0 ≤ amount ≤ budget; status may only be `completed` | No |

### `app/actions/applications.ts`

| Action | Role | Input rules and behaviour | Used by UI |
|---|---|---|---|
| `applyToTender({ tenderId, companyName, proposalAmount, proposalText })` | contractor | Name 2–120; amount positive; notes ≤2000; tender open and before deadline; one per tender | Yes |
| `getMyApplications()` | contractor | Caller's proposals | Yes |
| `getApplicationsForTender(tenderId)` | admin who created it | Proposals for that tender | Yes |
