import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useDataStore } from '@/store/dataStore'
import { Avatar } from '@/components/ui/Avatar'
import {
  Calendar, CheckSquare, LogOut, Users, Gift,
  Clock, Info, AlertTriangle, XCircle, CheckCircle, Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { getIndustryLabels } from '@/lib/industryLabels'
import type { TenantNotification } from '@/types'

const TODAY = '2026-06-18'

const NOTIF_BG: Record<TenantNotification['type'], string> = {
  info: 'bg-blue-100 text-blue-600',
  warning: 'bg-amber-100 text-amber-600',
  danger: 'bg-red-100 text-red-600',
  success: 'bg-emerald-100 text-emerald-600',
}
const NOTIF_ICONS: Record<TenantNotification['type'], React.ElementType> = {
  info: Info, warning: AlertTriangle, danger: XCircle, success: CheckCircle,
}

export function RightPanel() {
  const { user, tenant, logout } = useAuthStore()
  const navigate = useNavigate()
  const appointments = useDataStore(s => s.appointments)
  const tasks = useDataStore(s => s.tasks)
  const ind = getIndustryLabels(tenant?.industry)

  const unreadNotifs = (tenant?.notifications ?? []).filter(n => !n.read).slice(0, 4)
  const todayAppts = appointments
    .filter(a => a.date === TODAY && a.status !== 'cancelled')
    .slice(0, 3)
  const pendingTasks = tasks.filter(t => t.status !== 'completed').slice(0, 4)

  const expiryDays = tenant?.expiryDate
    ? Math.round((new Date(tenant.expiryDate).getTime() - new Date(TODAY).getTime()) / 86400000)
    : null

  const shortcuts = [
    { label: ind.donorPage, icon: Gift, to: '/donors', cls: 'bg-rose-100 text-rose-600' },
    { label: ind.customers, icon: Users, to: '/customers', cls: 'bg-blue-100 text-blue-600' },
    { label: 'Tasks', icon: CheckSquare, to: '/tasks', cls: 'bg-violet-100 text-violet-600' },
    { label: ind.appointments, icon: Calendar, to: '/appointments', cls: 'bg-emerald-100 text-emerald-600' },
  ]

  return (
    <aside className="hidden xl:flex flex-col w-[272px] flex-shrink-0 gap-3 py-4 pr-4 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">

      {/* Profile card */}
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar name={user?.name ?? 'User'} size="md" />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#1c1e21] truncate">{user?.name}</p>
            <p className="text-xs text-[#65676b] truncate">{tenant?.name ?? 'BizFlow'}</p>
          </div>
          <button
            onClick={() => { logout(); navigate('/login') }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {expiryDays !== null && user?.role === 'owner' && (
          <div className={cn(
            'mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs font-medium px-2 py-1.5 rounded-lg',
            expiryDays <= 7 ? 'bg-red-50 text-red-600'
            : expiryDays <= 30 ? 'bg-amber-50 text-amber-700'
            : 'bg-slate-50 text-slate-500'
          )}>
            <Clock className="w-3.5 h-3.5 flex-shrink-0" />
            <span>
              {expiryDays <= 0 ? 'Subscription expired!' : `${expiryDays}d left`}
              {' · '}<span className="capitalize">{tenant!.plan}</span>
            </span>
          </div>
        )}
      </div>

      {/* Quick shortcuts */}
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <p className="text-[11px] font-bold text-[#65676b] uppercase tracking-wider mb-3">Quick Add</p>
        <div className="grid grid-cols-2 gap-2">
          {shortcuts.map(s => {
            const Icon = s.icon
            return (
              <Link key={s.to} to={s.to}
                className="flex flex-col items-center gap-1.5 py-3 rounded-xl hover:bg-slate-50 transition-colors text-center">
                <div className={cn('w-9 h-9 rounded-full flex items-center justify-center', s.cls)}>
                  <Icon className="w-[18px] h-[18px]" />
                </div>
                <span className="text-[11px] font-medium text-[#1c1e21] leading-tight">{s.label}</span>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Today's schedule */}
      {todayAppts.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[11px] font-bold text-[#65676b] uppercase tracking-wider">Today</p>
            <Link to="/appointments" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">See all</Link>
          </div>
          <div className="space-y-3">
            {todayAppts.map(a => (
              <div key={a.id} className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#1c1e21] truncate">{a.customerName}</p>
                  <p className="text-[10px] text-[#65676b]">{a.startTime} · {a.service}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending tasks */}
      {pendingTasks.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[11px] font-bold text-[#65676b] uppercase tracking-wider">Pending Tasks</p>
            <Link to="/tasks" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">See all</Link>
          </div>
          <div className="space-y-2.5">
            {pendingTasks.map(t => (
              <div key={t.id} className="flex items-start gap-2">
                <div className={cn('w-2 h-2 rounded-full mt-1.5 flex-shrink-0',
                  t.priority === 'high' ? 'bg-red-500'
                  : t.priority === 'medium' ? 'bg-amber-500'
                  : 'bg-slate-300'
                )} />
                <p className="text-xs text-[#1c1e21] leading-snug line-clamp-2">{t.title}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unread notifications */}
      {unreadNotifs.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <p className="text-[11px] font-bold text-[#65676b] uppercase tracking-wider mb-3">
            Notifications
            <span className="ml-1 text-rose-500">({unreadNotifs.length})</span>
          </p>
          <div className="space-y-3">
            {unreadNotifs.map(n => {
              const Icon = NOTIF_ICONS[n.type]
              return (
                <div key={n.id} className="flex items-start gap-2.5">
                  <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0', NOTIF_BG[n.type])}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#1c1e21] leading-snug">{n.title}</p>
                    <p className="text-[10px] text-[#65676b] mt-0.5 line-clamp-2 leading-relaxed">{n.message}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Branding footer */}
      <div className="text-center py-3">
        <div className="flex items-center justify-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-indigo-500" />
          <span className="text-xs font-bold text-indigo-600">BizFlow</span>
          <span className="text-xs text-[#65676b]">· Smart Business</span>
        </div>
        <p className="text-[10px] text-[#65676b] mt-0.5">v2.0 · All rights reserved</p>
      </div>
    </aside>
  )
}
