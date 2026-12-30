import { describe, expect, it } from 'vitest'
import { parseProposalInput, parseTenderInput, requireComplaintStatus, requireCoordinates, requireDeadline } from '@/lib/validation'

const NOW = new Date('2026-06-15T12:00:00+05:30')
const tender = {
  title: 'Road repair',
  description: 'Resurface the damaged stretch',
  department: 'PWD',
  category: 'pothole',
  budget: 500000,
  warrantyMonths: 12,
  deadline: '2026-07-01',
  lat: 30.32,
  lng: 78.04,
}

describe('tender input', () => {
  it('accepts a valid tender and drops unknown fields', () => {
    const parsed = parseTenderInput({ ...tender, status: 'awarded', awardedTo: 'me' }, NOW)
    expect(parsed).toMatchObject({ budget: 500000, department: 'PWD' })
    expect(parsed).not.toHaveProperty('status')
    expect(parsed).not.toHaveProperty('awardedTo')
  })

  it.each([
    { budget: -1 },
    { budget: Number.NaN },
    { budget: '500000' },
    { warrantyMonths: 1.5 },
    { department: 'Unknown' },
    { category: 'bribe' },
    { title: '   ' },
    { lat: 120 },
  ])('rejects %o', (override) => {
    expect(() => parseTenderInput({ ...tender, ...override }, NOW)).toThrow()
  })
})

describe('deadline', () => {
  it('lasts until the end of the day in India', () => {
    expect(requireDeadline('2026-06-15', NOW).toISOString()).toBe('2026-06-15T18:29:59.000Z')
  })

  it.each(['2026-06-14', '2027-02-31', 'tomorrow', ''])('rejects "%s"', (value) => {
    expect(() => requireDeadline(value, NOW)).toThrow()
  })
})

describe('other inputs', () => {
  it('rejects non-positive or oversized proposals', () => {
    const base = { tenderId: 't', companyName: 'Acme', proposalAmount: 100, proposalText: 'Plan' }
    expect(parseProposalInput(base).proposalAmount).toBe(100)
    expect(() => parseProposalInput({ ...base, proposalAmount: 0 })).toThrow()
    expect(() => parseProposalInput({ ...base, proposalText: 'x'.repeat(2001) })).toThrow()
  })

  it('rejects unknown statuses and bad coordinates', () => {
    expect(() => requireComplaintStatus('deleted')).toThrow()
    expect(() => requireCoordinates(Infinity, 0)).toThrow()
  })
})
