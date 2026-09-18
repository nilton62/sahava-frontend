import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'

interface PriceProps {
  regularAmount: number
  saleAmount?: number | null
  currency?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeStyles = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-xl',
}

export function Price({
  regularAmount,
  saleAmount,
  currency = 'PEN',
  size = 'md',
  className,
}: PriceProps) {
  const hasSale = saleAmount != null && saleAmount < regularAmount
  const shown = hasSale && saleAmount != null ? saleAmount : regularAmount
  return (
    <span className={cn('inline-flex items-baseline gap-2', className)}>
      <span className={cn('font-semibold text-ink', sizeStyles[size])}>
        {formatCurrency(shown, currency)}
      </span>
      {hasSale && saleAmount != null && (
        <span className="text-sm text-mute line-through">
          {formatCurrency(regularAmount, currency)}
        </span>
      )}
    </span>
  )
}