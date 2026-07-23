import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { X, Plus, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TagsInputProps {
  value: string[]
  onChange: (tags: string[]) => void
  suggestions?: string[]
  placeholder?: string
}

interface DropdownPos { top: number; left: number; width: number; openUp: boolean }

export function TagsInput({ value, onChange, suggestions = [], placeholder = 'Select or add tags…' }: TagsInputProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [pos, setPos] = useState<DropdownPos>({ top: 0, left: 0, width: 0, openUp: false })
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const reposition = useCallback(() => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const dropH = 260
    const openUp = spaceBelow < dropH && rect.top > dropH
    setPos({
      top: openUp ? rect.top - dropH - 4 : rect.bottom + 4,
      left: rect.left,
      width: rect.width,
      openUp,
    })
  }, [])

  useEffect(() => {
    if (!open) return
    reposition()
    window.addEventListener('scroll', reposition, true)
    window.addEventListener('resize', reposition)
    return () => {
      window.removeEventListener('scroll', reposition, true)
      window.removeEventListener('resize', reposition)
    }
  }, [open, reposition])

  // Close on outside click
  useEffect(() => {
    if (!open) return
    function handler(e: MouseEvent) {
      const target = e.target as Node
      if (containerRef.current?.contains(target)) return
      // also ignore clicks inside the portal dropdown
      const portal = document.getElementById('tags-portal')
      if (portal?.contains(target)) return
      setOpen(false)
      setQuery('')
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const filtered = suggestions.filter(
    s => s.toLowerCase().includes(query.toLowerCase()) && !value.includes(s)
  )
  const canAdd = query.trim() !== '' && !suggestions.includes(query.trim()) && !value.includes(query.trim())

  function toggle(tag: string) {
    onChange(value.includes(tag) ? value.filter(t => t !== tag) : [...value, tag])
    setQuery('')
    inputRef.current?.focus()
  }

  function remove(tag: string) {
    onChange(value.filter(t => t !== tag))
  }

  function addNew() {
    const tag = query.trim()
    if (tag && !value.includes(tag)) {
      onChange([...value, tag])
      setQuery('')
      inputRef.current?.focus()
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered.length === 1 && !canAdd) toggle(filtered[0])
      else if (canAdd) addNew()
      else if (filtered.length > 0) toggle(filtered[0])
    }
    if (e.key === 'Backspace' && query === '' && value.length > 0) remove(value[value.length - 1])
    if (e.key === 'Escape') { setOpen(false); setQuery('') }
  }

  const dropdown = open ? (
    <div
      id="tags-portal"
      style={{ position: 'fixed', top: pos.top, left: pos.left, width: pos.width, zIndex: 9999 }}
      className="bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
    >
      <div className="max-h-[220px] overflow-y-auto">
        {filtered.length === 0 && !canAdd && (
          <p className="px-3 py-3 text-xs text-slate-400 text-center">
            {query ? 'No matching tags — type to create new' : 'No more suggestions'}
          </p>
        )}

        {filtered.map(tag => (
          <button key={tag} type="button" onMouseDown={e => { e.preventDefault(); toggle(tag) }}
            className="flex items-center w-full px-3 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors text-left gap-2">
            <span className="flex-1">{tag}</span>
          </button>
        ))}

        {canAdd && (
          <button type="button" onMouseDown={e => { e.preventDefault(); addNew() }}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 transition-colors border-t border-slate-100 font-medium">
            <Plus className="w-3.5 h-3.5 flex-shrink-0" />
            Add &ldquo;{query.trim()}&rdquo;
          </button>
        )}
      </div>

      {value.length > 0 && (
        <div className="border-t border-slate-100 px-3 py-2 flex flex-wrap gap-1.5 bg-slate-50">
          {value.map(tag => (
            <span key={tag} onMouseDown={e => { e.preventDefault(); remove(tag) }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-medium cursor-pointer hover:bg-red-100 hover:text-red-600 transition-colors select-none">
              {tag} <X className="w-2.5 h-2.5" />
            </span>
          ))}
        </div>
      )}
    </div>
  ) : null

  return (
    <>
      <div ref={containerRef} className="relative">
        <div
          onClick={() => { setOpen(v => !v); reposition(); setTimeout(() => inputRef.current?.focus(), 30) }}
          className={cn(
            'min-h-[38px] w-full flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-white cursor-text transition',
            open
              ? 'border-indigo-500 ring-2 ring-indigo-500/20'
              : 'border-slate-300 hover:border-slate-400'
          )}
        >
          {value.map(tag => (
            <span key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-medium max-w-[140px]">
              <span className="truncate">{tag}</span>
              <button type="button" onMouseDown={e => { e.stopPropagation(); e.preventDefault(); remove(tag) }}
                className="flex-shrink-0 text-indigo-400 hover:text-red-500 transition-colors">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); if (!open) { setOpen(true); reposition() } }}
            onFocus={() => { setOpen(true); reposition() }}
            onKeyDown={handleKeyDown}
            placeholder={value.length === 0 ? placeholder : ''}
            className="flex-1 min-w-[80px] text-sm bg-transparent outline-none placeholder:text-slate-400 text-slate-800"
          />

          <ChevronDown className={cn('w-4 h-4 text-slate-400 flex-shrink-0 transition-transform duration-150 pointer-events-none', open && 'rotate-180')} />
        </div>
      </div>

      {createPortal(dropdown, document.body)}
    </>
  )
}
