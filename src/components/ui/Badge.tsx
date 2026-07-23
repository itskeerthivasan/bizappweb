import { cn } from '@/lib/utils'
import { STATUS_COLORS } from '@/lib/constants'

interface BadgeProps {
  status: string
  label?: string
  className?: string
}

export function StatusBadge({ status, label, className }: BadgeProps) {
  const color = STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-600'
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize', color, className)}>
      {label ?? status}
    </span>
  )
}

interface PillProps { children: React.ReactNode; className?: string }
export function Pill({ children, className }: PillProps) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600', className)}>
      {children}
    </span>
  )
}
