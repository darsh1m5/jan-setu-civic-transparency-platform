'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { CheckCircle2, ChevronDown, Gavel, Loader2, PlusCircle } from 'lucide-react'
import { createTender, awardTender, getTendersCreatedByMe } from '@/app/actions/tenders'
import { getApplicationsForTender } from '@/app/actions/applications'
import { DEPARTMENTS, CATEGORY_CONFIG, LOCALITY_COORDS, formatINR, type CategoryKey } from '@/lib/data'

export function Admin() {
  const { data: tenders, isLoading, mutate } = useSWR('admin-tenders', getTendersCreatedByMe)
  const [showForm, setShowForm] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#d8c99d]">Admin console</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">Create & award tenders</h1>
          <p className="mt-2 text-[#9ba5b2]">Publish tenders for Dehradun localities and award them to a contractor proposal.</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className="flex items-center gap-2 rounded-lg bg-[#d8c99d] px-4 py-2.5 text-sm font-semibold text-[#10151c]">
          <PlusCircle size={16} /> New tender
        </button>
      </div>

      {showForm && (
        <TenderForm
          onCreated={() => {
            setShowForm(false)
            mutate()
          }}
        />
      )}

      {isLoading && (
        <div className="mt-8 flex items-center gap-2 text-sm text-[#8995a3]">
          <Loader2 size={16} className="animate-spin" /> Loading your tenders…
        </div>
      )}

      <div className="mt-6 space-y-3">
        {tenders?.map((t) => (
          <div key={t.id} className="rounded-xl border border-white/10 bg-[#171d25] p-4">
            <button onClick={() => setExpanded(expanded === t.id ? null : t.id)} className="flex w-full items-center justify-between gap-3 text-left">
              <div className="min-w-0">
                <p className="truncate font-medium">{t.title}</p>
                <p className="mt-0.5 text-xs text-[#8995a3]">
                  {t.department} · {t.locality} · {formatINR(Number(t.budget))} ·{' '}
                  <span className={`capitalize ${t.status === 'open' ? 'text-emerald-300' : 'text-amber-300'}`}>{t.status}</span>
                </p>
              </div>
              <ChevronDown size={16} className={`shrink-0 text-[#8995a3] transition ${expanded === t.id ? 'rotate-180' : ''}`} />
            </button>
            {expanded === t.id && <TenderApplications tenderId={t.id} onAwarded={mutate} />}
          </div>
        ))}
      </div>

      {tenders?.length === 0 && !isLoading && (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#171d25] p-8 text-center text-sm text-[#8995a3]">
          <Gavel className="mx-auto mb-3" size={22} />
          You haven&apos;t published any tenders yet.
        </div>
      )}
    </div>
  )
}

function TenderApplications({ tenderId, onAwarded }: { tenderId: string; onAwarded: () => void }) {
  const { data: applications, isLoading, mutate } = useSWR(['tender-applications', tenderId], () => getApplicationsForTender(tenderId))
  const [awarding, setAwarding] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const award = async (applicationId: string) => {
    setAwarding(applicationId)
    setError(null)
    try {
      const response = await awardTender(tenderId, applicationId)
      if (!response.ok) setError(response.error)
      mutate()
      onAwarded()
    } finally {
      setAwarding(null)
    }
  }

  return (
    <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
      {isLoading && <p className="text-xs text-[#8995a3]">Loading applications…</p>}
      {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
      {applications?.map((a) => (
        <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#10151c] p-3 text-sm">
          <div>
            <p className="font-medium">{a.companyName}</p>
            <p className="mt-0.5 text-xs text-[#8995a3]">Proposal: {formatINR(Number(a.proposalAmount))}</p>
            <p className="mt-1 max-w-md text-xs text-[#74808e]">{a.proposalText}</p>
          </div>
          {a.status === 'pending' ? (
            <button onClick={() => award(a.id)} disabled={awarding === a.id} className="flex items-center gap-1.5 rounded-lg bg-[#d8c99d] px-3 py-1.5 text-xs font-semibold text-[#10151c] disabled:opacity-60">
              {awarding === a.id ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
              Award
            </button>
          ) : (
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${a.status === 'accepted' ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/10 text-[#8995a3]'}`}>{a.status}</span>
          )}
        </div>
      ))}
      {applications?.length === 0 && !isLoading && <p className="text-xs text-[#74808e]">No applications yet.</p>}
    </div>
  )
}

function TenderForm({ onCreated }: { onCreated: () => void }) {
  const localityNames = Object.keys(LOCALITY_COORDS)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [department, setDepartment] = useState(DEPARTMENTS[0])
  const [category, setCategory] = useState<CategoryKey>(CATEGORY_CONFIG[0].key)
  const [budget, setBudget] = useState(500000)
  const [warrantyMonths, setWarrantyMonths] = useState(12)
  const [deadline, setDeadline] = useState('')
  const [locality, setLocality] = useState(localityNames[0])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const coords = LOCALITY_COORDS[locality]
      const response = await createTender({ title, description, department, category, budget, warrantyMonths, deadline, lat: coords.lat, lng: coords.lng })
      if (!response.ok) setError(response.error)
      else onCreated()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the tender.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-3 rounded-xl border border-white/10 bg-[#171d25] p-5 sm:grid-cols-2">
      <label className="col-span-2 block text-xs">
        <span className="uppercase tracking-wide text-[#8995a3]">Title</span>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]" placeholder="Streetlight rehabilitation — Rajpur Road" />
      </label>
      <label className="col-span-2 block text-xs">
        <span className="uppercase tracking-wide text-[#8995a3]">Scope of work</span>
        <textarea required value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1.5 min-h-20 w-full resize-none rounded-lg border border-white/10 bg-[#10151c] p-3 text-sm outline-none focus:border-[#d8c99d]" />
      </label>
      <label className="block text-xs">
        <span className="uppercase tracking-wide text-[#8995a3]">Department</span>
        <select value={department} onChange={(e) => setDepartment(e.target.value)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]">
          {DEPARTMENTS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </label>
      <label className="block text-xs">
        <span className="uppercase tracking-wide text-[#8995a3]">Category</span>
        <select value={category} onChange={(e) => setCategory(e.target.value as CategoryKey)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]">
          {CATEGORY_CONFIG.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-xs">
        <span className="uppercase tracking-wide text-[#8995a3]">Budget (₹)</span>
        <input required type="number" min={1} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]" />
      </label>
      <label className="block text-xs">
        <span className="uppercase tracking-wide text-[#8995a3]">Warranty (months)</span>
        <input required type="number" min={0} value={warrantyMonths} onChange={(e) => setWarrantyMonths(Number(e.target.value))} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]" />
      </label>
      <label className="block text-xs">
        <span className="uppercase tracking-wide text-[#8995a3]">Deadline</span>
        <input required type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]" />
      </label>
      <label className="block text-xs">
        <span className="uppercase tracking-wide text-[#8995a3]">Locality</span>
        <select value={locality} onChange={(e) => setLocality(e.target.value)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]">
          {localityNames.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </label>
      {error && <p className="col-span-2 rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-sm text-red-300">{error}</p>}
      <button disabled={submitting} type="submit" className="col-span-2 mt-1 flex items-center justify-center gap-2 rounded-lg bg-[#d8c99d] px-4 py-3 text-sm font-semibold text-[#10151c] disabled:opacity-60">
        {submitting ? <Loader2 size={16} className="animate-spin" /> : <PlusCircle size={16} />}
        Publish tender
      </button>
    </form>
  )
}
