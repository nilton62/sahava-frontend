import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Kicker({
  index,
  children,
  className,
  tone = 'default',
}: {
  index?: string
  children: ReactNode
  className?: string
  tone?: 'default' | 'accent' | 'onDark'
}) {
  if (!children) return null
  return (
    <p
      className={cn(
        'kicker inline-flex items-center gap-2',
        tone === 'accent' ? 'text-accent-600' : tone === 'onDark' ? 'text-accent-300' : 'text-brand-700',
        className,
      )}
    >
      {index && (
        <>
          <span className="font-mono text-mute">{index}</span>
          <span className="text-mute/60">/</span>
        </>
      )}
      <span>{children}</span>
    </p>
  )
}
