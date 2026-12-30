import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

// Reuse one pool across development hot reloads so connections do not pile up.
const globalForDb = globalThis as unknown as { jansetuPool?: Pool }

export const pool = globalForDb.jansetuPool ?? new Pool({ connectionString: process.env.DATABASE_URL })
if (process.env.NODE_ENV !== 'production') globalForDb.jansetuPool = pool

export const db = drizzle(pool, { schema })
