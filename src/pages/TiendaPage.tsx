import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Container } from '@/components/layout/Container'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { CategoryNav } from '@/components/commerce/CategoryNav'
import { ProductCard } from '@/components/commerce/ProductCard'
import { Select } from '@/components/ui/Form'
import { Icon } from '@/components/ui/Icon'
import { CardGridSkeleton, EmptyState, ErrorState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useProducts } from '@/hooks/queries'
import type { Product } from '@/lib/types'

const sorters: Record<string, (a: Product, b: Product) => number> = {
  featured: () => 0,
  priceAsc: (a, b) => priceOf(a) - priceOf(b),
  priceDesc: (a, b) => priceOf(b) - priceOf(a),
  name: (a, b) => a.name.localeCompare(b.name),
}

function priceOf(product: Product): number {
  return product.price?.saleAmount ?? product.price?.regularAmount ?? 0
}

export function TiendaPage() {
  useDocumentMeta({
    title: 'Tienda',
    description: 'Catálogo completo de café de especialidad y cacao orgánico peruano.',
  })
  const [params] = useSearchParams()
  const query = (params.get('q') ?? '').trim().toLowerCase()
  const [sort, setSort] = useState('featured')
  const { data: products, isLoading, isError, refetch } = useProducts()

  const filtered = useMemo(() => {
    let result = products ?? []
    if (query) {
      result = result.filter((product) =>
        [product.name, product.shortDescription, product.sku, product.origin]
          .join(' ')
          .toLowerCase()
          .includes(query),
      )
    }
    return [...result].sort(sorters[sort] ?? sorters.featured)
  }, [products, query, sort])

  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Tienda' }]} />
      <PageHeader
        index="02"
        eyebrow="Catálogo"
        title={query ? `Resultados para “${query}”` : 'Todos los productos'}
        description={
          query
            ? filtered.length
              ? `${filtered.length} producto(s) encontrado(s)`
              : 'No encontramos coincidencias para tu búsqueda.'
            : 'Cafés de especialidad, cacao orgánico y kits seleccionados lote a lote.'
        }
        action={
          <div className="flex items-center gap-2">
            <Icon name="filter" size={16} className="text-mute" />
            <Select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Ordenar productos" className="w-44">
              <option value="featured">Destacados</option>
              <option value="priceAsc">Precio: menor a mayor</option>
              <option value="priceDesc">Precio: mayor a menor</option>
              <option value="name">Nombre</option>
            </Select>
          </div>
        }
      />

      <CategoryNav className="mb-8" />

      {isLoading && <CardGridSkeleton cards={8} />}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && filtered.length === 0 && (
        <EmptyState
          icon="search"
          title="No hay productos que coincidan"
          description="Probá con otro término de búsqueda o explorá toda la tienda."
        />
      )}
      {filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i + 1} />
          ))}
        </div>
      )}
    </Container>
  )
}