import { mockProducts } from '@/mocks/catalog'
import type {
  AuditLogEntry,
  Customer,
  InventoryEntry,
  PriceRecord,
} from '@/lib/types'

export const mockInventory: InventoryEntry[] = mockProducts.map((product, index) => ({
  productId: product.id,
  sku: product.sku,
  productName: product.name,
  trackInventory: product.sku.startsWith('CACAO-004') === false,
  stockQuantity: [24, 12, 6, 40, 8, 33, 15, 52, 18, 9, 4, 21][index] ?? 10,
  reservedQuantity: [2, 0, 1, 3, 0, 1, 0, 4, 1, 0, 1, 2][index] ?? 0,
  lowStockThreshold: 10,
}))

export const mockPrices: PriceRecord[] = mockProducts.map((product) => ({
  id: product.price?.id ?? `pr-${product.id}`,
  productId: product.id,
  sku: product.sku,
  productName: product.name,
  currency: product.price?.currency ?? 'PEN',
  regularAmount: product.price?.regularAmount ?? 0,
  saleAmount: product.price?.saleAmount ?? null,
  startsAt: product.price?.startsAt ?? null,
  endsAt: product.price?.endsAt ?? null,
  active: true,
}))

export const mockCustomers: Customer[] = [
  {
    id: 'usr-demo',
    fullName: 'María Fernanda Díaz',
    email: 'maria.demo@sahava.pe',
    phone: '+51 987 654 321',
    ordersCount: 3,
    totalSpent: 486,
    status: 'active',
    createdAt: '2025-03-10T09:00:00.000Z',
  },
  {
    id: 'usr-002',
    fullName: 'Jorge Alvarado',
    email: 'jorge.alvarado@example.com',
    phone: '+51 999 111 222',
    ordersCount: 5,
    totalSpent: 1240,
    status: 'active',
    createdAt: '2025-06-18T14:20:00.000Z',
  },
  {
    id: 'usr-003',
    fullName: 'Lucía Torres',
    email: 'lucia.torres@example.com',
    phone: '+51 988 333 444',
    ordersCount: 2,
    totalSpent: 310,
    status: 'active',
    createdAt: '2025-08-02T10:05:00.000Z',
  },
  {
    id: 'usr-004',
    fullName: 'Carlos Mendoza',
    email: 'carlos.mendoza@example.com',
    phone: '+51 977 555 666',
    ordersCount: 1,
    totalSpent: 89,
    status: 'inactive',
    createdAt: '2026-01-15T16:40:00.000Z',
  },
  {
    id: 'usr-005',
    fullName: 'Ana Rosales',
    email: 'ana.rosales@example.com',
    phone: '+51 966 777 888',
    ordersCount: 4,
    totalSpent: 720,
    status: 'active',
    createdAt: '2026-04-21T11:30:00.000Z',
  },
]

export const mockAuditLogs: AuditLogEntry[] = [
  {
    id: 'log-001',
    action: 'order.status_update',
    actor: 'maria.demo@sahava.pe',
    target: 'SHV-100458',
    details: 'Estado actualizado de processing a delivered',
    createdAt: '2026-09-08T17:42:00.000Z',
  },
  {
    id: 'log-002',
    action: 'inventory.adjust',
    actor: 'maria.demo@sahava.pe',
    target: 'CACAO-002',
    details: 'Movimiento de salida -4 unidades',
    createdAt: '2026-09-07T12:15:00.000Z',
  },
  {
    id: 'log-003',
    action: 'price.update',
    actor: 'maria.demo@sahava.pe',
    target: 'CAFE-001',
    details: 'Precio de oferta actualizado a S/ 38.00',
    createdAt: '2026-09-05T09:30:00.000Z',
  },
  {
    id: 'log-004',
    action: 'reservation.status_update',
    actor: 'maria.demo@sahava.pe',
    target: 'res-001',
    details: 'Reserva confirmada para el 20/09/2026',
    createdAt: '2026-09-03T18:20:00.000Z',
  },
  {
    id: 'log-005',
    action: 'product.publish',
    actor: 'maria.demo@sahava.pe',
    target: 'KIT-001',
    details: 'Producto publicado',
    createdAt: '2026-09-01T08:00:00.000Z',
  },
]
