import type { CartItem } from '@/lib/types'
import { formatCurrency } from '@/lib/format'
import { ProductArt } from '@/components/ui/ProductArt'
import { productPhoto } from '@/lib/media'
import { cn } from '@/lib/utils'

interface OrderSummaryProps {
  items: CartItem[]
  showItems?: boolean
  className?: string
}

export function OrderSummary({ items, showItems = true, className }: OrderSummaryProps) {
  const subtotal = items.reduce((sum, item) => {
    const unitPrice = item.product.price?.saleAmount ?? item.product.price?.regularAmount ?? 0
    return sum + unitPrice * item.quantity
  }, 0)
  const shippingTotal = subtotal >= 150 || subtotal === 0 ? 0 : 15
  const taxTotal = Math.round(subtotal * 0.18 * 100) / 100
  const grandTotal = subtotal + shippingTotal + taxTotal

  const rows: { label: string; value: string; strong?: boolean }[] = [
    { label: 'Subtotal', value: formatCurrency(subtotal) },
    {
      label: 'Envío',
      value: subtotal === 0 ? '—' : shippingTotal === 0 ? 'Gratis' : formatCurrency(shippingTotal),
    },
    { label: 'IGV (18%)', value: formatCurrency(taxTotal) },
    { label: 'Total', value: formatCurrency(grandTotal), strong: true },
  ]

  return (
    <section className={cn('rounded-2xl border border-line bg-white p-5', className)}>
      <h3 className="text-base">Resumen del pedido</h3>

      {showItems && (
        <ul className="mt-4 space-y-3">
          {items.map((item) => {
            const unitPrice = item.product.price?.saleAmount ?? item.product.price?.regularAmount ?? 0
            return (
              <li key={item.product.id} className="flex items-center gap-3">
                <div className="w-12 shrink-0 overflow-hidden rounded-md border border-line">
                  <ProductArt variant={item.product.categoryId} label={item.product.name} src={productPhoto(item.product.images)} alt={item.product.name} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{item.product.name}</p>
                  <p className="text-xs text-mute">
                    {item.quantity} × {formatCurrency(unitPrice)}
                  </p>
                </div>
                <p className="text-sm font-semibold">{formatCurrency(unitPrice * item.quantity)}</p>
              </li>
            )
          })}
        </ul>
      )}

      <dl className="mt-5 space-y-2 border-t border-line pt-4">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between text-sm">
            <dt className={cn(row.strong && 'font-semibold')}>{row.label}</dt>
            <dd className={cn(row.strong ? 'text-base font-semibold' : 'text-ink-soft tabular-nums')}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}