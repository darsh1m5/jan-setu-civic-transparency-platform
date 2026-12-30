'use client'

import { useMemo, useState } from 'react'
import { Sigma } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { COMPLAINTS, DEPARTMENTS, formatINR } from '@/lib/data'

type Dimension = 'Department' | 'Defect category' | 'Status' | 'City' | 'Priority'
type Measure = 'Complaint count' | 'Sum sanctioned (₹)' | 'Sum spent (₹)' | 'Budget variance (₹)' | 'Avg. resolution (d)'

const DIMENSIONS: Dimension[] = ['Department', 'Defect category', 'Status', 'City', 'Priority']
const MEASURES: Measure[] = ['Complaint count', 'Sum sanctioned (₹)', 'Sum spent (₹)', 'Budget variance (₹)', 'Avg. resolution (d)']

function dimensionKey(row: (typeof COMPLAINTS)[number], dimension: Dimension) {
  if (dimension === 'Department') return row.category.department
  if (dimension === 'Defect category') return row.category.label
  if (dimension === 'Status') return row.status
  if (dimension === 'City') return row.city
  return row.priority
}

const chartConfig: ChartConfig = { value: { label: 'Value', color: 'var(--chart-1)' } }

export function Aggregation() {
  const [dimension, setDimension] = useState<Dimension>('Department')
  const [measure, setMeasure] = useState<Measure>('Complaint count')
  const [filterDept, setFilterDept] = useState('All departments')

  const grouped = useMemo(() => {
    const rows = COMPLAINTS.filter((c) => filterDept === 'All departments' || c.category.department === filterDept)
    const groups = new Map<string, typeof rows>()
    rows.forEach((row) => {
      const key = dimensionKey(row, dimension)
      groups.set(key, [...(groups.get(key) ?? []), row])
    })
    const results = Array.from(groups.entries()).map(([key, items]) => {
      let value = 0
      if (measure === 'Complaint count') value = items.length
      else if (measure === 'Sum sanctioned (₹)') value = items.reduce((s, i) => s + i.sanctioned, 0)
      else if (measure === 'Sum spent (₹)') value = items.reduce((s, i) => s + i.spent, 0)
      else if (measure === 'Budget variance (₹)') value = items.reduce((s, i) => s + (i.sanctioned - i.spent), 0)
      else value = Math.round(items.reduce((s, i) => s + i.resolutionDays, 0) / items.length)
      return { key, value, count: items.length }
    })
    return results.sort((a, b) => b.value - a.value)
  }, [dimension, measure, filterDept])

  const total = grouped.reduce((s, g) => s + g.value, 0)
  const isCurrency = measure.includes('₹')
  const format = (v: number) => (isCurrency ? formatINR(v) : v.toLocaleString('en-IN'))

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.22em] text-[#d8c99d]">CivicWise analysis</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">Aggregation Studio</h1>
      <p className="mt-2 text-[#9ba5b2]">Build a group-by summary — pick a dimension and a measure to roll up the data.</p>

      <div className="mt-6 grid gap-3 rounded-xl border border-white/10 bg-[#171d25] p-5 sm:grid-cols-3">
        <Field label="Group by">
          <Select value={dimension} onChange={(v) => setDimension(v as Dimension)} options={DIMENSIONS} />
        </Field>
        <Field label="Measure">
          <Select value={measure} onChange={(v) => setMeasure(v as Measure)} options={MEASURES} />
        </Field>
        <Field label="Filter department">
          <Select value={filterDept} onChange={setFilterDept} options={['All departments', ...DEPARTMENTS]} />
        </Field>
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-[#171d25] p-5">
        <p className="font-semibold">
          {measure} by {dimension.toLowerCase()}
        </p>
        <p className="mt-1 text-sm text-[#8995a3]">Sorted high to low.</p>
        <ChartContainer config={chartConfig} className="mt-6 aspect-auto h-72 w-full">
          <BarChart data={grouped} layout="vertical" margin={{ left: 8, right: 24 }}>
            <CartesianGrid horizontal={false} stroke="rgba(255,255,255,0.08)" />
            <XAxis type="number" tickFormatter={format} stroke="#8995a3" fontSize={11} />
            <YAxis type="category" dataKey="key" width={130} stroke="#8995a3" fontSize={11} />
            <ChartTooltip content={<ChartTooltipContent formatter={(v) => format(Number(v))} />} />
            <Bar dataKey="value" fill="var(--color-value)" radius={4} />
          </BarChart>
        </ChartContainer>
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-[#171d25] p-5">
        <div className="flex items-center gap-2">
          <Sigma size={16} className="text-[#d8c99d]" />
          <p className="font-semibold">Result table</p>
        </div>
        <p className="mt-1 text-sm text-[#8995a3]">{grouped.length} groups</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <tbody>
              {grouped.map((g) => (
                <tr key={g.key} className="border-b border-white/5">
                  <td className="py-2.5 text-[#aab3bf]">{g.key}</td>
                  <td className="py-2.5 text-right font-medium">{format(g.value)}</td>
                </tr>
              ))}
              <tr className="border-t border-white/20">
                <td className="py-2.5 font-semibold">Total</td>
                <td className="py-2.5 text-right font-semibold text-[#d8c99d]">{format(measure === 'Avg. resolution (d)' ? Math.round(total / grouped.length) : total)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs">
      <span className="uppercase tracking-wide text-[#8995a3]">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  )
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]">
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  )
}
