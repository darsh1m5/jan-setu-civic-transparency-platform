import { DEPARTMENTS, type Role } from './data'

export const ROLES: readonly Role[] = ['citizen', 'contractor', 'department', 'admin']

/** Roles anyone may choose at sign-up. The others must be granted by an operator. */
export const SELF_SERVICE_ROLES: readonly Role[] = ['citizen', 'contractor']

type SignupRole = { ok: true; role: Role; department: string | null } | { ok: false; error: string }

/**
 * Decides which role a new account receives. The client sends a requested role,
 * which is untrusted: privileged roles are refused unless demo mode is on.
 */
export function resolveSignupRole(requestedRole: unknown, requestedDepartment: unknown, demoRolesEnabled: boolean): SignupRole {
  const role = requestedRole ?? 'citizen'
  if (typeof role !== 'string' || !ROLES.includes(role as Role)) return { ok: false, error: 'Unknown account role' }

  if (!demoRolesEnabled && !SELF_SERVICE_ROLES.includes(role as Role)) {
    return { ok: false, error: 'This role cannot be self-assigned. Ask an administrator to grant it.' }
  }

  if (role !== 'department') return { ok: true, role: role as Role, department: null }

  if (typeof requestedDepartment !== 'string' || !DEPARTMENTS.includes(requestedDepartment)) {
    return { ok: false, error: 'Choose a valid department' }
  }
  return { ok: true, role: 'department', department: requestedDepartment }
}

export function demoRolesEnabled() {
  return process.env.ENABLE_DEMO_ROLE_SIGNUP === 'true'
}
