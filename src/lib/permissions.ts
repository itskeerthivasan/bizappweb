import type { UserRole } from '@/types'

export type Module =
  | 'dashboard'
  | 'customers'
  | 'appointments'
  | 'billing'
  | 'inventory'
  | 'employees'
  | 'tasks'
  | 'analytics'
  | 'team'
  | 'settings'
  | 'admin'
  // Development Company modules
  | 'leads'
  | 'projects'
  | 'proposals'
  | 'support'
  | 'amc'
  // NGO modules
  | 'members'
  | 'events'
  | 'donors'
  // Campaigns (all industries)
  | 'campaigns'

export interface Access {
  view: boolean
  add: boolean
  edit: boolean
  delete: boolean
}

type PermMap = Record<Module, Access>

const FULL: Access = { view: true, add: true, edit: true, delete: true }
const VIEW: Access = { view: true, add: false, edit: false, delete: false }
const EDIT: Access = { view: true, add: false, edit: true, delete: false }
const NONE: Access = { view: false, add: false, edit: false, delete: false }

const PERMISSIONS: Record<UserRole, PermMap> = {
  'super-admin': {
    dashboard: FULL, customers: FULL, appointments: FULL, billing: FULL,
    inventory: FULL, employees: FULL, tasks: FULL, analytics: FULL,
    team: FULL, settings: FULL, admin: FULL,
    leads: FULL, projects: FULL, proposals: FULL, support: FULL, amc: FULL,
    members: FULL, events: FULL, donors: FULL, campaigns: FULL,
  },
  'owner': {
    dashboard: FULL, customers: FULL, appointments: FULL, billing: FULL,
    inventory: FULL, employees: FULL, tasks: FULL, analytics: FULL,
    team: FULL, settings: FULL, admin: NONE,
    leads: FULL, projects: FULL, proposals: FULL, support: FULL, amc: FULL,
    members: FULL, events: FULL, donors: FULL, campaigns: FULL,
  },
  'manager': {
    dashboard: VIEW, customers: FULL, appointments: FULL,
    billing: VIEW, inventory: FULL, employees: VIEW, tasks: FULL, analytics: VIEW,
    team: VIEW, settings: NONE, admin: NONE,
    leads: FULL, projects: FULL, proposals: FULL, support: FULL, amc: EDIT,
    members: FULL, events: FULL, donors: FULL, campaigns: FULL,
  },
  'receptionist': {
    dashboard: VIEW, customers: FULL, appointments: FULL,
    billing: NONE, inventory: NONE, employees: NONE,
    tasks: FULL, analytics: NONE, team: NONE, settings: NONE, admin: NONE,
    leads: VIEW, projects: VIEW, proposals: VIEW, support: VIEW, amc: NONE,
    members: VIEW, events: VIEW, donors: VIEW, campaigns: VIEW,
  },
  'accountant': {
    dashboard: VIEW, customers: VIEW, appointments: NONE,
    billing: FULL, inventory: NONE, employees: NONE,
    tasks: FULL, analytics: FULL, team: NONE, settings: NONE, admin: NONE,
    leads: NONE, projects: VIEW, proposals: VIEW, support: NONE, amc: FULL,
    members: NONE, events: NONE, donors: FULL, campaigns: NONE,
  },
  'staff': {
    dashboard: VIEW, customers: NONE, appointments: VIEW,
    billing: NONE, inventory: NONE, employees: NONE,
    tasks: FULL, analytics: NONE, team: NONE, settings: NONE, admin: NONE,
    leads: NONE, projects: VIEW, proposals: NONE, support: VIEW, amc: NONE,
    members: VIEW, events: VIEW, donors: VIEW, campaigns: VIEW,
  },
}

export function getAccess(role: UserRole | undefined, module: Module): Access {
  if (!role) return NONE
  return PERMISSIONS[role]?.[module] ?? NONE
}

/** Nav items each role can see */
export const NAV_VISIBILITY: Record<UserRole, Module[]> = {
  'super-admin': ['dashboard', 'admin', 'settings'],
  'owner': ['dashboard', 'customers', 'leads', 'proposals', 'projects', 'appointments', 'support', 'amc', 'billing', 'inventory', 'employees', 'tasks', 'analytics', 'team', 'settings', 'members', 'events', 'donors', 'campaigns'],
  'manager': ['dashboard', 'customers', 'leads', 'proposals', 'projects', 'appointments', 'support', 'amc', 'billing', 'inventory', 'employees', 'tasks', 'analytics', 'members', 'events', 'donors', 'campaigns'],
  'receptionist': ['dashboard', 'customers', 'leads', 'appointments', 'projects', 'support', 'tasks', 'members', 'events', 'donors', 'campaigns'],
  'accountant': ['dashboard', 'billing', 'analytics', 'tasks', 'proposals', 'amc', 'donors'],
  'staff': ['dashboard', 'appointments', 'tasks', 'projects', 'support', 'members', 'events', 'donors', 'campaigns'],
}

export const ROLE_LABELS: Record<UserRole, string> = {
  'super-admin': 'Super Admin',
  'owner': 'Owner',
  'manager': 'Manager',
  'receptionist': 'Receptionist',
  'accountant': 'Accountant',
  'staff': 'Staff',
}

export const ROLE_COLORS: Record<UserRole, string> = {
  'super-admin': 'bg-purple-100 text-purple-700',
  'owner': 'bg-indigo-100 text-indigo-700',
  'manager': 'bg-blue-100 text-blue-700',
  'receptionist': 'bg-emerald-100 text-emerald-700',
  'accountant': 'bg-amber-100 text-amber-700',
  'staff': 'bg-slate-100 text-slate-600',
}
