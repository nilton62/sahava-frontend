import { supabase } from '@/lib/supabase/client'
import type { DbAuditJoined, DbInventoryJoined, DbPriceJoined } from '@/lib/supabase/types'
import type {
  AuditLogEntry,
  ContactRequest,
  Customer,
  Currency,
  InventoryEntry,
  NotificationsBadgeCount,
  PriceRecord,
  StockMovement,
} from '@/lib/types'

function mapInventory(row: DbInventoryJoined): InventoryEntry {
  return {
    productId: row.product_id,
    sku: row.products?.sku ?? '',
    productName: row.products?.name ?? '',
    trackInventory: row.track_inventory,
    stockQuantity: row.stock_quantity,
    reservedQuantity: row.reserved_quantity,
    lowStockThreshold: row.low_stock_threshold,
  }
}

export async function listInventory(): Promise<InventoryEntry[]> {
  const { data, error } = await supabase
    .from('inventory')
    .select('*, products (sku, name)')
  if (error) throw new Error(error.message)
  return (data ?? [])
    .map(mapInventory)
    .sort((a, b) => a.productName.localeCompare(b.productName, 'es'))
}

export async function adjustInventory(
  productId: string,
  delta: number,
  reason: string,
): Promise<InventoryEntry[]> {
  const { error } = await supabase.rpc('catalog_admin_adjust_inventory', {
    p_product_id: productId,
    p_delta: delta,
    p_reason: reason,
    p_movement_type: 'adjustment',
  })
  if (error) throw new Error(error.message)
  return listInventory()
}

export async function setInventoryTracking(
  productId: string,
  track: boolean,
  lowStockThreshold?: number,
): Promise<InventoryEntry[]> {
  const { error } = await supabase.rpc('catalog_admin_set_inventory_tracking', {
    p_product_id: productId,
    p_track: track,
    p_low_stock_threshold: lowStockThreshold ?? null,
  })
  if (error) throw new Error(error.message)
  return listInventory()
}

export async function setStockQuantity(
  productId: string,
  newQuantity: number,
  reason: string,
): Promise<InventoryEntry[]> {
  const { error } = await supabase.rpc('catalog_admin_set_stock_quantity', {
    p_product_id: productId,
    p_new_quantity: newQuantity,
    p_reason: reason,
  })
  if (error) throw new Error(error.message)
  return listInventory()
}

export async function registerInventory(
  productId: string,
  initialStock: number,
  threshold: number,
  track: boolean,
): Promise<InventoryEntry[]> {
  const { error } = await supabase.rpc('catalog_admin_register_inventory', {
    p_product_id: productId,
    p_initial_stock: initialStock,
    p_low_stock_threshold: threshold,
    p_track: track,
  })
  if (error) throw new Error(error.message)
  return listInventory()
}

export async function listStockMovements(productId: string): Promise<StockMovement[]> {
  const { data, error } = await supabase
    .from('stock_movements')
    .select('id, movement_type, quantity_delta, reason, reference_type, created_at')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => ({
    id: row.id,
    type: row.movement_type,
    delta: row.quantity_delta,
    reason: row.reason ?? '',
    reference: row.reference_type ?? '',
    createdAt: row.created_at,
  }))
}

function mapPrice(row: DbPriceJoined): PriceRecord {
  const currency: Currency = row.currency === 'USD' ? 'USD' : 'PEN'
  return {
    id: row.id,
    productId: row.product_id,
    sku: row.products?.sku ?? '',
    productName: row.products?.name ?? '',
    currency,
    regularAmount: Number(row.regular_amount),
    saleAmount: row.sale_amount == null ? null : Number(row.sale_amount),
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    active: row.active,
  }
}

export async function listPrices(): Promise<PriceRecord[]> {
  const { data, error } = await supabase
    .from('product_prices')
    .select('*, products (sku, name)')
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapPrice).sort((a, b) => a.productName.localeCompare(b.productName, 'es'))
}

export async function listCustomers(): Promise<Customer[]> {
  const [profilesResult, ordersResult] = await Promise.all([
    supabase.from('profiles').select('id, email, full_name, phone, created_at'),
    supabase.from('orders').select('customer_id, grand_total'),
  ])
  if (profilesResult.error) throw new Error(profilesResult.error.message)
  if (ordersResult.error) throw new Error(ordersResult.error.message)

  const stats = new Map<string, { orders: number; spent: number }>()
  for (const order of ordersResult.data ?? []) {
    const current = stats.get(order.customer_id) ?? { orders: 0, spent: 0 }
    current.orders += 1
    current.spent += Number(order.grand_total)
    stats.set(order.customer_id, current)
  }

  return (profilesResult.data ?? [])
    .map((profile): Customer => {
      const customerStats = stats.get(profile.id)
      return {
        id: profile.id,
        fullName: profile.full_name ?? '',
        email: profile.email,
        phone: profile.phone ?? '',
        ordersCount: customerStats?.orders ?? 0,
        totalSpent: customerStats?.spent ?? 0,
        status: customerStats && customerStats.orders > 0 ? 'active' : 'inactive',
        createdAt: profile.created_at,
      }
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function listAuditLogs(): Promise<AuditLogEntry[]> {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*, profiles (email)')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map((row: DbAuditJoined): AuditLogEntry => ({
    id: row.id,
    action: row.action,
    actor: row.profiles?.email ?? '—',
    target: `${row.entity_type}:${row.entity_id ?? ''}`,
    details: JSON.stringify(row.metadata),
    createdAt: row.created_at,
  }))
}

export async function listContactRequests(): Promise<ContactRequest[]> {
  const { data, error } = await supabase
    .from('contact_requests')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map((row): ContactRequest => {
    const status: ContactRequest['status'] =
      row.status === 'in_progress'
        ? 'in_progress'
        : row.status === 'new'
          ? 'new'
          : 'resolved'
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      subject: row.subject ?? '',
      message: row.message,
      status,
      createdAt: row.created_at,
    }
  })
}

export async function getNotificationsBadgeCount(): Promise<NotificationsBadgeCount> {
  const [orders, reservations, contacts] = await Promise.all([
    supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .in('status', ['pending', 'confirmed']),
    supabase
      .from('reservations')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'requested'),
    supabase
      .from('contact_requests')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'new'),
  ])
  return {
    orders: orders.count ?? 0,
    reservations: reservations.count ?? 0,
    contacts: contacts.count ?? 0,
  }
}

export interface DashboardStats {
  revenue: number
  ordersCount: number
  reservationsCount: number
  customersCount: number
  lowStockCount: number
  pendingContacts: number
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [inventoryResult, customersResult, ordersResult, reservationsResult, contactsResult] =
    await Promise.all([
      supabase.from('inventory').select('track_inventory, stock_quantity, low_stock_threshold'),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('grand_total'),
      supabase.from('reservations').select('id', { count: 'exact', head: true }),
      supabase.from('contact_requests').select('status'),
    ])

  const inventory = inventoryResult.data ?? []
  const lowStockCount = inventory.filter(
    (entry) => entry.track_inventory && entry.stock_quantity <= entry.low_stock_threshold,
  ).length
  const revenue = (ordersResult.data ?? []).reduce(
    (sum, order) => sum + Number(order.grand_total),
    0,
  )
  const pendingContacts = (contactsResult.data ?? []).filter(
    (contact) => contact.status === 'new',
  ).length

  return {
    revenue,
    ordersCount: ordersResult.data?.length ?? 0,
    reservationsCount: reservationsResult.count ?? 0,
    customersCount: customersResult.count ?? 0,
    lowStockCount,
    pendingContacts,
  }
}