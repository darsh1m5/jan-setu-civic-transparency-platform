'use client'

import { useState } from 'react'
import { FileText, Landmark, Loader2, ShieldCheck, Zap } from 'lucide-react'
import { signIn, signUp } from '@/lib/auth-client'
import { DEPARTMENTS, type Role } from '@/lib/data'

const ROLE_OPTIONS: { value: Role; label: string; hint: string }[] = [
  { value: 'citizen', label: 'Citizen', hint: 'Report civic issues with photo evidence and a location tag' },
  { value: 'department', label: 'Department staff', hint: 'Manage and resolve complaints for your department' },
  { value: 'contractor', label: 'Contractor', hint: 'Browse open tenders and submit proposals' },
  { value: 'admin', label: 'Admin', hint: 'Create tenders and award contracts' },
]

export function Login({ roles }: { roles: readonly Role[] }) {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const [role, setRole] = useState<Role>('citizen')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [department, setDepartment] = useState(DEPARTMENTS[0])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (mode === 'sign-up') {
        const { error: signUpError } = await signUp.email({
          email,
          password,
          name,
          role,
          department: role === 'department' ? department : undefined,
        } as Parameters<typeof signUp.email>[0])
        if (signUpError) throw new Error(signUpError.message ?? 'Could not create your account')
      } else {
        const { error: signInError } = await signIn.email({ email, password })
        if (signInError) throw new Error(signInError.message ?? 'Invalid email or password')
      }
      // A full load so the server component re-reads the new session cookie.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = '/'
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#d8c99d] text-[#10151c] md:grid md:grid-cols-2">
      <section className="hidden gap-10 p-12 md:flex md:flex-col md:justify-between lg:p-20">
        <div>
          <p className="mb-16 text-xs font-semibold uppercase tracking-[0.3em]">JAN SETU / DEHRADUN</p>
          <h1 className="max-w-xl text-6xl font-semibold leading-[1.04] tracking-[-0.05em] lg:text-7xl">
            Every complaint,
            <br />
            traced to the
            <br />
            <em className="font-serif font-normal">rupee</em> that was
            <br />
            meant to fix it.
          </h1>
          <p className="mt-10 max-w-lg text-lg leading-8 text-[#46505a]">
            A shared civic record for Dehradun connecting citizen evidence to the department, tender, contractor, and public-spending record responsible for the fix.
          </p>
        </div>
        <div className="grid gap-5 text-sm">
          <Feature icon={<Zap size={18} />} title="Geotagged reporting" text="Reports are categorised by transparent rules, tagged with the nearest locality, and routed with a confidence score." />
          <Feature icon={<FileText size={18} />} title="Tender and spending views" text="Explore budgets, awards, and warranty periods using a clearly labelled demonstration dataset." />
          <Feature icon={<ShieldCheck size={18} />} title="Four roles" text="Citizens, department staff, contractors, and admins each get their own workspace." />
        </div>
      </section>

      <section className="flex min-h-screen items-center bg-[#10151c] p-6 text-[#f4f0e6] md:p-12 lg:p-20">
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-10 flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#d8c99d] text-[#10151c]">
              <Landmark size={19} />
            </span>
            <div>
              <p className="font-semibold leading-tight">Jan Setu</p>
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#9ba5b2]">Civic transparency, Dehradun</p>
            </div>
          </div>

          <div className="flex gap-1 rounded-lg border border-white/10 p-1 text-sm">
            {(['sign-in', 'sign-up'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex-1 rounded-md py-2 font-medium transition ${mode === m ? 'bg-[#d8c99d] text-[#10151c]' : 'text-[#9ba5b2] hover:text-white'}`}
              >
                {m === 'sign-in' ? 'Sign in' : 'Create account'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === 'sign-up' && (
              <>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9ba5b2]">Continue as</p>
                <div className="grid gap-2">
                  {ROLE_OPTIONS.filter((option) => roles.includes(option.value)).map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setRole(option.value)}
                      aria-pressed={role === option.value}
                      className={`flex w-full items-start justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${role === option.value ? 'border-[#d8c99d] bg-[#d8c99d]/10' : 'border-white/10 hover:border-white/25'}`}
                    >
                      <span>
                        <span className="block font-medium">{option.label}</span>
                        <span className="mt-0.5 block text-xs text-[#8995a3]">{option.hint}</span>
                      </span>
                      <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border ${role === option.value ? 'border-[#d8c99d]' : 'border-white/30'}`}>
                        {role === option.value && <span className="size-2 rounded-full bg-[#d8c99d]" />}
                      </span>
                    </button>
                  ))}
                </div>

                {!roles.includes('admin') && <p className="text-xs text-[#8995a3]">Department and admin accounts are granted by an operator.</p>}

                {role === 'department' && (
                  <label className="block text-xs">
                    <span className="uppercase tracking-wide text-[#8995a3]">Department</span>
                    <select value={department} onChange={(e) => setDepartment(e.target.value)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#171d25] px-3 py-2.5 text-sm outline-none focus:border-[#d8c99d]">
                      {DEPARTMENTS.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="block text-xs">
                  <span className="uppercase tracking-wide text-[#8995a3]">Full name</span>
                  <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#171d25] px-3 py-2.5 text-sm outline-none focus:border-[#d8c99d]" placeholder="Aarav Rawat" />
                </label>
              </>
            )}

            <label className="block text-xs">
              <span className="uppercase tracking-wide text-[#8995a3]">Email</span>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#171d25] px-3 py-2.5 text-sm outline-none focus:border-[#d8c99d]" placeholder="you@example.com" />
            </label>

            <label className="block text-xs">
              <span className="uppercase tracking-wide text-[#8995a3]">Password</span>
              <input required minLength={8} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#171d25] px-3 py-2.5 text-sm outline-none focus:border-[#d8c99d]" placeholder="At least 8 characters" />
            </label>

            {error && <p className="rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-sm text-red-300">{error}</p>}

            <button disabled={loading} type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#d8c99d] px-4 py-3.5 text-sm font-semibold text-[#10151c] transition hover:bg-[#e6d9b0] disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? <Loader2 size={17} className="animate-spin" /> : <ShieldCheck size={17} />}
              {mode === 'sign-in' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="mt-4 text-center text-xs leading-5 text-[#74808e]">Jan Setu uses email and password authentication.</p>
        </div>
      </section>
    </main>
  )
}

function Feature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex gap-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#cbbd91]">{icon}</span>
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-1 max-w-sm leading-6 text-[#59636d]">{text}</p>
      </div>
    </div>
  )
}
