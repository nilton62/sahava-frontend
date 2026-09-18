import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useMyOrders } from '@/hooks/queries'
import { formatCurrency, formatDateTime } from '@/lib/format'
import {
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
  orderStatusTone,
  paymentStatusTone,
} from '@/lib/status'

export function MisPedidosPage() {
  useDocumentMeta({ title: 'Mis pedidos', description: 'Historial y estados de tus pedidos.' })
  const { data: orders, isLoading, isError, refetch } = useMyOrders()

  if (isLoading) return <LoadingState label="Cargando tus pedidos…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  if (!orders || orders.length === 0) {
    return (
      <EmptyState
        icon="package"
        title="Todavía no realizaste pedidos"
        description="Cuando compres café o cacao, tus pedidos aparecerán acá con su estado al día."
        action={
          <Link to="/tienda">
            <Button variant="accent" icon="arrow-right">Ir a la tienda</Button>
          </Link>
        }
      />
    )
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl">Mis pedidos</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <Link
            key={order.id}
            to={`/cuenta/pedidos/${order.id}`}
            className="block rounded-2xl border border-line bg-white p-5 transition-shadow hover:shadow-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{order.orderNumber}</p>
                <p className="text-sm text-mute">{formatDateTime(order.createdAt)}</p>
              </div>
              <p className="font-semibold tabular-nums">{formatCurrency(order.grandTotal)}</p>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone={orderStatusTone(order.status)}>{ORDER_STATUS_LABEL[order.status]}</Badge>
              <Badge tone={paymentStatusTone(order.paymentStatus)}>
                {PAYMENT_STATUS_LABEL[order.paymentStatus]}
              </Badge>
              <span className="ml-auto text-sm text-mute">
                {order.items.reduce((sum, item) => sum + item.quantity, 0)} producto(s)
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}