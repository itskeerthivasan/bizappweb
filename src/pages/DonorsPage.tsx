import { useState, useMemo, useRef } from 'react'
import {
  Plus, Pencil, Trash2, Search, X, Phone, MapPin, Mail,
  PhoneCall, Navigation, MessageCircle, Users, MoreHorizontal,
  Calendar, CalendarClock, Gift, Bell, IndianRupee, Download, Send,
  CheckCircle, Cake, Heart, Briefcase, Camera, UserCheck,
  ChevronLeft, ChevronRight,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { TagsInput } from '@/components/ui/TagsInput'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { getIndustryLabels } from '@/lib/industryLabels'
import { formatDate, formatCurrency } from '@/lib/utils'
import type { Donor, Donation, DonorFollowup, DonorReminder } from '@/types'

const inpSm = 'w-full h-8 px-2.5 rounded-md border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'
const taSm  = 'w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white resize-none'
const TODAY = '2026-06-28'

// ─── Amount in words (Indian) ─────────────────────────────────────────────────
const ONES = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine',
  'Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen']
const TENS = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety']

function toWords(n: number): string {
  if (n === 0) return ''
  if (n < 20) return ONES[n]
  if (n < 100) return TENS[Math.floor(n/10)] + (n%10 ? ' '+ONES[n%10] : '')
  if (n < 1000) return ONES[Math.floor(n/100)]+' Hundred'+(n%100 ? ' '+toWords(n%100) : '')
  if (n < 100000) return toWords(Math.floor(n/1000))+' Thousand'+(n%1000 ? ' '+toWords(n%1000) : '')
  if (n < 10000000) return toWords(Math.floor(n/100000))+' Lakh'+(n%100000 ? ' '+toWords(n%100000) : '')
  return toWords(Math.floor(n/10000000))+' Crore'+(n%10000000 ? ' '+toWords(n%10000000) : '')
}
function amountToWords(n: number): string {
  return n === 0 ? 'Zero Rupees Only' : toWords(n).trim()+' Rupees Only'
}

function printDonationSlip(donation: Donation, donor: Donor, orgName: string) {
  const html = `<!DOCTYPE html><html><head><title>Donation Receipt ${donation.donationNo}</title>
<style>
  body{font-family:'Arial',sans-serif;margin:0;padding:32px;color:#1a1a1a;font-size:13px}
  .border-box{border:2px solid #1a1a1a;padding:24px;max-width:680px;margin:0 auto}
  .header{text-align:center;border-bottom:2px solid #1a1a1a;padding-bottom:16px;margin-bottom:20px}
  .org-name{font-size:22px;font-weight:700;letter-spacing:1px;text-transform:uppercase}
  .subtitle{color:#555;font-size:12px;margin-top:4px}
  .slip-row{display:flex;justify-content:space-between;margin-bottom:16px}
  .field{margin:7px 0;display:flex;gap:0}
  .lbl{font-weight:600;width:160px;flex-shrink:0}
  .val{flex:1}
  .amount-box{border:2px solid #1a1a1a;padding:16px 20px;margin:20px 0;text-align:center;background:#f9f9f9}
  .amount-num{font-size:32px;font-weight:800;letter-spacing:1px}
  .amount-words{margin-top:6px;font-size:12px;color:#444;font-style:italic}
  .sigs{display:flex;justify-content:space-between;margin-top:56px;padding-top:8px}
  .sig{text-align:center;width:180px}
  .sig-line{border-top:1px solid #333;padding-top:6px;font-size:11px;color:#555}
  .footer{border-top:1px dashed #aaa;margin-top:24px;padding-top:14px;text-align:center;font-size:10px;color:#777;line-height:1.6}
  .badge{display:inline-block;background:#dcfce7;color:#166534;padding:2px 12px;border-radius:20px;font-size:11px;font-weight:600}
  .badge.pending{background:#fef9c3;color:#854d0e}
  @media print{body{padding:10px}.no-print{display:none}}
</style>
</head><body>
<div class="no-print" style="text-align:center;margin-bottom:20px">
  <button onclick="window.print()" style="background:#4f46e5;color:white;border:none;padding:10px 28px;border-radius:8px;font-size:14px;cursor:pointer;font-weight:600">🖨 Print / Save as PDF</button>
</div>
<div class="border-box">
  <div class="header">
    <div class="org-name">${orgName}</div>
    <div class="subtitle">Donation Receipt &amp; Tax Exemption Certificate under Section 80G of Income Tax Act, 1961</div>
  </div>
  <div class="slip-row">
    <div><span class="lbl">Receipt No:</span> <strong>${donation.donationNo}</strong></div>
    <div><span class="lbl">Date:</span> <strong>${formatDate(donation.date)}</strong></div>
  </div>
  <div class="field"><span class="lbl">Received From:</span><span class="val"><strong>${donor.name}</strong>${donor.organization ? ' — '+donor.organization : ''}</span></div>
  <div class="field"><span class="lbl">PAN:</span><span class="val">________________________</span></div>
  <div class="field"><span class="lbl">Address:</span><span class="val">${donor.address || '________________________'}</span></div>
  <div class="field"><span class="lbl">Phone / Email:</span><span class="val">${donor.phone}${donor.email ? ' / '+donor.email : ''}</span></div>
  <div class="amount-box">
    <div class="amount-num">₹ ${donation.amount.toLocaleString('en-IN')}</div>
    <div class="amount-words">(${amountToWords(donation.amount)})</div>
  </div>
  <div class="field"><span class="lbl">Purpose:</span><span class="val">${donation.purpose}</span></div>
  <div class="field"><span class="lbl">Payment Mode:</span><span class="val">${donation.mode.replace(/-/g,' ').toUpperCase()}</span></div>
  ${donation.referenceNo ? `<div class="field"><span class="lbl">Reference No:</span><span class="val">${donation.referenceNo}</span></div>` : ''}
  <div class="field"><span class="lbl">Status:</span><span class="val"><span class="badge ${donation.status !== 'received' ? 'pending' : ''}">${donation.status.toUpperCase()}</span></span></div>
  <div class="sigs">
    <div class="sig"><div class="sig-line">Donor Signature</div></div>
    <div class="sig"><div class="sig-line">Authorised Signatory &amp; Seal</div></div>
  </div>
  <div class="footer">
    Thank you for your generous support towards our mission. Your contribution is eligible for tax deduction u/s 80G of the Income Tax Act.<br>
    This is a computer-generated receipt and is valid without a physical signature. For queries, contact: ${orgName}
  </div>
</div></body></html>`
  const w = window.open('', '_blank', 'width=780,height=900')
  if (w) { w.document.write(html); w.document.close() }
}

// ─── Constants ────────────────────────────────────────────────────────────────

const DONOR_TYPE_LABELS: Record<Donor['type'], string> = {
  individual: 'Individual', corporate: 'Corporate', trust: 'Trust / Foundation', government: 'Government',
}
const DONOR_TYPE_COLORS: Record<Donor['type'], string> = {
  individual: 'bg-indigo-100 text-indigo-700', corporate: 'bg-violet-100 text-violet-700',
  trust: 'bg-amber-100 text-amber-700', government: 'bg-emerald-100 text-emerald-700',
}
const MODE_COLORS: Record<Donation['mode'], string> = {
  cash: 'bg-green-100 text-green-700', 'bank-transfer': 'bg-blue-100 text-blue-700',
  upi: 'bg-indigo-100 text-indigo-700', cheque: 'bg-amber-100 text-amber-700', dd: 'bg-orange-100 text-orange-700',
}
const FOLLOWUP_TYPE_ICON: Record<DonorFollowup['type'], React.ElementType> = {
  call: PhoneCall, visit: Navigation, email: Mail, whatsapp: MessageCircle, meeting: Users, other: MoreHorizontal,
}
const FOLLOWUP_TYPE_COLOR: Record<DonorFollowup['type'], string> = {
  call: 'bg-sky-100 text-sky-600', visit: 'bg-emerald-100 text-emerald-600',
  email: 'bg-violet-100 text-violet-600', whatsapp: 'bg-green-100 text-green-600',
  meeting: 'bg-amber-100 text-amber-600', other: 'bg-slate-100 text-slate-500',
}
const REMINDER_TYPE_ICON: Record<DonorReminder['type'], React.ElementType> = {
  birthday: Cake, anniversary: Heart, call: PhoneCall, meeting: Users,
  'donation-followup': IndianRupee, custom: Bell,
}
const REMINDER_TYPE_COLOR: Record<DonorReminder['type'], string> = {
  birthday: 'bg-pink-100 text-pink-600', anniversary: 'bg-rose-100 text-rose-600',
  call: 'bg-sky-100 text-sky-600', meeting: 'bg-amber-100 text-amber-600',
  'donation-followup': 'bg-emerald-100 text-emerald-600', custom: 'bg-slate-100 text-slate-500',
}

function relativeTime(dateStr: string): string {
  const diff = new Date(TODAY).getTime() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return formatDate(dateStr)
}

function daysUntilNextOccurrence(dateStr: string | undefined): number | null {
  if (!dateStr) return null
  const d = new Date(dateStr)
  const today = new Date(TODAY)
  const thisYear = new Date(today.getFullYear(), d.getMonth(), d.getDate())
  let diff = Math.round((thisYear.getTime() - today.getTime()) / 86400000)
  if (diff < 0) {
    const nextYear = new Date(today.getFullYear() + 1, d.getMonth(), d.getDate())
    diff = Math.round((nextYear.getTime() - today.getTime()) / 86400000)
  }
  return diff
}

function daysUntilDate(dateStr: string | undefined): number | null {
  if (!dateStr) return null
  return Math.round((new Date(dateStr).getTime() - new Date(TODAY).getTime()) / 86400000)
}

function meetupColor(days: number | null): string {
  if (days === null) return 'text-slate-400'
  if (days < 0) return 'text-red-600'
  if (days <= 3) return 'text-amber-600'
  if (days <= 7) return 'text-indigo-600'
  return 'text-slate-600'
}

const FEED_PAGE_SIZE = 25
const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

type PanelMode = 'add' | 'edit' | 'followup' | 'donation' | 'reminder' | null
type FeedType  = 'all' | 'followup' | 'donation' | 'reminder'

type ActivityItem = {
  id: string
  date: string
  type: 'donation' | 'followup' | 'reminder'
  data: Donation | DonorFollowup | DonorReminder
}

type GlobalFeedItem = {
  id: string
  date: string
  donorId: string
  donorName: string
  kind: 'donation' | 'followup'
  desc: string
  followupType?: DonorFollowup['type']
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function DonorsPage() {
  const donors          = useDataStore(s => s.donors)
  const donations       = useDataStore(s => s.donations)
  const donorFollowups  = useDataStore(s => s.donorFollowups)
  const donorReminders  = useDataStore(s => s.donorReminders)
  const addDonor        = useDataStore(s => s.addDonor)
  const updateDonor     = useDataStore(s => s.updateDonor)
  const deleteDonor     = useDataStore(s => s.deleteDonor)
  const addDonation     = useDataStore(s => s.addDonation)
  const updateDonation  = useDataStore(s => s.updateDonation)
  const deleteDonation  = useDataStore(s => s.deleteDonation)
  const addDonorFollowup    = useDataStore(s => s.addDonorFollowup)
  const deleteDonorFollowup = useDataStore(s => s.deleteDonorFollowup)
  const addDonorReminder    = useDataStore(s => s.addDonorReminder)
  const updateDonorReminder = useDataStore(s => s.updateDonorReminder)
  const deleteDonorReminder = useDataStore(s => s.deleteDonorReminder)
  const tenant = useAuthStore(s => s.tenant)
  const user   = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'donors')
  const ind    = getIndustryLabels(tenant?.industry)
  const isNGO  = !!(tenant?.industry && (tenant.industry.toLowerCase().includes('ngo') || tenant.industry.toLowerCase().includes('orphan')))

  const [search,       setSearch]       = useState('')
  const [statusFilter, setStatusFilter] = useState<Donor['status'] | 'all'>('all')
  const [selected,     setSelected]     = useState<Donor | null>(null)
  const [panelMode,    setPanelMode]    = useState<PanelMode>(null)
  const [slipEmailSent,   setSlipEmailSent]   = useState<string | null>(null)
  const [reschedulingId,  setReschedulingId]  = useState<string | null>(null)
  const [rescheduleDate,  setRescheduleDate]  = useState('')
  const [avatarUploadId,  setAvatarUploadId]  = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Feed filter + pagination — defaults to current year/month
  const [feedYear,  setFeedYear]  = useState<number | null>(new Date(TODAY).getFullYear())
  const [feedMonth, setFeedMonth] = useState<number | null>(new Date(TODAY).getMonth())
  const [feedType,  setFeedType]  = useState<FeedType>('all')
  const [feedPage,  setFeedPage]  = useState(1)

  // ── Form state ────────────────────────────────────────────────────────────
  const blankDonor = (): Omit<Donor, 'id' | 'donorNo'> => ({
    name: '', email: '', phone: '', organization: '', type: 'individual', status: 'active',
    address: '', district: '', totalDonated: 0, donationCount: 0, birthday: '', anniversary: '',
    nextMeetup: '', notes: '', tags: [], createdAt: TODAY, contactAttempts: 0,
  })
  const [donorForm, setDonorForm] = useState(blankDonor())

  const blankDonation = (donorId: string, donorName: string): Omit<Donation, 'id' | 'donationNo'> => ({
    donorId, donorName, amount: 0, date: TODAY, purpose: '', mode: 'bank-transfer',
    referenceNo: '', status: 'received', slipSent: false, notes: '',
  })
  const [donationForm, setDonationForm] = useState(blankDonation('', ''))

  const blankFollowup = (donorId: string): Omit<DonorFollowup, 'id'> => ({
    donorId, type: 'call', outcome: 'connected', note: '',
    nextFollowupDate: '', createdAt: TODAY, createdBy: user?.name ?? 'Staff',
  })
  const [followupForm, setFollowupForm] = useState(blankFollowup(''))

  const blankReminder = (donorId: string): Omit<DonorReminder, 'id'> => ({
    donorId, type: 'call', title: '', date: TODAY, completed: false, note: '',
  })
  const [reminderForm, setReminderForm] = useState(blankReminder(''))

  const tagSuggestions = useMemo(() => {
    const all = new Set(['vip','regular','annual-grant','csr','corporate','trust','medical','education','nutrition','lapsed'])
    donors.forEach(d => d.tags.forEach(t => all.add(t)))
    return Array.from(all).sort()
  }, [donors])

  // ── Sort donors by most recent activity ───────────────────────────────────
  const sortedDonors = useMemo(() => {
    const getLatest = (id: string): string => {
      const dates = [
        ...donorFollowups.filter(f => f.donorId === id).map(f => f.createdAt),
        ...donations.filter(d => d.donorId === id).map(d => d.date),
      ]
      if (dates.length > 0) return [...dates].sort().reverse()[0]
      return donors.find(d => d.id === id)?.createdAt ?? ''
    }
    const q = search.toLowerCase()
    const filtered = donors.filter(d =>
      (statusFilter === 'all' || d.status === statusFilter) &&
      (d.name.toLowerCase().includes(q) ||
      (d.organization ?? '').toLowerCase().includes(q) ||
      d.phone.includes(q) ||
      (d.district ?? '').toLowerCase().includes(q))
    )
    const sorted = [...filtered].sort((a, b) => getLatest(b.id).localeCompare(getLatest(a.id)))

    // Filter list to donors active in selected period
    if (feedYear === null && feedMonth === null) return sorted
    const activeIds = new Set<string>()
    donorFollowups.forEach(f => {
      const d = new Date(f.createdAt)
      if (feedYear !== null && d.getFullYear() !== feedYear) return
      if (feedMonth !== null && d.getMonth() !== feedMonth) return
      activeIds.add(f.donorId)
    })
    donations.forEach(dn => {
      const d = new Date(dn.date)
      if (feedYear !== null && d.getFullYear() !== feedYear) return
      if (feedMonth !== null && d.getMonth() !== feedMonth) return
      activeIds.add(dn.donorId)
    })
    // Also include donors/clients with no activity at all (e.g. newly added)
    const hasNoActivity = (id: string) =>
      !donorFollowups.some(f => f.donorId === id) && !donations.some(dn => dn.donorId === id)
    return sorted.filter(d => activeIds.has(d.id) || hasNoActivity(d.id))
  }, [donors, donorFollowups, donations, search, statusFilter, feedYear, feedMonth])

  // ── Status counts for filter chips ───────────────────────────────────────
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: donors.length, active: 0, inactive: 0, prospect: 0, closed: 0 }
    donors.forEach(d => { if (d.status in counts) counts[d.status]++ })
    return counts
  }, [donors])

  // ── Timeline for selected donor ───────────────────────────────────────────
  const selActivities = useMemo<ActivityItem[]>(() => {
    if (!selected) return []
    return [
      ...donations.filter(d => d.donorId === selected.id).map(d => ({ id: d.id, date: d.date, type: 'donation' as const, data: d })),
      ...donorFollowups.filter(f => f.donorId === selected.id).map(f => ({ id: f.id, date: f.createdAt, type: 'followup' as const, data: f })),
      ...donorReminders.filter(r => r.donorId === selected.id).map(r => ({ id: r.id, date: r.date, type: 'reminder' as const, data: r })),
    ].sort((a, b) => b.date.localeCompare(a.date))
  }, [selected, donations, donorFollowups, donorReminders])

  const twoDaysAgo = new Date(new Date(TODAY).getTime() - 2 * 86400000).toISOString().split('T')[0]
  const upcomingItems = selActivities.filter(a => a.date > TODAY)
  const todayItems    = selActivities.filter(a => a.date === TODAY)
  const recentItems   = selActivities.filter(a => a.date >= twoDaysAgo && a.date < TODAY)
  const olderItems    = selActivities.filter(a => a.date < twoDaysAgo)

  // ── Feed filters ──────────────────────────────────────────────────────────
  const hasFilters = feedYear !== null || feedMonth !== null || feedType !== 'all'


  const globalAvailableYears = useMemo(() => {
    const years = new Set<number>()
    donorFollowups.forEach(f => years.add(new Date(f.createdAt).getFullYear()))
    donations.forEach(d => years.add(new Date(d.date).getFullYear()))
    return [...years].sort((a, b) => b - a)
  }, [donorFollowups, donations])

  const filteredActivities = useMemo(() => {
    let items = selActivities
    if (feedType !== 'all') items = items.filter(a => a.type === feedType)
    if (feedYear  !== null) items = items.filter(a => new Date(a.date).getFullYear() === feedYear)
    if (feedMonth !== null) items = items.filter(a => new Date(a.date).getMonth()    === feedMonth)
    return items
  }, [selActivities, feedType, feedYear, feedMonth])

  const totalFeedPages = Math.max(1, Math.ceil(filteredActivities.length / FEED_PAGE_SIZE))

  const pagedAndGrouped = useMemo(() => {
    const paged = filteredActivities.slice((feedPage - 1) * FEED_PAGE_SIZE, feedPage * FEED_PAGE_SIZE)
    const groups = new Map<string, ActivityItem[]>()
    paged.forEach(item => {
      const d   = new Date(item.date)
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key)!.push(item)
    })
    return [...groups.entries()].map(([key, items]) => ({
      key,
      label: new Date(items[0].date).toLocaleString('default', { month: 'long', year: 'numeric' }),
      items,
    }))
  }, [filteredActivities, feedPage])

  // ── Global feed (no donor selected) ──────────────────────────────────────
  const globalPaged = useMemo(() => {
    const donorMap = new Map(donors.map(d => [d.id, d]))
    const all: GlobalFeedItem[] = [
      ...donations.map(d => ({
        id: d.id, date: d.date, donorId: d.donorId, donorName: d.donorName,
        kind: 'donation' as const, desc: `${formatCurrency(d.amount)} · ${d.purpose}`,
      })),
      ...donorFollowups.map(f => ({
        id: f.id, date: f.createdAt, donorId: f.donorId,
        donorName: donorMap.get(f.donorId)?.name ?? 'Unknown',
        kind: 'followup' as const,
        desc: `${f.type} · ${f.outcome}${f.note ? ' · ' + f.note.slice(0, 45) : ''}`,
        followupType: f.type,
      })),
    ]
    .filter(a => feedType === 'all' || (feedType === 'followup' && a.kind === 'followup') || (feedType === 'donation' && a.kind === 'donation'))
    .filter(a => feedYear  === null || new Date(a.date).getFullYear() === feedYear)
    .filter(a => feedMonth === null || new Date(a.date).getMonth()    === feedMonth)
    .sort((a, b) => b.date.localeCompare(a.date))
    const total = all.length
    const pages = Math.max(1, Math.ceil(total / FEED_PAGE_SIZE))
    const paged = all.slice((feedPage - 1) * FEED_PAGE_SIZE, feedPage * FEED_PAGE_SIZE)
    return { paged, total, pages }
  }, [donations, donorFollowups, donors, feedType, feedYear, feedMonth, feedPage])

  // ── Upcoming alerts ───────────────────────────────────────────────────────
  const upcomingAlerts = useMemo(() => {
    const list: { icon: React.ElementType; color: string; label: string; donor: Donor }[] = []
    donors.filter(d => d.status !== 'closed').forEach(d => {
      const bd = daysUntilNextOccurrence(d.birthday)
      if (bd !== null && bd >= 0 && bd <= 7)
        list.push({ icon: Cake, color: 'text-pink-500', label: `${d.name}'s birthday ${bd === 0 ? 'today!' : `in ${bd}d`}`, donor: d })
      const ann = daysUntilNextOccurrence(d.anniversary)
      if (ann !== null && ann >= 0 && ann <= 7 && d.anniversary)
        list.push({ icon: Heart, color: 'text-rose-500', label: `${d.name}'s anniversary ${ann === 0 ? 'today!' : `in ${ann}d`}`, donor: d })
      const mu = daysUntilDate(d.nextMeetup)
      if (mu !== null && mu >= 0 && mu <= 3)
        list.push({ icon: Calendar, color: 'text-indigo-500', label: `Meet ${d.name} ${mu === 0 ? 'today!' : `in ${mu}d`}`, donor: d })
    })
    donorReminders.filter(r => !r.completed).forEach(r => {
      const days = daysUntilDate(r.date)
      if (days !== null && days >= 0 && days <= 3) {
        const donor = donors.find(d => d.id === r.donorId)
        if (donor) list.push({ icon: REMINDER_TYPE_ICON[r.type], color: 'text-amber-500', label: `${r.title} (${donor.name}) ${days === 0 ? 'today!' : `in ${days}d`}`, donor })
      }
    })
    return list.slice(0, 6)
  }, [donors, donorReminders])

  const selFollowups = donorFollowups.filter(f => f.donorId === selected?.id)
  const connectedCount = selFollowups.filter(f => f.outcome === 'connected' || f.outcome === 'completed').length

  // ── Panel helpers ─────────────────────────────────────────────────────────
  function openPanel(mode: PanelMode, donor?: Donor) {
    const d = donor ?? selected
    if (mode === 'add')      setDonorForm(blankDonor())
    if (mode === 'edit'  && d) setDonorForm({ ...d } as Omit<Donor, 'id' | 'donorNo'>)
    if (mode === 'followup'  && d) setFollowupForm(blankFollowup(d.id))
    if (mode === 'donation'  && d) setDonationForm(blankDonation(d.id, d.name))
    if (mode === 'reminder'  && d) setReminderForm(blankReminder(d.id))
    setPanelMode(mode)
  }
  function closePanel() { setPanelMode(null) }

  function selectDonor(d: Donor) { setSelected(d); setPanelMode(null); setFeedPage(1) }

  function setYear(y: number | null) { setFeedYear(y); setFeedMonth(null); setFeedPage(1) }
  function setMonth(m: number | null) { setFeedMonth(m); setFeedPage(1) }
  function setType(t: FeedType) { setFeedType(t); setFeedPage(1) }

  // ── Submit handlers ───────────────────────────────────────────────────────
  function submitDonor(e: React.FormEvent) {
    e.preventDefault()
    if (panelMode === 'edit' && selected) {
      updateDonor(selected.id, donorForm)
      setSelected(s => s ? { ...s, ...donorForm } : null)
    } else {
      addDonor(donorForm)
    }
    closePanel()
  }

  function submitDonation(e: React.FormEvent) {
    e.preventDefault()
    addDonation(donationForm)
    setSelected(s => s ? { ...s, totalDonated: s.totalDonated + donationForm.amount, donationCount: s.donationCount + 1, lastDonationDate: donationForm.date } : null)
    closePanel()
  }

  function submitFollowup(e: React.FormEvent) {
    e.preventDefault()
    addDonorFollowup(followupForm)
    setSelected(s => s ? { ...s, contactAttempts: s.contactAttempts + 1 } : null)
    if (followupForm.nextFollowupDate && selected) updateDonor(selected.id, { nextMeetup: followupForm.nextFollowupDate })
    closePanel()
  }

  function submitReminder(e: React.FormEvent) {
    e.preventDefault()
    addDonorReminder(reminderForm)
    closePanel()
  }

  function delDonor(id: string) {
    if (window.confirm('Delete this donor? Their history records will remain.')) {
      deleteDonor(id)
      if (selected?.id === id) { setSelected(null); closePanel() }
    }
  }

  function handleAvatarFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !avatarUploadId) return
    const reader = new FileReader()
    reader.onload = ev => {
      const dataUrl = ev.target?.result as string
      updateDonor(avatarUploadId, { avatar: dataUrl })
      if (selected?.id === avatarUploadId) setSelected(s => s ? { ...s, avatar: dataUrl } : null)
    }
    reader.readAsDataURL(file)
    setAvatarUploadId(null)
    e.target.value = ''
  }

  function handleReschedule(reminderId: string) {
    if (!rescheduleDate) return
    updateDonorReminder(reminderId, { date: rescheduleDate })
    setReschedulingId(null)
    setRescheduleDate('')
  }

  function handleEmailSlip(donation: Donation) {
    if (!selected?.email) { alert('No email address on file for this donor.'); return }
    updateDonation(donation.id, { slipSent: true })
    setSlipEmailSent(donation.id)
    setTimeout(() => setSlipEmailSent(null), 3000)
  }

  function updD<K extends keyof typeof donorForm>(k: K, v: typeof donorForm[K]) {
    setDonorForm(f => ({ ...f, [k]: v }))
  }

  // ── Panel title ───────────────────────────────────────────────────────────
  const panelTitle =
    panelMode === 'add'      ? `Add ${ind.donor}` :
    panelMode === 'edit'     ? `Edit ${ind.donor}` :
    panelMode === 'followup' ? 'Log Followup' :
    panelMode === 'donation' ? `Record ${ind.spend}` :
    panelMode === 'reminder' ? 'Add Reminder' : ''

  // ── Activity card renderer (closure captures outer state) ─────────────────
  function renderActivityCard(item: ActivityItem) {
    if (item.type === 'donation') {
      const don = item.data as Donation
      return (
        <div key={don.id} className="bg-white rounded-xl px-4 py-3 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
              <IndianRupee className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-bold text-slate-900 tabular-nums">{formatCurrency(don.amount)}</p>
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${MODE_COLORS[don.mode]}`}>
                  {don.mode.replace(/-/g,' ').toUpperCase()}
                </span>
                <StatusBadge status={don.status} />
                {don.slipSent && (
                  <span className="flex items-center gap-0.5 text-[10px] text-emerald-600">
                    <CheckCircle className="w-3 h-3" /> Slip sent
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{don.purpose}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{formatDate(don.date)}{don.referenceNo ? ` · ${don.referenceNo}` : ''}</p>
            </div>
            <div className="flex flex-col gap-1 shrink-0">
              {isNGO && (
                <button onClick={() => printDonationSlip(don, selected!, tenant?.name ?? 'BizFlow')}
                  title="Print / Save donation receipt PDF"
                  className="flex items-center gap-1 text-[10px] text-slate-600 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 px-2 py-1 rounded-md border border-slate-200 transition-colors">
                  <Download className="w-3 h-3" /> Slip
                </button>
              )}
              <button onClick={() => handleEmailSlip(don)}
                className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded-md border transition-colors ${
                  slipEmailSent === don.id
                    ? 'text-emerald-600 bg-emerald-50 border-emerald-200'
                    : 'text-slate-600 hover:text-emerald-600 bg-slate-50 hover:bg-emerald-50 border-slate-200'
                }`}>
                {slipEmailSent === don.id ? <><CheckCircle className="w-3 h-3" /> Sent!</> : <><Send className="w-3 h-3" /> Email</>}
              </button>
              {access.delete && (
                <button onClick={() => deleteDonation(don.id)}
                  title="Delete this donation record"
                  className="flex items-center gap-1 text-[10px] text-red-400 hover:text-red-600 bg-slate-50 hover:bg-red-50 px-2 py-1 rounded-md border border-slate-200 transition-colors">
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      )
    }

    if (item.type === 'followup') {
      const f = item.data as DonorFollowup
      const Icon = FOLLOWUP_TYPE_ICON[f.type]
      return (
        <div key={f.id} className="bg-white rounded-xl px-4 py-3 shadow-sm group">
          <div className="flex items-start gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${FOLLOWUP_TYPE_COLOR[f.type]}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-slate-700 capitalize">{f.type}</span>
                <StatusBadge status={f.outcome} />
              </div>
              {f.note && <p className="text-xs text-slate-700 mt-1 leading-snug">{f.note}</p>}
              <div className="flex items-center gap-3 mt-1">
                <p className="text-[10px] text-slate-400">{f.createdBy} · {relativeTime(f.createdAt)}</p>
                {f.nextFollowupDate && (
                  <span className="flex items-center gap-0.5 text-[10px] text-indigo-500">
                    <Calendar className="w-3 h-3" /> Next: {formatDate(f.nextFollowupDate)}
                  </span>
                )}
              </div>
            </div>
            {access.delete && (
              <button onClick={() => deleteDonorFollowup(f.id)}
                title="Delete followup"
                className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0 opacity-0 group-hover:opacity-100">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )
    }

    if (item.type === 'reminder') {
      const r = item.data as DonorReminder
      const Icon = REMINDER_TYPE_ICON[r.type]
      const days = daysUntilDate(r.date)
      const isOverdue = days !== null && days < 0 && !r.completed
      const isSoon    = days !== null && days >= 0 && days <= 3 && !r.completed
      const isRescheduling = reschedulingId === r.id
      return (
        <div key={r.id} className={`rounded-xl px-4 py-3 shadow-sm group/card ${r.completed ? 'bg-white opacity-60' : isOverdue ? 'bg-red-50' : isSoon ? 'bg-amber-50' : 'bg-white'}`}>
          <div className="flex items-start gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${REMINDER_TYPE_COLOR[r.type]}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-semibold ${r.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>{r.title}</p>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className={`text-[10px] ${isOverdue ? 'text-red-600 font-semibold' : isSoon ? 'text-amber-700 font-semibold' : 'text-slate-500'}`}>
                  {isOverdue ? '⚠ Overdue · ' : ''}{formatDate(r.date)}
                  {days !== null && !r.completed && days >= 0 && days <= 7 && <span className="ml-1">({days === 0 ? 'today!' : `${days}d`})</span>}
                </span>
                <span className="text-[10px] text-slate-400 capitalize">{r.type.replace(/-/g,' ')}</span>
              </div>
              {r.note && <p className="text-[10px] text-slate-500 mt-0.5">{r.note}</p>}

              {/* Inline reschedule date picker */}
              {isRescheduling && (
                <div className="flex items-center gap-2 mt-2">
                  <input type="date" value={rescheduleDate}
                    onChange={e => setRescheduleDate(e.target.value)}
                    className="h-7 px-2 rounded-md border border-indigo-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white flex-1" />
                  <button onClick={() => handleReschedule(r.id)} disabled={!rescheduleDate}
                    className="h-7 px-3 text-[11px] font-bold bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-40 transition-colors">
                    Save
                  </button>
                  <button onClick={() => setReschedulingId(null)}
                    title="Cancel"
                    className="h-7 w-7 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Action icons — hidden until hover */}
            <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover/card:opacity-100 transition-opacity">
              {!r.completed && (
                <>
                  <button
                    onClick={() => { setReschedulingId(r.id); setRescheduleDate(r.date) }}
                    title="Reschedule"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors relative group/btn">
                    <CalendarClock className="w-4 h-4" />
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover/btn:opacity-100 transition-opacity pointer-events-none">
                      Reschedule
                    </span>
                  </button>
                  <button
                    onClick={() => updateDonorReminder(r.id, { completed: true })}
                    title="Mark done"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors relative group/btn">
                    <CheckCircle className="w-4 h-4" />
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover/btn:opacity-100 transition-opacity pointer-events-none">
                      Mark done
                    </span>
                  </button>
                </>
              )}
              {access.delete && (
                <button
                  onClick={() => deleteDonorReminder(r.id)}
                  title="Delete"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors relative group/btn">
                  <X className="w-3.5 h-3.5" />
                  <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover/btn:opacity-100 transition-opacity pointer-events-none">
                    Delete
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )
    }
    return null
  }

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="flex -mx-5 -my-4 overflow-hidden" style={{ height: 'calc(100vh - 3.5rem)' }}>

      {/* ── Left 20%: Donor list ── */}
      <div className="w-64 shrink-0 flex flex-col border-r border-slate-200 bg-white overflow-hidden">

        {/* Search + add */}
        <div className="px-3 py-3 border-b border-slate-100 space-y-2 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder={`Search ${ind.donors.toLowerCase()}…`}
                className="w-full h-8 pl-8 pr-3 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            {access.add && (
              <button onClick={() => openPanel('add')} title={`Add ${ind.donor}`}
                className="w-8 h-8 flex items-center justify-center bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex-shrink-0">
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>
          {/* Status filter chips */}
          <div className="flex gap-1 flex-wrap">
            {([
              { key: 'all',      label: 'All',      active: 'bg-slate-700 text-white',    inactive: 'bg-slate-100 text-slate-500' },
              { key: 'active',   label: 'Active',   active: 'bg-emerald-600 text-white',  inactive: 'bg-emerald-50 text-emerald-700' },
              { key: 'inactive', label: 'Inactive', active: 'bg-gray-500 text-white',     inactive: 'bg-gray-100 text-gray-600' },
              { key: 'prospect', label: 'Prospect', active: 'bg-sky-500 text-white',      inactive: 'bg-sky-50 text-sky-700' },
              { key: 'closed',   label: 'Closed',   active: 'bg-slate-400 text-white',    inactive: 'bg-slate-100 text-slate-500' },
            ] as const).map(f => (
              <button key={f.key} onClick={() => setStatusFilter(f.key)}
                className={`h-5 px-2 rounded-full text-[9px] font-bold transition-colors ${statusFilter === f.key ? f.active : f.inactive}`}>
                {f.label} {statusCounts[f.key]}
              </button>
            ))}
          </div>

          {/* Period filter (Year / Month) */}
          <div className="flex items-center gap-1.5">
            <select value={feedYear ?? ''}
              onChange={e => setYear(e.target.value ? Number(e.target.value) : null)}
              className="flex-1 h-6 px-1.5 rounded-md border border-slate-200 text-[10px] bg-white text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500">
              <option value="">All Years</option>
              {globalAvailableYears.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <select value={feedMonth ?? ''}
              onChange={e => setMonth(e.target.value !== '' ? Number(e.target.value) : null)}
              className="flex-1 h-6 px-1.5 rounded-md border border-slate-200 text-[10px] bg-white text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500">
              <option value="">All Months</option>
              {MONTH_NAMES.map((m, i) => <option key={i} value={i}>{m}</option>)}
            </select>
            {(feedYear !== null || feedMonth !== null) && (
              <button onClick={() => { setFeedYear(null); setFeedMonth(null); setFeedPage(1) }}
                title="Clear period filter — show all"
                className="w-6 h-6 flex items-center justify-center rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {/* Active count for current period */}
          {(feedYear !== null || feedMonth !== null) && (
            <p className="text-[9px] text-slate-400 leading-none">
              {sortedDonors.length} {ind.donors.toLowerCase()} with activity
              {feedMonth !== null ? ` in ${MONTH_NAMES[feedMonth]}` : ''}
              {feedYear !== null ? ` ${feedYear}` : ''}
            </p>
          )}
        </div>

        {/* Hidden file input for avatar upload */}
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
          onChange={handleAvatarFile} />

        {/* Donor list — Facebook friends style */}
        <div className="flex-1 overflow-y-auto">
          {sortedDonors.map(d => {
            const hasBirthday = (() => { const bd = daysUntilNextOccurrence(d.birthday); return bd !== null && bd >= 0 && bd <= 7 })()
            const isSelected  = selected?.id === d.id
            const isInactive  = d.status !== 'active'
            return (
              <div key={d.id}
                className={`group/row flex items-center gap-2.5 px-3 py-2 border-b border-slate-50 last:border-0 border-l-2 transition-colors cursor-pointer ${
                  isSelected ? 'bg-indigo-50 border-l-indigo-500' : 'hover:bg-slate-50 border-l-transparent'
                } ${isInactive && !isSelected ? 'opacity-70' : ''}`}
                onClick={() => selectDonor(d)}>

                {/* Avatar with camera overlay */}
                <div className="relative flex-shrink-0 group/avatar"
                  onClick={e => { e.stopPropagation(); setAvatarUploadId(d.id); fileInputRef.current?.click() }}>
                  <Avatar name={d.name} src={d.avatar} size="md" />
                  {/* Status dot */}
                  <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                    d.status === 'active' ? 'bg-emerald-400' :
                    d.status === 'prospect' ? 'bg-sky-400' :
                    d.status === 'inactive' ? 'bg-gray-400' : 'bg-red-300'
                  }`} />
                  {/* Camera overlay on avatar hover */}
                  <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer">
                    <Camera className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>

                {/* Name + badges */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <p className={`text-sm font-semibold truncate ${isSelected ? 'text-indigo-800' : 'text-slate-800'}`}>{d.name}</p>
                    {hasBirthday && <span title="Birthday this week!"><Cake className="w-3 h-3 text-pink-500 flex-shrink-0" /></span>}
                  </div>
                  {d.organization && (
                    <p className="text-[10px] text-slate-400 truncate">{d.organization}</p>
                  )}
                </div>

                {/* Hover actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover/row:opacity-100 transition-opacity shrink-0"
                  onClick={e => e.stopPropagation()}>
                  {isInactive && access.edit && (
                    <button
                      onClick={() => updateDonor(d.id, { status: 'active' })}
                      title="Make Active"
                      className="flex items-center gap-1 h-6 px-2 text-[10px] font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-full border border-emerald-200 transition-colors whitespace-nowrap">
                      <UserCheck className="w-3 h-3" /> Activate
                    </button>
                  )}
                </div>
              </div>
            )
          })}
          {sortedDonors.length === 0 && (
            <div className="py-10 text-center">
              <Gift className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-xs text-slate-400">No {ind.donors.toLowerCase()} found</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Center: Feed ── */}
      <div className="flex-1 flex flex-col overflow-hidden bg-[#f0f2f5]">
        {selected ? (
          <>
            {/* Sticky donor header */}
            <div className="bg-white border-b border-slate-200 px-5 py-3 flex-shrink-0">
              <div className="flex items-start gap-3 mb-3">
                <div className="relative group/hdr-avatar shrink-0 cursor-pointer"
                  onClick={() => { setAvatarUploadId(selected.id); fileInputRef.current?.click() }}>
                  <Avatar name={selected.name} src={selected.avatar} size="md" />
                  <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover/hdr-avatar:opacity-100 transition-opacity">
                    <Camera className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-bold text-slate-900 text-base leading-tight">{selected.name}</h2>
                    <StatusBadge status={selected.status} />
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${DONOR_TYPE_COLORS[selected.type]}`}>
                      {DONOR_TYPE_LABELS[selected.type]}
                    </span>
                  </div>
                  {selected.organization && (
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                      <Briefcase className="w-3 h-3" />{selected.organization}
                    </p>
                  )}
                  <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                    {selected.phone && (
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <Phone className="w-3 h-3" />{selected.phone}
                      </span>
                    )}
                    {selected.email && (
                      <span className="flex items-center gap-1 text-xs text-slate-500 truncate max-w-[180px]">
                        <Mail className="w-3 h-3" />{selected.email}
                      </span>
                    )}
                    {selected.district && (
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="w-3 h-3" />{selected.district}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-bold text-indigo-600 tabular-nums leading-tight">{formatCurrency(selected.totalDonated)}</p>
                  <p className="text-[10px] text-slate-400">{selected.donationCount} {ind.spend.toLowerCase()}s · {connectedCount} connected</p>
                  {selected.nextMeetup && (
                    <p className={`text-[10px] mt-0.5 flex items-center gap-0.5 justify-end ${meetupColor(daysUntilDate(selected.nextMeetup))}`}>
                      <Calendar className="w-3 h-3" />
                      Meet: {formatDate(selected.nextMeetup)}
                    </p>
                  )}
                </div>
              </div>

              {/* Action bar */}
              <div className="flex items-center gap-2 flex-wrap">
                {access.add && (
                  <>
                    <button onClick={() => openPanel('followup')}
                      className={`flex items-center gap-1.5 h-7 px-3 text-xs font-semibold rounded-full transition-colors ${
                        panelMode === 'followup' ? 'bg-sky-600 text-white' : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                      }`}>
                      <PhoneCall className="w-3 h-3" /> + Followup
                    </button>
                    <button onClick={() => openPanel('donation')}
                      className={`flex items-center gap-1.5 h-7 px-3 text-xs font-semibold rounded-full transition-colors ${
                        panelMode === 'donation' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}>
                      <IndianRupee className="w-3 h-3" /> + {ind.spend}
                    </button>
                    <button onClick={() => openPanel('reminder')}
                      className={`flex items-center gap-1.5 h-7 px-3 text-xs font-semibold rounded-full transition-colors ${
                        panelMode === 'reminder' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                      }`}>
                      <Bell className="w-3 h-3" /> Remind
                    </button>
                  </>
                )}
                {access.edit && (
                  <button onClick={() => openPanel('edit')}
                    className={`flex items-center gap-1.5 h-7 px-3 text-xs font-semibold rounded-full border transition-colors ${
                      panelMode === 'edit' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}>
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                )}
                {selected.tags.length > 0 && (
                  <div className="flex gap-1 flex-wrap ml-1">
                    {selected.tags.slice(0, 3).map(t => (
                      <span key={t} className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>
                )}
                {access.delete && (
                  <button onClick={() => delDonor(selected.id)}
                    className="ml-auto p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {selected.notes && (
                <p className="text-xs text-slate-500 italic mt-2.5 bg-slate-50 rounded-lg px-3 py-2">{selected.notes}</p>
              )}
            </div>

            {/* Feed filter bar — type only (year/month is in left panel) */}
            <div className="bg-white border-b border-slate-100 px-4 py-1.5 flex items-center gap-2 flex-shrink-0">
              {/* Period label */}
              {(feedYear !== null || feedMonth !== null) && (
                <span className="text-[10px] font-semibold text-indigo-600 shrink-0">
                  {feedMonth !== null ? MONTH_NAMES[feedMonth] : ''}{feedYear !== null ? ` ${feedYear}` : ''}
                </span>
              )}
              {/* Type chips */}
              {([
                { k: 'all', l: 'All' }, { k: 'followup', l: 'Follow-up' },
                { k: 'donation', l: ind.spend }, { k: 'reminder', l: 'Reminder' },
              ] as const).map(({ k, l }) => (
                <button key={k} onClick={() => setType(k)}
                  className={`h-6 px-2.5 rounded-full text-[10px] font-semibold whitespace-nowrap transition-colors ${feedType === k ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                  {l}
                </button>
              ))}
              {feedType !== 'all' && (
                <button onClick={() => setType('all')}
                  className="h-6 px-2 text-[10px] text-slate-400 hover:text-red-500 flex items-center gap-0.5 transition-colors shrink-0">
                  <X className="w-3 h-3" />
                </button>
              )}
              <span className="ml-auto text-[10px] text-slate-400 tabular-nums shrink-0">
                {filteredActivities.length} record{filteredActivities.length !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Timeline */}
            <div className="flex-1 overflow-y-auto p-4">
              {filteredActivities.length === 0 ? (
                <div className="py-16 text-center">
                  <Gift className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                  <p className="text-sm font-medium text-slate-500">
                    {hasFilters ? 'No matching activity' : 'No activity yet'}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {hasFilters ? 'Try adjusting the year, month, or type filter' : `Add a ${ind.spend.toLowerCase()} or log a followup to get started`}
                  </p>
                  {!hasFilters && access.add && (
                    <div className="flex items-center justify-center gap-2 mt-4">
                      <button onClick={() => openPanel('followup')}
                        className="h-7 px-4 text-xs bg-sky-600 text-white rounded-full font-semibold hover:bg-sky-700 transition-colors">
                        + Followup
                      </button>
                      <button onClick={() => openPanel('donation')}
                        className="h-7 px-4 text-xs bg-emerald-600 text-white rounded-full font-semibold hover:bg-emerald-700 transition-colors">
                        + {ind.spend}
                      </button>
                    </div>
                  )}
                </div>
              ) : hasFilters ? (
                /* Filtered view: flat paginated list grouped by Month Year */
                <div className="space-y-5">
                  {pagedAndGrouped.map(group => (
                    <div key={group.key}>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex-1 h-px bg-slate-200" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide px-2">{group.label}</span>
                        <div className="flex-1 h-px bg-slate-200" />
                      </div>
                      <div className="space-y-2">{group.items.map(renderActivityCard)}</div>
                    </div>
                  ))}
                  {totalFeedPages > 1 && (
                    <div className="flex items-center justify-center gap-3 py-2">
                      <button disabled={feedPage <= 1} onClick={() => setFeedPage(p => p - 1)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {feedPage} / {totalFeedPages} · {filteredActivities.length} items
                      </span>
                      <button disabled={feedPage >= totalFeedPages} onClick={() => setFeedPage(p => p + 1)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Default view: section-grouped, paginate "Earlier" */
                <div className="space-y-4">
                  {upcomingItems.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-indigo-600 mb-2">Upcoming</p>
                      <div className="space-y-2">{upcomingItems.map(renderActivityCard)}</div>
                    </div>
                  )}
                  {todayItems.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-600 mb-2">Today</p>
                      <div className="space-y-2">{todayItems.map(renderActivityCard)}</div>
                    </div>
                  )}
                  {recentItems.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-600 mb-2">Last 2 Days</p>
                      <div className="space-y-2">{recentItems.map(renderActivityCard)}</div>
                    </div>
                  )}
                  {olderItems.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          Earlier {olderItems.length > FEED_PAGE_SIZE && <span className="font-normal normal-case">({olderItems.length} records)</span>}
                        </p>
                        {olderItems.length > FEED_PAGE_SIZE && (
                          <span className="text-[10px] text-slate-400 tabular-nums">
                            Page {feedPage} / {Math.ceil(olderItems.length / FEED_PAGE_SIZE)}
                          </span>
                        )}
                      </div>
                      <div className="space-y-2">
                        {olderItems.slice((feedPage - 1) * FEED_PAGE_SIZE, feedPage * FEED_PAGE_SIZE).map(renderActivityCard)}
                      </div>
                      {olderItems.length > FEED_PAGE_SIZE && (
                        <div className="flex items-center justify-center gap-3 pt-3">
                          <button disabled={feedPage <= 1} onClick={() => setFeedPage(p => p - 1)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="text-xs text-slate-500 tabular-nums">
                            {feedPage} / {Math.ceil(olderItems.length / FEED_PAGE_SIZE)}
                          </span>
                          <button disabled={feedPage >= Math.ceil(olderItems.length / FEED_PAGE_SIZE)} onClick={() => setFeedPage(p => p + 1)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          /* No donor selected — global feed with filters */
          <div className="flex flex-col h-full overflow-hidden">
            {/* Global filter bar — type only (year/month is in left panel) */}
            <div className="bg-white border-b border-slate-200 px-4 py-1.5 flex items-center gap-2 flex-shrink-0">
              {(feedYear !== null || feedMonth !== null) && (
                <span className="text-[10px] font-semibold text-indigo-600 shrink-0">
                  {feedMonth !== null ? MONTH_NAMES[feedMonth] : ''}{feedYear !== null ? ` ${feedYear}` : ''}
                </span>
              )}
              {([{ k: 'all', l: 'All' }, { k: 'followup', l: 'Follow-up' }, { k: 'donation', l: ind.spend }] as const).map(({ k, l }) => (
                <button key={k} onClick={() => setType(k)}
                  className={`h-6 px-2.5 rounded-full text-[10px] font-semibold whitespace-nowrap transition-colors ${feedType === k ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                  {l}
                </button>
              ))}
              {feedType !== 'all' && (
                <button onClick={() => setType('all')}
                  className="h-6 px-2 text-[10px] text-slate-400 hover:text-red-500 flex items-center gap-0.5 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              )}
              <span className="ml-auto text-[10px] text-slate-400 tabular-nums shrink-0">{globalPaged.total} items</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {globalPaged.total === 0 ? (
                <div className="h-full flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-100 flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-indigo-500" />
                  </div>
                  {hasFilters ? (
                    <>
                      <h3 className="text-base font-bold text-slate-700">No activity found</h3>
                      <p className="text-sm text-slate-400 mt-1">Try adjusting your filters</p>
                    </>
                  ) : (
                    <>
                      <h3 className="text-base font-bold text-slate-700">Select a {ind.donor.toLowerCase()}</h3>
                      <p className="text-sm text-slate-400 mt-1">Click a name on the left to view their activity</p>
                      {access.add && (
                        <button onClick={() => openPanel('add')}
                          className="mt-4 flex items-center gap-2 h-9 px-4 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors">
                          <Plus className="w-4 h-4" /> Add {ind.donor}
                        </button>
                      )}
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {globalPaged.paged.map(a => {
                    const donor = donors.find(d => d.id === a.donorId)
                    const Icon = a.followupType ? (FOLLOWUP_TYPE_ICON[a.followupType] ?? MoreHorizontal) : IndianRupee
                    const iconCls = a.followupType ? FOLLOWUP_TYPE_COLOR[a.followupType] : 'bg-emerald-100 text-emerald-600'
                    return (
                      <div key={a.id}
                        onClick={() => donor && selectDonor(donor)}
                        className={`bg-white rounded-xl px-4 py-3 shadow-sm flex items-center gap-3 ${donor ? 'cursor-pointer hover:shadow-md' : ''} transition-shadow`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${iconCls}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <Avatar name={a.donorName} size="sm" src={donor?.avatar} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-800 truncate">{a.donorName}</p>
                          <p className="text-[10px] text-slate-500 truncate">{a.desc}</p>
                        </div>
                        <p className="text-[10px] text-slate-400 shrink-0 whitespace-nowrap">{relativeTime(a.date)}</p>
                      </div>
                    )
                  })}
                  {globalPaged.pages > 1 && (
                    <div className="flex items-center justify-center gap-3 py-4">
                      <button disabled={feedPage <= 1} onClick={() => setFeedPage(p => p - 1)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-xs text-slate-500 tabular-nums">
                        Page {feedPage} / {globalPaged.pages} · {globalPaged.total} total
                      </span>
                      <button disabled={feedPage >= globalPaged.pages} onClick={() => setFeedPage(p => p + 1)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Right 20%: Always-visible panel (overview / input form) ── */}
      <div className="w-72 shrink-0 flex flex-col border-l border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 flex-shrink-0">
          {panelMode ? (
            <>
              <h3 className="text-sm font-bold text-slate-800">{panelTitle}</h3>
              <button onClick={closePanel}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <h3 className="text-sm font-bold text-slate-800">Overview</h3>
              {access.add && (
                <button onClick={() => openPanel('add')} title={`Add ${ind.donor}`}
                  className="w-6 h-6 flex items-center justify-center bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors">
                  <Plus className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}
        </div>

        {/* Overview panel — shown when no form is open */}
        {!panelMode && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">

            {/* Summary stats */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Total Raised',   value: formatCurrency(donors.reduce((s,d) => s+d.totalDonated, 0)), color: 'text-indigo-600' },
                { label: 'Active Donors',  value: String(donors.filter(d => d.status==='active').length),      color: 'text-emerald-600' },
                { label: `${ind.spend}s`,  value: String(donations.length),                                     color: 'text-violet-600' },
                { label: 'This Month',     value: formatCurrency(donations.filter(d => d.date.startsWith(TODAY.slice(0,7))).reduce((s,d) => s+d.amount, 0)), color: 'text-sky-600' },
              ].map(k => (
                <div key={k.label} className="bg-slate-50 rounded-xl px-3 py-2.5 text-center">
                  <p className={`text-sm font-bold ${k.color} leading-tight tabular-nums`}>{k.value}</p>
                  <p className="text-[9px] text-slate-400 mt-0.5">{k.label}</p>
                </div>
              ))}
            </div>

            {/* Upcoming alerts */}
            <div>
              <p className="text-[9px] font-bold text-amber-600 uppercase tracking-wide mb-2">
                Upcoming {upcomingAlerts.length > 0 && `(${upcomingAlerts.length})`}
              </p>
              {upcomingAlerts.length > 0 ? (
                <div className="space-y-2">
                  {upcomingAlerts.map((a, i) => {
                    const Icon = a.icon
                    return (
                      <button key={i} onClick={() => selectDonor(a.donor)}
                        className="w-full flex items-center gap-2.5 bg-amber-50 hover:bg-amber-100 rounded-xl px-3 py-2.5 text-left transition-colors">
                        <div className={`w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center shrink-0 ${a.color}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-amber-900 truncate">{a.donor.name}</p>
                          <p className="text-[10px] text-amber-700 truncate leading-tight">{a.label}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="bg-emerald-50 rounded-xl px-3 py-3 text-center">
                  <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
                  <p className="text-xs font-semibold text-emerald-700">All clear!</p>
                  <p className="text-[10px] text-emerald-600">No reminders in the next 7 days</p>
                </div>
              )}
            </div>

            {/* Recent followups needing reply */}
            {(() => {
              const noAnswer = donorFollowups
                .filter(f => f.outcome === 'no-answer' || f.outcome === 'busy' || f.outcome === 'not-reachable')
                .slice(-5)
                .reverse()
              if (noAnswer.length === 0) return null
              return (
                <div>
                  <p className="text-[9px] font-bold text-red-500 uppercase tracking-wide mb-2">Needs Follow-up ({noAnswer.length})</p>
                  <div className="space-y-1.5">
                    {noAnswer.map(f => {
                      const donor = donors.find(d => d.id === f.donorId)
                      if (!donor) return null
                      return (
                        <button key={f.id} onClick={() => selectDonor(donor)}
                          className="w-full flex items-center gap-2 bg-red-50 hover:bg-red-100 rounded-xl px-3 py-2 text-left transition-colors">
                          <Avatar name={donor.name} size="sm" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-red-800 truncate">{donor.name}</p>
                            <p className="text-[10px] text-red-600 capitalize">{f.outcome.replace(/-/g,' ')} · {relativeTime(f.createdAt)}</p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })()}
          </div>
        )}

        {/* Input forms — shown when a panel mode is active */}
        {panelMode && (
          <div className="flex-1 overflow-y-auto px-4 py-4">

            {/* ── Add / Edit Donor ── */}
            {(panelMode === 'add' || panelMode === 'edit') && (
              <form onSubmit={submitDonor} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Full Name *</label>
                  <input required value={donorForm.name} onChange={e => updD('name', e.target.value)} className={inpSm} placeholder="Rajesh Mehta" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Phone</label>
                    <input value={donorForm.phone} onChange={e => updD('phone', e.target.value)} className={inpSm} placeholder="9876543210" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Type</label>
                    <select value={donorForm.type} onChange={e => updD('type', e.target.value as Donor['type'])} className={inpSm}>
                      {(['individual','corporate','trust','government'] as const).map(t => (
                        <option key={t} value={t}>{DONOR_TYPE_LABELS[t]}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Email</label>
                  <input type="email" value={donorForm.email} onChange={e => updD('email', e.target.value)} className={inpSm} placeholder="rajesh@email.com" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Organisation</label>
                  <input value={donorForm.organization ?? ''} onChange={e => updD('organization', e.target.value)} className={inpSm} placeholder="TechCorp India" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Status</label>
                    <select value={donorForm.status} onChange={e => updD('status', e.target.value as Donor['status'])} className={inpSm}>
                      {(['active','inactive','closed','prospect'] as const).map(s => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">District</label>
                    <input value={donorForm.district ?? ''} onChange={e => updD('district', e.target.value)} className={inpSm} placeholder="Chennai" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Birthday</label>
                    <input type="date" value={donorForm.birthday ?? ''} onChange={e => updD('birthday', e.target.value)} className={inpSm} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Anniversary</label>
                    <input type="date" value={donorForm.anniversary ?? ''} onChange={e => updD('anniversary', e.target.value)} className={inpSm} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Next Meetup</label>
                  <input type="date" value={donorForm.nextMeetup ?? ''} onChange={e => updD('nextMeetup', e.target.value)} className={inpSm} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Address</label>
                  <input value={donorForm.address ?? ''} onChange={e => updD('address', e.target.value)} className={inpSm} placeholder="12, Anna Nagar, Chennai" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Notes</label>
                  <textarea value={donorForm.notes ?? ''} onChange={e => updD('notes', e.target.value)} className={taSm} rows={2} placeholder="Prefers morning calls…" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Tags</label>
                  <TagsInput value={donorForm.tags} onChange={tags => updD('tags', tags)} suggestions={tagSuggestions} placeholder="Add tags…" />
                </div>
                <div className="flex gap-2 pt-1">
                  <Button type="submit" className="flex-1 h-8 text-xs">{panelMode === 'edit' ? 'Save Changes' : `Add ${ind.donor}`}</Button>
                  <Button type="button" variant="outline" className="flex-1 h-8 text-xs" onClick={closePanel}>Cancel</Button>
                </div>
              </form>
            )}

            {/* ── Followup ── */}
            {panelMode === 'followup' && (
              <form onSubmit={submitFollowup} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Type</label>
                    <select value={followupForm.type} onChange={e => setFollowupForm(f => ({ ...f, type: e.target.value as DonorFollowup['type'] }))} className={inpSm}>
                      {(['call','visit','email','whatsapp','meeting','other'] as const).map(t => (
                        <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Outcome</label>
                    <select value={followupForm.outcome} onChange={e => setFollowupForm(f => ({ ...f, outcome: e.target.value as DonorFollowup['outcome'] }))} className={inpSm}>
                      {(['connected','no-answer','busy','completed','not-reachable'] as const).map(o => (
                        <option key={o} value={o}>{o.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Date</label>
                    <input type="date" value={followupForm.createdAt} onChange={e => setFollowupForm(f => ({ ...f, createdAt: e.target.value }))} className={inpSm} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Staff</label>
                    <input value={followupForm.createdBy} onChange={e => setFollowupForm(f => ({ ...f, createdBy: e.target.value }))} className={inpSm} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Note *</label>
                  <textarea required value={followupForm.note} onChange={e => setFollowupForm(f => ({ ...f, note: e.target.value }))} className={taSm} rows={3} placeholder="What was discussed…" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Next Followup Date</label>
                  <input type="date" value={followupForm.nextFollowupDate ?? ''} onChange={e => setFollowupForm(f => ({ ...f, nextFollowupDate: e.target.value }))} className={inpSm} />
                </div>
                <div className="flex gap-2 pt-1">
                  <Button type="submit" className="flex-1 h-8 text-xs">Add Followup</Button>
                  <Button type="button" variant="outline" className="flex-1 h-8 text-xs" onClick={closePanel}>Cancel</Button>
                </div>
              </form>
            )}

            {/* ── Donation ── */}
            {panelMode === 'donation' && (
              <form onSubmit={submitDonation} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Amount (₹) *</label>
                    <input required type="number" min={1} value={donationForm.amount || ''} onChange={e => setDonationForm(f => ({ ...f, amount: Number(e.target.value) }))} className={inpSm} placeholder="25000" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Date *</label>
                    <input required type="date" value={donationForm.date} onChange={e => setDonationForm(f => ({ ...f, date: e.target.value }))} className={inpSm} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Purpose *</label>
                  <input required value={donationForm.purpose} onChange={e => setDonationForm(f => ({ ...f, purpose: e.target.value }))} className={inpSm} placeholder="Education Fund – FY 2026-27" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Mode</label>
                    <select value={donationForm.mode} onChange={e => setDonationForm(f => ({ ...f, mode: e.target.value as Donation['mode'] }))} className={inpSm}>
                      {(['cash','bank-transfer','upi','cheque','dd'] as const).map(m => (
                        <option key={m} value={m}>{m.replace(/-/g,' ').toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Status</label>
                    <select value={donationForm.status} onChange={e => setDonationForm(f => ({ ...f, status: e.target.value as Donation['status'] }))} className={inpSm}>
                      <option value="received">Received</option>
                      <option value="pending">Pending</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Reference / Cheque No</label>
                  <input value={donationForm.referenceNo ?? ''} onChange={e => setDonationForm(f => ({ ...f, referenceNo: e.target.value }))} className={inpSm} placeholder="NEFT20260628001" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Notes</label>
                  <textarea value={donationForm.notes ?? ''} onChange={e => setDonationForm(f => ({ ...f, notes: e.target.value }))} className={taSm} rows={2} placeholder="Additional notes…" />
                </div>
                <div className="flex gap-2 pt-1">
                  <Button type="submit" className="flex-1 h-8 text-xs">Record {ind.spend}</Button>
                  <Button type="button" variant="outline" className="flex-1 h-8 text-xs" onClick={closePanel}>Cancel</Button>
                </div>
              </form>
            )}

            {/* ── Reminder ── */}
            {panelMode === 'reminder' && (
              <form onSubmit={submitReminder} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Type</label>
                    <select value={reminderForm.type} onChange={e => setReminderForm(f => ({ ...f, type: e.target.value as DonorReminder['type'] }))} className={inpSm}>
                      {(['birthday','anniversary','call','meeting','donation-followup','custom'] as const).map(t => (
                        <option key={t} value={t}>{t.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Date *</label>
                    <input required type="date" value={reminderForm.date} onChange={e => setReminderForm(f => ({ ...f, date: e.target.value }))} className={inpSm} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Title *</label>
                  <input required value={reminderForm.title} onChange={e => setReminderForm(f => ({ ...f, title: e.target.value }))} className={inpSm} placeholder="Call about education fund renewal" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Note</label>
                  <textarea value={reminderForm.note ?? ''} onChange={e => setReminderForm(f => ({ ...f, note: e.target.value }))} className={taSm} rows={2} placeholder="Additional context…" />
                </div>
                <div className="flex gap-2 pt-1">
                  <Button type="submit" className="flex-1 h-8 text-xs">Add Reminder</Button>
                  <Button type="button" variant="outline" className="flex-1 h-8 text-xs" onClick={closePanel}>Cancel</Button>
                </div>
              </form>
            )}

          </div>
        )}
      </div>
    </div>
  )
}
