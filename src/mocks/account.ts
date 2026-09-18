import type { Address, Order, Profile, Reservation } from '@/lib/types'

export const mockProfile: Profile = {
  id: 'usr-demo',
  fullName: 'María Fernanda Díaz',
  email: 'maria.demo@sahava.pe',
  phone: '+51 987 654 321',
  role: 'admin',
  createdAt: '2025-03-10T09:00:00.000Z',
}

export const seedAddresses: Address[] = [
  {
    id: 'addr-001',
    fullName: 'María Fernanda Díaz',
    street: 'Av. El Derby 254, Of. 1201, Surco',
    city: 'Lima',
    region: 'Lima',
    postalCode: '15023',
    phone: '+51 987 654 321',
    isDefault: true,
  },
  {
    id: 'addr-002',
    fullName: 'María Fernanda Díaz',
    street: 'Calle Los Claveles 108, La Planicie',
    city: 'Lima',
    region: 'Lima',
    postalCode: '15033',
    phone: '+51 987 654 321',
    isDefault: false,
  },
]

export const seedOrders: Order[] = [
  {
    id: 'ord-001',
    orderNumber: 'SHV-100458',
    customerId: 'usr-demo',
    status: 'delivered',
    paymentStatus: 'paid',
    fulfillmentStatus: 'delivered',
    currency: 'PEN',
    subtotal: 105,
    discountTotal: 0,
    shippingTotal: 0,
    taxTotal: 18.9,
    grandTotal: 123.9,
    items: [
      {
        id: 'oi-001',
        productId: 'prod-catuai',
        skuSnapshot: 'CAFE-001',
        nameSnapshot: 'Café Gourmet Catuai 85 pts · 1 kg',
        unitPrice: 38,
        quantity: 2,
        lineTotal: 76,
      },
      {
        id: 'oi-002',
        productId: 'prod-nibs',
        skuSnapshot: 'CACAO-002',
        nameSnapshot: 'Nibs de Cacao Orgánico · 250 g',
        unitPrice: 29,
        quantity: 1,
        lineTotal: 29,
      },
    ],
    shippingAddress: seedAddresses[0],
    contactName: 'María Fernanda Díaz',
    contactEmail: 'maria.demo@sahava.pe',
    contactPhone: '+51 987 654 321',
    paymentMethod: 'yape',
    notes: '',
    confirmedAt: '2026-08-22T16:45:00.000Z',
    contactAttempts: 1,
    lastContactAt: '2026-08-22T16:40:00.000Z',
    cancellationReason: null,
    createdAt: '2026-08-22T16:30:00.000Z',
  },
]

export const seedReservations: Reservation[] = [
  {
    id: 'res-001',
    customerId: 'usr-demo',
    name: 'María Fernanda Díaz',
    email: 'maria.demo@sahava.pe',
    phone: '+51 987 654 321',
    date: '2026-09-20',
    time: '10:30',
    partySize: 4,
    notes: 'Degustación de café de especialidad',
    status: 'confirmed',
    capacity: 8,
    createdAt: '2026-09-10T11:00:00.000Z',
  },
]