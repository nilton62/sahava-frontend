import { useParams } from 'react-router-dom'
import { Container } from '@/components/layout/Container'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { CategoryNav } from '@/components/commerce/CategoryNav'
import { ProductCard } from '@/components/commerce/ProductCard'
import { CardGridSkeleton, EmptyState, ErrorState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useCategory, useProductsByCategory } from '@/hooks/queries'

export function CategoriaPage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const { data: category, isLoading: loadingCategory } = useCategory(slug)
  const { data: products, isLoading, isError, refetch } = useProductsByCategory(slug)

  useDocumentMeta({
    title: category?.seoTitle ?? 'Categoría',
    description: category?.seoDescription,
  })

  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Tienda', to: '/tienda' },
          { label: category?.name ?? slug },
        ]}
      />
      <PageHeader
        index="03"
        eyebrow="Categoría"
        title={category?.name ?? 'Cargando…'}
        description={category?.description}
      />

      <CategoryNav className="mb-8" />

      {!loadingCategory && !category && (
        <EmptyState
          icon="package"
          title="Categoría no encontrada"
          description="La categoría que buscas no existe. Explorá el resto de la tienda."
        />
      )}
      {isLoading && <CardGridSkeleton cards={6} />}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && products && category && products.length === 0 && (
        <EmptyState
          icon="package"
          title="Aún no hay productos en esta categoría"
          description="Estamos preparando nuevos productos. Mientras tanto, explorá el resto de la tienda."
        />
      )}
      {products && category && products.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i + 1} />
          ))}
        </div>
      )}
    </Container>
  )
}