import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type BadgeTone = 'default' | 'brand' | 'success' | 'danger' | 'warning' | 'info'

const toneStyles: Record<BadgeTone, string> = {
  default: 'bg-sand text-ink-soft border-line',
  brand: 'bg-brand-100 text-brand-900 border-brand-200',
  success: 'bg-green-50 text-success border-green-200',
  danger: 'bg-red-50 text-danger border-red-200',
  warning: 'bg-amber-50 text-warning border-amber-200',
  info: 'bg-sky-50 text-info border-sky-200',
}

export function Badge({
  tone = 'default',
  className,
  children,
}: {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        toneStyles[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}