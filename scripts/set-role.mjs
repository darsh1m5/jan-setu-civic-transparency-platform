// Grants a role to an existing account. This is the only supported way to create
// department and admin users when demo role sign-up is off.
//
//   pnpm user:set-role <email> <citizen|contractor|department|admin> ["Department name"]
import { existsSync } from 'node:fs'
import pg from 'pg'

if (existsSync('.env.local')) process.loadEnvFile('.env.local')

const ROLES = ['citizen', 'contractor', 'department', 'admin']
// Keep in step with the departments in lib/data.ts (checked by tests/roles.test.ts).
export const DEPARTMENTS = ['Electricity Board', 'Roads & Bridges', 'Water & Sewage', 'Municipal Corp', 'PWD']

async function main([email, role, department]) {
  if (!email || !ROLES.includes(role)) throw new Error(`Usage: pnpm user:set-role <email> <${ROLES.join('|')}> ["Department"]`)
  if (role === 'department' && !DEPARTMENTS.includes(department)) throw new Error(`Department must be one of: ${DEPARTMENTS.join(', ')}`)
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set')

  const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()
  try {
    const result = await client.query('UPDATE "user" SET role = $1, department = $2, "updatedAt" = now() WHERE lower(email) = lower($3)', [
      role,
      role === 'department' ? department : null,
      email,
    ])
    if (result.rowCount === 0) throw new Error(`No account found for ${email}`)
    console.log(`${email} is now ${role}${role === 'department' ? ` (${department})` : ''}`)
  } finally {
    await client.end()
  }
}

if (import.meta.main ?? process.argv[1]?.endsWith('set-role.mjs')) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
