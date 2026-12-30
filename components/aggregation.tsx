'use client'

import { useMemo, useState } from 'react'
import { Sigma } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { DIMENSIONS, MEASURES, aggregate, measureRows, type Dimension, type Measure } from '@/lib/analytics'
import { COMPLAINTS, DEPARTMENTS, formatINR } from '@/lib/data'

const chartConfig: ChartConfig = { value: { label: 'Value', color: 'var(--chart-1)' } }

export function Aggregation() {
  const [dimension, setDimension] = useState<Dimension>('Department')
  const [measure, setMeasure] = useState<Measure>('Complaint count')
  const [filterDept, setFilterDept] = useState('All departments')

  const { grouped, overall } = useMemo(() => {
    const rows = COMPLAINTS.filter((c) => filterDept === 'All departments' || c.category.department === filterDept)
    return { grouped: aggregate(rows, dimension, measure), overall: measureRows(rows, measure) }
  }, [dimension, measure, filterDept])

  const isCurrency = measure.includes('₹')
  const format = (v: number) => (isCurrency ? formatINR(v) : v.toLocaleString('en-IN'))

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.22em] text-[#d8c99d]">Jan Setu analysis</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">Aggregation Studio</h1>
      <p className="mt-2 text-[#9ba5b2]">Build a group-by summary — pick a dimension and a measure to roll up the demonstration data.</p>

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
                <td className="py-2.5 font-semibold">{measure === 'Avg. resolution (d)' ? 'Overall average' : 'Total'}</td>
                <td className="py-2.5 text-right font-semibold text-[#d8c99d]">{format(overall)}</td>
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

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: readonly string[] }) {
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
