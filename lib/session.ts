import { headers } from 'next/headers'
import { auth } from './auth'
import type { Role } from './data'
import { ActionError } from './errors'

/** Reads the session on the server. Never trust a user ID or role sent by the client. */
export async function getSessionUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new ActionError('Please sign in again')
  return session.user as typeof session.user & { role: Role; department: string | null }
}

export async function requireRole(role: Role) {
  const user = await getSessionUser()
  if (user.role !== role) throw new ActionError('You do not have permission to do that')
  return user
}
