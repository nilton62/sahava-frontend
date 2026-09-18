import { beforeEach, describe, expect, it, vi } from 'vitest'

const supabaseMock = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(),
  auth: { getUser: vi.fn() },
}))

vi.mock('@/lib/supabase/client', () => ({ supabase: supabaseMock }))

import {
  cancelOrder,
  confirmOrder,
  createOrder,
  logContactAttempt,
  registerOfflinePayment,
} from './account'
import type { CartItem, Product } from '@/lib/types'

const orderRow = {
  id: 'o1',
  order_number: 'SAH-000001',
  customer_id: 'u1',
  status: 'pending',
  payment_status: 'pending',
  fulfillment_status: 'pending',
  currency: 'PEN',
  subtotal: 100,
  discount_total: 0,
  shipping_total: 15,
  tax_total: 18,
  grand_total: 133,
  idempotency_key: null,
  shipping_address_id: null,
  notes: null,
  contact_name: 'Juan',
  contact_email: 'juan@correo.com',
  contact_phone: '+51999888777',
  shipping_address: null,
  confirmed_at: null,
  confirmed_by: null,
  contact_attempts: 0,
  last_contact_at: null,
  cancellation_reason: null,
  created_at: '2026-01-01T00:00:00.000Z',
  order_items: [],
  addresses: null,
  payments: null,
}

function builder() {
  const q = {
    select: () => q,
    eq: () => q,
    order: () => Promise.resolve({ data: [orderRow], error: null }),
    maybeSingle: () => Promise.resolve({ data: orderRow, error: null }),
  }
  return q
}

const cartItem = {
  product: { id: 'prod-1' } as unknown as Product,
  quantity: 2,
} as CartItem

describe('account · flujo manual de pedidos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    supabaseMock.from.mockImplementation(() => builder())
    supabaseMock.auth.getUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    supabaseMock.rpc.mockResolvedValue({ data: { id: 'o1' }, error: null })
  })

  it('createOrder envía contacto/entrega y no datos de pago', async () => {
    await createOrder({
      items: [cartItem],
      contactName: 'Juan',
      contactEmail: 'juan@correo.com',
      contactPhone: '+51999888777',
      shippingAddress: {
        id: 'checkout-address',
        fullName: 'Juan',
        street: 'Av. Siempre Viva 123',
        city: 'Lima',
        region: 'Lima',
        postalCode: '15001',
        phone: '+51999888777',
        isDefault: false,
      },
      idempotencyKey: 'key-1',
    })

    expect(supabaseMock.rpc).toHaveBeenCalledWith('create_order', {
      p_items: [{ product_id: 'prod-1', quantity: 2 }],
      p_currency: 'PEN',
      p_contact_name: 'Juan',
      p_contact_email: 'juan@correo.com',
      p_contact_phone: '+51999888777',
      p_shipping_address: {
        id: 'checkout-address',
        fullName: 'Juan',
        street: 'Av. Siempre Viva 123',
        city: 'Lima',
        region: 'Lima',
        postalCode: '15001',
        phone: '+51999888777',
        isDefault: false,
      },
      p_notes: null,
      p_idempotency_key: 'key-1',
    })
    const params = supabaseMock.rpc.mock.calls[0][1]
    expect(params).not.toHaveProperty('p_customer_id')
    expect(params).not.toHaveProperty('p_payment_method')
    expect(params).not.toHaveProperty('p_shipping_total')
    expect(params).not.toHaveProperty('p_tax_total')
  })

  it('confirmOrder llama al RPC de confirmación', async () => {
    await confirmOrder('o1')
    expect(supabaseMock.rpc).toHaveBeenCalledWith('admin_confirm_order', { p_order_id: 'o1' })
  })

  it('registerOfflinePayment registra método/monto/referencia', async () => {
    await registerOfflinePayment('o1', 'yape', 133, 'op-123')
    expect(supabaseMock.rpc).toHaveBeenCalledWith('admin_register_offline_payment', {
      p_order_id: 'o1',
      p_method: 'yape',
      p_amount: 133,
      p_reference: 'op-123',
    })
  })

  it('cancelOrder envía el motivo', async () => {
    await cancelOrder('o1', 'cliente desistió')
    expect(supabaseMock.rpc).toHaveBeenCalledWith('admin_cancel_order', {
      p_order_id: 'o1',
      p_reason: 'cliente desistió',
    })
  })

  it('logContactAttempt registra el canal', async () => {
    await logContactAttempt('o1', 'whatsapp')
    expect(supabaseMock.rpc).toHaveBeenCalledWith('admin_log_contact_attempt', {
      p_order_id: 'o1',
      p_channel: 'whatsapp',
      p_result: 'contactado',
    })
  })

  it('propaga el error del RPC', async () => {
    supabaseMock.rpc.mockResolvedValue({ data: null, error: { message: 'ACCESO_DENEGADO' } })
    await expect(confirmOrder('o1')).rejects.toThrow('ACCESO_DENEGADO')
  })
})