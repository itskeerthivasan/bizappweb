import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, Receipt, X } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { formatCurrency, formatDate, randomId } from '@/lib/utils'
import { getIndustryLabels } from '@/lib/industryLabels'
import type { Invoice, InvoiceItem } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'

interface FormState {
  customerId: string
  customerName: string
  dueDate: string
  status: Invoice['status']
  items: InvoiceItem[]
}

function blankForm(): FormState {
  return {
    customerId: '',
    customerName: '',
    dueDate: '2026-06-30',
    status: 'draft',
    items: [{ id: randomId(), description: '', qty: 1, rate: 0, amount: 0 }],
  }
}

function calcItem(item: InvoiceItem): InvoiceItem {
  return { ...item, amount: item.qty * item.rate }
}

export function BillingPage() {
  const invoices = useDataStore(s => s.invoices)
  const customers = useDataStore(s => s.customers)
  const addInvoice = useDataStore(s => s.addInvoice)
  const updateInvoice = useDataStore(s => s.updateInvoice)
  const deleteInvoice = useDataStore(s => s.deleteInvoice)
  const tenant = useAuthStore(s => s.tenant)
  const user = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'billing')
  const labels = getIndustryLabels(tenant?.industry)

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [modal, setModal] = useState<{ open: boolean; editing: Invoice | null }>({ open: false, editing: null })
  const [form, setForm] = useState(blankForm())

  const subtotal = form.items.reduce((s, i) => s + i.amount, 0)
  const tax = Math.round(subtotal * 0.18)
  const total = subtotal + tax

  const filtered = invoices.filter(inv => {
    const ms = inv.customerName.toLowerCase().includes(search.toLowerCase()) || inv.invoiceNo.toLowerCase().includes(search.toLowerCase())
    const mst = filterStatus === 'all' || inv.status === filterStatus
    return ms && mst
  })

  function openAdd() { setForm(blankForm()); setModal({ open: true, editing: null }) }
  function openEdit(inv: Invoice) {
    setForm({ customerId: inv.customerId, customerName: inv.customerName, dueDate: inv.dueDate, status: inv.status, items: inv.items.map(i => ({ ...i })) })
    setModal({ open: true, editing: inv })
  }
  function close() { setModal({ open: false, editing: null }) }

  function handleCustomerChange(e: React.ChangeEvent<HTMLInputElement>) {
    const name = e.target.value
    const found = customers.find(c => c.name === name)
    setForm(f => ({ ...f, customerName: name, customerId: found?.id ?? '' }))
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (modal.editing) {
      updateInvoice(modal.editing.id, { customerId: form.customerId, customerName: form.customerName, dueDate: form.dueDate, status: form.status, items: form.items })
    } else {
      addInvoice({ customerId: form.customerId, customerName: form.customerName, dueDate: form.dueDate, status: form.status, items: form.items })
    }
    close()
  }

  function del(id: string) {
    if (window.confirm('Delete this invoice? This cannot be undone.')) deleteInvoice(id)
  }

  function addLine() {
    setForm(f => ({ ...f, items: [...f.items, { id: randomId(), description: '', qty: 1, rate: 0, amount: 0 }] }))
  }

  function removeLine(id: string) {
    setForm(f => ({ ...f, items: f.items.filter(i => i.id !== id) }))
  }

  function updateLine(id: string, k: 'description' | 'qty' | 'rate', v: string | number) {
    setForm(f => ({
      ...f,
      items: f.items.map(item => {
        if (item.id !== id) return item
        const updated = { ...item, [k]: v }
        return calcItem(updated)
      }),
    }))
  }

  const statuses = ['all', 'draft', 'unpaid', 'paid', 'overdue']

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{labels.billing}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{invoices.length} invoices</p>
        </div>
        {access.add && (
          <Button onClick={openAdd} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Invoice
          </Button>
        )}
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none z-10" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search invoices…"
            className="w-60 h-9 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
          {statuses.map(s => <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-100">
                {['Invoice #', labels.customer, 'Subtotal', 'Tax', 'Total', 'Due Date', 'Status', ''].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-5 py-12 text-center">
                  <Receipt className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm text-slate-400">No invoices found</p>
                </td></tr>
              )}
              {filtered.map(inv => (
                <tr key={inv.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 font-semibold text-indigo-600">{inv.invoiceNo}</td>
                  <td className="px-5 py-3 text-slate-700">{inv.customerName}</td>
                  <td className="px-5 py-3 text-slate-600 tabular-nums">{formatCurrency(inv.subtotal)}</td>
                  <td className="px-5 py-3 text-slate-600 tabular-nums">{formatCurrency(inv.tax)}</td>
                  <td className="px-5 py-3 font-semibold text-slate-900 tabular-nums">{formatCurrency(inv.total)}</td>
                  <td className="px-5 py-3 text-slate-600">{formatDate(inv.dueDate)}</td>
                  <td className="px-5 py-3"><StatusBadge status={inv.status} /></td>
                  <td className="px-5 py-3">
                    {(access.edit || access.delete) && (
                      <div className="flex items-center gap-1">
                        {access.edit && <button onClick={() => openEdit(inv)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"><Pencil className="w-4 h-4" /></button>}
                        {access.delete && <button onClick={() => del(inv.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modal.open} onClose={close} title={modal.editing ? 'Edit Invoice' : 'New Invoice'} size="lg">
        <form onSubmit={submit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">{labels.customer} *</label>
              <input list="cust-inv-list" required value={form.customerName} onChange={handleCustomerChange} className={inp} placeholder={`Select ${labels.customer.toLowerCase()}`} />
              <datalist id="cust-inv-list">
                {customers.map(c => <option key={c.id} value={c.name} />)}
              </datalist>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Due Date</label>
              <input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Invoice['status'] }))} className={inp}>
                <option value="draft">Draft</option>
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
          </div>

          {/* Line items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-slate-700">Line Items</p>
              <button type="button" onClick={addLine} className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
                <Plus className="w-3 h-3" /> Add Line
              </button>
            </div>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="grid grid-cols-12 gap-0 bg-slate-50 px-3 py-2 border-b border-slate-200 text-xs font-medium text-slate-500">
                <div className="col-span-5">Description</div>
                <div className="col-span-2 text-center">Qty</div>
                <div className="col-span-3 text-right">Rate (₹)</div>
                <div className="col-span-1 text-right">Amount</div>
                <div className="col-span-1" />
              </div>
              {form.items.map(item => (
                <div key={item.id} className="grid grid-cols-12 gap-2 px-3 py-2 items-center border-b border-slate-100 last:border-0">
                  <input value={item.description} onChange={e => updateLine(item.id, 'description', e.target.value)}
                    className="col-span-5 h-8 px-2 rounded border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                    placeholder="Item description" />
                  <input type="number" min={1} value={item.qty} onChange={e => updateLine(item.id, 'qty', Number(e.target.value))}
                    className="col-span-2 h-8 px-2 rounded border border-slate-200 text-sm text-center focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white" />
                  <input type="number" min={0} value={item.rate} onChange={e => updateLine(item.id, 'rate', Number(e.target.value))}
                    className="col-span-3 h-8 px-2 rounded border border-slate-200 text-sm text-right focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white" />
                  <div className="col-span-1 text-xs text-right text-slate-700 font-medium tabular-nums">
                    {formatCurrency(item.amount)}
                  </div>
                  <button type="button" onClick={() => removeLine(item.id)}
                    className="col-span-1 p-1 text-slate-400 hover:text-red-500 transition-colors flex justify-center">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="bg-slate-50 rounded-xl p-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span><span className="tabular-nums">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST (18%)</span><span className="tabular-nums">{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 text-base pt-1 border-t border-slate-200">
              <span>Total</span><span className="tabular-nums">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{modal.editing ? 'Save Changes' : 'Create Invoice'}</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
