import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import {
  useAllOrders,
  useAuditLogs,
  useDashboardStats,
  useReservations,
} from '@/hooks/queries'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format'
import {
  ORDER_STATUS_LABEL,
  RESERVATION_STATUS_LABEL,
  orderStatusTone,
  reservationStatusTone,
} from '@/lib/status'

export function AdminDashboardPage() {
  useDocumentMeta({ title: 'Dashboard · Admin' })
  const { data: stats, isLoading: loadingStats, isError, refetch } = useDashboardStats()
  const { data: orders } = useAllOrders()
  const { data: reservations } = useReservations(true)
  const { data: audit } = useAuditLogs()

  const cards: { icon: IconName; label: string; value: string; accent?: boolean }[] = [
    { icon: 'credit-card', label: 'Ingresos', value: stats ? formatCurrency(stats.revenue) : '—' },
    { icon: 'package', label: 'Pedidos', value: stats ? String(stats.ordersCount) : '—' },
    { icon: 'calendar', label: 'Reservas', value: stats ? String(stats.reservationsCount) : '—' },
    { icon: 'users', label: 'Clientes', value: stats ? String(stats.customersCount) : '—' },
    { icon: 'warning', label: 'Stock bajo', value: stats ? String(stats.lowStockCount) : '—', accent: (stats?.lowStockCount ?? 0) > 0 },
    { icon: 'mail', label: 'Mensajes nuevos', value: stats ? String(stats.pendingContacts) : '—', accent: (stats?.pendingContacts ?? 0) > 0 },
  ]

  return (
    <div>
      {loadingStats && <Skeleton className="h-28 rounded-2xl" />}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {cards.length > 0 && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
          {cards.map((card) => (
            <div
              key={card.label}
              className={card.accent ? 'rounded-2xl border border-danger/30 bg-red-50 p-5' : 'rounded-2xl border border-line bg-white p-5'}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sand text-brand-800">
                <Icon name={card.icon} size={18} />
              </span>
              <p className="mt-3 font-display text-2xl">{card.value}</p>
              <p className="text-xs text-mute">{card.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg">Pedidos recientes</h2>
            <Link to="/admin/pedidos" className="text-sm font-medium text-brand-800 hover:underline">
              Ver todos
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {orders?.slice(0, 5).map((order) => (
              <li key={order.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <Link to={`/admin/pedidos/${order.id}`} className="text-sm font-semibold hover:underline">
                    {order.orderNumber}
                  </Link>
                  <p className="text-xs text-mute">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm tabular-nums">{formatCurrency(order.grandTotal)}</span>
                  <Badge tone={orderStatusTone(order.status)}>{ORDER_STATUS_LABEL[order.status]}</Badge>
                </div>
              </li>
            ))}
            {orders && orders.length === 0 && <li className="py-4 text-sm text-mute">Sin pedidos.</li>}
          </ul>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg">Reservas recientes</h2>
            <Link to="/admin/reservas" className="text-sm font-medium text-brand-800 hover:underline">
              Ver todas
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {reservations?.slice(0, 5).map((reservation) => (
              <li key={reservation.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-semibold">
                    {reservation.name} · {reservation.partySize} pers.
                  </p>
                  <p className="text-xs text-mute">{formatDate(reservation.date)} a las {reservation.time}</p>
                </div>
                <Badge tone={reservationStatusTone(reservation.status)}>
                  {RESERVATION_STATUS_LABEL[reservation.status]}
                </Badge>
              </li>
            ))}
            {reservations && reservations.length === 0 && <li className="py-4 text-sm text-mute">Sin reservas.</li>}
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-line bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg">Última actividad</h2>
          <Link to="/admin/auditoria" className="text-sm font-medium text-brand-800 hover:underline">
            Ver auditoría
          </Link>
        </div>
        <ul className="divide-y divide-line">
          {audit?.slice(0, 5).map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <span className="font-semibold">{entry.action}</span>
              <span className="text-mute">{entry.target}</span>
              <span className="text-xs text-mute">{formatDateTime(entry.createdAt)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}