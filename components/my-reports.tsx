'use client'

import useSWR from 'swr'
import { ClipboardList, ImagePlus, Loader2, MapPin } from 'lucide-react'
import { getMyComplaints } from '@/app/actions/complaints'
import { StatusBadge } from '@/components/data-explorer'

export function MyReports({ onReport }: { onReport: () => void }) {
  const { data: complaints, isLoading } = useSWR('my-complaints', getMyComplaints)

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#d8c99d]">Citizen evidence desk</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">My reports</h1>
          <p className="mt-2 text-[#9ba5b2]">Track the status of every issue you have reported, from filing through resolution.</p>
        </div>
        <button onClick={onReport} className="flex items-center justify-center gap-2 rounded-lg bg-[#d8c99d] px-4 py-3 text-sm font-semibold text-[#10151c]">
          <ImagePlus size={17} /> Add a complaint
        </button>
      </div>

      {isLoading && (
        <div className="mt-8 flex items-center gap-2 text-sm text-[#8995a3]">
          <Loader2 size={16} className="animate-spin" /> Loading your reports…
        </div>
      )}

      <div className="mt-6 space-y-3">
        {complaints?.map((c) => (
          <div key={c.id} className="rounded-xl border border-white/10 bg-[#171d25] p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-xs text-[#d8c99d]">{c.id.slice(0, 8)}</p>
                <p className="mt-1 truncate font-medium">{c.title}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-[#8995a3]">{c.description}</p>
                <p className="mt-2 flex items-center gap-1 text-xs text-[#74808e]">
                  <MapPin size={11} /> {c.locality} · {c.department}
                </p>
              </div>
              <StatusBadge status={c.status} />
            </div>
            {c.resolutionNote && (
              <p className="mt-3 rounded-lg border border-emerald-400/20 bg-emerald-400/5 px-3 py-2 text-xs text-emerald-300">{c.resolutionNote}</p>
            )}
          </div>
        ))}
      </div>

      {complaints?.length === 0 && !isLoading && (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#171d25] p-8 text-center text-sm text-[#8995a3]">
          <ClipboardList className="mx-auto mb-3" size={22} />
          You haven&apos;t reported any issues yet.
          <button onClick={onReport} className="mx-auto mt-4 flex items-center gap-2 rounded-lg bg-[#d8c99d] px-4 py-2.5 text-sm font-semibold text-[#10151c]">
            <ImagePlus size={15} /> Report your first issue
          </button>
        </div>
      )}
    </div>
  )
}
