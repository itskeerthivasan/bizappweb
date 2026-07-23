import { useState, useMemo } from 'react'
import { Plus, Pencil, Trash2, Search, CheckSquare } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { TagsInput } from '@/components/ui/TagsInput'
import { useDataStore } from '@/store/dataStore'
import { useAuthStore } from '@/store/authStore'
import { getAccess } from '@/lib/permissions'
import { formatDate, cn } from '@/lib/utils'
import type { Task } from '@/types'

const inp = 'w-full h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white'

function blank(): Omit<Task, 'id' | 'createdAt'> {
  return { title: '', description: '', assigneeId: '', assigneeName: '', priority: 'medium', status: 'pending', dueDate: '2026-06-20', tags: [] }
}

const priorityColor: Record<string, string> = {
  low: 'bg-blue-100 text-blue-700',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-red-100 text-red-700',
}

type ColStatus = Task['status']

const columns: { key: ColStatus; label: string; color: string }[] = [
  { key: 'pending', label: 'Pending', color: 'bg-slate-100 text-slate-700' },
  { key: 'in-progress', label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
  { key: 'completed', label: 'Completed', color: 'bg-emerald-100 text-emerald-700' },
  { key: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-700' },
]

export function TasksPage() {
  const tasks = useDataStore(s => s.tasks)
  const employees = useDataStore(s => s.employees)
  const addTask = useDataStore(s => s.addTask)
  const updateTask = useDataStore(s => s.updateTask)
  const deleteTask = useDataStore(s => s.deleteTask)
  const user = useAuthStore(s => s.user)
  const access = getAccess(user?.role, 'tasks')

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [view, setView] = useState<'list' | 'kanban'>('kanban')
  const [modal, setModal] = useState<{ open: boolean; editing: Task | null }>({ open: false, editing: null })
  const [form, setForm] = useState(blank())

  const tagSuggestions = useMemo(() => {
    const all = new Set<string>()
    tasks.forEach(t => t.tags.forEach(tag => all.add(tag)))
    ;['inventory', 'maintenance', 'finance', 'admin', 'training', 'hygiene', 'marketing', 'compliance', 'security', 'scheduling', 'urgent'].forEach(t => all.add(t))
    return Array.from(all).sort()
  }, [tasks])

  const filtered = tasks.filter(t => {
    const ms = t.title.toLowerCase().includes(search.toLowerCase()) || t.assigneeName.toLowerCase().includes(search.toLowerCase())
    const mst = filterStatus === 'all' || t.status === filterStatus
    return ms && mst
  })

  function openAdd() { setForm(blank()); setModal({ open: true, editing: null }) }
  function openEdit(t: Task) {
    setForm({ title: t.title, description: t.description ?? '', assigneeId: t.assigneeId, assigneeName: t.assigneeName, priority: t.priority, status: t.status, dueDate: t.dueDate, tags: t.tags })
    setModal({ open: true, editing: t })
  }
  function close() { setModal({ open: false, editing: null }) }

  function handleAssigneeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const name = e.target.value
    const found = employees.find(emp => emp.name === name)
    setForm(f => ({ ...f, assigneeName: name, assigneeId: found?.id ?? '' }))
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (modal.editing) updateTask(modal.editing.id, form)
    else addTask(form)
    close()
  }

  function del(id: string) {
    if (window.confirm('Delete this task? This cannot be undone.')) deleteTask(id)
  }

  function upd<K extends keyof typeof form>(k: K, v: typeof form[K]) { setForm(f => ({ ...f, [k]: v })) }

  function moveStatus(id: string, status: Task['status']) { updateTask(id, { status }) }

  const doneCount = tasks.filter(t => t.status === 'completed').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
          <p className="text-sm text-slate-500 mt-0.5">{doneCount}/{tasks.length} completed</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-300 overflow-hidden">
            <button onClick={() => setView('kanban')}
              className={cn('px-3 py-1.5 text-xs font-medium transition-colors', view === 'kanban' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50')}>
              Board
            </button>
            <button onClick={() => setView('list')}
              className={cn('px-3 py-1.5 text-xs font-medium transition-colors', view === 'list' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50')}>
              List
            </button>
          </div>
          {access.add && (
            <Button onClick={openAdd} className="flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Task
            </Button>
          )}
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none z-10" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks…"
            className="w-60 h-9 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="h-9 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
          <option value="all">All</option>
          {columns.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
        </select>
      </div>

      {view === 'kanban' ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map(col => {
            const colTasks = filtered.filter(t => t.status === col.key)
            return (
              <div key={col.key} className="bg-slate-50 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${col.color}`}>{col.label}</span>
                  <span className="text-xs text-slate-500 font-medium">{colTasks.length}</span>
                </div>
                {colTasks.length === 0 && <p className="text-xs text-slate-400 text-center py-4">No tasks</p>}
                {colTasks.map(t => (
                  <div key={t.id} className="bg-white rounded-xl p-3 shadow-sm border border-slate-100 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-slate-800 leading-tight">{t.title}</p>
                      {(access.edit || access.delete) && (
                        <div className="flex gap-0.5 flex-shrink-0">
                          {access.edit && <button onClick={() => openEdit(t)} className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"><Pencil className="w-3 h-3" /></button>}
                          {access.delete && <button onClick={() => del(t.id)} className="p-1 text-slate-400 hover:text-red-600 transition-colors"><Trash2 className="w-3 h-3" /></button>}
                        </div>
                      )}
                    </div>
                    {t.description && <p className="text-xs text-slate-500 line-clamp-2">{t.description}</p>}
                    <div className="flex items-center justify-between gap-1 flex-wrap">
                      <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${priorityColor[t.priority] ?? 'bg-slate-100 text-slate-600'}`}>
                        {t.priority}
                      </span>
                      <span className="text-xs text-slate-400">{formatDate(t.dueDate)}</span>
                    </div>
                    {t.assigneeName && <p className="text-xs text-slate-500 truncate">👤 {t.assigneeName}</p>}
                    <select value={t.status} onChange={e => moveStatus(t.id, e.target.value as Task['status'])}
                      className="w-full h-7 px-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-400 bg-white">
                      {columns.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Task', 'Assignee', 'Priority', 'Due Date', 'Status', ''].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-12 text-center">
                    <CheckSquare className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="text-sm text-slate-400">No tasks found</p>
                  </td></tr>
                )}
                {filtered.map(t => (
                  <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-800">{t.title}</p>
                      {t.description && <p className="text-xs text-slate-500 truncate max-w-[200px]">{t.description}</p>}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{t.assigneeName || '—'}</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColor[t.priority] ?? 'bg-slate-100 text-slate-600'}`}>{t.priority}</span>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{formatDate(t.dueDate)}</td>
                    <td className="px-5 py-3"><StatusBadge status={t.status} /></td>
                    <td className="px-5 py-3">
                      {(access.edit || access.delete) && (
                        <div className="flex items-center gap-1">
                          {access.edit && <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"><Pencil className="w-4 h-4" /></button>}
                          {access.delete && <button onClick={() => del(t.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={modal.open} onClose={close} title={modal.editing ? 'Edit Task' : 'Add Task'}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Title *</label>
              <input required value={form.title} onChange={e => upd('title', e.target.value)} className={inp} placeholder="e.g. Restock facial oils" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Description</label>
              <textarea value={form.description} onChange={e => upd('description', e.target.value)} rows={2}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="Details about this task…" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">Assignee</label>
              <input list="emp-task-list" value={form.assigneeName} onChange={handleAssigneeChange} className={inp} placeholder="Assign to…" />
              <datalist id="emp-task-list">
                {employees.map(e => <option key={e.id} value={e.name} />)}
              </datalist>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Priority</label>
              <select value={form.priority} onChange={e => upd('priority', e.target.value as Task['priority'])} className={inp}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select value={form.status} onChange={e => upd('status', e.target.value as Task['status'])} className={inp}>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Due Date</label>
              <input type="date" value={form.dueDate} onChange={e => upd('dueDate', e.target.value)} className={inp} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Tags</label>
              <TagsInput
                value={form.tags}
                onChange={tags => upd('tags', tags)}
                suggestions={tagSuggestions}
                placeholder="Select or add tags…"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{modal.editing ? 'Save Changes' : 'Add Task'}</Button>
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
