import { betterAuth } from 'better-auth'
import { APIError } from 'better-auth/api'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from './db'
import * as schema from './db/schema'
import { demoRolesEnabled, resolveSignupRole } from './roles'

const devOrigins = [
  'http://localhost:3000',
  process.env.V0_RUNTIME_URL,
  process.env.V0_DEV_APP_URL,
  process.env.V0_BUILD_URL,
  process.env.V0_SANDBOX_URL,
].filter((origin): origin is string => Boolean(origin))

const prodOrigins = [
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined,
].filter((origin): origin is string => Boolean(origin))

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  trustedOrigins: process.env.NODE_ENV === 'development' ? devOrigins : prodOrigins,
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: 'citizen',
        input: true,
      },
      department: {
        type: 'string',
        required: false,
        input: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // `role` and `department` arrive from the browser; decide them here.
        before: async (newUser) => {
          const requested = newUser as typeof newUser & { role?: unknown; department?: unknown }
          const result = resolveSignupRole(requested.role, requested.department, demoRolesEnabled())
          if (!result.ok) throw new APIError('FORBIDDEN', { message: result.error })
          return { data: { ...newUser, role: result.role, department: result.department } }
        },
      },
      update: {
        // Blocks self-promotion through POST /api/auth/update-user.
        // Operators change roles with scripts/set-role.mjs instead.
        before: async (changes) => {
          if ('role' in changes || 'department' in changes) {
            throw new APIError('FORBIDDEN', { message: 'Role and department cannot be changed from the application' })
          }
        },
      },
    },
  },
  ...(process.env.NODE_ENV === 'development'
    ? {
        advanced: {
          // Required by the cross-site v0 preview iframe. Without these
          // attributes, login succeeds but the next request appears signed out.
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        },
      }
    : {}),
})
