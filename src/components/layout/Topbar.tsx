import { NavLink, useNavigate } from 'react-router-dom'
import {
  Bell, LogOut, ChevronDown, CheckCircle, Info, AlertTriangle, XCircle, Zap,
  Building2, Repeat2,
  LayoutDashboard, Users, CalendarDays, Receipt, Package,
  UserCheck, CheckSquare, BarChart3, Settings,
  UsersRound, Shield, Target, FolderKanban, FileText, Headphones, RefreshCw,
  Heart, CalendarRange, Gift, Megaphone,
} from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useDataStore } from '@/store/dataStore'
import { useTeamStore } from '@/store/authStore'
import { usePlatformStore } from '@/store/platformStore'
import { Avatar } from '@/components/ui/Avatar'
import { cn } from '@/lib/utils'
import { ROLE_LABELS, ROLE_COLORS, NAV_VISIBILITY, type Module } from '@/lib/permissions'
import { getIndustryLabels } from '@/lib/industryLabels'
import type { TenantNotification } from '@/types'

// ─── Nav data ────────────────────────────────────────────────────────────────

const NAV_ICONS: Record<string, React.ElementType> = {
  LayoutDashboard, Users, CalendarDays, Receipt, Package,
  UserCheck, CheckSquare, BarChart3, Settings, UsersRound, Shield,
  Target, FolderKanban, FileText, Headphones, RefreshCw, Heart, CalendarRange, Gift, Megaphone,
}

interface NavItem { module: Module; path: string; label: string; icon: string; industryOnly?: string[]; requiresEnable?: boolean }

const ALL_NAV: NavItem[] = [
  { module: 'dashboard',    path: '/dashboard',    label: 'Dashboard',    icon: 'LayoutDashboard' },
  { module: 'donors',       path: '/donors',       label: 'Donors',       icon: 'Gift' },
  { module: 'customers',    path: '/customers',    label: 'Customers',    icon: 'Users' },
  { module: 'leads',        path: '/leads',        label: 'Leads',        icon: 'Target' },
  { module: 'proposals',    path: '/proposals',    label: 'Proposals',    icon: 'FileText',     industryOnly: ['Development Company'] },
  { module: 'projects',     path: '/projects',     label: 'Projects',     icon: 'FolderKanban', industryOnly: ['Development Company'] },
  { module: 'members',      path: '/members',      label: 'Members',      icon: 'Heart',        industryOnly: ['NGO'], requiresEnable: true },
  { module: 'appointments', path: '/appointments', label: 'Appointments', icon: 'CalendarDays' },
  { module: 'events',       path: '/events',       label: 'Events',       icon: 'CalendarRange' },
  { module: 'support',      path: '/support',      label: 'Support',      icon: 'Headphones',   industryOnly: ['Development Company'] },
  { module: 'amc',          path: '/amc',          label: 'AMC',          icon: 'RefreshCw',    industryOnly: ['Development Company'] },
  { module: 'billing',      path: '/billing',      label: 'Billing',      icon: 'Receipt' },
  { module: 'inventory',    path: '/inventory',    label: 'Inventory',    icon: 'Package' },
  { module: 'employees',    path: '/employees',    label: 'Employees',    icon: 'UserCheck' },
  { module: 'tasks',        path: '/tasks',        label: 'Tasks',        icon: 'CheckSquare' },
  { module: 'campaigns',    path: '/campaigns',    label: 'Campaigns',    icon: 'Megaphone' },
  { module: 'analytics',    path: '/analytics',    label: 'Analytics',    icon: 'BarChart3',  requiresEnable: true },
  { module: 'team',         path: '/team',         label: 'Team',         icon: 'UsersRound', requiresEnable: true },
  { module: 'admin',        path: '/admin',        label: 'Admin',        icon: 'Shield' },
  { module: 'settings',     path: '/settings',     label: 'Settings',     icon: 'Settings' },
]

function matchesIndustry(tenantIndustry: string | undefined, list: string[]): boolean {
  if (!tenantIndustry) return false
  const t = tenantIndustry.toLowerCase()
  return list.some(i => { const k = i.toLowerCase(); return t.includes(k) || k.includes(t) })
}

// ─── Notification helpers ────────────────────────────────────────────────────

const NOTIF_ICONS: Record<TenantNotification['type'], React.ElementType> = {
  info: Info, warning: AlertTriangle, danger: XCircle, success: CheckCircle,
}
const NOTIF_COLORS: Record<TenantNotification['type'], string> = {
  info: 'text-blue-500', warning: 'text-amber-500', danger: 'text-red-500', success: 'text-emerald-500',
}

// ─── Combined Topbar + Nav ───────────────────────────────────────────────────

export function Topbar() {
  const { user, tenant, logout, updateTenant, markNotificationRead } = useAuthStore()
  const navigate = useNavigate()
  const markPlatformRead = usePlatformStore(s => s.markNotificationRead)
  const platformTenants  = usePlatformStore(s => s.tenants)
  const initialize       = useDataStore(s => s.initialize)
  const initializeTeam   = useTeamStore(s => s.initializeTeam)

  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [notifOpen,    setNotifOpen]    = useState(false)
  const [switcherOpen, setSwitcherOpen] = useState(false)

  // Multi-business switcher — only when the owner has > 1 business assigned
  const assignedTenants = tenant?.assignedTenants ?? []
  const hasMultipleBusinesses = assignedTenants.length > 1

  function switchBusiness(targetTenantId: string) {
    setSwitcherOpen(false)
    const target = assignedTenants.find(t => t.id === targetTenantId)
    if (!target) return
    updateTenant({ id: target.id, name: target.name, industry: target.industry, allowedModules: target.allowedModules })
    initialize(target.industry)
    initializeTeam(target.industry)
    navigate('/dashboard')
  }

  // Nav filtering
  const role    = user?.role
  const allowed = role ? NAV_VISIBILITY[role] : []
  const ind     = getIndustryLabels(tenant?.industry)

  const livePlatformTenant = platformTenants.find(t =>
    t.ownerEmail.toLowerCase() === (user?.email ?? '').toLowerCase()
  )
  const allowedModules = livePlatformTenant?.allowedModules ?? tenant?.allowedModules
  const moduleLabels   = livePlatformTenant?.moduleLabels   ?? tenant?.moduleLabels ?? {}

  const visibleNav = ALL_NAV.filter(n =>
    allowed.includes(n.module) &&
    (!n.industryOnly || matchesIndustry(tenant?.industry, n.industryOnly)) &&
    (!allowedModules || n.module === 'dashboard' || allowedModules.includes(n.module)) &&
    (!n.requiresEnable || (allowedModules?.includes(n.module) ?? false))
  )

  function getLabel(item: NavItem): string {
    // Custom label set by super admin takes highest priority
    if (moduleLabels[item.module]) return moduleLabels[item.module]
    switch (item.module) {
      case 'customers':    return ind.customers
      case 'appointments': return ind.appointments
      case 'billing':      return ind.billing
      case 'inventory':    return ind.inventory
      case 'employees':    return ind.employees
      case 'donors':       return ind.donors
      case 'events':       return ind.events
      default:             return item.label
    }
  }

  // Notifications
  const notifications = tenant?.notifications ?? []
  const unreadCount   = notifications.filter(n => !n.read).length

  const roleLabel = user?.role ? ROLE_LABELS[user.role] : ''
  const roleColor = user?.role ? ROLE_COLORS[user.role] : ''

  function handleMarkRead(nid: string) {
    markNotificationRead(nid)
    if (tenant?.id) markPlatformRead(tenant.id, nid)
  }

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center sticky top-0 z-40 shrink-0">

      {/* ── Left: Tenant business name ───────────────────────────────────── */}
      <div className="relative flex items-center gap-2 px-4 shrink-0 min-w-0 max-w-[220px] border-r border-slate-100 h-full">
        <Building2 className="w-4 h-4 text-indigo-500 shrink-0" />
        <span className="text-sm font-bold text-slate-800 truncate">{tenant?.name ?? 'BizFlow'}</span>

        {/* Business Switcher — only when owner has 2+ businesses assigned by admin */}
        {hasMultipleBusinesses && (
          <>
            <button
              onClick={() => { setSwitcherOpen(v => !v); setUserMenuOpen(false); setNotifOpen(false) }}
              title="Switch Business"
              className="ml-auto shrink-0 w-6 h-6 flex items-center justify-center rounded-md text-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              <Repeat2 className="w-3.5 h-3.5" />
            </button>

            {switcherOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setSwitcherOpen(false)} />
                <div className="absolute left-0 top-full mt-1 z-20 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-800">Switch Business</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Your assigned businesses</p>
                  </div>
                  <div className="p-2 flex flex-col gap-1">
                    {assignedTenants.map(t => {
                      const isActive = tenant?.id === t.id
                      return (
                        <button
                          key={t.id}
                          onClick={() => switchBusiness(t.id)}
                          className={cn(
                            'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all',
                            isActive
                              ? 'bg-indigo-50 border border-indigo-200'
                              : 'hover:bg-slate-50 border border-transparent'
                          )}
                        >
                          <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
                            <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-slate-800 text-xs font-semibold truncate">{t.name}</p>
                            <p className="text-slate-400 text-[10px] truncate">{t.industry}</p>
                          </div>
                          {isActive && <span className="ml-auto text-[9px] font-bold text-indigo-600 bg-indigo-100 px-1.5 py-0.5 rounded-full">Active</span>}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* ── Center: Nav tabs (flex-1, horizontally scrollable) ───────────── */}
      <nav
        className="flex-1 h-full flex overflow-x-auto"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {visibleNav.map(item => {
          const Icon = NAV_ICONS[item.icon]
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                'flex flex-col items-center justify-center gap-[3px] px-[18px] h-full whitespace-nowrap flex-shrink-0',
                'border-b-[3px] transition-all duration-150',
                isActive
                  ? 'border-indigo-600 text-indigo-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              )}
            >
              <Icon className="w-[17px] h-[17px]" strokeWidth={1.9} />
              <span className="text-[10px] font-semibold tracking-wide">{getLabel(item)}</span>
            </NavLink>
          )
        })}
      </nav>

      {/* ── Right: Bell + User ───────────────────────────────────────────── */}
      <div className="flex items-center gap-1 px-3 shrink-0 border-l border-slate-100 h-full">

        {/* Notification bell */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen(v => !v); setUserMenuOpen(false) }}
            className="relative w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 top-full mt-2 z-20 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-800">Notifications</p>
                  {unreadCount > 0 && (
                    <span className="text-xs bg-rose-100 text-rose-600 font-semibold px-2 py-0.5 rounded-full">{unreadCount} unread</span>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-slate-400">
                    <Bell className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                    No notifications
                  </div>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                    {notifications.map(n => {
                      const Icon = NOTIF_ICONS[n.type]
                      return (
                        <div key={n.id} className={cn('px-4 py-3 flex gap-3 items-start', n.read ? 'opacity-60' : 'bg-slate-50')}>
                          <Icon className={cn('w-4 h-4 flex-shrink-0 mt-0.5', NOTIF_COLORS[n.type])} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{n.message}</p>
                            <div className="flex items-center justify-between mt-1.5">
                              <p className="text-[10px] text-slate-400">{n.createdAt}</p>
                              {!n.read && (
                                <button onClick={() => handleMarkRead(n.id)}
                                  className="text-[10px] text-indigo-500 hover:text-indigo-700 font-medium">
                                  Mark read
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => { setUserMenuOpen(v => !v); setNotifOpen(false) }}
            className="flex items-center gap-1.5 px-2 py-1 hover:bg-slate-100 rounded-full transition-colors"
          >
            <Avatar name={user?.name ?? 'User'} size="sm" />
            <div className="hidden sm:block text-left">
              <p className="text-[13px] font-semibold text-slate-800 leading-none">{user?.name}</p>
            </div>
            {roleLabel && (
              <span className={cn('hidden sm:inline text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none', roleColor)}>
                {roleLabel}
              </span>
            )}
            <ChevronDown className={cn('w-3.5 h-3.5 text-slate-400 transition-transform', userMenuOpen && 'rotate-180')} />
          </button>

          {userMenuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-2 z-20 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">

                {/* BizFlow branding (moved from topbar header) */}
                <div className="flex items-center gap-2.5 px-4 py-3 bg-indigo-50 border-b border-indigo-100">
                  <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0">
                    <Zap className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-indigo-900 leading-none">BizFlow</p>
                    <p className="text-[10px] text-indigo-500 mt-0.5">Smart Business Platform</p>
                  </div>
                </div>

                {/* User info */}
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-bold text-slate-900">{user?.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{user?.email}</p>
                  {roleLabel && (
                    <span className={cn('inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full mt-1.5', roleColor)}>
                      {roleLabel}
                    </span>
                  )}
                </div>

                {/* Subscription info */}
                {tenant?.expiryDate && user?.role === 'owner' && (
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wide">Subscription</p>
                    <p className="text-xs font-semibold text-slate-700 mt-0.5 capitalize">{tenant.plan} · expires {tenant.expiryDate}</p>
                  </div>
                )}

                {/* Sign out */}
                <button
                  onClick={() => { logout(); navigate('/login') }}
                  className="flex items-center gap-2 w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
