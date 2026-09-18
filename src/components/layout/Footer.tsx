import { Link } from 'react-router-dom'
import { Logo } from '@/components/layout/Logo'
import { Icon } from '@/components/ui/Icon'
import { accountPath } from '@/lib/auth'
import { IMG } from '@/lib/media'
import { useAuth } from '@/state/auth-context'

const columns = [
  {
    title: 'Tienda',
    links: [
      { label: 'Todos los productos', to: '/tienda' },
      { label: 'Café de especialidad', to: '/categoria/cafe' },
      { label: 'Cacao orgánico', to: '/categoria/cacao' },
      { label: 'Reservas', to: '/reservas' },
    ],
  },
  {
    title: 'Cuenta',
    links: [
      { label: 'Iniciar sesión', to: '/login' },
      { label: 'Mi cuenta', to: '/cuenta' },
      { label: 'Mis pedidos', to: '/cuenta/pedidos' },
      { label: 'Mis direcciones', to: '/cuenta/direcciones' },
    ],
  },
  {
    title: 'Información',
    links: [
      { label: 'Nosotros', to: '/nosotros' },
      { label: 'Preguntas frecuentes', to: '/faq' },
      { label: 'Contacto', to: '/contacto' },
    ],
  },
]

export function Footer() {
  const { user } = useAuth()
  const accountTo = accountPath(user)

  return (
    <footer className="relative overflow-hidden border-t border-brand-900 bg-brand-950 text-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{ backgroundImage: `url(${IMG.patternBeans})`, backgroundSize: '320px 320px' }}
      />
      <img
        src={IMG.sun}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 opacity-[0.08]"
      />
      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo light />
          <p className="text-sm font-semibold text-cream/90">20610295976 — SAHAVA PERU E.I.R.L.</p>
          <p className="max-w-xs text-sm text-cream/70">
            Café de especialidad y cacao fino de aroma, directo de las chacras del Perú a tu mesa.
          </p>
          <p className="flex items-center gap-2 text-sm text-cream/70">
            <Icon name="map-pin" size={16} />
            P4GG+XG6, Antigua Panamericana Sur, Lurín 15823, Perú
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h3 className="mb-3 font-display text-base text-cream">{column.title}</h3>
            <ul className="space-y-2 text-sm text-cream/75">
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.label === 'Mi cuenta' ? accountTo : link.to}
                    className="transition-colors hover:text-cream hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="relative border-t border-cream/15">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-cream/60 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} Sahava Perú. Todos los derechos reservados.</p>
          <p>S/ Precios incluyen IGV · Café y cacao 100% peruano</p>
        </div>
      </div>
    </footer>
  )
}