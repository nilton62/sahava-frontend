import { Link } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { IMG } from '@/lib/media'
import { cn } from '@/lib/utils'

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  if (light) {
    return (
      <Link
        to="/"
        className={cn('inline-flex items-center gap-2', className)}
        aria-label="Sahava — Inicio"
      >
        <img
          src={IMG.logoWhite}
          alt="Sahava"
          className="h-9 w-auto object-contain drop-shadow-sm"
        />
      </Link>
    )
  }
  return (
    <Link
      to="/"
      className={cn('inline-flex items-center gap-2', className)}
      aria-label="Sahava — Inicio"
    >
      <span
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-xl',
          light ? 'bg-accent-500 text-ink' : 'bg-brand-900 text-cream',
        )}
      >
        <Icon name="bean" size={20} />
      </span>
      <span className={cn('font-display text-2xl font-bold tracking-tight', light ? 'text-cream' : 'text-ink')}>
        Sahava
      </span>
    </Link>
  )
}