import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Icon } from '@/components/ui/Icon'

export function SearchBar({
  defaultValue = '',
  className,
}: {
  defaultValue?: string
  className?: string
}) {
  const [term, setTerm] = useState(defaultValue)
  const navigate = useNavigate()

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const query = term.trim()
    navigate(query ? `/tienda?q=${encodeURIComponent(query)}` : '/tienda')
  }

  return (
    <form onSubmit={onSubmit} role="search" className={className}>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-mute">
          <Icon name="search" size={18} />
        </span>
        <input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Buscar café, cacao, kits…"
          className="h-10 w-full rounded-full border border-line bg-white pr-4 pl-10 text-sm shadow-sm transition-colors focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/15"
          aria-label="Buscar productos"
        />
      </div>
    </form>
  )
}