'use client'

import { useMemo, useState } from 'react'
import { CartesianGrid, Line, Scatter, ScatterChart, XAxis, YAxis, ZAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { COMPLAINTS, formatINR } from '@/lib/data'

type FieldKey = 'sanctioned' | 'spent' | 'resolutionDays' | 'flagged'

const FIELDS: { key: FieldKey; label: string }[] = [
  { key: 'sanctioned', label: 'Sanctioned budget (₹)' },
  { key: 'spent', label: 'Amount spent (₹)' },
  { key: 'resolutionDays', label: 'Resolution time (days)' },
  { key: 'flagged', label: 'Repeat-defect flag (0/1)' },
]

function getValue(row: (typeof COMPLAINTS)[number], key: FieldKey) {
  if (key === 'flagged') return row.flagged ? 1 : 0
  return row[key]
}

function linearRegression(points: { x: number; y: number }[]) {
  const n = points.length
  if (n < 2) return { slope: 0, intercept: 0, r2: 0 }
  const sumX = points.reduce((s, p) => s + p.x, 0)
  const sumY = points.reduce((s, p) => s + p.y, 0)
  const meanX = sumX / n
  const meanY = sumY / n
  const ssXY = points.reduce((s, p) => s + (p.x - meanX) * (p.y - meanY), 0)
  const ssXX = points.reduce((s, p) => s + (p.x - meanX) ** 2, 0)
  const ssYY = points.reduce((s, p) => s + (p.y - meanY) ** 2, 0)
  const slope = ssXX === 0 ? 0 : ssXY / ssXX
  const intercept = meanY - slope * meanX
  const r2 = ssXX === 0 || ssYY === 0 ? 0 : (ssXY * ssXY) / (ssXX * ssYY)
  return { slope, intercept, r2 }
}

const chartConfig: ChartConfig = { points: { label: 'Complaints', color: 'var(--chart-1)' }, flagged: { label: 'Flagged', color: 'var(--chart-4)' } }

export function Regression() {
  const [xKey, setXKey] = useState<FieldKey>('sanctioned')
  const [yKey, setYKey] = useState<FieldKey>('spent')
  const [category, setCategory] = useState('All categories')
  const categories = useMemo(() => Array.from(new Set(COMPLAINTS.map((c) => c.category.label))), [])

  const rows = useMemo(() => COMPLAINTS.filter((c) => category === 'All categories' || c.category.label === category), [category])
  const points = useMemo(() => rows.map((r) => ({ x: getValue(r, xKey), y: getValue(r, yKey), flagged: r.flagged })), [rows, xKey, yKey])
  const { slope, intercept, r2 } = useMemo(() => linearRegression(points), [points])

  const xLabel = FIELDS.find((f) => f.key === xKey)!.label
  const yLabel = FIELDS.find((f) => f.key === yKey)!.label
  const isCurrencyX = xKey === 'sanctioned' || xKey === 'spent'
  const isCurrencyY = yKey === 'sanctioned' || yKey === 'spent'

  const minX = Math.min(...points.map((p) => p.x), 0)
  const maxX = Math.max(...points.map((p) => p.x), 1)
  const trendLine = [
    { x: minX, y: slope * minX + intercept },
    { x: maxX, y: slope * maxX + intercept },
  ]

  const fitLabel = r2 >= 0.7 ? 'Strong' : r2 >= 0.4 ? 'Moderate' : r2 >= 0.15 ? 'Weak' : 'Negligible'
  const direction = slope >= 0 ? 'increases' : 'decreases'

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.22em] text-[#d8c99d]">CivicWise analysis</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">Regression Lab</h1>
      <p className="mt-2 text-[#9ba5b2]">Fit a least-squares linear model between any two numeric fields to surface spending &amp; performance relationships.</p>

      <div className="mt-6 grid gap-3 rounded-xl border border-white/10 bg-[#171d25] p-5 sm:grid-cols-3">
        <Field label="X axis (independent)">
          <Select value={xKey} onChange={(v) => setXKey(v as FieldKey)} options={FIELDS} />
        </Field>
        <Field label="Y axis (dependent)">
          <Select value={yKey} onChange={(v) => setYKey(v as FieldKey)} options={FIELDS} />
        </Field>
        <Field label="Filter category">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]">
            <option>All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-[#171d25] p-5">
        <p className="font-semibold">
          {yLabel} vs. {xLabel}
        </p>
        <p className="mt-1 text-sm text-[#8995a3]">Dashed line is the fitted trend. Amber points are flagged repeat-defects.</p>
        <ChartContainer config={chartConfig} className="mt-6 aspect-auto h-80 w-full">
          <ScatterChart margin={{ left: 8, right: 16, top: 8, bottom: 8 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" />
            <XAxis type="number" dataKey="x" name={xLabel} tickFormatter={(v) => (isCurrencyX ? formatINR(v) : String(v))} stroke="#8995a3" fontSize={11} />
            <YAxis type="number" dataKey="y" name={yLabel} tickFormatter={(v) => (isCurrencyY ? formatINR(v) : String(v))} stroke="#8995a3" fontSize={11} />
            <ZAxis range={[40, 40]} />
            <ChartTooltip cursor={{ strokeDasharray: '3 3' }} content={<ChartTooltipContent hideLabel formatter={(v, name) => [typeof v === 'number' && (name === xLabel ? isCurrencyX : isCurrencyY) ? formatINR(v) : String(v), name]} />} />
            <Scatter data={points.filter((p) => !p.flagged)} fill="var(--color-points)" />
            <Scatter data={points.filter((p) => p.flagged)} fill="var(--color-flagged)" />
            <Line data={trendLine} dataKey="y" stroke="#d8c99d" strokeWidth={2} strokeDasharray="6 6" dot={false} activeDot={false} legendType="none" isAnimationActive={false} />
          </ScatterChart>
        </ChartContainer>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <Stat label="R² (goodness of fit)" value={r2.toFixed(3)} sub={fitLabel} />
        <Stat label="Slope" value={slope.toFixed(3)} />
        <Stat label="Intercept" value={intercept.toLocaleString('en-IN', { maximumFractionDigits: 0 })} />
        <Stat label="Sample size (n)" value={String(points.length)} />
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-[#171d25] p-5">
        <p className="font-semibold">Interpretation</p>
        <p className="mt-2 leading-6 text-[#aab3bf]">
          As {xLabel} rises, {yLabel} tends to {direction}. The model explains {(r2 * 100).toFixed(1)}% of the variance — a {fitLabel.toLowerCase()} relationship across {points.length} complaints.
        </p>
      </div>
    </div>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#171d25] p-5">
      <p className="text-xs uppercase tracking-wide text-[#8995a3]">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      {sub && <p className="mt-1 text-xs text-[#d8c99d]">{sub}</p>}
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

function Select({ value, onChange, options }: { value: FieldKey; onChange: (v: string) => void; options: { key: FieldKey; label: string }[] }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]">
      {options.map((opt) => (
        <option key={opt.key} value={opt.key}>
          {opt.label}
        </option>
      ))}
    </select>
  )
}
