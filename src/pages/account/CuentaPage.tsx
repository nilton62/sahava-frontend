import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useMyOrders, useReservations, useProfile } from '@/hooks/queries'
import {
  ORDER_STATUS_LABEL,
  RESERVATION_STATUS_LABEL,
  orderStatusTone,
  reservationStatusTone,
} from '@/lib/status'
import { formatDate } from '@/lib/format'

const shortcuts: { to: string; title: string; text: string; icon: IconName }[] = [
  { to: '/tienda', title: 'Seguir comprando', text: 'Explorá el catálogo', icon: 'cart' },
  { to: '/cuenta/pedidos', title: 'Mis pedidos', text: 'Ver historial y estados', icon: 'package' },
  { to: '/cuenta/direcciones', title: 'Direcciones', text: 'Administrar entregas', icon: 'map-pin' },
  { to: '/reservas', title: 'Reservar visita', text: 'Degustación de café y cacao', icon: 'calendar' },
]

export function CuentaPage() {
  useDocumentMeta({ title: 'Mi cuenta', description: 'Resumen de tu cuenta en Sahava.' })
  const { data: profile } = useProfile()
  const { data: orders, isLoading: loadingOrders } = useMyOrders()
  const { data: reservations, isLoading: loadingReservations } = useReservations()

  const activeOrders = orders?.filter((order) => !['delivered', 'cancelled'].includes(order.status)).length ?? 0
  const activeReservations =
    reservations?.filter((reservation) => ['requested', 'confirmed'].includes(reservation.status)).length ?? 0

  return (
    <div>
      <div className="rounded-2xl bg-brand-900 p-6 text-cream sm:p-8">
        <p className="text-sm text-cream/70">Bienvenida</p>
        <h1 className="mt-1 text-3xl text-cream">{profile?.fullName}</h1>
        <div className="mt-4 flex flex-wrap gap-6">
          <div>
            <p className="font-display text-2xl text-accent-400">{orders?.length ?? 0}</p>
            <p className="text-xs text-cream/70">Pedidos</p>
          </div>
          <div>
            <p className="font-display text-2xl text-accent-400">{activeOrders}</p>
            <p className="text-xs text-cream/70">En curso</p>
          </div>
          <div>
            <p className="font-display text-2xl text-accent-400">{activeReservations}</p>
            <p className="text-xs text-cream/70">Reservas activas</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shortcuts.map((shortcut) => (
          <Link
            key={shortcut.to}
            to={shortcut.to}
            className="group rounded-2xl border border-line bg-white p-5 transition-shadow hover:shadow-md"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sand text-brand-800">
              <Icon name={shortcut.icon} size={20} />
            </span>
            <h3 className="mt-3 text-sm">{shortcut.title}</h3>
            <p className="mt-0.5 text-xs text-mute">{shortcut.text}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg">Último pedido</h2>
            <Link to="/cuenta/pedidos" className="text-sm font-medium text-brand-800 hover:underline">
              Ver todos
            </Link>
          </div>
          {loadingOrders && <Skeleton className="h-24 rounded-xl" />}
          {orders && orders.length === 0 && <p className="text-sm text-mute">Todavía no realizaste pedidos.</p>}
          {orders && orders[0] && (
            <div className="rounded-xl border border-line p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">{orders[0].orderNumber}</p>
                <Badge tone={orderStatusTone(orders[0].status)}>{ORDER_STATUS_LABEL[orders[0].status]}</Badge>
              </div>
              <p className="mt-1 text-sm text-mute">
                {formatDate(orders[0].createdAt)} · {orders[0].items.length} producto(s)
              </p>
              <Link to={`/cuenta/pedidos/${orders[0].id}`} className="mt-3 inline-block text-sm font-medium text-brand-800 hover:underline">
                Ver detalle →
              </Link>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg">Próxima reserva</h2>
            <Link to="/reservas" className="text-sm font-medium text-brand-800 hover:underline">
              Nueva reserva
            </Link>
          </div>
          {loadingReservations && <Skeleton className="h-24 rounded-xl" />}
          {reservations && reservations.length === 0 && (
            <p className="text-sm text-mute">No tenés reservas activas.</p>
          )}
          {reservations && reservations[0] && (
            <div className="rounded-xl border border-line p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">
                  {formatDate(reservations[0].date)} · {reservations[0].time}
                </p>
                <Badge tone={reservationStatusTone(reservations[0].status)}>
                  {RESERVATION_STATUS_LABEL[reservations[0].status]}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-mute">
                {reservations[0].partySize} persona(s) · {reservations[0].name}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}