import { useState, useEffect, useRef } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Topbar } from './Topbar'
import { useAuthStore } from '@/store/authStore'
import { AlertTriangle, Clock, LogOut, Bell, X, CheckCircle, Info, XCircle } from 'lucide-react'
import type { TenantNotification } from '@/types'

const NOTIF_ICON: Record<TenantNotification['type'], React.ElementType> = {
  info: Info, warning: AlertTriangle, danger: XCircle, success: CheckCircle,
}
const NOTIF_BG: Record<TenantNotification['type'], string> = {
  info: 'bg-blue-50 border-blue-200', warning: 'bg-amber-50 border-amber-200',
  danger: 'bg-red-50 border-red-200', success: 'bg-emerald-50 border-emerald-200',
}
const NOTIF_TITLE: Record<TenantNotification['type'], string> = {
  info: 'text-blue-800', warning: 'text-amber-800', danger: 'text-red-800', success: 'text-emerald-800',
}
const NOTIF_ICON_COLOR: Record<TenantNotification['type'], string> = {
  info: 'text-blue-500', warning: 'text-amber-500', danger: 'text-red-500', success: 'text-emerald-500',
}

const BLOCK_MESSAGES: Record<string, { title: string; body: string; color: string }> = {
  suspended:    { title: 'Account Suspended',    body: 'Your account has been suspended by the platform administrator. Please contact BizFlow support to resolve this.', color: 'bg-red-50 border-red-200' },
  inactive:     { title: 'Account Inactive',     body: 'Your account is currently inactive. Please contact your BizFlow administrator to reactivate access.',            color: 'bg-gray-50 border-gray-200' },
  access_denied:{ title: 'Access Denied',        body: 'Access to your account has been denied. Please contact BizFlow support for more information.',                    color: 'bg-red-50 border-red-200' },
  payment_due:  { title: 'Payment Due',          body: 'Your subscription has an outstanding payment. Please clear your dues to restore full access to BizFlow.',        color: 'bg-amber-50 border-amber-200' },
}

function daysUntil(dateStr: string | undefined): number | null {
  if (!dateStr) return null
  return Math.round((new Date(dateStr).getTime() - new Date('2026-06-18').getTime()) / 86400000)
}

export function AppShell() {
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertIdx, setAlertIdx]   = useState(0)
  const { user, tenant, logout, markNotificationRead } = useAuthStore()
  const navigate = useNavigate()
  const shownRef = useRef(false)

  const unreadNotifs = (tenant?.notifications ?? []).filter(n => !n.read)

  useEffect(() => {
    if (shownRef.current) return
    shownRef.current = true
    const sessionKey = `notif-shown-${user?.id}`
    if (unreadNotifs.length > 0 && !sessionStorage.getItem(sessionKey)) {
      sessionStorage.setItem(sessionKey, '1')
      setTimeout(() => { setAlertIdx(0); setAlertOpen(true) }, 800)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Block non-active tenants
  const tenantStatus = tenant?.status
  if (user?.role !== 'super-admin' && tenantStatus && tenantStatus !== 'active') {
    const msg = BLOCK_MESSAGES[tenantStatus] ?? BLOCK_MESSAGES.suspended
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className={`max-w-md w-full rounded-2xl border-2 p-8 text-center shadow-lg ${msg.color}`}>
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">{msg.title}</h2>
          <p className="text-sm text-slate-600 mb-6">{msg.body}</p>
          <div className="text-xs text-slate-400 mb-4">
            Account: <span className="font-medium text-slate-600">{tenant?.name}</span>
          </div>
          <button
            onClick={() => { logout(); navigate('/login') }}
            className="flex items-center gap-2 mx-auto text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 px-5 py-2.5 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </div>
    )
  }

  const expiryDays = daysUntil(tenant?.expiryDate)
  const showExpiryBanner = user?.role === 'owner' && expiryDays !== null && expiryDays <= 30 && expiryDays >= 0

  // Notification popup (on login)
  const currentNotif = unreadNotifs[alertIdx]
  const notifAlert = alertOpen && currentNotif ? (() => {
    const Icon = NOTIF_ICON[currentNotif.type]
    return (
      <div className="fixed inset-0 z-50 flex items-start justify-end p-4 pointer-events-none">
        <div className={`pointer-events-auto w-full max-w-sm rounded-2xl border-2 shadow-2xl shadow-black/20 overflow-hidden ${NOTIF_BG[currentNotif.type]}`}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-black/5">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-semibold text-slate-700">
                Notification {alertIdx + 1} of {unreadNotifs.length}
              </span>
            </div>
            <button onClick={() => setAlertOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-black/10 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="px-4 py-4 flex gap-3">
            <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${NOTIF_ICON_COLOR[currentNotif.type]}`} />
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold mb-1 ${NOTIF_TITLE[currentNotif.type]}`}>{currentNotif.title}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{currentNotif.message}</p>
              <p className="text-[10px] text-slate-400 mt-2">{currentNotif.createdAt}</p>
            </div>
          </div>
          <div className="flex gap-2 px-4 pb-3">
            <button onClick={() => { markNotificationRead(currentNotif.id); setAlertOpen(false) }}
              className="flex-1 h-8 rounded-lg bg-white/60 hover:bg-white text-xs font-semibold text-slate-700 border border-black/10 transition-colors">
              Dismiss
            </button>
            {alertIdx + 1 < unreadNotifs.length && (
              <button onClick={() => setAlertIdx(i => i + 1)}
                className="flex-1 h-8 rounded-lg bg-white/60 hover:bg-white text-xs font-semibold text-indigo-600 border border-black/10 transition-colors">
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    )
  })() : null

  return (
    <div className="flex flex-col min-h-screen bg-[#f0f2f5]">
      {notifAlert}

      {/* Topbar (includes inline nav tabs) */}
      <Topbar />

      {/* Expiry banner */}
      {showExpiryBanner && (
        <div className={`flex items-center gap-3 px-5 py-2 text-sm shrink-0 ${
          expiryDays! <= 7 ? 'bg-red-50 border-b border-red-200 text-red-800' : 'bg-amber-50 border-b border-amber-200 text-amber-800'
        }`}>
          <Clock className="w-4 h-4 flex-shrink-0" />
          <span>
            {expiryDays === 0
              ? 'Your subscription expires today!'
              : `Subscription expires in ${expiryDays} day${expiryDays !== 1 ? 's' : ''} (${tenant!.expiryDate}).`}
            {' '}<span className="font-semibold">Renew now.</span>
          </span>
        </div>
      )}

      {/* Content — full width, starts immediately */}
      <main className="flex-1 overflow-x-hidden px-5 py-4">
        <Outlet />
      </main>
    </div>
  )
}
