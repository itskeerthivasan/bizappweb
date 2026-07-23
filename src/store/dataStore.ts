import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Customer, Appointment, Invoice, InvoiceItem, Product, Employee, Task, Lead, Project, Proposal, SupportTicket, AMCRecord, NGOMember, NGOEvent, BeneficiaryFollowup, BeneficiarySpend, Donor, Donation, DonorFollowup, DonorReminder, Campaign, CampaignRegistration } from '@/types'
import { generateSeedData } from '@/data/industryData'
import { randomId } from '@/lib/utils'
import { usePlatformStore } from '@/store/platformStore'
import {
  donorsApi, donationsApi, followupsApi, customersApi,
  eventsApi, membersApi, campaignsApi,
} from '@/lib/api'

interface DataState {
  customers: Customer[]
  appointments: Appointment[]
  invoices: Invoice[]
  products: Product[]
  employees: Employee[]
  tasks: Task[]
  leads: Lead[]
  projects: Project[]
  proposals: Proposal[]
  supportTickets: SupportTicket[]
  amcRecords: AMCRecord[]
  ngoMembers: NGOMember[]
  ngoEvents: NGOEvent[]
  beneficiaryFollowups: BeneficiaryFollowup[]
  beneficiarySpends: BeneficiarySpend[]
  donors: Donor[]
  donations: Donation[]
  donorFollowups: DonorFollowup[]
  donorReminders: DonorReminder[]
  campaigns: Campaign[]
  campaignRegistrations: CampaignRegistration[]
  industryKey: string
  tenantEmail: string
  isApiMode: boolean

  initialize: (industry: string) => void
  initializeEmpty: (industry: string, email: string) => void
  setApiMode: (v: boolean) => void
  loadAll: () => Promise<void>

  // Campaign
  addCampaign: (c: Omit<Campaign, 'id' | 'slug' | 'createdAt'>) => Campaign
  updateCampaign: (id: string, updates: Partial<Campaign>) => void
  deleteCampaign: (id: string) => void
  addCampaignRegistration: (r: Omit<CampaignRegistration, 'id' | 'submittedAt'>) => void
  getCampaignBySlug: (slug: string) => Campaign | undefined

  // Customer
  addCustomer: (c: Omit<Customer, 'id' | 'createdAt'>) => void
  updateCustomer: (id: string, updates: Partial<Customer>) => void
  deleteCustomer: (id: string) => void

  // Appointment
  addAppointment: (a: Omit<Appointment, 'id'>) => void
  updateAppointment: (id: string, updates: Partial<Appointment>) => void
  deleteAppointment: (id: string) => void

  // Invoice
  addInvoice: (i: Omit<Invoice, 'id' | 'invoiceNo' | 'subtotal' | 'tax' | 'total' | 'createdAt'>) => void
  updateInvoice: (id: string, updates: Partial<Omit<Invoice, 'id'>>) => void
  deleteInvoice: (id: string) => void

  // Product
  addProduct: (p: Omit<Product, 'id'>) => void
  updateProduct: (id: string, updates: Partial<Product>) => void
  deleteProduct: (id: string) => void

  // Employee
  addEmployee: (e: Omit<Employee, 'id'>) => void
  updateEmployee: (id: string, updates: Partial<Employee>) => void
  deleteEmployee: (id: string) => void

  // Task
  addTask: (t: Omit<Task, 'id' | 'createdAt'>) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void

  // Lead
  addLead: (l: Omit<Lead, 'id' | 'createdAt'>) => void
  updateLead: (id: string, updates: Partial<Lead>) => void
  deleteLead: (id: string) => void

  // Project
  addProject: (p: Omit<Project, 'id'>) => void
  updateProject: (id: string, updates: Partial<Project>) => void
  deleteProject: (id: string) => void

  // Proposal
  addProposal: (p: Omit<Proposal, 'id' | 'proposalNo' | 'createdAt'>) => void
  updateProposal: (id: string, updates: Partial<Proposal>) => void
  deleteProposal: (id: string) => void

  // SupportTicket
  addSupportTicket: (t: Omit<SupportTicket, 'id' | 'ticketNo' | 'createdAt' | 'updatedAt'>) => void
  updateSupportTicket: (id: string, updates: Partial<SupportTicket>) => void
  deleteSupportTicket: (id: string) => void

  // AMCRecord
  addAMCRecord: (r: Omit<AMCRecord, 'id'>) => void
  updateAMCRecord: (id: string, updates: Partial<AMCRecord>) => void
  deleteAMCRecord: (id: string) => void

  // NGOMember
  addNGOMember: (m: Omit<NGOMember, 'id' | 'memberNo'>) => void
  updateNGOMember: (id: string, updates: Partial<NGOMember>) => void
  deleteNGOMember: (id: string) => void

  // NGOEvent
  addNGOEvent: (e: Omit<NGOEvent, 'id'>) => void
  updateNGOEvent: (id: string, updates: Partial<NGOEvent>) => void
  deleteNGOEvent: (id: string) => void

  // BeneficiaryFollowup
  addFollowup: (f: Omit<BeneficiaryFollowup, 'id'>) => void
  deleteFollowup: (id: string) => void

  // BeneficiarySpend
  addSpend: (s: Omit<BeneficiarySpend, 'id'>) => void
  deleteSpend: (id: string) => void

  // Donor
  addDonor: (d: Omit<Donor, 'id' | 'donorNo'>) => void
  updateDonor: (id: string, updates: Partial<Donor>) => void
  deleteDonor: (id: string) => void

  // Donation
  addDonation: (d: Omit<Donation, 'id' | 'donationNo'>) => void
  updateDonation: (id: string, updates: Partial<Donation>) => void
  deleteDonation: (id: string) => void

  // DonorFollowup
  addDonorFollowup: (f: Omit<DonorFollowup, 'id'>) => void
  deleteDonorFollowup: (id: string) => void

  // DonorReminder
  addDonorReminder: (r: Omit<DonorReminder, 'id'>) => void
  updateDonorReminder: (id: string, updates: Partial<DonorReminder>) => void
  deleteDonorReminder: (id: string) => void
}

function calcTotals(items: InvoiceItem[]): { subtotal: number; tax: number; total: number } {
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0)
  const tax = Math.round(subtotal * 0.18)
  return { subtotal, tax, total: subtotal + tax }
}

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      customers: [],
      appointments: [],
      invoices: [],
      products: [],
      employees: [],
      tasks: [],
      leads: [],
      projects: [],
      proposals: [],
      supportTickets: [],
      amcRecords: [],
      ngoMembers: [],
      ngoEvents: [],
      beneficiaryFollowups: [],
      beneficiarySpends: [],
      donors: [],
      donations: [],
      donorFollowups: [],
      donorReminders: [],
      campaigns: [],
      campaignRegistrations: [],
      industryKey: '',
      tenantEmail: '',
      isApiMode: false,

      setApiMode: (v) => set({ isApiMode: v }),

      loadAll: async () => {
        try {
          const [
            donors, donations, followups, reminders,
            customers, bFollowups, bSpends,
            events, members, campaigns,
          ] = await Promise.all([
            donorsApi.list(),
            donationsApi.list(),
            followupsApi.list(),
            followupsApi.listReminders(),
            customersApi.list(),
            customersApi.allFollowups(),
            customersApi.allSpends(),
            eventsApi.list(),
            membersApi.list(),
            campaignsApi.list(),
          ])
          set({
            donors:               donors as Donor[],
            donations:            donations as Donation[],
            donorFollowups:       followups as DonorFollowup[],
            donorReminders:       reminders as DonorReminder[],
            customers:            customers as Customer[],
            beneficiaryFollowups: bFollowups as BeneficiaryFollowup[],
            beneficiarySpends:    bSpends as BeneficiarySpend[],
            ngoEvents:            events as NGOEvent[],
            ngoMembers:           members as NGOMember[],
            campaigns:            campaigns as Campaign[],
            campaignRegistrations: [],
          })
        } catch (err) {
          console.error('[dataStore] loadAll failed:', err)
        }
      },

      initialize: (industry: string) => {
        const seed = generateSeedData(industry)
        set({
          customers: seed.customers,
          appointments: seed.appointments,
          invoices: seed.invoices,
          products: seed.products,
          employees: seed.employees,
          tasks: seed.tasks,
          leads: seed.leads ?? [],
          projects: seed.projects ?? [],
          proposals: seed.proposals ?? [],
          supportTickets: seed.supportTickets ?? [],
          amcRecords: seed.amcRecords ?? [],
          ngoMembers: seed.ngoMembers ?? [],
          ngoEvents: seed.ngoEvents ?? [],
          beneficiaryFollowups: seed.beneficiaryFollowups ?? [],
          beneficiarySpends: seed.beneficiarySpends ?? [],
          donors: seed.donors ?? [],
          donations: seed.donations ?? [],
          donorFollowups: seed.donorFollowups ?? [],
          donorReminders: seed.donorReminders ?? [],
          industryKey: industry,
          tenantEmail: '',
          campaigns: [],
          campaignRegistrations: [],
        })
      },

      initializeEmpty: (industry: string, email: string) => {
        set({
          customers: [], appointments: [], invoices: [], products: [],
          employees: [], tasks: [], leads: [], projects: [], proposals: [],
          supportTickets: [], amcRecords: [], ngoMembers: [], ngoEvents: [],
          beneficiaryFollowups: [], beneficiarySpends: [],
          donors: [], donations: [], donorFollowups: [], donorReminders: [],
          campaigns: [], campaignRegistrations: [],
          industryKey: industry,
          tenantEmail: email,
        })
      },

      // ── Campaign ──────────────────────────────────────────────────────────

      addCampaign: (c) => {
        if (get().isApiMode) {
          campaignsApi.create(c).then(r => {
            set(s => ({ campaigns: [r as Campaign, ...s.campaigns] }))
          }).catch(console.error)
          // Return temp object for immediate UI feedback; real ID comes from API
          const slug = Array.from({ length: 12 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('')
          return { ...c, id: randomId(), slug, createdAt: new Date().toISOString().slice(0, 10) } as Campaign
        }
        const slug = Array.from({ length: 12 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('')
        const campaign: Campaign = { ...c, id: randomId(), slug, createdAt: new Date().toISOString().slice(0, 10) }
        set(s => ({ campaigns: [campaign, ...s.campaigns] }))
        return campaign
      },
      updateCampaign: (id, updates) => {
        set(s => ({ campaigns: s.campaigns.map(c => c.id === id ? { ...c, ...updates } : c) }))
        if (get().isApiMode) campaignsApi.update(id, updates).catch(console.error)
      },
      deleteCampaign: (id) => {
        if (get().isApiMode) {
          campaignsApi.delete(id).then(() => {
            set(s => ({
              campaigns: s.campaigns.filter(c => c.id !== id),
              campaignRegistrations: s.campaignRegistrations.filter(r => r.campaignId !== id),
            }))
          }).catch(console.error)
          return
        }
        set(s => ({
          campaigns: s.campaigns.filter(c => c.id !== id),
          campaignRegistrations: s.campaignRegistrations.filter(r => r.campaignId !== id),
        }))
      },
      addCampaignRegistration: (r) => {
        const reg: CampaignRegistration = { ...r, id: randomId(), submittedAt: new Date().toISOString() }
        set(s => ({ campaignRegistrations: [reg, ...s.campaignRegistrations] }))
        // Fire in-app notification to the tenant who owns this campaign
        const campaign = get().campaigns.find(c => c.id === r.campaignId)
        if (campaign?.tenantId) {
          const name = r.responses['name'] ?? 'Someone'
          const email = r.responses['email'] ?? ''
          usePlatformStore.getState().sendNotification(campaign.tenantId, {
            title: `New Registration: ${campaign.title}`,
            message: `${name}${email ? ` (${email})` : ''} just registered for "${campaign.title}".${campaign.ownerEmail ? ` Alert sent to ${campaign.ownerEmail}.` : ''}`,
            type: 'success',
            createdAt: new Date().toISOString().slice(0, 10),
          })
        }
      },
      getCampaignBySlug: (slug) => {
        return get().campaigns.find(c => c.slug === slug)
      },

      // ── Customer ──────────────────────────────────────────────────────────

      addCustomer: (c) => {
        if (get().isApiMode) {
          customersApi.create(c).then(r => {
            set(s => ({ customers: [...s.customers, r as Customer] }))
          }).catch(console.error)
          return
        }
        set(s => ({ customers: [...s.customers, { ...c, id: randomId(), createdAt: '2026-06-12' }] }))
      },
      updateCustomer: (id, updates) => {
        if (get().isApiMode) {
          set(s => ({ customers: s.customers.map(c => c.id === id ? { ...c, ...updates } : c) }))
          customersApi.update(id, updates).catch(console.error)
          return
        }
        set(s => ({ customers: s.customers.map(c => c.id === id ? { ...c, ...updates } : c) }))
      },
      deleteCustomer: (id) => {
        if (get().isApiMode) {
          customersApi.delete(id).catch(console.error)
        }
        set(s => ({ customers: s.customers.filter(c => c.id !== id) }))
      },

      // ── Appointment ───────────────────────────────────────────────────────

      addAppointment: (a) => {
        set(s => ({ appointments: [...s.appointments, { ...a, id: randomId() }] }))
      },
      updateAppointment: (id, updates) => {
        set(s => ({ appointments: s.appointments.map(a => a.id === id ? { ...a, ...updates } : a) }))
      },
      deleteAppointment: (id) => {
        set(s => ({ appointments: s.appointments.filter(a => a.id !== id) }))
      },

      // ── Invoice ───────────────────────────────────────────────────────────

      addInvoice: (i) => {
        const totals = calcTotals(i.items)
        const invoiceNo = `INV-${Date.now().toString().slice(-6)}`
        set(s => ({ invoices: [...s.invoices, { ...i, id: randomId(), invoiceNo, createdAt: '2026-06-12', ...totals }] }))
      },
      updateInvoice: (id, updates) => {
        set(s => ({
          invoices: s.invoices.map(inv => {
            if (inv.id !== id) return inv
            const merged = { ...inv, ...updates }
            if (updates.items) return { ...merged, ...calcTotals(merged.items) }
            return merged
          }),
        }))
      },
      deleteInvoice: (id) => {
        set(s => ({ invoices: s.invoices.filter(i => i.id !== id) }))
      },

      // ── Product ───────────────────────────────────────────────────────────

      addProduct: (p) => {
        set(s => ({ products: [...s.products, { ...p, id: randomId() }] }))
      },
      updateProduct: (id, updates) => {
        set(s => ({ products: s.products.map(p => p.id === id ? { ...p, ...updates } : p) }))
      },
      deleteProduct: (id) => {
        set(s => ({ products: s.products.filter(p => p.id !== id) }))
      },

      // ── Employee ──────────────────────────────────────────────────────────

      addEmployee: (e) => {
        set(s => ({ employees: [...s.employees, { ...e, id: randomId() }] }))
      },
      updateEmployee: (id, updates) => {
        set(s => ({ employees: s.employees.map(e => e.id === id ? { ...e, ...updates } : e) }))
      },
      deleteEmployee: (id) => {
        set(s => ({ employees: s.employees.filter(e => e.id !== id) }))
      },

      // ── Task ──────────────────────────────────────────────────────────────

      addTask: (t) => {
        set(s => ({ tasks: [...s.tasks, { ...t, id: randomId(), createdAt: '2026-06-12' }] }))
      },
      updateTask: (id, updates) => {
        set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates } : t) }))
      },
      deleteTask: (id) => {
        set(s => ({ tasks: s.tasks.filter(t => t.id !== id) }))
      },

      // ── Lead ──────────────────────────────────────────────────────────────

      addLead: (l) => {
        set(s => ({ leads: [...s.leads, { ...l, id: randomId(), createdAt: '2026-06-12' }] }))
      },
      updateLead: (id, updates) => {
        set(s => ({ leads: s.leads.map(l => l.id === id ? { ...l, ...updates } : l) }))
      },
      deleteLead: (id) => {
        set(s => ({ leads: s.leads.filter(l => l.id !== id) }))
      },

      // ── Project ───────────────────────────────────────────────────────────

      addProject: (p) => {
        set(s => ({ projects: [...s.projects, { ...p, id: randomId() }] }))
      },
      updateProject: (id, updates) => {
        set(s => ({ projects: s.projects.map(p => p.id === id ? { ...p, ...updates } : p) }))
      },
      deleteProject: (id) => {
        set(s => ({ projects: s.projects.filter(p => p.id !== id) }))
      },

      // ── Proposal ──────────────────────────────────────────────────────────

      addProposal: (p) => {
        const no = get().proposals.length
        const proposalNo = `PROP-2026-${String(no + 1).padStart(3, '0')}`
        set(s => ({ proposals: [...s.proposals, { ...p, id: randomId(), proposalNo, createdAt: '2026-06-12' }] }))
      },
      updateProposal: (id, updates) => {
        set(s => ({ proposals: s.proposals.map(p => p.id === id ? { ...p, ...updates } : p) }))
      },
      deleteProposal: (id) => {
        set(s => ({ proposals: s.proposals.filter(p => p.id !== id) }))
      },

      // ── SupportTicket ─────────────────────────────────────────────────────

      addSupportTicket: (t) => {
        const no = get().supportTickets.length
        const ticketNo = `TKT-${String(no + 1).padStart(4, '0')}`
        set(s => ({ supportTickets: [...s.supportTickets, { ...t, id: randomId(), ticketNo, createdAt: '2026-06-12', updatedAt: '2026-06-12' }] }))
      },
      updateSupportTicket: (id, updates) => {
        set(s => ({ supportTickets: s.supportTickets.map(t => t.id === id ? { ...t, ...updates, updatedAt: '2026-06-12' } : t) }))
      },
      deleteSupportTicket: (id) => {
        set(s => ({ supportTickets: s.supportTickets.filter(t => t.id !== id) }))
      },

      // ── AMCRecord ─────────────────────────────────────────────────────────

      addAMCRecord: (r) => {
        set(s => ({ amcRecords: [...s.amcRecords, { ...r, id: randomId() }] }))
      },
      updateAMCRecord: (id, updates) => {
        set(s => ({ amcRecords: s.amcRecords.map(r => r.id === id ? { ...r, ...updates } : r) }))
      },
      deleteAMCRecord: (id) => {
        set(s => ({ amcRecords: s.amcRecords.filter(r => r.id !== id) }))
      },

      // ── NGOMember ─────────────────────────────────────────────────────────

      addNGOMember: (m) => {
        if (get().isApiMode) {
          membersApi.create({ ...m, joinDate: m.joinDate }).then(r => {
            set(s => ({ ngoMembers: [r as NGOMember, ...s.ngoMembers] }))
          }).catch(console.error)
          return
        }
        const no = get().ngoMembers.length
        const memberNo = `MEM-${String(no + 1).padStart(3, '0')}`
        set(s => ({ ngoMembers: [...s.ngoMembers, { ...m, id: randomId(), memberNo }] }))
      },
      updateNGOMember: (id, updates) => {
        if (get().isApiMode) {
          membersApi.update(id, updates).then(r => {
            set(s => ({ ngoMembers: s.ngoMembers.map(m => m.id === id ? r as NGOMember : m) }))
          }).catch(console.error)
          return
        }
        set(s => ({ ngoMembers: s.ngoMembers.map(m => m.id === id ? { ...m, ...updates } : m) }))
      },
      deleteNGOMember: (id) => {
        if (get().isApiMode) {
          membersApi.delete(id).then(() => {
            set(s => ({ ngoMembers: s.ngoMembers.filter(m => m.id !== id) }))
          }).catch(console.error)
          return
        }
        set(s => ({ ngoMembers: s.ngoMembers.filter(m => m.id !== id) }))
      },

      // ── NGOEvent ──────────────────────────────────────────────────────────

      addNGOEvent: (e) => {
        if (get().isApiMode) {
          eventsApi.create(e).then(r => {
            set(s => ({ ngoEvents: [r as NGOEvent, ...s.ngoEvents] }))
          }).catch(console.error)
          return
        }
        set(s => ({ ngoEvents: [...s.ngoEvents, { ...e, id: randomId() }] }))
      },
      updateNGOEvent: (id, updates) => {
        if (get().isApiMode) {
          eventsApi.update(id, updates).then(r => {
            set(s => ({ ngoEvents: s.ngoEvents.map(e => e.id === id ? r as NGOEvent : e) }))
          }).catch(console.error)
          return
        }
        set(s => ({ ngoEvents: s.ngoEvents.map(e => e.id === id ? { ...e, ...updates } : e) }))
      },
      deleteNGOEvent: (id) => {
        if (get().isApiMode) {
          eventsApi.delete(id).then(() => {
            set(s => ({ ngoEvents: s.ngoEvents.filter(e => e.id !== id) }))
          }).catch(console.error)
          return
        }
        set(s => ({ ngoEvents: s.ngoEvents.filter(e => e.id !== id) }))
      },

      // ── BeneficiaryFollowup ───────────────────────────────────────────────

      addFollowup: (f) => {
        if (get().isApiMode) {
          customersApi.addFollowup(f.customerId, f).then(r => {
            set(s => ({
              beneficiaryFollowups: [r as BeneficiaryFollowup, ...s.beneficiaryFollowups],
              customers: s.customers.map(c =>
                c.id === f.customerId
                  ? { ...c, contactAttempts: (c.contactAttempts ?? 0) + 1, lastVisit: f.createdAt }
                  : c
              ),
            }))
          }).catch(console.error)
          return
        }
        set(s => ({
          beneficiaryFollowups: [{ ...f, id: randomId() }, ...s.beneficiaryFollowups],
          customers: s.customers.map(c =>
            c.id === f.customerId
              ? { ...c, contactAttempts: (c.contactAttempts ?? 0) + 1, lastVisit: f.createdAt }
              : c
          ),
        }))
      },
      deleteFollowup: (id) => {
        if (get().isApiMode) {
          const f = get().beneficiaryFollowups.find(x => x.id === id)
          if (f) customersApi.deleteFollowup(f.customerId, id).catch(console.error)
        }
        set(s => ({ beneficiaryFollowups: s.beneficiaryFollowups.filter(f => f.id !== id) }))
      },

      // ── BeneficiarySpend ──────────────────────────────────────────────────

      addSpend: (sp) => {
        if (get().isApiMode) {
          customersApi.addSpend(sp.customerId, sp).then(r => {
            set(s => ({
              beneficiarySpends: [r as BeneficiarySpend, ...s.beneficiarySpends],
              customers: s.customers.map(c =>
                c.id === sp.customerId ? { ...c, totalSpent: c.totalSpent + sp.amount } : c
              ),
            }))
          }).catch(console.error)
          return
        }
        set(s => ({
          beneficiarySpends: [{ ...sp, id: randomId() }, ...s.beneficiarySpends],
          customers: s.customers.map(c =>
            c.id === sp.customerId ? { ...c, totalSpent: c.totalSpent + sp.amount } : c
          ),
        }))
      },
      deleteSpend: (id) => {
        const spend = get().beneficiarySpends.find(s => s.id === id)
        if (get().isApiMode && spend) {
          customersApi.deleteSpend(spend.customerId, id).catch(console.error)
        }
        set(s => ({
          beneficiarySpends: s.beneficiarySpends.filter(sp => sp.id !== id),
          customers: spend
            ? s.customers.map(c =>
                c.id === spend.customerId ? { ...c, totalSpent: Math.max(0, c.totalSpent - spend.amount) } : c
              )
            : s.customers,
        }))
      },

      // ── Donor ─────────────────────────────────────────────────────────────

      addDonor: (d) => {
        if (get().isApiMode) {
          donorsApi.create(d).then(r => {
            set(s => ({ donors: [...s.donors, r as Donor] }))
          }).catch(console.error)
          return
        }
        const no = get().donors.length
        const donorNo = `DNR-${String(no + 1).padStart(3, '0')}`
        set(s => ({ donors: [...s.donors, { ...d, id: randomId(), donorNo }] }))
      },
      updateDonor: (id, updates) => {
        if (get().isApiMode) {
          set(s => ({ donors: s.donors.map(d => d.id === id ? { ...d, ...updates } : d) }))
          donorsApi.update(id, updates).catch(console.error)
          return
        }
        set(s => ({ donors: s.donors.map(d => d.id === id ? { ...d, ...updates } : d) }))
      },
      deleteDonor: (id) => {
        if (get().isApiMode) {
          donorsApi.delete(id).catch(console.error)
        }
        set(s => ({ donors: s.donors.filter(d => d.id !== id) }))
      },

      // ── Donation ──────────────────────────────────────────────────────────

      addDonation: (d) => {
        if (get().isApiMode) {
          donationsApi.create(d).then(r => {
            set(s => ({
              donations: [r as Donation, ...s.donations],
              donors: s.donors.map(dn =>
                dn.id === d.donorId
                  ? { ...dn, totalDonated: dn.totalDonated + d.amount, donationCount: dn.donationCount + 1, lastDonationDate: d.date }
                  : dn
              ),
            }))
          }).catch(console.error)
          return
        }
        const no = get().donations.length
        const donationNo = `DSLIP-2026-${String(no + 1).padStart(3, '0')}`
        set(s => ({
          donations: [{ ...d, id: randomId(), donationNo }, ...s.donations],
          donors: s.donors.map(dn =>
            dn.id === d.donorId
              ? { ...dn, totalDonated: dn.totalDonated + d.amount, donationCount: dn.donationCount + 1, lastDonationDate: d.date }
              : dn
          ),
        }))
      },
      updateDonation: (id, updates) => {
        if (get().isApiMode) {
          set(s => ({ donations: s.donations.map(d => d.id === id ? { ...d, ...updates } : d) }))
          donationsApi.update(id, updates).catch(console.error)
          return
        }
        set(s => ({ donations: s.donations.map(d => d.id === id ? { ...d, ...updates } : d) }))
      },
      deleteDonation: (id) => {
        const don = get().donations.find(d => d.id === id)
        if (get().isApiMode) {
          donationsApi.delete(id).catch(console.error)
        }
        set(s => ({
          donations: s.donations.filter(d => d.id !== id),
          donors: don
            ? s.donors.map(dn =>
                dn.id === don.donorId
                  ? { ...dn, totalDonated: Math.max(0, dn.totalDonated - don.amount), donationCount: Math.max(0, dn.donationCount - 1) }
                  : dn
              )
            : s.donors,
        }))
      },

      // ── DonorFollowup ─────────────────────────────────────────────────────

      addDonorFollowup: (f) => {
        if (get().isApiMode) {
          followupsApi.create(f).then(r => {
            set(s => ({
              donorFollowups: [r as DonorFollowup, ...s.donorFollowups],
              donors: s.donors.map(d =>
                d.id === f.donorId ? { ...d, contactAttempts: d.contactAttempts + 1 } : d
              ),
            }))
          }).catch(console.error)
          return
        }
        set(s => ({
          donorFollowups: [{ ...f, id: randomId() }, ...s.donorFollowups],
          donors: s.donors.map(d =>
            d.id === f.donorId ? { ...d, contactAttempts: d.contactAttempts + 1 } : d
          ),
        }))
      },
      deleteDonorFollowup: (id) => {
        if (get().isApiMode) {
          followupsApi.delete(id).catch(console.error)
        }
        set(s => ({ donorFollowups: s.donorFollowups.filter(f => f.id !== id) }))
      },

      // ── DonorReminder ─────────────────────────────────────────────────────

      addDonorReminder: (r) => {
        if (get().isApiMode) {
          followupsApi.createReminder(r).then(res => {
            set(s => ({ donorReminders: [...s.donorReminders, res as DonorReminder] }))
          }).catch(console.error)
          return
        }
        set(s => ({ donorReminders: [...s.donorReminders, { ...r, id: randomId() }] }))
      },
      updateDonorReminder: (id, updates) => {
        if (get().isApiMode) {
          set(s => ({ donorReminders: s.donorReminders.map(r => r.id === id ? { ...r, ...updates } : r) }))
          followupsApi.updateReminder(id, updates).catch(console.error)
          return
        }
        set(s => ({ donorReminders: s.donorReminders.map(r => r.id === id ? { ...r, ...updates } : r) }))
      },
      deleteDonorReminder: (id) => {
        if (get().isApiMode) {
          followupsApi.deleteReminder(id).catch(console.error)
        }
        set(s => ({ donorReminders: s.donorReminders.filter(r => r.id !== id) }))
      },
    }),
    { name: 'bizflow-data' }
  )
)
