'use server'

import { db } from '@/lib/db'
import { applications, tenders } from '@/lib/db/schema'
import { and, desc, eq, inArray, ne } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { findNearestLocality } from '@/lib/data'
import { ActionError, runAction } from '@/lib/errors'
import { getSessionUser, requireRole } from '@/lib/session'
import { parseTenderInput, requireNumber, requireText } from '@/lib/validation'

export async function createTender(input: {
  title: string
  description: string
  department: string
  category: string
  budget: number
  warrantyMonths: number
  deadline: string
  lat: number
  lng: number
}) {
  return runAction(async () => {
    const user = await requireRole('admin')
    const tender = parseTenderInput(input)
    const nearest = findNearestLocality(tender.lat, tender.lng)

    const [row] = await db
      .insert(tenders)
      .values({
        ...tender,
        id: crypto.randomUUID(),
        budget: String(tender.budget),
        status: 'open',
        locality: `${nearest.name}, ${nearest.city}`,
        createdBy: user.id,
      })
      .returning()

    revalidatePath('/')
    return row
  })
}

export async function getOpenTenders() {
  await getSessionUser()
  return db.select().from(tenders).where(eq(tenders.status, 'open')).orderBy(desc(tenders.createdAt))
}

export async function getAllTenders() {
  await getSessionUser()
  return db.select().from(tenders).orderBy(desc(tenders.createdAt))
}

export async function getTendersCreatedByMe() {
  const user = await requireRole('admin')
  return db.select().from(tenders).where(eq(tenders.createdBy, user.id)).orderBy(desc(tenders.createdAt))
}

export async function awardTender(tenderId: string, applicationId: string) {
  return runAction(async () => {
    const user = await requireRole('admin')
    const id = requireText(tenderId, 'Tender', { max: 64 })
    const chosenId = requireText(applicationId, 'Application', { max: 64 })

    // All three writes succeed together or not at all.
    await db.transaction(async (tx) => {
      const [application] = await tx
        .select()
        .from(applications)
        .where(and(eq(applications.id, chosenId), eq(applications.tenderId, id), eq(applications.status, 'pending')))
      if (!application) throw new ActionError('Pending application not found')

      // The status condition makes a second, concurrent award match no rows.
      const awarded = await tx
        .update(tenders)
        .set({ status: 'awarded', awardedTo: application.contractorId, updatedAt: new Date() })
        .where(and(eq(tenders.id, id), eq(tenders.createdBy, user.id), eq(tenders.status, 'open')))
        .returning({ id: tenders.id })
      if (awarded.length === 0) throw new ActionError('This tender is not open, or you did not create it')

      await tx.update(applications).set({ status: 'accepted', updatedAt: new Date() }).where(eq(applications.id, chosenId))
      await tx
        .update(applications)
        .set({ status: 'rejected', updatedAt: new Date() })
        .where(and(eq(applications.tenderId, id), ne(applications.id, chosenId)))
    })

    revalidatePath('/')
  })
}

export async function updateTenderUtilisation(tenderId: string, utilisedAmount: number, status?: string) {
  return runAction(async () => {
    const user = await requireRole('admin')
    const id = requireText(tenderId, 'Tender', { max: 64 })
    if (status !== undefined && status !== 'completed') throw new ActionError('Status can only be changed to completed')

    const [tender] = await db
      .select()
      .from(tenders)
      .where(and(eq(tenders.id, id), eq(tenders.createdBy, user.id), inArray(tenders.status, ['awarded', 'completed'])))
    if (!tender) throw new ActionError('Only your own awarded tenders can record spending')

    const amount = requireNumber(utilisedAmount, 'Utilised amount', 0, Number(tender.budget))
    await db
      .update(tenders)
      .set({ utilisedAmount: String(amount), status, updatedAt: new Date() })
      .where(eq(tenders.id, tender.id))
    revalidatePath('/')
  })
}
