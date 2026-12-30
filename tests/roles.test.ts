import { describe, expect, it } from 'vitest'
import { DEPARTMENTS } from '@/lib/data'
import { resolveSignupRole } from '@/lib/roles'
import { DEPARTMENTS as SCRIPT_DEPARTMENTS } from '../scripts/set-role.mjs'

describe('resolveSignupRole', () => {
  it('defaults to citizen', () => {
    expect(resolveSignupRole(undefined, undefined, false)).toEqual({ ok: true, role: 'citizen', department: null })
  })

  it.each(['admin', 'department'])('refuses self-assigned %s outside demo mode', (role) => {
    expect(resolveSignupRole(role, 'PWD', false).ok).toBe(false)
  })

  it('allows privileged roles only with a valid department in demo mode', () => {
    expect(resolveSignupRole('department', 'PWD', true)).toEqual({ ok: true, role: 'department', department: 'PWD' })
    expect(resolveSignupRole('department', 'Nope', true).ok).toBe(false)
    expect(resolveSignupRole('superuser', undefined, true).ok).toBe(false)
  })

  it('ignores a department sent with a non-department role', () => {
    expect(resolveSignupRole('citizen', 'PWD', false)).toMatchObject({ department: null })
  })

  it('keeps the operator script in step with the application', () => {
    expect([...SCRIPT_DEPARTMENTS].sort()).toEqual([...DEPARTMENTS].sort())
  })
})
