'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { applications, tenders } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { findNearestLocality } from '@/lib/data'

async function getSessionUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user as typeof session.user & { role: string; department: string | null }
}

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
  const user = await getSessionUser()
  if (user.role !== 'admin') throw new Error('Forbidden')
  const nearest = findNearestLocality(input.lat, input.lng)

  const [row] = await db
    .insert(tenders)
    .values({
      id: crypto.randomUUID(),
      title: input.title,
      description: input.description,
      department: input.department,
      category: input.category,
      budget: String(input.budget),
      warrantyMonths: input.warrantyMonths,
      deadline: new Date(input.deadline),
      status: 'open',
      lat: input.lat,
      lng: input.lng,
      locality: `${nearest.name}, ${nearest.city}`,
      createdBy: user.id,
    })
    .returning()

  revalidatePath('/')
  return row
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
  const user = await getSessionUser()
  if (user.role !== 'admin') throw new Error('Forbidden')
  return db.select().from(tenders).where(eq(tenders.createdBy, user.id)).orderBy(desc(tenders.createdAt))
}

export async function awardTender(tenderId: string, applicationId: string) {
  const user = await getSessionUser()
  if (user.role !== 'admin') throw new Error('Forbidden')

  const [application] = await db.select().from(applications).where(eq(applications.id, applicationId))
  if (!application || application.tenderId !== tenderId) throw new Error('Application not found')

  await db
    .update(tenders)
    .set({ status: 'awarded', awardedTo: application.contractorId, updatedAt: new Date() })
    .where(eq(tenders.id, tenderId))

  await db.update(applications).set({ status: 'accepted', updatedAt: new Date() }).where(eq(applications.id, applicationId))
  await db
    .update(applications)
    .set({ status: 'rejected', updatedAt: new Date() })
    .where(and(eq(applications.tenderId, tenderId), eq(applications.status, 'pending')))

  revalidatePath('/')
}

export async function updateTenderUtilisation(tenderId: string, utilisedAmount: number, status?: string) {
  const user = await getSessionUser()
  if (user.role !== 'admin') throw new Error('Forbidden')
  await db
    .update(tenders)
    .set({ utilisedAmount: String(utilisedAmount), status: status ?? undefined, updatedAt: new Date() })
    .where(eq(tenders.id, tenderId))
  revalidatePath('/')
}
