import type { Customer, Appointment, Invoice, InvoiceItem, Product, Employee, Task, Lead, Project, Proposal, SupportTicket, AMCRecord, NGOMember, NGOEvent, BeneficiaryFollowup, BeneficiarySpend, Donor, Donation, DonorFollowup, DonorReminder } from '@/types'

const TODAY = '2026-06-12'
const TOMORROW = '2026-06-13'
const YESTERDAY = '2026-06-11'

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

// ─── Helpers ────────────────────────────────────────────────────────────────

function item(id: string, description: string, qty: number, rate: number): InvoiceItem {
  return { id, description, qty, rate, amount: qty * rate }
}

function invoice(
  id: string,
  invoiceNo: string,
  customerId: string,
  customerName: string,
  items: InvoiceItem[],
  status: Invoice['status'],
  dueDate: string,
  createdAt: string
): Invoice {
  const subtotal = items.reduce((s, i) => s + i.amount, 0)
  const tax = Math.round(subtotal * 0.18)
  return { id, invoiceNo, customerId, customerName, items, subtotal, tax, total: subtotal + tax, status, dueDate, createdAt }
}

// ─── Spa & Wellness ──────────────────────────────────────────────────────────

function spaData(): SeedData {
  const customers: Customer[] = [
    { id: 'c1', name: 'Priya Sharma', email: 'priya.sharma@email.com', phone: '9876543210', status: 'active', totalSpent: 12500, visits: 8, lastVisit: YESTERDAY, tags: ['vip', 'regular'], createdAt: '2026-01-15' },
    { id: 'c2', name: 'Ananya Kapoor', email: 'ananya.k@email.com', phone: '9876543211', status: 'active', totalSpent: 8200, visits: 5, lastVisit: TODAY, tags: ['regular'], createdAt: '2026-02-10' },
    { id: 'c3', name: 'Meera Nair', email: 'meera.nair@email.com', phone: '9876543212', status: 'active', totalSpent: 5400, visits: 3, lastVisit: '2026-05-30', tags: ['new'], createdAt: '2026-04-05' },
    { id: 'c4', name: 'Kavita Reddy', email: 'kavita.r@email.com', phone: '9876543213', status: 'inactive', totalSpent: 2100, visits: 2, lastVisit: '2026-03-20', tags: [], createdAt: '2026-03-01' },
    { id: 'c5', name: 'Sunita Joshi', email: 'sunita.j@email.com', phone: '9876543214', status: 'active', totalSpent: 9800, visits: 6, lastVisit: TODAY, tags: ['vip'], createdAt: '2026-01-28' },
    { id: 'c6', name: 'Deepika Mehta', email: 'deepika.m@email.com', phone: '9876543215', status: 'active', totalSpent: 3600, visits: 4, lastVisit: YESTERDAY, tags: ['regular'], createdAt: '2026-03-14' },
  ]
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c1', customerName: 'Priya Sharma', service: 'Hot Stone Massage', staffId: 'e1', staffName: 'Ritu Verma', date: TODAY, startTime: '10:00', endTime: '11:30', status: 'confirmed', amount: 2500, notes: 'Prefers soft music' },
    { id: 'a2', customerId: 'c2', customerName: 'Ananya Kapoor', service: 'Aromatherapy Facial', staffId: 'e2', staffName: 'Pooja Singh', date: TODAY, startTime: '11:00', endTime: '12:00', status: 'confirmed', amount: 1800 },
    { id: 'a3', customerId: 'c5', customerName: 'Sunita Joshi', service: 'Deep Tissue Massage', staffId: 'e1', staffName: 'Ritu Verma', date: TOMORROW, startTime: '14:00', endTime: '15:30', status: 'pending', amount: 2800 },
    { id: 'a4', customerId: 'c3', customerName: 'Meera Nair', service: 'Manicure & Pedicure', staffId: 'e3', staffName: 'Neha Gupta', date: YESTERDAY, startTime: '09:00', endTime: '10:30', status: 'completed', amount: 1200 },
    { id: 'a5', customerId: 'c6', customerName: 'Deepika Mehta', service: 'Full Body Scrub', staffId: 'e2', staffName: 'Pooja Singh', date: YESTERDAY, startTime: '15:00', endTime: '16:00', status: 'completed', amount: 1500 },
  ]
  const invoices: Invoice[] = [
    invoice('i1', 'INV-2026-001', 'c1', 'Priya Sharma', [item('ii1', 'Hot Stone Massage', 1, 2500), item('ii2', 'Aromatherapy Oil', 1, 500)], 'paid', '2026-06-05', '2026-05-28'),
    invoice('i2', 'INV-2026-002', 'c5', 'Sunita Joshi', [item('ii3', 'Deep Tissue Massage', 1, 2800)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'INV-2026-003', 'c3', 'Meera Nair', [item('ii4', 'Manicure', 1, 700), item('ii5', 'Pedicure', 1, 500)], 'paid', '2026-06-12', YESTERDAY),
    invoice('i4', 'INV-2026-004', 'c4', 'Kavita Reddy', [item('ii6', 'Swedish Massage', 1, 2200)], 'overdue', '2026-05-15', '2026-05-10'),
  ]
  const products: Product[] = [
    { id: 'p1', name: 'Lavender Essential Oil', sku: 'SPA-OIL-001', category: 'Oils', price: 850, costPrice: 400, stock: 45, minStock: 10, unit: 'bottle', status: 'active' },
    { id: 'p2', name: 'Hot Stone Set (12 stones)', sku: 'SPA-EQP-001', category: 'Equipment', price: 3200, costPrice: 1800, stock: 8, minStock: 2, unit: 'set', status: 'active' },
    { id: 'p3', name: 'Exfoliating Body Scrub', sku: 'SPA-SCR-001', category: 'Skincare', price: 650, costPrice: 280, stock: 30, minStock: 8, unit: 'jar', status: 'active' },
    { id: 'p4', name: 'Massage Table', sku: 'SPA-EQP-002', category: 'Equipment', price: 18000, costPrice: 12000, stock: 5, minStock: 1, unit: 'unit', status: 'active' },
    { id: 'p5', name: 'Rose Water Toner', sku: 'SPA-SKN-001', category: 'Skincare', price: 450, costPrice: 180, stock: 60, minStock: 15, unit: 'bottle', status: 'active' },
    { id: 'p6', name: 'Eucalyptus Massage Oil', sku: 'SPA-OIL-002', category: 'Oils', price: 750, costPrice: 320, stock: 3, minStock: 10, unit: 'bottle', status: 'active' },
  ]
  const employees: Employee[] = [
    { id: 'e1', name: 'Ritu Verma', email: 'ritu.v@spa.com', phone: '9811223344', role: 'Senior Therapist', department: 'Massage', status: 'active', joinDate: '2024-03-01', salary: 35000 },
    { id: 'e2', name: 'Pooja Singh', email: 'pooja.s@spa.com', phone: '9811223345', role: 'Beauty Therapist', department: 'Facial & Skin', status: 'active', joinDate: '2024-06-15', salary: 28000 },
    { id: 'e3', name: 'Neha Gupta', email: 'neha.g@spa.com', phone: '9811223346', role: 'Nail Technician', department: 'Nail Care', status: 'active', joinDate: '2025-01-10', salary: 22000 },
    { id: 'e4', name: 'Sonal Patel', email: 'sonal.p@spa.com', phone: '9811223347', role: 'Receptionist', department: 'Front Desk', status: 'active', joinDate: '2025-04-01', salary: 18000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Restock eucalyptus oil', description: 'Stock critically low — order at least 20 bottles', assigneeId: 'e4', assigneeName: 'Sonal Patel', priority: 'high', status: 'pending', dueDate: TOMORROW, createdAt: TODAY, tags: ['inventory'] },
    { id: 't2', title: 'Deep clean therapy rooms', assigneeId: 'e1', assigneeName: 'Ritu Verma', priority: 'medium', status: 'in-progress', dueDate: TODAY, createdAt: YESTERDAY, tags: ['hygiene'] },
    { id: 't3', title: 'Update client intake forms', assigneeId: 'e4', assigneeName: 'Sonal Patel', priority: 'low', status: 'pending', dueDate: '2026-06-18', createdAt: TODAY, tags: ['admin'] },
    { id: 't4', title: 'Train Neha on new facial protocol', assigneeId: 'e2', assigneeName: 'Pooja Singh', priority: 'medium', status: 'pending', dueDate: '2026-06-15', createdAt: TODAY, tags: ['training'] },
    { id: 't5', title: 'Review monthly revenue report', assigneeId: 'e4', assigneeName: 'Sonal Patel', priority: 'high', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-10', tags: ['finance'] },
  ]
  return { customers, appointments, invoices, products, employees, tasks }
}

// ─── Apartments ──────────────────────────────────────────────────────────────

function apartmentsData(): SeedData {
  const customers: Customer[] = [
    { id: 'c1', name: 'Rajesh Kumar (Flat 101)', email: 'rajesh.k@email.com', phone: '9900112233', status: 'active', totalSpent: 4800, visits: 4, lastVisit: TODAY, tags: ['tenant', 'block-a'], createdAt: '2025-01-01' },
    { id: 'c2', name: 'Sita Iyer (Flat 202)', email: 'sita.iyer@email.com', phone: '9900112234', status: 'active', totalSpent: 3200, visits: 3, lastVisit: YESTERDAY, tags: ['tenant', 'block-b'], createdAt: '2025-02-15' },
    { id: 'c3', name: 'Mohan Das (Flat 305)', email: 'mohan.das@email.com', phone: '9900112235', status: 'active', totalSpent: 2100, visits: 2, lastVisit: '2026-05-20', tags: ['tenant', 'block-c'], createdAt: '2025-03-10' },
    { id: 'c4', name: 'Lalita Singh (Flat 410)', email: 'lalita.s@email.com', phone: '9900112236', status: 'inactive', totalSpent: 1200, visits: 1, lastVisit: '2026-03-01', tags: ['tenant', 'block-d'], createdAt: '2025-04-01' },
    { id: 'c5', name: 'Arjun Mehta (Flat 503)', email: 'arjun.m@email.com', phone: '9900112237', status: 'active', totalSpent: 5600, visits: 5, lastVisit: TODAY, tags: ['tenant', 'vip', 'block-e'], createdAt: '2025-01-20' },
    { id: 'c6', name: 'Geeta Rao (Flat 601)', email: 'geeta.rao@email.com', phone: '9900112238', status: 'active', totalSpent: 3900, visits: 3, lastVisit: YESTERDAY, tags: ['tenant', 'block-f'], createdAt: '2025-05-01' },
  ]
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c1', customerName: 'Rajesh Kumar (Flat 101)', service: 'Plumbing Repair', staffId: 'e2', staffName: 'Ramesh Yadav', date: TODAY, startTime: '09:00', endTime: '11:00', status: 'confirmed', amount: 800, notes: 'Leaking kitchen sink' },
    { id: 'a2', customerId: 'c5', customerName: 'Arjun Mehta (Flat 503)', service: 'AC Service', staffId: 'e3', staffName: 'Suresh Kumar', date: TODAY, startTime: '14:00', endTime: '16:00', status: 'confirmed', amount: 1200 },
    { id: 'a3', customerId: 'c2', customerName: 'Sita Iyer (Flat 202)', service: 'Electrical Inspection', staffId: 'e3', staffName: 'Suresh Kumar', date: TOMORROW, startTime: '10:00', endTime: '11:30', status: 'pending', amount: 600 },
    { id: 'a4', customerId: 'c3', customerName: 'Mohan Das (Flat 305)', service: 'Pest Control', staffId: 'e2', staffName: 'Ramesh Yadav', date: YESTERDAY, startTime: '09:00', endTime: '10:30', status: 'completed', amount: 1500, notes: 'Full apartment treatment' },
    { id: 'a5', customerId: 'c6', customerName: 'Geeta Rao (Flat 601)', service: 'Move-in Inspection', staffId: 'e1', staffName: 'Vikram Sharma', date: YESTERDAY, startTime: '11:00', endTime: '12:00', status: 'completed', amount: 500 },
  ]
  const invoices: Invoice[] = [
    invoice('i1', 'INV-2026-001', 'c1', 'Rajesh Kumar (Flat 101)', [item('ii1', 'Plumbing Repair', 1, 800), item('ii2', 'Spare Parts', 2, 150)], 'paid', '2026-06-05', '2026-05-28'),
    invoice('i2', 'INV-2026-002', 'c5', 'Arjun Mehta (Flat 503)', [item('ii3', 'AC Service & Gas Refill', 1, 1200)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'INV-2026-003', 'c3', 'Mohan Das (Flat 305)', [item('ii4', 'Pest Control - Full Apt', 1, 1500)], 'paid', YESTERDAY, '2026-06-10'),
    invoice('i4', 'INV-2026-004', 'c4', 'Lalita Singh (Flat 410)', [item('ii5', 'Security Deposit Refund Deduction', 1, 2000)], 'overdue', '2026-05-01', '2026-04-20'),
  ]
  const products: Product[] = [
    { id: 'p1', name: 'PVC Pipe (1 inch)', sku: 'APT-PLB-001', category: 'Plumbing', price: 120, costPrice: 70, stock: 50, minStock: 10, unit: 'meter', status: 'active' },
    { id: 'p2', name: 'Circuit Breaker 20A', sku: 'APT-ELC-001', category: 'Electrical', price: 350, costPrice: 200, stock: 15, minStock: 5, unit: 'unit', status: 'active' },
    { id: 'p3', name: 'Door Lock Set', sku: 'APT-HRD-001', category: 'Hardware', price: 1200, costPrice: 750, stock: 8, minStock: 3, unit: 'set', status: 'active' },
    { id: 'p4', name: 'Paint (Interior White 10L)', sku: 'APT-PNT-001', category: 'Paint', price: 1800, costPrice: 1100, stock: 20, minStock: 5, unit: 'can', status: 'active' },
    { id: 'p5', name: 'Sanitary Fitting Kit', sku: 'APT-PLB-002', category: 'Plumbing', price: 650, costPrice: 380, stock: 12, minStock: 4, unit: 'kit', status: 'active' },
    { id: 'p6', name: 'CCTV Camera', sku: 'APT-SEC-001', category: 'Security', price: 4500, costPrice: 2800, stock: 2, minStock: 4, unit: 'unit', status: 'active' },
  ]
  const employees: Employee[] = [
    { id: 'e1', name: 'Vikram Sharma', email: 'vikram.s@apts.com', phone: '9700112233', role: 'Property Manager', department: 'Management', status: 'active', joinDate: '2023-06-01', salary: 55000 },
    { id: 'e2', name: 'Ramesh Yadav', email: 'ramesh.y@apts.com', phone: '9700112234', role: 'Maintenance Technician', department: 'Maintenance', status: 'active', joinDate: '2024-01-15', salary: 28000 },
    { id: 'e3', name: 'Suresh Kumar', email: 'suresh.k@apts.com', phone: '9700112235', role: 'Electrical & AC Tech', department: 'Maintenance', status: 'active', joinDate: '2024-03-10', salary: 32000 },
    { id: 'e4', name: 'Pradeep Nair', email: 'pradeep.n@apts.com', phone: '9700112236', role: 'Security Guard', department: 'Security', status: 'active', joinDate: '2025-01-01', salary: 20000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Replace lobby CCTV cameras', description: 'Cameras 2 & 4 are offline', assigneeId: 'e1', assigneeName: 'Vikram Sharma', priority: 'high', status: 'pending', dueDate: TOMORROW, createdAt: TODAY, tags: ['security', 'urgent'] },
    { id: 't2', title: 'Annual fire safety audit', assigneeId: 'e2', assigneeName: 'Ramesh Yadav', priority: 'high', status: 'in-progress', dueDate: '2026-06-20', createdAt: TODAY, tags: ['compliance'] },
    { id: 't3', title: 'Collect overdue rent - Flat 410', assigneeId: 'e1', assigneeName: 'Vikram Sharma', priority: 'high', status: 'pending', dueDate: TODAY, createdAt: YESTERDAY, tags: ['finance'] },
    { id: 't4', title: 'Schedule common area deep clean', assigneeId: 'e4', assigneeName: 'Pradeep Nair', priority: 'medium', status: 'pending', dueDate: '2026-06-18', createdAt: TODAY, tags: ['hygiene'] },
    { id: 't5', title: 'Renew building insurance', assigneeId: 'e1', assigneeName: 'Vikram Sharma', priority: 'medium', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-01', tags: ['admin', 'finance'] },
  ]
  return { customers, appointments, invoices, products, employees, tasks }
}

// ─── Beauty Parlour ──────────────────────────────────────────────────────────

function beautyData(): SeedData {
  const customers: Customer[] = [
    { id: 'c1', name: 'Riya Malhotra', email: 'riya.m@email.com', phone: '9823456781', status: 'active', totalSpent: 9400, visits: 7, lastVisit: TODAY, tags: ['vip', 'regular'], createdAt: '2025-11-01' },
    { id: 'c2', name: 'Tanvi Shah', email: 'tanvi.s@email.com', phone: '9823456782', status: 'active', totalSpent: 5200, visits: 5, lastVisit: YESTERDAY, tags: ['regular'], createdAt: '2026-01-12' },
    { id: 'c3', name: 'Komal Jain', email: 'komal.j@email.com', phone: '9823456783', status: 'active', totalSpent: 3100, visits: 3, lastVisit: '2026-05-25', tags: ['new'], createdAt: '2026-04-10' },
    { id: 'c4', name: 'Shalini Agarwal', email: 'shalini.a@email.com', phone: '9823456784', status: 'inactive', totalSpent: 1600, visits: 2, lastVisit: '2026-02-14', tags: [], createdAt: '2026-02-01' },
    { id: 'c5', name: 'Nisha Pillai', email: 'nisha.p@email.com', phone: '9823456785', status: 'active', totalSpent: 7800, visits: 6, lastVisit: TODAY, tags: ['vip'], createdAt: '2025-12-20' },
    { id: 'c6', name: 'Aparna Menon', email: 'aparna.m@email.com', phone: '9823456786', status: 'active', totalSpent: 4400, visits: 4, lastVisit: YESTERDAY, tags: ['regular'], createdAt: '2026-02-28' },
  ]
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c1', customerName: 'Riya Malhotra', service: 'Keratin Hair Treatment', staffId: 'e1', staffName: 'Anjali Verma', date: TODAY, startTime: '10:00', endTime: '13:00', status: 'confirmed', amount: 3500, notes: 'Use sulfate-free products' },
    { id: 'a2', customerId: 'c5', customerName: 'Nisha Pillai', service: 'Bridal Makeup', staffId: 'e2', staffName: 'Swati Rao', date: TODAY, startTime: '08:00', endTime: '11:00', status: 'confirmed', amount: 5000 },
    { id: 'a3', customerId: 'c2', customerName: 'Tanvi Shah', service: 'Nail Art & Gel Extension', staffId: 'e3', staffName: 'Priyanka Das', date: TOMORROW, startTime: '11:00', endTime: '13:00', status: 'pending', amount: 1800 },
    { id: 'a4', customerId: 'c3', customerName: 'Komal Jain', service: 'Hair Colour & Highlights', staffId: 'e1', staffName: 'Anjali Verma', date: YESTERDAY, startTime: '14:00', endTime: '16:30', status: 'completed', amount: 2800 },
    { id: 'a5', customerId: 'c6', customerName: 'Aparna Menon', service: 'Eyebrow Threading & Waxing', staffId: 'e3', staffName: 'Priyanka Das', date: YESTERDAY, startTime: '09:00', endTime: '10:00', status: 'completed', amount: 600 },
  ]
  const invoices: Invoice[] = [
    invoice('i1', 'INV-2026-001', 'c1', 'Riya Malhotra', [item('ii1', 'Keratin Hair Treatment', 1, 3500)], 'paid', '2026-06-07', '2026-05-30'),
    invoice('i2', 'INV-2026-002', 'c5', 'Nisha Pillai', [item('ii2', 'Bridal Makeup', 1, 5000), item('ii3', 'Hair Styling', 1, 1500)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'INV-2026-003', 'c3', 'Komal Jain', [item('ii4', 'Hair Colour', 1, 1800), item('ii5', 'Highlights', 1, 1000)], 'paid', YESTERDAY, '2026-06-10'),
    invoice('i4', 'INV-2026-004', 'c4', 'Shalini Agarwal', [item('ii6', 'Hair Cut & Blow Dry', 1, 800)], 'overdue', '2026-03-01', '2026-02-20'),
  ]
  const products: Product[] = [
    { id: 'p1', name: 'Loreal Keratin Serum', sku: 'BPL-HRK-001', category: 'Hair Care', price: 1200, costPrice: 700, stock: 18, minStock: 5, unit: 'bottle', status: 'active' },
    { id: 'p2', name: 'OPI Gel Nail Polish Set', sku: 'BPL-NAL-001', category: 'Nail Care', price: 2800, costPrice: 1600, stock: 10, minStock: 3, unit: 'set', status: 'active' },
    { id: 'p3', name: 'MAC Foundation (30ml)', sku: 'BPL-MKP-001', category: 'Makeup', price: 1800, costPrice: 1100, stock: 25, minStock: 8, unit: 'unit', status: 'active' },
    { id: 'p4', name: 'Hair Colour - Dark Brown', sku: 'BPL-HRC-001', category: 'Hair Colour', price: 450, costPrice: 220, stock: 40, minStock: 10, unit: 'tube', status: 'active' },
    { id: 'p5', name: 'Wax Strips (50 pack)', sku: 'BPL-WAX-001', category: 'Waxing', price: 380, costPrice: 160, stock: 30, minStock: 10, unit: 'pack', status: 'active' },
    { id: 'p6', name: 'Professional Hair Dryer', sku: 'BPL-EQP-001', category: 'Equipment', price: 5500, costPrice: 3200, stock: 2, minStock: 3, unit: 'unit', status: 'active' },
  ]
  const employees: Employee[] = [
    { id: 'e1', name: 'Anjali Verma', email: 'anjali.v@beauty.com', phone: '9711223344', role: 'Senior Hair Stylist', department: 'Hair', status: 'active', joinDate: '2023-08-01', salary: 32000 },
    { id: 'e2', name: 'Swati Rao', email: 'swati.r@beauty.com', phone: '9711223345', role: 'Makeup Artist', department: 'Makeup', status: 'active', joinDate: '2024-02-10', salary: 30000 },
    { id: 'e3', name: 'Priyanka Das', email: 'priyanka.d@beauty.com', phone: '9711223346', role: 'Nail Technician', department: 'Nails', status: 'active', joinDate: '2024-07-01', salary: 24000 },
    { id: 'e4', name: 'Megha Tiwari', email: 'megha.t@beauty.com', phone: '9711223347', role: 'Receptionist', department: 'Front Desk', status: 'active', joinDate: '2025-03-15', salary: 17000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Reorder professional hair dryers', description: 'Current stock below minimum', assigneeId: 'e4', assigneeName: 'Megha Tiwari', priority: 'high', status: 'pending', dueDate: TODAY, createdAt: TODAY, tags: ['inventory'] },
    { id: 't2', title: 'Prepare bridal packages for June', assigneeId: 'e2', assigneeName: 'Swati Rao', priority: 'high', status: 'in-progress', dueDate: TOMORROW, createdAt: YESTERDAY, tags: ['marketing'] },
    { id: 't3', title: 'Clean and sanitize nail stations', assigneeId: 'e3', assigneeName: 'Priyanka Das', priority: 'medium', status: 'pending', dueDate: TODAY, createdAt: TODAY, tags: ['hygiene'] },
    { id: 't4', title: 'Update appointment booking system', assigneeId: 'e4', assigneeName: 'Megha Tiwari', priority: 'low', status: 'pending', dueDate: '2026-06-20', createdAt: TODAY, tags: ['admin'] },
    { id: 't5', title: 'Staff training on new colour techniques', assigneeId: 'e1', assigneeName: 'Anjali Verma', priority: 'medium', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-05', tags: ['training'] },
  ]
  return { customers, appointments, invoices, products, employees, tasks }
}

// ─── Fitness Centre ──────────────────────────────────────────────────────────

function fitnessData(): SeedData {
  const customers: Customer[] = [
    { id: 'c1', name: 'Karan Malhotra', email: 'karan.m@email.com', phone: '9845678901', status: 'active', totalSpent: 14400, visits: 24, lastVisit: TODAY, tags: ['member', 'premium'], createdAt: '2026-01-01' },
    { id: 'c2', name: 'Sneha Bose', email: 'sneha.b@email.com', phone: '9845678902', status: 'active', totalSpent: 8400, visits: 14, lastVisit: TODAY, tags: ['member'], createdAt: '2026-02-01' },
    { id: 'c3', name: 'Rohan Saxena', email: 'rohan.s@email.com', phone: '9845678903', status: 'active', totalSpent: 6000, visits: 10, lastVisit: YESTERDAY, tags: ['member'], createdAt: '2026-03-15' },
    { id: 'c4', name: 'Divya Krishnan', email: 'divya.k@email.com', phone: '9845678904', status: 'inactive', totalSpent: 2400, visits: 4, lastVisit: '2026-04-10', tags: [], createdAt: '2026-02-20' },
    { id: 'c5', name: 'Amit Tiwari', email: 'amit.t@email.com', phone: '9845678905', status: 'active', totalSpent: 18000, visits: 30, lastVisit: TODAY, tags: ['member', 'vip', 'premium'], createdAt: '2025-12-01' },
    { id: 'c6', name: 'Pooja Bansal', email: 'pooja.b@email.com', phone: '9845678906', status: 'active', totalSpent: 5200, visits: 8, lastVisit: YESTERDAY, tags: ['member'], createdAt: '2026-04-01' },
  ]
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c1', customerName: 'Karan Malhotra', service: 'Personal Training Session', staffId: 'e1', staffName: 'Vikash Singh', date: TODAY, startTime: '07:00', endTime: '08:00', status: 'confirmed', amount: 1200 },
    { id: 'a2', customerId: 'c5', customerName: 'Amit Tiwari', service: 'Yoga Class', staffId: 'e2', staffName: 'Prerna Sharma', date: TODAY, startTime: '06:00', endTime: '07:00', status: 'confirmed', amount: 600 },
    { id: 'a3', customerId: 'c2', customerName: 'Sneha Bose', service: 'Zumba Session', staffId: 'e3', staffName: 'Ravi Kumar', date: TOMORROW, startTime: '18:00', endTime: '19:00', status: 'pending', amount: 500 },
    { id: 'a4', customerId: 'c3', customerName: 'Rohan Saxena', service: 'Strength Training', staffId: 'e1', staffName: 'Vikash Singh', date: YESTERDAY, startTime: '17:00', endTime: '18:00', status: 'completed', amount: 1200 },
    { id: 'a5', customerId: 'c6', customerName: 'Pooja Bansal', service: 'Diet Consultation', staffId: 'e4', staffName: 'Dr. Anita Rao', date: YESTERDAY, startTime: '12:00', endTime: '13:00', status: 'completed', amount: 800 },
  ]
  const invoices: Invoice[] = [
    invoice('i1', 'INV-2026-001', 'c1', 'Karan Malhotra', [item('ii1', 'Monthly Membership - Premium', 1, 4800)], 'paid', '2026-06-01', '2026-05-25'),
    invoice('i2', 'INV-2026-002', 'c5', 'Amit Tiwari', [item('ii2', 'Personal Training - 5 Sessions', 5, 1200)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'INV-2026-003', 'c3', 'Rohan Saxena', [item('ii3', 'Monthly Membership - Standard', 1, 2000)], 'paid', YESTERDAY, '2026-06-10'),
    invoice('i4', 'INV-2026-004', 'c4', 'Divya Krishnan', [item('ii4', 'Gym Registration + 1 Month', 1, 3000)], 'overdue', '2026-04-30', '2026-04-15'),
  ]
  const products: Product[] = [
    { id: 'p1', name: 'Whey Protein Powder (1kg)', sku: 'FIT-SUP-001', category: 'Supplements', price: 2200, costPrice: 1400, stock: 30, minStock: 8, unit: 'pack', status: 'active' },
    { id: 'p2', name: 'Creatine Monohydrate', sku: 'FIT-SUP-002', category: 'Supplements', price: 950, costPrice: 550, stock: 20, minStock: 5, unit: 'pack', status: 'active' },
    { id: 'p3', name: 'Resistance Bands Set', sku: 'FIT-EQP-001', category: 'Equipment', price: 1200, costPrice: 600, stock: 15, minStock: 5, unit: 'set', status: 'active' },
    { id: 'p4', name: 'Yoga Mat', sku: 'FIT-EQP-002', category: 'Equipment', price: 850, costPrice: 400, stock: 25, minStock: 8, unit: 'unit', status: 'active' },
    { id: 'p5', name: 'Dumbbells Pair 5kg', sku: 'FIT-EQP-003', category: 'Equipment', price: 1800, costPrice: 1000, stock: 12, minStock: 4, unit: 'pair', status: 'active' },
    { id: 'p6', name: 'Multivitamin Tablets (90 count)', sku: 'FIT-SUP-003', category: 'Supplements', price: 750, costPrice: 400, stock: 3, minStock: 8, unit: 'bottle', status: 'active' },
  ]
  const employees: Employee[] = [
    { id: 'e1', name: 'Vikash Singh', email: 'vikash.s@gym.com', phone: '9612345678', role: 'Head Trainer', department: 'Training', status: 'active', joinDate: '2023-04-01', salary: 40000 },
    { id: 'e2', name: 'Prerna Sharma', email: 'prerna.s@gym.com', phone: '9612345679', role: 'Yoga Instructor', department: 'Yoga', status: 'active', joinDate: '2024-01-10', salary: 28000 },
    { id: 'e3', name: 'Ravi Kumar', email: 'ravi.k@gym.com', phone: '9612345680', role: 'Zumba Instructor', department: 'Cardio', status: 'active', joinDate: '2024-05-15', salary: 25000 },
    { id: 'e4', name: 'Dr. Anita Rao', email: 'anita.r@gym.com', phone: '9612345681', role: 'Nutritionist', department: 'Wellness', status: 'active', joinDate: '2025-02-01', salary: 45000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Restock multivitamins', description: 'Critically low stock', assigneeId: 'e1', assigneeName: 'Vikash Singh', priority: 'high', status: 'pending', dueDate: TODAY, createdAt: TODAY, tags: ['inventory'] },
    { id: 't2', title: 'Treadmill 3 maintenance', description: 'Belt slipping issue reported by members', assigneeId: 'e1', assigneeName: 'Vikash Singh', priority: 'high', status: 'in-progress', dueDate: TOMORROW, createdAt: YESTERDAY, tags: ['maintenance'] },
    { id: 't3', title: 'Prepare July batch schedule', assigneeId: 'e2', assigneeName: 'Prerna Sharma', priority: 'medium', status: 'pending', dueDate: '2026-06-25', createdAt: TODAY, tags: ['scheduling'] },
    { id: 't4', title: 'Collect overdue membership fees', assigneeId: 'e1', assigneeName: 'Vikash Singh', priority: 'medium', status: 'pending', dueDate: TODAY, createdAt: YESTERDAY, tags: ['finance'] },
    { id: 't5', title: 'Disinfect all equipment', assigneeId: 'e3', assigneeName: 'Ravi Kumar', priority: 'low', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-10', tags: ['hygiene'] },
  ]
  return { customers, appointments, invoices, products, employees, tasks }
}

// ─── Property Management ─────────────────────────────────────────────────────

function propertyData(): SeedData {
  const customers: Customer[] = [
    { id: 'c1', name: 'Suresh Agarwal', email: 'suresh.a@email.com', phone: '9955667788', status: 'active', totalSpent: 25000, visits: 5, lastVisit: TODAY, tags: ['owner', 'premium'], createdAt: '2024-06-01' },
    { id: 'c2', name: 'Vinita Chopra', email: 'vinita.c@email.com', phone: '9955667789', status: 'active', totalSpent: 18000, visits: 4, lastVisit: YESTERDAY, tags: ['owner'], createdAt: '2024-09-15' },
    { id: 'c3', name: 'Harish Patel', email: 'harish.p@email.com', phone: '9955667790', status: 'active', totalSpent: 12000, visits: 3, lastVisit: '2026-05-15', tags: ['owner'], createdAt: '2025-01-10' },
    { id: 'c4', name: 'Rekha Sinha', email: 'rekha.s@email.com', phone: '9955667791', status: 'inactive', totalSpent: 5000, visits: 2, lastVisit: '2026-02-01', tags: [], createdAt: '2025-02-20' },
    { id: 'c5', name: 'Dinesh Rao', email: 'dinesh.r@email.com', phone: '9955667792', status: 'active', totalSpent: 32000, visits: 6, lastVisit: TODAY, tags: ['owner', 'vip'], createdAt: '2024-04-01' },
    { id: 'c6', name: 'Kaveri Nambiar', email: 'kaveri.n@email.com', phone: '9955667793', status: 'active', totalSpent: 14000, visits: 3, lastVisit: YESTERDAY, tags: ['owner'], createdAt: '2025-03-01' },
  ]
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c1', customerName: 'Suresh Agarwal', service: 'Property Inspection - Villa 12', staffId: 'e1', staffName: 'Ankit Sharma', date: TODAY, startTime: '10:00', endTime: '11:30', status: 'confirmed', amount: 3000 },
    { id: 'a2', customerId: 'c5', customerName: 'Dinesh Rao', service: 'Maintenance - Apt Block C', staffId: 'e2', staffName: 'Manoj Tiwari', date: TODAY, startTime: '14:00', endTime: '17:00', status: 'confirmed', amount: 8000 },
    { id: 'a3', customerId: 'c2', customerName: 'Vinita Chopra', service: 'Lease Renewal Meeting', staffId: 'e1', staffName: 'Ankit Sharma', date: TOMORROW, startTime: '11:00', endTime: '12:00', status: 'pending', amount: 1500 },
    { id: 'a4', customerId: 'c3', customerName: 'Harish Patel', service: 'Painting & Renovation', staffId: 'e3', staffName: 'Rohit Das', date: YESTERDAY, startTime: '09:00', endTime: '17:00', status: 'completed', amount: 15000, notes: '2BHK full repaint' },
    { id: 'a5', customerId: 'c6', customerName: 'Kaveri Nambiar', service: 'Tenant Background Check', staffId: 'e4', staffName: 'Sridevi Rao', date: YESTERDAY, startTime: '13:00', endTime: '14:00', status: 'completed', amount: 2000 },
  ]
  const invoices: Invoice[] = [
    invoice('i1', 'INV-2026-001', 'c1', 'Suresh Agarwal', [item('ii1', 'Property Management Fee - Q2', 1, 12000), item('ii2', 'Maintenance Coordination', 1, 3000)], 'paid', '2026-06-01', '2026-05-20'),
    invoice('i2', 'INV-2026-002', 'c5', 'Dinesh Rao', [item('ii3', 'Block C Maintenance Work', 1, 8000)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'INV-2026-003', 'c3', 'Harish Patel', [item('ii4', 'Apartment Renovation - Labour', 1, 15000)], 'paid', YESTERDAY, '2026-06-10'),
    invoice('i4', 'INV-2026-004', 'c4', 'Rekha Sinha', [item('ii5', 'Legal Documentation Fee', 1, 5000)], 'overdue', '2026-03-15', '2026-03-01'),
  ]
  const products: Product[] = [
    { id: 'p1', name: 'Wall Paint (20L White)', sku: 'PM-PNT-001', category: 'Paint', price: 3500, costPrice: 2200, stock: 15, minStock: 5, unit: 'can', status: 'active' },
    { id: 'p2', name: 'Floor Tiles (Box of 10)', sku: 'PM-TLE-001', category: 'Flooring', price: 1800, costPrice: 1100, stock: 30, minStock: 8, unit: 'box', status: 'active' },
    { id: 'p3', name: 'Digital Door Lock', sku: 'PM-SEC-001', category: 'Security', price: 5500, costPrice: 3200, stock: 8, minStock: 3, unit: 'unit', status: 'active' },
    { id: 'p4', name: 'Water Heater 15L', sku: 'PM-PLB-001', category: 'Plumbing', price: 9500, costPrice: 6000, stock: 5, minStock: 2, unit: 'unit', status: 'active' },
    { id: 'p5', name: 'LED Ceiling Light', sku: 'PM-ELC-001', category: 'Electrical', price: 650, costPrice: 350, stock: 40, minStock: 10, unit: 'unit', status: 'active' },
    { id: 'p6', name: 'Plywood Sheet (8x4 ft)', sku: 'PM-WRK-001', category: 'Carpentry', price: 1200, costPrice: 750, stock: 2, minStock: 5, unit: 'sheet', status: 'active' },
  ]
  const employees: Employee[] = [
    { id: 'e1', name: 'Ankit Sharma', email: 'ankit.s@pm.com', phone: '9722334455', role: 'Property Manager', department: 'Operations', status: 'active', joinDate: '2023-01-15', salary: 58000 },
    { id: 'e2', name: 'Manoj Tiwari', email: 'manoj.t@pm.com', phone: '9722334456', role: 'Maintenance Supervisor', department: 'Maintenance', status: 'active', joinDate: '2023-06-01', salary: 35000 },
    { id: 'e3', name: 'Rohit Das', email: 'rohit.d@pm.com', phone: '9722334457', role: 'Renovation Specialist', department: 'Renovation', status: 'active', joinDate: '2024-03-10', salary: 30000 },
    { id: 'e4', name: 'Sridevi Rao', email: 'sridevi.r@pm.com', phone: '9722334458', role: 'Legal & Admin', department: 'Admin', status: 'active', joinDate: '2024-07-01', salary: 40000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Restock plywood sheets', description: 'Below minimum for upcoming renovation projects', assigneeId: 'e2', assigneeName: 'Manoj Tiwari', priority: 'high', status: 'pending', dueDate: TOMORROW, createdAt: TODAY, tags: ['inventory'] },
    { id: 't2', title: 'Prepare Q3 management fee invoices', assigneeId: 'e4', assigneeName: 'Sridevi Rao', priority: 'high', status: 'in-progress', dueDate: '2026-06-30', createdAt: TODAY, tags: ['finance'] },
    { id: 't3', title: 'Inspect Block D drainage', assigneeId: 'e2', assigneeName: 'Manoj Tiwari', priority: 'medium', status: 'pending', dueDate: '2026-06-15', createdAt: TODAY, tags: ['maintenance'] },
    { id: 't4', title: 'Renew property insurance policies', assigneeId: 'e4', assigneeName: 'Sridevi Rao', priority: 'medium', status: 'pending', dueDate: '2026-06-20', createdAt: YESTERDAY, tags: ['admin', 'compliance'] },
    { id: 't5', title: 'Process Harish Patel renovation payment', assigneeId: 'e1', assigneeName: 'Ankit Sharma', priority: 'low', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-08', tags: ['finance'] },
  ]
  return { customers, appointments, invoices, products, employees, tasks }
}

// ─── Clinic ──────────────────────────────────────────────────────────────────

function clinicData(): SeedData {
  const customers: Customer[] = [
    { id: 'c1', name: 'Aditya Verma', email: 'aditya.v@email.com', phone: '9888990011', status: 'active', totalSpent: 4200, visits: 6, lastVisit: TODAY, tags: ['patient', 'regular'], createdAt: '2025-09-01' },
    { id: 'c2', name: 'Sundar Krishnan', email: 'sundar.k@email.com', phone: '9888990012', status: 'active', totalSpent: 2800, visits: 4, lastVisit: YESTERDAY, tags: ['patient'], createdAt: '2026-01-20' },
    { id: 'c3', name: 'Fatima Sheikh', email: 'fatima.s@email.com', phone: '9888990013', status: 'active', totalSpent: 1500, visits: 2, lastVisit: '2026-05-28', tags: ['patient', 'new'], createdAt: '2026-04-15' },
    { id: 'c4', name: 'Ramesh Pandey', email: 'ramesh.p@email.com', phone: '9888990014', status: 'inactive', totalSpent: 900, visits: 1, lastVisit: '2026-02-10', tags: [], createdAt: '2026-02-05' },
    { id: 'c5', name: 'Leela Nair', email: 'leela.n@email.com', phone: '9888990015', status: 'active', totalSpent: 6800, visits: 10, lastVisit: TODAY, tags: ['patient', 'vip'], createdAt: '2025-07-01' },
    { id: 'c6', name: 'Bikash Sen', email: 'bikash.s@email.com', phone: '9888990016', status: 'active', totalSpent: 3100, visits: 5, lastVisit: YESTERDAY, tags: ['patient'], createdAt: '2025-11-10' },
  ]
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c1', customerName: 'Aditya Verma', service: 'General Consultation', staffId: 'e1', staffName: 'Dr. Priya Menon', date: TODAY, startTime: '09:00', endTime: '09:30', status: 'confirmed', amount: 600 },
    { id: 'a2', customerId: 'c5', customerName: 'Leela Nair', service: 'Diabetes Follow-up Checkup', staffId: 'e1', staffName: 'Dr. Priya Menon', date: TODAY, startTime: '10:00', endTime: '10:30', status: 'confirmed', amount: 800 },
    { id: 'a3', customerId: 'c2', customerName: 'Sundar Krishnan', service: 'Blood Test & ECG', staffId: 'e2', staffName: 'Dr. Suresh Pillai', date: TOMORROW, startTime: '08:00', endTime: '09:00', status: 'pending', amount: 1200 },
    { id: 'a4', customerId: 'c3', customerName: 'Fatima Sheikh', service: 'Antenatal Checkup', staffId: 'e1', staffName: 'Dr. Priya Menon', date: YESTERDAY, startTime: '11:00', endTime: '11:30', status: 'completed', amount: 700, notes: '24 weeks' },
    { id: 'a5', customerId: 'c6', customerName: 'Bikash Sen', service: 'Physiotherapy Session', staffId: 'e3', staffName: 'Nurse Kavya Rao', date: YESTERDAY, startTime: '14:00', endTime: '14:45', status: 'completed', amount: 900 },
  ]
  const invoices: Invoice[] = [
    invoice('i1', 'INV-2026-001', 'c1', 'Aditya Verma', [item('ii1', 'General Consultation', 1, 600), item('ii2', 'Medicines', 1, 450)], 'paid', '2026-06-08', '2026-06-01'),
    invoice('i2', 'INV-2026-002', 'c5', 'Leela Nair', [item('ii3', 'Diabetes Checkup', 1, 800), item('ii4', 'Metformin 500mg x30', 1, 180)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'INV-2026-003', 'c3', 'Fatima Sheikh', [item('ii5', 'Antenatal Checkup + Ultrasound', 1, 1500)], 'paid', YESTERDAY, '2026-06-10'),
    invoice('i4', 'INV-2026-004', 'c4', 'Ramesh Pandey', [item('ii6', 'Consultation + Lab Tests', 1, 900)], 'overdue', '2026-02-28', '2026-02-10'),
  ]
  const products: Product[] = [
    { id: 'p1', name: 'Paracetamol 500mg (Strip)', sku: 'CLN-MED-001', category: 'Medicines', price: 25, costPrice: 12, stock: 200, minStock: 50, unit: 'strip', status: 'active' },
    { id: 'p2', name: 'Metformin 500mg (Strip)', sku: 'CLN-MED-002', category: 'Medicines', price: 60, costPrice: 30, stock: 150, minStock: 40, unit: 'strip', status: 'active' },
    { id: 'p3', name: 'Disposable Syringes (Box)', sku: 'CLN-SUP-001', category: 'Supplies', price: 320, costPrice: 180, stock: 30, minStock: 10, unit: 'box', status: 'active' },
    { id: 'p4', name: 'Surgical Gloves (Box)', sku: 'CLN-SUP-002', category: 'Supplies', price: 280, costPrice: 150, stock: 25, minStock: 10, unit: 'box', status: 'active' },
    { id: 'p5', name: 'BP Monitor Digital', sku: 'CLN-EQP-001', category: 'Equipment', price: 2200, costPrice: 1400, stock: 4, minStock: 2, unit: 'unit', status: 'active' },
    { id: 'p6', name: 'Antiseptic Solution 500ml', sku: 'CLN-SUP-003', category: 'Supplies', price: 180, costPrice: 90, stock: 8, minStock: 15, unit: 'bottle', status: 'active' },
  ]
  const employees: Employee[] = [
    { id: 'e1', name: 'Dr. Priya Menon', email: 'priya.m@clinic.com', phone: '9533445566', role: 'General Physician', department: 'OPD', status: 'active', joinDate: '2022-05-01', salary: 85000 },
    { id: 'e2', name: 'Dr. Suresh Pillai', email: 'suresh.p@clinic.com', phone: '9533445567', role: 'Cardiologist', department: 'Cardiology', status: 'active', joinDate: '2023-01-10', salary: 120000 },
    { id: 'e3', name: 'Kavya Rao', email: 'kavya.r@clinic.com', phone: '9533445568', role: 'Nurse & Physiotherapist', department: 'Nursing', status: 'active', joinDate: '2024-02-01', salary: 32000 },
    { id: 'e4', name: 'Sunita Mishra', email: 'sunita.m@clinic.com', phone: '9533445569', role: 'Receptionist', department: 'Front Desk', status: 'active', joinDate: '2024-06-01', salary: 18000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Restock antiseptic solution', description: 'Below safe minimum level', assigneeId: 'e4', assigneeName: 'Sunita Mishra', priority: 'high', status: 'pending', dueDate: TODAY, createdAt: TODAY, tags: ['inventory'] },
    { id: 't2', title: 'Submit insurance claim forms', assigneeId: 'e4', assigneeName: 'Sunita Mishra', priority: 'high', status: 'in-progress', dueDate: TOMORROW, createdAt: YESTERDAY, tags: ['admin', 'finance'] },
    { id: 't3', title: 'Schedule staff CPR training', assigneeId: 'e1', assigneeName: 'Dr. Priya Menon', priority: 'medium', status: 'pending', dueDate: '2026-06-20', createdAt: TODAY, tags: ['training'] },
    { id: 't4', title: 'Calibrate BP monitors', assigneeId: 'e3', assigneeName: 'Kavya Rao', priority: 'medium', status: 'pending', dueDate: '2026-06-15', createdAt: TODAY, tags: ['maintenance'] },
    { id: 't5', title: 'Update patient records system', assigneeId: 'e4', assigneeName: 'Sunita Mishra', priority: 'low', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-05', tags: ['admin'] },
  ]
  return { customers, appointments, invoices, products, employees, tasks }
}

// ─── Retail Store ────────────────────────────────────────────────────────────

function retailData(): SeedData {
  const customers: Customer[] = [
    { id: 'c1', name: 'Rahul Joshi', email: 'rahul.j@email.com', phone: '9800223344', status: 'active', totalSpent: 18500, visits: 12, lastVisit: TODAY, tags: ['loyal', 'regular'], createdAt: '2025-08-01' },
    { id: 'c2', name: 'Swati Gupta', email: 'swati.g@email.com', phone: '9800223345', status: 'active', totalSpent: 9200, visits: 7, lastVisit: TODAY, tags: ['regular'], createdAt: '2026-01-05' },
    { id: 'c3', name: 'Manish Thakur', email: 'manish.t@email.com', phone: '9800223346', status: 'active', totalSpent: 6400, visits: 5, lastVisit: YESTERDAY, tags: ['regular'], createdAt: '2026-02-18' },
    { id: 'c4', name: 'Preeti Yadav', email: 'preeti.y@email.com', phone: '9800223347', status: 'inactive', totalSpent: 2100, visits: 2, lastVisit: '2026-03-15', tags: [], createdAt: '2026-03-01' },
    { id: 'c5', name: 'Vijay Naik', email: 'vijay.n@email.com', phone: '9800223348', status: 'active', totalSpent: 32000, visits: 20, lastVisit: TODAY, tags: ['vip', 'loyal'], createdAt: '2025-06-01' },
    { id: 'c6', name: 'Hema Lal', email: 'hema.l@email.com', phone: '9800223349', status: 'active', totalSpent: 5600, visits: 6, lastVisit: YESTERDAY, tags: ['regular'], createdAt: '2026-01-20' },
  ]
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c5', customerName: 'Vijay Naik', service: 'Bulk Order Pickup - Electronics', staffId: 'e1', staffName: 'Nitin Sharma', date: TODAY, startTime: '11:00', endTime: '12:00', status: 'confirmed', amount: 45000 },
    { id: 'a2', customerId: 'c1', customerName: 'Rahul Joshi', service: 'Product Demo - Home Appliances', staffId: 'e2', staffName: 'Kajal Mehta', date: TODAY, startTime: '15:00', endTime: '16:00', status: 'confirmed', amount: 0 },
    { id: 'a3', customerId: 'c2', customerName: 'Swati Gupta', service: 'Exchange & Return Processing', staffId: 'e3', staffName: 'Deepak Rao', date: TOMORROW, startTime: '10:00', endTime: '10:30', status: 'pending', amount: 0 },
    { id: 'a4', customerId: 'c3', customerName: 'Manish Thakur', service: 'Corporate Gifting Order', staffId: 'e1', staffName: 'Nitin Sharma', date: YESTERDAY, startTime: '14:00', endTime: '15:00', status: 'completed', amount: 12000 },
    { id: 'a5', customerId: 'c6', customerName: 'Hema Lal', service: 'Home Delivery Arrangement', staffId: 'e3', staffName: 'Deepak Rao', date: YESTERDAY, startTime: '09:00', endTime: '09:30', status: 'completed', amount: 250 },
  ]
  const invoices: Invoice[] = [
    invoice('i1', 'INV-2026-001', 'c5', 'Vijay Naik', [item('ii1', 'Smart TV 55"', 1, 42000), item('ii2', 'HDMI Cable', 2, 450)], 'paid', '2026-06-05', '2026-05-28'),
    invoice('i2', 'INV-2026-002', 'c3', 'Manish Thakur', [item('ii3', 'Corporate Gift Hampers', 10, 1200)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'INV-2026-003', 'c1', 'Rahul Joshi', [item('ii4', 'Microwave Oven', 1, 8500), item('ii5', 'Extended Warranty', 1, 1000)], 'paid', YESTERDAY, '2026-06-09'),
    invoice('i4', 'INV-2026-004', 'c4', 'Preeti Yadav', [item('ii6', 'Clothing Items', 3, 700)], 'overdue', '2026-04-01', '2026-03-20'),
  ]
  const products: Product[] = [
    { id: 'p1', name: 'Samsung 55" Smart TV', sku: 'RTL-ELC-001', category: 'Electronics', price: 42000, costPrice: 32000, stock: 8, minStock: 3, unit: 'unit', status: 'active' },
    { id: 'p2', name: 'Philips Mixer Grinder', sku: 'RTL-APP-001', category: 'Appliances', price: 3800, costPrice: 2400, stock: 15, minStock: 5, unit: 'unit', status: 'active' },
    { id: 'p3', name: "Men's Cotton Shirt", sku: 'RTL-CLT-001', category: 'Clothing', price: 1200, costPrice: 650, stock: 60, minStock: 20, unit: 'piece', status: 'active' },
    { id: 'p4', name: 'School Backpack', sku: 'RTL-BAG-001', category: 'Bags', price: 1800, costPrice: 950, stock: 25, minStock: 8, unit: 'unit', status: 'active' },
    { id: 'p5', name: 'HDMI Cable 2m', sku: 'RTL-ACC-001', category: 'Accessories', price: 450, costPrice: 180, stock: 80, minStock: 20, unit: 'unit', status: 'active' },
    { id: 'p6', name: 'Wireless Bluetooth Earbuds', sku: 'RTL-ELC-002', category: 'Electronics', price: 2800, costPrice: 1600, stock: 3, minStock: 8, unit: 'unit', status: 'active' },
  ]
  const employees: Employee[] = [
    { id: 'e1', name: 'Nitin Sharma', email: 'nitin.s@store.com', phone: '9611223344', role: 'Store Manager', department: 'Management', status: 'active', joinDate: '2023-03-01', salary: 48000 },
    { id: 'e2', name: 'Kajal Mehta', email: 'kajal.m@store.com', phone: '9611223345', role: 'Sales Executive', department: 'Sales', status: 'active', joinDate: '2024-01-10', salary: 22000 },
    { id: 'e3', name: 'Deepak Rao', email: 'deepak.r@store.com', phone: '9611223346', role: 'Logistics & Delivery', department: 'Operations', status: 'active', joinDate: '2024-05-01', salary: 20000 },
    { id: 'e4', name: 'Asha Pillai', email: 'asha.p@store.com', phone: '9611223347', role: 'Cashier', department: 'Finance', status: 'active', joinDate: '2025-01-15', salary: 16000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Reorder Bluetooth earbuds', description: 'Stock critically low — fast moving item', assigneeId: 'e1', assigneeName: 'Nitin Sharma', priority: 'high', status: 'pending', dueDate: TODAY, createdAt: TODAY, tags: ['inventory'] },
    { id: 't2', title: 'Set up summer sale display', assigneeId: 'e2', assigneeName: 'Kajal Mehta', priority: 'high', status: 'in-progress', dueDate: TOMORROW, createdAt: YESTERDAY, tags: ['marketing'] },
    { id: 't3', title: 'Monthly stock audit', assigneeId: 'e1', assigneeName: 'Nitin Sharma', priority: 'medium', status: 'pending', dueDate: '2026-06-20', createdAt: TODAY, tags: ['inventory'] },
    { id: 't4', title: 'Process pending customer returns', assigneeId: 'e3', assigneeName: 'Deepak Rao', priority: 'medium', status: 'pending', dueDate: TODAY, createdAt: YESTERDAY, tags: ['customer-service'] },
    { id: 't5', title: 'Reconcile June payment records', assigneeId: 'e4', assigneeName: 'Asha Pillai', priority: 'low', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-08', tags: ['finance'] },
  ]
  return { customers, appointments, invoices, products, employees, tasks }
}

// ─── Automobile Service ──────────────────────────────────────────────────────

function autoData(): SeedData {
  const customers: Customer[] = [
    { id: 'c1', name: 'Sanjay Bhatt', email: 'sanjay.b@email.com', phone: '9733445566', status: 'active', totalSpent: 22000, visits: 8, lastVisit: TODAY, tags: ['regular', 'car-owner'], createdAt: '2025-05-01' },
    { id: 'c2', name: 'Dilip Waghela', email: 'dilip.w@email.com', phone: '9733445567', status: 'active', totalSpent: 15000, visits: 6, lastVisit: YESTERDAY, tags: ['regular'], createdAt: '2025-09-10' },
    { id: 'c3', name: 'Ashok Misra', email: 'ashok.m@email.com', phone: '9733445568', status: 'active', totalSpent: 8500, visits: 4, lastVisit: '2026-05-20', tags: ['regular'], createdAt: '2026-01-15' },
    { id: 'c4', name: 'Mala Trivedi', email: 'mala.t@email.com', phone: '9733445569', status: 'inactive', totalSpent: 3200, visits: 2, lastVisit: '2026-02-20', tags: [], createdAt: '2026-02-10' },
    { id: 'c5', name: 'Sunil Pawar', email: 'sunil.p@email.com', phone: '9733445570', status: 'active', totalSpent: 38000, visits: 15, lastVisit: TODAY, tags: ['vip', 'fleet'], createdAt: '2024-10-01' },
    { id: 'c6', name: 'Rekha Bhosale', email: 'rekha.bh@email.com', phone: '9733445571', status: 'active', totalSpent: 11000, visits: 5, lastVisit: YESTERDAY, tags: ['regular'], createdAt: '2025-11-20' },
  ]
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c1', customerName: 'Sanjay Bhatt', service: 'Full Car Service (Maruti Swift)', staffId: 'e1', staffName: 'Ganesh Patil', date: TODAY, startTime: '09:00', endTime: '13:00', status: 'confirmed', amount: 4500, notes: 'Last service 6 months ago' },
    { id: 'a2', customerId: 'c5', customerName: 'Sunil Pawar', service: 'Oil Change + Filter (Honda City)', staffId: 'e2', staffName: 'Raju Sharma', date: TODAY, startTime: '11:00', endTime: '12:00', status: 'confirmed', amount: 2200 },
    { id: 'a3', customerId: 'c2', customerName: 'Dilip Waghela', service: 'Wheel Alignment & Balancing', staffId: 'e3', staffName: 'Mohan Das', date: TOMORROW, startTime: '10:00', endTime: '11:30', status: 'pending', amount: 1800 },
    { id: 'a4', customerId: 'c3', customerName: 'Ashok Misra', service: 'Brake Pad Replacement', staffId: 'e2', staffName: 'Raju Sharma', date: YESTERDAY, startTime: '14:00', endTime: '16:00', status: 'completed', amount: 3500, notes: 'Front and rear brakes replaced' },
    { id: 'a5', customerId: 'c6', customerName: 'Rekha Bhosale', service: 'AC Gas Recharge', staffId: 'e1', staffName: 'Ganesh Patil', date: YESTERDAY, startTime: '09:00', endTime: '10:00', status: 'completed', amount: 2800 },
  ]
  const invoices: Invoice[] = [
    invoice('i1', 'INV-2026-001', 'c5', 'Sunil Pawar', [item('ii1', 'Fleet Service - 3 Vehicles', 3, 4000), item('ii2', 'Engine Oil 5L', 3, 1200)], 'paid', '2026-06-01', '2026-05-25'),
    invoice('i2', 'INV-2026-002', 'c1', 'Sanjay Bhatt', [item('ii3', 'Full Car Service', 1, 4500), item('ii4', 'Air Filter', 1, 400)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'INV-2026-003', 'c3', 'Ashok Misra', [item('ii5', 'Brake Pad Set (Front+Rear)', 1, 2200), item('ii6', 'Labour', 1, 1300)], 'paid', YESTERDAY, '2026-06-10'),
    invoice('i4', 'INV-2026-004', 'c4', 'Mala Trivedi', [item('ii7', 'Tyre Puncture x2', 2, 200), item('ii8', 'Tyre Replacement', 1, 2800)], 'overdue', '2026-03-10', '2026-02-25'),
  ]
  const products: Product[] = [
    { id: 'p1', name: 'Engine Oil 5W-30 (1L)', sku: 'AUTO-OIL-001', category: 'Oils', price: 450, costPrice: 280, stock: 80, minStock: 20, unit: 'litre', status: 'active' },
    { id: 'p2', name: 'Brake Pad Set - Universal', sku: 'AUTO-BRK-001', category: 'Brake Parts', price: 1200, costPrice: 700, stock: 20, minStock: 8, unit: 'set', status: 'active' },
    { id: 'p3', name: 'Air Filter - Maruti Suzuki', sku: 'AUTO-FLT-001', category: 'Filters', price: 380, costPrice: 180, stock: 35, minStock: 10, unit: 'unit', status: 'active' },
    { id: 'p4', name: 'Coolant 1L', sku: 'AUTO-COL-001', category: 'Fluids', price: 320, costPrice: 150, stock: 40, minStock: 12, unit: 'litre', status: 'active' },
    { id: 'p5', name: 'Spark Plugs (Set of 4)', sku: 'AUTO-ENG-001', category: 'Engine', price: 650, costPrice: 350, stock: 18, minStock: 6, unit: 'set', status: 'active' },
    { id: 'p6', name: 'Car Battery 35Ah', sku: 'AUTO-BAT-001', category: 'Battery', price: 4800, costPrice: 3200, stock: 3, minStock: 5, unit: 'unit', status: 'active' },
  ]
  const employees: Employee[] = [
    { id: 'e1', name: 'Ganesh Patil', email: 'ganesh.p@garage.com', phone: '9511223344', role: 'Senior Mechanic', department: 'Workshop', status: 'active', joinDate: '2022-11-01', salary: 35000 },
    { id: 'e2', name: 'Raju Sharma', email: 'raju.s@garage.com', phone: '9511223345', role: 'Mechanic', department: 'Workshop', status: 'active', joinDate: '2024-02-15', salary: 25000 },
    { id: 'e3', name: 'Mohan Das', email: 'mohan.d@garage.com', phone: '9511223346', role: 'Alignment Specialist', department: 'Workshop', status: 'active', joinDate: '2024-08-01', salary: 28000 },
    { id: 'e4', name: 'Lata Shinde', email: 'lata.s@garage.com', phone: '9511223347', role: 'Service Advisor', department: 'Customer Service', status: 'active', joinDate: '2025-01-10', salary: 22000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Order car batteries urgently', description: 'Stock below minimum — 2 pending orders waiting', assigneeId: 'e4', assigneeName: 'Lata Shinde', priority: 'high', status: 'pending', dueDate: TODAY, createdAt: TODAY, tags: ['inventory'] },
    { id: 't2', title: 'Service bay 2 equipment check', description: 'Lift making unusual noise', assigneeId: 'e1', assigneeName: 'Ganesh Patil', priority: 'high', status: 'in-progress', dueDate: TOMORROW, createdAt: YESTERDAY, tags: ['maintenance'] },
    { id: 't3', title: 'Send service reminders - June batch', assigneeId: 'e4', assigneeName: 'Lata Shinde', priority: 'medium', status: 'pending', dueDate: '2026-06-15', createdAt: TODAY, tags: ['customer-service'] },
    { id: 't4', title: 'Quarterly GST filing', assigneeId: 'e4', assigneeName: 'Lata Shinde', priority: 'medium', status: 'pending', dueDate: '2026-06-30', createdAt: TODAY, tags: ['finance', 'compliance'] },
    { id: 't5', title: 'Workshop safety inspection', assigneeId: 'e1', assigneeName: 'Ganesh Patil', priority: 'low', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-05', tags: ['compliance'] },
  ]
  return { customers, appointments, invoices, products, employees, tasks }
}

// ─── Educational Institution ─────────────────────────────────────────────────

function educationData(): SeedData {
  const customers: Customer[] = [
    { id: 'c1', name: 'Mrs. Priya Kapoor (Aryan Kapoor)', email: 'priya.k@email.com', phone: '9644556677', status: 'active', totalSpent: 18000, visits: 8, lastVisit: TODAY, tags: ['parent', 'class-10'], createdAt: '2025-06-01' },
    { id: 'c2', name: 'Mr. Suresh Bhat (Riya Bhat)', email: 'suresh.bh@email.com', phone: '9644556678', status: 'active', totalSpent: 15000, visits: 6, lastVisit: YESTERDAY, tags: ['parent', 'class-9'], createdAt: '2025-06-01' },
    { id: 'c3', name: 'Mrs. Asha Tiwari (Sameer Tiwari)', email: 'asha.t@email.com', phone: '9644556679', status: 'active', totalSpent: 12000, visits: 4, lastVisit: '2026-05-20', tags: ['parent', 'class-8'], createdAt: '2025-06-01' },
    { id: 'c4', name: 'Mr. Rajiv Nair (Priya Nair)', email: 'rajiv.n@email.com', phone: '9644556680', status: 'inactive', totalSpent: 5000, visits: 2, lastVisit: '2026-02-01', tags: ['parent'], createdAt: '2025-06-01' },
    { id: 'c5', name: 'Mrs. Rekha Rao (Ankit Rao)', email: 'rekha.rao@email.com', phone: '9644556681', status: 'active', totalSpent: 22000, visits: 10, lastVisit: TODAY, tags: ['parent', 'class-12', 'vip'], createdAt: '2024-06-01' },
    { id: 'c6', name: 'Mr. Nilesh Shah (Disha Shah)', email: 'nilesh.s@email.com', phone: '9644556682', status: 'active', totalSpent: 14000, visits: 5, lastVisit: YESTERDAY, tags: ['parent', 'class-11'], createdAt: '2025-06-01' },
  ]
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c1', customerName: 'Mrs. Priya Kapoor', service: 'Parent-Teacher Meeting (Aryan)', staffId: 'e1', staffName: 'Mr. Raghav Menon', date: TODAY, startTime: '10:00', endTime: '10:30', status: 'confirmed', amount: 0 },
    { id: 'a2', customerId: 'c5', customerName: 'Mrs. Rekha Rao', service: 'Career Counseling Session (Ankit)', staffId: 'e4', staffName: 'Ms. Divya Soni', date: TODAY, startTime: '14:00', endTime: '15:00', status: 'confirmed', amount: 500 },
    { id: 'a3', customerId: 'c2', customerName: 'Mr. Suresh Bhat', service: 'Fee Payment & Counseling', staffId: 'e4', staffName: 'Ms. Divya Soni', date: TOMORROW, startTime: '11:00', endTime: '11:30', status: 'pending', amount: 0 },
    { id: 'a4', customerId: 'c3', customerName: 'Mrs. Asha Tiwari', service: 'Academic Progress Review', staffId: 'e2', staffName: 'Mrs. Kavitha Rao', date: YESTERDAY, startTime: '09:00', endTime: '09:30', status: 'completed', amount: 0 },
    { id: 'a5', customerId: 'c6', customerName: 'Mr. Nilesh Shah', service: 'Disciplinary Meeting', staffId: 'e1', staffName: 'Mr. Raghav Menon', date: YESTERDAY, startTime: '15:00', endTime: '15:30', status: 'completed', amount: 0 },
  ]
  const invoices: Invoice[] = [
    invoice('i1', 'INV-2026-001', 'c5', 'Mrs. Rekha Rao', [item('ii1', 'Annual Tuition Fee (Ankit Rao - Class 12)', 1, 18000), item('ii2', 'Lab & Activity Fee', 1, 2000)], 'paid', '2026-06-01', '2026-05-20'),
    invoice('i2', 'INV-2026-002', 'c1', 'Mrs. Priya Kapoor', [item('ii3', 'Tuition Fee Q2 (Aryan - Class 10)', 1, 7500), item('ii4', 'School Supplies', 1, 850)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'INV-2026-003', 'c3', 'Mrs. Asha Tiwari', [item('ii5', 'Tuition Fee Q2 (Sameer - Class 8)', 1, 6000)], 'paid', YESTERDAY, '2026-06-08'),
    invoice('i4', 'INV-2026-004', 'c4', 'Mr. Rajiv Nair', [item('ii6', 'Term Fee (Priya Nair)', 1, 5000)], 'overdue', '2026-03-01', '2026-02-20'),
  ]
  const products: Product[] = [
    { id: 'p1', name: 'NCERT Textbook Set (Class 10)', sku: 'EDU-BK-001', category: 'Books', price: 850, costPrice: 500, stock: 40, minStock: 10, unit: 'set', status: 'active' },
    { id: 'p2', name: 'Geometry Box', sku: 'EDU-STY-001', category: 'Stationery', price: 180, costPrice: 90, stock: 80, minStock: 20, unit: 'unit', status: 'active' },
    { id: 'p3', name: 'School Notebook (200 pages)', sku: 'EDU-STY-002', category: 'Stationery', price: 65, costPrice: 35, stock: 200, minStock: 50, unit: 'unit', status: 'active' },
    { id: 'p4', name: 'Scientific Calculator', sku: 'EDU-EQP-001', category: 'Equipment', price: 1200, costPrice: 700, stock: 15, minStock: 5, unit: 'unit', status: 'active' },
    { id: 'p5', name: 'School Uniform Set', sku: 'EDU-UNI-001', category: 'Uniform', price: 1500, costPrice: 900, stock: 30, minStock: 10, unit: 'set', status: 'active' },
    { id: 'p6', name: 'Art Supply Kit', sku: 'EDU-ART-001', category: 'Art & Craft', price: 650, costPrice: 380, stock: 4, minStock: 8, unit: 'kit', status: 'active' },
  ]
  const employees: Employee[] = [
    { id: 'e1', name: 'Mr. Raghav Menon', email: 'raghav.m@school.com', phone: '9422334455', role: 'Principal', department: 'Administration', status: 'active', joinDate: '2018-06-01', salary: 95000 },
    { id: 'e2', name: 'Mrs. Kavitha Rao', email: 'kavitha.r@school.com', phone: '9422334456', role: 'Senior Teacher - Science', department: 'Science', status: 'active', joinDate: '2021-06-01', salary: 48000 },
    { id: 'e3', name: 'Mr. Arun Pillai', email: 'arun.p@school.com', phone: '9422334457', role: 'Teacher - Mathematics', department: 'Mathematics', status: 'active', joinDate: '2022-06-01', salary: 42000 },
    { id: 'e4', name: 'Ms. Divya Soni', email: 'divya.s@school.com', phone: '9422334458', role: 'Counselor & Admin', department: 'Administration', status: 'active', joinDate: '2023-06-01', salary: 35000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Restock art supply kits', description: 'Needed for upcoming inter-school art competition', assigneeId: 'e4', assigneeName: 'Ms. Divya Soni', priority: 'high', status: 'pending', dueDate: TODAY, createdAt: TODAY, tags: ['inventory'] },
    { id: 't2', title: 'Prepare final exam timetable', assigneeId: 'e1', assigneeName: 'Mr. Raghav Menon', priority: 'high', status: 'in-progress', dueDate: '2026-06-20', createdAt: YESTERDAY, tags: ['academic'] },
    { id: 't3', title: 'Collect outstanding fee - Class 8 & 9', assigneeId: 'e4', assigneeName: 'Ms. Divya Soni', priority: 'medium', status: 'pending', dueDate: '2026-06-15', createdAt: TODAY, tags: ['finance'] },
    { id: 't4', title: 'Set up parent-teacher portal', assigneeId: 'e4', assigneeName: 'Ms. Divya Soni', priority: 'medium', status: 'pending', dueDate: '2026-06-25', createdAt: TODAY, tags: ['admin'] },
    { id: 't5', title: 'Submit annual performance reports', assigneeId: 'e2', assigneeName: 'Mrs. Kavitha Rao', priority: 'low', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-05', tags: ['academic'] },
  ]
  return { customers, appointments, invoices, products, employees, tasks }
}

// ─── Service Agency ──────────────────────────────────────────────────────────

function agencyData(): SeedData {
  const customers: Customer[] = [
    { id: 'c1', name: 'TechNova Solutions', email: 'contact@technova.com', phone: '9866778899', status: 'active', totalSpent: 85000, visits: 12, lastVisit: TODAY, tags: ['client', 'enterprise'], createdAt: '2025-04-01' },
    { id: 'c2', name: 'Greenleaf Retail', email: 'pm@greenleaf.com', phone: '9866778900', status: 'active', totalSpent: 52000, visits: 8, lastVisit: YESTERDAY, tags: ['client', 'mid-size'], createdAt: '2025-07-15' },
    { id: 'c3', name: 'Horizon Finance', email: 'it@horizonfin.com', phone: '9866778901', status: 'active', totalSpent: 38000, visits: 6, lastVisit: '2026-05-28', tags: ['client'], createdAt: '2025-10-01' },
    { id: 'c4', name: 'MediCare Clinic Group', email: 'admin@medicare.com', phone: '9866778902', status: 'inactive', totalSpent: 18000, visits: 3, lastVisit: '2026-02-15', tags: ['client'], createdAt: '2026-01-01' },
    { id: 'c5', name: 'Skyline Builders', email: 'digital@skyline.com', phone: '9866778903', status: 'active', totalSpent: 120000, visits: 18, lastVisit: TODAY, tags: ['client', 'vip', 'enterprise'], createdAt: '2024-10-01' },
    { id: 'c6', name: 'FreshMart E-Commerce', email: 'tech@freshmart.com', phone: '9866778904', status: 'active', totalSpent: 44000, visits: 7, lastVisit: YESTERDAY, tags: ['client', 'startup'], createdAt: '2025-11-01' },
  ]
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c1', customerName: 'TechNova Solutions', service: 'Q2 Project Review Meeting', staffId: 'e1', staffName: 'Aman Khanna', date: TODAY, startTime: '10:00', endTime: '11:30', status: 'confirmed', amount: 0 },
    { id: 'a2', customerId: 'c5', customerName: 'Skyline Builders', service: 'Website Redesign Sprint Planning', staffId: 'e2', staffName: 'Neha Iyer', date: TODAY, startTime: '14:00', endTime: '15:30', status: 'confirmed', amount: 0 },
    { id: 'a3', customerId: 'c2', customerName: 'Greenleaf Retail', service: 'SEO Strategy Presentation', staffId: 'e3', staffName: 'Rahul Arora', date: TOMORROW, startTime: '11:00', endTime: '12:00', status: 'pending', amount: 5000 },
    { id: 'a4', customerId: 'c3', customerName: 'Horizon Finance', service: 'CRM Integration Demo', staffId: 'e2', staffName: 'Neha Iyer', date: YESTERDAY, startTime: '15:00', endTime: '16:30', status: 'completed', amount: 8000 },
    { id: 'a5', customerId: 'c6', customerName: 'FreshMart E-Commerce', service: 'Mobile App UAT Session', staffId: 'e4', staffName: 'Pooja Chandra', date: YESTERDAY, startTime: '10:00', endTime: '12:00', status: 'completed', amount: 6000 },
  ]
  const invoices: Invoice[] = [
    invoice('i1', 'INV-2026-001', 'c5', 'Skyline Builders', [item('ii1', 'Website Redesign - Phase 1', 1, 45000), item('ii2', 'Hosting & Domain Setup', 1, 5000)], 'paid', '2026-06-01', '2026-05-20'),
    invoice('i2', 'INV-2026-002', 'c1', 'TechNova Solutions', [item('ii3', 'Custom CRM Development', 1, 38000), item('ii4', 'Monthly Maintenance', 1, 8000)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'INV-2026-003', 'c6', 'FreshMart E-Commerce', [item('ii5', 'Mobile App - Android', 1, 28000), item('ii6', 'QA & Testing', 1, 6000)], 'paid', YESTERDAY, '2026-06-08'),
    invoice('i4', 'INV-2026-004', 'c4', 'MediCare Clinic Group', [item('ii7', 'Website Maintenance Jan-Feb', 2, 9000)], 'overdue', '2026-03-15', '2026-03-01'),
  ]
  const products: Product[] = [
    { id: 'p1', name: 'MacBook Pro M3 14"', sku: 'AGY-HRD-001', category: 'Hardware', price: 145000, costPrice: 130000, stock: 5, minStock: 2, unit: 'unit', status: 'active' },
    { id: 'p2', name: 'Adobe CC Annual License', sku: 'AGY-SFT-001', category: 'Software', price: 55000, costPrice: 40000, stock: 8, minStock: 3, unit: 'license', status: 'active' },
    { id: 'p3', name: 'Figma Professional Plan', sku: 'AGY-SFT-002', category: 'Software', price: 12000, costPrice: 9000, stock: 10, minStock: 3, unit: 'license', status: 'active' },
    { id: 'p4', name: 'AWS Credits (Annual)', sku: 'AGY-CLD-001', category: 'Cloud', price: 35000, costPrice: 28000, stock: 15, minStock: 4, unit: 'credit-pack', status: 'active' },
    { id: 'p5', name: 'USB-C Hub 7-in-1', sku: 'AGY-HRD-002', category: 'Hardware', price: 3200, costPrice: 1800, stock: 12, minStock: 4, unit: 'unit', status: 'active' },
    { id: 'p6', name: 'JetBrains All Products Pack', sku: 'AGY-SFT-003', category: 'Software', price: 25000, costPrice: 19000, stock: 2, minStock: 4, unit: 'license', status: 'active' },
  ]
  const employees: Employee[] = [
    { id: 'e1', name: 'Aman Khanna', email: 'aman.k@agency.com', phone: '9500112233', role: 'Project Manager', department: 'Delivery', status: 'active', joinDate: '2022-08-01', salary: 75000 },
    { id: 'e2', name: 'Neha Iyer', email: 'neha.i@agency.com', phone: '9500112234', role: 'Full Stack Developer', department: 'Engineering', status: 'active', joinDate: '2023-03-01', salary: 80000 },
    { id: 'e3', name: 'Rahul Arora', email: 'rahul.a@agency.com', phone: '9500112235', role: 'SEO & Digital Marketing', department: 'Marketing', status: 'active', joinDate: '2023-09-15', salary: 55000 },
    { id: 'e4', name: 'Pooja Chandra', email: 'pooja.c@agency.com', phone: '9500112236', role: 'QA Engineer', department: 'Engineering', status: 'active', joinDate: '2024-01-10', salary: 62000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Renew JetBrains licenses', description: 'Current licenses expire in 2 weeks — below minimum', assigneeId: 'e1', assigneeName: 'Aman Khanna', priority: 'high', status: 'pending', dueDate: TOMORROW, createdAt: TODAY, tags: ['licenses', 'procurement'] },
    { id: 't2', title: 'TechNova Q2 deliverables review', assigneeId: 'e1', assigneeName: 'Aman Khanna', priority: 'high', status: 'in-progress', dueDate: TODAY, createdAt: YESTERDAY, tags: ['client', 'delivery'] },
    { id: 't3', title: 'Prepare Skyline Phase 2 proposal', assigneeId: 'e2', assigneeName: 'Neha Iyer', priority: 'medium', status: 'pending', dueDate: '2026-06-18', createdAt: TODAY, tags: ['sales', 'proposal'] },
    { id: 't4', title: 'Code review - FreshMart mobile app', assigneeId: 'e4', assigneeName: 'Pooja Chandra', priority: 'medium', status: 'pending', dueDate: '2026-06-15', createdAt: TODAY, tags: ['engineering'] },
    { id: 't5', title: 'Monthly billing reconciliation', assigneeId: 'e1', assigneeName: 'Aman Khanna', priority: 'low', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-07', tags: ['finance'] },
  ]
  return { customers, appointments, invoices, products, employees, tasks }
}

// ─── NGO / Orphanage ─────────────────────────────────────────────────────────

function ngoData(): SeedData {
  const customers: Customer[] = [
    { id: 'c1', name: 'Ravi Kumar', email: '', phone: '9900001111', status: 'active', totalSpent: 4350, visits: 12, lastVisit: TODAY, tags: ['education', 'medical', 'resident'], createdAt: '2024-01-15', age: 10, need: 'Education & Medical', address: 'Govt Orphanage, Park Town, Chennai', contactAttempts: 5 },
    { id: 'c2', name: 'Priya Devi', email: '', phone: '9900001112', status: 'active', totalSpent: 2400, visits: 10, lastVisit: YESTERDAY, tags: ['education', 'resident'], createdAt: '2024-03-10', age: 8, need: 'Education', address: 'Govt Orphanage, Park Town, Chennai', contactAttempts: 3 },
    { id: 'c3', name: 'Suresh', email: '', phone: '9900001113', status: 'active', totalSpent: 5200, visits: 8, lastVisit: TODAY, tags: ['vocational', 'resident', 'scholarship'], createdAt: '2023-08-20', age: 14, need: 'Vocational Training', address: 'Govt Orphanage, Park Town, Chennai', contactAttempts: 4 },
    { id: 'c4', name: 'Amina Begum', email: '', phone: '9900001114', status: 'active', totalSpent: 1800, visits: 9, lastVisit: YESTERDAY, tags: ['medical', 'resident', 'new'], createdAt: '2026-02-01', age: 6, need: 'Medical Support', address: 'Govt Orphanage, Park Town, Chennai', contactAttempts: 2 },
    { id: 'c5', name: 'Gopal Das', email: '', phone: '9900001115', status: 'active', totalSpent: 4000, visits: 15, lastVisit: TODAY, tags: ['education', 'sports', 'resident'], createdAt: '2023-05-01', age: 12, need: 'Education & Sports', address: 'Govt Orphanage, Park Town, Chennai', contactAttempts: 6 },
    { id: 'c6', name: 'Lakshmi', email: '', phone: '9900001116', status: 'inactive', totalSpent: 0, visits: 6, lastVisit: '2026-04-10', tags: ['reunited-with-family'], createdAt: '2025-01-10', age: 9, need: 'Follow-up required', address: 'Unknown – reunited with family', contactAttempts: 3 },
  ]
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c1', customerName: 'Ravi Kumar', service: 'Medical Checkup – Monthly', staffId: 'e3', staffName: 'Dr. Anand Iyer', date: TODAY, startTime: '10:00', endTime: '11:00', status: 'confirmed', amount: 0, notes: 'Routine health screening' },
    { id: 'a2', customerId: 'c3', customerName: 'Suresh', service: 'Vocational Training – Carpentry', staffId: 'e2', staffName: 'Meena Krishnan', date: TODAY, startTime: '14:00', endTime: '16:00', status: 'confirmed', amount: 0 },
    { id: 'a3', customerId: 'c4', customerName: 'Amina Begum', service: 'Paediatrician Visit', staffId: 'e3', staffName: 'Dr. Anand Iyer', date: TOMORROW, startTime: '09:00', endTime: '09:30', status: 'pending', amount: 0 },
    { id: 'a4', customerId: 'c5', customerName: 'Gopal Das', service: 'Sports Camp – District Level', staffId: 'e2', staffName: 'Meena Krishnan', date: YESTERDAY, startTime: '08:00', endTime: '17:00', status: 'completed', amount: 0 },
    { id: 'a5', customerId: 'c2', customerName: 'Priya Devi', service: 'Counselling Session', staffId: 'e1', staffName: 'Sr. Maria Thomas', date: YESTERDAY, startTime: '11:00', endTime: '11:45', status: 'completed', amount: 0 },
  ]
  const invoices: Invoice[] = [
    invoice('i1', 'DON-2026-001', 'c1', 'Rotary Club Bangalore', [item('ii1', 'Annual Food & Nutrition Grant', 1, 120000)], 'paid', '2026-06-01', '2026-05-15'),
    invoice('i2', 'DON-2026-002', 'c2', 'CSR – TechCorp India', [item('ii2', 'Education Fund – Q2', 1, 80000), item('ii3', 'Stationery & Books', 1, 12000)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'DON-2026-003', 'c5', 'Individual Donor – Ramesh', [item('ii4', 'Medical Camp Sponsorship', 1, 25000)], 'paid', YESTERDAY, '2026-06-08'),
    invoice('i4', 'DON-2026-004', 'c3', 'State Government Grant', [item('ii5', 'Vocational Training Materials', 1, 45000)], 'overdue', '2026-04-30', '2026-04-01'),
  ]
  const products: Product[] = [
    { id: 'p1', name: 'Rice (50 kg bag)', sku: 'NGO-FD-001', category: 'Food', price: 2200, costPrice: 2000, stock: 20, minStock: 8, unit: 'bag', status: 'active' },
    { id: 'p2', name: 'School Uniform Set', sku: 'NGO-CLT-001', category: 'Clothing', price: 600, costPrice: 450, stock: 30, minStock: 10, unit: 'set', status: 'active' },
    { id: 'p3', name: 'Paracetamol 500mg (Strip)', sku: 'NGO-MED-001', category: 'Medicines', price: 25, costPrice: 12, stock: 150, minStock: 50, unit: 'strip', status: 'active' },
    { id: 'p4', name: 'Notebook Pack (10 books)', sku: 'NGO-STY-001', category: 'Stationery', price: 180, costPrice: 120, stock: 60, minStock: 20, unit: 'pack', status: 'active' },
    { id: 'p5', name: 'Blanket – Winter', sku: 'NGO-CLT-002', category: 'Clothing', price: 350, costPrice: 250, stock: 25, minStock: 15, unit: 'piece', status: 'active' },
    { id: 'p6', name: 'Cooking Oil (5L)', sku: 'NGO-FD-002', category: 'Food', price: 750, costPrice: 650, stock: 4, minStock: 10, unit: 'can', status: 'active' },
  ]
  const employees: Employee[] = [
    { id: 'e1', name: 'Sr. Maria Thomas', email: 'maria.t@ngo.org', phone: '9411223344', role: 'Director / Superintendent', department: 'Management', status: 'active', joinDate: '2018-01-01', salary: 35000 },
    { id: 'e2', name: 'Meena Krishnan', email: 'meena.k@ngo.org', phone: '9411223345', role: 'Social Worker', department: 'Welfare', status: 'active', joinDate: '2021-06-01', salary: 22000 },
    { id: 'e3', name: 'Dr. Anand Iyer', email: 'anand.i@ngo.org', phone: '9411223346', role: 'Visiting Doctor', department: 'Health', status: 'active', joinDate: '2023-01-10', salary: 18000 },
    { id: 'e4', name: 'Prasad Rao', email: 'prasad.r@ngo.org', phone: '9411223347', role: 'Admin & Accounts', department: 'Administration', status: 'active', joinDate: '2020-04-01', salary: 20000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Restock cooking oil', description: 'Critical — kitchen running low', assigneeId: 'e4', assigneeName: 'Prasad Rao', priority: 'high', status: 'pending', dueDate: TODAY, createdAt: TODAY, tags: ['inventory', 'food'] },
    { id: 't2', title: 'Submit Q2 utilisation report to donors', assigneeId: 'e1', assigneeName: 'Sr. Maria Thomas', priority: 'high', status: 'in-progress', dueDate: '2026-06-20', createdAt: TODAY, tags: ['compliance', 'finance'] },
    { id: 't3', title: 'Arrange school admissions – 3 children', assigneeId: 'e2', assigneeName: 'Meena Krishnan', priority: 'medium', status: 'pending', dueDate: '2026-06-30', createdAt: TODAY, tags: ['education'] },
    { id: 't4', title: 'Organise July medical camp', assigneeId: 'e3', assigneeName: 'Dr. Anand Iyer', priority: 'medium', status: 'pending', dueDate: '2026-07-05', createdAt: YESTERDAY, tags: ['health', 'event'] },
    { id: 't5', title: 'Annual audit documentation', assigneeId: 'e4', assigneeName: 'Prasad Rao', priority: 'low', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-01', tags: ['compliance', 'admin'] },
  ]
  const ngoMembers: NGOMember[] = [
    { id: 'nm1', memberNo: 'MEM-001', name: 'Arjun Ramachandran', email: 'arjun.r@email.com', phone: '9444001001', district: 'Chennai', category: 'life', status: 'active', joinDate: '2021-03-10', expiryDate: '2099-12-31' },
    { id: 'nm2', memberNo: 'MEM-002', name: 'Kavitha Subramaniam', email: 'kavitha.s@email.com', phone: '9444001002', district: 'Coimbatore', category: 'annual', status: 'active', joinDate: '2025-01-15', expiryDate: '2026-01-15' },
    { id: 'nm3', memberNo: 'MEM-003', name: 'Senthil Murugan', email: 'senthil.m@email.com', phone: '9444001003', district: 'Madurai', category: 'annual', status: 'expired', joinDate: '2024-06-01', expiryDate: '2025-06-01' },
    { id: 'nm4', memberNo: 'MEM-004', name: 'Priya Annamalai', email: 'priya.a@email.com', phone: '9444001004', district: 'Salem', category: 'student', status: 'active', joinDate: '2025-08-20', expiryDate: '2026-08-20' },
    { id: 'nm5', memberNo: 'MEM-005', name: 'Murugan Pillai', email: 'murugan.p@email.com', phone: '9444001005', district: 'Trichy', category: 'honorary', status: 'active', joinDate: '2020-11-05', expiryDate: '2099-12-31' },
    { id: 'nm6', memberNo: 'MEM-006', name: 'Deepa Venkatesan', email: 'deepa.v@email.com', phone: '9444001006', district: 'Chennai', category: 'annual', status: 'pending', joinDate: '2026-05-30', expiryDate: '2027-05-30' },
    { id: 'nm7', memberNo: 'MEM-007', name: 'Rajesh Pandian', email: 'rajesh.p@email.com', phone: '9444001007', district: 'Coimbatore', category: 'life', status: 'active', joinDate: '2022-09-12', expiryDate: '2099-12-31' },
    { id: 'nm8', memberNo: 'MEM-008', name: 'Anitha Krishnan', email: 'anitha.k@email.com', phone: '9444001008', district: 'Madurai', category: 'student', status: 'pending', joinDate: '2026-06-01', expiryDate: '2027-06-01' },
  ]

  const ngoEvents: NGOEvent[] = [
    { id: 'ne1', title: 'Blood Donation Camp – Chennai Central', type: 'blood-donation', date: '2026-06-25', venue: 'Rajiv Gandhi Govt Hospital, Park Town', district: 'Chennai', capacity: 200, registered: 145, status: 'upcoming', budget: 15000, description: 'Annual blood donation drive in partnership with Rajiv Gandhi Govt Hospital' },
    { id: 'ne2', title: 'Free Medical Camp – Coimbatore Rural', type: 'medical-camp', date: '2026-06-15', venue: 'Panchayat Community Hall, Sulur', district: 'Coimbatore', capacity: 150, registered: 150, status: 'ongoing', budget: 35000, description: 'General health checkup, diabetes & BP screening, eye checkup for rural villagers' },
    { id: 'ne3', title: 'Plastic-Free Awareness Drive – Marina Beach', type: 'awareness', date: '2026-05-22', venue: 'Marina Beach, Chennai', district: 'Chennai', capacity: 500, registered: 430, status: 'completed', budget: 8000, description: 'Beach cleanup and awareness campaign against single-use plastics on World Environment Day' },
    { id: 'ne4', title: 'Digital Literacy Program – Government School', type: 'education', date: '2026-07-10', venue: 'Govt Higher Secondary School, Salem', district: 'Salem', capacity: 80, registered: 62, status: 'upcoming', budget: 20000, description: 'Basic computer skills and internet literacy for Class 8-10 students' },
    { id: 'ne5', title: 'Annual Fundraising Gala – Trichy', type: 'fundraising', date: '2026-06-08', venue: 'Hotel Grand Gardenia, Trichy', district: 'Trichy', capacity: 120, registered: 110, status: 'completed', budget: 50000, description: 'Annual fundraising dinner to support orphanage operations and medical fund' },
    { id: 'ne6', title: 'Youth Leadership Workshop', type: 'other', date: '2026-07-05', venue: 'YMCA Hall, Madurai', district: 'Madurai', capacity: 60, registered: 38, status: 'upcoming', budget: 12000, description: 'Two-day leadership and communication skills workshop for youth aged 18-25' },
    { id: 'ne7', title: "Women's Welfare & Legal Rights Seminar", type: 'awareness', date: '2026-06-10', venue: 'District Collector Office Auditorium, Coimbatore', district: 'Coimbatore', capacity: 100, registered: 88, status: 'completed', budget: 10000, description: 'Seminar on legal rights, self-help groups, and government welfare schemes for women' },
  ]

  const beneficiaryFollowups: BeneficiaryFollowup[] = [
    { id: 'bf1', customerId: 'c1', type: 'visit', outcome: 'connected', note: 'Monthly check-in. Ravi scored 85% in quarterly exam. Health is good.', createdAt: TODAY, createdBy: 'Meena Krishnan' },
    { id: 'bf2', customerId: 'c1', type: 'call', outcome: 'connected', note: 'Called guardian about medical checkup tomorrow. Confirmed appointment.', createdAt: YESTERDAY, createdBy: 'Sr. Maria Thomas' },
    { id: 'bf3', customerId: 'c1', type: 'call', outcome: 'no-answer', note: 'Tried calling to follow up on school admission documents.', createdAt: '2026-06-05', createdBy: 'Meena Krishnan' },
    { id: 'bf4', customerId: 'c1', type: 'visit', outcome: 'connected', note: 'Enrolled Ravi in district-level drawing competition. He is enthusiastic.', createdAt: '2026-05-20', createdBy: 'Meena Krishnan' },
    { id: 'bf5', customerId: 'c1', type: 'call', outcome: 'connected', note: 'Discussed scholarship eligibility. Applied for state government scheme.', createdAt: '2026-05-10', createdBy: 'Sr. Maria Thomas' },
    { id: 'bf6', customerId: 'c2', type: 'visit', outcome: 'connected', note: 'Priya attended counselling session. Emotional state stable. Responding well.', createdAt: YESTERDAY, createdBy: 'Meena Krishnan' },
    { id: 'bf7', customerId: 'c2', type: 'visit', outcome: 'connected', note: 'School teacher feedback: Priya is doing well in class but needs extra maths support.', createdAt: '2026-06-01', createdBy: 'Meena Krishnan' },
    { id: 'bf8', customerId: 'c2', type: 'call', outcome: 'connected', note: 'Informed about new school uniform distribution on June 10.', createdAt: '2026-05-28', createdBy: 'Sr. Maria Thomas' },
    { id: 'bf9', customerId: 'c3', type: 'call', outcome: 'no-answer', note: 'Called about carpentry training attendance. No response.', createdAt: TODAY, createdBy: 'Meena Krishnan' },
    { id: 'bf10', customerId: 'c3', type: 'call', outcome: 'connected', note: 'Confirmed Suresh will attend carpentry training this week. Very motivated.', createdAt: YESTERDAY, createdBy: 'Sr. Maria Thomas' },
    { id: 'bf11', customerId: 'c3', type: 'visit', outcome: 'connected', note: 'Completed Phase 1 of vocational training. Certificate to be issued next month.', createdAt: '2026-05-30', createdBy: 'Meena Krishnan' },
    { id: 'bf12', customerId: 'c3', type: 'call', outcome: 'busy', note: 'Called to discuss scholarship renewal. Will try again tomorrow.', createdAt: '2026-05-15', createdBy: 'Sr. Maria Thomas' },
    { id: 'bf13', customerId: 'c4', type: 'visit', outcome: 'connected', note: "Amina's paediatrician visit scheduled. Guardian informed and confirmed.", createdAt: TODAY, createdBy: 'Meena Krishnan' },
    { id: 'bf14', customerId: 'c4', type: 'call', outcome: 'connected', note: 'Routine welfare call. Child is healthy, eating well and settling in.', createdAt: '2026-06-05', createdBy: 'Sr. Maria Thomas' },
    { id: 'bf15', customerId: 'c5', type: 'visit', outcome: 'connected', note: 'Gopal participated in district sports camp. Won 2nd place in 100m sprint!', createdAt: YESTERDAY, createdBy: 'Meena Krishnan' },
    { id: 'bf16', customerId: 'c5', type: 'call', outcome: 'connected', note: 'School principal praised Gopal for excellent conduct and academics.', createdAt: '2026-06-08', createdBy: 'Sr. Maria Thomas' },
    { id: 'bf17', customerId: 'c5', type: 'visit', outcome: 'connected', note: 'Annual review meeting completed. Gopal on track for all milestones.', createdAt: '2026-05-25', createdBy: 'Meena Krishnan' },
    { id: 'bf18', customerId: 'c5', type: 'call', outcome: 'connected', note: 'Discussed future education plan and scholarship options with supervisor.', createdAt: '2026-05-12', createdBy: 'Sr. Maria Thomas' },
    { id: 'bf19', customerId: 'c5', type: 'call', outcome: 'no-answer', note: 'Tried reaching guardian for consent form. Not reachable.', createdAt: '2026-05-05', createdBy: 'Meena Krishnan' },
    { id: 'bf20', customerId: 'c5', type: 'sms', outcome: 'completed', note: 'Sent SMS about upcoming sports camp registration deadline.', createdAt: '2026-04-28', createdBy: 'Meena Krishnan' },
    { id: 'bf21', customerId: 'c6', type: 'call', outcome: 'not-reachable', note: 'Attempted post-reunification check-in. Phone switched off.', createdAt: '2026-05-01', createdBy: 'Sr. Maria Thomas' },
    { id: 'bf22', customerId: 'c6', type: 'call', outcome: 'no-answer', note: 'Follow-up call to confirm wellbeing. No answer.', createdAt: '2026-04-20', createdBy: 'Meena Krishnan' },
    { id: 'bf23', customerId: 'c6', type: 'visit', outcome: 'connected', note: 'Home visit conducted. Family situation appears stable. Case placed on watch.', createdAt: '2026-04-10', createdBy: 'Meena Krishnan' },
  ]

  const beneficiarySpends: BeneficiarySpend[] = [
    { id: 'bs1', customerId: 'c1', category: 'food', amount: 2200, description: 'Monthly rice and provisions – June', date: TODAY, addedBy: 'Prasad Rao' },
    { id: 'bs2', customerId: 'c1', category: 'education', amount: 1800, description: 'School fees Q2 2026', date: '2026-04-01', addedBy: 'Prasad Rao' },
    { id: 'bs3', customerId: 'c1', category: 'medicine', amount: 350, description: 'Monthly medication – vitamins and supplements', date: TODAY, addedBy: 'Dr. Anand Iyer' },
    { id: 'bs4', customerId: 'c2', category: 'education', amount: 1800, description: 'School fees Q2 2026', date: '2026-04-01', addedBy: 'Prasad Rao' },
    { id: 'bs5', customerId: 'c2', category: 'clothing', amount: 600, description: 'New school uniform set', date: '2026-06-01', addedBy: 'Meena Krishnan' },
    { id: 'bs6', customerId: 'c3', category: 'food', amount: 2200, description: 'Monthly rice and provisions – June', date: TODAY, addedBy: 'Prasad Rao' },
    { id: 'bs7', customerId: 'c3', category: 'education', amount: 3000, description: 'Vocational training materials – carpentry kit', date: '2026-05-15', addedBy: 'Prasad Rao' },
    { id: 'bs8', customerId: 'c4', category: 'medicine', amount: 1200, description: 'Paediatrician consultation + prescribed medicines', date: YESTERDAY, addedBy: 'Dr. Anand Iyer' },
    { id: 'bs9', customerId: 'c4', category: 'food', amount: 600, description: 'Special diet – nutrition supplement for age 6', date: TODAY, addedBy: 'Prasad Rao' },
    { id: 'bs10', customerId: 'c5', category: 'food', amount: 2200, description: 'Monthly rice and provisions – June', date: TODAY, addedBy: 'Prasad Rao' },
    { id: 'bs11', customerId: 'c5', category: 'education', amount: 1800, description: 'School fees Q2 2026', date: '2026-04-01', addedBy: 'Prasad Rao' },
  ]

  const donors: Donor[] = [
    { id: 'd1', donorNo: 'DNR-001', name: 'Rajesh Mehta', email: 'rajesh.mehta@gmail.com', phone: '9876543210', organization: '', type: 'individual', status: 'active', address: '12, Anna Nagar West, Chennai - 600040', district: 'Chennai', totalDonated: 150000, donationCount: 5, lastDonationDate: '2026-06-01', birthday: '1975-06-25', anniversary: '2000-05-20', nextMeetup: '2026-06-25', notes: 'Prefers morning calls. Very supportive of education programs. Has pledged ₹75k for FY2026-27.', tags: ['education', 'vip', 'regular'], createdAt: '2022-01-15', contactAttempts: 8 },
    { id: 'd2', donorNo: 'DNR-002', name: 'TechCorp India Ltd', email: 'csr@techcorp.in', phone: '9876543211', organization: 'TechCorp India Ltd', type: 'corporate', status: 'active', address: 'IT Park, Elnet Software City, Taramani, Chennai - 600113', district: 'Chennai', totalDonated: 500000, donationCount: 8, lastDonationDate: TODAY, birthday: '', anniversary: '', nextMeetup: '2026-06-30', notes: 'Annual CSR partner. Contact CSR Head Ms. Anitha Rao. Q3 budget of ₹1,00,000 confirmed.', tags: ['csr', 'corporate', 'vip'], createdAt: '2021-06-01', contactAttempts: 12 },
    { id: 'd3', donorNo: 'DNR-003', name: 'Kavitha Suresh', email: 'kavitha.suresh@gmail.com', phone: '9876543212', organization: '', type: 'individual', status: 'active', address: '45, Gandhi Road, R.S. Puram, Coimbatore - 641002', district: 'Coimbatore', totalDonated: 75000, donationCount: 3, lastDonationDate: '2026-03-10', birthday: '1982-07-12', anniversary: '2008-02-14', nextMeetup: '2026-07-15', notes: 'Interested in medical support programs. Flexible on timing.', tags: ['medical', 'regular'], createdAt: '2022-06-15', contactAttempts: 5 },
    { id: 'd4', donorNo: 'DNR-004', name: 'Rotary Club Bangalore', email: 'secretary@rotaryblr.org', phone: '9876543213', organization: 'Rotary Club Bangalore District 3190', type: 'trust', status: 'active', address: 'Rotary Bhavan, 7, Museum Road, Richmond Town, Bangalore - 560025', district: 'Bangalore', totalDonated: 250000, donationCount: 6, lastDonationDate: '2026-05-15', birthday: '', anniversary: '', nextMeetup: '2026-06-25', notes: 'Annual nutrition grant donors. Present at Rotary monthly meetings. Contact President Dr. Suresh Kumar.', tags: ['nutrition', 'annual-grant', 'trust'], createdAt: '2020-01-01', contactAttempts: 15 },
    { id: 'd5', donorNo: 'DNR-005', name: 'Ramesh Iyer', email: 'ramesh.iyer@email.com', phone: '9876543214', organization: '', type: 'individual', status: 'inactive', address: '78, Poes Garden, Chennai - 600086', district: 'Chennai', totalDonated: 25000, donationCount: 2, lastDonationDate: '2025-12-01', birthday: '1968-11-30', anniversary: '1995-04-10', nextMeetup: '', notes: 'Donated twice in 2025. Not reachable since Dec 2025. Re-engage with impact report.', tags: ['lapsed', 'individual'], createdAt: '2024-11-01', contactAttempts: 6 },
  ]

  const donations: Donation[] = [
    { id: 'dn1', donationNo: 'DSLIP-2026-001', donorId: 'd1', donorName: 'Rajesh Mehta', amount: 50000, date: '2026-06-01', purpose: 'Annual Education Fund – FY 2026-27', mode: 'bank-transfer', referenceNo: 'NEFT20260601RJ', status: 'received', slipSent: true },
    { id: 'dn2', donationNo: 'DSLIP-2026-002', donorId: 'd1', donorName: 'Rajesh Mehta', amount: 30000, date: '2026-01-15', purpose: 'Medical Equipment Fund', mode: 'upi', referenceNo: 'UPI20260115RM', status: 'received', slipSent: true },
    { id: 'dn3', donationNo: 'DSLIP-2026-003', donorId: 'd1', donorName: 'Rajesh Mehta', amount: 25000, date: '2025-09-10', purpose: 'Children Welfare General Fund', mode: 'cheque', referenceNo: 'CHQ002345', status: 'received', slipSent: false },
    { id: 'dn4', donationNo: 'DSLIP-2026-004', donorId: 'd2', donorName: 'TechCorp India Ltd', amount: 200000, date: TODAY, purpose: 'CSR – Education & Digital Literacy Program Q2', mode: 'bank-transfer', referenceNo: 'RTGS2026061801', status: 'received', slipSent: false },
    { id: 'dn5', donationNo: 'DSLIP-2026-005', donorId: 'd2', donorName: 'TechCorp India Ltd', amount: 150000, date: '2026-03-01', purpose: 'CSR – Infrastructure Support Q1', mode: 'bank-transfer', referenceNo: 'RTGS2026030101', status: 'received', slipSent: true },
    { id: 'dn6', donationNo: 'DSLIP-2026-006', donorId: 'd3', donorName: 'Kavitha Suresh', amount: 25000, date: '2026-03-10', purpose: 'Medical Camp Sponsorship – Coimbatore', mode: 'upi', referenceNo: 'UPI20260310KS', status: 'received', slipSent: true },
    { id: 'dn7', donationNo: 'DSLIP-2026-007', donorId: 'd3', donorName: 'Kavitha Suresh', amount: 25000, date: '2025-12-15', purpose: 'Food & Nutrition Grant', mode: 'cash', status: 'received', slipSent: false },
    { id: 'dn8', donationNo: 'DSLIP-2026-008', donorId: 'd4', donorName: 'Rotary Club Bangalore', amount: 100000, date: '2026-05-15', purpose: 'Annual Nutrition & Food Security Grant', mode: 'cheque', referenceNo: 'CHQ789012', status: 'received', slipSent: true },
    { id: 'dn9', donationNo: 'DSLIP-2026-009', donorId: 'd4', donorName: 'Rotary Club Bangalore', amount: 75000, date: '2025-11-20', purpose: 'Free Medical Camp – Rural Outreach', mode: 'bank-transfer', referenceNo: 'NEFT20251120RC', status: 'received', slipSent: true },
    { id: 'dn10', donationNo: 'DSLIP-2026-010', donorId: 'd5', donorName: 'Ramesh Iyer', amount: 25000, date: '2025-12-01', purpose: 'General Welfare Fund', mode: 'cash', status: 'received', slipSent: false },
  ]

  const donorFollowups: DonorFollowup[] = [
    { id: 'df1', donorId: 'd1', type: 'call', outcome: 'connected', note: 'Discussed FY2026-27 education fund renewal. Rajesh confirmed pledge of ₹75,000. Very positive about impact report.', createdAt: TODAY, createdBy: 'Sr. Maria Thomas' },
    { id: 'df2', donorId: 'd1', type: 'meeting', outcome: 'completed', note: 'Met at his office in Anna Nagar. Presented annual impact report with photos. He was moved by Ravi\'s 85% exam result.', createdAt: YESTERDAY, createdBy: 'Sr. Maria Thomas' },
    { id: 'df3', donorId: 'd1', type: 'whatsapp', outcome: 'completed', note: 'Shared Q2 impact PDF and beneficiary photos. Received a positive response with a ₹ emoji.', createdAt: '2026-06-10', createdBy: 'Meena Krishnan' },
    { id: 'df4', donorId: 'd1', type: 'call', outcome: 'no-answer', note: 'Called to confirm the bank transfer details for June donation. No answer. Will try again tomorrow.', createdAt: '2026-06-05', createdBy: 'Prasad Rao' },
    { id: 'df5', donorId: 'd2', type: 'call', outcome: 'connected', note: 'Spoke with Ms. Anitha Rao. Q3 budget of ₹1,00,000 confirmed. Bank transfer to be processed by June 25.', createdAt: TODAY, createdBy: 'Sr. Maria Thomas' },
    { id: 'df6', donorId: 'd2', type: 'email', outcome: 'completed', note: 'Sent Q2 utilization report, 80G certificate, and impact summary to Ms. Anitha and CC\'d their accounts team.', createdAt: '2026-06-10', createdBy: 'Prasad Rao' },
    { id: 'df7', donorId: 'd2', type: 'meeting', outcome: 'completed', note: 'Attended TechCorp CSR review meeting. Presented our impact metrics. They approved renewal for FY2026-27.', createdAt: '2026-06-01', createdBy: 'Sr. Maria Thomas' },
    { id: 'df8', donorId: 'd3', type: 'call', outcome: 'connected', note: 'Kavitha is interested in sponsoring the July medical camp in Coimbatore. Will send her a proposal.', createdAt: YESTERDAY, createdBy: 'Meena Krishnan' },
    { id: 'df9', donorId: 'd3', type: 'call', outcome: 'connected', note: 'Informed about upcoming blood donation camp. She offered to mobilise 15 volunteers from her apartment complex.', createdAt: '2026-05-20', createdBy: 'Sr. Maria Thomas' },
    { id: 'df10', donorId: 'd4', type: 'call', outcome: 'no-answer', note: 'Called Secretary for June grant status. No answer. Will send email.', createdAt: TODAY, createdBy: 'Prasad Rao' },
    { id: 'df11', donorId: 'd4', type: 'meeting', outcome: 'completed', note: 'Attended Rotary Club monthly meeting and presented project updates. Received appreciation from President Dr. Suresh.', createdAt: '2026-05-25', createdBy: 'Sr. Maria Thomas' },
    { id: 'df12', donorId: 'd4', type: 'email', outcome: 'completed', note: 'Sent official acknowledgement letter and grant utilisation certificate for FY2025-26.', createdAt: '2026-05-18', createdBy: 'Prasad Rao' },
    { id: 'df13', donorId: 'd5', type: 'call', outcome: 'not-reachable', note: 'Called for annual impact update. Phone switched off. Third attempt this month.', createdAt: TODAY, createdBy: 'Meena Krishnan' },
    { id: 'df14', donorId: 'd5', type: 'call', outcome: 'no-answer', note: 'Follow-up call. No answer. Will try WhatsApp next.', createdAt: '2026-06-01', createdBy: 'Meena Krishnan' },
    { id: 'df15', donorId: 'd5', type: 'whatsapp', outcome: 'not-reachable', note: 'WhatsApp message sent. Not delivered – possibly number changed.', createdAt: '2026-05-15', createdBy: 'Sr. Maria Thomas' },
  ]

  const donorReminders: DonorReminder[] = [
    { id: 'dr1', donorId: 'd1', type: 'birthday', title: "Rajesh Mehta's Birthday – Call & wish!", date: '2026-06-25', completed: false, note: 'Send a personalised card and call in the morning.' },
    { id: 'dr2', donorId: 'd1', type: 'call', title: 'Follow up – FY2026-27 Pledge Confirmation', date: '2026-06-20', completed: false, note: 'Confirm ₹75,000 pledge and share bank account details.' },
    { id: 'dr3', donorId: 'd2', type: 'meeting', title: 'TechCorp – Q3 CSR Handover Meeting', date: '2026-06-30', completed: false, note: 'Prepare project proposal and utilisation report for last quarter.' },
    { id: 'dr4', donorId: 'd2', type: 'donation-followup', title: 'TechCorp – Q3 Fund Transfer Check', date: '2026-06-25', completed: false, note: 'Confirm ₹1,00,000 transfer has been initiated by their accounts.' },
    { id: 'dr5', donorId: 'd3', type: 'birthday', title: "Kavitha Suresh's Birthday – Wishes!", date: '2026-07-12', completed: false, note: 'Send flowers and a gratitude card.' },
    { id: 'dr6', donorId: 'd3', type: 'call', title: 'Send Medical Camp Proposal to Kavitha', date: '2026-06-22', completed: false, note: 'She expressed interest in sponsoring July camp. Send budget of ₹35,000.' },
    { id: 'dr7', donorId: 'd4', type: 'meeting', title: 'Rotary Club – Monthly Presentation', date: '2026-06-25', completed: false, note: 'Bring printed impact report and photo album. Wear formal attire.' },
    { id: 'dr8', donorId: 'd5', type: 'call', title: 'Re-engage Ramesh Iyer – Lapsed Donor', date: '2026-06-25', completed: false, note: 'Try alternate contact. Last donated Dec 2025. Impact report may help re-engage.' },
  ]

  return { customers, appointments, invoices, products, employees, tasks, ngoMembers, ngoEvents, beneficiaryFollowups, beneficiarySpends, donors, donations, donorFollowups, donorReminders }
}

// ─── Development Company ──────────────────────────────────────────────────────

function devCompanyData(): SeedData {
  const customers: Customer[] = [
    { id: 'c1', name: 'FinEdge Technologies', email: 'cto@finedge.com', phone: '9876001001', status: 'active', totalSpent: 180000, visits: 14, lastVisit: TODAY, tags: ['enterprise', 'fintech', 'retainer'], createdAt: '2025-01-10' },
    { id: 'c2', name: 'MedConnect Health', email: 'pm@medconnect.in', phone: '9876001002', status: 'active', totalSpent: 95000, visits: 9, lastVisit: YESTERDAY, tags: ['healthcare', 'web-app'], createdAt: '2025-04-15' },
    { id: 'c3', name: 'RetailNext India', email: 'tech@retailnext.in', phone: '9876001003', status: 'active', totalSpent: 62000, visits: 6, lastVisit: TODAY, tags: ['ecommerce', 'mobile-app'], createdAt: '2025-07-01' },
    { id: 'c4', name: 'LogiTrack Solutions', email: 'ops@logitrack.com', phone: '9876001004', status: 'inactive', totalSpent: 38000, visits: 4, lastVisit: '2026-02-15', tags: ['logistics', 'paused'], createdAt: '2025-09-10' },
    { id: 'c5', name: 'EduSpark Platform', email: 'founder@eduspark.io', phone: '9876001005', status: 'active', totalSpent: 240000, visits: 20, lastVisit: TODAY, tags: ['edtech', 'saas', 'vip'], createdAt: '2024-10-01' },
    { id: 'c6', name: 'GreenHomes Realty', email: 'digital@greenhomes.in', phone: '9876001006', status: 'active', totalSpent: 54000, visits: 7, lastVisit: YESTERDAY, tags: ['real-estate', 'website'], createdAt: '2025-11-20' },
  ]
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c1', customerName: 'FinEdge Technologies', service: 'Sprint Review – Payment Module', staffId: 'e1', staffName: 'Arjun Dev', date: TODAY, startTime: '10:00', endTime: '11:30', status: 'confirmed', amount: 0 },
    { id: 'a2', customerId: 'c5', customerName: 'EduSpark Platform', service: 'Phase 3 Kickoff Meeting', staffId: 'e2', staffName: 'Priya Designer', date: TODAY, startTime: '14:00', endTime: '15:30', status: 'confirmed', amount: 0 },
    { id: 'a3', customerId: 'c3', customerName: 'RetailNext India', service: 'UAT Session – Mobile App', staffId: 'e4', staffName: 'Kavya QA', date: TOMORROW, startTime: '11:00', endTime: '13:00', status: 'pending', amount: 5000 },
    { id: 'a4', customerId: 'c2', customerName: 'MedConnect Health', service: 'Requirement Gathering – v2.0', staffId: 'e1', staffName: 'Arjun Dev', date: YESTERDAY, startTime: '15:00', endTime: '16:30', status: 'completed', amount: 8000 },
    { id: 'a5', customerId: 'c6', customerName: 'GreenHomes Realty', service: 'Follow-up – SEO & Hosting Setup', staffId: 'e3', staffName: 'Rahul Backend', date: YESTERDAY, startTime: '10:00', endTime: '11:00', status: 'completed', amount: 3000 },
  ]
  const invoices: Invoice[] = [
    invoice('i1', 'INV-2026-001', 'c5', 'EduSpark Platform', [item('ii1', 'LMS Development – Phase 2', 1, 95000), item('ii2', 'AWS Setup & DevOps', 1, 18000)], 'paid', '2026-06-01', '2026-05-20'),
    invoice('i2', 'INV-2026-002', 'c1', 'FinEdge Technologies', [item('ii3', 'Payment Gateway Module', 1, 55000), item('ii4', 'Monthly Retainer – June', 1, 25000)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'INV-2026-003', 'c3', 'RetailNext India', [item('ii5', 'Flutter App – Android + iOS', 1, 42000), item('ii6', 'QA Testing', 1, 8000)], 'paid', YESTERDAY, '2026-06-08'),
    invoice('i4', 'INV-2026-004', 'c4', 'LogiTrack Solutions', [item('ii7', 'API Integration – Incomplete', 1, 20000)], 'overdue', '2026-03-31', '2026-03-01'),
  ]
  const products: Product[] = [
    { id: 'p1', name: 'finedge.com (Domain + Hosting)', sku: 'DOM-CLI-001', category: 'Domains & Hosting', price: 12000, costPrice: 8000, stock: 1, minStock: 1, unit: 'year', status: 'active' },
    { id: 'p2', name: 'eduspark.io – AWS EC2 + RDS', sku: 'SRV-CLI-002', category: 'Server / Cloud', price: 35000, costPrice: 28000, stock: 1, minStock: 1, unit: 'month', status: 'active' },
    { id: 'p3', name: 'Figma Professional (Team)', sku: 'LIC-TL-001', category: 'Licenses & Tools', price: 12000, costPrice: 9000, stock: 5, minStock: 2, unit: 'seat', status: 'active' },
    { id: 'p4', name: 'GitHub Teams Plan', sku: 'LIC-TL-002', category: 'Licenses & Tools', price: 8400, costPrice: 6800, stock: 8, minStock: 3, unit: 'seat', status: 'active' },
    { id: 'p5', name: 'Jira Software (Cloud)', sku: 'LIC-TL-003', category: 'Licenses & Tools', price: 9600, costPrice: 7800, stock: 10, minStock: 4, unit: 'seat', status: 'active' },
    { id: 'p6', name: 'JetBrains All Products Pack', sku: 'LIC-TL-004', category: 'Licenses & Tools', price: 25000, costPrice: 19000, stock: 2, minStock: 4, unit: 'license', status: 'active' },
  ]
  const employees: Employee[] = [
    { id: 'e1', name: 'Arjun Dev', email: 'arjun@devco.in', phone: '9500221100', role: 'Lead Developer / CTO', department: 'Engineering', status: 'active', joinDate: '2022-06-01', salary: 95000 },
    { id: 'e2', name: 'Priya Designer', email: 'priya@devco.in', phone: '9500221101', role: 'UI/UX Designer', department: 'Design', status: 'active', joinDate: '2023-01-15', salary: 65000 },
    { id: 'e3', name: 'Rahul Backend', email: 'rahul@devco.in', phone: '9500221102', role: 'Backend Developer', department: 'Engineering', status: 'active', joinDate: '2023-07-01', salary: 75000 },
    { id: 'e4', name: 'Kavya QA', email: 'kavya@devco.in', phone: '9500221103', role: 'QA Engineer', department: 'Quality', status: 'active', joinDate: '2024-03-10', salary: 55000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Renew JetBrains licenses – 2 seats', description: 'Expiring in 10 days — 2 developers affected', assigneeId: 'e1', assigneeName: 'Arjun Dev', priority: 'high', status: 'pending', dueDate: TOMORROW, createdAt: TODAY, tags: ['licenses', 'procurement'] },
    { id: 't2', title: 'FinEdge – Payment Module code review', assigneeId: 'e3', assigneeName: 'Rahul Backend', priority: 'high', status: 'in-progress', dueDate: TODAY, createdAt: YESTERDAY, tags: ['client', 'code-review'] },
    { id: 't3', title: 'EduSpark Phase 3 proposal & timeline', assigneeId: 'e1', assigneeName: 'Arjun Dev', priority: 'medium', status: 'pending', dueDate: '2026-06-18', createdAt: TODAY, tags: ['proposal', 'client'] },
    { id: 't4', title: 'RetailNext – App Store submission', assigneeId: 'e4', assigneeName: 'Kavya QA', priority: 'medium', status: 'pending', dueDate: '2026-06-15', createdAt: TODAY, tags: ['deployment', 'client'] },
    { id: 't5', title: 'Follow up – LogiTrack overdue invoice', assigneeId: 'e1', assigneeName: 'Arjun Dev', priority: 'high', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-07', tags: ['finance', 'followup'] },
  ]

  const leads: Lead[] = [
    { id: 'l1', name: 'Suresh Iyer',    phone: '9811001001', email: 'suresh@quantum.ai',  source: 'google',    category: 'maybe', notes: 'Interested in custom dashboard + API integration',  createdAt: '2026-06-10' },
    { id: 'l2', name: 'Priti Ahuja',    phone: '9811001002', email: 'priti@bluesky.in',   source: 'facebook',  category: 'yes',   notes: 'Needs mobile app + backend. Meeting scheduled.',     createdAt: '2026-06-05' },
    { id: 'l3', name: 'Rajesh Kumar',   phone: '9811001003', email: 'rajesh@nextgen.edu', source: 'referral',  category: 'yes',   notes: 'School ERP system — budget confirmed.',              createdAt: '2026-05-28' },
    { id: 'l4', name: 'Anand Nair',     phone: '9811001004', email: 'anand@cloudfirst.io',source: 'referral',  category: 'maybe', notes: 'Evaluating options. Follow up next week.',           createdAt: '2026-05-20' },
    { id: 'l5', name: 'Deepa Menon',    phone: '9811001005', email: 'deepa@horizon.in',   source: 'walk-in',   category: 'yes',   notes: 'E-commerce website + inventory module.',             createdAt: '2026-04-10' },
    { id: 'l6', name: 'Dr. Vinay Rao',  phone: '9811001006', email: 'vinay@medicore.in',  source: 'newspaper', category: 'no',    notes: 'Budget mismatch. May revisit in Q4.',                createdAt: '2026-04-01' },
    { id: 'l7', name: 'Kavitha Sharma', phone: '9811001007', email: 'kavitha@urbannest.in',source:'instagram',  category: 'maybe', notes: 'Property listing portal + CRM integration.',         createdAt: '2026-06-08' },
    { id: 'l8', name: 'Rohit Das',      phone: '9811001008', email: 'rohit@swiftlogix.com',source:'whatsapp',  category: 'yes',   notes: 'Fleet tracking + driver app. High priority.',        createdAt: '2026-06-11' },
  ]

  const projects: Project[] = [
    { id: 'proj1', name: 'EduSpark LMS Phase 3', clientName: 'EduSpark Platform', status: 'active', type: 'SaaS Platform', startDate: '2026-04-01', dueDate: '2026-08-31', budget: 120000, billed: 55000, progress: 45, techStack: ['React', 'Node.js', 'PostgreSQL', 'AWS', 'TypeScript'], teamMembers: ['Arjun Dev', 'Priya Designer', 'Rahul Backend'], description: 'Video streaming, live classes, and assessment modules' },
    { id: 'proj2', name: 'FinEdge Payment Gateway', clientName: 'FinEdge Technologies', status: 'active', type: 'API Development', startDate: '2026-03-15', dueDate: '2026-07-15', budget: 80000, billed: 55000, progress: 72, techStack: ['Node.js', 'PostgreSQL', 'Redis', 'Docker'], teamMembers: ['Rahul Backend', 'Kavya QA'], description: 'UPI + card payment integration with webhook management' },
    { id: 'proj3', name: 'RetailNext Mobile App', clientName: 'RetailNext India', status: 'active', type: 'Mobile App', startDate: '2026-02-01', dueDate: '2026-06-30', budget: 55000, billed: 50000, progress: 88, techStack: ['Flutter', 'Firebase', 'Node.js'], teamMembers: ['Kavya QA', 'Rahul Backend'], description: 'Android + iOS shopping app with cart and payment' },
    { id: 'proj4', name: 'MedConnect v2.0', clientName: 'MedConnect Health', status: 'planning', type: 'Web Application', startDate: '2026-07-01', dueDate: '2026-12-31', budget: 95000, billed: 0, progress: 10, techStack: ['React', 'Django', 'PostgreSQL', 'Python'], teamMembers: ['Arjun Dev', 'Priya Designer'], description: 'Patient portal, teleconsult, and EMR integration' },
    { id: 'proj5', name: 'GreenHomes Website', clientName: 'GreenHomes Realty', status: 'completed', type: 'Website', startDate: '2025-12-01', dueDate: '2026-02-28', budget: 35000, billed: 35000, progress: 100, techStack: ['React', 'Tailwind', 'Strapi'], teamMembers: ['Priya Designer'], description: 'Property listing website with search and lead capture' },
    { id: 'proj6', name: 'LogiTrack API Integration', clientName: 'LogiTrack Solutions', status: 'on-hold', type: 'API Development', startDate: '2026-01-10', dueDate: '2026-06-30', budget: 28000, billed: 10000, progress: 35, techStack: ['Node.js', 'MongoDB', 'Docker'], teamMembers: ['Rahul Backend'], description: 'GPS fleet tracking and driver management API' },
  ]

  const proposals: Proposal[] = [
    { id: 'prop1', proposalNo: 'PROP-2026-001', clientName: 'EduSpark Platform', projectType: 'SaaS Platform', amount: 120000, status: 'accepted', validUntil: '2026-04-30', createdAt: '2026-03-25', description: 'Phase 3 — video streaming, live sessions, and assessments' },
    { id: 'prop2', proposalNo: 'PROP-2026-002', clientName: 'FinEdge Technologies', projectType: 'API Development', amount: 85000, status: 'sent', validUntil: '2026-06-30', createdAt: '2026-06-02', description: 'Analytics dashboard with real-time reporting' },
    { id: 'prop3', proposalNo: 'PROP-2026-003', clientName: 'CloudFirst SaaS', projectType: 'SaaS Platform', amount: 620000, status: 'viewed', validUntil: '2026-07-08', createdAt: '2026-06-08', description: 'B2B SaaS MVP — subscription billing + multi-tenant backend' },
    { id: 'prop4', proposalNo: 'PROP-2026-004', clientName: 'UrbanNest Realty', projectType: 'Web Application', amount: 380000, status: 'draft', validUntil: '2026-07-20', createdAt: '2026-06-11', description: 'Property portal + CRM + agent mobile app' },
    { id: 'prop5', proposalNo: 'PROP-2026-005', clientName: 'NextGen Schools', projectType: 'Custom Software', amount: 180000, status: 'sent', validUntil: '2026-07-05', createdAt: '2026-06-06', description: 'School ERP — fees, attendance, timetable, and parent portal' },
    { id: 'prop6', proposalNo: 'PROP-2026-006', clientName: 'LogiTrack Solutions', projectType: 'API Development', amount: 95000, status: 'rejected', validUntil: '2026-05-31', createdAt: '2026-05-01', description: 'Full logistics platform rebuild — rejected due to budget' },
  ]

  const supportTickets: SupportTicket[] = [
    { id: 'st1', ticketNo: 'TKT-0001', clientName: 'FinEdge Technologies', subject: 'Payment gateway timeout on large transactions', description: 'Transactions above ₹50,000 timing out after 30 seconds. Intermittent — happening ~20% of the time during peak hours.', priority: 'critical', status: 'open', assignedTo: 'Rahul Backend', projectName: 'FinEdge Payment Gateway', createdAt: TODAY, updatedAt: TODAY },
    { id: 'st2', ticketNo: 'TKT-0002', clientName: 'EduSpark Platform', subject: 'Video streaming buffering on mobile', description: 'Students on Android 4G connections experiencing buffering. Desktop is fine. Possibly adaptive bitrate issue.', priority: 'high', status: 'in-progress', assignedTo: 'Rahul Backend', projectName: 'EduSpark LMS Phase 3', createdAt: YESTERDAY, updatedAt: TODAY },
    { id: 'st3', ticketNo: 'TKT-0003', clientName: 'RetailNext India', subject: 'Cart checkout fails on iOS 17.4', description: 'Checkout button unresponsive on iPhone 14/15 with iOS 17.4. Android working fine.', priority: 'high', status: 'waiting', assignedTo: 'Kavya QA', projectName: 'RetailNext Mobile App', createdAt: YESTERDAY, updatedAt: TODAY },
    { id: 'st4', ticketNo: 'TKT-0004', clientName: 'GreenHomes Realty', subject: 'SSL certificate expiry warning', description: 'Browser showing "Not Secure" warning for greenhomes.in. SSL expired 2 days ago.', priority: 'critical', status: 'resolved', assignedTo: 'Arjun Dev', projectName: 'GreenHomes Website', createdAt: '2026-06-10', updatedAt: TODAY },
    { id: 'st5', ticketNo: 'TKT-0005', clientName: 'MedConnect Health', subject: 'Email notifications not sending', description: 'Appointment confirmation emails not being delivered. SMTP config may need update.', priority: 'medium', status: 'open', assignedTo: 'Rahul Backend', projectName: 'MedConnect v2.0', createdAt: TODAY, updatedAt: TODAY },
    { id: 'st6', ticketNo: 'TKT-0006', clientName: 'FinEdge Technologies', subject: 'PDF export error in monthly report', description: 'Report PDF export crashing with 500 error. Excel export works fine.', priority: 'low', status: 'closed', assignedTo: 'Kavya QA', projectName: 'FinEdge Payment Gateway', createdAt: '2026-06-05', updatedAt: '2026-06-09' },
    { id: 'st7', ticketNo: 'TKT-0007', clientName: 'RetailNext India', subject: 'Push notification setup for order updates', description: 'Order status push notifications not arriving. FCM token registration seems to be failing.', priority: 'medium', status: 'in-progress', assignedTo: 'Rahul Backend', projectName: 'RetailNext Mobile App', createdAt: YESTERDAY, updatedAt: TODAY },
    { id: 'st8', ticketNo: 'TKT-0008', clientName: 'EduSpark Platform', subject: 'Student login OTP delay — 5+ minutes', description: 'OTP for student login taking 5-8 minutes via SMS. Email OTP works instantly.', priority: 'high', status: 'open', assignedTo: 'Arjun Dev', projectName: 'EduSpark LMS Phase 3', createdAt: TODAY, updatedAt: TODAY },
  ]

  const amcRecords: AMCRecord[] = [
    { id: 'amc1', clientName: 'EduSpark Platform', serviceName: 'Annual Maintenance Contract – LMS', type: 'amc', amount: 45000, startDate: '2026-10-01', endDate: '2026-09-30', status: 'active', autoRenew: true, notes: 'Includes bug fixes, minor features, uptime monitoring' },
    { id: 'amc2', clientName: 'FinEdge Technologies', serviceName: 'Priority Support Contract', type: 'support-contract', amount: 60000, startDate: '2026-01-01', endDate: '2026-06-30', status: 'expiring-soon', autoRenew: false, notes: 'Renewal meeting scheduled for June 20' },
    { id: 'amc3', clientName: 'RetailNext India', serviceName: 'App Hosting – AWS EC2 + S3', type: 'hosting', amount: 18000, startDate: '2026-01-15', endDate: '2026-07-15', status: 'active', autoRenew: true, notes: 'Auto-renews via client AWS account' },
    { id: 'amc4', clientName: 'GreenHomes Realty', serviceName: 'greenhomes.in – Domain + SSL', type: 'domain', amount: 5000, startDate: '2025-06-20', endDate: '2026-06-20', status: 'expiring-soon', autoRenew: false, notes: 'SSL just expired — renew immediately' },
    { id: 'amc5', clientName: 'MedConnect Health', serviceName: 'Server AMC – DigitalOcean Droplet', type: 'hosting', amount: 30000, startDate: '2026-09-01', endDate: '2026-08-31', status: 'active', autoRenew: true, notes: '2 droplets — backend + staging' },
    { id: 'amc6', clientName: 'LogiTrack Solutions', serviceName: 'Hosting – Heroku Plan', type: 'hosting', amount: 12000, startDate: '2025-06-01', endDate: '2026-05-31', status: 'expired', autoRenew: false, notes: 'Project on-hold — client to confirm renewal' },
    { id: 'amc7', clientName: 'EduSpark Platform', serviceName: 'AWS Cloud – Annual Reserved', type: 'license', amount: 84000, startDate: '2026-01-01', endDate: '2027-01-01', status: 'active', autoRenew: true, notes: 'Reserved instances — EC2 + RDS + CloudFront' },
    { id: 'amc8', clientName: 'FinEdge Technologies', serviceName: 'JetBrains Team License', type: 'license', amount: 25000, startDate: '2026-01-01', endDate: '2026-07-01', status: 'expiring-soon', autoRenew: false, notes: '5 developer seats — renew before July 1' },
  ]

  return { customers, appointments, invoices, products, employees, tasks, leads, projects, proposals, supportTickets, amcRecords }
}

// ─── Expense Tracker (Family) ─────────────────────────────────────────────────

function expenseTrackerData(): SeedData {
  // Customers = Family Members / Expense heads
  const customers: Customer[] = [
    { id: 'c1', name: 'Arjun (Self)', email: 'arjun@family.in', phone: '9800001001', status: 'active', totalSpent: 48500, visits: 0, lastVisit: TODAY, tags: ['earner', 'primary'], createdAt: '2026-01-01' },
    { id: 'c2', name: 'Meena (Spouse)', email: 'meena@family.in', phone: '9800001002', status: 'active', totalSpent: 22000, visits: 0, lastVisit: TODAY, tags: ['earner', 'secondary'], createdAt: '2026-01-01' },
    { id: 'c3', name: 'Aarav (Son – Age 8)', email: '', phone: '', status: 'active', totalSpent: 12000, visits: 0, lastVisit: YESTERDAY, tags: ['dependent', 'school'], createdAt: '2026-01-01' },
    { id: 'c4', name: 'Anya (Daughter – Age 5)', email: '', phone: '', status: 'active', totalSpent: 8000, visits: 0, lastVisit: YESTERDAY, tags: ['dependent', 'school'], createdAt: '2026-01-01' },
    { id: 'c5', name: 'Father (Retirement)', email: '', phone: '9800001005', status: 'active', totalSpent: 5500, visits: 0, lastVisit: TODAY, tags: ['dependent', 'medical'], createdAt: '2026-01-01' },
    { id: 'c6', name: 'Household Budget', email: '', phone: '', status: 'active', totalSpent: 38000, visits: 0, lastVisit: TODAY, tags: ['household', 'groceries', 'utilities'], createdAt: '2026-01-01' },
  ]
  // Appointments = Scheduled payments (EMI / SIP / bill due dates)
  const appointments: Appointment[] = [
    { id: 'a1', customerId: 'c1', customerName: 'Arjun', service: 'Home Loan EMI – HDFC Bank', staffId: 'e1', staffName: 'HDFC Bank', date: TODAY, startTime: '00:00', endTime: '00:00', status: 'confirmed', amount: 28500, notes: '20yr loan @ 8.5% – ₹58L remaining' },
    { id: 'a2', customerId: 'c1', customerName: 'Arjun', service: 'Car Loan EMI – Axis Bank', staffId: 'e2', staffName: 'Axis Bank', date: TOMORROW, startTime: '00:00', endTime: '00:00', status: 'pending', amount: 12400, notes: 'Honda City – 3yr loan, 18 months left' },
    { id: 'a3', customerId: 'c2', customerName: 'Meena', service: 'Personal Loan EMI – SBI', staffId: 'e2', staffName: 'SBI', date: TOMORROW, startTime: '00:00', endTime: '00:00', status: 'pending', amount: 5800, notes: 'Home renovation loan' },
    { id: 'a4', customerId: 'c1', customerName: 'Arjun', service: 'SIP – Mirae Asset Large Cap', staffId: 'e3', staffName: 'Zerodha Coin', date: YESTERDAY, startTime: '00:00', endTime: '00:00', status: 'completed', amount: 10000 },
    { id: 'a5', customerId: 'c6', customerName: 'Household', service: 'Electricity + Internet Bills', staffId: 'e4', staffName: 'BESCOM / Airtel', date: YESTERDAY, startTime: '00:00', endTime: '00:00', status: 'completed', amount: 4200 },
  ]
  // Invoices = Monthly expense records
  const invoices: Invoice[] = [
    invoice('i1', 'EXP-2026-JUN-01', 'c1', 'Arjun – EMIs', [item('ii1', 'Home Loan EMI', 1, 28500), item('ii2', 'Car Loan EMI', 1, 12400)], 'paid', '2026-06-05', '2026-06-01'),
    invoice('i2', 'EXP-2026-JUN-02', 'c6', 'Household – Groceries & Utilities', [item('ii3', 'Groceries (Big Basket + Local)', 1, 14000), item('ii4', 'Electricity Bill', 1, 2800), item('ii5', 'Internet & OTT', 1, 1200)], 'unpaid', TOMORROW, TODAY),
    invoice('i3', 'EXP-2026-JUN-03', 'c3', 'Aarav – School & Activities', [item('ii6', 'School Fee – June', 1, 5500), item('ii7', 'Cricket Coaching', 1, 2000)], 'paid', YESTERDAY, '2026-06-08'),
    invoice('i4', 'EXP-2026-MAY-01', 'c5', 'Father – Medical', [item('ii8', 'Doctor Consultation', 2, 800), item('ii9', 'Monthly Medicines', 1, 3500)], 'overdue', '2026-05-31', '2026-05-25'),
  ]
  // Products = Investments & Assets
  const products: Product[] = [
    { id: 'p1', name: 'Mirae Asset Large Cap SIP', sku: 'INV-MF-001', category: 'Mutual Funds', price: 10000, costPrice: 10000, stock: 1, minStock: 1, unit: 'month', status: 'active' },
    { id: 'p2', name: 'Axis Bluechip Fund SIP', sku: 'INV-MF-002', category: 'Mutual Funds', price: 5000, costPrice: 5000, stock: 1, minStock: 1, unit: 'month', status: 'active' },
    { id: 'p3', name: 'PPF Account (SBI)', sku: 'INV-PPF-001', category: 'PPF', price: 12500, costPrice: 12500, stock: 1, minStock: 1, unit: 'year', status: 'active' },
    { id: 'p4', name: 'LIC Term Plan – 1Cr', sku: 'INS-LIC-001', category: 'Insurance', price: 18000, costPrice: 18000, stock: 1, minStock: 1, unit: 'year', status: 'active' },
    { id: 'p5', name: 'Gold – Sovereign Bond 8g', sku: 'INV-GLD-001', category: 'Gold', price: 56000, costPrice: 48000, stock: 1, minStock: 1, unit: 'bond', status: 'active' },
    { id: 'p6', name: 'FD – HDFC Bank (₹2L, 1yr)', sku: 'INV-FD-001', category: 'Fixed Deposit', price: 200000, costPrice: 200000, stock: 1, minStock: 1, unit: 'deposit', status: 'inactive' },
  ]
  // Employees = Income earners / financial contacts
  const employees: Employee[] = [
    { id: 'e1', name: 'Arjun Sharma', email: 'arjun@family.in', phone: '9800001001', role: 'Primary Earner', department: 'Income', status: 'active', joinDate: '2020-01-01', salary: 85000 },
    { id: 'e2', name: 'Meena Sharma', email: 'meena@family.in', phone: '9800001002', role: 'Secondary Earner', department: 'Income', status: 'active', joinDate: '2022-04-01', salary: 45000 },
    { id: 'e3', name: 'Zerodha (Investment)', email: 'support@zerodha.com', phone: '8044054054', role: 'Investment Platform', department: 'Investments', status: 'active', joinDate: '2021-06-01', salary: 0 },
    { id: 'e4', name: 'CA Ramesh Iyer', email: 'ca.ramesh@gmail.com', phone: '9822334455', role: 'Family CA / Tax Consultant', department: 'Finance', status: 'active', joinDate: '2023-01-01', salary: 12000 },
  ]
  const tasks: Task[] = [
    { id: 't1', title: 'Pay father medical bill – SBI credit card', description: 'Overdue by 12 days', assigneeId: 'e1', assigneeName: 'Arjun Sharma', priority: 'high', status: 'pending', dueDate: TODAY, createdAt: TODAY, tags: ['medical', 'overdue'] },
    { id: 't2', title: 'Review June budget vs actuals', assigneeId: 'e2', assigneeName: 'Meena Sharma', priority: 'high', status: 'in-progress', dueDate: '2026-06-30', createdAt: TODAY, tags: ['budget', 'finance'] },
    { id: 't3', title: 'Renew car insurance – July 5', assigneeId: 'e1', assigneeName: 'Arjun Sharma', priority: 'medium', status: 'pending', dueDate: '2026-07-01', createdAt: YESTERDAY, tags: ['insurance', 'reminder'] },
    { id: 't4', title: 'Start Anya school fee SIP/RD', description: 'Plan for Anya\'s Class 1 admission fees next year', assigneeId: 'e2', assigneeName: 'Meena Sharma', priority: 'medium', status: 'pending', dueDate: '2026-06-20', createdAt: TODAY, tags: ['investment', 'education'] },
    { id: 't5', title: 'File ITR – AY 2026-27', assigneeId: 'e4', assigneeName: 'CA Ramesh Iyer', priority: 'high', status: 'completed', dueDate: YESTERDAY, createdAt: '2026-06-01', tags: ['tax', 'compliance'] },
  ]
  return { customers, appointments, invoices, products, employees, tasks }
}

// ─── Public export ────────────────────────────────────────────────────────────

export function generateSeedData(_industry: string): SeedData {
  return {
    customers: [], appointments: [], invoices: [], products: [],
    employees: [], tasks: [],
  }
}
