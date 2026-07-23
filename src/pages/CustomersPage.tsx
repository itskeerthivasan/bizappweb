import { useState, useMemo } from 'react'
import {
  Plus, Pencil, Trash2, Search, User, Phone, MapPin, X,
  PhoneCall, Navigation, MessageSquare, MessageCircle, MoreHorizontal,
  IndianRupee, Clock, Users,
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Modal } from '@/components/ui/Modal'
import { TagsInput } from '@/components/ui/TagsInput'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { formatDate, formatCurrency } from '@/lib/utils'
import { getIndustryLabels } from '@/lib/industryLabels'
import type { Customer, BeneficiaryFollowup, BeneficiarySpend } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'

// ─── Generic customers page (non-NGO) ────────────────────────────────────────

function blank(): Omit<Customer, 'id' | 'createdAt'> {
  return { name: '', email: '', phone: '', status: 'active', totalSpent: 0, visits: 0, lastVisit: '2026-06-18', tags: [] }
}

function GenericCustomersPage() {
  const customers = useDataStore(s => s.customers)
  const addCustomer = useDataStore(s => s.addCustomer)
  const updateCustomer = useDataStore(s => s.updateCustomer)
  const deleteCustomer = useDataStore(s => s.deleteCustomer)
  const tenant = useAuthStore(s => s.tenant)
  const user = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'customers')

  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<{ open: boolean; editing: Customer | null }>({ open: false, editing: null })
  const [form, setForm] = useState(blank())

  const labels = getIndustryLabels(tenant?.industry)
  const label = labels.customer

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  )

  function openAdd() { setForm(blank()); setModal({ open: true, editing: null }) }
  function openEdit(c: Customer) {
    setForm({ name: c.name, email: c.email, phone: c.phone, status: c.status, totalSpent: c.totalSpent, visits: c.visits, lastVisit: c.lastVisit, tags: c.tags })
    setModal({ open: true, editing: c })
  }
  function close() { setModal({ open: false, editing: null }) }
  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (modal.editing) updateCustomer(modal.editing.id, form)
    else addCustomer(form)
    close()
  }
  function del(id: string) {
    if (window.confirm(`Delete this ${label.toLowerCase()}? This cannot be undone.`)) deleteCustomer(id)
  }
  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  return (
    <div>
      <Card>
        {/* Table toolbar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}s…`}
              className="w-full h-8 pl-9 pr-3 rounded-lg bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <span className="text-xs text-slate-400 shrink-0">{filtered.length} of {customers.length}</span>
          {access.add && (
            <Button size="sm" onClick={openAdd} className="flex items-center gap-1.5 ml-auto shrink-0">
              <Plus className="w-3.5 h-3.5" /> Add {label}
            </Button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[650px]">
            <thead>
              <tr className="border-b border-slate-100">
                {[label, 'Phone', 'Status', 'Visits', 'Total Spent', 'Last Visit', ''].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-12 text-center">
                  <User className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm text-slate-400">No {label.toLowerCase()}s found</p>
                </td></tr>
              )}
              {filtered.map(c => (
                <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={c.name} size="sm" />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 truncate">{c.name}</p>
                        <p className="text-xs text-slate-500 truncate">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{c.phone}</td>
                  <td className="px-5 py-3"><StatusBadge status={c.status} /></td>
                  <td className="px-5 py-3 text-slate-700 tabular-nums">{c.visits}</td>
                  <td className="px-5 py-3 font-semibold text-slate-900 tabular-nums">{formatCurrency(c.totalSpent)}</td>
                  <td className="px-5 py-3 text-slate-500">{formatDate(c.lastVisit)}</td>
                  <td className="px-5 py-3">
                    {(access.edit || access.delete) && (
                      <div className="flex items-center gap-1">
                        {access.edit && <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"><Pencil className="w-4 h-4" /></button>}
                        {access.delete && <button onClick={() => del(c.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Modal open={modal.open} onClose={close} title={modal.editing ? `Edit ${label}` : `Add ${label}`}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Full Name *</label>
              <input required value={form.name} onChange={e => upd('name', e.target.value)} className={inp} placeholder="Jane Smith" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input type="email" value={form.email} onChange={e => upd('email', e.target.value)} className={inp} placeholder="jane@example.com" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Phone</label>
              <input value={form.phone} onChange={e => upd('phone', e.target.value)} className={inp} placeholder="+91 98765 43210" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select value={form.status} onChange={e => upd('status', e.target.value as Customer['status'])} className={inp}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Last Visit</label>
              <input type="date" value={form.lastVisit} onChange={e => upd('lastVisit', e.target.value)} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Total Visits</label>
              <input type="number" min={0} value={form.visits} onChange={e => upd('visits', Number(e.target.value))} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Total Spent (₹)</label>
              <input type="number" min={0} value={form.totalSpent} onChange={e => upd('totalSpent', Number(e.target.value))} className={inp} />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Tags</label>
              <TagsInput value={form.tags} onChange={tags => upd('tags', tags)} suggestions={[]} placeholder="Select or add tags…" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{modal.editing ? 'Save Changes' : `Add ${label}`}</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

// ─── NGO Beneficiaries page ───────────────────────────────────────────────────

const BENEFICIARY_STATUSES = ['all', 'active', 'inactive', 'closed', 'deceased', 'relocated'] as const
type BeneficiaryStatus = typeof BENEFICIARY_STATUSES[number]

const STATUS_TAB_LABELS: Record<BeneficiaryStatus, string> = {
  all: 'All', active: 'Active', inactive: 'Inactive',
  closed: 'Closed', deceased: 'Deceased', relocated: 'Relocated',
}
const STATUS_TAB_COLORS: Record<BeneficiaryStatus, string> = {
  all: 'bg-indigo-600 text-white',
  active: 'bg-emerald-600 text-white',
  inactive: 'bg-gray-500 text-white',
  closed: 'bg-slate-500 text-white',
  deceased: 'bg-gray-400 text-white',
  relocated: 'bg-purple-600 text-white',
}

const FOLLOWUP_TYPES: BeneficiaryFollowup['type'][] = ['call', 'visit', 'sms', 'whatsapp', 'other']
const FOLLOWUP_OUTCOMES: BeneficiaryFollowup['outcome'][] = ['connected', 'no-answer', 'busy', 'completed', 'not-reachable']
const SPEND_CATEGORIES: BeneficiarySpend['category'][] = ['food', 'medicine', 'education', 'clothing', 'transport', 'other']

const FOLLOWUP_TYPE_ICON: Record<BeneficiaryFollowup['type'], React.ElementType> = {
  call: PhoneCall, visit: Navigation, sms: MessageSquare, whatsapp: MessageCircle, other: MoreHorizontal,
}
const FOLLOWUP_TYPE_COLOR: Record<BeneficiaryFollowup['type'], string> = {
  call: 'bg-sky-100 text-sky-600',
  visit: 'bg-emerald-100 text-emerald-600',
  sms: 'bg-amber-100 text-amber-600',
  whatsapp: 'bg-green-100 text-green-600',
  other: 'bg-slate-100 text-slate-500',
}
const SPEND_CATEGORY_COLOR: Record<BeneficiarySpend['category'], string> = {
  food: 'bg-orange-100 text-orange-700',
  medicine: 'bg-blue-100 text-blue-700',
  education: 'bg-indigo-100 text-indigo-700',
  clothing: 'bg-pink-100 text-pink-700',
  transport: 'bg-cyan-100 text-cyan-700',
  other: 'bg-slate-100 text-slate-600',
}

function relativeTime(dateStr: string): string {
  const diff = new Date('2026-06-18').getTime() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  return formatDate(dateStr)
}

function blankBeneficiary(): Omit<Customer, 'id' | 'createdAt'> {
  return { name: '', email: '', phone: '', status: 'active', totalSpent: 0, visits: 0, lastVisit: '2026-06-18', tags: [], age: undefined, need: '', address: '', contactAttempts: 0 }
}

type BenPanelMode = 'add' | 'edit' | 'followup' | 'spend' | null

type BenActivity =
  | { kind: 'followup'; date: string; data: BeneficiaryFollowup }
  | { kind: 'spend';    date: string; data: BeneficiarySpend }

function BeneficiariesPage() {
  const customers = useDataStore(s => s.customers)
  const addCustomer = useDataStore(s => s.addCustomer)
  const updateCustomer = useDataStore(s => s.updateCustomer)
  const deleteCustomer = useDataStore(s => s.deleteCustomer)
  const followups = useDataStore(s => s.beneficiaryFollowups)
  const spends = useDataStore(s => s.beneficiarySpends)
  const addFollowup = useDataStore(s => s.addFollowup)
  const deleteFollowup = useDataStore(s => s.deleteFollowup)
  const addSpend = useDataStore(s => s.addSpend)
  const deleteSpend = useDataStore(s => s.deleteSpend)
  const user = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'customers')

  const [search, setSearch] = useState('')
  const [statusTab, setStatusTab] = useState<BeneficiaryStatus>('all')
  const [selected, setSelected] = useState<Customer | null>(null)
  const [panelMode, setPanelMode] = useState<BenPanelMode>(null)

  const [form, setForm] = useState(blankBeneficiary())
  const [followupForm, setFollowupForm] = useState<Omit<BeneficiaryFollowup, 'id'>>({
    customerId: '', type: 'call', outcome: 'connected', note: '', createdAt: '2026-06-28', createdBy: user?.name ?? 'Staff',
  })
  const [spendForm, setSpendForm] = useState<Omit<BeneficiarySpend, 'id'>>({
    customerId: '', category: 'food', amount: 0, description: '', date: '2026-06-28', addedBy: user?.name ?? 'Staff',
  })

  const tagSuggestions = useMemo(() => {
    const all = new Set<string>()
    customers.forEach(c => c.tags.forEach(t => all.add(t)))
    ;['education', 'medical', 'resident', 'new', 'scholarship', 'vocational', 'sports'].forEach(t => all.add(t))
    return Array.from(all).sort()
  }, [customers])

  const tabCounts = useMemo(() => {
    const counts: Record<BeneficiaryStatus, number> = { all: customers.length, active: 0, inactive: 0, closed: 0, deceased: 0, relocated: 0 }
    customers.forEach(c => {
      const s = c.status as BeneficiaryStatus
      if (s in counts) counts[s]++
    })
    return counts
  }, [customers])

  const latestContact = useMemo(() => {
    const m = new Map<string, string>()
    followups.forEach(f => {
      const cur = m.get(f.customerId)
      if (!cur || f.createdAt > cur) m.set(f.customerId, f.createdAt)
    })
    return m
  }, [followups])

  const sortedBeneficiaries = useMemo(() => {
    return customers
      .filter(c => {
        const ms = statusTab === 'all' || c.status === statusTab
        const mq = c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.phone.includes(search) ||
          (c.need ?? '').toLowerCase().includes(search.toLowerCase())
        return ms && mq
      })
      .sort((a, b) => {
        const da = latestContact.get(a.id) ?? a.lastVisit ?? a.createdAt
        const db = latestContact.get(b.id) ?? b.lastVisit ?? b.createdAt
        return new Date(db).getTime() - new Date(da).getTime()
      })
  }, [customers, statusTab, search, latestContact])

  const selActivities = useMemo<BenActivity[]>(() => {
    if (!selected) return []
    const fItems: BenActivity[] = followups
      .filter(f => f.customerId === selected.id)
      .map(f => ({ kind: 'followup', date: f.createdAt, data: f }))
    const sItems: BenActivity[] = spends
      .filter(s => s.customerId === selected.id)
      .map(s => ({ kind: 'spend', date: s.date, data: s }))
    return [...fItems, ...sItems].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [selected, followups, spends])

  const selFollowups = followups.filter(f => f.customerId === selected?.id)
  const selSpends    = spends.filter(s => s.customerId === selected?.id)
  const selSpendTotal  = selSpends.reduce((s, sp) => s + sp.amount, 0)
  const connectedCount = selFollowups.filter(f => f.outcome === 'connected' || f.outcome === 'completed').length

  const globalFeed = useMemo(() => {
    const cMap = new Map(customers.map(c => [c.id, c]))
    return [...followups]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 30)
      .map(f => ({ f, c: cMap.get(f.customerId) }))
      .filter(item => item.c !== undefined) as { f: BeneficiaryFollowup; c: Customer }[]
  }, [followups, customers])

  function closePanel() { setPanelMode(null) }

  function openAdd() {
    setForm(blankBeneficiary())
    setPanelMode('add')
    setSelected(null)
  }
  function openEdit(c: Customer) {
    setForm({ name: c.name, email: c.email, phone: c.phone, status: c.status, totalSpent: c.totalSpent, visits: c.visits, lastVisit: c.lastVisit, tags: c.tags, age: c.age, need: c.need ?? '', address: c.address ?? '', contactAttempts: c.contactAttempts ?? 0 })
    setPanelMode('edit')
  }
  function submitEdit(e: React.FormEvent) {
    e.preventDefault()
    if (panelMode === 'edit' && selected) {
      updateCustomer(selected.id, form)
      setSelected(s => s ? { ...s, ...form } : null)
    } else {
      addCustomer(form)
    }
    closePanel()
  }
  function del(id: string) {
    if (window.confirm('Delete this beneficiary? This cannot be undone.')) {
      deleteCustomer(id)
      if (selected?.id === id) { setSelected(null); closePanel() }
    }
  }

  function openFollowup(c: Customer) {
    setFollowupForm({ customerId: c.id, type: 'call', outcome: 'connected', note: '', createdAt: '2026-06-28', createdBy: user?.name ?? 'Staff' })
    setPanelMode('followup')
  }
  function submitFollowup(e: React.FormEvent) {
    e.preventDefault()
    addFollowup(followupForm)
    setSelected(s => s ? { ...s, contactAttempts: (s.contactAttempts ?? 0) + 1, lastVisit: followupForm.createdAt } : null)
    closePanel()
  }

  function openSpend(c: Customer) {
    setSpendForm({ customerId: c.id, category: 'food', amount: 0, description: '', date: '2026-06-28', addedBy: user?.name ?? 'Staff' })
    setPanelMode('spend')
  }
  function submitSpend(e: React.FormEvent) {
    e.preventDefault()
    addSpend(spendForm)
    setSelected(s => s ? { ...s, totalSpent: s.totalSpent + spendForm.amount } : null)
    closePanel()
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  const STATUS_DOT_BEN: Record<string, string> = {
    active: 'bg-emerald-400', inactive: 'bg-gray-400', closed: 'bg-slate-400',
    deceased: 'bg-gray-300', relocated: 'bg-purple-400',
  }

  const panelTitle: Record<NonNullable<BenPanelMode>, string> = {
    add: 'Add Beneficiary', edit: 'Edit Beneficiary',
    followup: 'Add Followup', spend: 'Record Spend',
  }

  return (
    <div className="flex -mx-5 -my-4 overflow-hidden" style={{ height: 'calc(100vh - 3.5rem)' }}>

      {/* ── Left 20%: Beneficiary list ── */}
      <div className="w-64 shrink-0 flex flex-col border-r border-slate-200 bg-white overflow-hidden">

        {/* Status chips */}
        <div className="px-3 pt-3 pb-1.5 flex flex-wrap gap-1 flex-shrink-0">
          {BENEFICIARY_STATUSES.map(s => (
            <button key={s} onClick={() => setStatusTab(s)}
              className={`h-5 px-2 rounded-full text-[9px] font-bold transition-colors ${
                statusTab === s ? STATUS_TAB_COLORS[s] : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}>
              {STATUS_TAB_LABELS[s]} {tabCounts[s]}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="px-3 pb-2 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…"
              className="w-full h-8 pl-8 pr-3 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>

        {/* Beneficiary list */}
        <div className="flex-1 overflow-y-auto">
          {sortedBeneficiaries.length === 0 && (
            <div className="px-3 py-8 text-center">
              <Users className="w-6 h-6 mx-auto mb-1 text-slate-300" />
              <p className="text-xs text-slate-400">No beneficiaries found</p>
            </div>
          )}
          {sortedBeneficiaries.map(c => (
            <div key={c.id}
              onClick={() => { setSelected(c); setPanelMode(null) }}
              className={`group/row flex items-center gap-2.5 px-3 py-2 border-b border-slate-50 cursor-pointer transition-colors ${
                selected?.id === c.id ? 'bg-indigo-50' : 'hover:bg-slate-50'
              }`}>
              {/* Avatar with status dot */}
              <div className="relative shrink-0">
                <Avatar name={c.name} size="md" />
                <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${STATUS_DOT_BEN[c.status] ?? 'bg-slate-300'}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-800 truncate leading-snug">{c.name}</p>
                {c.need && <p className="text-[10px] text-slate-400 truncate">{c.need}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Center: Activity timeline ── */}
      <div className="flex-1 bg-[#f0f2f5] flex flex-col overflow-hidden">
        {!selected ? (
          /* Global activity feed */
          <div className="flex-1 overflow-y-auto px-5 py-5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Recent Activity</p>
            {globalFeed.length === 0 ? (
              <div className="flex items-center justify-center h-40">
                <div className="text-center">
                  <Clock className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm text-slate-400">No activity recorded yet</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {globalFeed.map(({ f, c }) => {
                  const Icon = FOLLOWUP_TYPE_ICON[f.type]
                  return (
                    <div key={f.id}
                      onClick={() => setSelected(c)}
                      className="bg-white rounded-xl px-4 py-3.5 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${FOLLOWUP_TYPE_COLOR[f.type]}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-800 truncate">{c.name}</p>
                            <span className="text-xs text-slate-400 shrink-0">{relativeTime(f.createdAt)}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <StatusBadge status={f.outcome} />
                            <span className="text-xs text-slate-400 capitalize">{f.type}</span>
                          </div>
                          {f.note && <p className="text-xs text-slate-600 mt-1 leading-snug line-clamp-2">{f.note}</p>}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : (
          /* Selected beneficiary timeline */
          <div className="flex-1 overflow-y-auto px-5 py-5">
            {/* Mini profile strip */}
            <div className="bg-white rounded-2xl px-4 py-3 shadow-sm mb-4 flex items-center gap-3">
              <Avatar name={selected.name} size="md" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">{selected.name}</p>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <StatusBadge status={selected.status} />
                  {selected.age && <span className="text-xs text-slate-400">Age {selected.age}</span>}
                  {selected.need && (
                    <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-medium">{selected.need}</span>
                  )}
                </div>
              </div>
              <button onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* KPI row */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { label: 'Attempts',  value: String(selected.contactAttempts ?? 0), color: 'text-indigo-600' },
                { label: 'Connected', value: String(connectedCount),                color: 'text-emerald-600'},
                { label: 'Total Spent',value: formatCurrency(selSpendTotal),        color: 'text-violet-600' },
              ].map(k => (
                <div key={k.label} className="bg-white rounded-xl px-3 py-2.5 text-center shadow-sm">
                  <p className={`text-sm font-bold ${k.color}`}>{k.value}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{k.label}</p>
                </div>
              ))}
            </div>

            {/* Activity feed */}
            {selActivities.length === 0 ? (
              <div className="flex items-center justify-center h-32">
                <div className="text-center">
                  <Clock className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm text-slate-400">No activity yet</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {selActivities.map(item => {
                  if (item.kind === 'followup') {
                    const f = item.data
                    const Icon = FOLLOWUP_TYPE_ICON[f.type]
                    return (
                      <div key={f.id} className="group/card bg-white rounded-xl px-4 py-3.5 shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${FOLLOWUP_TYPE_COLOR[f.type]}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <StatusBadge status={f.outcome} />
                                <span className="text-xs text-slate-400 capitalize">{f.type}</span>
                              </div>
                              {f.note && <p className="text-sm text-slate-700 mt-1 leading-snug">{f.note}</p>}
                              <p className="text-xs text-slate-400 mt-1">{f.createdBy}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <span className="text-xs text-slate-400">{relativeTime(f.createdAt)}</span>
                            {access.delete && (
                              <button onClick={() => deleteFollowup(f.id)}
                                className="p-1 rounded text-slate-300 hover:text-red-500 opacity-0 group-hover/card:opacity-100 transition-all">
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  }
                  const sp = item.data
                  return (
                    <div key={sp.id} className="group/card bg-white rounded-xl px-4 py-3.5 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-violet-100 text-violet-600">
                            <IndianRupee className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${SPEND_CATEGORY_COLOR[(sp as BeneficiarySpend).category]}`}>
                                {(sp as BeneficiarySpend).category}
                              </span>
                              <span className="text-sm font-bold text-slate-900 tabular-nums">{formatCurrency((sp as BeneficiarySpend).amount)}</span>
                            </div>
                            <p className="text-sm text-slate-700 mt-1">{(sp as BeneficiarySpend).description}</p>
                            <p className="text-xs text-slate-400 mt-1">{(sp as BeneficiarySpend).addedBy}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <span className="text-xs text-slate-400">{relativeTime(item.date)}</span>
                          {access.delete && (
                            <button onClick={() => deleteSpend((sp as BeneficiarySpend).id)}
                              className="p-1 rounded text-slate-300 hover:text-red-500 opacity-0 group-hover/card:opacity-100 transition-all">
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Right 20%: Always-visible panel ── */}
      <div className="w-72 shrink-0 flex flex-col border-l border-slate-200 bg-white overflow-hidden">

        {/* Panel header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 flex-shrink-0">
          {panelMode ? (
            <>
              <h3 className="text-sm font-semibold text-slate-800">{panelTitle[panelMode]}</h3>
              <button onClick={closePanel}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <h3 className="text-sm font-semibold text-slate-800">
                {selected ? selected.name.split(' ')[0] : 'Overview'}
              </h3>
              {access.add && (
                <button onClick={openAdd}
                  className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>

        {/* Overview: global stats or selected quick actions */}
        {!panelMode && !selected && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Total',    value: tabCounts.all,      color: 'text-slate-700'   },
                { label: 'Active',   value: tabCounts.active,   color: 'text-emerald-600' },
                { label: 'Inactive', value: tabCounts.inactive, color: 'text-gray-500'    },
                { label: 'Closed',   value: tabCounts.closed,   color: 'text-slate-400'   },
              ].map(s => (
                <div key={s.label} className="bg-slate-50 rounded-xl p-3 text-center">
                  <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="bg-indigo-50 rounded-xl px-4 py-3 text-center">
              <p className="text-2xl font-bold text-indigo-700 tabular-nums">{followups.length}</p>
              <p className="text-xs text-indigo-500 mt-0.5">Total Followups</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Needs Contact</p>
              <div className="space-y-2">
                {customers
                  .filter(c => c.status === 'active')
                  .sort((a, b) => new Date(a.lastVisit ?? '2000-01-01').getTime() - new Date(b.lastVisit ?? '2000-01-01').getTime())
                  .slice(0, 5)
                  .map(c => (
                    <button key={c.id} onClick={() => setSelected(c)}
                      className="w-full text-left flex items-center gap-2.5 px-3 py-2 bg-slate-50 hover:bg-indigo-50 rounded-xl transition-colors">
                      <Avatar name={c.name} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">{c.name}</p>
                        <p className="text-[10px] text-slate-400">Last: {formatDate(c.lastVisit)}</p>
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Selected beneficiary quick actions (overview, no panel mode) */}
        {!panelMode && selected && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {/* Profile info */}
            <div className="space-y-2 text-xs">
              {selected.phone && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{selected.phone}</span>
                </div>
              )}
              {selected.address && (
                <div className="flex items-start gap-2 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{selected.address}</span>
                </div>
              )}
              {selected.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {selected.tags.map(t => (
                    <span key={t} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[10px]">{t}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Quick action buttons */}
            {access.add && (
              <div className="space-y-2">
                <button onClick={() => openFollowup(selected)}
                  className="w-full h-9 bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2">
                  <PhoneCall className="w-4 h-4" /> Add Followup
                </button>
                <button onClick={() => openSpend(selected)}
                  className="w-full h-9 bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2">
                  <IndianRupee className="w-4 h-4" /> Record Spend
                </button>
              </div>
            )}
            {access.edit && (
              <button onClick={() => openEdit(selected)}
                className="w-full h-9 border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
                <Pencil className="w-4 h-4" /> Edit Profile
              </button>
            )}
            {access.delete && (
              <button onClick={() => del(selected.id)}
                className="w-full h-9 border border-red-200 hover:bg-red-50 text-red-600 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            )}

            {/* Activity summary */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Calls',   value: String(selected.contactAttempts ?? 0), color: 'text-indigo-600' },
                { label: 'Connected', value: String(connectedCount),              color: 'text-emerald-600'},
                { label: 'Spends',  value: String(selSpends.length),              color: 'text-violet-600' },
              ].map(k => (
                <div key={k.label} className="bg-slate-50 rounded-xl p-2.5 text-center">
                  <p className={`text-base font-bold ${k.color}`}>{k.value}</p>
                  <p className="text-[10px] text-slate-500">{k.label}</p>
                </div>
              ))}
            </div>
            {selSpends.length > 0 && (
              <div className="bg-violet-50 rounded-xl px-4 py-3 text-center">
                <p className="text-lg font-bold text-violet-700">{formatCurrency(selSpendTotal)}</p>
                <p className="text-xs text-violet-500 mt-0.5">Total Spend</p>
              </div>
            )}
          </div>
        )}

        {/* Add / Edit beneficiary form */}
        {(panelMode === 'add' || panelMode === 'edit') && (
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <form onSubmit={submitEdit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Full Name *</label>
                <input required value={form.name} onChange={e => upd('name', e.target.value)} className={inp} placeholder="Ravi Kumar" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">Phone</label>
                  <input value={form.phone} onChange={e => upd('phone', e.target.value)} className={inp} placeholder="9900001111" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">Age</label>
                  <input type="number" min={0} max={120} value={form.age ?? ''} onChange={e => upd('age', e.target.value ? Number(e.target.value) : undefined)} className={inp} />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Status</label>
                <select value={form.status} onChange={e => upd('status', e.target.value as Customer['status'])} className={inp}>
                  {BENEFICIARY_STATUSES.filter(s => s !== 'all').map(s => (
                    <option key={s} value={s}>{STATUS_TAB_LABELS[s]}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Need / Support Type</label>
                <input value={form.need ?? ''} onChange={e => upd('need', e.target.value)} className={inp} placeholder="Education, Medical…" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Address</label>
                <input value={form.address ?? ''} onChange={e => upd('address', e.target.value)} className={inp} placeholder="Location" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Tags</label>
                <TagsInput value={form.tags} onChange={tags => upd('tags', tags)} suggestions={tagSuggestions} placeholder="Add tags…" />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit"
                  className="flex-1 h-9 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors">
                  {panelMode === 'edit' ? 'Save Changes' : 'Add Beneficiary'}
                </button>
                <button type="button" onClick={closePanel}
                  className="h-9 px-3 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Followup form */}
        {panelMode === 'followup' && (
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <form onSubmit={submitFollowup} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Type</label>
                <select value={followupForm.type} onChange={e => setFollowupForm(f => ({ ...f, type: e.target.value as BeneficiaryFollowup['type'] }))} className={inp}>
                  {FOLLOWUP_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Outcome</label>
                <select value={followupForm.outcome} onChange={e => setFollowupForm(f => ({ ...f, outcome: e.target.value as BeneficiaryFollowup['outcome'] }))} className={inp}>
                  {FOLLOWUP_OUTCOMES.map(o => <option key={o} value={o}>{o.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Date</label>
                <input type="date" value={followupForm.createdAt} onChange={e => setFollowupForm(f => ({ ...f, createdAt: e.target.value }))} className={inp} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Note *</label>
                <textarea required rows={3} value={followupForm.note} onChange={e => setFollowupForm(f => ({ ...f, note: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white resize-none" placeholder="Describe the followup…" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">By</label>
                <input value={followupForm.createdBy} onChange={e => setFollowupForm(f => ({ ...f, createdBy: e.target.value }))} className={inp} />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" className="flex-1 h-9 bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold rounded-lg transition-colors">
                  Add Followup
                </button>
                <button type="button" onClick={closePanel} className="h-9 px-3 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Spend form */}
        {panelMode === 'spend' && (
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <form onSubmit={submitSpend} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Category</label>
                <select value={spendForm.category} onChange={e => setSpendForm(f => ({ ...f, category: e.target.value as BeneficiarySpend['category'] }))} className={inp}>
                  {SPEND_CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Amount (₹) *</label>
                <input required type="number" min={1} value={spendForm.amount || ''} onChange={e => setSpendForm(f => ({ ...f, amount: Number(e.target.value) }))} className={inp} placeholder="2200" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Description *</label>
                <input required value={spendForm.description} onChange={e => setSpendForm(f => ({ ...f, description: e.target.value }))} className={inp} placeholder="Monthly rice and provisions" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Date</label>
                <input type="date" value={spendForm.date} onChange={e => setSpendForm(f => ({ ...f, date: e.target.value }))} className={inp} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Added By</label>
                <input value={spendForm.addedBy} onChange={e => setSpendForm(f => ({ ...f, addedBy: e.target.value }))} className={inp} />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" className="flex-1 h-9 bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold rounded-lg transition-colors">
                  Record Spend
                </button>
                <button type="button" onClick={closePanel} className="h-9 px-3 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Route entry point ────────────────────────────────────────────────────────

export function CustomersPage() {
  const tenant = useAuthStore(s => s.tenant)
  const ind = tenant?.industry?.toLowerCase() ?? ''
  if (ind.includes('ngo') || ind.includes('orphan')) return <BeneficiariesPage />
  return <GenericCustomersPage />
}
