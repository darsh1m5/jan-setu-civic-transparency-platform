'use client'

import { useMemo, useState } from 'react'
import { AlertTriangle, ArrowUpDown, Download, Table2 } from 'lucide-react'
import { COMPLAINTS, DEPARTMENTS, STATUSES, formatINR, type ComplaintRecord } from '@/lib/data'

type SortKey = 'id' | 'resolutionDays' | 'sanctioned' | 'spent'

export function DataExplorer() {
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')
  const [flaggedOnly, setFlaggedOnly] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>('id')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const categories = useMemo(() => Array.from(new Set(COMPLAINTS.map((c) => c.category.label))), [])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    let rows = COMPLAINTS.filter((c) => {
      if (department !== 'All' && c.category.department !== department) return false
      if (category !== 'All' && c.category.label !== category) return false
      if (status !== 'All' && c.status !== status) return false
      if (flaggedOnly && !c.flagged) return false
      if (term && !(c.id.toLowerCase().includes(term) || c.location.toLowerCase().includes(term) || c.tenderId.toLowerCase().includes(term))) return false
      return true
    })
    rows = rows.sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1
      if (sortKey === 'id') return a.id.localeCompare(b.id) * dir
      return (a[sortKey] - b[sortKey]) * dir
    })
    return rows
  }, [search, department, category, status, flaggedOnly, sortKey, sortDir])

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const exportCsv = () => {
    const header = ['Complaint ID', 'Category', 'Department', 'Location', 'Status', 'Res. (d)', 'Sanctioned', 'Spent', 'Tender']
    const rows = filtered.map((c) => [c.id, c.category.label, c.category.department, `${c.location}, ${c.city}`, c.status, c.resolutionDays, c.sanctioned, c.spent, c.tenderId])
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'jansetu-complaints.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#d8c99d]">Jan Setu data layer</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">Data Explorer</h1>
          <p className="mt-2 text-[#9ba5b2]">Filter, sort, search, and export the demonstration complaint records.</p>
        </div>
        <button onClick={exportCsv} className="flex items-center gap-2 rounded-lg bg-[#d8c99d] px-4 py-2.5 text-sm font-semibold text-[#10151c]">
          <Download size={16} /> Export CSV ({filtered.length})
        </button>
      </div>

      <div className="mt-6 grid gap-3 rounded-xl border border-white/10 bg-[#171d25] p-5 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Search">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ID, location, tender…" className="w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none placeholder:text-[#5c6773] focus:border-[#d8c99d]" />
        </Field>
        <Field label="Department">
          <Select value={department} onChange={setDepartment} options={['All', ...DEPARTMENTS]} />
        </Field>
        <Field label="Category">
          <Select value={category} onChange={setCategory} options={['All', ...categories]} />
        </Field>
        <Field label="Status">
          <Select value={status} onChange={setStatus} options={['All', ...STATUSES]} />
        </Field>
        <div className="flex items-end">
          <button onClick={() => setFlaggedOnly((v) => !v)} className={`flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm ${flaggedOnly ? 'border-amber-400/50 bg-amber-400/10 text-amber-300' : 'border-white/10 text-[#9ba5b2] hover:text-white'}`}>
            <AlertTriangle size={15} /> Flagged
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-white/10 bg-[#171d25]">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-[#8995a3]">
              <Th label="Complaint ID" onClick={() => toggleSort('id')} />
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Status</th>
              <Th label="Res. (d)" onClick={() => toggleSort('resolutionDays')} />
              <Th label="Sanctioned" onClick={() => toggleSort('sanctioned')} />
              <Th label="Spent" onClick={() => toggleSort('spent')} />
              <th className="px-4 py-3">Tender</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 60).map((c) => (
              <ComplaintRow key={c.id} record={c} />
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center gap-2 p-12 text-center text-[#8995a3]">
            <Table2 size={22} />
            <p className="text-sm">No complaints match these filters.</p>
          </div>
        )}
        {filtered.length > 60 && <p className="border-t border-white/10 p-3 text-center text-xs text-[#74808e]">Showing first 60 of {filtered.length} matching records. Export CSV for the full set.</p>}
      </div>
    </div>
  )
}

function ComplaintRow({ record }: { record: ComplaintRecord }) {
  return (
    <tr className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
      <td className="px-4 py-3 font-mono text-xs text-[#d8c99d]">{record.id}</td>
      <td className="px-4 py-3">{record.category.label}</td>
      <td className="px-4 py-3 text-[#aab3bf]">{record.category.department}</td>
      <td className="px-4 py-3 text-[#aab3bf]">
        {record.location}, {record.city}
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={record.status} />
      </td>
      <td className="px-4 py-3 text-[#aab3bf]">{record.resolutionDays}</td>
      <td className="px-4 py-3 text-[#aab3bf]">{formatINR(record.sanctioned)}</td>
      <td className="px-4 py-3 text-[#aab3bf]">{formatINR(record.spent)}</td>
      <td className="px-4 py-3 font-mono text-xs text-[#8995a3]">{record.tenderId}</td>
    </tr>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    // Mock analytics dataset labels (Data Explorer, Tender Ledger)
    Filed: 'bg-slate-400/15 text-slate-300',
    Verified: 'bg-sky-400/15 text-sky-300',
    Assigned: 'bg-indigo-400/15 text-indigo-300',
    'In Progress': 'bg-amber-400/15 text-amber-300',
    Resolved: 'bg-emerald-400/15 text-emerald-300',
    'Citizen-Confirmed': 'bg-emerald-400/20 text-emerald-300',
    // Real complaint statuses stored in the database (Manage, My Reports)
    reported: 'bg-slate-400/15 text-slate-300',
    acknowledged: 'bg-sky-400/15 text-sky-300',
    in_progress: 'bg-amber-400/15 text-amber-300',
    resolved: 'bg-emerald-400/15 text-emerald-300',
  }
  const label = status.includes('_') ? status.replace('_', ' ') : status
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[status] ?? 'bg-white/10 text-white'}`}>{label}</span>
}

function Th({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <th className="px-4 py-3">
      <button onClick={onClick} className="flex items-center gap-1 hover:text-white">
        {label} <ArrowUpDown size={12} />
      </button>
    </th>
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
