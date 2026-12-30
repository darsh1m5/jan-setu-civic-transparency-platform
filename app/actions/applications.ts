'use server'

import { db } from '@/lib/db'
import { applications, tenders } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { ActionError, runAction } from '@/lib/errors'
import { requireRole } from '@/lib/session'
import { parseProposalInput } from '@/lib/validation'

const DUPLICATE = 'You have already applied for this tender'

export async function applyToTender(input: { tenderId: string; companyName: string; proposalAmount: number; proposalText: string }) {
  return runAction(async () => {
    const user = await requireRole('contractor')
    const proposal = parseProposalInput(input)

    const [tender] = await db.select().from(tenders).where(eq(tenders.id, proposal.tenderId))
    if (!tender || tender.status !== 'open') throw new ActionError('This tender is no longer open for applications')
    if (tender.deadline < new Date()) throw new ActionError('The deadline for this tender has passed')

    const [existing] = await db
      .select({ id: applications.id })
      .from(applications)
      .where(and(eq(applications.tenderId, tender.id), eq(applications.contractorId, user.id)))
    if (existing) throw new ActionError(DUPLICATE)

    const [row] = await db
      .insert(applications)
      .values({
        id: crypto.randomUUID(),
        tenderId: tender.id,
        contractorId: user.id,
        companyName: proposal.companyName,
        proposalAmount: String(proposal.proposalAmount),
        proposalText: proposal.proposalText,
        status: 'pending',
      })
      // The unique index settles two simultaneous submissions.
      .onConflictDoNothing()
      .returning()
    if (!row) throw new ActionError(DUPLICATE)

    revalidatePath('/')
    return row
  })
}

export async function getMyApplications() {
  const user = await requireRole('contractor')
  return db.select().from(applications).where(eq(applications.contractorId, user.id)).orderBy(desc(applications.createdAt))
}

export async function getApplicationsForTender(tenderId: string) {
  const user = await requireRole('admin')
  const id = String(tenderId)
  const [owned] = await db
    .select({ id: tenders.id })
    .from(tenders)
    .where(and(eq(tenders.id, id), eq(tenders.createdBy, user.id)))
  if (!owned) throw new ActionError('Tender not found')
  return db.select().from(applications).where(eq(applications.tenderId, id)).orderBy(desc(applications.createdAt))
}
