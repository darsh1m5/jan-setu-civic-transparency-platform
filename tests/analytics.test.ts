import { describe, expect, it } from 'vitest'
import { aggregate, linearRegression, measureRows } from '@/lib/analytics'
import { COMPLAINTS } from '@/lib/data'

describe('linearRegression', () => {
  it('recovers an exact line', () => {
    const result = linearRegression([0, 1, 2, 3].map((x) => ({ x, y: 2 * x + 5 })))
    expect(result).toEqual({ slope: 2, intercept: 5, r2: 1 })
  })

  it('handles too few points and constant x', () => {
    expect(linearRegression([{ x: 1, y: 1 }])).toEqual({ slope: 0, intercept: 0, r2: 0 })
    expect(linearRegression([{ x: 1, y: 1 }, { x: 1, y: 3 }])).toEqual({ slope: 0, intercept: 2, r2: 0 })
  })
})

describe('aggregation', () => {
  it('keeps totals consistent across groupings', () => {
    const counted = aggregate(COMPLAINTS, 'City', 'Complaint count')
    expect(counted.reduce((s, g) => s + g.value, 0)).toBe(COMPLAINTS.length)
  })

  it('averages over records, not over group averages', () => {
    const [a, b, c] = COMPLAINTS
    const rows = [
      { ...a, city: 'A', resolutionDays: 10 },
      { ...b, city: 'A', resolutionDays: 10 },
      { ...c, city: 'B', resolutionDays: 40 },
    ]
    expect(measureRows(rows, 'Avg. resolution (d)')).toBe(20)
  })
})
