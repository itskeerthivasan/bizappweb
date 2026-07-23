import { useState, useMemo } from 'react'
import {
  ArrowLeft, Plus, Search, Building2, Users, TrendingUp, AlertCircle, Check,
  ChevronRight, Edit2, Trash2, Bell, X, Shield, CheckSquare, Square,
  Activity, Zap,
} from 'lucide-react'
import { usePlatformStore } from '@/store/platformStore'
import { ALL_MODULES, getDefaultModules, PLAN_PRICES, type TenantRecord } from '@/data/adminData'
import { cn } from '@/lib/utils'

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700',
  suspended: 'bg-red-100 text-red-700',
  inactive: 'bg-slate-100 text-slate-600',
  payment_due: 'bg-amber-100 text-amber-700',
  access_denied: 'bg-rose-100 text-rose-700',
}
const STATUS_DOT: Record<string, string> = {
  active: 'bg-emerald-500', suspended: 'bg-red-500', inactive: 'bg-slate-400',
  payment_due: 'bg-amber-500', access_denied: 'bg-rose-500',
}
const PLAN_BADGE: Record<string, string> = {
  starter: 'bg-slate-100 text-slate-600',
  growth: 'bg-indigo-100 text-indigo-700',
  enterprise: 'bg-violet-100 text-violet-700',
}
const BIZ_COLORS = [
  'bg-indigo-500', 'bg-violet-500', 'bg-pink-500', 'bg-orange-500', 'bg-amber-500',
  'bg-emerald-500', 'bg-teal-500', 'bg-sky-500', 'bg-rose-500', 'bg-fuchsia-500',
  'bg-lime-600', 'bg-slate-500',
]
const MODULE_GROUPS = [
  { label: 'Core', keys: ['customers','donors','leads','appointments','events','campaigns','billing','inventory','employees','tasks','analytics','team'] },
  { label: 'NGO', keys: ['members'] },
  { label: 'Dev Company', keys: ['proposals','projects','support','amc'] },
]
const ISSUE_STATUSES = ['suspended', 'payment_due', 'inactive', 'access_denied']
const inp = 'w-full h-9 px-3 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'
type Plan = 'starter' | 'growth' | 'enterprise'
type NotifType = 'info' | 'success' | 'warning' | 'danger'
const EMPTY_FORM = { name: '', industry: '', plan: 'starter' as Plan, ownerEmail: '', password: '', expiryDate: '', modules: [] as string[] }
const EMPTY_NOTIF = { title: '', message: '', type: 'info' as NotifType }

// ─── ModuleCheckboxes ─────────────────────────────────────────────────────────

function ModuleCheckboxes({ modules, onChange }: { modules: string[]; onChange: (v: string[]) => void }) {
  function toggle(key: string) {
    onChange(modules.includes(key) ? modules.filter(k => k !== key) : [...modules, key])
  }
  return (
    <div className="space-y-3 text-sm">
      {MODULE_GROUPS.map(g => {
        const mods = ALL_MODULES.filter(m => g.keys.includes(m.key))
        return (
          <div key={g.label}>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{g.label}</p>
            {mods.map(m => {
              const on = modules.includes(m.key)
              return (
                <button key={m.key} type="button" onClick={() => toggle(m.key)}
                  className="flex items-center gap-2 w-full py-1 px-2 rounded hover:bg-slate-50">
                  {on
                    ? <CheckSquare size={14} className="text-indigo-600 shrink-0" />
                    : <Square size={14} className="text-slate-400 shrink-0" />}
                  <span className="text-slate-700">{m.label}</span>
                </button>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

// ─── SuperAdminPage ───────────────────────────────────────────────────────────

export function SuperAdminPage() {
  const { tenants, createTenant, updateTenant, sendNotification } = usePlatformStore()
  const [view, setView] = useState<'dashboard' | 'clients'>('dashboard')
  const [filterIndustry, setFilterIndustry] = useState<string | null>(null)
  const [selectedTenant, setSelectedTenant] = useState<TenantRecord | null>(null)
  const [rightMode, setRightMode] = useState<'detail' | 'add'>('detail')
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [notifForm, setNotifForm] = useState(EMPTY_NOTIF)
  const [showNotifModal, setShowNotifModal] = useState(false)
  const [editModules, setEditModules] = useState<string[] | null>(null)

  const industries = useMemo(() => [...new Set(tenants.map(t => t.industry))].sort(), [tenants])
  const indColor = useMemo(
    () => Object.fromEntries(industries.map((ind, i) => [ind, BIZ_COLORS[i % BIZ_COLORS.length]])),
    [industries],
  )
  const filteredTenants = useMemo(() => tenants
    .filter(t => !filterIndustry || t.industry === filterIndustry)
    .filter(t => !filterStatus || (filterStatus === 'issues'
      ? ISSUE_STATUSES.includes(t.status) : t.status === filterStatus))
    .filter(t => !search || t.name.toLowerCase().includes(search.toLowerCase())
      || t.ownerEmail.toLowerCase().includes(search.toLowerCase()))
  , [tenants, filterIndustry, filterStatus, search])

  const revenue = useMemo(
    () => tenants.filter(t => t.status === 'active').reduce((s, t) => s + (PLAN_PRICES[t.plan] ?? 0), 0),
    [tenants],
  )
  const liveTenant = selectedTenant ? (tenants.find(t => t.id === selectedTenant.id) ?? null) : null

  function goClients(industry: string | null = null) {
    setView('clients'); setFilterIndustry(industry)
  }
  function handleCreate() {
    createTenant({
      name: form.name, industry: form.industry, plan: form.plan,
      ownerEmail: form.ownerEmail, password: form.password,
      expiryDate: form.expiryDate, allowedModules: form.modules,
      status: 'active', members: 1, revenue: 0,
      createdAt: new Date().toISOString().slice(0, 10),
      renewsAt: form.expiryDate,
    })
    const next = usePlatformStore.getState().tenants.at(-1) ?? null
    setForm(EMPTY_FORM); setRightMode('detail'); setSelectedTenant(next)
  }
  function handleSendNotif() {
    if (!selectedTenant) return
    sendNotification(selectedTenant.id, {
      title: notifForm.title, message: notifForm.message,
      type: notifForm.type, createdAt: new Date().toISOString().slice(0, 10),
    })
    setNotifForm(EMPTY_NOTIF); setShowNotifModal(false)
  }

  // ── Dashboard ──────────────────────────────────────────────────────────────
  if (view === 'dashboard') {
    const activeCount = tenants.filter(t => t.status === 'active').length
    const issueCount = tenants.filter(t => ISSUE_STATUSES.includes(t.status)).length
    const kpis = [
      { label: 'Total Clients', value: tenants.length, Icon: Building2, bg: 'bg-indigo-100', fg: 'text-indigo-600' },
      { label: 'Active', value: activeCount, Icon: Activity, bg: 'bg-emerald-100', fg: 'text-emerald-600' },
      { label: 'Issues', value: issueCount, Icon: AlertCircle, bg: 'bg-rose-100', fg: 'text-rose-600' },
      { label: 'Platform Revenue', value: `₹${revenue.toLocaleString('en-IN')}`, Icon: TrendingUp, bg: 'bg-violet-100', fg: 'text-violet-600' },
    ]
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b">
          <div className="flex items-center gap-2">
            <Zap size={20} className="text-indigo-600" />
            <div>
              <h1 className="text-xl font-bold text-slate-900">Platform Overview</h1>
              <p className="text-xs text-slate-500 mt-0.5">Manage all businesses on BizFlow</p>
            </div>
          </div>
          <button onClick={() => goClients()}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
            Manage Clients
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {kpis.map(({ label, value, Icon, bg, fg }) => (
              <div key={label} className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className={cn('p-1.5 rounded-lg', bg)}>
                    <Icon size={16} className={fg} />
                  </div>
                  <span className="text-xs text-slate-500 font-medium">{label}</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">{value}</p>
              </div>
            ))}
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-700 mb-3">Business Types</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {industries.map(industry => {
                const list = tenants.filter(t => t.industry === industry)
                const activeList = list.filter(t => t.status === 'active')
                return (
                  <button key={industry} onClick={() => goClients(industry)}
                    className="bg-white border border-slate-200 rounded-xl p-4 text-left hover:border-indigo-300 hover:shadow-sm transition-all">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 text-sm">{industry}</span>
                      <ChevronRight size={14} className="text-slate-400" />
                    </div>
                    <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-500">
                      <span>{list.length} client{list.length !== 1 ? 's' : ''}</span>
                      <span className="text-emerald-600">{activeList.length} active</span>
                    </div>
                    <div className="flex items-center gap-1 mt-2 flex-wrap">
                      {list.map(t => (
                        <span key={t.id} className={cn('w-2 h-2 rounded-full', STATUS_DOT[t.status] ?? 'bg-slate-300')} title={t.name} />
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── 3-Panel Clients View ───────────────────────────────────────────────────
  return (
    <div className="flex h-[calc(100vh-56px)] bg-slate-50">

      {/* Left Panel */}
      <div className="w-56 shrink-0 bg-white border-r flex flex-col">
        <div className="p-3 border-b">
          <button onClick={() => setView('dashboard')}
            className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 px-2 py-1.5 rounded hover:bg-slate-100 w-full">
            <ArrowLeft size={14} /> Back
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          <button onClick={() => setFilterIndustry(null)}
            className={cn('flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm font-medium',
              filterIndustry === null ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50')}>
            All Clients
            <span className="text-xs bg-slate-200 text-slate-600 rounded-full px-1.5 py-0.5">{tenants.length}</span>
          </button>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide px-3 pt-2 pb-1">Industries</p>
          {industries.map(ind => {
            const count = tenants.filter(t => t.industry === ind).length
            return (
              <button key={ind} onClick={() => setFilterIndustry(ind)}
                className={cn('flex items-center justify-between w-full px-3 py-1.5 rounded-lg text-sm',
                  filterIndustry === ind ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50')}>
                <span className="truncate text-left">{ind}</span>
                <span className="text-xs bg-slate-100 text-slate-500 rounded-full px-1.5 py-0.5 ml-1 shrink-0">{count}</span>
              </button>
            )
          })}
        </div>
        <div className="p-3 border-t">
          <button onClick={() => { setRightMode('add'); setSelectedTenant(null); setForm(EMPTY_FORM) }}
            className="flex items-center justify-center gap-1.5 w-full py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
            <Plus size={14} /> Add Client
          </button>
        </div>
      </div>

      {/* Center Panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white border-b px-4 py-3 space-y-2 shrink-0">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clients…"
              className="w-full h-9 pl-8 pr-3 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white" />
          </div>
          <div className="flex gap-1">
            {[{ v: '', l: 'All' }, { v: 'active', l: 'Active' }, { v: 'issues', l: 'Issues' }].map(({ v, l }) => (
              <button key={v} onClick={() => setFilterStatus(v)}
                className={cn('px-3 py-1 rounded-md text-xs font-medium',
                  filterStatus === v ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}>
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {filteredTenants.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-slate-400">
              <Building2 size={32} className="mb-2 opacity-40" />
              <p className="text-sm">No clients found</p>
            </div>
          ) : filteredTenants.map(t => {
            const color = indColor[t.industry] ?? 'bg-slate-500'
            const isSelected = selectedTenant?.id === t.id
            return (
              <button key={t.id}
                onClick={() => { setSelectedTenant(t); setRightMode('detail'); setEditModules(null); setShowNotifModal(false) }}
                className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all border',
                  isSelected ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-transparent hover:border-slate-200')}>
                <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0', color)}>
                  {t.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{t.name}</p>
                  <p className="text-xs text-slate-500 truncate">{t.industry}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className={cn('text-xs px-1.5 py-0.5 rounded-full font-medium', PLAN_BADGE[t.plan])}>{t.plan}</span>
                  <span className={cn('w-2 h-2 rounded-full', STATUS_DOT[t.status])} />
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-80 shrink-0 border-l bg-white flex flex-col overflow-y-auto">

        {/* Add mode */}
        {rightMode === 'add' && (
          <div className="p-4 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Create Client</h2>
            <input placeholder="Business Name *" value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inp} />
            <input placeholder="Industry" value={form.industry}
              onChange={e => { const ind = e.target.value; setForm(f => ({ ...f, industry: ind, modules: getDefaultModules(ind) })) }}
              className={inp} />
            <select value={form.plan} onChange={e => setForm(f => ({ ...f, plan: e.target.value as Plan }))} className={inp}>
              <option value="starter">Starter — ₹{PLAN_PRICES.starter}/mo</option>
              <option value="growth">Growth — ₹{PLAN_PRICES.growth}/mo</option>
              <option value="enterprise">Enterprise — ₹{PLAN_PRICES.enterprise}/mo</option>
            </select>
            <input placeholder="Owner Email" type="email" value={form.ownerEmail}
              onChange={e => setForm(f => ({ ...f, ownerEmail: e.target.value }))} className={inp} />
            <input placeholder="Password" value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))} className={inp} />
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Expiry Date</label>
              <input type="date" value={form.expiryDate}
                onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))} className={inp} />
            </div>
            <div className="border rounded-lg p-3">
              <p className="text-xs font-semibold text-slate-700 mb-2">Modules</p>
              <ModuleCheckboxes modules={form.modules} onChange={v => setForm(f => ({ ...f, modules: v }))} />
            </div>
            <button onClick={handleCreate} disabled={!form.name}
              className="w-full py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-40">
              Create Client
            </button>
          </div>
        )}

        {/* Detail mode — no selection */}
        {rightMode === 'detail' && !liveTenant && (
          <div className="flex flex-col items-center justify-center flex-1 text-slate-400 p-8 text-center">
            <Shield size={40} className="mb-3 opacity-20" />
            <p className="text-sm">Select a client to view details</p>
          </div>
        )}

        {/* Detail mode — tenant selected */}
        {rightMode === 'detail' && liveTenant && (
          <div className="p-4 space-y-4">
            {/* Header */}
            <div className="flex items-start gap-3">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-bold shrink-0',
                indColor[liveTenant.industry] ?? 'bg-slate-500')}>
                {liveTenant.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-sm font-bold text-slate-900 leading-tight">{liveTenant.name}</h2>
                <span className={cn('inline-block text-xs px-2 py-0.5 rounded-full mt-0.5 font-medium capitalize',
                  STATUS_COLORS[liveTenant.status])}>
                  {liveTenant.status.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Info rows */}
            <div className="space-y-1.5 text-xs">
              {([
                ['Industry', liveTenant.industry],
                ['Plan', `${liveTenant.plan} — ₹${(PLAN_PRICES[liveTenant.plan] ?? 0).toLocaleString('en-IN')}/mo`],
                ['Owner', liveTenant.ownerEmail],
                ['Expiry', liveTenant.expiryDate],
              ] as [string, string][]).map(([label, value]) => (
                <div key={label} className="flex gap-2">
                  <span className="text-slate-400 w-16 shrink-0">{label}</span>
                  <span className="text-slate-700 font-medium break-all">{value}</span>
                </div>
              ))}
              <div className="flex gap-2 items-center">
                <span className="text-slate-400 w-16 shrink-0">Members</span>
                <span className="flex items-center gap-1 text-slate-700 font-medium">
                  <Users size={11} className="text-slate-400" />{liveTenant.members}
                </span>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Modules */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Modules</p>
                {editModules === null
                  ? <button onClick={() => setEditModules([...liveTenant.allowedModules])}
                      className="text-slate-400 hover:text-indigo-600 p-0.5"><Edit2 size={13} /></button>
                  : <div className="flex gap-2 text-xs">
                      <button onClick={() => { updateTenant(liveTenant.id, { allowedModules: editModules }); setEditModules(null) }}
                        className="text-indigo-600 font-medium hover:underline">Save</button>
                      <button onClick={() => setEditModules(null)} className="text-slate-400 hover:text-slate-600">Cancel</button>
                    </div>
                }
              </div>
              {editModules === null ? (
                <div className="flex flex-wrap gap-1">
                  {liveTenant.allowedModules.filter(k => k !== 'dashboard').map(key => {
                    const mod = ALL_MODULES.find(m => m.key === key)
                    return (
                      <span key={key} className="inline-flex items-center gap-0.5 text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                        <Check size={10} />{mod?.label ?? key}
                      </span>
                    )
                  })}
                  {liveTenant.allowedModules.filter(k => k !== 'dashboard').length === 0 &&
                    <span className="text-xs text-slate-400">No modules enabled</span>}
                </div>
              ) : (
                <ModuleCheckboxes modules={editModules} onChange={setEditModules} />
              )}
            </div>

            <hr className="border-slate-100" />

            {/* Actions */}
            <div>
              <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">Actions</p>
              <div className="space-y-2">
                {liveTenant.status === 'active' ? (
                  <>
                    <button onClick={() => updateTenant(liveTenant.id, { status: 'suspended' })}
                      className="w-full text-xs py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-medium">
                      Suspend
                    </button>
                    <button onClick={() => updateTenant(liveTenant.id, { status: 'payment_due' })}
                      className="w-full text-xs py-1.5 rounded-lg border border-amber-200 text-amber-700 hover:bg-amber-50 font-medium">
                      Mark Payment Due
                    </button>
                  </>
                ) : (
                  <button onClick={() => updateTenant(liveTenant.id, { status: 'active' })}
                    className="w-full text-xs py-1.5 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50 font-medium">
                    Activate
                  </button>
                )}

                <button onClick={() => setShowNotifModal(v => !v)}
                  className="w-full flex items-center justify-center gap-1.5 text-xs py-1.5 rounded-lg border border-indigo-200 text-indigo-600 hover:bg-indigo-50 font-medium">
                  <Bell size={12} /> Send Notification
                </button>

                {showNotifModal && (
                  <div className="border border-indigo-200 rounded-lg p-3 bg-indigo-50/30 space-y-2">
                    <input placeholder="Title" value={notifForm.title}
                      onChange={e => setNotifForm(f => ({ ...f, title: e.target.value }))}
                      className="w-full h-8 px-3 rounded-md border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white" />
                    <textarea placeholder="Message" value={notifForm.message} rows={2}
                      onChange={e => setNotifForm(f => ({ ...f, message: e.target.value }))}
                      className="w-full px-3 py-1.5 rounded-md border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white resize-none" />
                    <select value={notifForm.type}
                      onChange={e => setNotifForm(f => ({ ...f, type: e.target.value as NotifType }))}
                      className="w-full h-8 px-3 rounded-md border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                      <option value="info">Info</option>
                      <option value="success">Success</option>
                      <option value="warning">Warning</option>
                      <option value="danger">Danger</option>
                    </select>
                    <div className="flex gap-2">
                      <button onClick={handleSendNotif} disabled={!notifForm.title}
                        className="flex-1 text-xs py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40">
                        Send
                      </button>
                      <button onClick={() => setShowNotifModal(false)}
                        className="text-xs py-1.5 px-3 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => {
                    if (window.confirm(`Delete "${liveTenant.name}"? This cannot be undone.`)) {
                      updateTenant(liveTenant.id, { status: 'access_denied' })
                      setSelectedTenant(null)
                    }
                  }}
                  className="w-full flex items-center justify-center gap-1.5 text-xs py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 font-medium">
                  <Trash2 size={12} /> Delete Client
                </button>
              </div>
            </div>

            {/* Notifications */}
            {liveTenant.notifications.length > 0 && (
              <>
                <hr className="border-slate-100" />
                <div>
                  <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
                    Notifications ({liveTenant.notifications.length})
                  </p>
                  <div className="space-y-2">
                    {liveTenant.notifications.map(n => (
                      <div key={n.id} className={cn('text-xs p-2.5 rounded-lg border', {
                        'bg-sky-50 border-sky-200': n.type === 'info',
                        'bg-emerald-50 border-emerald-200': n.type === 'success',
                        'bg-amber-50 border-amber-200': n.type === 'warning',
                        'bg-red-50 border-red-200': n.type === 'danger',
                      })}>
                        <p className="font-semibold text-slate-800">{n.title}</p>
                        <p className="text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                        <p className="text-slate-400 mt-1">{n.createdAt}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

          </div>
        )}
      </div>
    </div>
  )
}
