'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { ClipboardCheck, Loader2, MapPin } from 'lucide-react'
import { getDepartmentComplaints, updateComplaintStatus } from '@/app/actions/complaints'
import { StatusBadge } from '@/components/data-explorer'
import { COMPLAINT_STATUSES } from '@/lib/validation'

export function Manage({ department }: { department: string | null }) {
  const { data: complaints, isLoading, mutate } = useSWR('department-complaints', getDepartmentComplaints)

  const [error, setError] = useState<string | null>(null)

  const setStatus = async (id: string, status: string) => {
    setError(null)
    const response = await updateComplaintStatus(id, status)
    if (!response.ok) setError(response.error)
    mutate()
  }

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.22em] text-[#d8c99d]">Department workspace</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">Manage complaints</h1>
      <p className="mt-2 text-[#9ba5b2]">{department ? `Reports routed to ${department}. Update status as work progresses.` : 'No department assigned to your account yet.'}</p>

      {isLoading && (
        <div className="mt-8 flex items-center gap-2 text-sm text-[#8995a3]">
          <Loader2 size={16} className="animate-spin" /> Loading complaints…
        </div>
      )}

      {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}

      <div className="mt-6 space-y-3">
        {complaints?.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#171d25] p-4">
            <div className="min-w-0">
              <p className="font-mono text-xs text-[#d8c99d]">{c.id.slice(0, 8)}</p>
              <p className="mt-1 truncate font-medium">{c.title}</p>
              <p className="mt-0.5 line-clamp-1 text-xs text-[#8995a3]">{c.description}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-[#74808e]">
                <MapPin size={11} /> {c.locality}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={c.status} />
              <select value={c.status} onChange={(e) => setStatus(c.id, e.target.value)} className="rounded-lg border border-white/10 bg-[#10151c] px-2.5 py-1.5 text-xs capitalize outline-none focus:border-[#d8c99d]">
                {COMPLAINT_STATUSES.map((s) => (
                  <option key={s} value={s} className="capitalize">
                    {s.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>

      {complaints?.length === 0 && !isLoading && (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#171d25] p-8 text-center text-sm text-[#8995a3]">
          <ClipboardCheck className="mx-auto mb-3" size={22} />
          No complaints have been routed to this department yet.
        </div>
      )}
    </div>
  )
}
