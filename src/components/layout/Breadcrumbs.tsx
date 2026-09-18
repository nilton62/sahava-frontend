import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'

export interface Crumb {
  label: string
  to?: string
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Ruta de navegación" className="mb-5">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-mute">
        {items.map((item, index) => (
          <Fragment key={`${item.label}-${index}`}>
            {index > 0 && <Icon name="chevron-right" size={14} className="text-line" />}
            <li>
              {item.to ? (
                <Link to={item.to} className="transition-colors hover:text-brand-800 hover:underline">
                  {item.label}
                </Link>
              ) : (
                <span aria-current="page">{item.label}</span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  )
}