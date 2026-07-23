import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Tenant, TeamMember, UserRole } from '@/types'
import { randomId } from '@/lib/utils'
import { getDefaultModules } from '@/data/adminData'
import { usePlatformStore } from '@/store/platformStore'
import { authApi, setToken, clearToken } from '@/lib/api'

interface RegisterPayload {
  email: string
  password: string
  businessName: string
  industry: string
  plan: 'starter' | 'growth' | 'enterprise'
}

interface AuthState {
  user: User | null
  tenant: Tenant | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  updateTenant: (updates: Partial<Tenant>) => void
  updateUser: (updates: Partial<User>) => void
  markNotificationRead: (nid: string) => void
  logout: () => void
}

// ── Demo / test accounts ─────────────────────────────────────────────────────
export const SUPER_ADMIN_EMAIL   = 'admin@bizflow.in'
export const UNIVERSAL_DEMO_EMAIL = 'demo@bizflow.in'
const SUPER_ADMIN_PASSWORD = 'admin123'

export const DEMO_TENANT: Tenant = {
  id: 'demo-tenant',
  name: 'BizFlow Demo Spa',
  industry: 'Spa & Wellness',
  plan: 'growth',
  status: 'active',
  ownerEmail: 'owner@demo.in',
  createdAt: '2026-01-01',
}

export interface DemoAccount {
  email: string
  password: string
  role: Exclude<UserRole, 'super-admin'>
  name: string
  label: string
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { email: 'owner@demo.in',      password: 'demo123', role: 'owner',        name: 'Arjun Owner',        label: 'Owner' },
  { email: 'manager@demo.in',    password: 'demo123', role: 'manager',      name: 'Priya Manager',      label: 'Manager' },
  { email: 'reception@demo.in',  password: 'demo123', role: 'receptionist', name: 'Rahul Receptionist', label: 'Receptionist' },
  { email: 'accounts@demo.in',   password: 'demo123', role: 'accountant',   name: 'Anita Accountant',   label: 'Accountant' },
  { email: 'staff@demo.in',      password: 'demo123', role: 'staff',        name: 'Kiran Staff',        label: 'Staff' },
]

const DEMO_MAP = new Map(DEMO_ACCOUNTS.map(a => [a.email, a]))

// ── Per-industry owner demo accounts ─────────────────────────────────────────
export interface IndustryDemo {
  email: string
  password: string
  industry: string
  tenantName: string
  color: string
}

export const INDUSTRY_DEMOS: IndustryDemo[] = [
  { email: 'demo-spa@bizflow.in',        password: 'demo123', industry: 'Spa & Wellness',      tenantName: 'Serenity Wellness Centre',  color: 'bg-pink-500' },
  { email: 'demo-clinic@bizflow.in',     password: 'demo123', industry: 'Clinic',              tenantName: 'HealthFirst Clinic',        color: 'bg-red-500' },
  { email: 'demo-apartments@bizflow.in', password: 'demo123', industry: 'Apartments',          tenantName: 'Prestige Residency',        color: 'bg-indigo-500' },
  { email: 'demo-education@bizflow.in',  password: 'demo123', industry: 'Education',           tenantName: 'BrightMind Academy',        color: 'bg-amber-500' },
  { email: 'demo-fitness@bizflow.in',    password: 'demo123', industry: 'Fitness & Gym',       tenantName: 'PowerFit Gym',              color: 'bg-orange-500' },
  { email: 'demo-ngo@bizflow.in',        password: 'demo123', industry: 'NGO',                 tenantName: 'Hope Foundation',           color: 'bg-emerald-500' },
  { email: 'demo-devco@bizflow.in',      password: 'demo123', industry: 'Development Company', tenantName: 'TechBuild Solutions',       color: 'bg-violet-500' },
  { email: 'demo-retail@bizflow.in',     password: 'demo123', industry: 'Retail Store',        tenantName: 'ShopSmart Retail',          color: 'bg-sky-500' },
  { email: 'demo-auto@bizflow.in',       password: 'demo123', industry: 'Automobile Garage',   tenantName: 'SpeedGear Auto Service',   color: 'bg-slate-400' },
  { email: 'demo-property@bizflow.in',   password: 'demo123', industry: 'Property Management', tenantName: 'ProEstate Management',      color: 'bg-teal-500' },
  { email: 'demo-expense@bizflow.in',    password: 'demo123', industry: 'Expense Tracker',     tenantName: 'MyFamily Budget',           color: 'bg-lime-600' },
  { email: 'demo-agency@bizflow.in',     password: 'demo123', industry: 'Digital Agency',      tenantName: 'CreativeMinds Agency',      color: 'bg-fuchsia-500' },
  { email: 'demo-salon@bizflow.in',      password: 'demo123', industry: 'Beauty Salon',        tenantName: 'Glamour Beauty Studio',     color: 'bg-rose-500' },
]

const INDUSTRY_DEMO_MAP = new Map(INDUSTRY_DEMOS.map(d => [d.email, d]))

// ── Auth store ────────────────────────────────────────────────────────────────
export const useAuthStore = create<AuthState>()(
  persist(
    (set, _get) => ({
      user: null,
      tenant: null,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        const key = email.toLowerCase().trim()

        // ── 1. Try the real API first ──────────────────────────────────────────
        try {
          const data = await authApi.login(key, password)
          setToken(data.token)
          const user: User = {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role as UserRole,
          }
          const tenant: Tenant | null = data.tenant
            ? {
                id: data.tenant.id,
                name: data.tenant.name,
                industry: data.tenant.industry,
                plan: data.tenant.plan as Tenant['plan'],
                status: 'active',
                allowedModules: data.tenant.allowedModules,
                expiryDate: data.tenant.expiryDate ?? undefined,
                ownerEmail: data.user.email,
                createdAt: new Date().toISOString().slice(0, 10),
              }
            : null
          set({ isAuthenticated: true, user, tenant })
          return
        } catch (apiErr) {
          // API returned an auth error (401/403) → don't fall through to demo
          const msg = (apiErr as Error).message ?? ''
          const isNetworkError = msg.includes('Failed to fetch') || msg.includes('NetworkError')
          if (!isNetworkError) {
            // Server is reachable but rejected credentials — try demo fallback only for demo emails
            const isDemoEmail = INDUSTRY_DEMOS.some(d => d.email === key) ||
              ['owner@demo.in','manager@demo.in','reception@demo.in','accounts@demo.in','staff@demo.in'].includes(key) ||
              key === SUPER_ADMIN_EMAIL || key === UNIVERSAL_DEMO_EMAIL
            if (!isDemoEmail) throw apiErr
          }
          // Server unreachable OR demo email → fall through to demo/mock login below
        }

        // ── 2. Demo / mock fallback (offline or demo accounts) ────────────────

        await new Promise<void>(r => setTimeout(r, 400))

        // Super Admin (demo/offline)
        if (key === SUPER_ADMIN_EMAIL && password === SUPER_ADMIN_PASSWORD) {
          const admin: User = { id: 'super-admin-1', name: 'BizFlow Admin', email: key, role: 'super-admin' }
          const adminTenant: Tenant = { id: 'system', name: 'BizFlow HQ', industry: 'Platform', plan: 'enterprise', status: 'active' }
          set({ isAuthenticated: true, user: admin, tenant: adminTenant })
          return
        }

        // Platform store tenants
        const platformTenant = usePlatformStore.getState().getTenantByEmail(key)
        if (platformTenant && platformTenant.password === password) {
          const { status, name, industry, plan, id, ownerEmail, createdAt, expiryDate, allowedModules, notifications } = platformTenant
          if (status !== 'active') {
            const msgs: Record<string, string> = {
              suspended: 'Your account has been suspended. Contact BizFlow support.',
              inactive: 'Your account is inactive. Contact your administrator.',
            }
            throw new Error(msgs[status] ?? 'Account access restricted.')
          }
          const user: User = { id: `owner-${id}`, name: name.split(' ')[0], email: key, role: 'owner' }
          set({ isAuthenticated: true, user, tenant: { id, name, industry, plan, status, ownerEmail, createdAt, expiryDate, allowedModules, notifications } })
          return
        }

        // Demo role accounts
        const demo = DEMO_MAP.get(key)
        if (demo) {
          const user: User = { id: `demo-${demo.role}`, name: demo.name, email: key, role: demo.role }
          set({ isAuthenticated: true, user, tenant: DEMO_TENANT })
          return
        }

        // Universal demo account (offline fallback)
        if (key === UNIVERSAL_DEMO_EMAIL && password === 'demo123') {
          const user: User = { id: 'universal-demo', name: 'Demo User', email: key, role: 'owner' }
          const tenant: Tenant = { id: 'demo-universal', name: 'BizFlow Demo', industry: 'Demo', plan: 'enterprise', status: 'active', ownerEmail: key, createdAt: '2026-01-01' }
          set({ isAuthenticated: true, user, tenant })
          return
        }

        // Per-industry demo accounts
        const indDemo = INDUSTRY_DEMO_MAP.get(key)
        if (indDemo && password === indDemo.password) {
          const user: User = { id: `owner-${key}`, name: 'Demo Owner', email: key, role: 'owner' }
          const platformRec = usePlatformStore.getState().tenants.find(t =>
            t.industry.toLowerCase().split('/')[0].trim() === indDemo.industry.toLowerCase().split('/')[0].trim()
          )
          const indTenant: Tenant = {
            id: `tenant-${key}`, name: indDemo.tenantName,
            industry: indDemo.industry, plan: 'growth', status: 'active',
            ownerEmail: key, createdAt: '2026-01-01',
            allowedModules: getDefaultModules(indDemo.industry),
            expiryDate: platformRec?.expiryDate,
            notifications: platformRec?.notifications ?? [],
          }
          set({ isAuthenticated: true, user, tenant: indTenant })
          return
        }

        throw new Error('Invalid email or password.')
      },

      register: async ({ email: _email, password: _pw, businessName: _businessName, industry: _industry, plan: _plan }: RegisterPayload) => {
        // Self-registration is disabled — tenants are created by super admin only
        throw new Error('Self-registration is disabled. Please contact the platform administrator.')
      },

      updateTenant: (updates) => {
        set(s => ({ tenant: s.tenant ? { ...s.tenant, ...updates } : s.tenant }))
      },

      updateUser: (updates) => {
        set(s => ({ user: s.user ? { ...s.user, ...updates } : s.user }))
      },

      markNotificationRead: (nid) => {
        set(s => ({
          tenant: s.tenant
            ? { ...s.tenant, notifications: (s.tenant.notifications ?? []).map(n => n.id === nid ? { ...n, read: true } : n) }
            : s.tenant,
        }))
      },

      logout: () => { clearToken(); set({ user: null, tenant: null, isAuthenticated: false }) },
    }),
    { name: 'bizflow-auth' }
  )
)

// ── Team Members store ────────────────────────────────────────────────────────
interface TeamState {
  industryKey: string
  members: TeamMember[]
  initializeTeam: (industry: string) => void
  addMember: (m: Omit<TeamMember, 'id'>) => void
  updateMember: (id: string, updates: Partial<TeamMember>) => void
  deleteMember: (id: string) => void
}

type SeedMember = Omit<TeamMember, 'id'>

const INDUSTRY_TEAM_SEEDS: Record<string, SeedMember[]> = {
  default: [
    { name: 'Priya Sharma',   email: 'manager@demo.in',   role: 'manager',      jobTitle: 'Manager',          status: 'active', joinDate: '2026-01-10' },
    { name: 'Rahul Nair',     email: 'reception@demo.in', role: 'receptionist', jobTitle: 'Receptionist',     status: 'active', joinDate: '2026-02-15' },
    { name: 'Anita Verma',    email: 'accounts@demo.in',  role: 'accountant',   jobTitle: 'Accountant',       status: 'active', joinDate: '2026-03-01' },
    { name: 'Kiran Patel',    email: 'staff@demo.in',     role: 'staff',        jobTitle: 'Staff',            status: 'active', joinDate: '2026-04-20' },
  ],
  spa: [
    { name: 'Meera Menon',    email: 'meera@spa.demo',    role: 'manager',      jobTitle: 'Head Therapist',   status: 'active', joinDate: '2025-11-01' },
    { name: 'Divya Pillai',   email: 'divya@spa.demo',    role: 'receptionist', jobTitle: 'Front Desk',       status: 'active', joinDate: '2026-01-05' },
    { name: 'Rohan Joshi',    email: 'rohan@spa.demo',    role: 'accountant',   jobTitle: 'Bookkeeper',       status: 'active', joinDate: '2026-02-10' },
    { name: 'Sana Sheikh',    email: 'sana@spa.demo',     role: 'staff',        jobTitle: 'Therapist',        status: 'active', joinDate: '2026-03-15' },
    { name: 'Lakshmi Rao',    email: 'lakshmi@spa.demo',  role: 'staff',        jobTitle: 'Wellness Coach',   status: 'active', joinDate: '2026-04-01' },
  ],
  clinic: [
    { name: 'Dr. Arun Kumar', email: 'arun@clinic.demo',  role: 'manager',      jobTitle: 'Senior Doctor',    status: 'active', joinDate: '2025-09-01' },
    { name: 'Nisha Thomas',   email: 'nisha@clinic.demo', role: 'staff',        jobTitle: 'Head Nurse',       status: 'active', joinDate: '2025-10-15' },
    { name: 'Preethi Raj',    email: 'preethi@clinic.demo', role: 'receptionist', jobTitle: 'Patient Coordinator', status: 'active', joinDate: '2026-01-20' },
    { name: 'Ajay Kapoor',    email: 'ajay@clinic.demo',  role: 'accountant',   jobTitle: 'Medical Biller',   status: 'active', joinDate: '2026-02-01' },
    { name: 'Dr. Sneha Iyer', email: 'sneha@clinic.demo', role: 'staff',        jobTitle: 'General Physician',status: 'active', joinDate: '2026-03-10' },
  ],
  apartments: [
    { name: 'Vijay Krishnan', email: 'vijay@apt.demo',    role: 'manager',      jobTitle: 'Property Manager', status: 'active', joinDate: '2025-08-01' },
    { name: 'Rekha Nambiar',  email: 'rekha@apt.demo',    role: 'receptionist', jobTitle: 'Admin Executive',  status: 'active', joinDate: '2025-12-10' },
    { name: 'Suresh Babu',    email: 'suresh@apt.demo',   role: 'accountant',   jobTitle: 'Finance Officer',  status: 'active', joinDate: '2026-01-15' },
    { name: 'Binu Joseph',    email: 'binu@apt.demo',     role: 'staff',        jobTitle: 'Maintenance Head', status: 'active', joinDate: '2026-02-20' },
    { name: 'Geetha Nair',    email: 'geetha@apt.demo',   role: 'staff',        jobTitle: 'Security Officer', status: 'active', joinDate: '2026-03-05' },
  ],
  education: [
    { name: 'Prof. Sundar',   email: 'sundar@edu.demo',   role: 'manager',      jobTitle: 'Academic Head',    status: 'active', joinDate: '2025-07-01' },
    { name: 'Kavitha Raj',    email: 'kavitha@edu.demo',  role: 'staff',        jobTitle: 'Senior Teacher',   status: 'active', joinDate: '2025-08-15' },
    { name: 'Manu Pillai',    email: 'manu@edu.demo',     role: 'receptionist', jobTitle: 'Admissions Desk',  status: 'active', joinDate: '2026-01-10' },
    { name: 'Bindhu Menon',   email: 'bindhu@edu.demo',   role: 'accountant',   jobTitle: 'Fees Manager',     status: 'active', joinDate: '2026-02-05' },
    { name: 'Rahul Das',      email: 'rahul@edu.demo',    role: 'staff',        jobTitle: 'Class Coordinator',status: 'active', joinDate: '2026-03-01' },
  ],
  fitness: [
    { name: 'Arjun Mehta',    email: 'arjun@gym.demo',    role: 'manager',      jobTitle: 'Head Coach',       status: 'active', joinDate: '2025-10-01' },
    { name: 'Deepa Singh',    email: 'deepa@gym.demo',    role: 'staff',        jobTitle: 'Personal Trainer', status: 'active', joinDate: '2025-11-20' },
    { name: 'Ravi Kumar',     email: 'ravi@gym.demo',     role: 'receptionist', jobTitle: 'Front Desk',       status: 'active', joinDate: '2026-01-15' },
    { name: 'Ananya Roy',     email: 'ananya@gym.demo',   role: 'accountant',   jobTitle: 'Finance Manager',  status: 'active', joinDate: '2026-02-10' },
    { name: 'Siva Prakash',   email: 'siva@gym.demo',     role: 'staff',        jobTitle: 'Yoga Instructor',  status: 'active', joinDate: '2026-03-20' },
  ],
  ngo: [
    { name: 'Farida Khan',    email: 'farida@ngo.demo',   role: 'manager',      jobTitle: 'Program Manager',  status: 'active', joinDate: '2025-06-01' },
    { name: 'Thomas George',  email: 'thomas@ngo.demo',   role: 'staff',        jobTitle: 'Field Volunteer',  status: 'active', joinDate: '2025-09-15' },
    { name: 'Neethu Raj',     email: 'neethu@ngo.demo',   role: 'receptionist', jobTitle: 'Outreach Officer', status: 'active', joinDate: '2026-01-05' },
    { name: 'Joseph Mathew',  email: 'joseph@ngo.demo',   role: 'accountant',   jobTitle: 'Grants Officer',   status: 'active', joinDate: '2026-02-01' },
    { name: 'Latha Suresh',   email: 'latha@ngo.demo',    role: 'staff',        jobTitle: 'Social Worker',    status: 'active', joinDate: '2026-03-10' },
  ],
  devco: [
    { name: 'Karthik Raman',  email: 'karthik@dev.demo',  role: 'manager',      jobTitle: 'Tech Lead',        status: 'active', joinDate: '2025-08-01' },
    { name: 'Priya Anand',    email: 'priya@dev.demo',    role: 'staff',        jobTitle: 'Senior Developer', status: 'active', joinDate: '2025-10-10' },
    { name: 'Sreejith Nair',  email: 'sreejith@dev.demo', role: 'staff',        jobTitle: 'Backend Engineer', status: 'active', joinDate: '2026-01-15' },
    { name: 'Meenakshi R',    email: 'meenakshi@dev.demo',role: 'receptionist', jobTitle: 'Project Coordinator', status: 'active', joinDate: '2026-02-05' },
    { name: 'Balaji S',       email: 'balaji@dev.demo',   role: 'accountant',   jobTitle: 'Finance Manager',  status: 'active', joinDate: '2026-03-01' },
  ],
  retail: [
    { name: 'Sunil Gupta',    email: 'sunil@retail.demo', role: 'manager',      jobTitle: 'Store Manager',    status: 'active', joinDate: '2025-09-01' },
    { name: 'Pooja Sharma',   email: 'pooja@retail.demo', role: 'staff',        jobTitle: 'Sales Executive',  status: 'active', joinDate: '2025-11-15' },
    { name: 'Rinu Raj',       email: 'rinu@retail.demo',  role: 'receptionist', jobTitle: 'Cashier',          status: 'active', joinDate: '2026-01-10' },
    { name: 'Deepak Mishra',  email: 'deepak@retail.demo',role: 'accountant',   jobTitle: 'Inventory Manager',status: 'active', joinDate: '2026-02-15' },
    { name: 'Simi Paul',      email: 'simi@retail.demo',  role: 'staff',        jobTitle: 'Customer Service', status: 'active', joinDate: '2026-03-20' },
  ],
  auto: [
    { name: 'Murali Krishnan',email: 'murali@auto.demo',  role: 'manager',      jobTitle: 'Workshop Manager', status: 'active', joinDate: '2025-10-01' },
    { name: 'Anil Kumar',     email: 'anil@auto.demo',    role: 'staff',        jobTitle: 'Senior Mechanic',  status: 'active', joinDate: '2025-12-10' },
    { name: 'Shyam Nair',     email: 'shyam@auto.demo',   role: 'receptionist', jobTitle: 'Service Advisor',  status: 'active', joinDate: '2026-01-20' },
    { name: 'Benny Thomas',   email: 'benny@auto.demo',   role: 'accountant',   jobTitle: 'Parts Manager',    status: 'active', joinDate: '2026-02-10' },
    { name: 'Jomon Philip',   email: 'jomon@auto.demo',   role: 'staff',        jobTitle: 'Auto Electrician', status: 'active', joinDate: '2026-03-15' },
  ],
  property: [
    { name: 'Rajeev Menon',   email: 'rajeev@prop.demo',  role: 'manager',      jobTitle: 'Estate Manager',   status: 'active', joinDate: '2025-08-15' },
    { name: 'Sindhu Raj',     email: 'sindhu@prop.demo',  role: 'receptionist', jobTitle: 'Admin Executive',  status: 'active', joinDate: '2025-12-01' },
    { name: 'George Mathew',  email: 'george@prop.demo',  role: 'accountant',   jobTitle: 'Finance Head',     status: 'active', joinDate: '2026-01-10' },
    { name: 'Jithin Kurian',  email: 'jithin@prop.demo',  role: 'staff',        jobTitle: 'Maintenance Staff',status: 'active', joinDate: '2026-02-20' },
  ],
  expense: [
    { name: 'Arun Pillai',    email: 'arun@exp.demo',     role: 'manager',      jobTitle: 'Budget Manager',   status: 'active', joinDate: '2026-01-01' },
    { name: 'Lekha Suresh',   email: 'lekha@exp.demo',    role: 'accountant',   jobTitle: 'Finance Analyst',  status: 'active', joinDate: '2026-02-01' },
    { name: 'Bindu Nair',     email: 'bindu@exp.demo',    role: 'staff',        jobTitle: 'Family Member',    status: 'active', joinDate: '2026-03-01' },
  ],
  agency: [
    { name: 'Vivek Menon',    email: 'vivek@agency.demo', role: 'manager',      jobTitle: 'Creative Director',status: 'active', joinDate: '2025-09-01' },
    { name: 'Reshma Patel',   email: 'reshma@agency.demo',role: 'staff',        jobTitle: 'UI/UX Designer',   status: 'active', joinDate: '2025-11-10' },
    { name: 'Arjun Das',      email: 'arjun@agency.demo', role: 'staff',        jobTitle: 'Content Strategist',status:'active', joinDate: '2026-01-15' },
    { name: 'Nisha Raj',      email: 'nisha@agency.demo', role: 'receptionist', jobTitle: 'Client Manager',   status: 'active', joinDate: '2026-02-05' },
    { name: 'Deepak Nair',    email: 'deepak@agency.demo',role: 'accountant',   jobTitle: 'Finance Manager',  status: 'active', joinDate: '2026-03-01' },
  ],
  salon: [
    { name: 'Sheela Raj',     email: 'sheela@salon.demo', role: 'manager',      jobTitle: 'Senior Stylist',   status: 'active', joinDate: '2025-10-01' },
    { name: 'Nithya Suresh',  email: 'nithya@salon.demo', role: 'staff',        jobTitle: 'Hair Stylist',     status: 'active', joinDate: '2025-12-15' },
    { name: 'Amritha Nair',   email: 'amritha@salon.demo',role: 'receptionist', jobTitle: 'Salon Receptionist',status:'active', joinDate: '2026-01-20' },
    { name: 'Rema Thomas',    email: 'rema@salon.demo',   role: 'accountant',   jobTitle: 'Bookkeeper',       status: 'active', joinDate: '2026-02-10' },
    { name: 'Parvathy R',     email: 'parvathy@salon.demo',role: 'staff',       jobTitle: 'Beauty Therapist', status: 'active', joinDate: '2026-03-05' },
  ],
}

function resolveTeamSeed(industry: string): SeedMember[] {
  const k = industry.toLowerCase()
  if (k.includes('spa') || k.includes('wellness')) return INDUSTRY_TEAM_SEEDS.spa
  if (k.includes('clinic') || k.includes('hospital') || k.includes('medical')) return INDUSTRY_TEAM_SEEDS.clinic
  if (k.includes('apartment') || k.includes('flat') || k.includes('residential')) return INDUSTRY_TEAM_SEEDS.apartments
  if (k.includes('education') || k.includes('school') || k.includes('college')) return INDUSTRY_TEAM_SEEDS.education
  if (k.includes('fitness') || k.includes('gym')) return INDUSTRY_TEAM_SEEDS.fitness
  if (k.includes('ngo') || k.includes('orphan') || k.includes('charity') || k.includes('foundation')) return INDUSTRY_TEAM_SEEDS.ngo
  if (k.includes('development') || k.includes('software')) return INDUSTRY_TEAM_SEEDS.devco
  if (k.includes('retail') || k.includes('store') || k.includes('shop')) return INDUSTRY_TEAM_SEEDS.retail
  if (k.includes('auto') || k.includes('car') || k.includes('garage') || k.includes('vehicle')) return INDUSTRY_TEAM_SEEDS.auto
  if (k.includes('property')) return INDUSTRY_TEAM_SEEDS.property
  if (k.includes('expense') || k.includes('family') || k.includes('budget')) return INDUSTRY_TEAM_SEEDS.expense
  if (k.includes('agency') || k.includes('digital')) return INDUSTRY_TEAM_SEEDS.agency
  if (k.includes('beauty') || k.includes('salon') || k.includes('parlour')) return INDUSTRY_TEAM_SEEDS.salon
  return INDUSTRY_TEAM_SEEDS.default
}

export const useTeamStore = create<TeamState>()(
  persist(
    (set, get) => ({
      industryKey: '',
      members: INDUSTRY_TEAM_SEEDS.default.map((m, i) => ({ ...m, id: `tm-${i + 1}` })),
      initializeTeam: (industry: string) => {
        if (get().industryKey === industry) return
        const seed = resolveTeamSeed(industry)
        set({
          industryKey: industry,
          members: seed.map((m, i) => ({ ...m, id: `tm-${industry.slice(0, 3)}-${i + 1}` })),
        })
      },
      addMember: (m) => set(s => ({ members: [...s.members, { ...m, id: randomId() }] })),
      updateMember: (id, updates) => set(s => ({ members: s.members.map(m => m.id === id ? { ...m, ...updates } : m) })),
      deleteMember: (id) => set(s => ({ members: s.members.filter(m => m.id !== id) })),
    }),
    { name: 'bizflow-team' }
  )
)
