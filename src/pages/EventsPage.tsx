import { useState, useMemo, useEffect } from 'react'
import {
  Plus, Search, X, CalendarRange, MapPin, Pencil, Trash2,
  CalendarDays, IndianRupee, Users, Link2, Copy, Check,
  Download, ExternalLink, UserPlus, Send, Lock, Unlock, RotateCcw,
} from 'lucide-react'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { formatDate, formatCurrency } from '@/lib/utils'
import type { NGOEvent, CampaignRegistration, CampaignField } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'
const ta  = 'w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white resize-none'

const TYPE_OPTS: NGOEvent['type'][] = ['blood-donation', 'medical-camp', 'awareness', 'education', 'fundraising', 'other']
const STATUS_OPTS: NGOEvent['status'][] = ['upcoming', 'ongoing', 'completed', 'cancelled']

const TYPE_LABELS: Record<NGOEvent['type'], string> = {
  'blood-donation': 'Blood Donation', 'medical-camp': 'Medical Camp',
  'awareness': 'Awareness', 'education': 'Education',
  'fundraising': 'Fundraising', 'other': 'Other',
}
const TYPE_COLORS: Record<NGOEvent['type'], string> = {
  'blood-donation': 'bg-red-100 text-red-700',
  'medical-camp': 'bg-blue-100 text-blue-700',
  'awareness': 'bg-amber-100 text-amber-700',
  'education': 'bg-indigo-100 text-indigo-700',
  'fundraising': 'bg-emerald-100 text-emerald-700',
  'other': 'bg-slate-100 text-slate-600',
}
const STATUS_COLORS: Record<NGOEvent['status'], string> = {
  upcoming: 'bg-indigo-100 text-indigo-700',
  ongoing: 'bg-sky-100 text-sky-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-slate-100 text-slate-500',
}
const STATUS_DOT: Record<NGOEvent['status'], string> = {
  upcoming: 'bg-indigo-400', ongoing: 'bg-sky-400',
  completed: 'bg-emerald-400', cancelled: 'bg-slate-300',
}

const DEFAULT_REG_FIELDS: CampaignField[] = [
  { id: 'name',  label: 'Full Name',      type: 'text',     required: true,  placeholder: 'Enter your full name' },
  { id: 'email', label: 'Email Address',  type: 'email',    required: true,  placeholder: 'you@example.com' },
  { id: 'phone', label: 'Phone Number',   type: 'phone',    required: false, placeholder: '+91 99999 99999' },
  { id: 'notes', label: 'Notes / Message', type: 'textarea', required: false, placeholder: 'Any special requirements or message…' },
]

type PanelMode = 'add' | 'edit' | null

function blank(): Omit<NGOEvent, 'id'> {
  return { title: '', type: 'awareness', date: new Date().toISOString().slice(0, 10), venue: '', district: '', capacity: 100, registered: 0, status: 'upcoming', budget: 0, description: '' }
}

function exportCSV(eventTitle: string, regs: CampaignRegistration[]) {
  const headers = ['Full Name', 'Email Address', 'Phone Number', 'Registered At']
  const rows = regs.map(r => [
    r.responses['name'] ?? '',
    r.responses['email'] ?? '',
    r.responses['phone'] ?? '',
    new Date(r.submittedAt).toLocaleString(),
  ])
  const csv = [headers, ...rows].map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${eventTitle.replace(/[^a-z0-9]/gi, '-')}-registrations.csv`
  document.body.appendChild(a); a.click(); document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function EventsPage() {
  const ngoEvents              = useDataStore(s => s.ngoEvents)
  const addNGOEvent            = useDataStore(s => s.addNGOEvent)
  const updateNGOEvent         = useDataStore(s => s.updateNGOEvent)
  const deleteNGOEvent         = useDataStore(s => s.deleteNGOEvent)
  const campaigns              = useDataStore(s => s.campaigns)
  const campaignRegistrations  = useDataStore(s => s.campaignRegistrations)
  const addCampaign            = useDataStore(s => s.addCampaign)
  const updateCampaign         = useDataStore(s => s.updateCampaign)
  const user   = useAuthStore(s => s.user)
  const tenant = useAuthStore(s => s.tenant)
  const access = getAccess(user?.role, 'events')

  const [search, setSearch]           = useState('')
  const [statusFilter, setStatusFilter] = useState<NGOEvent['status'] | 'all'>('all')
  const [selected, setSelected]       = useState<NGOEvent | null>(null)
  const [panelMode, setPanelMode]     = useState<PanelMode>(null)
  const [form, setForm]               = useState(blank())
  const [copied, setCopied]           = useState(false)
  const [regSearch, setRegSearch]     = useState('')
  const [resetConfirm, setResetConfirm] = useState(false)

  const statusCounts = useMemo(() => {
    const c = { all: ngoEvents.length, upcoming: 0, ongoing: 0, completed: 0, cancelled: 0 }
    ngoEvents.forEach(e => { c[e.status]++ })
    return c
  }, [ngoEvents])

  const sortedEvents = useMemo(() => {
    const order: Record<NGOEvent['status'], number> = { upcoming: 0, ongoing: 1, completed: 2, cancelled: 3 }
    return ngoEvents
      .filter(e => {
        const ms = e.title.toLowerCase().includes(search.toLowerCase()) ||
          e.venue.toLowerCase().includes(search.toLowerCase()) ||
          e.district.toLowerCase().includes(search.toLowerCase())
        return ms && (statusFilter === 'all' || e.status === statusFilter)
      })
      .sort((a, b) => {
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status]
        return new Date(a.date).getTime() - new Date(b.date).getTime()
      })
  }, [ngoEvents, search, statusFilter])

  const totalBudget     = useMemo(() => ngoEvents.reduce((s, e) => s + e.budget, 0), [ngoEvents])
  const totalRegistered = useMemo(() => ngoEvents.reduce((s, e) => s + e.registered, 0), [ngoEvents])

  // Campaign linked to the selected event (via registrationSlug)
  const linkedCampaign = useMemo(() => {
    if (!selected?.registrationSlug) return null
    return campaigns.find(c => c.slug === selected.registrationSlug) ?? null
  }, [selected, campaigns])

  const registrations = useMemo(() => {
    if (!linkedCampaign) return []
    const q = regSearch.toLowerCase()
    return campaignRegistrations
      .filter(r => r.campaignId === linkedCampaign.id)
      .filter(r => !q || Object.values(r.responses).some(v => v.toLowerCase().includes(q)))
  }, [linkedCampaign, campaignRegistrations, regSearch])

  const registrationUrl = linkedCampaign ? `${window.location.origin}/r/${linkedCampaign.slug}` : ''

  // Auto-patch old campaigns that are missing tenantName or the Notes field
  useEffect(() => {
    if (!linkedCampaign) return
    const patches: Partial<typeof linkedCampaign> = {}
    if (!linkedCampaign.tenantName && tenant?.name) {
      patches.tenantName = tenant.name
    }
    if (!linkedCampaign.fields.some(f => f.id === 'notes')) {
      patches.fields = [
        ...linkedCampaign.fields,
        { id: 'notes', label: 'Notes / Message', type: 'textarea' as const, required: false, placeholder: 'Any special requirements or message…' },
      ]
    }
    if (Object.keys(patches).length > 0) {
      updateCampaign(linkedCampaign.id, patches)
    }
  }, [linkedCampaign?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  function generateLink() {
    if (!selected) return
    const campaign = addCampaign({
      tenantId: tenant?.id ?? '',
      tenantName: tenant?.name,
      tenantLogo: (tenant as { logo?: string })?.logo,
      ownerEmail: (tenant as { ownerEmail?: string })?.ownerEmail,
      title: selected.title,
      description: selected.description || `Register for ${selected.title}`,
      eventDate: selected.date,
      location: [selected.venue, selected.district].filter(Boolean).join(', '),
      status: 'active',
      fields: DEFAULT_REG_FIELDS,
    })
    updateNGOEvent(selected.id, { registrationSlug: campaign.slug })
    setSelected(ev => ev ? { ...ev, registrationSlug: campaign.slug } : null)
  }

  function copyLink() {
    navigator.clipboard.writeText(registrationUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function toggleCampaignStatus() {
    if (!linkedCampaign) return
    const next = linkedCampaign.status === 'active' ? 'closed' : 'active'
    updateCampaign(linkedCampaign.id, { status: next })
  }

  function resetLink() {
    if (!selected || !linkedCampaign) return
    const newSlug = Array.from({ length: 12 }, () =>
      'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]
    ).join('')
    updateCampaign(linkedCampaign.id, { slug: newSlug, status: 'active' })
    updateNGOEvent(selected.id, { registrationSlug: newSlug })
    setSelected(ev => ev ? { ...ev, registrationSlug: newSlug } : null)
    setResetConfirm(false)
  }

  function openPanel(mode: PanelMode, evt?: NGOEvent) {
    setForm(mode === 'edit' && evt
      ? { title: evt.title, type: evt.type, date: evt.date, venue: evt.venue, district: evt.district, capacity: evt.capacity, registered: evt.registered, status: evt.status, budget: evt.budget, description: evt.description }
      : blank())
    setPanelMode(mode)
  }

  function closePanel() { setPanelMode(null) }

  function submit(ev: React.FormEvent) {
    ev.preventDefault()
    if (panelMode === 'edit' && selected) {
      updateNGOEvent(selected.id, form)
      setSelected(s => s ? { ...s, ...form } : null)
    } else {
      addNGOEvent(form)
    }
    closePanel()
  }

  function del(id: string) {
    if (window.confirm('Delete this campaign?')) {
      deleteNGOEvent(id)
      if (selected?.id === id) setSelected(null)
    }
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  const pct = selected && selected.capacity > 0
    ? Math.round(((linkedCampaign ? registrations.length : selected.registered) / selected.capacity) * 100)
    : 0

  const regCount = linkedCampaign
    ? campaignRegistrations.filter(r => r.campaignId === linkedCampaign.id).length
    : selected?.registered ?? 0

  return (
    <>
    <div className="flex -mx-5 -my-4 overflow-hidden" style={{ height: 'calc(100vh - 3.5rem)' }}>

      {/* ── LEFT: Campaign list ────────────────────────────────────────────── */}
      <div className="w-64 shrink-0 flex flex-col border-r border-slate-200 bg-white overflow-hidden">

        <div className="px-3 pt-3 pb-2 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search campaigns…"
              className="w-full h-8 pl-8 pr-3 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>

        <div className="px-3 pb-2 flex flex-wrap gap-1 flex-shrink-0">
          {([
            { key: 'all'      , label: 'All'      , dot: 'bg-slate-500'   },
            { key: 'upcoming' , label: 'Upcoming' , dot: 'bg-indigo-400'  },
            { key: 'ongoing'  , label: 'Active'   , dot: 'bg-sky-400'     },
            { key: 'completed', label: 'Done'     , dot: 'bg-emerald-400' },
            { key: 'cancelled', label: 'Cancelled', dot: 'bg-slate-300'   },
          ] as const).map(f => (
            <button key={f.key} onClick={() => setStatusFilter(f.key)}
              className={`h-5 px-2 rounded-full text-[9px] font-bold transition-colors flex items-center gap-1 ${
                statusFilter === f.key ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${f.dot}`} />
              {f.label} {statusCounts[f.key]}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {sortedEvents.length === 0 && (
            <div className="px-3 py-8 text-center">
              <CalendarRange className="w-6 h-6 mx-auto mb-1 text-slate-300" />
              <p className="text-xs text-slate-400">No campaigns found</p>
            </div>
          )}
          {sortedEvents.map(e => {
            const regsForEvent = e.registrationSlug
              ? campaignRegistrations.filter(r => {
                  const c = campaigns.find(x => x.slug === e.registrationSlug)
                  return c && r.campaignId === c.id
                }).length
              : null
            return (
              <button key={e.id} onClick={() => { setSelected(e); setPanelMode(null); setRegSearch('') }}
                className={`w-full text-left flex items-start gap-2.5 px-3 py-2.5 border-b border-slate-50 transition-colors ${
                  selected?.id === e.id ? 'bg-indigo-50 border-l-2 border-l-indigo-500' : 'hover:bg-slate-50'
                }`}>
                <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${STATUS_DOT[e.status]}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800 truncate leading-snug">{e.title}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{formatDate(e.date)}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded-full ${TYPE_COLORS[e.type]}`}>
                      {TYPE_LABELS[e.type]}
                    </span>
                    {e.registrationSlug && (
                      <span className="inline-flex items-center gap-0.5 text-[9px] text-indigo-500 font-semibold">
                        <Link2 className="w-2.5 h-2.5" />
                        {regsForEvent !== null ? `${regsForEvent} reg` : 'linked'}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── CENTER: Campaign detail ────────────────────────────────────────── */}
      <div className="flex-1 bg-[#f0f2f5] flex flex-col overflow-hidden">
        {!selected ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <CalendarRange className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-medium text-slate-500">Select a campaign</p>
              <p className="text-xs text-slate-400 mt-1">Click from the list to view details</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">

            {/* Header card */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${TYPE_COLORS[selected.type]}`}>
                      {TYPE_LABELS[selected.type]}
                    </span>
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${STATUS_COLORS[selected.status]}`}>
                      {selected.status}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 leading-snug">{selected.title}</h2>
                </div>
                {(access.edit || access.delete) && (
                  <div className="flex items-center gap-1 shrink-0">
                    {access.edit && (
                      <button onClick={() => openPanel('edit', selected)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                    {access.delete && (
                      <button onClick={() => del(selected.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                  <CalendarDays className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{formatDate(selected.date)}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <IndianRupee className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Budget: <strong className="text-slate-800">{formatCurrency(selected.budget)}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">{selected.venue}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Users className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{selected.district}</span>
                </div>
              </div>
            </div>

            {/* ── Public Registration Link ──────────────────────────────────── */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
                  <UserPlus className="w-4 h-4 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Public Registration</h3>
                  <p className="text-[10px] text-slate-400">
                    {linkedCampaign ? 'Share this link — anyone can register' : 'Generate a unique link for public registration'}
                  </p>
                </div>
              </div>

              {!linkedCampaign ? (
                <button
                  onClick={generateLink}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
                >
                  <Link2 className="w-4 h-4" />
                  Generate Registration Link
                </button>
              ) : (
                <div className="space-y-3">
                  {/* URL bar */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-mono text-[11px] text-indigo-600 truncate">
                      {registrationUrl}
                    </div>
                    <button onClick={copyLink}
                      className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                        copied ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}>
                      {copied ? <><Check className="w-3.5 h-3.5" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
                    </button>
                    <a href={`/r/${linkedCampaign.slug}`} target="_blank" rel="noreferrer"
                      className="p-2.5 rounded-xl border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-colors"
                      title="Open form in new tab">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>

                  {/* Share instructions */}
                  <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
                    <Send className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-amber-700 leading-relaxed">
                      Share this link via WhatsApp, email, or SMS. Anyone who clicks it can fill in their details and register.
                    </p>
                  </div>

                  {/* Close / Reset actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={toggleCampaignStatus}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                        linkedCampaign.status === 'active'
                          ? 'border-rose-200 text-rose-600 bg-rose-50 hover:bg-rose-100'
                          : 'border-emerald-200 text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                      }`}
                    >
                      {linkedCampaign.status === 'active'
                        ? <><Lock className="w-3.5 h-3.5" /> Close Registration</>
                        : <><Unlock className="w-3.5 h-3.5" /> Reopen Registration</>
                      }
                    </button>
                    <button
                      onClick={() => setResetConfirm(true)}
                      title="Generate a new link — old link stops working"
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-amber-200 text-amber-600 bg-amber-50 hover:bg-amber-100 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset Link
                    </button>
                  </div>

                  {/* Form fields preview */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-400 font-medium">Form collects:</span>
                    {linkedCampaign.fields.map(f => (
                      <span key={f.id} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                        {f.label}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Registration capacity */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-700">Registrations</h3>
                {linkedCampaign && (
                  <span className="text-xs text-indigo-600 font-semibold">{regCount} via link</span>
                )}
              </div>
              <div className="flex items-end justify-between mb-2">
                <div>
                  <p className="text-3xl font-bold text-slate-900 tabular-nums">{regCount}</p>
                  <p className="text-xs text-slate-400 mt-0.5">registered of {selected.capacity} capacity</p>
                </div>
                <p className="text-sm font-semibold text-indigo-600">{Math.min(100, pct)}% full</p>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${Math.min(100, pct)}%` }} />
              </div>
              <div className="flex justify-between mt-1.5 text-xs text-slate-400">
                <span>0</span>
                <span>{selected.capacity} seats</span>
              </div>
            </div>

            {/* Description */}
            {selected.description && (
              <div className="bg-white rounded-2xl p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Description</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{selected.description}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── RIGHT: Registrations list | Overview | Add/Edit form ──────────── */}
      <div className="w-80 shrink-0 flex flex-col border-l border-slate-200 bg-white overflow-hidden">

        {/* Panel header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 flex-shrink-0">
          {panelMode ? (
            <>
              <h3 className="text-sm font-semibold text-slate-800">
                {panelMode === 'add' ? 'Add Campaign' : 'Edit Campaign'}
              </h3>
              <button onClick={closePanel}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </>
          ) : selected && linkedCampaign ? (
            <>
              <div>
                <h3 className="text-sm font-semibold text-slate-800">Registrations</h3>
                <p className="text-[10px] text-slate-400">{campaignRegistrations.filter(r => r.campaignId === linkedCampaign.id).length} total</p>
              </div>
              <button
                onClick={() => exportCSV(selected.title, campaignRegistrations.filter(r => r.campaignId === linkedCampaign.id))}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Export
              </button>
            </>
          ) : (
            <>
              <h3 className="text-sm font-semibold text-slate-800">Overview</h3>
              {access.add && (
                <button onClick={() => openPanel('add')}
                  className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>

        {/* ── Registrations list (event selected + has link) ── */}
        {!panelMode && selected && linkedCampaign && (
          <>
            <div className="px-3 py-2 border-b border-slate-100">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  value={regSearch} onChange={e => setRegSearch(e.target.value)}
                  placeholder="Search by name, email…"
                  className="w-full h-8 pl-8 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {registrations.length === 0 ? (
                <div className="py-14 text-center">
                  <Users className="w-8 h-8 mx-auto text-slate-200 mb-2" />
                  <p className="text-xs text-slate-400">
                    {regSearch ? 'No results found' : 'No registrations yet'}
                  </p>
                  {!regSearch && (
                    <p className="text-[10px] text-slate-300 mt-1 px-4">
                      Share the registration link to start collecting sign-ups
                    </p>
                  )}
                </div>
              ) : (
                registrations.map((reg, idx) => (
                  <div key={reg.id} className="px-4 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 text-[11px] font-bold flex items-center justify-center shrink-0">
                        {(reg.responses['name'] ?? '?').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {reg.responses['name'] ?? '—'}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">
                          {reg.responses['email'] ?? ''}
                        </p>
                      </div>
                      <span className="text-[9px] text-slate-300 shrink-0">#{idx + 1}</span>
                    </div>
                    {reg.responses['phone'] && (
                      <p className="text-[10px] text-slate-500 pl-9">{reg.responses['phone']}</p>
                    )}
                    {/* Any extra fields */}
                    {linkedCampaign.fields
                      .filter(f => !['name', 'email', 'phone'].includes(f.id) && reg.responses[f.id])
                      .map(f => (
                        <p key={f.id} className="text-[10px] text-slate-400 pl-9 mt-0.5">
                          <span className="font-medium">{f.label}:</span> {reg.responses[f.id]}
                        </p>
                      ))
                    }
                    <p className="text-[9px] text-slate-300 pl-9 mt-1">
                      {new Date(reg.submittedAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* ── Overview (no event selected OR event without link) ── */}
        {!panelMode && (!selected || !linkedCampaign) && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Upcoming',  value: statusCounts.upcoming,  color: 'text-indigo-600' },
                { label: 'Active',    value: statusCounts.ongoing,   color: 'text-sky-600'    },
                { label: 'Completed', value: statusCounts.completed, color: 'text-emerald-600'},
                { label: 'Campaigns', value: statusCounts.all,       color: 'text-slate-700'  },
              ].map(s => (
                <div key={s.label} className="bg-slate-50 rounded-xl p-3 text-center">
                  <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="bg-indigo-50 rounded-xl px-4 py-3 text-center">
                <p className="text-2xl font-bold text-indigo-700 tabular-nums">{totalRegistered.toLocaleString()}</p>
                <p className="text-xs text-indigo-500 mt-0.5">Total Participants</p>
              </div>
              <div className="bg-emerald-50 rounded-xl px-4 py-3 text-center">
                <p className="text-lg font-bold text-emerald-700">{formatCurrency(totalBudget)}</p>
                <p className="text-xs text-emerald-500 mt-0.5">Total Budget</p>
              </div>
            </div>

            {/* Generate link prompt if event selected but no link yet */}
            {selected && !linkedCampaign && (
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 text-center">
                <Link2 className="w-6 h-6 mx-auto text-indigo-400 mb-2" />
                <p className="text-xs font-semibold text-indigo-800 mb-1">No registration link yet</p>
                <p className="text-[10px] text-indigo-500 mb-3">
                  Click "Generate Registration Link" in the center panel to create a shareable public form.
                </p>
                <button onClick={generateLink}
                  className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" /> Generate Link
                </button>
              </div>
            )}

            {statusCounts.upcoming > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Next Up</p>
                <div className="space-y-2">
                  {ngoEvents
                    .filter(e => e.status === 'upcoming')
                    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                    .slice(0, 5)
                    .map(e => (
                      <button key={e.id} onClick={() => { setSelected(e); setRegSearch('') }}
                        className="w-full text-left px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50 transition-colors">
                        <p className="text-xs font-semibold text-slate-800 truncate">{e.title}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{formatDate(e.date)} · {e.venue}</p>
                        {e.registrationSlug && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] text-indigo-500 font-semibold mt-0.5">
                            <Link2 className="w-2.5 h-2.5" /> Link active
                          </span>
                        )}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Add / Edit form ── */}
        {panelMode && (
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <form onSubmit={submit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Title *</label>
                <input required value={form.title} onChange={e => upd('title', e.target.value)} className={inp} placeholder="Campaign title" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">Type</label>
                  <select value={form.type} onChange={e => upd('type', e.target.value as NGOEvent['type'])} className={inp}>
                    {TYPE_OPTS.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">Status</label>
                  <select value={form.status} onChange={e => upd('status', e.target.value as NGOEvent['status'])} className={inp}>
                    {STATUS_OPTS.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Date *</label>
                <input required type="date" value={form.date} onChange={e => upd('date', e.target.value)} className={inp} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Venue *</label>
                <input required value={form.venue} onChange={e => upd('venue', e.target.value)} className={inp} placeholder="Venue name" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">District</label>
                <input value={form.district} onChange={e => upd('district', e.target.value)} className={inp} placeholder="District" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">Capacity</label>
                  <input type="number" min={0} value={form.capacity} onChange={e => upd('capacity', Number(e.target.value))} className={inp} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">Registered</label>
                  <input type="number" min={0} value={form.registered} onChange={e => upd('registered', Number(e.target.value))} className={inp} />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Budget (₹)</label>
                <input type="number" min={0} value={form.budget} onChange={e => upd('budget', Number(e.target.value))} className={inp} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Description</label>
                <textarea rows={3} value={form.description} onChange={e => upd('description', e.target.value)} className={ta} placeholder="Campaign description…" />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit"
                  className="flex-1 h-9 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors">
                  {panelMode === 'edit' ? 'Save Changes' : 'Add Campaign'}
                </button>
                <button type="button" onClick={closePanel}
                  className="h-9 px-3 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>

    {/* ── Reset Link Confirmation ─────────────────────────────────────── */}
    {resetConfirm && (
      <>
        <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setResetConfirm(false)} />
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                <RotateCcw className="w-5 h-5 text-amber-600" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Reset Registration Link?</h3>
            </div>
            <p className="text-sm text-slate-500 mb-5 leading-relaxed">
              A brand-new unique link will be generated. The <strong className="text-slate-700">old link stops working immediately</strong> — anyone who visits it will see "not found". Existing registrations are preserved.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setResetConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={resetLink}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors"
              >
                <RotateCcw className="w-4 h-4" /> Reset Link
              </button>
            </div>
          </div>
        </div>
      </>
    )}
    </>
  )
}
