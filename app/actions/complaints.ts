'use server'

import { db } from '@/lib/db'
import { complaints } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { classify } from '@/lib/classify'
import { findNearestLocality } from '@/lib/data'
import { ActionError, runAction } from '@/lib/errors'
import { getSessionUser, requireRole } from '@/lib/session'
import { requireComplaintStatus, requireCoordinates, requireText } from '@/lib/validation'

export async function createComplaint(input: { description: string; lat: number; lng: number; hasPhoto?: boolean; fileName?: string | null }) {
  return runAction(async () => {
    const user = await requireRole('citizen')
    const description = requireText(input.description, 'Description', { min: 3, max: 2000 })
    const { lat, lng } = requireCoordinates(input.lat, input.lng)
    const fileName = typeof input.fileName === 'string' ? input.fileName.slice(0, 200) : null

    // Classified again on the server: the preview computed in the browser is not trusted.
    const analysis = classify(description, input.hasPhoto === true, fileName)
    const nearest = findNearestLocality(lat, lng)

    const [row] = await db
      .insert(complaints)
      .values({
        id: crypto.randomUUID(),
        userId: user.id,
        title: analysis.category?.label ?? 'Civic issue (needs review)',
        description,
        category: analysis.category?.key ?? 'unclassified',
        department: analysis.category?.department ?? 'Municipal Corp',
        status: 'reported',
        priority: analysis.severity === 'Needs review' ? 'medium' : analysis.severity.toLowerCase(),
        lat,
        lng,
        locality: `${nearest.name}, ${nearest.city}`,
        // Photo upload is not implemented yet, so no image reference is stored.
        imageUrl: null,
      })
      .returning()

    revalidatePath('/')
    return { row, analysis }
  })
}

export async function getMyComplaints() {
  const user = await getSessionUser()
  return db.select().from(complaints).where(eq(complaints.userId, user.id)).orderBy(desc(complaints.createdAt))
}

export async function getDepartmentComplaints() {
  const user = await requireRole('department')
  if (!user.department) return []
  return db.select().from(complaints).where(eq(complaints.department, user.department)).orderBy(desc(complaints.createdAt))
}

export async function updateComplaintStatus(id: string, status: string, resolutionNote?: string) {
  return runAction(async () => {
    const user = await requireRole('department')
    if (!user.department) throw new ActionError('No department is assigned to your account')
    const complaintId = requireText(id, 'Complaint', { max: 64 })
    const nextStatus = requireComplaintStatus(status)
    const note = resolutionNote === undefined ? undefined : requireText(resolutionNote, 'Resolution note', { max: 1000 })

    const updated = await db
      .update(complaints)
      .set({ status: nextStatus, resolutionNote: note, assignedTo: user.id, updatedAt: new Date() })
      .where(and(eq(complaints.id, complaintId), eq(complaints.department, user.department)))
      .returning({ id: complaints.id })
    if (updated.length === 0) throw new ActionError('Complaint not found in your department')

    revalidatePath('/')
  })
}

export async function getAllComplaints() {
  await requireRole('admin')
  return db.select().from(complaints).orderBy(desc(complaints.createdAt))
}
