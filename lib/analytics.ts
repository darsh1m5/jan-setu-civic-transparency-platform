import type { ComplaintRecord } from './data'

export const DIMENSIONS = ['Department', 'Defect category', 'Status', 'City', 'Priority'] as const
export type Dimension = (typeof DIMENSIONS)[number]

export const MEASURES = ['Complaint count', 'Sum sanctioned (₹)', 'Sum spent (₹)', 'Budget variance (₹)', 'Avg. resolution (d)'] as const
export type Measure = (typeof MEASURES)[number]

function dimensionKey(row: ComplaintRecord, dimension: Dimension) {
  if (dimension === 'Department') return row.category.department
  if (dimension === 'Defect category') return row.category.label
  if (dimension === 'Status') return row.status
  if (dimension === 'City') return row.city
  return row.priority
}

export function measureRows(rows: ComplaintRecord[], measure: Measure) {
  const sum = (pick: (r: ComplaintRecord) => number) => rows.reduce((total, r) => total + pick(r), 0)
  switch (measure) {
    case 'Complaint count':
      return rows.length
    case 'Sum sanctioned (₹)':
      return sum((r) => r.sanctioned)
    case 'Sum spent (₹)':
      return sum((r) => r.spent)
    case 'Budget variance (₹)':
      return sum((r) => r.sanctioned - r.spent)
    case 'Avg. resolution (d)':
      return rows.length === 0 ? 0 : Math.round(sum((r) => r.resolutionDays) / rows.length)
  }
}

/** Groups rows by a dimension and applies the measure to each group, largest first. */
export function aggregate(rows: ComplaintRecord[], dimension: Dimension, measure: Measure) {
  const groups = new Map<string, ComplaintRecord[]>()
  for (const row of rows) {
    const key = dimensionKey(row, dimension)
    const group = groups.get(key)
    if (group) group.push(row)
    else groups.set(key, [row])
  }
  return Array.from(groups, ([key, items]) => ({ key, value: measureRows(items, measure), count: items.length })).sort((a, b) => b.value - a.value)
}

/** Ordinary least squares for one predictor: y = slope * x + intercept. */
export function linearRegression(points: { x: number; y: number }[]) {
  const n = points.length
  if (n < 2) return { slope: 0, intercept: 0, r2: 0 }
  const meanX = points.reduce((s, p) => s + p.x, 0) / n
  const meanY = points.reduce((s, p) => s + p.y, 0) / n
  // Sums of cross-products and squared deviations from the means.
  const ssXY = points.reduce((s, p) => s + (p.x - meanX) * (p.y - meanY), 0)
  const ssXX = points.reduce((s, p) => s + (p.x - meanX) ** 2, 0)
  const ssYY = points.reduce((s, p) => s + (p.y - meanY) ** 2, 0)
  const slope = ssXX === 0 ? 0 : ssXY / ssXX
  const intercept = meanY - slope * meanX
  const r2 = ssXX === 0 || ssYY === 0 ? 0 : (ssXY * ssXY) / (ssXX * ssYY)
  return { slope, intercept, r2 }
}
