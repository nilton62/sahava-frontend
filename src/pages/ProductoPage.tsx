import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Container } from '@/components/layout/Container'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Gallery } from '@/components/commerce/Gallery'
import { Price } from '@/components/commerce/Price'
import { QuantityStepper } from '@/components/commerce/QuantityStepper'
import { ProductCard } from '@/components/commerce/ProductCard'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Icon } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useProduct, useProducts } from '@/hooks/queries'
import { useCart } from '@/state/cart-context'
import { useToast } from '@/state/toast-context'

export function ProductoPage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const { data: product, isLoading, isError, refetch } = useProduct(slug)
  const { data: allProducts } = useProducts()
  const { addItem } = useCart()
  const { toast } = useToast()
  const [quantity, setQuantity] = useState(1)

  useDocumentMeta({
    title: product?.seoTitle ?? product?.name ?? 'Producto',
    description: product?.seoDescription ?? product?.shortDescription,
  })

  const related = useMemo(() => {
    if (!product || !allProducts) return []
    return allProducts
      .filter((item) => item.categoryId === product.categoryId && item.id !== product.id)
      .slice(0, 4)
  }, [product, allProducts])

  const isLoadingState = isLoading || (!product && !isError)

  if (isError) {
    return (
      <Container className="py-10">
        <ErrorState onRetry={() => refetch()} />
      </Container>
    )
  }

  if (isLoadingState) {
    return (
      <Container className="py-10">
        <div className="grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-11 w-40 rounded-lg" />
          </div>
        </div>
      </Container>
    )
  }

  if (!product) {
    return (
      <Container className="py-10">
        <EmptyState
          icon="package"
          title="Producto no encontrado"
          description="El producto que buscas no está disponible."
          action={
            <Link to="/tienda">
              <Button variant="outline">Volver a la tienda</Button>
            </Link>
          }
        />
      </Container>
    )
  }

  const hasPrice = product.price != null

  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Tienda', to: '/tienda' },
          { label: product.name },
        ]}
      />
      <div className="grid gap-10 lg:grid-cols-2">
        <Gallery label={product.name} variant={product.categoryId} images={product.images} alt={product.name} />

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="brand">{product.sku}</Badge>
            {product.featured && <Badge tone="brand">Destacado</Badge>}
            {hasPrice && product.price?.saleAmount != null && product.price.saleAmount < product.price.regularAmount && (
              <Badge tone="danger">Oferta</Badge>
            )}
          </div>
          <h1 className="mt-4 text-3xl sm:text-4xl">{product.name}</h1>
          <p className="mt-3 text-lg text-mute">{product.shortDescription}</p>

          <div className="mt-6 flex items-center gap-3">
            {hasPrice ? (
              <Price
                regularAmount={product.price?.regularAmount ?? 0}
                saleAmount={product.price?.saleAmount}
                currency={product.price?.currency}
                size="lg"
              />
            ) : (
              <span className="text-lg text-mute">Precio a consultar</span>
            )}
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-3">
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-mute">
                <Icon name="map-pin" size={14} /> Origen
              </dt>
              <dd className="mt-1 text-sm font-medium">{product.origin}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-mute">
                <Icon name="package" size={14} /> Peso
              </dt>
              <dd className="mt-1 text-sm font-medium">{product.weight}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-mute">
                <Icon name="shield" size={14} /> Trazabilidad
              </dt>
              <dd className="mt-1 text-sm font-medium">Directo de chacra</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QuantityStepper value={quantity} onChange={setQuantity} />
            <Button
              variant="accent"
              size="lg"
              disabled={!hasPrice}
              onClick={() => {
                addItem(product, quantity)
                toast({ title: 'Agregado al carrito', message: product.name, tone: 'success' })
              }}
            >
              <Icon name="cart" size={18} />
              Agregar al carrito
            </Button>
            <Link to="/checkout">
              <Button variant="primary" size="lg" disabled={!hasPrice}>
                Comprar ahora
              </Button>
            </Link>
          </div>
          <p className="mt-3 text-xs text-mute">
            Envío gratis en compras desde S/ 150. Precio final verificado al confirmar el pedido.
          </p>
        </div>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-xl">Descripción</h2>
          <p className="mt-3 leading-relaxed text-ink-soft">{product.description}</p>
        </section>
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-xl">Especificaciones</h2>
          <dl className="mt-4 space-y-3">
            {product.attributes.map((attribute) => (
              <div key={attribute.id} className="flex justify-between gap-4 border-b border-line pb-2 text-sm">
                <dt className="text-mute">{attribute.name}</dt>
                <dd className="text-right font-medium">{attribute.value}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 text-sm">
              <dt className="text-mute">SKU</dt>
              <dd className="font-medium">{product.sku}</dd>
            </div>
          </dl>
        </section>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl">También te puede gustar</h2>
            <Link to="/tienda" className="text-sm font-medium text-brand-800 hover:underline">
              Ver todo
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </Container>
  )
}