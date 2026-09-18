import { Link } from 'react-router-dom'
import type { Product } from '@/lib/types'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ProductArt } from '@/components/ui/ProductArt'
import { Price } from '@/components/commerce/Price'
import { productPhoto } from '@/lib/media'
import { useCart } from '@/state/cart-context'
import { useToast } from '@/state/toast-context'
import { cn } from '@/lib/utils'

export function ProductCard({
  product,
  index,
  className,
}: {
  product: Product
  index?: number
  className?: string
}) {
  const { addItem } = useCart()
  const { toast } = useToast()
  const hasSale = product.price?.saleAmount != null && product.price.saleAmount < product.price.regularAmount

  return (
    <article className={cn('group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-shadow hover:shadow-md', className)}>
      <Link to={`/producto/${product.slug}`} className="relative block" aria-label={product.name}>
        <ProductArt variant={product.categoryId} label={product.name} src={productPhoto(product.images)} alt={product.name} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/5 to-transparent" />
        {index != null && (
          <span className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 font-display text-xl leading-none font-bold text-ink shadow-sm backdrop-blur">
            {String(index).padStart(2, '0')}
          </span>
        )}
        {hasSale && (
          <Badge tone="danger" className="absolute top-3 left-3 bg-white/90 backdrop-blur">
            Oferta
          </Badge>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-xs tracking-wide text-mute uppercase">{product.sku}</p>
        <Link to={`/producto/${product.slug}`} className="hover:underline">
          <h3 className="font-display text-lg leading-snug font-bold">{product.name}</h3>
        </Link>
        <p className="line-clamp-2 text-sm text-mute">{product.shortDescription}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
          {product.price ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-accent-100/80 px-3 py-1">
              <Price regularAmount={product.price.regularAmount} saleAmount={product.price.saleAmount} currency={product.price.currency} size="sm" />
            </span>
          ) : (
            <span className="rounded-full bg-sand px-3 py-1 text-sm text-mute">Consultar</span>
          )}
          <Button
            variant="accent"
            size="sm"
            onClick={() => {
              if (product.price) {
                addItem(product, 1)
                toast({ title: 'Agregado al carrito', message: product.name, tone: 'success' })
              }
            }}
            disabled={!product.price}
          >
            Agregar
          </Button>
        </div>
      </div>
    </article>
  )
}