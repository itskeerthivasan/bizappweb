import type { Customer, Appointment, Invoice, Product, Employee, Task, Lead, Project, Proposal, SupportTicket, AMCRecord, NGOMember, NGOEvent, BeneficiaryFollowup, BeneficiarySpend, Donor, Donation, DonorFollowup, DonorReminder } from '@/types'

interface SeedData {
  customers: Customer[]
  appointments: Appointment[]
  invoices: Invoice[]
  products: Product[]
  employees: Employee[]
  tasks: Task[]
  leads?: Lead[]
  projects?: Project[]
  proposals?: Proposal[]
  supportTickets?: SupportTicket[]
  amcRecords?: AMCRecord[]
  ngoMembers?: NGOMember[]
  ngoEvents?: NGOEvent[]
  beneficiaryFollowups?: BeneficiaryFollowup[]
  beneficiarySpends?: BeneficiarySpend[]
  donors?: Donor[]
  donations?: Donation[]
  donorFollowups?: DonorFollowup[]
  donorReminders?: DonorReminder[]
}

// ─── Public export ────────────────────────────────────────────────────────────

export function generateSeedData(_industry: string): SeedData {
  return {
    customers: [], appointments: [], invoices: [], products: [],
    employees: [], tasks: [],
  }
}
