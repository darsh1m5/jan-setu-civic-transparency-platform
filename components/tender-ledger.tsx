'use client'

import { useMemo, useState } from 'react'
import { AlertTriangle, ShieldCheck } from 'lucide-react'
import { COMPLAINTS, DEPARTMENTS, TENDERS, formatINR, type TenderRecord } from '@/lib/data'
import { StatusBadge } from '@/components/data-explorer'

export function TenderLedger({ onOpen }: { onOpen: (tender: TenderRecord) => void }) {
  const [department, setDepartment] = useState('All departments')

  const filtered = useMemo(() => TENDERS.filter((t) => department === 'All departments' || t.department === department), [department])
  const sanctioned = filtered.reduce((s, t) => s + t.sanctioned, 0)
  const spent = filtered.reduce((s, t) => s + t.spent, 0)
  const utilisation = sanctioned > 0 ? Math.round((spent / sanctioned) * 100) : 0

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#d8c99d]">CivicWise tender register</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">Public Tender Ledger</h1>
          <p className="mt-2 text-[#9ba5b2]">Sanctioned vs. actually spent per tender — the transparency layer, open for anyone to audit.</p>
        </div>
        <label className="block text-xs">
          <span className="uppercase tracking-wide text-[#8995a3]">Filter department</span>
          <select value={department} onChange={(e) => setDepartment(e.target.value)} className="mt-1.5 w-56 rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]">
            <option>All departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <Stat label="Tenders" value={String(filtered.length)} />
        <Stat label="Total sanctioned" value={formatINR(sanctioned)} />
        <Stat label="Total spent" value={formatINR(spent)} />
        <Stat label="Utilisation" value={`${utilisation}%`} />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {filtered.map((tender) => (
          <TenderCard key={tender.id} tender={tender} onOpen={onOpen} />
        ))}
      </div>
    </div>
  )
}

function TenderCard({ tender, onOpen }: { tender: TenderRecord; onOpen: (t: TenderRecord) => void }) {
  const utilisation = tender.sanctioned > 0 ? Math.round((tender.spent / tender.sanctioned) * 100) : 0
  const variance = tender.sanctioned - tender.spent
  const lowUtilisation = tender.status !== 'Active' && utilisation < 70

  return (
    <button onClick={() => onOpen(tender)} className="rounded-xl border border-white/10 bg-[#171d25] p-5 text-left transition hover:border-[#d8c99d]/40">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-[#d8c99d]">{tender.id}</p>
          <p className="mt-1.5 font-semibold leading-tight">{tender.title}</p>
        </div>
        <StatusPill status={tender.status} />
      </div>
      <p className="mt-3 text-sm text-[#8995a3]">
        {tender.contractor} · {tender.department}
      </p>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-[#aab3bf]">
          Spent {formatINR(tender.spent)} of {formatINR(tender.sanctioned)}
        </span>
        <span className="font-semibold text-[#d8c99d]">{utilisation}%</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-[#29313b]">
        <div className="h-full rounded-full bg-[#d8c99d]" style={{ width: `${utilisation}%` }} />
      </div>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="text-[#74808e]">Unspent variance {formatINR(variance)}</span>
        <span className="text-[#74808e]">{tender.linkedComplaintIds.length} linked complaints</span>
      </div>
      {lowUtilisation ? (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-300">
          <AlertTriangle size={13} /> Low utilisation — audit recommended
        </p>
      ) : (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-[#74808e]">
          <ShieldCheck size={13} /> Warranty until {tender.warrantyUntil}
        </p>
      )}
    </button>
  )
}

export function TenderDetail({ tender, onBack }: { tender: TenderRecord; onBack: () => void }) {
  const utilisation = tender.sanctioned > 0 ? Math.round((tender.spent / tender.sanctioned) * 100) : 0
  const linked = COMPLAINTS.filter((c) => tender.linkedComplaintIds.includes(c.id))

  return (
    <div>
      <button onClick={onBack} className="text-sm text-[#9ba5b2] hover:text-white">
        ← Back to tender ledger
      </button>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-[#d8c99d]">{tender.id}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em]">{tender.title}</h1>
        </div>
        <StatusPill status={tender.status} />
      </div>
      <p className="mt-4 leading-7 text-[#aab3bf]">{tender.scope}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Department" value={tender.department} />
        <Stat label="Contractor" value={tender.contractor} />
        <Stat label="Sanctioned budget" value={formatINR(tender.sanctioned)} />
        <Stat label="Amount spent" value={formatINR(tender.spent)} />
        <Stat label="Utilisation" value={`${utilisation}%`} />
        <Stat label="Unspent variance" value={formatINR(tender.sanctioned - tender.spent)} />
        <Stat label="Warranty until" value={tender.warrantyUntil} />
        <Stat label="Linked complaints" value={String(linked.length)} />
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-[#171d25] p-5">
        <p className="font-semibold">Accountability timeline</p>
        <ol className="mt-4 space-y-4 border-l border-white/10 pl-4 text-sm">
          <li><span className="font-medium">Tender sanctioned</span><p className="text-[#8995a3]">{formatINR(tender.sanctioned)} approved for {tender.department}.</p></li>
          <li><span className="font-medium">Contractor engaged</span><p className="text-[#8995a3]">{tender.contractor} awarded the scope of work.</p></li>
          <li><span className="font-medium">Spend recorded</span><p className="text-[#8995a3]">{formatINR(tender.spent)} disbursed against verified progress ({utilisation}% utilised).</p></li>
          <li><span className="font-medium">Warranty window</span><p className="text-[#8995a3]">Contractor remains liable for recurring defects until {tender.warrantyUntil}.</p></li>
        </ol>
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-[#171d25] p-5">
        <p className="font-semibold">Linked complaints</p>
        <div className="mt-4 space-y-2">
          {linked.slice(0, 8).map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-lg border border-white/5 bg-[#10151c] px-4 py-2.5 text-sm">
              <span className="font-mono text-xs text-[#d8c99d]">{c.id}</span>
              <span className="text-[#aab3bf]">
                {c.location}, {c.city}
              </span>
              <StatusBadge status={c.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatusPill({ status }: { status: TenderRecord['status'] }) {
  const styles: Record<TenderRecord['status'], string> = {
    Active: 'border-sky-400/30 text-sky-300',
    Completed: 'border-emerald-400/30 text-emerald-300',
    'Under Warranty': 'border-amber-400/30 text-amber-300',
  }
  return <span className={`shrink-0 rounded-full border px-3 py-1 text-xs ${styles[status]}`}>{status}</span>
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#171d25] p-4">
      <p className="text-xs uppercase tracking-wide text-[#8995a3]">{label}</p>
      <p className="mt-1.5 font-medium">{value}</p>
    </div>
  )
}
