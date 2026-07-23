import { useState, useMemo, useRef } from 'react'
import {
  Plus, Search, X, Users, Camera, Pencil, Trash2,
  Mail, Phone, IndianRupee, CalendarDays, Briefcase,
} from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { StatusBadge } from '@/components/ui/Badge'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { formatCurrency, formatDate } from '@/lib/utils'
import { getIndustryLabels } from '@/lib/industryLabels'
import type { Employee } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'

type PanelMode = 'add' | 'edit' | null

function blank(): Omit<Employee, 'id'> {
  return { name: '', email: '', phone: '', role: '', department: '', status: 'active', salary: 0, joinDate: '2026-06-28', avatar: '' }
}

const STATUS_DOT: Record<Employee['status'], string> = {
  active: 'bg-emerald-400',
  inactive: 'bg-slate-300',
}

export function EmployeesPage() {
  const employees = useDataStore(s => s.employees)
  const addEmployee = useDataStore(s => s.addEmployee)
  const updateEmployee = useDataStore(s => s.updateEmployee)
  const deleteEmployee = useDataStore(s => s.deleteEmployee)
  const tenant = useAuthStore(s => s.tenant)
  const user = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'employees')
  const labels = getIndustryLabels(tenant?.industry)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<Employee['status'] | 'all'>('all')
  const [selected, setSelected] = useState<Employee | null>(null)
  const [panelMode, setPanelMode] = useState<PanelMode>(null)
  const [form, setForm] = useState(blank())
  const [avatarUploadId, setAvatarUploadId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const statusCounts = useMemo(() => {
    const c = { all: employees.length, active: 0, inactive: 0 }
    employees.forEach(e => { c[e.status]++ })
    return c
  }, [employees])

  const sortedEmployees = useMemo(() => {
    return employees
      .filter(e => {
        const ms = statusFilter === 'all' || e.status === statusFilter
        const mq = e.name.toLowerCase().includes(search.toLowerCase()) ||
          e.role.toLowerCase().includes(search.toLowerCase()) ||
          e.department.toLowerCase().includes(search.toLowerCase())
        return ms && mq
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [employees, search, statusFilter])

  const deptBreakdown = useMemo(() => {
    const map = new Map<string, number>()
    employees.filter(e => e.status === 'active').forEach(e => {
      if (e.department) map.set(e.department, (map.get(e.department) ?? 0) + 1)
    })
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1])
  }, [employees])

  const totalPayroll = useMemo(
    () => employees.filter(e => e.status === 'active').reduce((s, e) => s + e.salary, 0),
    [employees]
  )

  function handleAvatarFile(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0]
    if (!file || !avatarUploadId) return
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result as string
      updateEmployee(avatarUploadId, { avatar: dataUrl })
      setSelected(s => s?.id === avatarUploadId ? { ...s, avatar: dataUrl } : s)
      setAvatarUploadId(null)
    }
    reader.readAsDataURL(file)
    ev.target.value = ''
  }

  function openPanel(mode: PanelMode, emp?: Employee) {
    setForm(mode === 'edit' && emp
      ? { name: emp.name, email: emp.email, phone: emp.phone, role: emp.role, department: emp.department, status: emp.status, salary: emp.salary, joinDate: emp.joinDate, avatar: emp.avatar ?? '' }
      : blank())
    setPanelMode(mode)
  }

  function closePanel() { setPanelMode(null) }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (panelMode === 'edit' && selected) {
      updateEmployee(selected.id, form)
      setSelected(s => s ? { ...s, ...form } : null)
    } else {
      addEmployee(form)
    }
    closePanel()
  }

  function del(id: string) {
    if (window.confirm(`Remove this ${labels.employee.toLowerCase()}? This cannot be undone.`)) {
      deleteEmployee(id)
      if (selected?.id === id) setSelected(null)
    }
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  return (
    <div className="flex -mx-5 -my-4 overflow-hidden" style={{ height: 'calc(100vh - 3.5rem)' }}>
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarFile} />

      {/* ── Left 20%: Staff list ── */}
      <div className="w-64 shrink-0 flex flex-col border-r border-slate-200 bg-white overflow-hidden">

        {/* Search */}
        <div className="px-3 pt-3 pb-2 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder={`Search ${labels.employees.toLowerCase()}…`}
              className="w-full h-8 pl-8 pr-3 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>

        {/* Status chips */}
        <div className="px-3 pb-2 flex gap-1 flex-shrink-0">
          {([
            { key: 'all',      label: 'All',      dot: 'bg-slate-500'   },
            { key: 'active',   label: 'Active',   dot: 'bg-emerald-400' },
            { key: 'inactive', label: 'Inactive', dot: 'bg-slate-300'   },
          ] as const).map(f => (
            <button key={f.key} onClick={() => setStatusFilter(f.key)}
              className={`h-5 px-2 rounded-full text-[9px] font-bold transition-colors flex items-center gap-1 ${
                statusFilter === f.key ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${f.dot}`} />
              {f.label} {statusCounts[f.key]}
            </button>
          ))}
        </div>

        {/* Staff list */}
        <div className="flex-1 overflow-y-auto">
          {sortedEmployees.length === 0 && (
            <div className="px-3 py-8 text-center">
              <Users className="w-6 h-6 mx-auto mb-1 text-slate-300" />
              <p className="text-xs text-slate-400">No {labels.employees.toLowerCase()} found</p>
            </div>
          )}
          {sortedEmployees.map(e => (
            <div key={e.id}
              onClick={() => { setSelected(e); setPanelMode(null) }}
              className={`group/row flex items-center gap-2.5 px-3 py-2 border-b border-slate-50 cursor-pointer transition-colors ${
                selected?.id === e.id ? 'bg-indigo-50' : 'hover:bg-slate-50'
              }`}>
              {/* Avatar with camera overlay */}
              <div className="relative group/avatar shrink-0"
                onClick={ev => { ev.stopPropagation(); setAvatarUploadId(e.id); fileInputRef.current?.click() }}>
                <Avatar name={e.name} src={e.avatar} size="md" />
                <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${STATUS_DOT[e.status]}`} />
                <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer">
                  <Camera className="w-3.5 h-3.5 text-white" />
                </div>
              </div>

              {/* Name + role */}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-800 truncate leading-snug">{e.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{e.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Center: Profile detail ── */}
      <div className="flex-1 bg-[#f0f2f5] flex flex-col overflow-hidden">
        {!selected ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Users className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-medium text-slate-500">Select a {labels.employee.toLowerCase()}</p>
              <p className="text-xs text-slate-400 mt-1">Click from the list to view profile</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">

            {/* Profile header */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-4">
                  {/* Avatar with upload */}
                  <div className="relative group/avatar shrink-0"
                    onClick={() => { setAvatarUploadId(selected.id); fileInputRef.current?.click() }}>
                    <Avatar name={selected.name} src={selected.avatar} size="lg" />
                    <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer">
                      <Camera className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xl font-bold text-slate-900">{selected.name}</h2>
                    <p className="text-sm text-slate-500 mt-0.5">{selected.role}</p>
                    {selected.department && (
                      <p className="text-xs text-slate-400 mt-0.5">{selected.department}</p>
                    )}
                    <div className="mt-2">
                      <StatusBadge status={selected.status} />
                    </div>
                  </div>
                </div>
                {(access.edit || access.delete) && (
                  <div className="flex items-center gap-1 shrink-0">
                    {access.edit && (
                      <button onClick={() => openPanel('edit', selected)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                    {access.delete && (
                      <button onClick={() => del(selected.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Contact & employment details */}
            <div className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-semibold text-slate-700">Details</h3>
              <div className="space-y-2.5 text-sm">
                {selected.email && (
                  <div className="flex items-center gap-2.5 text-slate-600">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{selected.email}</span>
                  </div>
                )}
                {selected.phone && (
                  <div className="flex items-center gap-2.5 text-slate-600">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{selected.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2.5 text-slate-600">
                  <CalendarDays className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Joined {formatDate(selected.joinDate)}</span>
                </div>
                {selected.department && (
                  <div className="flex items-center gap-2.5 text-slate-600">
                    <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{selected.department}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Salary */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-700 mb-3">Compensation</h3>
              <div className="flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-emerald-500" />
                <span className="text-2xl font-bold text-slate-900 tabular-nums">{formatCurrency(selected.salary)}</span>
                <span className="text-sm text-slate-400">/ month</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Annual: {formatCurrency(selected.salary * 12)}</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Right 20%: Always-visible panel ── */}
      <div className="w-72 shrink-0 flex flex-col border-l border-slate-200 bg-white overflow-hidden">

        {/* Panel header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 flex-shrink-0">
          {panelMode ? (
            <>
              <h3 className="text-sm font-semibold text-slate-800">
                {panelMode === 'add' ? `Add ${labels.employee}` : `Edit ${labels.employee}`}
              </h3>
              <button onClick={closePanel}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <h3 className="text-sm font-semibold text-slate-800">Overview</h3>
              {access.add && (
                <button onClick={() => openPanel('add')}
                  className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>

        {/* Overview */}
        {!panelMode && (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Active',   value: statusCounts.active,   color: 'text-emerald-600' },
                { label: 'Inactive', value: statusCounts.inactive, color: 'text-slate-500'   },
                { label: 'Total',    value: statusCounts.all,      color: 'text-slate-700'   },
                { label: 'Depts',    value: deptBreakdown.length,  color: 'text-indigo-600'  },
              ].map(s => (
                <div key={s.label} className="bg-slate-50 rounded-xl p-3 text-center">
                  <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Total payroll */}
            <div className="bg-emerald-50 rounded-xl px-4 py-3 text-center">
              <p className="text-lg font-bold text-emerald-700">{formatCurrency(totalPayroll)}</p>
              <p className="text-xs text-emerald-500 mt-0.5">Monthly Payroll (Active)</p>
            </div>

            {/* Dept breakdown */}
            {deptBreakdown.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">By Department</p>
                <div className="space-y-2">
                  {deptBreakdown.map(([dept, count]) => (
                    <div key={dept} className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-xl">
                      <span className="text-xs font-medium text-slate-700 truncate">{dept}</span>
                      <span className="text-xs font-bold text-indigo-600 ml-2">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Add / Edit form */}
        {panelMode && (
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <form onSubmit={submit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Full Name *</label>
                <input required value={form.name} onChange={e => upd('name', e.target.value)} className={inp} placeholder="Jane Smith" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Role *</label>
                <input required value={form.role} onChange={e => upd('role', e.target.value)} className={inp} placeholder="e.g. Field Coordinator" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Department</label>
                <input value={form.department} onChange={e => upd('department', e.target.value)} className={inp} placeholder="e.g. Outreach" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Email</label>
                <input type="email" value={form.email} onChange={e => upd('email', e.target.value)} className={inp} placeholder="jane@org.com" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Phone</label>
                <input value={form.phone} onChange={e => upd('phone', e.target.value)} className={inp} placeholder="+91 98765 43210" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">Status</label>
                  <select value={form.status} onChange={e => upd('status', e.target.value as Employee['status'])} className={inp}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">Join Date</label>
                  <input type="date" value={form.joinDate} onChange={e => upd('joinDate', e.target.value)} className={inp} />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Monthly Salary (₹)</label>
                <input type="number" min={0} value={form.salary} onChange={e => upd('salary', Number(e.target.value))} className={inp} />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit"
                  className="flex-1 h-9 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors">
                  {panelMode === 'edit' ? 'Save Changes' : `Add ${labels.employee}`}
                </button>
                <button type="button" onClick={closePanel}
                  className="h-9 px-3 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
