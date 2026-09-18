import { Link, useLocation } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import { useCategories } from '@/hooks/queries'
import { cn } from '@/lib/utils'

export function CategoryNav({ className }: { className?: string }) {
  const { data: categories, isLoading } = useCategories()
  const location = useLocation()

  return (
    <nav aria-label="Categorías" className={cn('flex items-center gap-2 overflow-x-auto', className)}>
      <Link
        to="/tienda"
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm whitespace-nowrap transition-colors',
          location.pathname === '/tienda'
            ? 'border-brand-800 bg-brand-800 font-medium text-cream'
            : 'border-line bg-white hover:bg-sand',
        )}
      >
        <Icon name="package" size={16} />
        Todos
      </Link>
      {isLoading &&
        Array.from({ length: 2 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-28 rounded-full" />
        ))}
      {categories?.map((category) => {
        const active = location.pathname === `/categoria/${category.slug}`
        return (
          <Link
            key={category.id}
            to={`/categoria/${category.slug}`}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm whitespace-nowrap transition-colors',
              active
                ? 'border-brand-800 bg-brand-800 font-medium text-cream'
                : 'border-line bg-white hover:bg-sand',
            )}
          >
            {category.slug === 'cafe' ? <Icon name="coffee" size={16} /> : <Icon name="bean" size={16} />}
            {category.name}
          </Link>
        )
      })}
    </nav>
  )
}