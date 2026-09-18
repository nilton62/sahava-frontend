import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Form'
import { Icon } from '@/components/ui/Icon'
import { Modal } from '@/components/ui/Modal'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useAllOrders, useOrder } from '@/hooks/queries'
import {
  cancelOrder,
  confirmOrder,
  logContactAttempt,
  registerOfflinePayment,
  updateOrderStatus,
} from '@/data/account'
import { formatCurrency, formatDateTime } from '@/lib/format'
import {
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
  nextOrderStatuses,
  orderStatusTone,
  paymentMethodLabel,
  paymentStatusTone,
} from '@/lib/status'
import { useToast } from '@/state/toast-context'
import type { Order, OrderStatusId, PaymentMethod } from '@/lib/types'
import { cn } from '@/lib/utils'

const SLA_HOURS = 2

function hoursSince(value: string): number {
  return (Date.now() - new Date(value).getTime()) / 3_600_000
}

function whatsappHref(order: Order): string | null {
  const phone = (order.contactPhone || order.shippingAddress?.phone || '').replace(/\D/g, '')
  if (!phone) return null
  const message = encodeURIComponent(
    `Hola ${order.contactName || ''}, te escribimos de Sahava por tu pedido ${order.orderNumber}.`,
  )
  return `https://wa.me/${phone}?text=${message}`
}

function phoneHref(order: Order): string | null {
  const phone = (order.contactPhone || order.shippingAddress?.phone || '').replace(/\s/g, '')
  return phone ? `tel:${phone}` : null
}

export function AdminPedidosPage() {
  const { orderId } = useParams()
  if (orderId) return <AdminPedidoDetalle orderId={orderId} />
  return <AdminPedidosLista />
}

function AdminPedidosLista() {
  useDocumentMeta({ title: 'Pedidos · Admin' })
  const { data: orders, isLoading, isError, refetch } = useAllOrders()
  const [term, setTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const sorted = useMemo(() => {
    return [...(orders ?? [])].sort((a, b) => {
      const aPending = a.status === 'pending' ? 0 : 1
      const bPending = b.status === 'pending' ? 0 : 1
      if (aPending !== bPending) return aPending - bPending
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [orders])

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase()
    return sorted.filter((order) => {
      const matchesTerm =
        !query ||
        [order.orderNumber, order.contactName, order.contactPhone, order.items.map((item) => item.nameSnapshot).join(' ')]
          .join(' ')
          .toLowerCase()
          .includes(query)
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter
      return matchesTerm && matchesStatus
    })
  }, [sorted, term, statusFilter])

  const pendingCount = (orders ?? []).filter((order) => order.status === 'pending').length

  if (isLoading) return <LoadingState label="Cargando pedidos…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs flex-1">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-mute">
            <Icon name="search" size={16} />
          </span>
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Buscar por n.° de pedido, cliente, teléfono, ítem…"
            className="w-full rounded-xl border border-line bg-white py-2.5 pr-3 pl-9 text-sm outline-none transition-colors focus:border-brand-800"
          />
        </div>
        <Select className="w-auto" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">Todos los estados</option>
          {Object.entries(ORDER_STATUS_LABEL).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </Select>
        {pendingCount > 0 && <Badge tone="warning">{pendingCount} por confirmar</Badge>}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="package" title="Sin pedidos" description="No se encontraron pedidos con esos filtros." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-mute uppercase">
                <th className="px-4 py-3">Pedido</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Pago</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((order) => {
                const late = order.status === 'pending' && hoursSince(order.createdAt) > SLA_HOURS
                return (
                  <tr key={order.id} className={cn(order.status === 'pending' && 'bg-amber-50/40')}>
                    <td className="px-4 py-3 font-semibold">
                      <span className="flex items-center gap-2">
                        {order.orderNumber}
                        {late && <Badge tone="danger">SLA</Badge>}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p>{order.contactName || '—'}</p>
                      <p className="text-xs text-mute">{order.contactPhone}</p>
                    </td>
                    <td className="px-4 py-3 text-mute">{formatDateTime(order.createdAt)}</td>
                    <td className="px-4 py-3 tabular-nums">{formatCurrency(order.grandTotal, order.currency)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={paymentStatusTone(order.paymentStatus)}>{PAYMENT_STATUS_LABEL[order.paymentStatus]}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={orderStatusTone(order.status)}>{ORDER_STATUS_LABEL[order.status]}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/pedidos/${order.id}`}
                        className="inline-flex items-center gap-1 text-brand-700 hover:underline"
                      >
                        Ver <Icon name="arrow-right" size={14} />
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function AdminPedidoDetalle({ orderId }: { orderId: string }) {
  useDocumentMeta({ title: 'Detalle de pedido · Admin' })
  const navigate = useNavigate()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { data: order, isLoading, isError, refetch } = useOrder(orderId)
  const [busy, setBusy] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [method, setMethod] = useState<PaymentMethod>('yape')
  const [amount, setAmount] = useState('')
  const [reference, setReference] = useState('')
  const [reason, setReason] = useState('')

  if (isLoading)
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48 rounded-lg" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    )
  if (isError || !order) return <ErrorState onRetry={() => refetch()} />

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['orders'] }).then(() => refetch())

  const previous = order.status
  const next = nextOrderStatuses(previous).filter(
    (status) => status !== 'cancelled' && !(previous === 'pending' && status === 'confirmed'),
  )
  const wa = whatsappHref(order)
  const tel = phoneHref(order)
  const isLate = previous === 'pending' && hoursSince(order.createdAt) > SLA_HOURS

  const onStatusChange = async (status: OrderStatusId) => {
    setBusy(true)
    try {
      await updateOrderStatus(order.id, status)
      await refresh()
      toast({ title: 'Estado actualizado', message: `${order.orderNumber} → ${ORDER_STATUS_LABEL[status]}`, tone: 'success' })
    } catch (error) {
      toast({ title: 'Error', message: error instanceof Error ? error.message : 'Intentalo de nuevo.', tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const onContact = async (channel: 'whatsapp' | 'llamada') => {
    await logContactAttempt(order.id, channel).catch(() => undefined)
    await refresh()
  }

  const onConfirm = async () => {
    setBusy(true)
    try {
      await confirmOrder(order.id)
      await refresh()
      toast({ title: 'Pedido confirmado', message: order.orderNumber, tone: 'success' })
    } catch (error) {
      toast({ title: 'No se pudo confirmar', message: error instanceof Error ? error.message : 'Intentalo de nuevo.', tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const onRegisterPayment = async () => {
    const parsed = Number(amount)
    if (!Number.isFinite(parsed) || parsed < 0) {
      toast({ title: 'Monto inválido', tone: 'error' })
      return
    }
    setBusy(true)
    try {
      await registerOfflinePayment(order.id, method, parsed, reference)
      await refresh()
      setPaymentOpen(false)
      toast({ title: 'Pago registrado', message: `${order.orderNumber} · ${formatCurrency(parsed, order.currency)}`, tone: 'success' })
    } catch (error) {
      toast({ title: 'No se pudo registrar el pago', message: error instanceof Error ? error.message : 'Intentalo de nuevo.', tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const onCancel = async () => {
    setBusy(true)
    try {
      await cancelOrder(order.id, reason)
      await refresh()
      setCancelOpen(false)
      toast({ title: 'Pedido cancelado', message: order.orderNumber, tone: 'info' })
    } catch (error) {
      toast({ title: 'No se pudo cancelar', message: error instanceof Error ? error.message : 'Intentalo de nuevo.', tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => navigate('/admin/pedidos')}>
            <Icon name="arrow-left" size={16} />
            Volver
          </Button>
          <h1 className="text-2xl">{order.orderNumber}</h1>
          <Badge tone={orderStatusTone(order.status)}>{ORDER_STATUS_LABEL[order.status]}</Badge>
          <Badge tone={paymentStatusTone(order.paymentStatus)}>{PAYMENT_STATUS_LABEL[order.paymentStatus]}</Badge>
          {isLate && <Badge tone="danger">Fuera de SLA</Badge>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" onClick={() => void onContact('whatsapp')}>
              <Button variant="outline" size="sm">
                <Icon name="phone" size={16} />
                WhatsApp
              </Button>
            </a>
          )}
          {tel && (
            <a href={tel} onClick={() => void onContact('llamada')}>
              <Button variant="outline" size="sm">
                <Icon name="phone" size={16} />
                Llamar
              </Button>
            </a>
          )}
          {previous === 'pending' && (
            <Button variant="primary" size="sm" loading={busy} onClick={() => void onConfirm()}>
              <Icon name="check" size={16} />
              Confirmar pedido
            </Button>
          )}
          {order.paymentStatus !== 'paid' && previous !== 'cancelled' && (
            <Button
              variant="accent"
              size="sm"
              onClick={() => {
                setAmount(String(order.grandTotal))
                setPaymentOpen(true)
              }}
            >
              <Icon name="credit-card" size={16} />
              Registrar pago
            </Button>
          )}
          {['pending', 'confirmed', 'processing'].includes(previous) && (
            <Button variant="danger" size="sm" onClick={() => setCancelOpen(true)}>
              Cancelar
            </Button>
          )}
        </div>
      </div>

      {next.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-white p-4">
          <span className="text-sm text-mute">Avanzar estado:</span>
          {next.map((status) => (
            <Button key={status} variant="outline" size="sm" disabled={busy} onClick={() => void onStatusChange(status)}>
              Marcar: {ORDER_STATUS_LABEL[status]}
            </Button>
          ))}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="mb-4 text-lg">Ítems</h2>
          <ul className="divide-y divide-line">
            {order.items.map((item, index) => (
              <li key={`${item.skuSnapshot}-${index}`} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium">{item.nameSnapshot}</p>
                  <p className="text-xs text-mute">
                    {item.skuSnapshot} · {item.quantity} × {formatCurrency(item.unitPrice, order.currency)}
                  </p>
                </div>
                <span className="tabular-nums">{formatCurrency(item.lineTotal, order.currency)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-mute">Subtotal</dt>
              <dd className="tabular-nums">{formatCurrency(order.subtotal, order.currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-mute">Envío</dt>
              <dd className="tabular-nums">{formatCurrency(order.shippingTotal, order.currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-mute">IGV (18%)</dt>
              <dd className="tabular-nums">{formatCurrency(order.taxTotal, order.currency)}</dd>
            </div>
            {order.discountTotal > 0 && (
              <div className="flex justify-between">
                <dt className="text-mute">Descuento</dt>
                <dd className="tabular-nums">−{formatCurrency(order.discountTotal, order.currency)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-2 font-display text-lg">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatCurrency(order.grandTotal, order.currency)}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="mb-4 text-lg">Cliente y pago</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-mute">Cliente</dt>
              <dd>{order.contactName || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-mute">Email</dt>
              <dd>{order.contactEmail || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-mute">Teléfono</dt>
              <dd>{order.contactPhone || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-mute">Método de pago</dt>
              <dd>{paymentMethodLabel(order.paymentMethod)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-mute">Intentos de contacto</dt>
              <dd>
                {order.contactAttempts}
                {order.lastContactAt ? ` · últ. ${formatDateTime(order.lastContactAt)}` : ''}
              </dd>
            </div>
            {order.confirmedAt && (
              <div className="flex justify-between gap-3">
                <dt className="text-mute">Confirmado</dt>
                <dd>{formatDateTime(order.confirmedAt)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <dt className="text-mute">Creado</dt>
              <dd>{formatDateTime(order.createdAt)}</dd>
            </div>
          </dl>
          {order.shippingAddress && (
            <>
              <h3 className="mt-6 mb-2 text-sm font-semibold">Entrega</h3>
              <div className="rounded-xl bg-sand p-4 text-sm">
                <p className="font-medium">{order.shippingAddress.fullName}</p>
                <p className="text-mute">{order.shippingAddress.street}</p>
                <p className="text-mute">
                  {order.shippingAddress.city}, {order.shippingAddress.region} · {order.shippingAddress.postalCode}
                </p>
                <p className="text-mute">{order.shippingAddress.phone}</p>
              </div>
            </>
          )}
          {order.notes && (
            <>
              <h3 className="mt-6 mb-2 text-sm font-semibold">Notas del cliente</h3>
              <p className="rounded-xl bg-amber-50 p-4 text-sm">{order.notes}</p>
            </>
          )}
          {order.cancellationReason && (
            <>
              <h3 className="mt-6 mb-2 text-sm font-semibold">Motivo de cancelación</h3>
              <p className="rounded-xl bg-red-50 p-4 text-sm text-danger">{order.cancellationReason}</p>
            </>
          )}
        </section>
      </div>

      <Modal open={paymentOpen} onClose={() => setPaymentOpen(false)} title={`Registrar pago · ${order.orderNumber}`}>
        <div className="grid gap-4">
          <Field label="Método de pago">
            <Select value={method} onChange={(event) => setMethod(event.target.value as PaymentMethod)}>
              {Object.entries(PAYMENT_METHOD_LABEL).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Monto cobrado">
            <Input type="number" min={0} step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} />
          </Field>
          <Field label="Referencia (opcional)" hint="N.° de operación, voucher o nota interna.">
            <Input value={reference} onChange={(event) => setReference(event.target.value)} />
          </Field>
          <p className="rounded-lg bg-amber-50 p-3 text-xs text-warning">
            El pago se registra internamente; no hay pasarela ni cobro en la web.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setPaymentOpen(false)}>
              Cancelar
            </Button>
            <Button variant="accent" loading={busy} onClick={() => void onRegisterPayment()}>
              Registrar pago
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title={`Cancelar ${order.orderNumber}`} size="sm">
        <div className="grid gap-4">
          <Field label="Motivo (opcional)">
            <Textarea rows={3} value={reason} onChange={(event) => setReason(event.target.value)} />
          </Field>
          <p className="rounded-lg bg-red-50 p-3 text-xs text-danger">
            Se liberará el stock reservado por este pedido.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setCancelOpen(false)}>
              Volver
            </Button>
            <Button variant="danger" loading={busy} onClick={() => void onCancel()}>
              Cancelar pedido
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}