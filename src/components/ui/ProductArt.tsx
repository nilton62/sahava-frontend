import { cn } from '@/lib/utils'
import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/components/ui/Icon'

interface ProductArtProps {
  variant?: string
  label?: string
  src?: string
  alt?: string
  className?: string
}

function resolveVariant(variant?: string, label?: string): { icon: IconName; gradient: string; accent: string } {
  const haystack = `${variant ?? ''} ${label ?? ''}`.toLowerCase()
  if (haystack.includes('cacao') || haystack.includes('chocolate') || haystack.includes('nibs')) {
    return {
      icon: 'bean',
      gradient: 'from-accent-200 via-accent-100 to-cream',
      accent: 'text-accent-800',
    }
  }
  if (haystack.includes('cafe') || haystack.includes('kit')) {
    return {
      icon: 'coffee',
      gradient: 'from-brand-200 via-brand-100 to-cream',
      accent: 'text-brand-800',
    }
  }
  return {
    icon: 'package',
    gradient: 'from-sand via-brand-50 to-cream',
    accent: 'text-brand-700',
  }
}

export function ProductArt({ variant, label, src, alt, className }: ProductArtProps) {
  const { icon, gradient, accent } = resolveVariant(variant, label)

  if (src) {
    return (
      <img
        src={src}
        alt={alt ?? label ?? ''}
        loading="lazy"
        className={cn('aspect-square w-full object-cover', className)}
      />
    )
  }

  const initials = (label ?? '')
    .split(' ')
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()

  return (
    <div
      className={cn(
        'relative flex aspect-square w-full items-center justify-center overflow-hidden bg-gradient-to-br',
        gradient,
        className,
      )}
      aria-hidden="true"
    >
      <span
        className={cn('absolute -top-3 -right-2 font-display text-[7rem] font-bold leading-none', accent)}
        style={{ opacity: 0.15 }}
      >
        {initials}
      </span>
      <Icon name={icon} size={64} className={cn('drop-shadow-sm', accent)} strokeWidth={1.4} />
    </div>
  )
}