import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, Headphones } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { formatDate } from '@/lib/utils'
import type { SupportTicket } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'
const ta  = 'w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white resize-none'

const PRIORITY_OPTS: SupportTicket['priority'][] = ['low', 'medium', 'high', 'critical']
const STATUS_OPTS: SupportTicket['status'][] = ['open', 'in-progress', 'waiting', 'resolved', 'closed']

const PRIORITY_COLORS: Record<SupportTicket['priority'], string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
}
const STATUS_COLORS: Record<SupportTicket['status'], string> = {
  open: 'bg-red-50 text-red-700',
  'in-progress': 'bg-blue-100 text-blue-700',
  waiting: 'bg-amber-100 text-amber-700',
  resolved: 'bg-emerald-100 text-emerald-700',
  closed: 'bg-slate-100 text-slate-500',
}

const PRIORITY_DOT: Record<SupportTicket['priority'], string> = {
  low: 'bg-slate-400', medium: 'bg-amber-400', high: 'bg-orange-500', critical: 'bg-red-600',
}

function blank(): Omit<SupportTicket, 'id' | 'ticketNo' | 'createdAt' | 'updatedAt'> {
  return { clientName: '', subject: '', description: '', priority: 'medium', status: 'open', assignedTo: '', projectName: '' }
}

export function SupportPage() {
  const tickets = useDataStore(s => s.supportTickets)
  const addSupportTicket = useDataStore(s => s.addSupportTicket)
  const updateSupportTicket = useDataStore(s => s.updateSupportTicket)
  const deleteSupportTicket = useDataStore(s => s.deleteSupportTicket)
  const user = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'support')

  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<SupportTicket['priority'] | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<SupportTicket['status'] | 'all'>('all')
  const [modal, setModal] = useState<{ open: boolean; editing: SupportTicket | null }>({ open: false, editing: null })
  const [form, setForm] = useState(blank())

  const filtered = tickets.filter(t => {
    const ms = t.subject.toLowerCase().includes(search.toLowerCase()) ||
               t.clientName.toLowerCase().includes(search.toLowerCase()) ||
               t.ticketNo.toLowerCase().includes(search.toLowerCase())
    const mp = priorityFilter === 'all' || t.priority === priorityFilter
    const mst = statusFilter === 'all' || t.status === statusFilter
    return ms && mp && mst
  })

  const openCount = tickets.filter(t => t.status === 'open').length
  const inProgressCount = tickets.filter(t => t.status === 'in-progress').length
  const criticalCount = tickets.filter(t => t.priority === 'critical' && !['resolved', 'closed'].includes(t.status)).length

  function openAdd() { setForm(blank()); setModal({ open: true, editing: null }) }
  function openEdit(t: SupportTicket) {
    setForm({ clientName: t.clientName, subject: t.subject, description: t.description, priority: t.priority, status: t.status, assignedTo: t.assignedTo, projectName: t.projectName })
    setModal({ open: true, editing: t })
  }
  function close() { setModal({ open: false, editing: null }) }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (modal.editing) updateSupportTicket(modal.editing.id, form)
    else addSupportTicket(form)
    close()
  }

  function del(id: string) {
    if (window.confirm('Delete this ticket?')) deleteSupportTicket(id)
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Support Tickets</h1>
          <p className="text-sm text-slate-500 mt-0.5">{tickets.length} total · {openCount} open · {inProgressCount} in progress</p>
        </div>
        {access.add && (
          <Button onClick={openAdd} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Ticket
          </Button>
        )}
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Open Tickets', value: openCount, color: 'bg-red-50 border-red-100', textColor: 'text-red-700', onClick: () => setStatusFilter(statusFilter === 'open' ? 'all' : 'open') },
          { label: 'In Progress', value: inProgressCount, color: 'bg-blue-50 border-blue-100', textColor: 'text-blue-700', onClick: () => setStatusFilter(statusFilter === 'in-progress' ? 'all' : 'in-progress') },
          { label: 'Critical Priority', value: criticalCount, color: 'bg-red-50 border-red-200', textColor: 'text-red-800', onClick: () => setPriorityFilter(priorityFilter === 'critical' ? 'all' : 'critical') },
        ].map(kpi => (
          <button key={kpi.label} onClick={kpi.onClick}
            className={`p-4 rounded-xl border text-left transition-all hover:shadow-sm ${kpi.color}`}>
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className={`text-2xl font-bold mt-1 ${kpi.textColor}`}>{kpi.value}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tickets…"
            className="w-full h-9 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value as typeof priorityFilter)}
          className="h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
          <option value="all">All Priorities</option>
          {PRIORITY_OPTS.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as typeof statusFilter)}
          className="h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
          <option value="all">All Statuses</option>
          {STATUS_OPTS.map(s => <option key={s} value={s}>{s.replace('-', ' ').replace(/^\w/, c => c.toUpperCase())}</option>)}
        </select>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-100">
                {['Ticket', 'Subject', 'Client', 'Project', 'Priority', 'Status', 'Assigned', 'Date', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-12 text-center">
                  <Headphones className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm text-slate-400">No tickets found</p>
                </td></tr>
              )}
              {filtered.map(t => (
                <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-semibold text-indigo-600 text-xs">{t.ticketNo}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${PRIORITY_DOT[t.priority]}`} />
                      <p className="font-medium text-slate-800 max-w-[180px] truncate" title={t.subject}>{t.subject}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{t.clientName}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{t.projectName || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${PRIORITY_COLORS[t.priority]}`}>
                      {t.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[t.status]}`}>
                      {t.status.replace('-', ' ').replace(/^\w/, c => c.toUpperCase())}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{t.assignedTo || '—'}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{formatDate(t.createdAt)}</td>
                  <td className="px-4 py-3">
                    {(access.edit || access.delete) && (
                      <div className="flex items-center gap-1">
                        {access.edit && <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"><Pencil className="w-4 h-4" /></button>}
                        {access.delete && <button onClick={() => del(t.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modal.open} onClose={close} title={modal.editing ? `Edit ${modal.editing.ticketNo}` : 'New Support Ticket'}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Subject *</label>
              <input required value={form.subject} onChange={e => upd('subject', e.target.value)} className={inp} placeholder="Brief description of the issue" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Client *</label>
              <input required value={form.clientName} onChange={e => upd('clientName', e.target.value)} className={inp} placeholder="FinEdge Technologies" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Project</label>
              <input value={form.projectName} onChange={e => upd('projectName', e.target.value)} className={inp} placeholder="Payment Gateway Module" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Priority</label>
              <select value={form.priority} onChange={e => upd('priority', e.target.value as SupportTicket['priority'])} className={inp}>
                {PRIORITY_OPTS.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select value={form.status} onChange={e => upd('status', e.target.value as SupportTicket['status'])} className={inp}>
                {STATUS_OPTS.map(s => <option key={s} value={s}>{s.replace('-', ' ').replace(/^\w/, c => c.toUpperCase())}</option>)}
              </select>
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Assigned To</label>
              <input value={form.assignedTo} onChange={e => upd('assignedTo', e.target.value)} className={inp} placeholder="Arjun Dev" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Description</label>
              <textarea value={form.description} onChange={e => upd('description', e.target.value)} className={ta} rows={4} placeholder="Detailed description of the issue, steps to reproduce, expected vs actual behavior…" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{modal.editing ? 'Update Ticket' : 'Create Ticket'}</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
