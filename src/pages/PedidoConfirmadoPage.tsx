import { Link, useParams } from 'react-router-dom'
import { Container } from '@/components/layout/Container'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { LoadingState, ErrorState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useOrderByNumber } from '@/hooks/queries'
import { formatCurrency, formatDate } from '@/lib/format'
import {
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
  orderStatusTone,
  paymentStatusTone,
} from '@/lib/status'

export function PedidoConfirmadoPage() {
  const { orderNumber = '' } = useParams<{ orderNumber: string }>()
  useDocumentMeta({
    title: `Pedido recibido ${orderNumber}`,
    description: 'Recibimos tu pedido; te contactaremos para confirmarlo.',
  })
  const { data: order, isLoading, isError, refetch } = useOrderByNumber(orderNumber)

  if (isLoading) {
    return (
      <Container className="py-20">
        <LoadingState label="Verificando tu pedido…" />
      </Container>
    )
  }

  if (isError || !order) {
    return (
      <Container className="py-16">
        <ErrorState
          title="No pudimos encontrar tu pedido"
          description="Puede que esta orden haya sido generada en otra sesión o navegador."
          onRetry={() => refetch()}
        />
      </Container>
    )
  }

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <div className="rounded-2xl border border-line bg-white p-8 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-success">
          <Icon name="check-circle" size={32} />
        </span>
        <h1 className="mt-4 text-3xl">¡Pedido recibido!</h1>
        <p className="mt-2 text-mute">
          Tu pedido <span className="font-semibold text-ink">{order.orderNumber}</span> quedó registrado. Un agente
          te contactará por WhatsApp o llamada al <span className="font-medium text-ink">{order.contactPhone || 'teléfono indicado'}</span> para
          confirmar la entrega y coordinar el pago.
        </p>
        <div className="mt-4 flex items-center justify-center gap-2">
          <Badge tone={orderStatusTone(order.status)}>{ORDER_STATUS_LABEL[order.status]}</Badge>
          <Badge tone={paymentStatusTone(order.paymentStatus)}>
            {PAYMENT_STATUS_LABEL[order.paymentStatus]}
          </Badge>
        </div>
        <p className="mt-4 text-xs text-mute">
          No se realizó ningún cobro en la web. El pago (Yape, Plin, transferencia o efectivo) se coordina con el
          agente al confirmar tu pedido.
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
          <h2 className="text-xl">Detalle del pedido</h2>
          <p className="text-sm text-mute">Creado el {formatDate(order.createdAt)}</p>
        </div>
        <ul className="divide-y divide-line">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sand text-brand-800">
                <Icon name="package" size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.nameSnapshot}</p>
                <p className="text-xs text-mute">
                  {item.quantity} × {formatCurrency(item.unitPrice)}
                </p>
              </div>
              <p className="text-sm font-semibold">{formatCurrency(item.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 pt-4">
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
          <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatCurrency(order.grandTotal)}</dd>
          </div>
        </dl>
      </div>

      {order.shippingAddress && (
        <div className="mt-4 rounded-2xl border border-line bg-white p-6">
          <p className="text-sm font-semibold">Dirección de entrega</p>
          <p className="mt-1 text-sm text-ink-soft">
            {order.shippingAddress.fullName}
            <br />
            {order.shippingAddress.street}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.region}
          </p>
        </div>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/tienda">
          <Button variant="accent" icon="arrow-right">
            Seguir comprando
          </Button>
        </Link>
        <Link to="/cuenta/pedidos">
          <Button variant="outline">Ver mis pedidos</Button>
        </Link>
      </div>
    </Container>
  )
}