'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { complaints } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { classify } from '@/lib/classify'
import { findNearestLocality } from '@/lib/data'

async function getSessionUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user as typeof session.user & { role: string; department: string | null }
}

export async function createComplaint(input: { description: string; lat: number; lng: number; imageUrl?: string | null }) {
  const user = await getSessionUser()
  const analysis = classify(input.description, !!input.imageUrl)
  const nearest = findNearestLocality(input.lat, input.lng)

  const [row] = await db
    .insert(complaints)
    .values({
      id: crypto.randomUUID(),
      userId: user.id,
      title: analysis.category?.label ?? 'Civic issue (needs review)',
      description: input.description,
      category: analysis.category?.key ?? 'unclassified',
      department: analysis.category?.department ?? 'Municipal Corp',
      status: 'reported',
      priority: (analysis.severity === 'Needs review' ? 'medium' : analysis.severity.toLowerCase()) as string,
      lat: input.lat,
      lng: input.lng,
      locality: `${nearest.name}, ${nearest.city}`,
      imageUrl: input.imageUrl ?? null,
    })
    .returning()

  revalidatePath('/')
  return { row, analysis }
}

export async function getMyComplaints() {
  const user = await getSessionUser()
  return db.select().from(complaints).where(eq(complaints.userId, user.id)).orderBy(desc(complaints.createdAt))
}

export async function getDepartmentComplaints() {
  const user = await getSessionUser()
  if (user.role !== 'department') throw new Error('Forbidden')
  if (!user.department) return []
  return db.select().from(complaints).where(eq(complaints.department, user.department)).orderBy(desc(complaints.createdAt))
}

export async function updateComplaintStatus(id: string, status: string, resolutionNote?: string) {
  const user = await getSessionUser()
  if (user.role !== 'department') throw new Error('Forbidden')
  await db
    .update(complaints)
    .set({ status, resolutionNote: resolutionNote ?? undefined, assignedTo: user.id, updatedAt: new Date() })
    .where(and(eq(complaints.id, id), eq(complaints.department, user.department ?? '')))
  revalidatePath('/')
}

export async function getAllComplaints() {
  await getSessionUser()
  return db.select().from(complaints).orderBy(desc(complaints.createdAt))
}
