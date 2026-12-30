import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { Login } from '@/components/login'
import { AppShell } from '@/components/app-shell'
import type { Role } from '@/lib/data'
import { ROLES, SELF_SERVICE_ROLES, demoRolesEnabled } from '@/lib/roles'

export default async function Page() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    return <Login roles={demoRolesEnabled() ? ROLES : SELF_SERVICE_ROLES} />
  }

  const user = session.user as typeof session.user & { role: Role; department: string | null }

  return (
    <AppShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role ?? 'citizen',
        department: user.department ?? null,
      }}
    />
  )
}
