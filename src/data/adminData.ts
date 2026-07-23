import type { TenantStatus, TenantNotification } from '@/types'

export type { TenantStatus, TenantNotification }

export interface TenantRecord {
  id: string
  name: string
  industry: string
  plan: 'starter' | 'growth' | 'enterprise'
  status: TenantStatus
  ownerEmail: string
  password: string
  members: number
  revenue: number
  createdAt: string
  renewsAt: string
  expiryDate: string
  allowedModules: string[]
  moduleLabels?: Record<string, string>
  notifications: TenantNotification[]
}

// ─── Module helpers ───────────────────────────────────────────────────────────

export const ALL_MODULES = [
  { key: 'customers',    label: 'Customers / Beneficiaries', group: 'Core' },
  { key: 'donors',       label: 'CRM / Donors / Customers',  group: 'Core' },
  { key: 'appointments', label: 'Appointments / Bookings',   group: 'Core' },
  { key: 'events',       label: 'Events & Campaigns',        group: 'Core' },
  { key: 'campaigns',    label: 'Campaign Registration',     group: 'Core' },
  { key: 'billing',      label: 'Billing & Invoicing',       group: 'Core' },
  { key: 'inventory',    label: 'Inventory / Stock',         group: 'Core' },
  { key: 'employees',    label: 'Employees / Staff',         group: 'Core' },
  { key: 'tasks',        label: 'Tasks',                     group: 'Core' },
  { key: 'analytics',    label: 'Analytics',                 group: 'Core' },
  { key: 'team',         label: 'Team Management',           group: 'Core' },
  { key: 'members',      label: 'Members',                   group: 'NGO' },
  { key: 'leads',        label: 'Lead Management',           group: 'Dev Company' },
  { key: 'proposals',    label: 'Proposals',                 group: 'Dev Company' },
  { key: 'projects',     label: 'Projects',                  group: 'Dev Company' },
  { key: 'support',      label: 'Support Tickets',           group: 'Dev Company' },
  { key: 'amc',          label: 'AMC & Renewals',            group: 'Dev Company' },
] as const

export function getDefaultModules(industry: string): string[] {
  const k = industry.toLowerCase()
  const base = ['dashboard', 'leads']
  if (k.includes('ngo') || k.includes('orphan'))
    return [...base, 'customers', 'members', 'events', 'campaigns', 'donors', 'employees', 'tasks', 'analytics', 'team']
  if (k.includes('development') || k.includes('software'))
    return [...base, 'customers', 'billing', 'employees', 'tasks', 'analytics', 'team', 'proposals', 'projects', 'support', 'amc']
  if (k.includes('expense') || k.includes('family') || k.includes('budget'))
    return [...base, 'billing', 'tasks', 'analytics']
  if (k.includes('apartment') || k.includes('flat') || k.includes('residential'))
    return [...base, 'customers', 'billing', 'employees', 'tasks', 'analytics', 'team']
  if (k.includes('retail') || k.includes('store') || k.includes('shop'))
    return [...base, 'customers', 'billing', 'inventory', 'employees', 'tasks', 'analytics', 'team']
  if (k.includes('auto') || k.includes('car') || k.includes('garage') || k.includes('vehicle'))
    return [...base, 'customers', 'appointments', 'billing', 'inventory', 'employees', 'tasks', 'analytics', 'team']
  if (k.includes('education') || k.includes('school') || k.includes('college'))
    return [...base, 'customers', 'events', 'billing', 'employees', 'tasks', 'analytics', 'team']
  if (k.includes('agency') || k.includes('digital'))
    return [...base, 'customers', 'appointments', 'billing', 'employees', 'tasks', 'analytics', 'team', 'proposals', 'projects']
  // Spa, Beauty, Fitness, Clinic, Property, generic
  return [...base, 'customers', 'appointments', 'billing', 'inventory', 'employees', 'tasks', 'analytics', 'team']
}

// ─── Seed data ────────────────────────────────────────────────────────────────

export const PLATFORM_TENANTS: TenantRecord[] = [
  // Empty — all clients are created by super admin via the dashboard
  /*
  {
    id: 't-01', name: "Priya's Wellness Spa", industry: 'Spa & Wellness',
    plan: 'growth', status: 'active', ownerEmail: 'priya@spa.in', password: 'demo123',
    members: 6, revenue: 284000, createdAt: '2026-01-10', renewsAt: '2026-07-10', expiryDate: '2026-09-10',
    allowedModules: getDefaultModules('Spa & Wellness'), notifications: [],
  },
  {
    id: 't-02', name: 'Sunshine Apartments', industry: 'Apartments',
    plan: 'enterprise', status: 'active', ownerEmail: 'admin@sunshine.in', password: 'demo123',
    members: 12, revenue: 1200000, createdAt: '2025-11-20', renewsAt: '2026-06-20', expiryDate: '2026-11-20',
    allowedModules: getDefaultModules('Apartments'), notifications: [],
  },
  {
    id: 't-03', name: 'Green Leaf Clinic', industry: 'Clinic',
    plan: 'growth', status: 'active', ownerEmail: 'dr.green@clinic.in', password: 'demo123',
    members: 9, revenue: 560000, createdAt: '2026-02-05', renewsAt: '2026-08-05', expiryDate: '2026-10-05',
    allowedModules: getDefaultModules('Clinic'), notifications: [],
  },
  {
    id: 't-04', name: 'Bright Minds Academy', industry: 'Educational Institution',
    plan: 'starter', status: 'active', ownerEmail: 'info@bright.edu', password: 'demo123',
    members: 4, revenue: 95000, createdAt: '2026-03-15', renewsAt: '2026-06-15', expiryDate: '2026-06-25',
    allowedModules: getDefaultModules('Educational Institution'),
    notifications: [
      { id: 'n-t04-1', title: 'Plan Expiring Soon', message: 'Your Starter plan expires on June 25th. Upgrade to Growth to avoid interruption.', type: 'warning', createdAt: '2026-06-10', read: false },
    ],
  },
  {
    id: 't-05', name: 'FastFix Garage', industry: 'Automobile Service',
    plan: 'starter', status: 'payment_due', ownerEmail: 'fix@garage.in', password: 'demo123',
    members: 2, revenue: 0, createdAt: '2026-04-01', renewsAt: '2026-07-01', expiryDate: '2026-07-01',
    allowedModules: getDefaultModules('Automobile Service'),
    notifications: [
      { id: 'n-t05-1', title: 'Payment Overdue', message: 'Your subscription payment is overdue. Please clear dues to restore full access.', type: 'danger', createdAt: '2026-06-01', read: false },
    ],
  },
  {
    id: 't-06', name: 'Style Hub Salon', industry: 'Beauty Parlour',
    plan: 'growth', status: 'active', ownerEmail: 'owner@stylehub.in', password: 'demo123',
    members: 7, revenue: 340000, createdAt: '2026-01-28', renewsAt: '2026-06-28', expiryDate: '2026-08-28',
    allowedModules: getDefaultModules('Beauty Parlour'), notifications: [],
  },
  {
    id: 't-07', name: 'FitZone Gym', industry: 'Fitness Centre',
    plan: 'growth', status: 'active', ownerEmail: 'ops@fitzone.in', password: 'demo123',
    members: 5, revenue: 195000, createdAt: '2026-02-18', renewsAt: '2026-07-18', expiryDate: '2026-09-18',
    allowedModules: getDefaultModules('Fitness Centre'), notifications: [],
  },
  {
    id: 't-08', name: 'Vijay Stores', industry: 'Retail Store',
    plan: 'starter', status: 'active', ownerEmail: 'vijay@stores.in', password: 'demo123',
    members: 3, revenue: 88000, createdAt: '2026-04-10', renewsAt: '2026-07-10', expiryDate: '2026-07-10',
    allowedModules: getDefaultModules('Retail Store'), notifications: [],
  },
  {
    id: 't-09', name: 'PrimeLand Properties', industry: 'Property Management',
    plan: 'enterprise', status: 'active', ownerEmail: 'mgr@primeland.in', password: 'demo123',
    members: 8, revenue: 720000, createdAt: '2025-10-01', renewsAt: '2026-06-15', expiryDate: '2026-10-01',
    allowedModules: getDefaultModules('Property Management'), notifications: [],
  },
  {
    id: 't-10', name: 'CodeCraft Solutions', industry: 'Development Company',
    plan: 'growth', status: 'active', ownerEmail: 'cto@codecraft.in', password: 'demo123',
    members: 6, revenue: 380000, createdAt: '2026-03-01', renewsAt: '2026-09-01', expiryDate: '2026-12-01',
    allowedModules: getDefaultModules('Development Company'), notifications: [],
  },
  {
    id: 't-11', name: 'Arjun Family Finance', industry: 'Expense Tracker',
    plan: 'starter', status: 'active', ownerEmail: 'arjun@family.in', password: 'demo123',
    members: 2, revenue: 0, createdAt: '2026-05-01', renewsAt: '2026-08-01', expiryDate: '2026-08-01',
    allowedModules: getDefaultModules('Expense Tracker'), notifications: [],
  },
  {
    id: 't-12', name: 'Hope Foundation NGO', industry: 'NGO / Orphanage',
    plan: 'starter', status: 'active', ownerEmail: 'demo-ngo@bizflow.in', password: 'demo123',
    members: 4, revenue: 0, createdAt: '2026-04-20', renewsAt: '2026-07-20', expiryDate: '2026-07-20',
    allowedModules: getDefaultModules('NGO / Orphanage'),
    notifications: [
      { id: 'n-t12-1', title: 'Welcome to BizFlow!', message: 'Your Hope Foundation account is now active. All NGO modules — Beneficiaries, Donors, Members, and Events — are ready to use.', type: 'success', createdAt: '2026-04-20', read: false },
      { id: 'n-t12-2', title: 'Subscription Renewing Soon', message: 'Your Starter plan expires on 20 July 2026 (32 days away). Renew before the expiry date to avoid interruption. Contact support@bizflow.in to upgrade.', type: 'warning', createdAt: '2026-06-15', read: false },
    ],
  },
  {
    id: 't-13', name: 'Swift Auto Service', industry: 'Automobile Service',
    plan: 'starter', status: 'suspended', ownerEmail: 'swift@auto.in', password: 'demo123',
    members: 2, revenue: 0, createdAt: '2026-03-05', renewsAt: '2026-06-05', expiryDate: '2026-06-05',
    allowedModules: getDefaultModules('Automobile Service'),
    notifications: [
      { id: 'n-t13-1', title: 'Account Suspended', message: 'Your account has been suspended due to policy violations. Contact support to resolve.', type: 'danger', createdAt: '2026-06-01', read: false },
    ],
  },
  {
    id: 't-14', name: 'NovaTech Agency', industry: 'Service Agency',
    plan: 'enterprise', status: 'active', ownerEmail: 'bd@novatech.in', password: 'demo123',
    members: 15, revenue: 980000, createdAt: '2025-09-01', renewsAt: '2026-09-01', expiryDate: '2026-12-01',
    allowedModules: getDefaultModules('Service Agency'), notifications: [],
  },
  {
    id: 't-15', name: 'MedPlus Clinic', industry: 'Clinic',
    plan: 'growth', status: 'inactive', ownerEmail: 'admin@medplus.in', password: 'demo123',
    members: 7, revenue: 430000, createdAt: '2026-01-05', renewsAt: '2026-07-05', expiryDate: '2026-07-05',
    allowedModules: getDefaultModules('Clinic'),
    notifications: [
      { id: 'n-t15-1', title: 'Account Inactive', message: 'Your account has been set to inactive. Please contact your administrator to reactivate.', type: 'info', createdAt: '2026-06-05', read: false },
    ],
  },
  */
]

export const PLAN_PRICES: Record<string, number> = {
  starter: 999,
  growth: 2499,
  enterprise: 5999,
}

export const PLAN_COLORS: Record<string, string> = {
  starter: '#94a3b8',
  growth: '#6366f1',
  enterprise: '#7c3aed',
}

export const INDUSTRY_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f97316',
  '#eab308', '#22c55e', '#14b8a6', '#06b6d4',
  '#3b82f6', '#a855f7', '#ef4444', '#84cc16',
]
