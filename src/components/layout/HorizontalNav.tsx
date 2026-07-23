import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, CalendarDays, Receipt, Package,
  UserCheck, CheckSquare, BarChart3, Settings,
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
  { module: 'dashboard',    path: '/dashboard',    label: 'Dashboard',    icon: 'LayoutDashboard' },
  { module: 'customers',    path: '/customers',    label: 'Customers',    icon: 'Users' },
  { module: 'leads',        path: '/leads',        label: 'Leads',        icon: 'Target',       industryOnly: ['Development Company'] },
  { module: 'proposals',    path: '/proposals',    label: 'Proposals',    icon: 'FileText',     industryOnly: ['Development Company'] },
  { module: 'projects',     path: '/projects',     label: 'Projects',     icon: 'FolderKanban', industryOnly: ['Development Company'] },
  { module: 'members',      path: '/members',      label: 'Members',      icon: 'Heart',        industryOnly: ['NGO'] },
  { module: 'appointments', path: '/appointments', label: 'Appointments', icon: 'CalendarDays' },
  { module: 'events',       path: '/events',       label: 'Events',       icon: 'CalendarRange' },
  { module: 'donors',       path: '/donors',       label: 'Donors',       icon: 'Gift' },
  { module: 'support',      path: '/support',      label: 'Support',      icon: 'Headphones',   industryOnly: ['Development Company'] },
  { module: 'amc',          path: '/amc',          label: 'AMC',          icon: 'RefreshCw',    industryOnly: ['Development Company'] },
  { module: 'billing',      path: '/billing',      label: 'Billing',      icon: 'Receipt' },
  { module: 'inventory',    path: '/inventory',    label: 'Inventory',    icon: 'Package' },
  { module: 'employees',    path: '/employees',    label: 'Employees',    icon: 'UserCheck' },
  { module: 'tasks',        path: '/tasks',        label: 'Tasks',        icon: 'CheckSquare' },
  { module: 'analytics',    path: '/analytics',    label: 'Analytics',    icon: 'BarChart3' },
  { module: 'team',         path: '/team',         label: 'Team',         icon: 'UsersRound' },
  { module: 'admin',        path: '/admin',        label: 'Admin',        icon: 'Shield' },
  { module: 'settings',     path: '/settings',     label: 'Settings',     icon: 'Settings' },
]

function matchesIndustry(tenantIndustry: string | undefined, allowedIndustries: string[]): boolean {
  if (!tenantIndustry) return false
  const t = tenantIndustry.toLowerCase()
  return allowedIndustries.some(ind => {
    const i = ind.toLowerCase()
    return t.includes(i) || i.includes(t)
  })
}

export function HorizontalNav() {
  const tenant = useAuthStore(s => s.tenant)
  const user   = useAuthStore(s => s.user)
  const platformTenants = usePlatformStore(s => s.tenants)

  const role = user?.role
  const allowed = role ? NAV_VISIBILITY[role] : []
  const ind = getIndustryLabels(tenant?.industry)

  const livePlatformTenant = platformTenants.find(t =>
    t.ownerEmail.toLowerCase() === (user?.email ?? '').toLowerCase()
  )
  const allowedModules = livePlatformTenant?.allowedModules ?? tenant?.allowedModules

  const visibleNav = ALL_NAV.filter(n =>
    allowed.includes(n.module) &&
    (!n.industryOnly || matchesIndustry(tenant?.industry, n.industryOnly)) &&
    (!allowedModules || n.module === 'dashboard' || allowedModules.includes(n.module))
  )

  function getLabel(item: NavItem): string {
    switch (item.module) {
      case 'customers':    return ind.customers
      case 'appointments': return ind.appointments
      case 'billing':      return ind.billing
      case 'inventory':    return ind.inventory
      case 'employees':    return ind.employees
      case 'donors':       return ind.donors       // short plural: Donors / Patients / Clients…
      case 'events':       return ind.events        // short plural: Events / Campaigns / Packages…
      default:             return item.label
    }
  }

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-16 z-30 shrink-0">
      <div
        className="flex overflow-x-auto"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {visibleNav.map(item => {
          const Icon = ICONS[item.icon]
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                'flex flex-col items-center justify-center gap-1 px-5 py-3 whitespace-nowrap',
                'flex-shrink-0 border-b-[3px] transition-all duration-150',
                isActive
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={1.9} />
              <span className="text-[11px] font-semibold tracking-wide">{getLabel(item)}</span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
