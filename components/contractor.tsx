'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { CheckCircle2, Gavel, Loader2, MapPin, ShieldCheck } from 'lucide-react'
import { getOpenTenders } from '@/app/actions/tenders'
import { applyToTender, getMyApplications } from '@/app/actions/applications'
import { formatINR } from '@/lib/data'

export function Contractor() {
  const { data: tenders, isLoading: loadingTenders, mutate: mutateTenders } = useSWR('open-tenders', getOpenTenders)
  const { data: applications, mutate: mutateApplications } = useSWR('my-applications', getMyApplications)
  const [applyingTo, setApplyingTo] = useState<string | null>(null)

  const appliedTenderIds = new Set(applications?.map((a) => a.tenderId))

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.22em] text-[#d8c99d]">Contractor portal</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">Open tenders in Dehradun</h1>
      <p className="mt-2 text-[#9ba5b2]">Review scope and budget, then submit a proposal for review by the department admin.</p>

      {loadingTenders && (
        <div className="mt-8 flex items-center gap-2 text-sm text-[#8995a3]">
          <Loader2 size={16} className="animate-spin" /> Loading open tenders…
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {tenders?.map((t) => (
          <div key={t.id} className="rounded-xl border border-white/10 bg-[#171d25] p-5">
            <p className="font-semibold leading-tight">{t.title}</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-[#8995a3]">
              <MapPin size={12} /> {t.locality} · {t.department}
            </p>
            <p className="mt-3 text-sm leading-6 text-[#aab3bf]">{t.description}</p>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-[#8995a3]">Budget</span>
              <span className="font-semibold text-[#d8c99d]">{formatINR(Number(t.budget))}</span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-[#74808e]">
              <ShieldCheck size={12} /> {t.warrantyMonths}-month warranty · Deadline {new Date(t.deadline).toLocaleDateString('en-IN')}
            </p>

            {appliedTenderIds.has(t.id) ? (
              <p className="mt-4 flex items-center gap-1.5 rounded-lg bg-emerald-400/10 px-3 py-2 text-xs text-emerald-300">
                <CheckCircle2 size={13} /> Proposal submitted
              </p>
            ) : applyingTo === t.id ? (
              <ApplyForm
                tenderId={t.id}
                onDone={() => {
                  setApplyingTo(null)
                  mutateApplications()
                  mutateTenders()
                }}
                onCancel={() => setApplyingTo(null)}
              />
            ) : (
              <button onClick={() => setApplyingTo(t.id)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#d8c99d] px-4 py-2.5 text-sm font-semibold text-[#10151c]">
                <Gavel size={15} /> Apply for this tender
              </button>
            )}
          </div>
        ))}
      </div>

      {tenders?.length === 0 && !loadingTenders && (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#171d25] p-8 text-center text-sm text-[#8995a3]">
          <Gavel className="mx-auto mb-3" size={22} />
          No open tenders right now. Check back soon.
        </div>
      )}
    </div>
  )
}

function ApplyForm({ tenderId, onDone, onCancel }: { tenderId: string; onDone: () => void; onCancel: () => void }) {
  const [companyName, setCompanyName] = useState('')
  const [proposalAmount, setProposalAmount] = useState(0)
  const [proposalText, setProposalText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const response = await applyToTender({ tenderId, companyName, proposalAmount, proposalText })
      if (!response.ok) setError(response.error)
      else onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit your proposal.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 border-t border-white/10 pt-4">
      <input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company name" className="w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]" />
      <input required type="number" min={1} value={proposalAmount || ''} onChange={(e) => setProposalAmount(Number(e.target.value))} placeholder="Proposed amount (₹)" className="w-full rounded-lg border border-white/10 bg-[#10151c] px-3 py-2 text-sm outline-none focus:border-[#d8c99d]" />
      <textarea required value={proposalText} onChange={(e) => setProposalText(e.target.value)} placeholder="Brief proposal notes" className="min-h-16 w-full resize-none rounded-lg border border-white/10 bg-[#10151c] p-3 text-sm outline-none focus:border-[#d8c99d]" />
      {error && <p className="rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs text-red-300">{error}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onCancel} className="flex-1 rounded-lg border border-white/10 py-2 text-sm hover:border-white/25">
          Cancel
        </button>
        <button disabled={submitting} type="submit" className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#d8c99d] py-2 text-sm font-semibold text-[#10151c] disabled:opacity-60">
          {submitting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
          Submit
        </button>
      </div>
    </form>
  )
}
