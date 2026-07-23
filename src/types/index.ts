export type UserRole = 'super-admin' | 'owner' | 'manager' | 'receptionist' | 'accountant' | 'staff'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
  tenantId?: string
}

export type TenantStatus = 'active' | 'suspended' | 'inactive' | 'access_denied' | 'payment_due'

export interface TenantNotification {
  id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'danger' | 'success'
  createdAt: string
  read: boolean
}

export interface Tenant {
  id: string
  name: string
  industry: string
  plan: 'starter' | 'growth' | 'enterprise'
  logo?: string
  ownerEmail?: string
  createdAt?: string
  status?: TenantStatus
  allowedModules?: string[]
  moduleLabels?: Record<string, string>
  expiryDate?: string
  notifications?: TenantNotification[]
  assignedTenants?: Array<{ id: string; name: string; industry: string; allowedModules?: string[] }>
}

export interface TeamMember {
  id: string
  name: string
  email: string
  role: Exclude<UserRole, 'super-admin'>
  jobTitle?: string
  status: 'active' | 'inactive'
  joinDate: string
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  status: 'active' | 'inactive' | 'closed' | 'deceased' | 'relocated'
  totalSpent: number
  visits: number
  lastVisit: string
  tags: string[]
  createdAt: string
  // NGO beneficiary fields
  contactAttempts?: number
  need?: string
  age?: number
  address?: string
}

export interface BeneficiaryFollowup {
  id: string
  customerId: string
  type: 'call' | 'visit' | 'sms' | 'whatsapp' | 'other'
  outcome: 'connected' | 'no-answer' | 'busy' | 'completed' | 'not-reachable'
  note: string
  createdAt: string
  createdBy: string
}

export interface BeneficiarySpend {
  id: string
  customerId: string
  category: 'food' | 'medicine' | 'education' | 'clothing' | 'transport' | 'other'
  amount: number
  description: string
  date: string
  addedBy: string
}

export interface Appointment {
  id: string
  customerId: string
  customerName: string
  service: string
  staffId: string
  staffName: string
  date: string
  startTime: string
  endTime: string
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled'
  amount: number
  notes?: string
}

export interface Invoice {
  id: string
  invoiceNo: string
  customerId: string
  customerName: string
  items: InvoiceItem[]
  subtotal: number
  tax: number
  total: number
  status: 'paid' | 'unpaid' | 'overdue' | 'draft'
  dueDate: string
  createdAt: string
}

export interface InvoiceItem {
  id: string
  description: string
  qty: number
  rate: number
  amount: number
}

export interface Product {
  id: string
  name: string
  sku: string
  category: string
  price: number
  costPrice: number
  stock: number
  minStock: number
  unit: string
  status: 'active' | 'inactive'
}

export interface Employee {
  id: string
  name: string
  email: string
  phone: string
  role: string
  department: string
  status: 'active' | 'inactive'
  joinDate: string
  salary: number
  avatar?: string
}

export interface Task {
  id: string
  title: string
  description?: string
  assigneeId: string
  assigneeName: string
  priority: 'low' | 'medium' | 'high'
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled'
  dueDate: string
  createdAt: string
  tags: string[]
}

// ─── Development Company modules ─────────────────────────────────────────────

export interface Lead {
  id: string
  name: string
  phone: string
  email: string
  source: 'facebook' | 'google' | 'instagram' | 'newspaper' | 'referral' | 'walk-in' | 'whatsapp' | 'other'
  notes: string
  category: 'yes' | 'no' | 'maybe'
  createdAt: string
}

export interface Project {
  id: string
  name: string
  clientName: string
  status: 'planning' | 'active' | 'on-hold' | 'completed' | 'cancelled'
  type: string
  startDate: string
  dueDate: string
  budget: number
  billed: number
  progress: number
  techStack: string[]
  teamMembers: string[]
  description: string
}

export interface Proposal {
  id: string
  proposalNo: string
  clientName: string
  projectType: string
  amount: number
  status: 'draft' | 'sent' | 'viewed' | 'accepted' | 'rejected'
  validUntil: string
  createdAt: string
  description: string
}

export interface SupportTicket {
  id: string
  ticketNo: string
  clientName: string
  subject: string
  description: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  status: 'open' | 'in-progress' | 'waiting' | 'resolved' | 'closed'
  assignedTo: string
  projectName: string
  createdAt: string
  updatedAt: string
}

export interface AMCRecord {
  id: string
  clientName: string
  serviceName: string
  type: 'amc' | 'domain' | 'hosting' | 'ssl' | 'license' | 'support-contract'
  amount: number
  startDate: string
  endDate: string
  status: 'active' | 'expiring-soon' | 'expired' | 'renewed'
  autoRenew: boolean
  notes: string
}

// ─── NGO Donor modules ────────────────────────────────────────────────────────

export interface Donor {
  id: string
  donorNo: string
  name: string
  email: string
  phone: string
  organization?: string
  type: 'individual' | 'corporate' | 'trust' | 'government'
  status: 'active' | 'inactive' | 'closed' | 'prospect'
  avatar?: string
  address?: string
  district?: string
  totalDonated: number
  donationCount: number
  lastDonationDate?: string
  birthday?: string
  anniversary?: string
  nextMeetup?: string
  notes?: string
  tags: string[]
  createdAt: string
  contactAttempts: number
}

export interface Donation {
  id: string
  donationNo: string
  donorId: string
  donorName: string
  amount: number
  date: string
  purpose: string
  mode: 'cash' | 'bank-transfer' | 'upi' | 'cheque' | 'dd'
  referenceNo?: string
  status: 'received' | 'pending' | 'cancelled'
  slipSent: boolean
  notes?: string
}

export interface DonorFollowup {
  id: string
  donorId: string
  type: 'call' | 'visit' | 'email' | 'whatsapp' | 'meeting' | 'other'
  outcome: 'connected' | 'no-answer' | 'busy' | 'completed' | 'not-reachable'
  note: string
  nextFollowupDate?: string
  createdAt: string
  createdBy: string
}

export interface DonorReminder {
  id: string
  donorId: string
  type: 'birthday' | 'anniversary' | 'call' | 'meeting' | 'donation-followup' | 'custom'
  title: string
  date: string
  completed: boolean
  note?: string
}

export interface NGOMember {
  id: string
  memberNo: string
  name: string
  email: string
  phone: string
  district: string
  category: 'life' | 'annual' | 'honorary' | 'student'
  status: 'active' | 'expired' | 'pending' | 'suspended'
  joinDate: string
  expiryDate: string
}

export interface NGOEvent {
  id: string
  title: string
  type: 'blood-donation' | 'medical-camp' | 'awareness' | 'education' | 'fundraising' | 'other'
  date: string
  venue: string
  district: string
  capacity: number
  registered: number
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
  budget: number
  description: string
  registrationSlug?: string
}

// ─── Campaign / Public Registration ──────────────────────────────────────────

export interface CampaignField {
  id: string
  label: string
  type: 'text' | 'email' | 'phone' | 'number' | 'textarea' | 'select'
  required: boolean
  placeholder?: string
  options?: string[]
}

export interface Campaign {
  id: string
  tenantId: string
  tenantName?: string
  tenantLogo?: string
  ownerEmail?: string
  color?: string
  title: string
  description: string
  eventDate?: string
  location?: string
  status: 'active' | 'closed' | 'draft'
  fields: CampaignField[]
  slug: string
  createdAt: string
  closesAt?: string
}

export interface CampaignRegistration {
  id: string
  campaignId: string
  submittedAt: string
  responses: Record<string, string>
}
