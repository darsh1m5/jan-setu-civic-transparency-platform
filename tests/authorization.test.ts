/**
 * Integration tests against a real PostgreSQL database. Only Next.js request
 * helpers are replaced; authentication, server actions and SQL are the real ones.
 *
 * The database named by TEST_DATABASE_URL is WIPED. Never point it at real data.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest'

const request = vi.hoisted(() => ({ headers: new Headers() }))
vi.mock('next/headers', () => ({ headers: async () => request.headers }))
vi.mock('next/cache', () => ({ revalidatePath: () => {} }))

const url = process.env.TEST_DATABASE_URL

describe.skipIf(!url)('authorization and workflows (database)', () => {
  let auth: typeof import('@/lib/auth').auth
  let db: typeof import('@/lib/db').db
  let schema: typeof import('@/lib/db/schema')
  let complaints: typeof import('@/app/actions/complaints')
  let tenders: typeof import('@/app/actions/tenders')
  let applications: typeof import('@/app/actions/applications')
  const session: Record<string, string> = {}

  const as = (who: string) => {
    request.headers = new Headers({ cookie: session[who] ?? '' })
  }

  async function register(who: string, extra: Record<string, unknown> = {}) {
    const response = await auth.api.signUpEmail({
      body: { email: `${who}@test.local`, password: 'password-123', name: who, ...extra },
      asResponse: true,
    })
    session[who] = response.headers
      .getSetCookie()
      .map((c) => c.split(';')[0])
      .join('; ')
    return response
  }

  const roleOf = async (who: string) => (await db.select().from(schema.user)).find((u) => u.email === `${who}@test.local`)?.role

  beforeAll(async () => {
    process.env.DATABASE_URL = url
    process.env.BETTER_AUTH_SECRET = 'test-secret-that-is-long-enough-0123456789'
    process.env.BETTER_AUTH_URL = 'http://localhost:3000'
    process.env.ENABLE_DEMO_ROLE_SIGNUP = 'false'
    ;({ auth } = await import('@/lib/auth'))
    ;({ db } = await import('@/lib/db'))
    schema = await import('@/lib/db/schema')
    complaints = await import('@/app/actions/complaints')
    tenders = await import('@/app/actions/tenders')
    applications = await import('@/app/actions/applications')

    const { sql } = await import('drizzle-orm')
    const { migrate } = await import('drizzle-orm/node-postgres/migrator')
    await db.execute(sql`drop schema if exists public cascade`)
    await db.execute(sql`drop schema if exists drizzle cascade`)
    await db.execute(sql`create schema public`)
    await migrate(db, { migrationsFolder: 'drizzle' })

    await register('citizen')
    await register('contractor', { role: 'contractor' })
    await register('rival', { role: 'contractor' })
    // Privileged accounts are promoted directly, as scripts/set-role.mjs does.
    for (const [who, role, department] of [
      ['admin', 'admin', null],
      ['otherAdmin', 'admin', null],
      ['roads', 'department', 'Roads & Bridges'],
      ['water', 'department', 'Water & Sewage'],
    ] as const) {
      await register(who)
      await db.execute(sql`update "user" set role = ${role}, department = ${department} where email = ${`${who}@test.local`}`)
    }
  })

  it('refuses a privileged role at sign-up', async () => {
    expect((await register('mallory', { role: 'admin' })).status).toBe(403)
    expect(await roleOf('mallory')).toBeUndefined()
  })

  it('refuses self-promotion through update-user but allows profile edits', async () => {
    as('citizen')
    await expect(auth.api.updateUser({ body: { role: 'admin' } as never, headers: request.headers })).rejects.toThrow()
    expect(await roleOf('citizen')).toBe('citizen')
    await expect(auth.api.updateUser({ body: { name: 'Renamed' }, headers: request.headers })).resolves.toBeTruthy()
  })

  it('keeps complaints scoped to the right department and role', async () => {
    as('citizen')
    const created = await complaints.createComplaint({ description: 'Huge pothole on the road', lat: 30.32, lng: 78.04 })
    if (!created.ok) throw new Error(created.error)
    const id = created.data.row.id
    await expect(complaints.getAllComplaints()).rejects.toThrow()

    as('water')
    expect(await complaints.getDepartmentComplaints()).toHaveLength(0)
    expect((await complaints.updateComplaintStatus(id, 'resolved')).ok).toBe(false)

    as('roads')
    expect((await complaints.updateComplaintStatus(id, 'made-up')).ok).toBe(false)
    expect((await complaints.updateComplaintStatus(id, 'in_progress')).ok).toBe(true)
    expect((await complaints.getDepartmentComplaints())[0].status).toBe('in_progress')
  })

  it('rejects anonymous callers', async () => {
    request.headers = new Headers()
    await expect(tenders.getAllTenders()).rejects.toThrow()
  })

  it('runs the tender workflow and enforces its rules', async () => {
    const input = {
      title: 'Road repair',
      description: 'Resurfacing',
      department: 'Roads & Bridges',
      category: 'pothole',
      budget: 100000,
      warrantyMonths: 12,
      deadline: '2099-01-01',
      lat: 30.32,
      lng: 78.04,
    }
    as('contractor')
    expect((await tenders.createTender(input)).ok).toBe(false)

    as('admin')
    const tender = await tenders.createTender(input)
    if (!tender.ok) throw new Error(tender.error)
    const tenderId = tender.data.id

    const proposal = { tenderId, companyName: 'Acme Works', proposalAmount: 90000, proposalText: 'Plan' }
    as('contractor')
    const first = await applications.applyToTender(proposal)
    if (!first.ok) throw new Error(first.error)
    expect((await applications.applyToTender(proposal)).ok).toBe(false)
    as('rival')
    const second = await applications.applyToTender(proposal)
    if (!second.ok) throw new Error(second.error)

    as('otherAdmin')
    await expect(applications.getApplicationsForTender(tenderId)).rejects.toThrow()
    expect((await tenders.awardTender(tenderId, first.data.id)).ok).toBe(false)

    as('admin')
    expect((await tenders.updateTenderUtilisation(tenderId, 10)).ok).toBe(false)
    expect((await tenders.awardTender(tenderId, first.data.id)).ok).toBe(true)
    expect((await tenders.awardTender(tenderId, second.data.id)).ok).toBe(false)
    const rows = await applications.getApplicationsForTender(tenderId)
    expect(rows.map((r) => r.status).sort()).toEqual(['accepted', 'rejected'])
    expect((await tenders.updateTenderUtilisation(tenderId, 200000)).ok).toBe(false)
    expect((await tenders.updateTenderUtilisation(tenderId, 50000, 'completed')).ok).toBe(true)

    as('contractor')
    expect((await applications.applyToTender(proposal)).ok).toBe(false)
  })
})
