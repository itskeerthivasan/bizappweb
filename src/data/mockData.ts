import type { Customer, Appointment, Invoice, Product, Employee, Task } from '@/types'

export const mockCustomers: Customer[] = [
  { id: 'c1', name: 'Priya Sharma', email: 'priya@email.com', phone: '9876543210', status: 'active', totalSpent: 18500, visits: 12, lastVisit: '2026-06-08', tags: ['VIP', 'Regular'], createdAt: '2025-01-15' },
  { id: 'c2', name: 'Rahul Mehta', email: 'rahul@email.com', phone: '9876543211', status: 'active', totalSpent: 9200, visits: 6, lastVisit: '2026-06-01', tags: ['Regular'], createdAt: '2025-03-20' },
  { id: 'c3', name: 'Anjali Singh', email: 'anjali@email.com', phone: '9876543212', status: 'active', totalSpent: 32000, visits: 24, lastVisit: '2026-06-10', tags: ['VIP', 'Member'], createdAt: '2024-11-10' },
  { id: 'c4', name: 'Vikram Nair', email: 'vikram@email.com', phone: '9876543213', status: 'inactive', totalSpent: 4500, visits: 3, lastVisit: '2026-02-14', tags: [], createdAt: '2025-08-01' },
  { id: 'c5', name: 'Deepa Krishnan', email: 'deepa@email.com', phone: '9876543214', status: 'active', totalSpent: 21000, visits: 18, lastVisit: '2026-06-11', tags: ['VIP'], createdAt: '2025-02-28' },
  { id: 'c6', name: 'Suresh Kumar', email: 'suresh@email.com', phone: '9876543215', status: 'active', totalSpent: 7800, visits: 8, lastVisit: '2026-05-28', tags: ['Member'], createdAt: '2025-04-05' },
  { id: 'c7', name: 'Meera Iyer', email: 'meera@email.com', phone: '9876543216', status: 'active', totalSpent: 15600, visits: 14, lastVisit: '2026-06-09', tags: ['Regular'], createdAt: '2025-01-22' },
  { id: 'c8', name: 'Karan Gupta', email: 'karan@email.com', phone: '9876543217', status: 'inactive', totalSpent: 2300, visits: 2, lastVisit: '2026-03-01', tags: [], createdAt: '2025-09-15' },
]

export const mockAppointments: Appointment[] = [
  { id: 'a1', customerId: 'c1', customerName: 'Priya Sharma', service: 'Deep Tissue Massage', staffId: 'e1', staffName: 'Kavitha R', date: '2026-06-12', startTime: '10:00', endTime: '11:00', status: 'confirmed', amount: 1800, notes: 'Prefers light pressure' },
  { id: 'a2', customerId: 'c3', customerName: 'Anjali Singh', service: 'Facial & Cleanup', staffId: 'e2', staffName: 'Sneha M', date: '2026-06-12', startTime: '11:30', endTime: '12:30', status: 'confirmed', amount: 1200 },
  { id: 'a3', customerId: 'c5', customerName: 'Deepa Krishnan', service: 'Aromatherapy', staffId: 'e1', staffName: 'Kavitha R', date: '2026-06-12', startTime: '14:00', endTime: '15:00', status: 'pending', amount: 2200 },
  { id: 'a4', customerId: 'c2', customerName: 'Rahul Mehta', service: 'Head & Shoulder Massage', staffId: 'e3', staffName: 'Ramesh P', date: '2026-06-13', startTime: '09:00', endTime: '09:45', status: 'confirmed', amount: 800 },
  { id: 'a5', customerId: 'c7', customerName: 'Meera Iyer', service: 'Manicure & Pedicure', staffId: 'e2', staffName: 'Sneha M', date: '2026-06-13', startTime: '10:30', endTime: '12:00', status: 'pending', amount: 1500 },
  { id: 'a6', customerId: 'c1', customerName: 'Priya Sharma', service: 'Hot Stone Therapy', staffId: 'e1', staffName: 'Kavitha R', date: '2026-06-10', startTime: '15:00', endTime: '16:00', status: 'completed', amount: 2500 },
  { id: 'a7', customerId: 'c6', customerName: 'Suresh Kumar', service: 'Body Scrub', staffId: 'e3', staffName: 'Ramesh P', date: '2026-06-11', startTime: '11:00', endTime: '12:00', status: 'completed', amount: 1600 },
  { id: 'a8', customerId: 'c4', customerName: 'Vikram Nair', service: 'Swedish Massage', staffId: 'e1', staffName: 'Kavitha R', date: '2026-06-09', startTime: '16:00', endTime: '17:00', status: 'cancelled', amount: 1800 },
]

export const mockInvoices: Invoice[] = [
  { id: 'i1', invoiceNo: 'INV-2026-001', customerId: 'c1', customerName: 'Priya Sharma', items: [{ id: 'li1', description: 'Deep Tissue Massage', qty: 1, rate: 1800, amount: 1800 }], subtotal: 1800, tax: 324, total: 2124, status: 'paid', dueDate: '2026-06-15', createdAt: '2026-06-08' },
  { id: 'i2', invoiceNo: 'INV-2026-002', customerId: 'c3', customerName: 'Anjali Singh', items: [{ id: 'li2', description: 'Facial & Cleanup', qty: 1, rate: 1200, amount: 1200 }, { id: 'li3', description: 'Aromatherapy Add-on', qty: 1, rate: 500, amount: 500 }], subtotal: 1700, tax: 306, total: 2006, status: 'paid', dueDate: '2026-06-12', createdAt: '2026-06-05' },
  { id: 'i3', invoiceNo: 'INV-2026-003', customerId: 'c5', customerName: 'Deepa Krishnan', items: [{ id: 'li4', description: 'Aromatherapy Session', qty: 1, rate: 2200, amount: 2200 }], subtotal: 2200, tax: 396, total: 2596, status: 'unpaid', dueDate: '2026-06-20', createdAt: '2026-06-10' },
  { id: 'i4', invoiceNo: 'INV-2026-004', customerId: 'c2', customerName: 'Rahul Mehta', items: [{ id: 'li5', description: 'Monthly Membership', qty: 1, rate: 3500, amount: 3500 }], subtotal: 3500, tax: 630, total: 4130, status: 'overdue', dueDate: '2026-06-01', createdAt: '2026-05-25' },
  { id: 'i5', invoiceNo: 'INV-2026-005', customerId: 'c7', customerName: 'Meera Iyer', items: [{ id: 'li6', description: 'Manicure & Pedicure', qty: 1, rate: 1500, amount: 1500 }], subtotal: 1500, tax: 270, total: 1770, status: 'draft', dueDate: '2026-06-25', createdAt: '2026-06-12' },
  { id: 'i6', invoiceNo: 'INV-2026-006', customerId: 'c6', customerName: 'Suresh Kumar', items: [{ id: 'li7', description: 'Body Scrub', qty: 1, rate: 1600, amount: 1600 }], subtotal: 1600, tax: 288, total: 1888, status: 'paid', dueDate: '2026-06-18', createdAt: '2026-06-11' },
]

export const mockProducts: Product[] = [
  { id: 'p1', name: 'Lavender Essential Oil', sku: 'EO-001', category: 'Oils', price: 850, costPrice: 400, stock: 45, minStock: 10, unit: 'bottle', status: 'active' },
  { id: 'p2', name: 'Hot Stone Set (12pc)', sku: 'HS-001', category: 'Equipment', price: 3200, costPrice: 1800, stock: 8, minStock: 5, unit: 'set', status: 'active' },
  { id: 'p3', name: 'Massage Table Sheets', sku: 'LN-001', category: 'Linen', price: 450, costPrice: 200, stock: 3, minStock: 10, unit: 'pack', status: 'active' },
  { id: 'p4', name: 'Face Mask Clay', sku: 'SK-001', category: 'Skincare', price: 680, costPrice: 320, stock: 22, minStock: 8, unit: 'jar', status: 'active' },
  { id: 'p5', name: 'Aromatherapy Diffuser', sku: 'AD-001', category: 'Equipment', price: 2100, costPrice: 1100, stock: 12, minStock: 4, unit: 'unit', status: 'active' },
  { id: 'p6', name: 'Coconut Massage Oil 1L', sku: 'EO-002', category: 'Oils', price: 560, costPrice: 280, stock: 0, minStock: 6, unit: 'bottle', status: 'inactive' },
  { id: 'p7', name: 'Exfoliating Body Scrub', sku: 'SK-002', category: 'Skincare', price: 920, costPrice: 450, stock: 18, minStock: 5, unit: 'jar', status: 'active' },
]

export const mockEmployees: Employee[] = [
  { id: 'e1', name: 'Kavitha Rajan', email: 'kavitha@glowspa.com', phone: '9876001001', role: 'Senior Therapist', department: 'Wellness', status: 'active', joinDate: '2023-04-01', salary: 28000 },
  { id: 'e2', name: 'Sneha Mohan', email: 'sneha@glowspa.com', phone: '9876001002', role: 'Beauty Specialist', department: 'Beauty', status: 'active', joinDate: '2024-01-15', salary: 22000 },
  { id: 'e3', name: 'Ramesh Pillai', email: 'ramesh@glowspa.com', phone: '9876001003', role: 'Therapist', department: 'Wellness', status: 'active', joinDate: '2024-06-01', salary: 20000 },
  { id: 'e4', name: 'Divya Nair', email: 'divya@glowspa.com', phone: '9876001004', role: 'Receptionist', department: 'Front Desk', status: 'active', joinDate: '2023-09-10', salary: 18000 },
  { id: 'e5', name: 'Arun Kumar', email: 'arun@glowspa.com', phone: '9876001005', role: 'Therapist', department: 'Wellness', status: 'inactive', joinDate: '2023-02-01', salary: 21000 },
]

export const mockTasks: Task[] = [
  { id: 't1', title: 'Restock lavender oil — stock below minimum', description: 'Order 20 bottles from supplier', assigneeId: 'e4', assigneeName: 'Divya Nair', priority: 'high', status: 'pending', dueDate: '2026-06-13', createdAt: '2026-06-12', tags: ['inventory', 'urgent'] },
  { id: 't2', title: 'Send monthly membership renewal reminders', assigneeId: 'e4', assigneeName: 'Divya Nair', priority: 'medium', status: 'in-progress', dueDate: '2026-06-14', createdAt: '2026-06-10', tags: ['crm'] },
  { id: 't3', title: 'Deep clean treatment rooms 2 & 3', assigneeId: 'e3', assigneeName: 'Ramesh Pillai', priority: 'low', status: 'completed', dueDate: '2026-06-11', createdAt: '2026-06-09', tags: ['maintenance'] },
  { id: 't4', title: 'Update service menu pricing for Q3', assigneeId: 'e1', assigneeName: 'Kavitha Rajan', priority: 'medium', status: 'pending', dueDate: '2026-06-20', createdAt: '2026-06-11', tags: ['pricing'] },
  { id: 't5', title: 'Train new staff on booking system', assigneeId: 'e2', assigneeName: 'Sneha Mohan', priority: 'high', status: 'in-progress', dueDate: '2026-06-15', createdAt: '2026-06-08', tags: ['training'] },
  { id: 't6', title: 'Prepare monthly revenue report for June', assigneeId: 'e4', assigneeName: 'Divya Nair', priority: 'medium', status: 'pending', dueDate: '2026-07-01', createdAt: '2026-06-12', tags: ['reporting'] },
]

export const revenueData = [
  { month: 'Jan', revenue: 82000, expenses: 45000 },
  { month: 'Feb', revenue: 94000, expenses: 48000 },
  { month: 'Mar', revenue: 78000, expenses: 42000 },
  { month: 'Apr', revenue: 105000, expenses: 51000 },
  { month: 'May', revenue: 118000, expenses: 55000 },
  { month: 'Jun', revenue: 97000, expenses: 49000 },
]

export const appointmentTrendData = [
  { day: 'Mon', appointments: 12 },
  { day: 'Tue', appointments: 18 },
  { day: 'Wed', appointments: 15 },
  { day: 'Thu', appointments: 22 },
  { day: 'Fri', appointments: 28 },
  { day: 'Sat', appointments: 35 },
  { day: 'Sun', appointments: 20 },
]

export const serviceBreakdownData = [
  { name: 'Massage Therapy', value: 38, color: '#6366f1' },
  { name: 'Facial & Skincare', value: 24, color: '#8b5cf6' },
  { name: 'Body Treatments', value: 18, color: '#a78bfa' },
  { name: 'Manicure/Pedicure', value: 12, color: '#c4b5fd' },
  { name: 'Others', value: 8, color: '#ddd6fe' },
]
