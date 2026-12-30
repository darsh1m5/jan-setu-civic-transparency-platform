'use client'

import { AlertTriangle, BarChart3, ImagePlus } from 'lucide-react'
import { AVG_RESOLUTION, COMPLAINTS, FLAGGED_COUNT, RESOLVED_COUNT, TENDERS, TOTAL_SANCTIONED, TOTAL_SPENT, formatINR, type Role } from '@/lib/data'

export function Overview({ role, name, onReport, onOpenTender }: { role: Role; name: string; onReport: () => void; onOpenTender: (id: string) => void }) {
  const resolvedPct = Math.round((RESOLVED_COUNT / COMPLAINTS.length) * 100)
  const utilisation = Math.round((TOTAL_SPENT / TOTAL_SANCTIONED) * 100)
  const title = role === 'citizen' ? 'Citizen desk' : role === 'department' ? 'Department workspace' : role === 'contractor' ? 'Contractor portal' : 'Accountability console'

  const lowUtilisationTenders = TENDERS.filter((t) => t.status !== 'Active' && Math.round((t.spent / t.sanctioned) * 100) < 70).slice(0, 3)

  return (
    <div>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#d8c99d]">{role === 'citizen' ? `Welcome, ${name || 'citizen'}` : 'Demonstration data — Dehradun'}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">{title}</h1>
          <p className="mt-2 text-[#9ba5b2]">Illustrative citywide dataset for Dehradun — track evidence, accountability, and the money behind every repair.</p>
        </div>
        {role === 'citizen' && (
          <button onClick={onReport} className="flex items-center justify-center gap-2 rounded-lg bg-[#d8c99d] px-4 py-3 text-sm font-semibold text-[#10151c]">
            <ImagePlus size={17} /> Add a complaint
          </button>
        )}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Total complaints', COMPLAINTS.length.toLocaleString('en-IN'), `Across ${TENDERS.length} linked tenders`],
          ['Resolved', `${resolvedPct}%`, `${RESOLVED_COUNT} tickets`],
          ['Avg. resolution', `${AVG_RESOLUTION}d`, 'Across all categories'],
          ['Sanctioned', formatINR(TOTAL_SANCTIONED), `${utilisation}% budget used`],
          ['Budget used', formatINR(TOTAL_SPENT), `${utilisation}% of sanctioned`],
          ['Repeat-defect flags', String(FLAGGED_COUNT), 'Contractor warranty risk'],
        ].map(([label, value, sub]) => (
          <div className="rounded-xl border border-white/10 bg-[#171d25] p-5" key={String(label)}>
            <p className="text-sm text-[#9ba5b2]">{label}</p>
            <p className="mt-3 text-3xl font-semibold">{value}</p>
            <p className="mt-2 text-xs text-[#74808e]">{sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-white/10 bg-[#171d25] p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold">Active accountability signals</p>
            <p className="mt-1 text-sm text-[#8995a3]">Tenders where utilisation is low and an audit is recommended</p>
          </div>
          <BarChart3 className="text-[#d8c99d]" size={20} />
        </div>
        <div className="mt-6 space-y-4">
          {lowUtilisationTenders.length === 0 && <p className="text-sm text-[#8995a3]">No tenders in the demonstration data currently meet this condition.</p>}
          {lowUtilisationTenders.map((t) => {
            const pct = Math.round((t.spent / t.sanctioned) * 100)
            return (
              <button key={t.id} onClick={() => onOpenTender(t.id)} className="block w-full rounded-lg border border-white/5 bg-[#10151c] p-4 text-left hover:border-amber-400/30">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{t.title}</span>
                  <span className="flex items-center gap-1 text-amber-300">
                    <AlertTriangle size={13} /> {pct}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-[#29313b]">
                  <div className="h-full rounded-full bg-amber-400/70" style={{ width: `${pct}%` }} />
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
