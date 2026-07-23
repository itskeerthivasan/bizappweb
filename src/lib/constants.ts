export const INDUSTRIES = [
  'Spa & Wellness',
  'Apartments',
  'Beauty Parlour',
  'Fitness Centre',
  'Property Management',
  'Clinic',
  'Retail Store',
  'Automobile Service',
  'Educational Institution',
  'Service Agency',
  'NGO / Orphanage',
  'Development Company',
  'Expense Tracker',
] as const

export const SUBSCRIPTION_PLANS = [
  { id: 'starter', name: 'Starter', price: 999, features: ['Up to 3 staff', '500 customers', 'Basic reports'] },
  { id: 'growth', name: 'Growth', price: 2499, features: ['Up to 15 staff', '5000 customers', 'Advanced reports', 'SMS alerts'] },
  { id: 'enterprise', name: 'Enterprise', price: 5999, features: ['Unlimited staff', 'Unlimited customers', 'Full analytics', 'API access', 'Priority support'] },
] as const

export const STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700',
  inactive: 'bg-gray-100 text-gray-600',
  closed: 'bg-slate-200 text-slate-600',
  deceased: 'bg-gray-200 text-gray-500',
  relocated: 'bg-purple-100 text-purple-600',
  pending: 'bg-amber-100 text-amber-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-emerald-100 text-emerald-700',
  paid: 'bg-emerald-100 text-emerald-700',
  unpaid: 'bg-red-100 text-red-700',
  overdue: 'bg-orange-100 text-orange-700',
  draft: 'bg-gray-100 text-gray-600',
  'in-progress': 'bg-violet-100 text-violet-700',
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-red-100 text-red-700',
  connected: 'bg-emerald-100 text-emerald-700',
  'no-answer': 'bg-amber-100 text-amber-700',
  busy: 'bg-orange-100 text-orange-700',
  'not-reachable': 'bg-red-100 text-red-700',
  prospect: 'bg-sky-100 text-sky-700',
  received: 'bg-emerald-100 text-emerald-700',
}

export const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { path: '/customers', label: 'Customers', icon: 'Users' },
  { path: '/appointments', label: 'Appointments', icon: 'CalendarDays' },
  { path: '/billing', label: 'Billing', icon: 'Receipt' },
  { path: '/inventory', label: 'Inventory', icon: 'Package' },
  { path: '/employees', label: 'Employees', icon: 'UserCheck' },
  { path: '/tasks', label: 'Tasks', icon: 'CheckSquare' },
  { path: '/analytics', label: 'Analytics', icon: 'BarChart3' },
  { path: '/settings', label: 'Settings', icon: 'Settings' },
] as const
