import { CATEGORY_CONFIG, DEPARTMENTS } from './data'
import { ActionError } from './errors'

// Server actions are public HTTP endpoints: TypeScript types do not exist at
// runtime, so every argument is checked here before it reaches the database.

export const COMPLAINT_STATUSES = ['reported', 'acknowledged', 'in_progress', 'resolved'] as const
export type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number]

const MAX_AMOUNT = 1_000_000_000_000

export function requireText(value: unknown, label: string, { min = 1, max }: { min?: number; max: number }) {
  if (typeof value !== 'string') throw new ActionError(`${label} is required`)
  const text = value.trim()
  if (text.length < min) throw new ActionError(min === 1 ? `${label} is required` : `${label} must be at least ${min} characters`)
  if (text.length > max) throw new ActionError(`${label} must be at most ${max} characters`)
  return text
}

export function requireNumber(value: unknown, label: string, min: number, max: number) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
    throw new ActionError(`${label} must be between ${min} and ${max}`)
  }
  return value
}

export function requireAmount(value: unknown, label: string, max = MAX_AMOUNT) {
  return requireNumber(value, label, 1, max)
}

export function requireCoordinates(lat: unknown, lng: unknown) {
  return { lat: requireNumber(lat, 'Latitude', -90, 90), lng: requireNumber(lng, 'Longitude', -180, 180) }
}

/** A date from `<input type="date">`; the tender stays open until the end of that day in India. */
export function requireDeadline(value: unknown, now = new Date()) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new ActionError('Deadline must be a valid date')
  const calendarDay = new Date(`${value}T00:00:00Z`)
  // Rejects dates such as 31 February, which Date would otherwise roll into March.
  if (Number.isNaN(calendarDay.getTime()) || calendarDay.toISOString().slice(0, 10) !== value) {
    throw new ActionError('Deadline must be a valid date')
  }
  const deadline = new Date(`${value}T23:59:59+05:30`)
  if (deadline < now) throw new ActionError('Deadline cannot be in the past')
  return deadline
}

export function parseTenderInput(input: Record<string, unknown>, now = new Date()) {
  const department = requireText(input.department, 'Department', { max: 80 })
  if (!DEPARTMENTS.includes(department)) throw new ActionError('Unknown department')
  const category = requireText(input.category, 'Category', { max: 40 })
  if (!CATEGORY_CONFIG.some((c) => c.key === category)) throw new ActionError('Unknown category')
  const warrantyMonths = requireNumber(input.warrantyMonths, 'Warranty (months)', 0, 120)
  if (!Number.isInteger(warrantyMonths)) throw new ActionError('Warranty must be a whole number of months')

  return {
    title: requireText(input.title, 'Title', { min: 3, max: 160 }),
    description: requireText(input.description, 'Scope of work', { max: 4000 }),
    department,
    category,
    budget: requireAmount(input.budget, 'Budget'),
    warrantyMonths,
    deadline: requireDeadline(input.deadline, now),
    ...requireCoordinates(input.lat, input.lng),
  }
}

export function parseProposalInput(input: Record<string, unknown>) {
  return {
    tenderId: requireText(input.tenderId, 'Tender', { max: 64 }),
    companyName: requireText(input.companyName, 'Company name', { min: 2, max: 120 }),
    proposalAmount: requireAmount(input.proposalAmount, 'Proposed amount'),
    proposalText: requireText(input.proposalText, 'Proposal notes', { max: 2000 }),
  }
}

export function requireComplaintStatus(value: unknown): ComplaintStatus {
  if (!COMPLAINT_STATUSES.includes(value as ComplaintStatus)) throw new ActionError('Unknown complaint status')
  return value as ComplaintStatus
}
