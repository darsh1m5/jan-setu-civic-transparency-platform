'use client'

import { useState } from 'react'
import { BarChart3, ClipboardList, FileClock, Gavel, ImagePlus, Landmark, LineChart, LogOut, Menu, ShieldCheck, Table2, TrendingUp } from 'lucide-react'
import { signOut } from '@/lib/auth-client'
import { Overview } from '@/components/overview'
import { Report } from '@/components/report'
import { MyReports } from '@/components/my-reports'
import { DataExplorer } from '@/components/data-explorer'
import { Aggregation } from '@/components/aggregation'
import { Regression } from '@/components/regression'
import { TenderLedger, TenderDetail } from '@/components/tender-ledger'
import { Manage } from '@/components/manage'
import { Admin } from '@/components/admin'
import { Contractor } from '@/components/contractor'
import { findTender, type Role } from '@/lib/data'

type View = 'overview' | 'report' | 'my-reports' | 'manage' | 'admin' | 'contractor' | 'explorer' | 'aggregation' | 'regression' | 'tenders' | 'tender-detail'

type SessionUser = { id: string; name: string; email: string; role: Role; department: string | null }

const NAV: Record<Role, { view: View; label: string; icon: typeof BarChart3 }[]> = {
  citizen: [
    { view: 'overview', label: 'Overview', icon: TrendingUp },
    { view: 'report', label: 'Report an issue', icon: ImagePlus },
    { view: 'my-reports', label: 'My reports', icon: FileClock },
    { view: 'explorer', label: 'Data Explorer', icon: Table2 },
    { view: 'aggregation', label: 'Aggregation', icon: BarChart3 },
    { view: 'regression', label: 'Regression', icon: LineChart },
    { view: 'tenders', label: 'Tender Ledger', icon: Gavel },
  ],
  department: [
    { view: 'overview', label: 'Overview', icon: TrendingUp },
    { view: 'manage', label: 'Manage complaints', icon: ClipboardList },
    { view: 'explorer', label: 'Data Explorer', icon: Table2 },
    { view: 'aggregation', label: 'Aggregation', icon: BarChart3 },
    { view: 'tenders', label: 'Tender Ledger', icon: Gavel },
  ],
  admin: [
    { view: 'overview', label: 'Overview', icon: TrendingUp },
    { view: 'admin', label: 'Admin console', icon: Gavel },
    { view: 'explorer', label: 'Data Explorer', icon: Table2 },
    { view: 'aggregation', label: 'Aggregation', icon: BarChart3 },
    { view: 'regression', label: 'Regression', icon: LineChart },
    { view: 'tenders', label: 'Tender Ledger', icon: Gavel },
  ],
  contractor: [
    { view: 'overview', label: 'Overview', icon: TrendingUp },
    { view: 'contractor', label: 'Open tenders', icon: Gavel },
    { view: 'explorer', label: 'Data Explorer', icon: Table2 },
    { view: 'tenders', label: 'Tender Ledger', icon: Gavel },
  ],
}

export function AppShell({ user }: { user: SessionUser }) {
  const [view, setView] = useState<View>('overview')
  const [tenderId, setTenderId] = useState<string | null>(null)

  const openTender = (id: string) => {
    setTenderId(id)
    setView('tender-detail')
  }

  const nav = NAV[user.role]
  const activeTender = tenderId ? findTender(tenderId) : null

  return (
    <div className="min-h-screen bg-[#10151c] text-[#f4f0e6]">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#10151c]/95 px-5 py-4 backdrop-blur md:px-8">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between">
          <button className="flex items-center gap-3 text-left" onClick={() => setView('overview')}>
            <span className="grid size-9 place-items-center rounded-lg bg-[#d8c99d] text-[#10151c]">
              <Landmark size={19} />
            </span>
            <span>
              <span className="block text-sm font-semibold tracking-tight">JAN SETU</span>
              <span className="block text-[10px] uppercase tracking-[0.24em] text-[#9ba5b2]">civic transparency · dehradun</span>
            </span>
          </button>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <span className="block text-sm font-medium">{user.name}</span>
              <span className="block text-xs capitalize text-[#9ba5b2]">{user.role}{user.department ? ` · ${user.department}` : ''}</span>
            </div>
            <button aria-label="Sign out" className="rounded-lg border border-white/10 p-2 text-[#9ba5b2] hover:text-white" onClick={() => signOut().then(() => window.location.reload())}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px] flex-col md:flex-row">
        <aside className="border-b border-white/10 p-4 md:min-h-[calc(100vh-73px)] md:w-64 md:border-b-0 md:border-r md:p-6">
          <div className="mb-6 flex items-center justify-between md:hidden">
            <span className="text-xs uppercase tracking-widest text-[#9ba5b2]">Workspace menu</span>
            <Menu size={18} />
          </div>
          <nav className="flex gap-2 overflow-x-auto md:block">
            {nav.map(({ view: v, label, icon: Icon }) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`flex min-w-max items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${view === v || (view === 'tender-detail' && v === 'tenders') ? 'bg-[#d8c99d] text-[#10151c]' : 'text-[#aab3bf] hover:bg-white/5 hover:text-white'}`}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="mt-8 hidden rounded-xl border border-[#d8c99d]/20 bg-[#d8c99d]/5 p-4 md:block">
            <ShieldCheck size={18} className="mb-3 text-[#d8c99d]" />
            <p className="text-xs leading-5 text-[#aab3bf]">Prototype: the ledger and analytics use demonstration data, not official public records.</p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-5 md:p-8">
          {view === 'overview' && <Overview role={user.role} name={user.name} onReport={() => setView('report')} onOpenTender={openTender} />}
          {view === 'report' && user.role === 'citizen' && <Report />}
          {view === 'my-reports' && user.role === 'citizen' && <MyReports onReport={() => setView('report')} />}
          {view === 'manage' && user.role === 'department' && <Manage department={user.department} />}
          {view === 'admin' && user.role === 'admin' && <Admin />}
          {view === 'contractor' && user.role === 'contractor' && <Contractor />}
          {view === 'explorer' && <DataExplorer />}
          {view === 'aggregation' && <Aggregation />}
          {view === 'regression' && <Regression />}
          {view === 'tenders' && <TenderLedger onOpen={(t) => openTender(t.id)} />}
          {view === 'tender-detail' && activeTender && <TenderDetail tender={activeTender} onBack={() => setView('tenders')} />}
        </main>
      </div>
    </div>
  )
}
