import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/utils'

export function Rating({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} role="img" aria-label={`${value} de 5 estrellas`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Icon
          key={index}
          name="star"
          size={16}
          className={cn(index < value ? 'fill-accent-500 text-accent-500' : 'text-line')}
        />
      ))}
    </span>
  )
}