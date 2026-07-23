import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, FileText } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Proposal } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'
const ta  = 'w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white resize-none'

const STATUS_OPTS: Proposal['status'][] = ['draft', 'sent', 'viewed', 'accepted', 'rejected']
const STATUS_LABELS: Record<Proposal['status'], string> = {
  draft: 'Draft', sent: 'Sent', viewed: 'Viewed', accepted: 'Accepted', rejected: 'Rejected',
}
const STATUS_COLORS: Record<Proposal['status'], string> = {
  draft: 'bg-slate-100 text-slate-600',
  sent: 'bg-blue-100 text-blue-700',
  viewed: 'bg-amber-100 text-amber-700',
  accepted: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
}

const PROJECT_TYPES = ['Web Application', 'Mobile App', 'SaaS Platform', 'E-Commerce', 'API Development', 'Website', 'CRM', 'ERP', 'UI/UX Design', 'Maintenance & AMC', 'Custom Software', 'Other']

function blank(): Omit<Proposal, 'id' | 'proposalNo' | 'createdAt'> {
  return { clientName: '', projectType: 'Web Application', amount: 0, status: 'draft', validUntil: '2026-07-12', description: '' }
}

export function ProposalsPage() {
  const proposals = useDataStore(s => s.proposals)
  const addProposal = useDataStore(s => s.addProposal)
  const updateProposal = useDataStore(s => s.updateProposal)
  const deleteProposal = useDataStore(s => s.deleteProposal)
  const user = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'proposals')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<Proposal['status'] | 'all'>('all')
  const [modal, setModal] = useState<{ open: boolean; editing: Proposal | null }>({ open: false, editing: null })
  const [form, setForm] = useState(blank())

  const filtered = proposals.filter(p => {
    const ms = p.clientName.toLowerCase().includes(search.toLowerCase()) ||
               p.proposalNo.toLowerCase().includes(search.toLowerCase())
    const mst = statusFilter === 'all' || p.status === statusFilter
    return ms && mst
  })

  const acceptedTotal = proposals.filter(p => p.status === 'accepted').reduce((s, p) => s + p.amount, 0)
  const pipelineTotal = proposals.filter(p => ['sent', 'viewed'].includes(p.status)).reduce((s, p) => s + p.amount, 0)

  function openAdd() { setForm(blank()); setModal({ open: true, editing: null }) }
  function openEdit(p: Proposal) {
    setForm({ clientName: p.clientName, projectType: p.projectType, amount: p.amount, status: p.status, validUntil: p.validUntil, description: p.description })
    setModal({ open: true, editing: p })
  }
  function close() { setModal({ open: false, editing: null }) }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (modal.editing) updateProposal(modal.editing.id, form)
    else addProposal(form)
    close()
  }

  function del(id: string) {
    if (window.confirm('Delete this proposal?')) deleteProposal(id)
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Proposals & Quotations</h1>
          <p className="text-sm text-slate-500 mt-0.5">{proposals.length} proposals · Won: {formatCurrency(acceptedTotal)} · Pipeline: {formatCurrency(pipelineTotal)}</p>
        </div>
        {access.add && (
          <Button onClick={openAdd} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Proposal
          </Button>
        )}
      </div>

      {/* Pipeline progress bar */}
      <div className="bg-white rounded-xl border border-slate-100 p-4">
        <div className="flex items-center gap-0 h-3 rounded-full overflow-hidden">
          {STATUS_OPTS.map(s => {
            const count = proposals.filter(p => p.status === s).length
            const pct = proposals.length ? Math.round((count / proposals.length) * 100) : 0
            if (!pct) return null
            return (
              <div key={s} className="h-full transition-all" title={`${STATUS_LABELS[s]}: ${count}`}
                style={{ width: `${pct}%`, background: s === 'draft' ? '#94a3b8' : s === 'sent' ? '#60a5fa' : s === 'viewed' ? '#fbbf24' : s === 'accepted' ? '#34d399' : '#f87171' }} />
            )
          })}
        </div>
        <div className="flex gap-4 mt-3 flex-wrap">
          {STATUS_OPTS.map(s => {
            const count = proposals.filter(p => p.status === s).length
            return (
              <button key={s} onClick={() => setStatusFilter(statusFilter === s ? 'all' : s)}
                className={`flex items-center gap-1.5 text-xs transition-opacity ${statusFilter !== 'all' && statusFilter !== s ? 'opacity-40' : ''}`}>
                <span className={`w-2 h-2 rounded-full inline-block ${STATUS_COLORS[s].split(' ')[0]}`} />
                <span className="font-medium text-slate-700">{STATUS_LABELS[s]}</span>
                <span className="text-slate-400">({count})</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search proposals…"
          className="w-full h-9 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-100">
                {['Proposal No', 'Client', 'Project Type', 'Amount', 'Status', 'Valid Until', 'Created', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-12 text-center">
                  <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm text-slate-400">No proposals found</p>
                </td></tr>
              )}
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-semibold text-indigo-600">{p.proposalNo}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{p.clientName}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{p.projectType}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900 tabular-nums">{formatCurrency(p.amount)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[p.status]}`}>
                      {STATUS_LABELS[p.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{formatDate(p.validUntil)}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{formatDate(p.createdAt)}</td>
                  <td className="px-4 py-3">
                    {(access.edit || access.delete) && (
                      <div className="flex items-center gap-1">
                        {access.edit && <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"><Pencil className="w-4 h-4" /></button>}
                        {access.delete && <button onClick={() => del(p.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modal.open} onClose={close} title={modal.editing ? 'Edit Proposal' : 'New Proposal'}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Client Name *</label>
              <input required value={form.clientName} onChange={e => upd('clientName', e.target.value)} className={inp} placeholder="EduSpark Platform" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Project Type</label>
              <select value={form.projectType} onChange={e => upd('projectType', e.target.value)} className={inp}>
                {PROJECT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select value={form.status} onChange={e => upd('status', e.target.value as Proposal['status'])} className={inp}>
                {STATUS_OPTS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Amount (₹)</label>
              <input type="number" min={0} value={form.amount} onChange={e => upd('amount', Number(e.target.value))} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Valid Until</label>
              <input type="date" value={form.validUntil} onChange={e => upd('validUntil', e.target.value)} className={inp} />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Description / Scope</label>
              <textarea value={form.description} onChange={e => upd('description', e.target.value)} className={ta} rows={3} placeholder="Brief scope of work, deliverables…" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{modal.editing ? 'Save Changes' : 'Create Proposal'}</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
