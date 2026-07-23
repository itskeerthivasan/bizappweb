import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, FolderKanban } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { TagsInput } from '@/components/ui/TagsInput'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Project } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'
const ta  = 'w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white resize-none'

const STATUS_OPTS: Project['status'][] = ['planning', 'active', 'on-hold', 'completed', 'cancelled']
const STATUS_LABELS: Record<Project['status'], string> = {
  planning: 'Planning', active: 'Active', 'on-hold': 'On Hold', completed: 'Completed', cancelled: 'Cancelled',
}
const STATUS_COLORS: Record<Project['status'], string> = {
  planning: 'bg-slate-100 text-slate-600',
  active: 'bg-blue-100 text-blue-700',
  'on-hold': 'bg-amber-100 text-amber-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
}
const STATUS_PROGRESS_COLOR: Record<Project['status'], string> = {
  planning: 'bg-slate-400',
  active: 'bg-indigo-500',
  'on-hold': 'bg-amber-400',
  completed: 'bg-emerald-500',
  cancelled: 'bg-red-400',
}

const TECH_SUGGESTIONS = ['React', 'Vue', 'Angular', 'Next.js', 'Node.js', 'Laravel', 'Django', 'FastAPI', 'Flutter', 'React Native', 'Swift', 'Kotlin', 'AWS', 'GCP', 'Azure', 'PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'TypeScript', 'Python', 'PHP', 'Java', 'Go', 'Figma']

const PROJECT_TYPES = ['Web Application', 'Mobile App', 'SaaS Platform', 'E-Commerce', 'API Development', 'Website', 'CRM', 'ERP', 'Custom Software', 'Other']

function blank(): Omit<Project, 'id'> {
  return { name: '', clientName: '', status: 'planning', type: 'Web Application', startDate: '2026-06-12', dueDate: '2026-09-30', budget: 0, billed: 0, progress: 0, techStack: [], teamMembers: [], description: '' }
}

export function ProjectsPage() {
  const projects = useDataStore(s => s.projects)
  const addProject = useDataStore(s => s.addProject)
  const updateProject = useDataStore(s => s.updateProject)
  const deleteProject = useDataStore(s => s.deleteProject)
  const user = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'projects')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<Project['status'] | 'all'>('all')
  const [modal, setModal] = useState<{ open: boolean; editing: Project | null }>({ open: false, editing: null })
  const [form, setForm] = useState(blank())

  const filtered = projects.filter(p => {
    const ms = p.name.toLowerCase().includes(search.toLowerCase()) || p.clientName.toLowerCase().includes(search.toLowerCase())
    const mst = statusFilter === 'all' || p.status === statusFilter
    return ms && mst
  })

  const activeCount = projects.filter(p => p.status === 'active').length
  const totalBudget = projects.reduce((s, p) => s + p.budget, 0)
  const totalBilled = projects.reduce((s, p) => s + p.billed, 0)

  function openAdd() { setForm(blank()); setModal({ open: true, editing: null }) }
  function openEdit(p: Project) {
    setForm({ name: p.name, clientName: p.clientName, status: p.status, type: p.type, startDate: p.startDate, dueDate: p.dueDate, budget: p.budget, billed: p.billed, progress: p.progress, techStack: p.techStack, teamMembers: p.teamMembers, description: p.description })
    setModal({ open: true, editing: p })
  }
  function close() { setModal({ open: false, editing: null }) }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (modal.editing) updateProject(modal.editing.id, form)
    else addProject(form)
    close()
  }

  function del(id: string) {
    if (window.confirm('Delete this project?')) deleteProject(id)
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500 mt-0.5">{projects.length} projects · {activeCount} active · {formatCurrency(totalBilled)} billed of {formatCurrency(totalBudget)}</p>
        </div>
        {access.add && (
          <Button onClick={openAdd} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Project
          </Button>
        )}
      </div>

      {/* Status filter chips */}
      <div className="flex gap-2 flex-wrap">
        {(['all', ...STATUS_OPTS] as const).map(s => (
          <button key={s} onClick={() => setStatusFilter(s as typeof statusFilter)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${statusFilter === s ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
            {s === 'all' ? `All (${projects.length})` : `${STATUS_LABELS[s]} (${projects.filter(p => p.status === s).length})`}
          </button>
        ))}
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects…"
          className="w-full h-9 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-100">
                {['Project', 'Client', 'Type', 'Status', 'Progress', 'Budget', 'Due Date', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-12 text-center">
                  <FolderKanban className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm text-slate-400">No projects found</p>
                </td></tr>
              )}
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{p.name}</p>
                    {p.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {p.techStack.slice(0, 3).map(t => (
                          <span key={t} className="text-xs bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded">{t}</span>
                        ))}
                        {p.techStack.length > 3 && <span className="text-xs text-slate-400">+{p.techStack.length - 3}</span>}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{p.clientName}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{p.type}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[p.status]}`}>
                      {STATUS_LABELS[p.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 w-32">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${STATUS_PROGRESS_COLOR[p.status]}`} style={{ width: `${p.progress}%` }} />
                      </div>
                      <span className="text-xs text-slate-500 tabular-nums w-8 flex-shrink-0">{p.progress}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 tabular-nums">{formatCurrency(p.budget)}</p>
                    <p className="text-xs text-slate-400">Billed: {formatCurrency(p.billed)}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{formatDate(p.dueDate)}</td>
                  <td className="px-4 py-3">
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

      <Modal open={modal.open} onClose={close} title={modal.editing ? 'Edit Project' : 'New Project'}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Project Name *</label>
              <input required value={form.name} onChange={e => upd('name', e.target.value)} className={inp} placeholder="EduSpark LMS Phase 3" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Client *</label>
              <input required value={form.clientName} onChange={e => upd('clientName', e.target.value)} className={inp} placeholder="EduSpark Platform" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Project Type</label>
              <select value={form.type} onChange={e => upd('type', e.target.value)} className={inp}>
                {PROJECT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select value={form.status} onChange={e => upd('status', e.target.value as Project['status'])} className={inp}>
                {STATUS_OPTS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Progress ({form.progress}%)</label>
              <input type="range" min={0} max={100} value={form.progress} onChange={e => upd('progress', Number(e.target.value))}
                className="w-full h-2 accent-indigo-600" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Start Date</label>
              <input type="date" value={form.startDate} onChange={e => upd('startDate', e.target.value)} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Due Date</label>
              <input type="date" value={form.dueDate} onChange={e => upd('dueDate', e.target.value)} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Budget (₹)</label>
              <input type="number" min={0} value={form.budget} onChange={e => upd('budget', Number(e.target.value))} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Billed (₹)</label>
              <input type="number" min={0} value={form.billed} onChange={e => upd('billed', Number(e.target.value))} className={inp} />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Tech Stack</label>
              <TagsInput value={form.techStack} onChange={tags => upd('techStack', tags)} suggestions={TECH_SUGGESTIONS} placeholder="React, Node.js, AWS…" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Description</label>
              <textarea value={form.description} onChange={e => upd('description', e.target.value)} className={ta} rows={2} placeholder="Project scope and goals…" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{modal.editing ? 'Save Changes' : 'Create Project'}</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
