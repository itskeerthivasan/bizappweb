/**
 * Returns industry-specific UI labels for a given industry string.
 * All pages use these labels so the terminology matches the user's domain.
 */

export interface IndustryLabels {
  customer: string      // singular
  customers: string     // plural
  appointment: string
  appointments: string
  inventory: string     // page title
  inventoryItem: string // single item
  billing: string
  employee: string
  employees: string
  revenue: string
  service: string       // what's being rendered/sold
  // CRM module (Donors page)
  donor: string         // singular entity
  donors: string        // plural entity
  donorPage: string     // sidebar nav label
  spend: string         // what the entity pays/gives
  // Events module
  event: string         // singular
  events: string        // plural
  eventsPage: string    // sidebar nav label
}

const DEFAULT: IndustryLabels = {
  customer: 'Customer', customers: 'Customers',
  appointment: 'Appointment', appointments: 'Appointments',
  inventory: 'Inventory', inventoryItem: 'Item',
  billing: 'Billing',
  employee: 'Employee', employees: 'Employees',
  revenue: 'Revenue',
  service: 'Service',
  donor: 'Customer', donors: 'Customers', donorPage: 'Customers', spend: 'Spend',
  event: 'Event', events: 'Events', eventsPage: 'Events & Campaigns',
}

const OVERRIDES: Array<{ test: (k: string) => boolean; labels: Partial<IndustryLabels> }> = [
  {
    test: k => k.includes('spa') || k.includes('wellness'),
    labels: {
      appointment: 'Booking', appointments: 'Bookings', service: 'Treatment',
      donor: 'Customer', donors: 'Customers', donorPage: 'Customers', spend: 'Spend',
      event: 'Package', events: 'Packages', eventsPage: 'Packages & Services',
    },
  },
  {
    test: k => k.includes('clinic') || k.includes('hospital') || k.includes('medical'),
    labels: {
      customer: 'Patient', customers: 'Patients', appointment: 'Consultation', appointments: 'Consultations', service: 'Treatment',
      donor: 'Patient', donors: 'Patients', donorPage: 'Patients', spend: 'Bill',
      event: 'Camp', events: 'Camps', eventsPage: 'Health Camps',
    },
  },
  {
    test: k => k.includes('apartment') || k.includes('flat') || k.includes('residential'),
    labels: {
      customer: 'Tenant', customers: 'Tenants', appointment: 'Request', appointments: 'Requests', service: 'Service', inventory: 'Inventory', revenue: 'Rent Revenue',
      donor: 'Tenant', donors: 'Tenants', donorPage: 'Tenants', spend: 'Rent',
      event: 'Notice', events: 'Notices', eventsPage: 'Notices & Issues',
    },
  },
  {
    test: k => k.includes('education') || k.includes('school') || k.includes('college'),
    labels: {
      customer: 'Student', customers: 'Students', appointment: 'Session', appointments: 'Sessions', service: 'Class', revenue: 'Fee Revenue',
      donor: 'Student', donors: 'Students', donorPage: 'Students', spend: 'Fees',
      event: 'Event', events: 'Events', eventsPage: 'School Events',
    },
  },
  {
    test: k => k.includes('fitness') || k.includes('gym') || k.includes('health club'),
    labels: {
      customer: 'Member', customers: 'Members', appointment: 'Slot', appointments: 'Slots', service: 'Class',
      donor: 'Member', donors: 'Members', donorPage: 'Members', spend: 'Spend',
      event: 'Class', events: 'Classes', eventsPage: 'Classes & Events',
    },
  },
  {
    test: k => k.includes('retail') || k.includes('store') || k.includes('shop'),
    labels: {
      customer: 'Shopper', customers: 'Shoppers', appointment: 'Order', appointments: 'Orders', service: 'Product', inventory: 'Stock', inventoryItem: 'Product',
      donor: 'Customer', donors: 'Customers', donorPage: 'Customers', spend: 'Spend',
      event: 'Promo', events: 'Promotions', eventsPage: 'Promotions & Offers',
    },
  },
  {
    test: k => k.includes('auto') || k.includes('car') || k.includes('garage') || k.includes('vehicle'),
    labels: {
      appointment: 'Service Job', appointments: 'Service Jobs', service: 'Service', inventoryItem: 'Part',
      donor: 'Customer', donors: 'Customers', donorPage: 'Customers', spend: 'Spend',
      event: 'Package', events: 'Packages', eventsPage: 'Service Packages',
    },
  },
  {
    test: k => k.includes('property'),
    labels: {
      customer: 'Owner', customers: 'Owners', appointment: 'Visit', appointments: 'Visits', service: 'Service', revenue: 'Management Fee',
      donor: 'Client', donors: 'Clients', donorPage: 'Clients', spend: 'Fees',
      event: 'Inspection', events: 'Inspections', eventsPage: 'Site Events',
    },
  },
  {
    test: k => k.includes('ngo') || k.includes('orphan') || k.includes('charity') || k.includes('foundation'),
    labels: {
      customer: 'Beneficiary', customers: 'Beneficiaries', appointment: 'Program', appointments: 'Programs', billing: 'Donations', revenue: 'Donations', service: 'Program', employee: 'Volunteer', employees: 'Staff & Volunteers',
      donor: 'Donor', donors: 'Donors', donorPage: 'Donors', spend: 'Donation',
      event: 'Event', events: 'Events', eventsPage: 'Events & Campaigns',
    },
  },
  {
    test: k => k.includes('development') || k.includes('software') || k.includes('dev company'),
    labels: {
      customer: 'Client', customers: 'Clients', appointment: 'Meeting', appointments: 'Meetings', inventory: 'Hosting & Domains', inventoryItem: 'Asset', service: 'Engagement', billing: 'Invoicing',
      donor: 'Client', donors: 'Clients', donorPage: 'Clients', spend: 'Revenue',
      event: 'Event', events: 'Events', eventsPage: 'Events & Webinars',
    },
  },
  {
    test: k => k.includes('expense') || k.includes('family') || k.includes('budget'),
    labels: {
      customer: 'Member', customers: 'Family Members', appointment: 'Due Payment', appointments: 'Due Payments', inventory: 'Investments', inventoryItem: 'Investment', billing: 'Expenses', revenue: 'Income', service: 'Expense',
      donor: 'Member', donors: 'Members', donorPage: 'Members', spend: 'Expense',
      event: 'Expense', events: 'Expenses', eventsPage: 'Budget & Expenses',
    },
  },
  {
    test: k => k.includes('agency') || k.includes('service agency') || k.includes('digital'),
    labels: {
      customer: 'Client', customers: 'Clients', appointment: 'Meeting', appointments: 'Meetings', service: 'Engagement', inventory: 'Assets & Licenses', inventoryItem: 'Asset',
      donor: 'Client', donors: 'Clients', donorPage: 'Clients', spend: 'Revenue',
      event: 'Campaign', events: 'Campaigns', eventsPage: 'Campaigns & Events',
    },
  },
  {
    test: k => k.includes('beauty') || k.includes('parlour') || k.includes('salon'),
    labels: {
      appointment: 'Booking', appointments: 'Bookings', service: 'Treatment',
      donor: 'Customer', donors: 'Customers', donorPage: 'Customers', spend: 'Spend',
      event: 'Offer', events: 'Offers', eventsPage: 'Offers & Packages',
    },
  },
]

export function getIndustryLabels(industry: string | undefined): IndustryLabels {
  const key = (industry ?? '').toLowerCase().trim()
  const match = OVERRIDES.find(o => o.test(key))
  return match ? { ...DEFAULT, ...match.labels } : DEFAULT
}
