import type { ReactNode } from 'react'
import { IMG } from '@/lib/media'
import { cn } from '@/lib/utils'

export function Section({
  children,
  className,
  tone = 'default',
  number,
  id,
  pattern = false,
}: {
  children: ReactNode
  className?: string
  tone?: 'default' | 'sand' | 'dark'
  number?: string
  id?: string
  pattern?: boolean
}) {
  return (
    <section
      id={id}
      className={cn(
        'relative overflow-hidden py-14 sm:py-20',
        tone === 'sand' && 'bg-sand',
        tone === 'dark' && 'bg-brand-950 text-cream',
        className,
      )}
    >
      {number && (
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute -top-4 -right-2 font-display text-[8rem] leading-none font-bold select-none sm:-top-8 sm:text-[12rem]',
            tone === 'dark' ? 'text-cream/[0.06]' : 'text-ink/[0.05]',
          )}
        >
          {number}
        </span>
      )}
      {pattern && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{ backgroundImage: `url(${IMG.patternBeans})`, backgroundSize: '320px 320px' }}
        />
      )}
      <div className="relative">{children}</div>
    </section>
  )
}