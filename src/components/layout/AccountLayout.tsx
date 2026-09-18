import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/components/ui/Icon'
import { cn } from '@/lib/utils'
import { useAuth } from '@/state/auth-context'

const links: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/cuenta', label: 'Resumen', icon: 'home', end: true },
  { to: '/cuenta/pedidos', label: 'Mis pedidos', icon: 'package' },
  { to: '/cuenta/direcciones', label: 'Direcciones', icon: 'map-pin' },
  { to: '/cuenta/perfil', label: 'Perfil', icon: 'user' },
]

export function AccountLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (user.role === 'admin') return <Navigate to="/admin" replace />

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <nav aria-label="Mi cuenta" className="mb-8 flex flex-wrap gap-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              cn(
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                isActive ? 'border-brand-800 bg-brand-800 text-cream' : 'border-line bg-white hover:bg-sand',
              )
            }
          >
            <Icon name={link.icon} size={16} />
            {link.label}
          </NavLink>
        ))}
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-sm text-mute sm:inline">{user.fullName}</span>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-sand hover:text-danger"
          >
            <Icon name="log-out" size={16} />
            Cerrar sesión
          </button>
        </div>
      </nav>
      <Outlet />
    </div>
  )
}