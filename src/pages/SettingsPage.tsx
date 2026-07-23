import { useState, useEffect } from 'react'
import { Building2, User, Bell, Shield, CreditCard, Check, Zap, Globe } from 'lucide-react'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { SUBSCRIPTION_PLANS, INDUSTRIES } from '@/lib/constants'
import { useAuthStore } from '@/store/authStore'
import { useDataStore } from '@/store/dataStore'
import { cn } from '@/lib/utils'

const OWNER_TABS = [
  { id: 'business', label: 'Business', icon: Building2 },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'billing', label: 'Subscription', icon: CreditCard },
]

const ADMIN_TABS = [
  { id: 'platform', label: 'Platform', icon: Globe },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
]

const inp = 'h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full bg-white'

const PLATFORM_SETTINGS = [
  { label: 'Allow Self-Registration', desc: 'New businesses can register on their own', defaultOn: true },
  { label: 'Email Verification Required', desc: 'Enforce email verification before first login', defaultOn: false },
  { label: 'Maintenance Mode', desc: 'Show maintenance page to all tenants', defaultOn: false },
  { label: 'Trial Period (14 days)', desc: 'New tenants get a 14-day free trial on Growth plan', defaultOn: true },
  { label: 'Audit Logging', desc: 'Log all admin actions for compliance', defaultOn: true },
]

export function SettingsPage() {
  const { tenant, user, updateTenant, updateUser } = useAuthStore()
  const initialize = useDataStore(s => s.initialize)

  const isSuperAdmin = user?.role === 'super-admin'
  const TABS = isSuperAdmin ? ADMIN_TABS : OWNER_TABS

  const [tab, setTab] = useState(isSuperAdmin ? 'platform' : 'business')
  const [saved, setSaved] = useState(false)

  // Business form
  const [bizName, setBizName] = useState(tenant?.name ?? '')
  const [bizIndustry, setBizIndustry] = useState(tenant?.industry ?? 'Spa & Wellness')
  const [bizPhone, setBizPhone] = useState('+91 99000 00001')
  const [bizGst, setBizGst] = useState('29AABCT1332L1ZY')
  const [bizAddress, setBizAddress] = useState('123 MG Road, Bangalore, Karnataka 560001')

  // Profile form
  const [profName, setProfName] = useState(user?.name ?? '')
  const [profEmail, setProfEmail] = useState(user?.email ?? '')

  useEffect(() => {
    setBizName(tenant?.name ?? '')
    setBizIndustry(tenant?.industry ?? 'Spa & Wellness')
    setProfName(user?.name ?? '')
    setProfEmail(user?.email ?? '')
  }, [tenant, user])

  function flash() { setSaved(true); setTimeout(() => setSaved(false), 2000) }

  function saveBusiness() {
    const prevIndustry = tenant?.industry
    updateTenant({ name: bizName, industry: bizIndustry })
    if (prevIndustry && bizIndustry !== prevIndustry) {
      if (window.confirm(`Switching to "${bizIndustry}" will replace demo data with industry-specific data. Continue?`)) {
        initialize(bizIndustry)
      } else {
        setBizIndustry(prevIndustry)
        updateTenant({ industry: prevIndustry })
        return
      }
    }
    flash()
  }

  function saveProfile() {
    updateUser({ name: profName, email: profEmail })
    flash()
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {isSuperAdmin ? 'Platform administration settings' : 'Manage your business and account settings'}
        </p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar nav */}
        <div className="w-44 flex-shrink-0">
          <nav className="space-y-0.5">
            {TABS.map(t => {
              const Icon = t.icon
              return (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={cn('w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition text-left',
                    tab === t.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                  )}>
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {t.label}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">

          {/* ── Super Admin: Platform tab ──────────────────────────── */}
          {isSuperAdmin && tab === 'platform' && (
            <div className="space-y-4">
              <Card>
                <CardHeader><p className="font-semibold text-slate-800">Platform Information</p></CardHeader>
                <CardBody className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-sm font-medium text-slate-700">Platform Name</label>
                      <input defaultValue="BizFlow" className={inp} />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-sm font-medium text-slate-700">Support Email</label>
                      <input defaultValue="support@bizflow.in" className={inp} />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-slate-700">Default Trial Plan</label>
                    <select defaultValue="growth" className={inp}>
                      {SUBSCRIPTION_PLANS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={flash}>{saved ? <><Check className="w-4 h-4" /> Saved!</> : 'Save Changes'}</Button>
                  </div>
                </CardBody>
              </Card>

              <Card>
                <CardHeader><p className="font-semibold text-slate-800">Platform Toggles</p></CardHeader>
                <CardBody className="space-y-4">
                  {PLATFORM_SETTINGS.map(s => (
                    <label key={s.label} className="flex items-center justify-between cursor-pointer gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800">{s.label}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{s.desc}</p>
                      </div>
                      <input type="checkbox" defaultChecked={s.defaultOn} className="w-4 h-4 accent-indigo-600 flex-shrink-0" />
                    </label>
                  ))}
                </CardBody>
              </Card>

              <Card>
                <CardHeader><p className="font-semibold text-slate-800">Subscription Plans</p></CardHeader>
                <CardBody className="space-y-3">
                  {SUBSCRIPTION_PLANS.map(plan => (
                    <div key={plan.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-200">
                      <div>
                        <p className="font-medium text-slate-800 capitalize">{plan.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{plan.features.join(' · ')}</p>
                      </div>
                      <p className="font-bold text-indigo-600 flex-shrink-0">₹{plan.price.toLocaleString()}<span className="text-xs text-slate-400 font-normal">/mo</span></p>
                    </div>
                  ))}
                  <p className="text-xs text-slate-400">Contact engineering to update plan pricing or features.</p>
                </CardBody>
              </Card>
            </div>
          )}

          {/* ── Owner: Business tab ───────────────────────────────── */}
          {!isSuperAdmin && tab === 'business' && (
            <Card>
              <CardHeader><p className="font-semibold text-slate-800">Business Information</p></CardHeader>
              <CardBody className="space-y-4">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">Business Name</label>
                  <input value={bizName} onChange={e => setBizName(e.target.value)} className={inp} placeholder="Your business name" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">Industry</label>
                  <select value={bizIndustry} onChange={e => setBizIndustry(e.target.value)} className={inp}>
                    {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                  {bizIndustry !== tenant?.industry && (
                    <p className="text-xs text-amber-600 mt-1">⚠ Changing industry will reload demo data for the new sector.</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-slate-700">Phone</label>
                    <input value={bizPhone} onChange={e => setBizPhone(e.target.value)} className={inp} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-slate-700">GST Number</label>
                    <input value={bizGst} onChange={e => setBizGst(e.target.value)} className={inp} />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">Address</label>
                  <textarea rows={2} value={bizAddress} onChange={e => setBizAddress(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none w-full" />
                </div>
                <div className="flex justify-end">
                  <Button onClick={saveBusiness}>
                    {saved ? <><Check className="w-4 h-4" /> Saved!</> : 'Save Changes'}
                  </Button>
                </div>
              </CardBody>
            </Card>
          )}

          {/* ── Profile (all roles) ───────────────────────────────── */}
          {tab === 'profile' && (
            <Card>
              <CardHeader><p className="font-semibold text-slate-800">Your Profile</p></CardHeader>
              <CardBody className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-slate-700">Full Name</label>
                    <input value={profName} onChange={e => setProfName(e.target.value)} className={inp} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-slate-700">Email</label>
                    <input type="email" value={profEmail} onChange={e => setProfEmail(e.target.value)} className={inp} />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">Role</label>
                  <input value={user?.role ?? ''} disabled
                    className="h-10 px-3 rounded-lg border border-slate-200 text-sm bg-slate-50 text-slate-500 capitalize" />
                </div>
                <div className="flex justify-end">
                  <Button onClick={saveProfile}>{saved ? <><Check className="w-4 h-4" /> Saved!</> : 'Save Changes'}</Button>
                </div>
              </CardBody>
            </Card>
          )}

          {/* ── Notifications (owner only) ────────────────────────── */}
          {!isSuperAdmin && tab === 'notifications' && (
            <Card>
              <CardHeader><p className="font-semibold text-slate-800">Notification Preferences</p></CardHeader>
              <CardBody className="space-y-4">
                {[
                  { label: 'New Appointment', desc: 'When a customer books or cancels' },
                  { label: 'Invoice Paid', desc: 'When a payment is received' },
                  { label: 'Low Stock Alert', desc: 'When product stock falls below minimum' },
                  { label: 'Task Due', desc: 'When a task is due within 24 hours' },
                  { label: 'Monthly Report', desc: 'Monthly summary sent on the 1st' },
                ].map(n => (
                  <label key={n.label} className="flex items-center justify-between cursor-pointer">
                    <div>
                      <p className="text-sm font-medium text-slate-800">{n.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{n.desc}</p>
                    </div>
                    <input type="checkbox" defaultChecked className="w-4 h-4 accent-indigo-600" />
                  </label>
                ))}
              </CardBody>
            </Card>
          )}

          {/* ── Security (all roles) ─────────────────────────────── */}
          {tab === 'security' && (
            <Card>
              <CardHeader><p className="font-semibold text-slate-800">Security Settings</p></CardHeader>
              <CardBody className="space-y-4">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">Current Password</label>
                  <input type="password" placeholder="••••••••" className={inp} />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">New Password</label>
                  <input type="password" placeholder="Min. 8 characters" className={inp} />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">Confirm New Password</label>
                  <input type="password" placeholder="Repeat new password" className={inp} />
                </div>
                <div className="flex justify-end">
                  <Button onClick={flash}>{saved ? <><Check className="w-4 h-4" /> Updated!</> : 'Update Password'}</Button>
                </div>
              </CardBody>
            </Card>
          )}

          {/* ── Subscription (owner only) ─────────────────────────── */}
          {!isSuperAdmin && tab === 'billing' && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-800">Current Subscription</p>
                    <span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full">Active</span>
                  </div>
                </CardHeader>
                <CardBody className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                    <Zap className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 text-lg capitalize">{tenant?.plan ?? 'Growth'} Plan</p>
                    <p className="text-sm text-slate-500">Renews on 12 July 2026 · ₹2,499/month</p>
                  </div>
                </CardBody>
              </Card>

              <p className="text-sm font-semibold text-slate-700">Change Plan</p>
              <div className="grid gap-3">
                {SUBSCRIPTION_PLANS.map(plan => (
                  <div key={plan.id} className={cn('flex items-start gap-4 p-4 rounded-xl border-2 transition',
                    tenant?.plan === plan.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'
                  )}>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-slate-900">{plan.name}</p>
                        <p className="font-bold text-indigo-600">₹{plan.price.toLocaleString()}<span className="text-xs text-slate-500 font-normal">/mo</span></p>
                      </div>
                      <ul className="mt-2 flex flex-wrap gap-x-4">
                        {plan.features.map(f => (
                          <li key={f} className="flex items-center gap-1.5 text-xs text-slate-600">
                            <Check className="w-3 h-3 text-emerald-500" /> {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                    {tenant?.plan === plan.id
                      ? <span className="text-xs text-indigo-600 font-semibold mt-1 flex-shrink-0">Current</span>
                      : <Button variant="outline" size="sm" className="flex-shrink-0 mt-1"
                          onClick={() => { updateTenant({ plan: plan.id as 'starter' | 'growth' | 'enterprise' }); flash() }}>
                          Switch
                        </Button>
                    }
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
