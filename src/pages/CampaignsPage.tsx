import { useState, useMemo } from 'react'
import {
  Plus, Search, Link2, Copy, Check, Users, Calendar, MapPin,
  Edit2, Trash2, Download, ExternalLink, X, GripVertical, Globe,
  Clock, FileText, Lock, Unlock, RotateCcw,
} from 'lucide-react'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { cn, randomId } from '@/lib/utils'
import type { Campaign, CampaignField, CampaignRegistration } from '@/types'

// ─── Helpers ─────────────────────────────────────────────────────────────────


const DEFAULT_FIELDS: CampaignField[] = [
  { id: 'name',  label: 'Full Name',       type: 'text',     required: true,  placeholder: 'Enter your full name' },
  { id: 'email', label: 'Email Address',   type: 'email',    required: true,  placeholder: 'you@example.com' },
  { id: 'phone', label: 'Phone Number',    type: 'phone',    required: false, placeholder: '+91 99999 99999' },
  { id: 'notes', label: 'Notes / Message', type: 'textarea', required: false, placeholder: 'Any special requirements or message…' },
]

function slug2url(slug: string): string {
  return `${window.location.origin}/r/${slug}`
}

function exportCSV(campaign: Campaign, registrations: CampaignRegistration[]) {
  const headers = campaign.fields.map(f => f.label)
  const rows = registrations.map(r =>
    campaign.fields.map(f => {
      const v = r.responses[f.id] ?? ''
      return `"${v.replace(/"/g, '""')}"`
    }).join(',')
  )
  const csv = [headers.map(h => `"${h}"`).join(','), ...rows].join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${campaign.title.replace(/[^a-z0-9]/gi, '-')}-registrations.csv`
  document.body.appendChild(a); a.click(); document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const STATUS_STYLE: Record<Campaign['status'], string> = {
  active:  'bg-emerald-100 text-emerald-700',
  draft:   'bg-slate-100   text-slate-500',
  closed:  'bg-rose-100    text-rose-600',
}

export const CAMPAIGN_COLORS: { key: string; label: string; gradient: string; btn: string; ring: string }[] = [
  { key: 'indigo',  label: 'Indigo',  gradient: 'from-indigo-600 via-indigo-700 to-violet-700',   btn: 'bg-indigo-600 hover:bg-indigo-700',   ring: 'ring-indigo-500'  },
  { key: 'rose',    label: 'Rose',    gradient: 'from-rose-500 via-rose-600 to-pink-700',           btn: 'bg-rose-600 hover:bg-rose-700',       ring: 'ring-rose-500'    },
  { key: 'emerald', label: 'Emerald', gradient: 'from-emerald-600 via-emerald-700 to-teal-700',    btn: 'bg-emerald-600 hover:bg-emerald-700', ring: 'ring-emerald-500' },
  { key: 'sky',     label: 'Sky',     gradient: 'from-sky-500 via-sky-600 to-blue-700',             btn: 'bg-sky-600 hover:bg-sky-700',         ring: 'ring-sky-500'     },
  { key: 'amber',   label: 'Amber',   gradient: 'from-amber-500 via-amber-600 to-orange-600',       btn: 'bg-amber-600 hover:bg-amber-700',     ring: 'ring-amber-500'   },
  { key: 'violet',  label: 'Violet',  gradient: 'from-violet-600 via-violet-700 to-purple-800',    btn: 'bg-violet-600 hover:bg-violet-700',   ring: 'ring-violet-500'  },
]

export function getCampaignColor(key?: string) {
  return CAMPAIGN_COLORS.find(c => c.key === key) ?? CAMPAIGN_COLORS[0]
}

// ─── Field type options ───────────────────────────────────────────────────────

const FIELD_TYPES: { value: CampaignField['type']; label: string }[] = [
  { value: 'text',     label: 'Short text' },
  { value: 'textarea', label: 'Long text' },
  { value: 'email',    label: 'Email' },
  { value: 'phone',    label: 'Phone' },
  { value: 'number',   label: 'Number' },
  { value: 'select',   label: 'Dropdown' },
]

// ─── CampaignsPage ────────────────────────────────────────────────────────────

export function CampaignsPage() {
  const tenant = useAuthStore(s => s.tenant)
  const campaigns = useDataStore(s => s.campaigns)
  const campaignRegistrations = useDataStore(s => s.campaignRegistrations)
  const ngoEvents = useDataStore(s => s.ngoEvents)
  const addCampaign = useDataStore(s => s.addCampaign)
  const updateCampaign = useDataStore(s => s.updateCampaign)
  const updateNGOEvent = useDataStore(s => s.updateNGOEvent)
  const deleteCampaign = useDataStore(s => s.deleteCampaign)

  const [selected, setSelected] = useState<Campaign | null>(null)
  const [search, setSearch] = useState('')
  const [regSearch, setRegSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [copied, setCopied] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [resetConfirm, setResetConfirm] = useState(false)

  // Tenant campaigns
  const tenantId = tenant?.id ?? ''
  const myCampaigns = useMemo(() =>
    campaigns.filter(c => c.tenantId === tenantId),
    [campaigns, tenantId]
  )

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return myCampaigns.filter(c =>
      c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
    )
  }, [myCampaigns, search])

  const selectedRegs = useMemo(() => {
    if (!selected) return []
    const q = regSearch.toLowerCase()
    return campaignRegistrations
      .filter(r => r.campaignId === selected.id)
      .filter(r => {
        if (!q) return true
        return Object.values(r.responses).some(v => v.toLowerCase().includes(q))
      })
  }, [selected, campaignRegistrations, regSearch])

  function copyLink() {
    if (!selected) return
    navigator.clipboard.writeText(slug2url(selected.slug))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function toggleStatus(c: Campaign) {
    const next = c.status === 'active' ? 'closed' : 'active'
    updateCampaign(c.id, { status: next })
    if (selected?.id === c.id) setSelected({ ...c, status: next })
  }

  function resetLink() {
    if (!selected) return
    const newSlug = Array.from({ length: 12 }, () =>
      'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]
    ).join('')
    updateCampaign(selected.id, { slug: newSlug, status: 'active' })
    // Also update any linked NGO event that references the old slug
    ngoEvents
      .filter(e => e.registrationSlug === selected.slug)
      .forEach(e => updateNGOEvent(e.id, { registrationSlug: newSlug }))
    setSelected({ ...selected, slug: newSlug, status: 'active' })
    setResetConfirm(false)
  }

  function handleDelete(id: string) {
    deleteCampaign(id)
    if (selected?.id === id) setSelected(null)
    setDeleteConfirm(null)
  }

  return (
    <div className="flex -mx-5 -my-4 overflow-hidden" style={{ height: 'calc(100vh - 3.5rem)' }}>

      {/* ── LEFT: Campaign List ───────────────────────────────────────────── */}
      <div className="w-72 border-r border-slate-200 flex flex-col bg-white shrink-0">
        <div className="px-4 pt-4 pb-3 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Campaigns</h2>
            <p className="text-[10px] text-slate-400 mt-0.5">{myCampaigns.length} total</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>

        <div className="px-3 py-2 border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search campaigns…"
              className="w-full h-8 pl-8 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <Globe className="w-8 h-8 mx-auto text-slate-200 mb-2" />
              <p className="text-xs text-slate-400">{search ? 'No campaigns found' : 'No campaigns yet'}</p>
              {!search && (
                <button onClick={() => setShowCreate(true)} className="mt-2 text-xs text-indigo-500 hover:underline">
                  Create your first campaign
                </button>
              )}
            </div>
          )}
          {filtered.map(c => {
            const regsCount = campaignRegistrations.filter(r => r.campaignId === c.id).length
            return (
              <button
                key={c.id}
                onClick={() => { setSelected(c); setRegSearch('') }}
                className={cn(
                  'w-full text-left px-4 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors group',
                  selected?.id === c.id && 'bg-indigo-50 border-l-2 border-l-indigo-500'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-900 truncate">{c.title}</p>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">{c.description}</p>
                  </div>
                  <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 mt-0.5', STATUS_STYLE[c.status])}>
                    {c.status}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-400">
                  <span className="flex items-center gap-1"><Users className="w-3 h-3" />{regsCount} registered</span>
                  {c.eventDate && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{c.eventDate}</span>}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── CENTER: Campaign Detail ───────────────────────────────────────── */}
      <div className="flex-1 flex flex-col border-r border-slate-200 bg-white overflow-y-auto">
        {!selected ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <Globe className="w-12 h-12 text-slate-200 mb-3" />
            <p className="text-sm font-semibold text-slate-400">Select a campaign</p>
            <p className="text-xs text-slate-300 mt-1">or create a new one to get started</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="px-6 pt-5 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-bold text-slate-900">{selected.title}</h2>
                  <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', STATUS_STYLE[selected.status])}>
                    {selected.status}
                  </span>
                </div>
                <p className="text-sm text-slate-500 mt-1">{selected.description}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => setShowEdit(true)}
                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="Edit campaign"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(selected.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="Delete campaign"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Info row */}
            <div className="px-6 py-3 border-b border-slate-100 flex items-center gap-6 text-xs text-slate-500 flex-wrap">
              {selected.eventDate && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                  Event date: <strong className="text-slate-700">{selected.eventDate}</strong>
                </span>
              )}
              {selected.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  <strong className="text-slate-700">{selected.location}</strong>
                </span>
              )}
              {selected.closesAt && (
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  Closes: <strong className="text-slate-700">{selected.closesAt}</strong>
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                Created: <strong className="text-slate-700">{selected.createdAt}</strong>
              </span>
            </div>

            {/* Share link */}
            <div className="px-6 py-5 border-b border-slate-100 space-y-3">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-indigo-500" />
                <p className="text-xs font-semibold text-slate-700">Public Registration Link</p>
              </div>

              {/* URL + copy + open */}
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-mono text-[11px] text-indigo-600 truncate">
                  {slug2url(selected.slug)}
                </div>
                <button
                  onClick={copyLink}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all shrink-0',
                    copied
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  )}
                >
                  {copied ? <><Check className="w-3.5 h-3.5" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
                </button>
                <a
                  href={`/r/${selected.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-colors"
                  title="Open registration form"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              {/* Close / Reset actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleStatus(selected)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                    selected.status === 'active'
                      ? 'border-rose-200 text-rose-600 bg-rose-50 hover:bg-rose-100'
                      : 'border-emerald-200 text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                  }`}
                >
                  {selected.status === 'active'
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

              <p className="text-[10px] text-slate-400">
                Share this link publicly — anyone with the link can register.
              </p>
            </div>

            {/* Fields preview */}
            <div className="px-6 py-5">
              <p className="text-xs font-semibold text-slate-700 mb-3">Form Fields ({selected.fields.length})</p>
              <div className="space-y-2">
                {selected.fields.map((f, i) => (
                  <div key={f.id} className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-400 w-4 shrink-0">{i + 1}</span>
                    <p className="text-xs font-medium text-slate-700 flex-1">{f.label}</p>
                    <span className="text-[9px] text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-200">{f.type}</span>
                    {f.required && <span className="text-[9px] text-rose-500 font-semibold">required</span>}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* ── RIGHT: Registrations ─────────────────────────────────────────── */}
      <div className="w-96 flex flex-col bg-white overflow-hidden shrink-0">
        <div className="px-4 pt-4 pb-3 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Registrations</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {selected ? `${selectedRegs.length} total` : 'Select a campaign'}
            </p>
          </div>
          {selected && selectedRegs.length > 0 && (
            <button
              onClick={() => exportCSV(selected, selectedRegs)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          )}
        </div>

        {selected && (
          <div className="px-3 py-2 border-b border-slate-100">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                value={regSearch} onChange={e => setRegSearch(e.target.value)}
                placeholder="Search registrations…"
                className="w-full h-8 pl-8 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          {!selected ? (
            <div className="py-16 text-center text-xs text-slate-300">Select a campaign to view registrations</div>
          ) : selectedRegs.length === 0 ? (
            <div className="py-16 text-center">
              <Users className="w-8 h-8 mx-auto text-slate-200 mb-2" />
              <p className="text-xs text-slate-400">{regSearch ? 'No results' : 'No registrations yet'}</p>
              {!regSearch && selected.status === 'active' && (
                <p className="text-[10px] text-slate-300 mt-1">Share the link to start collecting registrations</p>
              )}
            </div>
          ) : (
            <div>
              {selectedRegs.map((reg, idx) => {
                const nameField = selected.fields.find(f => f.type === 'text' && f.id === 'name') ?? selected.fields[0]
                const emailField = selected.fields.find(f => f.type === 'email')
                const phoneField = selected.fields.find(f => f.type === 'phone')
                const name  = nameField  ? (reg.responses[nameField.id]  ?? '—') : '—'
                const email = emailField ? (reg.responses[emailField.id] ?? '')  : ''
                const phone = phoneField ? (reg.responses[phoneField.id] ?? '')  : ''
                return (
                  <div key={reg.id} className="px-4 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 text-[11px] font-bold flex items-center justify-center shrink-0">
                        {name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-800 truncate">{name}</p>
                        {email && <p className="text-[10px] text-slate-400 truncate">{email}</p>}
                      </div>
                      <span className="text-[9px] text-slate-300 shrink-0">#{idx + 1}</span>
                    </div>
                    {phone && <p className="text-[10px] text-slate-500 pl-9">{phone}</p>}
                    {/* Extra responses */}
                    {selected.fields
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
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Create Campaign Modal ─────────────────────────────────────────── */}
      {showCreate && (
        <CampaignModal
          onClose={() => setShowCreate(false)}
          onSave={(data) => {
            const c = addCampaign({
              ...data, tenantId,
              tenantName: tenant?.name,
              tenantLogo: (tenant as { logo?: string })?.logo,
              ownerEmail: (tenant as { ownerEmail?: string })?.ownerEmail,
            })
            setSelected(c)
            setShowCreate(false)
          }}
        />
      )}

      {/* ── Edit Campaign Modal ───────────────────────────────────────────── */}
      {showEdit && selected && (
        <CampaignModal
          initial={selected}
          onClose={() => setShowEdit(false)}
          onSave={(data) => {
            updateCampaign(selected.id, data)
            setSelected({ ...selected, ...data })
            setShowEdit(false)
          }}
        />
      )}

      {/* ── Reset Link Confirm ───────────────────────────────────────────── */}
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

      {/* ── Delete Confirm ────────────────────────────────────────────────── */}
      {deleteConfirm && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setDeleteConfirm(null)} />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
              <h3 className="text-base font-bold text-slate-900 mb-1">Delete Campaign?</h3>
              <p className="text-sm text-slate-500 mb-5">
                All registrations for this campaign will also be deleted. This cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
                  Cancel
                </button>
                <button onClick={() => handleDelete(deleteConfirm)}
                  className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors">
                  Delete
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ─── CampaignModal ────────────────────────────────────────────────────────────

interface ModalProps {
  initial?: Campaign
  onClose: () => void
  onSave: (data: Omit<Campaign, 'id' | 'slug' | 'createdAt' | 'tenantId'>) => void
}

function CampaignModal({ initial, onClose, onSave }: ModalProps) {
  const [title, setTitle]       = useState(initial?.title ?? '')
  const [desc, setDesc]         = useState(initial?.description ?? '')
  const [eventDate, setDate]    = useState(initial?.eventDate ?? '')
  const [location, setLocation] = useState(initial?.location ?? '')
  const [closesAt, setClosesAt] = useState(initial?.closesAt ?? '')
  const [status, setStatus]     = useState<Campaign['status']>(initial?.status ?? 'active')
  const [color, setColor]       = useState(initial?.color ?? 'indigo')
  const [fields, setFields]     = useState<CampaignField[]>(initial?.fields ?? [...DEFAULT_FIELDS])
  const [newFieldLabel, setNewFieldLabel] = useState('')
  const [newFieldType, setNewFieldType]   = useState<CampaignField['type']>('text')

  const isEdit = !!initial

  function addField() {
    if (!newFieldLabel.trim()) return
    setFields(f => [...f, {
      id: randomId(),
      label: newFieldLabel.trim(),
      type: newFieldType,
      required: false,
      placeholder: '',
      options: newFieldType === 'select' ? ['Option 1', 'Option 2'] : undefined,
    }])
    setNewFieldLabel('')
  }

  function removeField(id: string) {
    setFields(f => f.filter(x => x.id !== id))
  }

  function toggleRequired(id: string) {
    setFields(f => f.map(x => x.id === id ? { ...x, required: !x.required } : x))
  }

  function updateFieldLabel(id: string, label: string) {
    setFields(f => f.map(x => x.id === id ? { ...x, label } : x))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    onSave({ title: title.trim(), description: desc.trim(), eventDate: eventDate || undefined, location: location.trim() || undefined, closesAt: closesAt || undefined, status, color, fields })
  }

  const inp = 'w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition'

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
            <h3 className="text-base font-bold text-slate-900">
              {isEdit ? 'Edit Campaign' : 'New Campaign'}
            </h3>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
            <div className="px-6 py-5 space-y-4">

              {/* Title */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Campaign Title <span className="text-rose-500">*</span></label>
                <input value={title} onChange={e => setTitle(e.target.value)} required placeholder="e.g. Annual Blood Donation Camp 2026" className={inp} />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Description</label>
                <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={2}
                  placeholder="Brief description shown on the registration form…"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none transition" />
              </div>

              {/* Color theme */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">Form Colour Theme</label>
                <div className="flex items-center gap-2 flex-wrap">
                  {CAMPAIGN_COLORS.map(c => (
                    <button
                      key={c.key}
                      type="button"
                      title={c.label}
                      onClick={() => setColor(c.key)}
                      className={cn(
                        `w-7 h-7 rounded-full bg-gradient-to-br ${c.gradient} transition-all`,
                        color === c.key ? `ring-2 ring-offset-2 ${c.ring} scale-110` : 'opacity-70 hover:opacity-100'
                      )}
                    />
                  ))}
                </div>
              </div>

              {/* Date + Location */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Event Date</label>
                  <input type="date" value={eventDate} onChange={e => setDate(e.target.value)} className={inp} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Location</label>
                  <input value={location} onChange={e => setLocation(e.target.value)} placeholder="Venue / City" className={inp} />
                </div>
              </div>

              {/* Closes at + Status */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Registration Closes</label>
                  <input type="date" value={closesAt} onChange={e => setClosesAt(e.target.value)} className={inp} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Status</label>
                  <select value={status} onChange={e => setStatus(e.target.value as Campaign['status'])} className={inp}>
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              {/* Form fields */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Registration Form Fields</label>
                  <span className="text-[10px] text-slate-400">{fields.length} fields</span>
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {fields.map((f, i) => (
                    <div key={f.id} className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-100 group">
                      <GripVertical className="w-3 h-3 text-slate-300 shrink-0" />
                      <span className="text-[10px] text-slate-400 w-4 shrink-0">{i + 1}</span>
                      <input
                        value={f.label}
                        onChange={e => updateFieldLabel(f.id, e.target.value)}
                        className="flex-1 bg-transparent text-xs font-medium text-slate-700 focus:outline-none min-w-0"
                      />
                      <span className="text-[9px] text-slate-400 bg-white px-1 py-0.5 rounded border border-slate-200 shrink-0">{f.type}</span>
                      <button type="button" onClick={() => toggleRequired(f.id)}
                        className={cn('text-[9px] font-semibold shrink-0 transition-colors', f.required ? 'text-rose-500' : 'text-slate-300 hover:text-slate-500')}>
                        {f.required ? 'req' : 'opt'}
                      </button>
                      <button type="button" onClick={() => removeField(f.id)}
                        className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-300 hover:text-rose-500 transition-all">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add field row */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    value={newFieldLabel}
                    onChange={e => setNewFieldLabel(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addField())}
                    placeholder="New field label…"
                    className="flex-1 h-8 px-3 rounded-lg border border-dashed border-slate-300 bg-white text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
                  />
                  <select
                    value={newFieldType}
                    onChange={e => setNewFieldType(e.target.value as CampaignField['type'])}
                    className="h-8 px-2 rounded-lg border border-dashed border-slate-300 bg-white text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
                  >
                    {FIELD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                  <button type="button" onClick={addField}
                    className="h-8 px-2.5 bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-700 rounded-lg text-xs font-semibold transition-colors">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0 bg-slate-50">
              <button type="button" onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
                Cancel
              </button>
              <button type="submit"
                className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors">
                {isEdit ? <><Check className="w-4 h-4" /> Save changes</> : <><Plus className="w-4 h-4" /> Create campaign</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
