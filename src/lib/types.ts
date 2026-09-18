export type Currency = 'PEN' | 'USD'

export type Role = 'customer' | 'staff' | 'admin'

export type OrderStatusId =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type PaymentStatusId =
  | 'pending'
  | 'authorized'
  | 'paid'
  | 'failed'
  | 'partially_refunded'
  | 'refunded'

export type FulfillmentStatusId = 'pending' | 'processing' | 'shipped' | 'delivered'

export type PaymentMethod = 'yape' | 'plin' | 'transferencia' | 'efectivo' | 'otro'

export type ReservationStatusId =
  | 'requested'
  | 'confirmed'
  | 'attended'
  | 'rejected'
  | 'cancelled'
  | 'no_show'

export interface Category {
  id: string
  slug: string
  name: string
  shortDescription: string
  description: string
  imageAlt: string
  seoTitle: string
  seoDescription: string
  sortOrder: number
  active: boolean
}

export interface ProductImage {
  id: string
  url: string
  alt: string
  sortOrder: number
}

export interface ProductAttribute {
  id: string
  name: string
  value: string
}

export interface ProductPrice {
  id: string
  currency: Currency
  regularAmount: number
  saleAmount: number | null
  startsAt: string | null
  endsAt: string | null
}

export interface Product {
  id: string
  sku: string
  slug: string
  name: string
  shortDescription: string
  description: string
  categoryId: string
  active: boolean
  featured: boolean
  images: ProductImage[]
  price: ProductPrice | null
  attributes: ProductAttribute[]
  origin: string
  weight: string
  seoTitle: string
  seoDescription: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface Address {
  id: string
  fullName: string
  street: string
  city: string
  region: string
  postalCode: string
  phone: string
  isDefault: boolean
}

export interface Profile {
  id: string
  fullName: string
  email: string
  phone: string
  role: Role
  createdAt: string
}

export interface OrderItemSnapshot {
  id: string
  productId: string | null
  skuSnapshot: string
  nameSnapshot: string
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface Order {
  id: string
  orderNumber: string
  customerId: string | null
  status: OrderStatusId
  paymentStatus: PaymentStatusId
  fulfillmentStatus: FulfillmentStatusId
  currency: Currency
  subtotal: number
  discountTotal: number
  shippingTotal: number
  taxTotal: number
  grandTotal: number
  items: OrderItemSnapshot[]
  shippingAddress: Address | null
  contactName: string
  contactEmail: string
  contactPhone: string
  paymentMethod: PaymentMethod | null
  notes: string
  confirmedAt: string | null
  contactAttempts: number
  lastContactAt: string | null
  cancellationReason: string | null
  createdAt: string
}

export interface Reservation {
  id: string
  customerId: string | null
  name: string
  email: string
  phone: string
  date: string
  time: string
  partySize: number
  notes: string
  status: ReservationStatusId
  capacity: number | null
  createdAt: string
}

export interface Testimonial {
  id: string
  author: string
  role: string
  quote: string
  rating: number
}

export interface FaqItem {
  id: string
  question: string
  answer: string
  category: string
}

export interface ContactRequest {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: 'new' | 'in_progress' | 'resolved'
  createdAt: string
}

export interface AuditLogEntry {
  id: string
  action: string
  actor: string
  target: string
  details: string
  createdAt: string
}

export interface InventoryEntry {
  productId: string
  sku: string
  productName: string
  trackInventory: boolean
  stockQuantity: number
  reservedQuantity: number
  lowStockThreshold: number
}

export interface Customer {
  id: string
  fullName: string
  email: string
  phone: string
  ordersCount: number
  totalSpent: number
  status: 'active' | 'inactive'
  createdAt: string
}

export interface PriceRecord {
  id: string
  productId: string
  sku: string
  productName: string
  currency: Currency
  regularAmount: number
  saleAmount: number | null
  startsAt: string | null
  endsAt: string | null
  active: boolean
}

export interface PageSection {
  id: string
  pageKey: string
  title: string
  body: string
  sortOrder: number
}

export interface NotificationsBadgeCount {
  orders: number
  reservations: number
  contacts: number
}

export interface StockMovement {
  id: string
  type: 'purchase' | 'sale' | 'reservation' | 'release' | 'adjustment' | 'return'
  delta: number
  reason: string
  reference: string
  createdAt: string
}