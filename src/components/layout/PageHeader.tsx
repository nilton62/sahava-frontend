import type { ReactNode } from 'react'
import { Kicker } from '@/components/layout/Kicker'
import { cn } from '@/lib/utils'

export function PageHeader({
  index,
  title,
  accent,
  description,
  eyebrow,
  action,
  cover,
  coverAlt,
  seal,
  className,
}: {
  index?: string
  title: string
  accent?: string
  description?: string
  eyebrow?: string
  action?: ReactNode
  cover?: string
  coverAlt?: string
  seal?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('relative mb-10', className)}>
      {cover ? (
        <div className="grid items-end gap-10 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <Kicker index={index}>{eyebrow}</Kicker>
            <h1 className="mt-4 display-lg text-balance">
              {title}
              {accent && <em className="block text-brand-700">{accent}</em>}
            </h1>
            {description && <p className="mt-5 max-w-xl text-lg text-ink-soft">{description}</p>}
            {action && <div className="mt-7">{action}</div>}
          </div>
          <div className="relative hidden sm:block">
            <div className="overflow-hidden rounded-3xl border border-line shadow-xl shadow-brand-950/5">
              <img src={cover} alt={coverAlt ?? ''} className="aspect-[4/3] w-full object-cover" />
            </div>
            {seal}
          </div>
        </div>
      ) : (
        <div className="max-w-2xl">
          <Kicker index={index}>{eyebrow}</Kicker>
          <h1 className="mt-4 display-lg text-balance">
            {title}
            {accent && <em className="block text-brand-700">{accent}</em>}
          </h1>
          {description && <p className="mt-5 text-lg text-ink-soft">{description}</p>}
          {action && <div className="mt-7">{action}</div>}
        </div>
      )}
    </div>
  )
}