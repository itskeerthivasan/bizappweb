import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, CalendarDays, Receipt, Package,
  UserCheck, CheckSquare, BarChart3, Settings, Zap, X,
  UsersRound, Shield, Target, FolderKanban, FileText, Headphones, RefreshCw,
  Heart, CalendarRange, Gift,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import { usePlatformStore } from '@/store/platformStore'
import { NAV_VISIBILITY, type Module } from '@/lib/permissions'
import { getIndustryLabels } from '@/lib/industryLabels'

const ICONS: Record<string, React.ElementType> = {
  LayoutDashboard, Users, CalendarDays, Receipt, Package,
  UserCheck, CheckSquare, BarChart3, Settings, UsersRound, Shield,
  Target, FolderKanban, FileText, Headphones, RefreshCw, Heart, CalendarRange, Gift,
}

interface NavItem {
  module: Module
  path: string
  label: string
  icon: string
  industryOnly?: string[]
}

const ALL_NAV: NavItem[] = [
  { module: 'dashboard',    path: '/dashboard',    label: 'Dashboard',         icon: 'LayoutDashboard' },
  { module: 'customers',    path: '/customers',    label: 'Customers',         icon: 'Users' },
  { module: 'leads',        path: '/leads',        label: 'Lead Management',   icon: 'Target',       industryOnly: ['Development Company'] },
  { module: 'proposals',    path: '/proposals',    label: 'Proposals',         icon: 'FileText',     industryOnly: ['Development Company'] },
  { module: 'projects',     path: '/projects',     label: 'Projects',          icon: 'FolderKanban', industryOnly: ['Development Company'] },
  { module: 'members',      path: '/members',      label: 'Members',           icon: 'Heart',        industryOnly: ['NGO'] },
  { module: 'appointments', path: '/appointments', label: 'Appointments',      icon: 'CalendarDays' },
  { module: 'events',       path: '/events',       label: 'Events & Campaigns', icon: 'CalendarRange' },
  { module: 'donors',       path: '/donors',       label: 'Donors',             icon: 'Gift' },
  { module: 'support',      path: '/support',      label: 'Support Tickets',   icon: 'Headphones',   industryOnly: ['Development Company'] },
  { module: 'amc',          path: '/amc',          label: 'AMC & Renewals',    icon: 'RefreshCw',    industryOnly: ['Development Company'] },
  { module: 'billing',      path: '/billing',      label: 'Billing',           icon: 'Receipt' },
  { module: 'inventory',    path: '/inventory',    label: 'Inventory',         icon: 'Package' },
  { module: 'employees',    path: '/employees',    label: 'Employees',         icon: 'UserCheck' },
  { module: 'tasks',        path: '/tasks',        label: 'Tasks',             icon: 'CheckSquare' },
  { module: 'analytics',    path: '/analytics',    label: 'Analytics',         icon: 'BarChart3' },
  { module: 'team',         path: '/team',         label: 'Team',              icon: 'UsersRound' },
  { module: 'admin',        path: '/admin',        label: 'Admin Panel',       icon: 'Shield' },
  { module: 'settings',     path: '/settings',     label: 'Settings',          icon: 'Settings' },
]

interface SidebarProps { open: boolean; onClose: () => void }

export function Sidebar({ open, onClose }: SidebarProps) {
  const tenant = useAuthStore(s => s.tenant)
  const user = useAuthStore(s => s.user)
  const platformTenants = usePlatformStore(s => s.tenants)

  const role = user?.role
  const allowed = role ? NAV_VISIBILITY[role] : []
  const indLabels = getIndustryLabels(tenant?.industry)

  // Use live allowedModules from platformStore when available (reflects super-admin changes without re-login)
  const livePlatformTenant = platformTenants.find(t =>
    t.ownerEmail.toLowerCase() === (user?.email ?? '').toLowerCase()
  )
  const allowedModules = livePlatformTenant?.allowedModules ?? tenant?.allowedModules

  // Industry match: substring check so 'NGO' matches 'NGO / Orphanage', etc.
  function matchesIndustry(tenantIndustry: string | undefined, allowedIndustries: string[]): boolean {
    if (!tenantIndustry) return false
    const t = tenantIndustry.toLowerCase()
    return allowedIndustries.some(ind => {
      const i = ind.toLowerCase()
      return t.includes(i) || i.includes(t)
    })
  }

  const visibleNav = ALL_NAV.filter(n =>
    allowed.includes(n.module) &&
    (!n.industryOnly || matchesIndustry(tenant?.industry, n.industryOnly)) &&
    (!allowedModules || n.module === 'dashboard' || allowedModules.includes(n.module))
  )

  function getLabel(item: NavItem): string {
    switch (item.module) {
      case 'customers': return indLabels.customers
      case 'appointments': return indLabels.appointments
      case 'billing': return indLabels.billing
      case 'inventory': return indLabels.inventory
      case 'employees': return indLabels.employees
      case 'donors': return indLabels.donorPage
      case 'events': return indLabels.eventsPage
      default: return item.label
    }
  }

  return (
    <>
      {open && (
        <div className="fixed top-16 inset-x-0 bottom-0 z-20 bg-black/40 lg:hidden" onClick={onClose} />
      )}

      <aside className={cn(
        'fixed top-16 bottom-0 left-0 z-30 w-64 bg-slate-900 flex flex-col transition-transform duration-200 shrink-0',
        'lg:translate-x-0 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:z-auto',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm leading-none">BizFlow</p>
              <p className="text-slate-400 text-xs mt-0.5 truncate max-w-[100px]">{tenant?.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white p-1 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-thin">
          <div className="space-y-0.5">
            {visibleNav.map(item => {
              const Icon = ICONS[item.icon]
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) => cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  )}
                >
                  <Icon className="w-[18px] h-[18px] flex-shrink-0" strokeWidth={1.8} />
                  {getLabel(item)}
                </NavLink>
              )
            })}
          </div>
        </nav>

        {/* Plan badge */}
        {role !== 'super-admin' && (
          <div className="px-4 py-4 border-t border-slate-800">
            <div className="bg-slate-800 rounded-lg px-3 py-2.5 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Current Plan</p>
                <p className="text-sm font-semibold text-white capitalize">{tenant?.plan ?? 'Growth'}</p>
              </div>
              <NavLink to="/settings" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">Upgrade</NavLink>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
