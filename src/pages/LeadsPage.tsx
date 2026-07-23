import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, Target, ArrowRight, Phone, Mail, Share2, Globe, MessageCircle, FileText, Users, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { getIndustryLabels } from '@/lib/industryLabels'
import type { Lead } from '@/types'

// ─── Source config ────────────────────────────────────────────────────────────

const SOURCES: { value: Lead['source']; label: string; icon: React.ElementType; color: string }[] = [
  { value: 'facebook',  label: 'Facebook',  icon: Share2,          color: 'bg-blue-100 text-blue-700' },
  { value: 'google',    label: 'Google',    icon: Globe,           color: 'bg-red-100 text-red-700' },
  { value: 'instagram', label: 'Instagram', icon: Share2,          color: 'bg-pink-100 text-pink-700' },
  { value: 'whatsapp',  label: 'WhatsApp',  icon: MessageCircle,   color: 'bg-emerald-100 text-emerald-700' },
  { value: 'newspaper', label: 'Newspaper', icon: FileText,        color: 'bg-amber-100 text-amber-700' },
  { value: 'referral',  label: 'Referral',  icon: Users,           color: 'bg-violet-100 text-violet-700' },
  { value: 'walk-in',   label: 'Walk-in',   icon: MapPin,          color: 'bg-teal-100 text-teal-700' },
  { value: 'other',     label: 'Other',     icon: Globe,           color: 'bg-slate-100 text-slate-600' },
]

const CATEGORIES: { value: Lead['category']; label: string; color: string; bg: string; border: string; dot: string }[] = [
  { value: 'yes',   label: 'Interested',  color: 'text-emerald-700', bg: 'bg-emerald-50',  border: 'border-emerald-200', dot: 'bg-emerald-500' },
  { value: 'maybe', label: 'Considering', color: 'text-amber-700',   bg: 'bg-amber-50',    border: 'border-amber-200',   dot: 'bg-amber-400' },
  { value: 'no',    label: 'Not Now',     color: 'text-slate-500',   bg: 'bg-slate-50',    border: 'border-slate-200',   dot: 'bg-slate-400' },
]

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'
const ta  = 'w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white resize-none'

function blank(): Omit<Lead, 'id' | 'createdAt'> {
  return { name: '', phone: '', email: '', source: 'facebook', notes: '', category: 'maybe' }
}

function sourceInfo(s: Lead['source']) {
  return SOURCES.find(x => x.value === s) ?? SOURCES[SOURCES.length - 1]
}

// ─── Component ────────────────────────────────────────────────────────────────

export function LeadsPage() {
  const leads      = useDataStore(s => s.leads)
  const addLead    = useDataStore(s => s.addLead)
  const updateLead = useDataStore(s => s.updateLead)
  const deleteLead = useDataStore(s => s.deleteLead)
  const addDonor   = useDataStore(s => s.addDonor)
  const addCustomer = useDataStore(s => s.addCustomer)

  const user   = useAuthStore(s => s.user)
  const tenant = useAuthStore(s => s.tenant)
  const access = getAccess(user?.role, 'leads')
  const ind    = getIndustryLabels(tenant?.industry)

  const [search, setSearch]   = useState('')
  const [modal, setModal]     = useState<{ open: boolean; editing: Lead | null }>({ open: false, editing: null })
  const [form, setForm]       = useState(blank())
  const [converting, setConverting] = useState<string | null>(null)

  const filtered = leads.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    l.phone.includes(search) ||
    l.email.toLowerCase().includes(search.toLowerCase())
  )

  const byCategory = (cat: Lead['category']) => filtered.filter(l => l.category === cat)
  const isNGO = ['ngo','foundation','orphan','charity'].some(k => (tenant?.industry ?? '').toLowerCase().includes(k))

  function openAdd()        { setForm(blank()); setModal({ open: true, editing: null }) }
  function openEdit(l: Lead){ setForm({ name: l.name, phone: l.phone, email: l.email, source: l.source, notes: l.notes, category: l.category }); setModal({ open: true, editing: l }) }
  function close()          { setModal({ open: false, editing: null }) }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (modal.editing) updateLead(modal.editing.id, form)
    else addLead(form)
    close()
  }

  function setCategory(id: string, cat: Lead['category']) {
    updateLead(id, { category: cat })
  }

  function convert(lead: Lead) {
    if (!window.confirm(`Move "${lead.name}" to ${isNGO ? ind.donors : ind.customers}?`)) return
    setConverting(lead.id)
    try {
      if (isNGO) {
        addDonor({
          name: lead.name, phone: lead.phone, email: lead.email,
          donorType: 'individual', status: 'active',
          tags: [], notes: lead.notes, totalDonated: 0, donationCount: 0,
          contactAttempts: 0, donorNo: '',
        } as never)
      } else {
        addCustomer({
          name: lead.name, phone: lead.phone, email: lead.email,
          status: 'active', tags: [], notes: lead.notes,
          totalSpent: 0, visits: 0, contactAttempts: 0,
        } as never)
      }
      deleteLead(lead.id)
    } finally {
      setConverting(null)
    }
  }

  function del(id: string) {
    if (window.confirm('Delete this lead?')) deleteLead(id)
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  return (
    <div className="space-y-5">

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leads</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {leads.length} total · {byCategory('yes').length} interested · {byCategory('maybe').length} considering
          </p>
        </div>
        {access.add && (
          <Button onClick={openAdd} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Lead
          </Button>
        )}
      </div>

      {/* ── Search ──────────────────────────────────────────────────── */}
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, phone, email…"
          className="w-full h-9 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      {/* ── Kanban columns ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CATEGORIES.map(cat => {
          const items = byCategory(cat.value)
          return (
            <div key={cat.value} className="space-y-3">
              {/* Column header */}
              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${cat.bg} border ${cat.border}`}>
                <span className={`w-2 h-2 rounded-full ${cat.dot}`} />
                <span className={`text-sm font-semibold ${cat.color}`}>{cat.label}</span>
                <span className={`ml-auto text-xs font-bold px-1.5 py-0.5 rounded-full ${cat.bg} ${cat.color}`}>{items.length}</span>
              </div>

              {/* Cards */}
              <div className="space-y-2">
                {items.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-8 rounded-xl border-2 border-dashed border-slate-200 text-slate-400">
                    <Target className="w-6 h-6 mb-1" />
                    <p className="text-xs">No leads here</p>
                  </div>
                )}

                {items.map(lead => {
                  const src = sourceInfo(lead.source)
                  const SrcIcon = src.icon
                  return (
                    <div key={lead.id} className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm hover:shadow-md transition-shadow space-y-2.5">

                      {/* Name + source */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 text-sm truncate">{lead.name}</p>
                          <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded-full mt-0.5 ${src.color}`}>
                            <SrcIcon className="w-2.5 h-2.5" />{src.label}
                          </span>
                        </div>
                        {(access.edit || access.delete) && (
                          <div className="flex items-center gap-0.5 shrink-0">
                            {access.edit && (
                              <button onClick={() => openEdit(lead)} className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {access.delete && (
                              <button onClick={() => del(lead.id)} className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Contact */}
                      <div className="space-y-1">
                        {lead.phone && (
                          <div className="flex items-center gap-1.5 text-xs text-slate-600">
                            <Phone className="w-3 h-3 text-slate-400 shrink-0" />{lead.phone}
                          </div>
                        )}
                        {lead.email && (
                          <div className="flex items-center gap-1.5 text-xs text-slate-600 truncate">
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />{lead.email}
                          </div>
                        )}
                      </div>

                      {/* Notes */}
                      {lead.notes && (
                        <p className="text-xs text-slate-500 line-clamp-2 bg-slate-50 rounded-lg px-2 py-1.5">{lead.notes}</p>
                      )}

                      {/* Category switcher */}
                      {access.edit && (
                        <div className="flex gap-1">
                          {CATEGORIES.filter(c => c.value !== cat.value).map(c => (
                            <button key={c.value} onClick={() => setCategory(lead.id, c.value)}
                              className={`flex-1 text-[10px] font-semibold py-0.5 rounded-md border transition-all ${c.bg} ${c.color} ${c.border} hover:opacity-80`}>
                              → {c.label}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Convert button (Yes leads only) */}
                      {cat.value === 'yes' && access.edit && (
                        <button
                          onClick={() => convert(lead)}
                          disabled={converting === lead.id}
                          className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors disabled:opacity-50">
                          <ArrowRight className="w-3.5 h-3.5" />
                          Add as {isNGO ? ind.donors.replace(/s$/, '') : ind.customers.replace(/s$/, '')}
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Add / Edit Modal ─────────────────────────────────────────── */}
      <Modal open={modal.open} onClose={close} title={modal.editing ? 'Edit Lead' : 'New Lead'}>
        <form onSubmit={submit} className="space-y-4">

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Name *</label>
            <input required value={form.name} onChange={e => upd('name', e.target.value)}
              className={inp} placeholder="Full name" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Phone</label>
              <input value={form.phone} onChange={e => upd('phone', e.target.value)}
                className={inp} placeholder="+91 98765 43210" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input type="email" value={form.email} onChange={e => upd('email', e.target.value)}
                className={inp} placeholder="name@email.com" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Source / Medium</label>
              <select value={form.source} onChange={e => upd('source', e.target.value as Lead['source'])} className={inp}>
                {SOURCES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Category</label>
              <select value={form.category} onChange={e => upd('category', e.target.value as Lead['category'])} className={inp}>
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Comments / Notes</label>
            <textarea value={form.notes} onChange={e => upd('notes', e.target.value)}
              className={ta} rows={3} placeholder="What are they interested in? Any context…" />
          </div>

          <div className="flex gap-3 pt-1">
            <Button type="submit" className="flex-1">{modal.editing ? 'Save Changes' : 'Add Lead'}</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
