import type { BadgeTone } from '@/components/ui/Badge'
import type {
  OrderStatusId,
  PaymentMethod,
  PaymentStatusId,
  ReservationStatusId,
} from '@/lib/types'

export const ORDER_STATUS_LABEL: Record<OrderStatusId, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmado',
  processing: 'En preparación',
  shipped: 'En camino',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatusId, string> = {
  pending: 'Pago pendiente',
  authorized: 'Autorizado',
  paid: 'Pagado',
  failed: 'Pago fallido',
  partially_refunded: 'Reembolso parcial',
  refunded: 'Reembolsado',
}

export const RESERVATION_STATUS_LABEL: Record<ReservationStatusId, string> = {
  requested: 'Solicitada',
  confirmed: 'Confirmada',
  attended: 'Atendida',
  rejected: 'Rechazada',
  cancelled: 'Cancelada',
  no_show: 'No asistió',
}

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  yape: 'Yape',
  plin: 'Plin',
  transferencia: 'Transferencia bancaria',
  efectivo: 'Efectivo',
  otro: 'Otro',
}

export function paymentMethodLabel(method: PaymentMethod | null): string {
  if (!method) return 'Por coordinar'
  return PAYMENT_METHOD_LABEL[method]
}

export function orderStatusTone(status: OrderStatusId): BadgeTone {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'confirmed':
    case 'processing':
      return 'info'
    case 'shipped':
      return 'brand'
    case 'delivered':
      return 'success'
    case 'cancelled':
      return 'danger'
  }
}

export function paymentStatusTone(status: PaymentStatusId): BadgeTone {
  switch (status) {
    case 'paid':
      return 'success'
    case 'pending':
    case 'authorized':
      return 'warning'
    case 'failed':
    case 'refunded':
    case 'partially_refunded':
      return 'danger'
  }
}

export function reservationStatusTone(status: ReservationStatusId): BadgeTone {
  switch (status) {
    case 'requested':
      return 'warning'
    case 'confirmed':
      return 'info'
    case 'attended':
      return 'success'
    case 'rejected':
    case 'cancelled':
    case 'no_show':
      return 'danger'
  }
}

export const ORDER_STATUS_FLOW: OrderStatusId[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
]

export function nextOrderStatuses(current: OrderStatusId): OrderStatusId[] {
  const cancellable: OrderStatusId[] = ['pending', 'confirmed', 'processing']
  const candidates: OrderStatusId[] = []
  const index = ORDER_STATUS_FLOW.indexOf(current)
  if (index >= 0 && index < ORDER_STATUS_FLOW.length - 1) {
    candidates.push(ORDER_STATUS_FLOW[index + 1])
  }
  if (cancellable.includes(current)) {
    candidates.push('cancelled')
  }
  return candidates
}