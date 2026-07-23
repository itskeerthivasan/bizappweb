import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Calendar, MapPin, AlertCircle, Send, Clock, CheckCircle } from 'lucide-react'
import { useDataStore } from '@/store/dataStore'
import { cn } from '@/lib/utils'
import type { Campaign } from '@/types'
import { getCampaignColor } from '@/pages/CampaignsPage'

// ─── PublicRegisterPage ───────────────────────────────────────────────────────

export function PublicRegisterPage() {
  const { slug } = useParams<{ slug: string }>()
  const getCampaignBySlug   = useDataStore(s => s.getCampaignBySlug)
  const addCampaignRegistration = useDataStore(s => s.addCampaignRegistration)

  const [campaign, setCampaign] = useState<Campaign | null | undefined>(undefined)
  const [values, setValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Look up campaign by slug
  useEffect(() => {
    if (!slug) { setCampaign(null); return }
    const found = getCampaignBySlug(slug)
    setCampaign(found ?? null)
    if (found) {
      const init: Record<string, string> = {}
      found.fields.forEach(f => { init[f.id] = '' })
      setValues(init)
    }
  }, [slug, getCampaignBySlug])

  function validate(): boolean {
    if (!campaign) return false
    const errs: Record<string, string> = {}
    campaign.fields.forEach(f => {
      if (f.required && !values[f.id]?.trim()) {
        errs[f.id] = `${f.label} is required`
      }
      if (f.type === 'email' && values[f.id] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values[f.id])) {
        errs[f.id] = 'Enter a valid email address'
      }
    })
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!campaign || !validate()) return
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 600))
    addCampaignRegistration({ campaignId: campaign.id, responses: { ...values } })
    setSubmitted(true)
    setSubmitting(false)
  }

  function set(id: string, val: string) {
    setValues(v => ({ ...v, [id]: val }))
    if (errors[id]) setErrors(er => { const n = { ...er }; delete n[id]; return n })
  }

  const inp = (hasErr: boolean) => cn(
    'w-full px-4 py-3 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition',
    hasErr
      ? 'border-rose-400 focus:ring-rose-300 bg-rose-50'
      : 'border-slate-200 focus:ring-indigo-300 bg-white'
  )

  // ── Loading ──────────────────────────────────────────────────────────────────
  if (campaign === undefined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // ── Not found ────────────────────────────────────────────────────────────────
  if (!campaign) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-slate-400" />
          </div>
          <h1 className="text-xl font-bold text-white mb-2">Campaign Not Found</h1>
          <p className="text-slate-400 text-sm">
            This registration link may be invalid or the campaign may have been removed.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-indigo-400 text-xs">
            <span>Powered by BizFlow</span>
          </div>
        </div>
      </div>
    )
  }

  // ── Closed ───────────────────────────────────────────────────────────────────
  if (campaign.status === 'closed') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-rose-900/40 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-rose-700/40">
            <Clock className="w-8 h-8 text-rose-400" />
          </div>
          <h1 className="text-xl font-bold text-white mb-2">Registration Closed</h1>
          <p className="text-slate-400 text-sm">Registrations for <strong className="text-white">{campaign.title}</strong> are no longer open.</p>
          {campaign.eventDate && (
            <p className="text-slate-500 text-xs mt-2">Event date: {campaign.eventDate}</p>
          )}
          <div className="mt-6 flex items-center justify-center gap-2 text-indigo-400 text-xs">
            {campaign.tenantName && <span className="font-medium text-white/70">{campaign.tenantName}</span>}
          </div>
        </div>
      </div>
    )
  }

  // ── Success ───────────────────────────────────────────────────────────────────
  if (submitted) {
    const nameField = campaign.fields.find(f => f.id === 'name' || f.type === 'text')
    const registrantName = nameField ? values[nameField.id] : ''
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl shadow-black/50 max-w-sm w-full p-8 text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-9 h-9 text-emerald-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-1">
            {registrantName ? `Thank you, ${registrantName.split(' ')[0]}!` : 'Registration Successful!'}
          </h2>
          <p className="text-slate-500 text-sm mb-5">
            You have successfully registered for <strong className="text-slate-700">{campaign.title}</strong>.
          </p>

          {(campaign.eventDate || campaign.location) && (
            <div className="bg-indigo-50 rounded-2xl p-4 text-left space-y-2 mb-5">
              {campaign.eventDate && (
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>{campaign.eventDate}</span>
                </div>
              )}
              {campaign.location && (
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{campaign.location}</span>
                </div>
              )}
            </div>
          )}

          <p className="text-xs text-slate-400">You can close this page now. We look forward to seeing you!</p>

          {campaign.ownerEmail && (
            <p className="text-[11px] text-slate-400 mt-3 bg-slate-50 rounded-xl px-3 py-2">
              A confirmation alert has been sent to the organiser at <strong className="text-slate-600">{campaign.ownerEmail}</strong>.
            </p>
          )}

          <div className="mt-4 flex items-center justify-center gap-2 text-slate-300 text-[10px]">
            {campaign.tenantLogo ? (
              <img src={campaign.tenantLogo} alt="" className="w-4 h-4 rounded object-cover" />
            ) : (
              <span className="w-4 h-4 rounded bg-indigo-100 text-indigo-500 font-bold text-[9px] flex items-center justify-center">
                {(campaign.tenantName ?? 'B').charAt(0)}
              </span>
            )}
            <span>{campaign.tenantName ?? 'BizFlow'}</span>
          </div>
        </div>
      </div>
    )
  }

  // ── Registration form ─────────────────────────────────────────────────────────
  const theme = getCampaignColor(campaign.color)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-start justify-center p-4 py-10">
      <div className="w-full max-w-lg">

        {/* Business brand header */}
        <div className="flex items-center justify-center gap-3 mb-6">
          {campaign.tenantLogo ? (
            <img
              src={campaign.tenantLogo}
              alt={campaign.tenantName ?? 'Logo'}
              className="w-10 h-10 rounded-2xl object-cover shadow-lg shadow-black/30"
            />
          ) : (
            <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${theme.gradient} flex items-center justify-center shadow-lg text-white font-bold text-base`}>
              {(campaign.tenantName ?? 'B').charAt(0).toUpperCase()}
            </div>
          )}
          <span className="text-white font-bold text-base tracking-tight">
            {campaign.tenantName ?? 'BizFlow'}
          </span>
        </div>

        {/* Campaign card */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-black/50 overflow-hidden">

          {/* Campaign banner */}
          <div className={`bg-gradient-to-br ${theme.gradient} px-7 py-7`}>
            <h1 className="text-xl font-bold text-white leading-tight mb-1">{campaign.title}</h1>
            {campaign.description && (
              <p className="text-indigo-200 text-sm leading-relaxed">{campaign.description}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm">
              {campaign.eventDate && (
                <span className="flex items-center gap-1.5 text-indigo-200">
                  <Calendar className="w-4 h-4 text-indigo-300" />
                  {campaign.eventDate}
                </span>
              )}
              {campaign.location && (
                <span className="flex items-center gap-1.5 text-indigo-200">
                  <MapPin className="w-4 h-4 text-indigo-300" />
                  {campaign.location}
                </span>
              )}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-7 py-6 space-y-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Your Details</p>

            {campaign.fields.map(field => (
              <div key={field.id} className="space-y-1">
                <label className="block text-sm font-medium text-slate-700">
                  {field.label}
                  {field.required && <span className="text-rose-500 ml-1">*</span>}
                </label>

                {field.type === 'textarea' ? (
                  <textarea
                    value={values[field.id] ?? ''}
                    onChange={e => set(field.id, e.target.value)}
                    rows={3}
                    placeholder={field.placeholder ?? `Enter ${field.label.toLowerCase()}…`}
                    className={cn(inp(!!errors[field.id]), 'resize-none')}
                  />
                ) : field.type === 'select' && field.options ? (
                  <select
                    value={values[field.id] ?? ''}
                    onChange={e => set(field.id, e.target.value)}
                    className={inp(!!errors[field.id])}
                  >
                    <option value="">Select an option…</option>
                    {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                ) : (
                  <input
                    type={field.type === 'phone' ? 'tel' : field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : 'text'}
                    value={values[field.id] ?? ''}
                    onChange={e => set(field.id, e.target.value)}
                    placeholder={field.placeholder ?? `Enter ${field.label.toLowerCase()}…`}
                    className={inp(!!errors[field.id])}
                  />
                )}

                {errors[field.id] && (
                  <p className="text-xs text-rose-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors[field.id]}
                  </p>
                )}
              </div>
            ))}

            {campaign.closesAt && (
              <p className="text-xs text-amber-600 bg-amber-50 rounded-xl px-3 py-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Registration closes on {campaign.closesAt}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl ${theme.btn} disabled:opacity-60 text-white font-semibold text-sm transition-colors`}
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Submitting…
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Registration
                </>
              )}
            </button>

            <p className="text-center text-xs text-slate-400 pb-2">
              Your information is safe and will only be used by the event organiser.
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
