import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/utils'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  size?: 'sm' | 'md'
  className?: string
}

const sizeStyles = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  className,
}: QuantityStepperProps) {
  const decrement = () => onChange(Math.max(min, value - 1))
  const increment = () => onChange(Math.min(max, value + 1))
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-lg border border-line bg-white',
        className,
      )}
    >
      <button
        type="button"
        onClick={decrement}
        disabled={value <= min}
        aria-label="Disminuir cantidad"
        className={cn(
          'flex items-center justify-center rounded-l-lg text-mute transition-colors hover:text-ink disabled:cursor-not-allowed disabled:text-line',
          sizeStyles[size],
        )}
      >
        <Icon name="minus" size={16} />
      </button>
      <span className={cn('text-center text-sm font-semibold tabular-nums', size === 'sm' ? 'w-7' : 'w-9')}>
        {value}
      </span>
      <button
        type="button"
        onClick={increment}
        disabled={value >= max}
        aria-label="Aumentar cantidad"
        className={cn(
          'flex items-center justify-center rounded-r-lg text-mute transition-colors hover:text-ink disabled:cursor-not-allowed disabled:text-line',
          sizeStyles[size],
        )}
      >
        <Icon name="plus" size={16} />
      </button>
    </div>
  )
}