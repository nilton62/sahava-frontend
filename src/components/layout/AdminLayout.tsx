import { useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Logo } from '@/components/layout/Logo'
import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/components/ui/Icon'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'
import { useAuth } from '@/state/auth-context'
import { useNotificationsBadgeCount } from '@/hooks/queries'

const navGroups: { title: string; items: { to: string; label: string; icon: IconName; end?: boolean }[] }[] = [
  {
    title: 'Gestión',
    items: [
      { to: '/admin', label: 'Dashboard', icon: 'bar-chart', end: true },
      { to: '/admin/productos', label: 'Productos', icon: 'package' },
      { to: '/admin/categorias', label: 'Categorías', icon: 'tag' },
      { to: '/admin/precios', label: 'Precios', icon: 'credit-card' },
      { to: '/admin/inventario', label: 'Inventario', icon: 'box' },
    ],
  },
  {
    title: 'Operaciones',
    items: [
      { to: '/admin/pedidos', label: 'Pedidos', icon: 'truck' },
      { to: '/admin/reservas', label: 'Reservas', icon: 'calendar' },
      { to: '/admin/clientes', label: 'Clientes', icon: 'users' },
    ],
  },
  {
    title: 'Plataforma',
    items: [
      { to: '/admin/contenido', label: 'Contenido', icon: 'edit' },
      { to: '/admin/auditoria', label: 'Auditoría', icon: 'shield' },
    ],
  },
]

function PageTitle({ pathname }: { pathname: string }) {
  const match = navGroups
    .flatMap((group) => group.items)
    .find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to)))
  return match?.label ?? 'Admin'
}

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuth()
  const { data: badges } = useNotificationsBadgeCount()
  const location = useLocation()

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (user.role !== 'admin') {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-lg">Sin permisos para acceder a la administración.</p>
        <Link to="/" className="text-brand-800 hover:underline">
          Volver a la tienda
        </Link>
      </div>
    )
  }

  const title = PageTitle({ pathname: location.pathname })

  return (
    <div className="flex min-h-svh bg-brand-50/60">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Cerrar menú de administración"
          className="fixed inset-0 z-30 bg-ink/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-brand-950 text-cream transition-transform lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between border-b border-cream/10 px-5 py-4">
          <Logo light className="scale-90 origin-left" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú"
            className="rounded-lg p-1.5 text-cream/70 hover:bg-cream/10 lg:hidden"
          >
            <Icon name="x" size={18} />
          </button>
        </div>
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Administración">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-cream/50 uppercase">
                {group.title}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                          isActive ? 'bg-accent-500 text-ink' : 'text-cream/75 hover:bg-cream/10 hover:text-cream',
                        )
                      }
                    >
                      <Icon name={item.icon} size={18} />
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-cream/10 p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-cream/75 transition-colors hover:bg-cream/10 hover:text-cream"
          >
            <Icon name="cart" size={18} />
            Ver tienda
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-cream px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Abrir menú"
            className="rounded-lg p-2 text-ink-soft hover:bg-sand lg:hidden"
          >
            <Icon name="menu" size={22} />
          </button>
          <h1 className="text-lg">{title}</h1>
          <div className="ml-auto flex items-center gap-3">
            {badges && badgeCount(badges) > 0 && (
              <Badge tone="danger">{(badges.orders + badges.reservations + badges.contacts).toString()} pendientes</Badge>
            )}
            <div className="text-right text-sm leading-tight">
              <p className="font-medium">{user.fullName}</p>
              <p className="text-xs text-mute">Administración</p>
            </div>
            <button
              type="button"
              onClick={logout}
              aria-label="Cerrar sesión"
              className="rounded-lg p-2 text-ink-soft transition-colors hover:bg-sand hover:text-danger"
            >
              <Icon name="log-out" size={20} />
            </button>
          </div>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function badgeCount(badges: { orders: number; reservations: number; contacts: number }): number {
  return badges.orders + badges.reservations + badges.contacts
}