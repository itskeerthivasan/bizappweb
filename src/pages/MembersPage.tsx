import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, Heart } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { formatDate } from '@/lib/utils'
import type { NGOMember } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'

const TODAY = '2026-06-12'

const CATEGORY_OPTS: NGOMember['category'][] = ['life', 'annual', 'honorary', 'student']
const STATUS_OPTS: NGOMember['status'][] = ['active', 'expired', 'pending', 'suspended']

const CATEGORY_LABELS: Record<NGOMember['category'], string> = {
  life: 'Life', annual: 'Annual', honorary: 'Honorary', student: 'Student',
}
const CATEGORY_COLORS: Record<NGOMember['category'], string> = {
  life: 'bg-purple-100 text-purple-700',
  annual: 'bg-blue-100 text-blue-700',
  honorary: 'bg-amber-100 text-amber-700',
  student: 'bg-emerald-100 text-emerald-700',
}
const STATUS_COLORS: Record<NGOMember['status'], string> = {
  active: 'bg-emerald-100 text-emerald-700',
  expired: 'bg-red-100 text-red-700',
  pending: 'bg-amber-100 text-amber-700',
  suspended: 'bg-slate-100 text-slate-600',
}

function daysToExpiry(expiryDate: string): number {
  return Math.round((new Date(expiryDate).getTime() - new Date(TODAY).getTime()) / 86400000)
}

function blank(): Omit<NGOMember, 'id' | 'memberNo'> {
  return { name: '', email: '', phone: '', district: '', category: 'annual', status: 'pending', joinDate: TODAY, expiryDate: '2027-06-12' }
}

export function MembersPage() {
  const ngoMembers = useDataStore(s => s.ngoMembers)
  const addNGOMember = useDataStore(s => s.addNGOMember)
  const updateNGOMember = useDataStore(s => s.updateNGOMember)
  const deleteNGOMember = useDataStore(s => s.deleteNGOMember)
  const user = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'members')

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<NGOMember['category'] | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<NGOMember['status'] | 'all'>('all')
  const [modal, setModal] = useState<{ open: boolean; editing: NGOMember | null }>({ open: false, editing: null })
  const [form, setForm] = useState(blank())

  const filtered = ngoMembers.filter(m => {
    const ms = m.name.toLowerCase().includes(search.toLowerCase()) ||
               m.phone.includes(search) ||
               m.memberNo.toLowerCase().includes(search.toLowerCase())
    const mc = categoryFilter === 'all' || m.category === categoryFilter
    const mst = statusFilter === 'all' || m.status === statusFilter
    return ms && mc && mst
  })

  const totalCount = ngoMembers.length
  const activeCount = ngoMembers.filter(m => m.status === 'active').length
  const expiringCount = ngoMembers.filter(m => {
    const d = daysToExpiry(m.expiryDate)
    return m.status === 'active' && d >= 0 && d <= 60
  }).length
  const pendingCount = ngoMembers.filter(m => m.status === 'pending').length

  function openAdd() { setForm(blank()); setModal({ open: true, editing: null }) }
  function openEdit(m: NGOMember) {
    setForm({ name: m.name, email: m.email, phone: m.phone, district: m.district, category: m.category, status: m.status, joinDate: m.joinDate, expiryDate: m.expiryDate })
    setModal({ open: true, editing: m })
  }
  function close() { setModal({ open: false, editing: null }) }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (modal.editing) updateNGOMember(modal.editing.id, form)
    else addNGOMember(form)
    close()
  }

  function del(id: string) {
    if (window.confirm('Delete this member?')) deleteNGOMember(id)
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Membership</h1>
          <p className="text-sm text-slate-500 mt-0.5">{totalCount} members · {activeCount} active</p>
        </div>
        {access.add && (
          <Button onClick={openAdd} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Member
          </Button>
        )}
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Members', value: totalCount, color: 'bg-indigo-50 border-indigo-100', textColor: 'text-indigo-700' },
          { label: 'Active', value: activeCount, color: 'bg-emerald-50 border-emerald-100', textColor: 'text-emerald-700' },
          { label: 'Expiring (60 days)', value: expiringCount, color: 'bg-amber-50 border-amber-100', textColor: 'text-amber-700' },
          { label: 'Pending Approvals', value: pendingCount, color: 'bg-purple-50 border-purple-100', textColor: 'text-purple-700' },
        ].map(card => (
          <div key={card.label} className={`rounded-xl border p-4 ${card.color}`}>
            <p className="text-xs text-slate-500">{card.label}</p>
            <p className={`text-2xl font-bold mt-1 ${card.textColor}`}>{card.value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, phone, member no…"
            className="w-full h-9 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value as typeof categoryFilter)}
          className="h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
          <option value="all">All Categories</option>
          {CATEGORY_OPTS.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as typeof statusFilter)}
          className="h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
          <option value="all">All Statuses</option>
          {STATUS_OPTS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[860px]">
            <thead>
              <tr className="border-b border-slate-100">
                {['Member No', 'Name', 'Phone', 'District', 'Category', 'Status', 'Join Date', 'Expiry', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-12 text-center">
                  <Heart className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm text-slate-400">No members found</p>
                </td></tr>
              )}
              {filtered.map(m => (
                <tr key={m.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-semibold text-indigo-600 text-xs">{m.memberNo}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{m.name}</p>
                    {m.email && <p className="text-xs text-slate-400">{m.email}</p>}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{m.phone}</td>
                  <td className="px-4 py-3 text-slate-600">{m.district}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_COLORS[m.category]}`}>
                      {CATEGORY_LABELS[m.category]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[m.status]}`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{formatDate(m.joinDate)}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">
                    {m.expiryDate === '2099-12-31' ? 'Lifetime' : formatDate(m.expiryDate)}
                  </td>
                  <td className="px-4 py-3">
                    {(access.edit || access.delete) && (
                      <div className="flex items-center gap-1">
                        {access.edit && <button onClick={() => openEdit(m)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"><Pencil className="w-4 h-4" /></button>}
                        {access.delete && <button onClick={() => del(m.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modal.open} onClose={close} title={modal.editing ? `Edit ${modal.editing.memberNo}` : 'Add Member'}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Full Name *</label>
              <input required value={form.name} onChange={e => upd('name', e.target.value)} className={inp} placeholder="Arjun Ramachandran" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input type="email" value={form.email} onChange={e => upd('email', e.target.value)} className={inp} placeholder="arjun@email.com" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Phone</label>
              <input value={form.phone} onChange={e => upd('phone', e.target.value)} className={inp} placeholder="9444001001" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">District</label>
              <input value={form.district} onChange={e => upd('district', e.target.value)} className={inp} placeholder="Chennai" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Category</label>
              <select value={form.category} onChange={e => upd('category', e.target.value as NGOMember['category'])} className={inp}>
                {CATEGORY_OPTS.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select value={form.status} onChange={e => upd('status', e.target.value as NGOMember['status'])} className={inp}>
                {STATUS_OPTS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Join Date</label>
              <input type="date" value={form.joinDate} onChange={e => upd('joinDate', e.target.value)} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Expiry Date</label>
              <input type="date" value={form.expiryDate} onChange={e => upd('expiryDate', e.target.value)} className={inp} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{modal.editing ? 'Save Changes' : 'Add Member'}</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
