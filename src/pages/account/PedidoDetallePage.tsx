import { Link, useParams } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useOrder } from '@/hooks/queries'
import { formatCurrency, formatDateTime } from '@/lib/format'
import {
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
  orderStatusTone,
  paymentMethodLabel,
  paymentStatusTone,
} from '@/lib/status'

export function PedidoDetallePage() {
  const { id = '' } = useParams<{ id: string }>()
  const { data: order, isLoading, isError, refetch } = useOrder(id)
  useDocumentMeta({ title: order ? `Pedido ${order.orderNumber}` : 'Pedido' })

  if (isLoading) return <LoadingState label="Cargando pedido…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  if (!order) {
    return (
      <EmptyState
        icon="package"
        title="Pedido no encontrado"
        description="El pedido que buscas no existe o pertenece a otra cuenta."
        action={
          <Link to="/cuenta/pedidos">
            <Button variant="outline">Volver a mis pedidos</Button>
          </Link>
        }
      />
    )
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl">Pedido {order.orderNumber}</h1>
          <p className="mt-1 text-sm text-mute">{formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <Badge tone={orderStatusTone(order.status)}>{ORDER_STATUS_LABEL[order.status]}</Badge>
          <Badge tone={paymentStatusTone(order.paymentStatus)}>
            {PAYMENT_STATUS_LABEL[order.paymentStatus]}
          </Badge>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-white p-6">
        <h2 className="text-lg">Productos</h2>
        <ul className="mt-4 divide-y divide-line">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.nameSnapshot}</p>
                <p className="text-xs text-mute">
                  {item.skuSnapshot} · {item.quantity} × {formatCurrency(item.unitPrice)}
                </p>
              </div>
              <p className="text-sm font-semibold tabular-nums">{formatCurrency(item.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-line pt-4">
          <div className="flex justify-between text-sm">
            <dt className="text-mute">Subtotal</dt>
            <dd className="tabular-nums">{formatCurrency(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-sm">
            <dt className="text-mute">Envío</dt>
            <dd className="tabular-nums">
              {order.shippingTotal === 0 ? 'Gratis' : formatCurrency(order.shippingTotal)}
            </dd>
          </div>
          <div className="flex justify-between text-sm">
            <dt className="text-mute">IGV (18%)</dt>
            <dd className="tabular-nums">{formatCurrency(order.taxTotal)}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatCurrency(order.grandTotal)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {order.shippingAddress && (
          <div className="rounded-2xl border border-line bg-white p-6">
            <p className="text-sm font-semibold">Dirección de entrega</p>
            <p className="mt-2 text-sm text-ink-soft">
              {order.shippingAddress.fullName}
              <br />
              {order.shippingAddress.street}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.region}
            </p>
          </div>
        )}
        <div className="rounded-2xl border border-line bg-white p-6">
          <p className="text-sm font-semibold">Método de pago</p>
          <p className="mt-2 text-sm text-ink-soft">{paymentMethodLabel(order.paymentMethod)}</p>
          <div className="mt-3">
            <Badge tone={paymentStatusTone(order.paymentStatus)}>
              {PAYMENT_STATUS_LABEL[order.paymentStatus]}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  )
}