import type { ReactNode } from 'react'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Form'

interface PageToolbarProps {
  searchValue: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  filters?: ReactNode
  actions?: ReactNode
}

export function PageToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Buscar…',
  filters,
  actions,
}: PageToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-mute">
            <Icon name="search" size={16} />
          </span>
          <Input
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            className="max-w-xs pl-9"
          />
        </div>
        {filters}
      </div>
      {actions}
    </div>
  )
}