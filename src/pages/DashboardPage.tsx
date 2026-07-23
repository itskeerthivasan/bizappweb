import { useState } from 'react'
import {
  Users, Receipt, ArrowRight, Building2, Activity, AlertTriangle,
  DollarSign, Clock, Heart, CalendarRange, CreditCard, Zap, CheckCircle,
  Gift, PhoneCall, HandCoins, TrendingUp, UserCheck, Megaphone,
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { Link } from 'react-router-dom'
import { PLATFORM_TENANTS, PLAN_PRICES, PLAN_COLORS, INDUSTRY_COLORS, type TenantRecord } from '@/data/adminData'

// ─── Shared: KPI Stories bar ──────────────────────────────────────────────────

interface StoryChip { icon: React.ElementType; value: string; label: string; gradient: string }

function StoriesBar({ chips }: { chips: StoryChip[] }) {
  return (
    <div className="flex justify-center gap-3 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
      {chips.map((chip, i) => {
        const Icon = chip.icon
        return (
          <div key={i} className={`flex-shrink-0 flex flex-col items-center justify-center gap-1.5 w-[88px] h-[88px] rounded-2xl text-white shadow-sm ${chip.gradient}`}>
            <Icon className="w-5 h-5 opacity-90" strokeWidth={2} />
            <span className="text-base font-bold leading-none tabular-nums text-center px-1">{chip.value}</span>
            <span className="text-[9px] font-semibold opacity-80 text-center px-1.5 leading-tight">{chip.label}</span>
          </div>
        )
      })}
    </div>
  )
}

// ─── Shared: Subscription card ────────────────────────────────────────────────

const MOCK_PAYMENTS = [
  { date: '2026-04-20', amount: 999,  plan: 'Starter',    mode: 'UPI',          ref: 'UPI2026042001' },
  { date: '2026-01-20', amount: 999,  plan: 'Starter',    mode: 'Bank Transfer', ref: 'NEFT20260120' },
  { date: '2025-10-20', amount: 999,  plan: 'Starter',    mode: 'UPI',          ref: 'UPI2025102001' },
]

function SubscriptionCard() {
  const tenant = useAuthStore(s => s.tenant)
  const [showPayments, setShowPayments] = useState(false)

  const expiryDays = (() => {
    if (!tenant?.expiryDate) return null
    return Math.round((new Date(tenant.expiryDate).getTime() - Date.now()) / 86400000)
  })()

  return (
    <Card>
      <CardBody className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Zap className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Subscription</p>
            <p className="text-base font-bold text-slate-900 capitalize">{tenant?.plan ?? 'Starter'} Plan</p>
            <p className="text-xs text-slate-500">Expires: {tenant?.expiryDate ?? '—'}</p>
          </div>
        </div>
        <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border flex-1 ${
          expiryDays === null ? 'bg-slate-50 border-slate-200'
          : expiryDays <= 7  ? 'bg-red-50 border-red-200'
          : expiryDays <= 30 ? 'bg-amber-50 border-amber-200'
          : 'bg-emerald-50 border-emerald-200'
        }`}>
          <Clock className={`w-5 h-5 flex-shrink-0 ${
            expiryDays === null ? 'text-slate-400'
            : expiryDays <= 7  ? 'text-red-500'
            : expiryDays <= 30 ? 'text-amber-500'
            : 'text-emerald-500'
          }`} />
          <div>
            <p className={`text-2xl font-bold tabular-nums leading-none ${
              expiryDays === null ? 'text-slate-700'
              : expiryDays <= 7  ? 'text-red-700'
              : expiryDays <= 30 ? 'text-amber-700'
              : 'text-emerald-700'
            }`}>
              {expiryDays === null ? '—' : expiryDays <= 0 ? 'Expired' : expiryDays}
              {expiryDays !== null && expiryDays > 0 && <span className="text-sm font-medium ml-1">days left</span>}
            </p>
            <p className="text-xs mt-0.5 text-slate-500">
              {expiryDays === null ? 'No expiry set'
              : expiryDays <= 0  ? 'Please renew immediately'
              : expiryDays <= 7  ? 'Renew urgently!'
              : expiryDays <= 30 ? 'Renew soon to avoid interruption'
              : 'Subscription active'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={() => setShowPayments(v => !v)}
            className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 border border-slate-200 px-3 py-2 rounded-lg transition-colors">
            <CreditCard className="w-3.5 h-3.5" /> Payment History
          </button>
          <button className="flex items-center gap-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-2 rounded-lg transition-colors">
            <Zap className="w-3.5 h-3.5" /> Renew / Upgrade
          </button>
        </div>
      </CardBody>
      {showPayments && (
        <div className="border-t border-slate-100">
          <div className="px-5 py-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-800">Payment History</p>
            <button onClick={() => setShowPayments(false)} className="text-xs text-slate-400 hover:text-slate-600">Hide</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[480px]">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Date', 'Plan', 'Amount', 'Mode', 'Reference', 'Status'].map(h => (
                    <th key={h} className="px-5 py-2 text-left font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MOCK_PAYMENTS.map((p, i) => (
                  <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="px-5 py-2.5 text-slate-600">{p.date}</td>
                    <td className="px-5 py-2.5 font-medium text-slate-800">{p.plan}</td>
                    <td className="px-5 py-2.5 font-semibold text-slate-900">₹{p.amount.toLocaleString('en-IN')}</td>
                    <td className="px-5 py-2.5 text-slate-600">{p.mode}</td>
                    <td className="px-5 py-2.5 font-mono text-slate-500">{p.ref}</td>
                    <td className="px-5 py-2.5">
                      <span className="flex items-center gap-1 text-emerald-600 font-medium">
                        <CheckCircle className="w-3 h-3" /> Paid
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-5 py-3 text-xs text-slate-400">For invoice copies or payment queries, contact support@bizflow.in</p>
        </div>
      )}
    </Card>
  )
}

// ─── Shared: Small stat pill ──────────────────────────────────────────────────

function StatPill({ label, value, color = 'text-slate-800' }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="bg-slate-50 rounded-xl px-3 py-2 text-center">
      <p className={`text-base font-bold tabular-nums ${color}`}>{value}</p>
      <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{label}</p>
    </div>
  )
}

// ─── Donor Followup outcome styles ────────────────────────────────────────────

const OUTCOME_STYLE: Record<string, string> = {
  connected:     'bg-emerald-100 text-emerald-700',
  completed:     'bg-emerald-100 text-emerald-700',
  'no-answer':   'bg-amber-100 text-amber-700',
  busy:          'bg-amber-100 text-amber-700',
  'not-reachable':'bg-rose-100 text-rose-600',
}
const TYPE_ICON: Record<string, string> = {
  call: '📞', visit: '🏠', email: '✉️', whatsapp: '💬', meeting: '🤝', other: '📝',
}

// ─── Super Admin Dashboard ───────────────────────────────────────────────────

const SA_TODAY = '2026-06-12'
const EXPIRY_HORIZON = '2026-07-12'

function daysUntil(dateStr: string): number {
  return Math.round((new Date(dateStr).getTime() - new Date(SA_TODAY).getTime()) / 86400000)
}

function AdminKpiCard({ label, value, sub, icon: Icon, color, subColor = 'text-slate-500' }: {
  label: string; value: string; sub: string; icon: React.ElementType; color: string; subColor?: string
}) {
  return (
    <Card>
      <CardBody className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-slate-500 truncate">{label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 leading-none">{value}</p>
          <p className={`text-xs mt-2 font-medium ${subColor}`}>{sub}</p>
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
          <Icon className="w-5 h-5 text-white" strokeWidth={2} />
        </div>
      </CardBody>
    </Card>
  )
}

function SuperAdminDashboard() {
  const tenants = PLATFORM_TENANTS
  const total = tenants.length
  const active = tenants.filter(t => t.status === 'active').length
  const suspended = tenants.filter(t => t.status === 'suspended').length
  const mrr = tenants.filter(t => t.status === 'active').reduce((s, t) => s + PLAN_PRICES[t.plan], 0)
  const newThisMonth = tenants.filter(t => t.createdAt.startsWith('2026-06')).length

  const planBreakdown = (['starter', 'growth', 'enterprise'] as const).map(p => {
    const all = tenants.filter(t => t.plan === p)
    const act = all.filter(t => t.status === 'active')
    return { plan: p.charAt(0).toUpperCase() + p.slice(1), key: p, count: all.length, activeCount: act.length, revenue: act.length * PLAN_PRICES[p], color: PLAN_COLORS[p] }
  })

  const industryMap = new Map<string, number>()
  tenants.forEach(t => industryMap.set(t.industry, (industryMap.get(t.industry) ?? 0) + 1))
  const industryData = Array.from(industryMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, count], i) => ({ name, shortName: name.length > 18 ? name.slice(0, 16) + '…' : name, count, color: INDUSTRY_COLORS[i % INDUSTRY_COLORS.length] }))

  const expiryList = tenants.filter(t => t.renewsAt <= EXPIRY_HORIZON).sort((a, b) => a.renewsAt.localeCompare(b.renewsAt))
  const recentReg = [...tenants].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)
  const mrrTrend = [
    { month: 'Jan', mrr: 38000 }, { month: 'Feb', mrr: 44000 }, { month: 'Mar', mrr: 50500 },
    { month: 'Apr', mrr: 54000 }, { month: 'May', mrr: 59000 }, { month: 'Jun', mrr: mrr },
  ]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-end">
        <Link to="/admin" className="flex items-center gap-2 text-sm font-medium text-violet-700 bg-violet-50 hover:bg-violet-100 px-4 py-2 rounded-lg transition-colors">
          Manage Businesses <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminKpiCard label="Total Businesses" value={String(total)} sub={`${active} active · ${suspended} suspended`} icon={Building2} color="bg-indigo-500" />
        <AdminKpiCard label="Monthly MRR" value={`₹${(mrr / 1000).toFixed(1)}k`} sub="from active plans" icon={DollarSign} color="bg-emerald-500" subColor="text-emerald-600" />
        <AdminKpiCard label="New This Month" value={String(newThisMonth)} sub="registered in June 2026" icon={Activity} color="bg-sky-500" subColor="text-sky-600" />
        <AdminKpiCard label="Suspended" value={String(suspended)} sub={`${Math.round((suspended / total) * 100)}% churn risk`} icon={AlertTriangle} color="bg-rose-500" subColor="text-rose-600" />
      </div>

      <div className="grid xl:grid-cols-3 gap-4">
        <Card className="xl:col-span-2 min-w-0">
          <CardHeader>
            <p className="font-semibold text-slate-800">MRR Growth</p>
            <p className="text-xs text-slate-500 mt-0.5">Monthly Recurring Revenue — last 6 months</p>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={mrrTrend}>
                <defs>
                  <linearGradient id="mrrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                  tickFormatter={v => `₹${(Number(v) / 1000).toFixed(0)}k`} width={50} />
                <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'MRR']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Area type="monotone" dataKey="mrr" stroke="#7c3aed" strokeWidth={2.5} fill="url(#mrrGrad)" name="MRR" />
              </AreaChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <p className="font-semibold text-slate-800">Subscriptions by Plan</p>
          </CardHeader>
          <CardBody className="space-y-4">
            {planBreakdown.map(p => (
              <div key={p.key}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.color }} />
                    <span className="font-medium text-slate-700">{p.plan}</span>
                    <span className="text-xs text-slate-400">({p.count})</span>
                  </div>
                  <span className="text-xs font-semibold text-slate-600">₹{(p.revenue / 1000).toFixed(1)}k/mo</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${Math.round((p.activeCount / total) * 100)}%`, background: p.color }} />
                </div>
                <p className="text-xs text-slate-400 mt-1">{p.activeCount} active</p>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      <div className="grid xl:grid-cols-2 gap-4">
        <Card className="min-w-0">
          <CardHeader>
            <p className="font-semibold text-slate-800">Industry-wise Registrations</p>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={industryData} layout="vertical" margin={{ left: 0, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="shortName" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={110} />
                <Tooltip formatter={(v) => [v, 'Businesses']} contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} name="Businesses">
                  {industryData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card className="min-w-0">
          <CardHeader className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <div>
              <p className="font-semibold text-slate-800">Renewal / Expiry Watch</p>
              <p className="text-xs text-slate-500 mt-0.5">Subscriptions due within 30 days</p>
            </div>
          </CardHeader>
          <div className="divide-y divide-slate-50">
            {expiryList.length === 0 && (
              <p className="px-5 py-8 text-sm text-slate-400 text-center">No renewals due in next 30 days</p>
            )}
            {expiryList.map(t => {
              const days = daysUntil(t.renewsAt)
              return (
                <div key={t.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.industry} · {t.plan}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      days < 0 ? 'bg-red-100 text-red-700' : days <= 7 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {days < 0 ? `${Math.abs(days)}d overdue` : days === 0 ? 'Today' : `${days}d left`}
                    </span>
                    <span className="text-xs text-slate-400">{formatDate(t.renewsAt)}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-slate-800">Recent Registrations</p>
            <p className="text-xs text-slate-500 mt-0.5">Latest businesses to join BizFlow</p>
          </div>
          <Link to="/admin" className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium flex-shrink-0 ml-4">
            All businesses <ArrowRight className="w-3 h-3" />
          </Link>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="border-b border-slate-100">
                {['Business', 'Industry', 'Plan', 'Status', 'Registered', 'Renews'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentReg.map((t: TenantRecord) => (
                <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={t.name} size="sm" />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 truncate">{t.name}</p>
                        <p className="text-xs text-slate-400 truncate">{t.ownerEmail}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-600 text-xs">{t.industry}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: PLAN_COLORS[t.plan] + '22', color: PLAN_COLORS[t.plan] }}>
                      {t.plan.charAt(0).toUpperCase() + t.plan.slice(1)}
                    </span>
                  </td>
                  <td className="px-5 py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-5 py-3 text-slate-500 text-xs">{formatDate(t.createdAt)}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium ${daysUntil(t.renewsAt) < 0 ? 'text-red-600' : daysUntil(t.renewsAt) <= 14 ? 'text-amber-600' : 'text-slate-500'}`}>
                      {formatDate(t.renewsAt)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

// ─── NGO Dashboard ────────────────────────────────────────────────────────────

function NGODashboard() {
  const {
    donors, donations, donorFollowups,
    customers, beneficiaryFollowups, beneficiarySpends,
    ngoEvents, ngoMembers,
    campaigns, campaignRegistrations,
  } = useDataStore()
  const user   = useAuthStore(s => s.user)

  // ── Donor stats ──────────────────────────────────────────────────────────────
  const totalDonors    = donors.length
  const activeDonors   = donors.filter(d => d.status === 'active').length
  const totalDonated   = donations.filter(d => d.status === 'received').reduce((s, d) => s + d.amount, 0)
  const thisMonthDonations = donations
    .filter(d => d.status === 'received' && d.date >= new Date().toISOString().slice(0, 7))
    .reduce((s, d) => s + d.amount, 0)
  const recentDonations = [...donations]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6)
  const recentDonors = [...donors]
    .sort((a, b) => (b.lastDonationDate ?? b.createdAt).localeCompare(a.lastDonationDate ?? a.createdAt))
    .slice(0, 5)
  const recentDonorFollowups = [...donorFollowups]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6)

  // ── Beneficiary stats ─────────────────────────────────────────────────────
  const totalBeneficiaries  = customers.length
  const activeBeneficiaries = customers.filter(c => c.status === 'active').length
  const totalSpends  = beneficiarySpends.reduce((s, sp) => s + sp.amount, 0)
  const recentBeneficiaries = [...customers]
    .sort((a, b) => (b.lastVisit ?? b.createdAt).localeCompare(a.lastVisit ?? a.createdAt))
    .slice(0, 5)
  const recentSpends = [...beneficiarySpends]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6)
  const recentBenFollowups = [...beneficiaryFollowups]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6)

  // ── Events & Members stats ────────────────────────────────────────────────
  const upcomingEvents  = ngoEvents.filter(e => e.status === 'upcoming').length
  const upcomingList    = [...ngoEvents]
    .filter(e => e.status === 'upcoming' || e.status === 'ongoing')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5)
  const activeMembers   = ngoMembers.filter(m => m.status === 'active').length
  const pendingMembers  = ngoMembers.filter(m => m.status === 'pending').length
  const recentMembers   = [...ngoMembers].sort((a, b) => b.joinDate.localeCompare(a.joinDate)).slice(0, 5)

  // ── Campaign stats ────────────────────────────────────────────────────────
  const activeCampaigns = campaigns.filter(c => c.status === 'active').length
  const totalCampaignRegs = campaignRegistrations.length

  const EVENT_COLORS: Record<string, string> = {
    'blood-donation': 'bg-red-100 text-red-700',
    'medical-camp':   'bg-blue-100 text-blue-700',
    'awareness':      'bg-amber-100 text-amber-700',
    'education':      'bg-indigo-100 text-indigo-700',
    'fundraising':    'bg-emerald-100 text-emerald-700',
    'other':          'bg-slate-100 text-slate-600',
  }
  const EVENT_LABELS: Record<string, string> = {
    'blood-donation': 'Blood Donation', 'medical-camp': 'Medical Camp',
    'awareness': 'Awareness', 'education': 'Education',
    'fundraising': 'Fundraising', 'other': 'Other',
  }
  const MEMBER_STATUS_COLORS: Record<string, string> = {
    active: 'bg-emerald-100 text-emerald-700', expired: 'bg-rose-100 text-rose-600',
    pending: 'bg-amber-100 text-amber-700', suspended: 'bg-slate-100 text-slate-500',
  }
  const SPEND_COLORS: Record<string, string> = {
    food: 'bg-amber-100 text-amber-700', medicine: 'bg-rose-100 text-rose-600',
    education: 'bg-indigo-100 text-indigo-700', clothing: 'bg-violet-100 text-violet-700',
    transport: 'bg-sky-100 text-sky-700', other: 'bg-slate-100 text-slate-600',
  }

  return (
    <div className="space-y-5">

      {/* ── KPI stories bar ─────────────────────────────────────────────────── */}
      <StoriesBar chips={[
        { icon: Gift,         value: String(totalDonors),                               label: 'Donors',       gradient: 'bg-gradient-to-br from-indigo-500 to-indigo-700' },
        { icon: HandCoins,    value: `₹${(totalDonated / 1000).toFixed(1)}k`,           label: 'Total Donated', gradient: 'bg-gradient-to-br from-emerald-500 to-emerald-700' },
        { icon: Users,        value: String(totalBeneficiaries),                         label: 'Beneficiaries', gradient: 'bg-gradient-to-br from-sky-500 to-sky-700' },
        { icon: CalendarRange,value: String(upcomingEvents),                             label: 'Events',        gradient: 'bg-gradient-to-br from-violet-500 to-violet-700' },
        { icon: UserCheck,    value: String(activeMembers),                              label: 'Members',       gradient: 'bg-gradient-to-br from-amber-500 to-orange-600' },
        { icon: Megaphone,    value: String(activeCampaigns),                            label: 'Campaigns',     gradient: 'bg-gradient-to-br from-rose-500 to-rose-700' },
      ]} />

      {/* ── Subscription card (owner only) ──────────────────────────────────── */}
      {user?.role === 'owner' && <SubscriptionCard />}

      {/* ── Donors | Beneficiaries ───────────────────────────────────────────── */}
      <div className="grid xl:grid-cols-2 gap-4">

        {/* Donors */}
        <Card className="min-w-0">
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Gift className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">Donors</p>
                <p className="text-[10px] text-slate-400">{totalDonors} total · {activeDonors} active</p>
              </div>
            </div>
            <Link to="/donors" className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium flex-shrink-0">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>

          {/* Donor mini stats */}
          <div className="px-5 pb-3 grid grid-cols-3 gap-2">
            <StatPill label="Total Donors" value={totalDonors} color="text-indigo-700" />
            <StatPill label="Total Donated" value={`₹${(totalDonated / 1000).toFixed(1)}k`} color="text-emerald-700" />
            <StatPill label="This Month" value={`₹${(thisMonthDonations / 1000).toFixed(1)}k`} color="text-sky-700" />
          </div>

          {/* Recent donors list */}
          <div className="divide-y divide-slate-50">
            {recentDonors.length === 0 ? (
              <p className="px-5 py-8 text-sm text-slate-400 text-center">No donors yet</p>
            ) : recentDonors.map(d => (
              <div key={d.id} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50 transition-colors">
                <Avatar name={d.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{d.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{d.phone}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-emerald-700">{formatCurrency(d.totalDonated)}</p>
                  <p className="text-[10px] text-slate-400">{d.donationCount} donations</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Beneficiaries */}
        <Card className="min-w-0">
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-sky-100 rounded-lg flex items-center justify-center">
                <Users className="w-4 h-4 text-sky-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">Beneficiaries</p>
                <p className="text-[10px] text-slate-400">{totalBeneficiaries} total · {activeBeneficiaries} active</p>
              </div>
            </div>
            <Link to="/customers" className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium flex-shrink-0">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>

          {/* Beneficiary mini stats */}
          <div className="px-5 pb-3 grid grid-cols-3 gap-2">
            <StatPill label="Total" value={totalBeneficiaries} color="text-sky-700" />
            <StatPill label="Active" value={activeBeneficiaries} color="text-emerald-700" />
            <StatPill label="Total Spends" value={`₹${(totalSpends / 1000).toFixed(1)}k`} color="text-violet-700" />
          </div>

          {/* Recent beneficiaries list */}
          <div className="divide-y divide-slate-50">
            {recentBeneficiaries.length === 0 ? (
              <p className="px-5 py-8 text-sm text-slate-400 text-center">No beneficiaries yet</p>
            ) : recentBeneficiaries.map(c => (
              <div key={c.id} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50 transition-colors">
                <Avatar name={c.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{c.name}</p>
                  {c.need && <p className="text-[10px] text-slate-400 truncate">{c.need}</p>}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-violet-700">{formatCurrency(c.totalSpent)}</p>
                  <p className="text-[10px] text-slate-400">{c.visits} visits</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── Recent Donations | Donor Followups ──────────────────────────────── */}
      <div className="grid xl:grid-cols-2 gap-4">

        {/* Recent Donations */}
        <Card className="min-w-0">
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <p className="font-semibold text-slate-800">Recent Donations</p>
            </div>
            <Link to="/donors" className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <div className="divide-y divide-slate-50">
            {recentDonations.length === 0 ? (
              <p className="px-5 py-8 text-sm text-slate-400 text-center">No donations recorded yet</p>
            ) : recentDonations.map(d => (
              <div key={d.id} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50 transition-colors">
                <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                  <HandCoins className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">{d.donorName}</p>
                  <p className="text-[10px] text-slate-400">{d.purpose} · {d.mode}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-emerald-700">{formatCurrency(d.amount)}</p>
                  <p className="text-[10px] text-slate-400">{formatDate(d.date)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Donor Followups */}
        <Card className="min-w-0">
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-indigo-500" />
              <p className="font-semibold text-slate-800">Donor Followups</p>
            </div>
            <Link to="/donors" className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <div className="divide-y divide-slate-50">
            {recentDonorFollowups.length === 0 ? (
              <p className="px-5 py-8 text-sm text-slate-400 text-center">No followups recorded yet</p>
            ) : recentDonorFollowups.map(f => {
              const donor = donors.find(d => d.id === f.donorId)
              return (
                <div key={f.id} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50 transition-colors">
                  <span className="text-base shrink-0">{TYPE_ICON[f.type] ?? '📝'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">{donor?.name ?? 'Unknown Donor'}</p>
                    <p className="text-[10px] text-slate-400 truncate line-clamp-1">{f.note || '—'}</p>
                  </div>
                  <div className="text-right shrink-0 space-y-0.5">
                    <span className={`inline-block text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${OUTCOME_STYLE[f.outcome] ?? 'bg-slate-100 text-slate-600'}`}>
                      {f.outcome}
                    </span>
                    <p className="text-[10px] text-slate-400">{f.createdAt.slice(0, 10)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      {/* ── Beneficiary Spends | Beneficiary Followups ───────────────────────── */}
      <div className="grid xl:grid-cols-2 gap-4">

        {/* Beneficiary Spends */}
        <Card className="min-w-0">
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-violet-500" />
              <p className="font-semibold text-slate-800">Beneficiary Spends</p>
            </div>
            <Link to="/customers" className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <div className="divide-y divide-slate-50">
            {recentSpends.length === 0 ? (
              <p className="px-5 py-8 text-sm text-slate-400 text-center">No spends recorded yet</p>
            ) : recentSpends.map(sp => {
              const ben = customers.find(c => c.id === sp.customerId)
              return (
                <div key={sp.id} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50 transition-colors">
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${SPEND_COLORS[sp.category] ?? 'bg-slate-100 text-slate-600'}`}>
                    {sp.category}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">{ben?.name ?? 'Unknown'}</p>
                    <p className="text-[10px] text-slate-400 truncate">{sp.description || '—'}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-violet-700">{formatCurrency(sp.amount)}</p>
                    <p className="text-[10px] text-slate-400">{formatDate(sp.date)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Beneficiary Followups */}
        <Card className="min-w-0">
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-sky-500" />
              <p className="font-semibold text-slate-800">Beneficiary Followups</p>
            </div>
            <Link to="/customers" className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <div className="divide-y divide-slate-50">
            {recentBenFollowups.length === 0 ? (
              <p className="px-5 py-8 text-sm text-slate-400 text-center">No followups recorded yet</p>
            ) : recentBenFollowups.map(f => {
              const ben = customers.find(c => c.id === f.customerId)
              return (
                <div key={f.id} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50 transition-colors">
                  <span className="text-base shrink-0">{TYPE_ICON[f.type] ?? '📝'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">{ben?.name ?? 'Unknown'}</p>
                    <p className="text-[10px] text-slate-400 truncate line-clamp-1">{f.note || '—'}</p>
                  </div>
                  <div className="text-right shrink-0 space-y-0.5">
                    <span className={`inline-block text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${OUTCOME_STYLE[f.outcome] ?? 'bg-slate-100 text-slate-600'}`}>
                      {f.outcome}
                    </span>
                    <p className="text-[10px] text-slate-400">{f.createdAt.slice(0, 10)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      {/* ── Events | Members ─────────────────────────────────────────────────── */}
      <div className="grid xl:grid-cols-2 gap-4">

        {/* Upcoming Events */}
        <Card className="min-w-0">
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-violet-100 rounded-lg flex items-center justify-center">
                <CalendarRange className="w-4 h-4 text-violet-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">Events</p>
                <p className="text-[10px] text-slate-400">{upcomingEvents} upcoming · {totalCampaignRegs} registrations via links</p>
              </div>
            </div>
            <Link to="/events" className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium flex-shrink-0">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <div className="divide-y divide-slate-50">
            {upcomingList.length === 0 ? (
              <p className="px-5 py-8 text-sm text-slate-400 text-center">No upcoming events</p>
            ) : upcomingList.map(e => (
              <div key={e.id} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50 transition-colors">
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${EVENT_COLORS[e.type] ?? 'bg-slate-100 text-slate-600'}`}>
                  {EVENT_LABELS[e.type] ?? e.type}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">{e.title}</p>
                  <p className="text-[10px] text-slate-400 truncate">{e.venue}{e.district ? ` · ${e.district}` : ''}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-semibold text-slate-700">{formatDate(e.date)}</p>
                  <p className="text-[10px] text-slate-400">{e.registered}/{e.capacity}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Members */}
        <Card className="min-w-0">
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-amber-100 rounded-lg flex items-center justify-center">
                <Heart className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">Members</p>
                <p className="text-[10px] text-slate-400">{ngoMembers.length} total · {pendingMembers} pending</p>
              </div>
            </div>
            <Link to="/members" className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium flex-shrink-0">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>

          {/* Member stats */}
          <div className="px-5 pb-3 grid grid-cols-4 gap-2">
            <StatPill label="Total"   value={ngoMembers.length}                                       color="text-slate-800" />
            <StatPill label="Active"  value={activeMembers}                                            color="text-emerald-700" />
            <StatPill label="Pending" value={pendingMembers}                                           color="text-amber-700" />
            <StatPill label="Expired" value={ngoMembers.filter(m => m.status === 'expired').length}   color="text-rose-700" />
          </div>

          <div className="divide-y divide-slate-50">
            {recentMembers.length === 0 ? (
              <p className="px-5 py-8 text-sm text-slate-400 text-center">No members yet</p>
            ) : recentMembers.map(m => (
              <div key={m.id} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50 transition-colors">
                <Avatar name={m.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">{m.name}</p>
                  <p className="text-[10px] text-slate-400">{m.memberNo} · {m.district}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className={`inline-block text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${MEMBER_STATUS_COLORS[m.status] ?? ''}`}>
                    {m.status}
                  </span>
                  <p className="text-[10px] text-slate-400 mt-0.5">{formatDate(m.joinDate)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

// ─── Empty Dashboard (other business types) ───────────────────────────────────

function EmptyDashboard() {
  const user   = useAuthStore(s => s.user)
  const tenant = useAuthStore(s => s.tenant)

  return (
    <div className="space-y-5">
      {user?.role === 'owner' && <SubscriptionCard />}
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
          <Building2 className="w-8 h-8 text-indigo-300" />
        </div>
        <h2 className="text-lg font-bold text-slate-700 mb-1">
          Welcome, {tenant?.name ?? 'your business'}
        </h2>
        <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
          Your dashboard is being set up. Use the navigation above to access your modules.
        </p>
      </div>
    </div>
  )
}

// ─── Route entry point ────────────────────────────────────────────────────────

export function DashboardPage() {
  const user   = useAuthStore(s => s.user)
  const tenant = useAuthStore(s => s.tenant)

  if (user?.role === 'super-admin') return <SuperAdminDashboard />

  const ind = (tenant?.industry ?? '').toLowerCase()
  if (ind.includes('ngo') || ind.includes('orphan') || ind.includes('foundation') || ind.includes('charity')) {
    return <NGODashboard />
  }

  return <EmptyDashboard />
}
