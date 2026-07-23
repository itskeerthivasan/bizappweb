import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, Mail, Lock, Eye, EyeOff, FlaskConical, X } from 'lucide-react'
import { useAuthStore, useTeamStore, SUPER_ADMIN_EMAIL, INDUSTRY_DEMOS } from '@/store/authStore'
import { useDataStore } from '@/store/dataStore'
import { getToken } from '@/lib/api'
import { Button } from '@/components/ui/Button'


export function LoginPage() {
  const navigate        = useNavigate()
  const login           = useAuthStore(s => s.login)
  const initializeEmpty = useDataStore(s => s.initializeEmpty)
  const setApiMode      = useDataStore(s => s.setApiMode)
  const loadAll         = useDataStore(s => s.loadAll)
  const tenantEmail     = useDataStore(s => s.tenantEmail)
  const initializeTeam  = useTeamStore(s => s.initializeTeam)
  const teamIndustryKey = useTeamStore(s => s.industryKey)

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [demoOpen, setDemoOpen] = useState(false)
  const demoRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (demoRef.current && !demoRef.current.contains(e.target as Node)) setDemoOpen(false)
    }
    if (demoOpen) document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [demoOpen])

  async function doLogin(em?: string, pw?: string) {
    const loginEmail = (em ?? email).toLowerCase().trim()
    const loginPw    = pw ?? password
    setError('')
    setLoading(true)
    try {
      await login(loginEmail, loginPw)
      const { user, tenant } = useAuthStore.getState()
      const resolvedIndustry = tenant?.industry ?? 'Spa & Wellness'

      if (user?.role !== 'super-admin') {
        if (getToken()) {
          setApiMode(true)
          await loadAll()
        } else if (tenantEmail !== loginEmail) {
          initializeEmpty(resolvedIndustry, loginEmail)
        }
      }

      if (!teamIndustryKey || teamIndustryKey !== resolvedIndustry) {
        initializeTeam(resolvedIndustry)
      }
      navigate('/dashboard')
    } catch {
      setError('Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function quickLogin(em: string, pw: string) {
    setDemoOpen(false)
    setEmail(em)
    setPassword(pw)
    setTimeout(() => doLogin(em, pw), 150)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">

      {/* ── Login Card ─────────────────────────────────────────────────────── */}
      <div className="w-full max-w-[420px]">
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-500 rounded-2xl mb-3 shadow-xl shadow-indigo-500/40">
            <Zap className="w-6 h-6 text-white" strokeWidth={2.5} />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">BizFlow</h1>
          <p className="text-slate-400 mt-1 text-sm">Smart Business Management Platform</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl shadow-black/40 p-7">
          <h2 className="text-lg font-bold text-slate-900 mb-0.5">Welcome back</h2>
          <p className="text-xs text-slate-500 mb-5">Sign in to your account</p>

          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={e => { e.preventDefault(); doLogin() }} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none z-10" />
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  required autoComplete="email"
                  placeholder="you@business.com"
                  className="w-full h-10 pl-10 pr-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none z-10" />
                <input
                  type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  required autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full h-10 pl-10 pr-10 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                />
                <button type="button" onClick={() => setShowPw(v => !v)} tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors z-10">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full h-10 text-sm font-semibold">
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>

            <a href="#" className="block text-center text-sm text-indigo-600 hover:text-indigo-700 font-medium">
              Forgot password?
            </a>
          </form>

          <p className="text-center text-xs text-slate-500 mt-5">
            Need an account? Contact your <span className="font-medium text-slate-700">BizFlow administrator</span>.
          </p>
        </div>
      </div>

      {/* ── Demo Accounts Floating Panel ───────────────────────────────────── */}
      <div ref={demoRef} className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">

        {demoOpen && (
          <div className="w-72 bg-slate-900 border border-white/15 rounded-2xl shadow-2xl shadow-black/60 flex flex-col overflow-hidden max-h-[80vh]">

            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0">
              <div>
                <p className="text-xs font-bold text-white">Demo Accounts</p>
                <p className="text-[10px] text-white/35 mt-0.5">Click any to sign in instantly</p>
              </div>
              <button onClick={() => setDemoOpen(false)}
                className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-y-auto flex flex-col gap-3 p-3">

              {/* Platform */}
              <div>
                <p className="text-[9px] font-bold text-white/25 uppercase tracking-widest mb-1.5 px-1">Platform</p>
                <button
                  onClick={() => quickLogin(SUPER_ADMIN_EMAIL, 'admin123')}
                  disabled={loading}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/25 hover:border-indigo-400/50 transition-all text-left disabled:opacity-50"
                >
                  <span className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center shrink-0 text-white font-bold text-[10px]">SA</span>
                  <div className="min-w-0">
                    <p className="text-white/90 text-xs font-semibold">Super Admin</p>
                    <p className="text-white/35 text-[10px] truncate font-mono">{SUPER_ADMIN_EMAIL}</p>
                  </div>
                </button>
              </div>

              {/* All industries */}
              <div>
                <p className="text-[9px] font-bold text-white/25 uppercase tracking-widest mb-1.5 px-1">Industries — Owner</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {INDUSTRY_DEMOS.map(d => {
                    const initials = d.industry.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()
                    return (
                      <button
                        key={d.email}
                        onClick={() => quickLogin(d.email, d.password)}
                        disabled={loading}
                        className="flex items-center gap-2 px-2.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/12 border border-white/8 hover:border-white/20 transition-all text-left disabled:opacity-50"
                      >
                        <span className={`w-7 h-7 rounded-lg ${d.color} flex items-center justify-center shrink-0 text-white font-bold text-[9px]`}>
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <p className="text-white/80 text-[10px] font-semibold leading-tight truncate">{d.tenantName}</p>
                          <p className="text-white/30 text-[9px] leading-tight truncate">{d.industry}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

            </div>

            <div className="px-4 py-2.5 border-t border-white/10 shrink-0">
              <p className="text-[10px] text-white/25 text-center">
                All passwords: <span className="font-mono text-white/40">demo123</span> · Admin: <span className="font-mono text-white/40">admin123</span>
              </p>
            </div>
          </div>
        )}

        <button
          onClick={() => setDemoOpen(v => !v)}
          title="Demo Accounts"
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            demoOpen
              ? 'bg-indigo-500/30 text-indigo-300 opacity-100'
              : 'text-white/20 hover:text-white/50 opacity-60 hover:opacity-100'
          }`}
        >
          <FlaskConical className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
