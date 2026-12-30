'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { applications, tenders } from '@/lib/db/schema'
import { desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

async function getSessionUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user as typeof session.user & { role: string; department: string | null }
}

export async function applyToTender(input: { tenderId: string; companyName: string; proposalAmount: number; proposalText: string }) {
  const user = await getSessionUser()
  if (user.role !== 'contractor') throw new Error('Forbidden')

  const [tender] = await db.select().from(tenders).where(eq(tenders.id, input.tenderId))
  if (!tender || tender.status !== 'open') throw new Error('This tender is no longer open for applications')

  const [row] = await db
    .insert(applications)
    .values({
      id: crypto.randomUUID(),
      tenderId: input.tenderId,
      contractorId: user.id,
      companyName: input.companyName,
      proposalAmount: String(input.proposalAmount),
      proposalText: input.proposalText,
      status: 'pending',
    })
    .returning()

  revalidatePath('/')
  return row
}

export async function getMyApplications() {
  const user = await getSessionUser()
  if (user.role !== 'contractor') throw new Error('Forbidden')
  return db.select().from(applications).where(eq(applications.contractorId, user.id)).orderBy(desc(applications.createdAt))
}

export async function getApplicationsForTender(tenderId: string) {
  const user = await getSessionUser()
  if (user.role !== 'admin') throw new Error('Forbidden')
  return db.select().from(applications).where(eq(applications.tenderId, tenderId)).orderBy(desc(applications.createdAt))
}
