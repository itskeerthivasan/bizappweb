import { useState } from 'react'
import { Pencil, Trash2, UserPlus, Users } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Avatar } from '@/components/ui/Avatar'
import { useAuthStore, useTeamStore } from '@/store/authStore'
import { getAccess, ROLE_LABELS, ROLE_COLORS } from '@/lib/permissions'
import { getIndustryLabels } from '@/lib/industryLabels'
import { formatDate, cn } from '@/lib/utils'
import type { TeamMember, UserRole } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'

type MemberRole = Exclude<UserRole, 'super-admin'>

const ASSIGNABLE_ROLES: MemberRole[] = ['manager', 'receptionist', 'accountant', 'staff']

const ROLE_DESCRIPTIONS: Record<MemberRole, string> = {
  owner: 'Full access to all modules including team, settings and billing.',
  manager: 'Manages customers, appointments, inventory and tasks. Read-only billing.',
  receptionist: 'Handles customer bookings and tasks. No access to financials.',
  accountant: 'Full access to billing and analytics. Read-only on customers.',
  staff: 'Can view assigned appointments and manage personal tasks only.',
}

function blank(): Omit<TeamMember, 'id'> {
  return { name: '', email: '', role: 'staff', jobTitle: '', status: 'active', joinDate: '2026-06-12' }
}

export function TeamPage() {
  const user = useAuthStore(s => s.user)
  const tenant = useAuthStore(s => s.tenant)
  const { members, addMember, updateMember, deleteMember } = useTeamStore()
  const access = getAccess(user?.role, 'team')
  const labels = getIndustryLabels(tenant?.industry)

  const [modal, setModal] = useState<{ open: boolean; editing: TeamMember | null }>({ open: false, editing: null })
  const [form, setForm] = useState(blank())

  function openAdd() { setForm(blank()); setModal({ open: true, editing: null }) }
  function openEdit(m: TeamMember) {
    setForm({ name: m.name, email: m.email, role: m.role, jobTitle: m.jobTitle ?? '', status: m.status, joinDate: m.joinDate })
    setModal({ open: true, editing: m })
  }
  function close() { setModal({ open: false, editing: null }) }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (modal.editing) updateMember(modal.editing.id, form)
    else addMember(form)
    close()
  }

  function del(id: string) {
    if (window.confirm('Remove this team member? This cannot be undone.')) deleteMember(id)
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) {
    setForm(f => ({ ...f, [k]: v }))
  }

  const active = members.filter(m => m.status === 'active').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {active} active · {members.length} total
            {tenant?.industry && <span className="text-indigo-500 font-medium"> · {tenant.industry}</span>}
          </p>
        </div>
        {access.add && (
          <Button onClick={openAdd} className="flex items-center gap-2">
            <UserPlus className="w-4 h-4" /> Add {labels.employee}
          </Button>
        )}
      </div>

      {/* Role summary row */}
      <div className="flex gap-2 flex-wrap">
        {ASSIGNABLE_ROLES.map(role => {
          const count = members.filter(m => m.role === role).length
          if (count === 0) return null
          return (
            <div key={role} className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold', ROLE_COLORS[role])}>
              <span>{ROLE_LABELS[role]}</span>
              <span className="bg-white/60 rounded-full px-1.5 leading-tight">{count}</span>
            </div>
          )
        })}
      </div>

      {/* Member cards grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {members.length === 0 && (
          <div className="col-span-full py-14 text-center">
            <Users className="w-9 h-9 mx-auto mb-2 text-slate-300" />
            <p className="text-slate-400 text-sm">No team members yet</p>
            {access.add && (
              <button onClick={openAdd} className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                + Add first member
              </button>
            )}
          </div>
        )}
        {members.map(m => (
          <Card key={m.id} className="flex flex-col gap-4 p-5 relative">
            {/* Actions (owner only) */}
            {(access.edit || access.delete) && (
              <div className="absolute top-3 right-3 flex items-center gap-1">
                {access.edit && (
                  <button onClick={() => openEdit(m)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
                {access.delete && (
                  <button onClick={() => del(m.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Avatar + name */}
            <div className="flex items-center gap-3 pr-10">
              <Avatar name={m.name} size="md" />
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 truncate leading-tight">{m.name}</p>
                {m.jobTitle
                  ? <p className="text-xs text-indigo-600 font-medium truncate mt-0.5">{m.jobTitle}</p>
                  : <p className="text-xs text-slate-500 truncate mt-0.5">{ROLE_LABELS[m.role]}</p>
                }
              </div>
            </div>

            {/* Details */}
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-slate-400 flex-shrink-0">📧</span>
                <span className="truncate">{m.email}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">📅</span>
                <span>Joined {formatDate(m.joinDate)}</span>
              </div>
            </div>

            {/* Footer: access level + status */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-50">
              <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', ROLE_COLORS[m.role])}>
                {ROLE_LABELS[m.role]}
              </span>
              <span className={cn(
                'text-[10px] font-medium px-2 py-0.5 rounded-full',
                m.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
              )}>
                {m.status}
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* Add / Edit Modal (owner only) */}
      <Modal open={modal.open} onClose={close} title={modal.editing ? 'Edit Member' : `Add ${labels.employee}`}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Full Name *</label>
              <input required value={form.name} onChange={e => upd('name', e.target.value)} className={inp} placeholder="e.g. Priya Sharma" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Email *</label>
              <input required type="email" value={form.email} onChange={e => upd('email', e.target.value)} className={inp} placeholder="member@company.com" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Job Title</label>
              <input value={form.jobTitle ?? ''} onChange={e => upd('jobTitle', e.target.value)} className={inp}
                placeholder={`e.g. ${labels.employee}, Senior Developer, Head Coach…`} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Access Level</label>
              <select value={form.role} onChange={e => upd('role', e.target.value as MemberRole)} className={inp}>
                {ASSIGNABLE_ROLES.map(r => (
                  <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select value={form.status} onChange={e => upd('status', e.target.value as TeamMember['status'])} className={inp}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Join Date</label>
              <input type="date" value={form.joinDate} onChange={e => upd('joinDate', e.target.value)} className={inp} />
            </div>
          </div>

          {/* Access description */}
          <div className="bg-slate-50 rounded-lg px-3 py-2.5 text-xs text-slate-600">
            <span className="font-semibold text-slate-700">{ROLE_LABELS[form.role]}: </span>
            {ROLE_DESCRIPTIONS[form.role]}
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{modal.editing ? 'Save Changes' : 'Add Member'}</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
