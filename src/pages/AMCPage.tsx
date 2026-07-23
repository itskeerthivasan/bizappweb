import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, RefreshCw, AlertTriangle, CheckCircle, Clock } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { AMCRecord } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'
const ta  = 'w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white resize-none'

const TODAY = '2026-06-12'

function daysUntil(endDate: string): number {
  const diff = new Date(endDate).getTime() - new Date(TODAY).getTime()
  return Math.round(diff / 86400000)
}

function urgencyBadge(days: number): string {
  if (days < 0) return 'bg-red-100 text-red-700'
  if (days <= 30) return 'bg-amber-100 text-amber-700'
  return 'bg-emerald-100 text-emerald-700'
}

function urgencyText(days: number): string {
  if (days < 0) return `${Math.abs(days)}d overdue`
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return `${days}d left`
}

const TYPE_OPTS: AMCRecord['type'][] = ['amc', 'domain', 'hosting', 'ssl', 'license', 'support-contract']
const TYPE_LABELS: Record<AMCRecord['type'], string> = {
  amc: 'AMC', domain: 'Domain', hosting: 'Hosting', ssl: 'SSL', license: 'License', 'support-contract': 'Support Contract',
}
const TYPE_COLORS: Record<AMCRecord['type'], string> = {
  amc: 'bg-violet-100 text-violet-700',
  domain: 'bg-blue-100 text-blue-700',
  hosting: 'bg-sky-100 text-sky-700',
  ssl: 'bg-emerald-100 text-emerald-700',
  license: 'bg-amber-100 text-amber-700',
  'support-contract': 'bg-indigo-100 text-indigo-700',
}

function blank(): Omit<AMCRecord, 'id'> {
  return { clientName: '', serviceName: '', type: 'amc', amount: 0, startDate: '2026-06-12', endDate: '2027-06-12', status: 'active', autoRenew: false, notes: '' }
}

export function AMCPage() {
  const records = useDataStore(s => s.amcRecords)
  const addAMCRecord = useDataStore(s => s.addAMCRecord)
  const updateAMCRecord = useDataStore(s => s.updateAMCRecord)
  const deleteAMCRecord = useDataStore(s => s.deleteAMCRecord)
  const user = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'amc')

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<AMCRecord['type'] | 'all'>('all')
  const [modal, setModal] = useState<{ open: boolean; editing: AMCRecord | null }>({ open: false, editing: null })
  const [form, setForm] = useState(blank())

  const filtered = records.filter(r => {
    const ms = r.clientName.toLowerCase().includes(search.toLowerCase()) ||
               r.serviceName.toLowerCase().includes(search.toLowerCase())
    const mt = typeFilter === 'all' || r.type === typeFilter
    return ms && mt
  }).sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime())

  const activeCount = records.filter(r => r.status === 'active').length
  const expiringCount = records.filter(r => { const d = daysUntil(r.endDate); return d >= 0 && d <= 30 }).length
  const expiredCount = records.filter(r => daysUntil(r.endDate) < 0 && r.status !== 'renewed').length
  const totalAnnualValue = records.filter(r => r.status !== 'expired').reduce((s, r) => s + r.amount, 0)

  function openAdd() { setForm(blank()); setModal({ open: true, editing: null }) }
  function openEdit(r: AMCRecord) {
    setForm({ clientName: r.clientName, serviceName: r.serviceName, type: r.type, amount: r.amount, startDate: r.startDate, endDate: r.endDate, status: r.status, autoRenew: r.autoRenew, notes: r.notes })
    setModal({ open: true, editing: r })
  }
  function close() { setModal({ open: false, editing: null }) }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (modal.editing) updateAMCRecord(modal.editing.id, form)
    else addAMCRecord(form)
    close()
  }

  function del(id: string) {
    if (window.confirm('Delete this AMC record?')) deleteAMCRecord(id)
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AMC & Renewals</h1>
          <p className="text-sm text-slate-500 mt-0.5">{records.length} contracts · Annual value: {formatCurrency(totalAnnualValue)}</p>
        </div>
        {access.add && (
          <Button onClick={openAdd} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Contract
          </Button>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle className="w-8 h-8 text-emerald-500 flex-shrink-0" />
          <div>
            <p className="text-xs text-slate-500">Active</p>
            <p className="text-2xl font-bold text-emerald-700">{activeCount}</p>
          </div>
        </div>
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-amber-100 transition-colors"
          onClick={() => {}}>
          <Clock className="w-8 h-8 text-amber-500 flex-shrink-0" />
          <div>
            <p className="text-xs text-slate-500">Expiring (≤30 days)</p>
            <p className="text-2xl font-bold text-amber-700">{expiringCount}</p>
          </div>
        </div>
        <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-8 h-8 text-red-500 flex-shrink-0" />
          <div>
            <p className="text-xs text-slate-500">Expired / Overdue</p>
            <p className="text-2xl font-bold text-red-700">{expiredCount}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search client or service…"
            className="w-full h-9 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value as typeof typeFilter)}
          className="h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
          <option value="all">All Types</option>
          {TYPE_OPTS.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
        </select>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[860px]">
            <thead>
              <tr className="border-b border-slate-100">
                {['Client', 'Service / Contract', 'Type', 'Amount', 'End Date', 'Days Left', 'Status', 'Auto-Renew', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-12 text-center">
                  <RefreshCw className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm text-slate-400">No contracts found</p>
                </td></tr>
              )}
              {filtered.map(r => {
                const days = daysUntil(r.endDate)
                return (
                  <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-800">{r.clientName}</td>
                    <td className="px-4 py-3">
                      <p className="text-slate-700">{r.serviceName}</p>
                      {r.notes && <p className="text-xs text-slate-400 truncate max-w-[180px]">{r.notes}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${TYPE_COLORS[r.type]}`}>
                        {TYPE_LABELS[r.type]}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900 tabular-nums">{formatCurrency(r.amount)}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{formatDate(r.endDate)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${urgencyBadge(days)}`}>
                        {urgencyText(days)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                        r.status === 'active' ? 'bg-emerald-100 text-emerald-700'
                        : r.status === 'expiring-soon' ? 'bg-amber-100 text-amber-700'
                        : r.status === 'expired' ? 'bg-red-100 text-red-700'
                        : 'bg-blue-100 text-blue-700'
                      }`}>
                        {r.status.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs font-medium ${r.autoRenew ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {r.autoRenew ? '✓ Yes' : '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {(access.edit || access.delete) && (
                        <div className="flex items-center gap-1">
                          {access.edit && <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"><Pencil className="w-4 h-4" /></button>}
                          {access.delete && <button onClick={() => del(r.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>}
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modal.open} onClose={close} title={modal.editing ? 'Edit Contract' : 'Add AMC / Contract'}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Client Name *</label>
              <input required value={form.clientName} onChange={e => upd('clientName', e.target.value)} className={inp} placeholder="FinEdge Technologies" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Service / Contract Name *</label>
              <input required value={form.serviceName} onChange={e => upd('serviceName', e.target.value)} className={inp} placeholder="Annual Support Contract" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Type</label>
              <select value={form.type} onChange={e => upd('type', e.target.value as AMCRecord['type'])} className={inp}>
                {TYPE_OPTS.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select value={form.status} onChange={e => upd('status', e.target.value as AMCRecord['status'])} className={inp}>
                {(['active', 'expiring-soon', 'expired', 'renewed'] as const).map(s => (
                  <option key={s} value={s}>{s.replace('-', ' ').replace(/^\w/, c => c.toUpperCase())}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Amount (₹/year)</label>
              <input type="number" min={0} value={form.amount} onChange={e => upd('amount', Number(e.target.value))} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Start Date</label>
              <input type="date" value={form.startDate} onChange={e => upd('startDate', e.target.value)} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">End / Renewal Date</label>
              <input type="date" value={form.endDate} onChange={e => upd('endDate', e.target.value)} className={inp} />
            </div>
            <div className="space-y-1 flex items-center gap-3 pt-6">
              <input type="checkbox" id="autoRenew" checked={form.autoRenew} onChange={e => upd('autoRenew', e.target.checked)}
                className="w-4 h-4 accent-indigo-600" />
              <label htmlFor="autoRenew" className="text-sm font-medium text-slate-700 cursor-pointer">Auto-Renew</label>
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Notes</label>
              <textarea value={form.notes} onChange={e => upd('notes', e.target.value)} className={ta} rows={2} placeholder="Renewal terms, contact person…" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{modal.editing ? 'Save Changes' : 'Add Contract'}</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
