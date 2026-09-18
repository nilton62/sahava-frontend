import { Link } from 'react-router-dom'
import type { CartItem } from '@/lib/types'
import { ProductArt } from '@/components/ui/ProductArt'
import { productPhoto } from '@/lib/media'
import { Icon } from '@/components/ui/Icon'
import { QuantityStepper } from '@/components/commerce/QuantityStepper'
import { Price } from '@/components/commerce/Price'

interface CartItemRowProps {
  item: CartItem
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
}

export function CartItemRow({ item, onUpdateQuantity, onRemove }: CartItemRowProps) {
  const { product, quantity } = item
  const unitPrice = product.price?.saleAmount ?? product.price?.regularAmount ?? 0
  return (
    <li className="rounded-xl border border-line bg-white p-4">
      <div className="flex gap-4">
        <Link
          to={`/producto/${product.slug}`}
          className="w-20 shrink-0 overflow-hidden rounded-lg border border-line"
        >
          <ProductArt variant={product.categoryId} label={product.name} src={productPhoto(product.images)} alt={product.name} />
        </Link>
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-mute">{product.sku}</p>
              <Link to={`/producto/${product.slug}`} className="hover:underline">
                <h3 className="text-sm leading-snug">{product.name}</h3>
              </Link>
            </div>
            <p className="text-sm font-semibold whitespace-nowrap">
              {unitPrice * quantity > 0 && (
                <Price regularAmount={unitPrice * quantity} size="sm" />
              )}
            </p>
          </div>
          <div className="mt-auto flex items-center justify-between gap-3">
            <QuantityStepper
              value={quantity}
              onChange={(next) => onUpdateQuantity(product.id, next)}
              size="sm"
            />
            <button
              type="button"
              onClick={() => onRemove(product.id)}
              className="inline-flex items-center gap-1 text-sm text-mute transition-colors hover:text-danger"
            >
              <Icon name="trash" size={16} />
              Quitar
            </button>
          </div>
        </div>
      </div>
    </li>
  )
}