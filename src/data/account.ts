import { supabase } from '@/lib/supabase/client'
import type {
  DbAddress,
  DbOrderItem,
  DbOrderJoined,
  DbReservation,
  DbReservationJoined,
  DbReservationSlot,
} from '@/lib/supabase/types'
import type {
  Address,
  CartItem,
  Currency,
  Order,
  OrderItemSnapshot,
  PaymentMethod,
  Profile,
  Reservation,
  ReservationStatusId,
} from '@/lib/types'

async function getCurrentUserId(): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user?.id ?? null
}

async function requireUserId(): Promise<string> {
  const userId = await getCurrentUserId()
  if (!userId) throw new Error('AUTH_REQUIRED')
  return userId
}

export async function getProfile(): Promise<Profile | null> {
  const userId = await getCurrentUserId()
  if (!userId) return null
  const { data: row, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  if (!row) return null
  const { data: roles, error: rolesError } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
  if (rolesError) throw new Error(rolesError.message)
  const role = roles?.[0]?.role ?? 'customer'
  return {
    id: row.id,
    fullName: row.full_name ?? '',
    email: row.email,
    phone: row.phone ?? '',
    role,
    createdAt: row.created_at,
  }
}

export async function updateProfile(input: Partial<Profile>): Promise<Profile> {
  const userId = await requireUserId()
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: input.fullName ?? undefined,
      phone: input.phone ?? undefined,
    })
    .eq('id', userId)
  if (error) throw new Error(error.message)
  const profile = await getProfile()
  if (!profile) throw new Error('PERFIL_NO_ENCONTRADO')
  return profile
}

function mapAddress(row: DbAddress): Address {
  return {
    id: row.id,
    fullName: row.recipient_name,
    street: row.line1,
    city: row.city,
    region: row.region ?? '',
    postalCode: row.postal_code ?? '',
    phone: row.phone ?? '',
    isDefault: row.is_default,
  }
}

export async function listAddresses(): Promise<Address[]> {
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapAddress)
}

export async function addAddress(input: Omit<Address, 'id'>): Promise<Address[]> {
  const userId = await requireUserId()
  if (input.isDefault) {
    const { error } = await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', userId)
    if (error) throw new Error(error.message)
  }
  const { error } = await supabase.from('addresses').insert({
    user_id: userId,
    recipient_name: input.fullName,
    phone: input.phone || null,
    line1: input.street,
    city: input.city,
    region: input.region || null,
    postal_code: input.postalCode || null,
    is_default: input.isDefault,
  })
  if (error) throw new Error(error.message)
  return listAddresses()
}

export async function updateAddress(input: Address): Promise<Address[]> {
  const userId = await requireUserId()
  if (input.isDefault) {
    const { error } = await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', userId)
    if (error) throw new Error(error.message)
  }
  const { error } = await supabase
    .from('addresses')
    .update({
      recipient_name: input.fullName,
      phone: input.phone || null,
      line1: input.street,
      city: input.city,
      region: input.region || null,
      postal_code: input.postalCode || null,
      is_default: input.isDefault,
    })
    .eq('id', input.id)
    .eq('user_id', userId)
  if (error) throw new Error(error.message)
  return listAddresses()
}

export async function removeAddress(id: string): Promise<Address[]> {
  const userId = await requireUserId()
  const { error } = await supabase.from('addresses').delete().eq('id', id).eq('user_id', userId)
  if (error) throw new Error(error.message)
  return listAddresses()
}

const orderSelect = `*,
  order_items (*),
  addresses!shipping_address_id (*),
  payments (provider, status)`

function mapOrderItem(row: DbOrderItem): OrderItemSnapshot {
  return {
    id: row.id,
    productId: row.product_id,
    skuSnapshot: row.sku_snapshot,
    nameSnapshot: row.name_snapshot,
    unitPrice: Number(row.unit_price),
    quantity: row.quantity,
    lineTotal: Number(row.line_total),
  }
}

function mapSnapshotAddress(value: Record<string, unknown> | null): Address | null {
  if (!value) return null
  return {
    id: 'order-snapshot',
    fullName: String(value.fullName ?? value.recipient_name ?? ''),
    street: String(value.street ?? value.line1 ?? ''),
    city: String(value.city ?? ''),
    region: String(value.region ?? ''),
    postalCode: String(value.postalCode ?? value.postal_code ?? ''),
    phone: String(value.phone ?? ''),
    isDefault: false,
  }
}

function mapOrder(row: DbOrderJoined): Order {
  const currency: Currency = row.currency === 'USD' ? 'USD' : 'PEN'
  const method = row.payments?.[0]?.method ?? null
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerId: row.customer_id,
    status: row.status,
    paymentStatus: row.payment_status,
    fulfillmentStatus: row.fulfillment_status,
    currency,
    subtotal: Number(row.subtotal),
    discountTotal: Number(row.discount_total),
    shippingTotal: Number(row.shipping_total),
    taxTotal: Number(row.tax_total),
    grandTotal: Number(row.grand_total),
    items: (row.order_items ?? []).map(mapOrderItem),
    shippingAddress: row.addresses?.[0]
      ? mapAddress(row.addresses[0])
      : mapSnapshotAddress(row.shipping_address),
    contactName: row.contact_name ?? '',
    contactEmail: row.contact_email ?? '',
    contactPhone: row.contact_phone ?? '',
    paymentMethod: (method as PaymentMethod | null) ?? null,
    notes: row.notes ?? '',
    confirmedAt: row.confirmed_at,
    contactAttempts: row.contact_attempts ?? 0,
    lastContactAt: row.last_contact_at,
    cancellationReason: row.cancellation_reason,
    createdAt: row.created_at,
  }
}

export interface CreateOrderInput {
  items: CartItem[]
  contactName: string
  contactEmail: string
  contactPhone: string
  shippingAddress: Address
  notes?: string
  idempotencyKey?: string
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  await requireUserId()
  const items = input.items.map((item) => ({
    product_id: item.product.id,
    quantity: item.quantity,
  }))

  const { data, error } = await supabase.rpc('create_order', {
    p_items: items,
    p_currency: 'PEN',
    p_contact_name: input.contactName,
    p_contact_email: input.contactEmail,
    p_contact_phone: input.contactPhone,
    p_shipping_address: input.shippingAddress,
    p_notes: input.notes || null,
    p_idempotency_key: input.idempotencyKey ?? null,
  })
  if (error) throw new Error(error.message)
  const order = await getOrderById(data.id)
  if (!order) throw new Error('ORDEN_NO_ENCONTRADA')
  return order
}

export async function confirmOrder(orderId: string): Promise<Order[]> {
  const { error } = await supabase.rpc('admin_confirm_order', { p_order_id: orderId })
  if (error) throw new Error(error.message)
  return listAllOrders()
}

export async function registerOfflinePayment(
  orderId: string,
  method: PaymentMethod,
  amount: number,
  reference?: string,
): Promise<Order[]> {
  const { error } = await supabase.rpc('admin_register_offline_payment', {
    p_order_id: orderId,
    p_method: method,
    p_amount: amount,
    p_reference: reference || null,
  })
  if (error) throw new Error(error.message)
  return listAllOrders()
}

export async function logContactAttempt(
  orderId: string,
  channel: 'whatsapp' | 'llamada',
  result = 'contactado',
): Promise<Order[]> {
  const { error } = await supabase.rpc('admin_log_contact_attempt', {
    p_order_id: orderId,
    p_channel: channel,
    p_result: result,
  })
  if (error) throw new Error(error.message)
  return listAllOrders()
}

export async function cancelOrder(orderId: string, reason: string): Promise<Order[]> {
  const { error } = await supabase.rpc('admin_cancel_order', {
    p_order_id: orderId,
    p_reason: reason || null,
  })
  if (error) throw new Error(error.message)
  return listAllOrders()
}

export async function listMyOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(orderSelect)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapOrder)
}

export async function listAllOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(orderSelect)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapOrder)
}

export async function updateOrderStatus(
  id: string,
  status: Order['status'],
): Promise<Order[]> {
  const { error } = await supabase.rpc('admin_update_order_status', {
    p_order_id: id,
    p_status: status,
  })
  if (error) throw new Error(error.message)
  return listAllOrders()
}

export async function getOrderById(id: string): Promise<Order | undefined> {
  const { data, error } = await supabase
    .from('orders')
    .select(orderSelect)
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapOrder(data) : undefined
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | undefined> {
  const { data, error } = await supabase
    .from('orders')
    .select(orderSelect)
    .eq('order_number', orderNumber)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapOrder(data) : undefined
}

function first<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

function mapReservation(row: DbReservationJoined): Reservation {
  const slot = first<DbReservationSlot>(row.reservation_slots)
  return {
    id: row.id,
    customerId: row.user_id,
    name: row.full_name,
    email: row.email,
    phone: row.phone,
    date: row.reserved_date,
    time: row.reserved_time.slice(0, 5),
    partySize: row.party_size,
    notes: row.notes ?? '',
    status: row.status,
    capacity: slot?.capacity ?? null,
    createdAt: row.created_at,
  }
}

export async function listReservations(includeAll = false): Promise<Reservation[]> {
  const query = supabase
    .from('reservations')
    .select('*, reservation_slots (id, title, capacity, starts_at)')
    .order('created_at', { ascending: false })
  const result = includeAll ? await query : await query.limit(100)
  if (result.error) throw new Error(result.error.message)
  return (result.data ?? []).map(mapReservation)
}

export interface CreateReservationInput {
  name: string
  email: string
  phone: string
  date: string
  time: string
  partySize: number
  notes: string
  capacity: number | null
  slotId?: string | null
}

export async function createReservation(
  input: CreateReservationInput,
): Promise<Reservation> {
  const userId = await requireUserId()
  const { data, error } = await supabase.rpc('create_reservation', {
    p_user_id: userId,
    p_slot_id: input.slotId ?? null,
    p_reserved_date: input.date,
    p_reserved_time: input.time,
    p_party_size: input.partySize,
    p_full_name: input.name,
    p_email: input.email,
    p_phone: input.phone,
    p_notes: input.notes || null,
  })
  if (error) throw new Error(error.message)
  return mapReservation({ ...(data as DbReservation), reservation_slots: null })
}

export async function updateReservationStatus(
  id: string,
  status: ReservationStatusId,
): Promise<Reservation[]> {
  const { error } = await supabase.rpc('admin_update_reservation_status', {
    p_reservation_id: id,
    p_status: status,
  })
  if (error) throw new Error(error.message)
  return listReservations(true)
}