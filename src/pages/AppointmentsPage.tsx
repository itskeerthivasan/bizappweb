import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, CalendarDays } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Modal } from '@/components/ui/Modal'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { formatDate, formatCurrency } from '@/lib/utils'
import { getIndustryLabels } from '@/lib/industryLabels'
import type { Appointment } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'

function blank(): Omit<Appointment, 'id'> {
  return {
    customerId: '', customerName: '',
    service: '',
    staffId: '', staffName: '',
    date: '2026-06-12', startTime: '10:00', endTime: '11:00',
    status: 'pending',
    amount: 0,
    notes: '',
  }
}

export function AppointmentsPage() {
  const appointments = useDataStore(s => s.appointments)
  const employees = useDataStore(s => s.employees)
  const customers = useDataStore(s => s.customers)
  const addAppointment = useDataStore(s => s.addAppointment)
  const updateAppointment = useDataStore(s => s.updateAppointment)
  const deleteAppointment = useDataStore(s => s.deleteAppointment)
  const tenant = useAuthStore(s => s.tenant)
  const user = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'appointments')

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [modal, setModal] = useState<{ open: boolean; editing: Appointment | null }>({ open: false, editing: null })
  const [form, setForm] = useState(blank())

  const labels = getIndustryLabels(tenant?.industry)
  const label = labels.appointment

  const filtered = appointments.filter(a => {
    const ms = a.customerName.toLowerCase().includes(search.toLowerCase()) || a.service.toLowerCase().includes(search.toLowerCase())
    const mst = filterStatus === 'all' || a.status === filterStatus
    return ms && mst
  })
  const sorted = [...filtered].sort((a, b) => (a.date + a.startTime) > (b.date + b.startTime) ? -1 : 1)

  function openAdd() { setForm(blank()); setModal({ open: true, editing: null }) }
  function openEdit(a: Appointment) {
    setForm({ customerId: a.customerId, customerName: a.customerName, service: a.service, staffId: a.staffId, staffName: a.staffName, date: a.date, startTime: a.startTime, endTime: a.endTime, status: a.status, amount: a.amount, notes: a.notes ?? '' })
    setModal({ open: true, editing: a })
  }
  function close() { setModal({ open: false, editing: null }) }

  function handleCustomerChange(e: React.ChangeEvent<HTMLInputElement>) {
    const name = e.target.value
    const found = customers.find(c => c.name === name)
    setForm(f => ({ ...f, customerName: name, customerId: found?.id ?? '' }))
  }

  function handleStaffChange(e: React.ChangeEvent<HTMLInputElement>) {
    const name = e.target.value
    const found = employees.find(emp => emp.name === name)
    setForm(f => ({ ...f, staffName: name, staffId: found?.id ?? '' }))
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (modal.editing) updateAppointment(modal.editing.id, form)
    else addAppointment(form)
    close()
  }

  function del(id: string) {
    if (window.confirm(`Delete this ${label.toLowerCase()}? This cannot be undone.`)) deleteAppointment(id)
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  const statuses = ['all', 'pending', 'confirmed', 'completed', 'cancelled']

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{labels.appointments}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{appointments.length} total</p>
        </div>
        {access.add && (
          <Button onClick={openAdd} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add {label}
          </Button>
        )}
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none z-10" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder={`Search ${label.toLowerCase()}s…`}
            className="w-60 h-9 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
          {statuses.map(s => <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-100">
                {[labels.customer, 'Service', 'Staff', 'Date & Time', 'Amount', 'Status', ''].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-12 text-center">
                  <CalendarDays className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm text-slate-400">No {label.toLowerCase()}s found</p>
                </td></tr>
              )}
              {sorted.map(a => (
                <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar name={a.customerName} size="sm" />
                      <span className="font-medium text-slate-800">{a.customerName}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-700">{a.service}</td>
                  <td className="px-5 py-3 text-slate-600">{a.staffName}</td>
                  <td className="px-5 py-3 text-slate-600">
                    <p>{formatDate(a.date)}</p>
                    <p className="text-xs tabular-nums">{a.startTime} – {a.endTime}</p>
                  </td>
                  <td className="px-5 py-3 font-semibold text-slate-900 tabular-nums">{formatCurrency(a.amount)}</td>
                  <td className="px-5 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-5 py-3">
                    {(access.edit || access.delete) && (
                      <div className="flex items-center gap-1">
                        {access.edit && <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"><Pencil className="w-4 h-4" /></button>}
                        {access.delete && <button onClick={() => del(a.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modal.open} onClose={close} title={modal.editing ? `Edit ${label}` : `New ${label}`}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">{labels.customer} *</label>
              <input list="cust-appt-list" required value={form.customerName} onChange={handleCustomerChange} className={inp} placeholder="Select or type name" />
              <datalist id="cust-appt-list">
                {customers.map(c => <option key={c.id} value={c.name} />)}
              </datalist>
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Service *</label>
              <input required value={form.service} onChange={e => upd('service', e.target.value)} className={inp} placeholder="e.g. Hot Stone Massage" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Staff</label>
              <input list="staff-appt-list" value={form.staffName} onChange={handleStaffChange} className={inp} placeholder="Assign staff" />
              <datalist id="staff-appt-list">
                {employees.map(e => <option key={e.id} value={e.name} />)}
              </datalist>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Date *</label>
              <input required type="date" value={form.date} onChange={e => upd('date', e.target.value)} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Amount (₹)</label>
              <input type="number" min={0} value={form.amount} onChange={e => upd('amount', Number(e.target.value))} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Start Time</label>
              <input type="time" value={form.startTime} onChange={e => upd('startTime', e.target.value)} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">End Time</label>
              <input type="time" value={form.endTime} onChange={e => upd('endTime', e.target.value)} className={inp} />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select value={form.status} onChange={e => upd('status', e.target.value as Appointment['status'])} className={inp}>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Notes</label>
              <textarea value={form.notes} onChange={e => upd('notes', e.target.value)} rows={2}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="Special instructions…" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{modal.editing ? 'Save Changes' : `Create ${label}`}</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
