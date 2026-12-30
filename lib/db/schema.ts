import { boolean, doublePrecision, index, integer, numeric, pgTable, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core'

// ---- Better Auth tables (do not rename columns) ----

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  role: text('role').notNull().default('citizen'),
  department: text('department'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// ---- App tables ----

export const complaints = pgTable('complaints', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().references(() => user.id),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  department: text('department').notNull(),
  status: text('status').notNull().default('reported'),
  priority: text('priority').notNull().default('medium'),
  lat: doublePrecision('lat').notNull(),
  lng: doublePrecision('lng').notNull(),
  locality: text('locality').notNull(),
  address: text('address'),
  imageUrl: text('imageUrl'),
  assignedTo: text('assignedTo').references(() => user.id),
  resolutionNote: text('resolutionNote'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
}, (t) => [index('complaints_user_idx').on(t.userId), index('complaints_department_idx').on(t.department)])

export const tenders = pgTable('tenders', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  department: text('department').notNull(),
  category: text('category').notNull(),
  budget: numeric('budget').notNull(),
  utilisedAmount: numeric('utilisedAmount').notNull().default('0'),
  warrantyMonths: integer('warrantyMonths').notNull().default(12),
  deadline: timestamp('deadline').notNull(),
  status: text('status').notNull().default('open'),
  lat: doublePrecision('lat').notNull(),
  lng: doublePrecision('lng').notNull(),
  locality: text('locality').notNull(),
  createdBy: text('createdBy').notNull().references(() => user.id),
  awardedTo: text('awardedTo').references(() => user.id),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
}, (t) => [index('tenders_status_idx').on(t.status), index('tenders_created_by_idx').on(t.createdBy)])

export const applications = pgTable('applications', {
  id: text('id').primaryKey(),
  tenderId: text('tenderId').notNull().references(() => tenders.id, { onDelete: 'cascade' }),
  contractorId: text('contractorId').notNull().references(() => user.id),
  companyName: text('companyName').notNull(),
  proposalAmount: numeric('proposalAmount').notNull(),
  proposalText: text('proposalText').notNull(),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
}, (t) => [uniqueIndex('applications_tender_contractor_idx').on(t.tenderId, t.contractorId)])
