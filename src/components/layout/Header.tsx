import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Logo } from '@/components/layout/Logo'
import { SearchBar } from '@/components/commerce/SearchBar'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/utils'
import { useCart } from '@/state/cart-context'
import { useAuth } from '@/state/auth-context'
import { accountPath } from '@/lib/auth'
import { WHATSAPP_PHONE } from '@/lib/constants'

const navItems = [
  { label: 'Tienda', to: '/tienda' },
  { label: 'Café', to: '/categoria/cafe' },
  { label: 'Cacao', to: '/categoria/cacao' },
  { label: 'Reservas', to: '/reservas' },
  { label: 'Nosotros', to: '/nosotros' },
  { label: 'Contacto', to: '/contacto' },
]

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { count } = useCart()
  const { user, logout } = useAuth()

  const navClassName = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
      isActive ? 'bg-cream/10 text-cream' : 'text-cream/75 hover:bg-cream/10 hover:text-cream',
    )

  return (
    <header className="sticky top-0 z-40 border-b border-brand-900 bg-brand-950 backdrop-blur">
      <div className="hidden border-b border-brand-900 text-cream">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-1.5 text-xs sm:px-6">
          <p>Café y cacao de especialidad, directo del productor peruano</p>
          <a href={`tel:+${WHATSAPP_PHONE}`} className="inline-flex items-center gap-1.5 text-cream/90 hover:text-cream">
            <Icon name="phone" size={14} />
            +51 987 654 321
          </a>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
        <div className="sm:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            className="rounded-lg p-2 text-cream/75 transition-colors hover:bg-cream/10 hover:text-cream"
          >
            <Icon name={menuOpen ? 'x' : 'menu'} size={22} />
          </button>
        </div>

        <Logo light />

        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Principal">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={navClassName} end={item.to === '/tienda' || item.to === '/'}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <SearchBar className="hidden w-56 lg:block" />
          {user ? (
            <Link
              to={accountPath(user)}
              className="rounded-lg p-2 text-cream/75 transition-colors hover:bg-cream/10 hover:text-cream"
              aria-label="Mi cuenta"
            >
              <Icon name="user" size={22} />
            </Link>
          ) : (
            <Link
              to="/login"
              className="hidden items-center gap-1.5 rounded-full border border-cream/20 px-3.5 py-2 text-sm font-medium text-cream transition-colors hover:bg-cream/10 sm:inline-flex"
            >
              <Icon name="user" size={18} />
              Iniciar sesión
            </Link>
          )}
          <Link
            to="/carrito"
            className="relative rounded-lg p-2 text-cream/75 transition-colors hover:bg-cream/10 hover:text-cream"
            aria-label={`Carrito, ${count} productos`}
          >
            <Icon name="cart" size={22} />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-500 px-1 text-xs font-bold text-ink">
                {count}
              </span>
            )}
          </Link>
          {user && (
            <button
              type="button"
              onClick={logout}
              className="hidden rounded-lg p-2 text-cream/75 transition-colors hover:bg-cream/10 hover:text-danger md:block"
              aria-label="Cerrar sesión"
            >
              <Icon name="log-out" size={20} />
            </button>
          )}
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-brand-900 bg-brand-950 md:hidden">
          <div className="mx-auto w-full max-w-6xl space-y-1 px-4 py-4 sm:px-6">
            <Logo light />
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'block rounded-full px-4 py-2 text-sm font-medium transition-colors',
                    isActive ? 'bg-cream/10 text-cream' : 'text-cream/75 hover:bg-cream/10 hover:text-cream',
                  )
                }
                end={item.to === '/tienda' || item.to === '/'}
              >
                <span className="block py-1.5">{item.label}</span>
              </NavLink>
            ))}
            <Link
              to={user ? accountPath(user) : '/login'}
              onClick={() => setMenuOpen(false)}
              className="mt-1 block rounded-lg px-3 py-2 text-sm font-medium text-cream/75 hover:bg-cream/10 hover:text-cream"
            >
              {user ? 'Mi cuenta' : 'Iniciar sesión'}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}