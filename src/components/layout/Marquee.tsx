import { cn } from '@/lib/utils'

interface MarqueeProps {
  items: string[]
  tone?: 'light' | 'dark'
  className?: string
}

export function Marquee({ items, tone = 'dark', className }: MarqueeProps) {
  const track = items.map((item, i) => (
    <span key={i} className="flex shrink-0 items-center gap-8 pr-8 font-display text-lg italic">
      {item}
      <span className="text-accent-400">•</span>
    </span>
  ))

  return (
    <div
      aria-hidden="true"
      className={cn(
        'overflow-hidden border-y whitespace-nowrap',
        tone === 'dark' ? 'bg-brand-950 text-cream/80 border-brand-900' : 'bg-sand/70 text-ink/70 border-line',
        className,
      )}
    >
      <div className="flex w-max animate-marquee items-center py-3">
        {track}
        {track}
      </div>
    </div>
  )
}
