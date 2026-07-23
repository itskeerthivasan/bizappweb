import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, Package, AlertTriangle } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { formatCurrency } from '@/lib/utils'
import { getIndustryLabels } from '@/lib/industryLabels'
import type { Product } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'

function blank(): Omit<Product, 'id'> {
  return { name: '', category: '', sku: '', price: 0, costPrice: 0, stock: 0, minStock: 5, unit: 'pcs', status: 'active' }
}

export function InventoryPage() {
  const products = useDataStore(s => s.products)
  const addProduct = useDataStore(s => s.addProduct)
  const updateProduct = useDataStore(s => s.updateProduct)
  const deleteProduct = useDataStore(s => s.deleteProduct)
  const tenant = useAuthStore(s => s.tenant)
  const user = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'inventory')
  const labels = getIndustryLabels(tenant?.industry)

  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<{ open: boolean; editing: Product | null }>({ open: false, editing: null })
  const [form, setForm] = useState(blank())

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  )

  const lowStockCount = products.filter(p => p.stock <= p.minStock).length

  function openAdd() { setForm(blank()); setModal({ open: true, editing: null }) }
  function openEdit(p: Product) {
    setForm({ name: p.name, category: p.category, sku: p.sku, price: p.price, costPrice: p.costPrice, stock: p.stock, minStock: p.minStock, unit: p.unit, status: p.status })
    setModal({ open: true, editing: p })
  }
  function close() { setModal({ open: false, editing: null }) }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (modal.editing) updateProduct(modal.editing.id, form)
    else addProduct(form)
    close()
  }

  function del(id: string) {
    if (window.confirm('Delete this product? This cannot be undone.')) deleteProduct(id)
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  function stockColor(p: Product) {
    if (p.stock === 0) return 'text-red-700 bg-red-100'
    if (p.stock <= p.minStock) return 'text-amber-700 bg-amber-100'
    return 'text-emerald-700 bg-emerald-100'
  }

  const margin = (p: Product) => p.costPrice > 0 ? Math.round(((p.price - p.costPrice) / p.price) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{labels.inventory}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {products.length} items
            {lowStockCount > 0 && <span className="text-amber-600 font-medium"> · {lowStockCount} low stock</span>}
          </p>
        </div>
        {access.add && (
          <Button onClick={openAdd} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add {labels.inventoryItem}
          </Button>
        )}
      </div>

      {lowStockCount > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-500" />
          <span>{lowStockCount} item{lowStockCount > 1 ? 's are' : ' is'} running low on stock. Consider restocking soon.</span>
        </div>
      )}

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none z-10" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…"
          className="w-full h-9 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-100">
                {[labels.inventoryItem, 'SKU', 'Category', 'Price', 'Cost', 'Margin', 'Stock', ''].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-5 py-12 text-center">
                  <Package className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm text-slate-400">No {labels.inventory.toLowerCase()} items found</p>
                </td></tr>
              )}
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3">
                    <p className="font-medium text-slate-800">{p.name}</p>
                    <p className="text-xs text-slate-400 capitalize">{p.status}</p>
                  </td>
                  <td className="px-5 py-3 text-slate-500 font-mono text-xs">{p.sku}</td>
                  <td className="px-5 py-3">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">{p.category}</span>
                  </td>
                  <td className="px-5 py-3 font-semibold text-slate-900 tabular-nums">{formatCurrency(p.price)}</td>
                  <td className="px-5 py-3 text-slate-600 tabular-nums">{formatCurrency(p.costPrice)}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs font-medium text-emerald-700">{margin(p)}%</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold tabular-nums ${stockColor(p)}`}>
                      {p.stock} {p.unit}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {(access.edit || access.delete) && (
                      <div className="flex items-center gap-1">
                        {access.edit && <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"><Pencil className="w-4 h-4" /></button>}
                        {access.delete && <button onClick={() => del(p.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modal.open} onClose={close} title={modal.editing ? `Edit ${labels.inventoryItem}` : `Add ${labels.inventoryItem}`}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">{labels.inventoryItem} Name *</label>
              <input required value={form.name} onChange={e => upd('name', e.target.value)} className={inp} placeholder="e.g. Lavender Essential Oil" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">SKU</label>
              <input value={form.sku} onChange={e => upd('sku', e.target.value)} className={inp} placeholder="SKU-001" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Category</label>
              <input value={form.category} onChange={e => upd('category', e.target.value)} className={inp} placeholder="e.g. Oils & Serums" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Selling Price (₹)</label>
              <input type="number" min={0} value={form.price} onChange={e => upd('price', Number(e.target.value))} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Cost Price (₹)</label>
              <input type="number" min={0} value={form.costPrice} onChange={e => upd('costPrice', Number(e.target.value))} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Current Stock</label>
              <input type="number" min={0} value={form.stock} onChange={e => upd('stock', Number(e.target.value))} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Min Stock Alert</label>
              <input type="number" min={0} value={form.minStock} onChange={e => upd('minStock', Number(e.target.value))} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Unit</label>
              <input value={form.unit} onChange={e => upd('unit', e.target.value)} className={inp} placeholder="pcs / ml / kg" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select value={form.status} onChange={e => upd('status', e.target.value as Product['status'])} className={inp}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{modal.editing ? 'Save Changes' : `Add ${labels.inventoryItem}`}</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
