import type {
  FulfillmentStatusId,
  OrderStatusId,
  PaymentStatusId,
  ReservationStatusId,
} from '@/lib/types'

export interface DbProfile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  created_at: string
  updated_at: string
}

export interface DbUserRole {
  user_id: string
  role: 'customer' | 'staff' | 'admin'
}

export interface DbCategory {
  id: string
  slug: string
  name: string
  short_description: string | null
  description: string | null
  sort_order: number
  active: boolean
  seo_title: string | null
  seo_description: string | null
}

export interface DbProduct {
  id: string
  sku: string
  slug: string
  name: string
  short_description: string | null
  description: string | null
  origin: string | null
  attributes: Record<string, unknown>
  category_id: string
  active: boolean
  featured: boolean
  seo_title: string | null
  seo_description: string | null
}

export interface DbProductJoined extends DbProduct {
  categories: DbCategory | DbCategory[] | null
  product_images: DbProductImage[] | null
  product_prices: DbProductPrice[] | null
}

export interface DbProductPrice {
  id: string
  product_id: string
  currency: string
  regular_amount: number
  sale_amount: number | null
  starts_at: string
  ends_at: string | null
  active: boolean
}

export interface DbProductImage {
  id: string
  product_id: string
  url: string
  alt: string | null
  sort_order: number
}

export interface DbAddress {
  id: string
  user_id: string
  label: string
  recipient_name: string
  phone: string | null
  line1: string
  line2: string | null
  district: string | null
  city: string
  region: string | null
  postal_code: string | null
  country: string
  is_default: boolean
}

export interface DbOrder {
  id: string
  order_number: string
  customer_id: string
  status: OrderStatusId
  payment_status: PaymentStatusId
  fulfillment_status: FulfillmentStatusId
  currency: string
  subtotal: number
  discount_total: number
  shipping_total: number
  tax_total: number
  grand_total: number
  idempotency_key: string | null
  shipping_address_id: string | null
  notes: string | null
  contact_name: string | null
  contact_email: string | null
  contact_phone: string | null
  shipping_address: Record<string, unknown> | null
  confirmed_at: string | null
  confirmed_by: string | null
  contact_attempts: number
  last_contact_at: string | null
  cancellation_reason: string | null
  created_at: string
}

export interface DbOrderItem {
  id: string
  order_id: string
  product_id: string | null
  sku_snapshot: string
  name_snapshot: string
  unit_price: number
  quantity: number
  line_total: number
  currency: string
}

export interface DbPayment {
  id: string
  order_id: string
  provider: string
  status: PaymentStatusId
  amount: number
  currency: string
  method: string | null
  reference: string | null
  paid_at: string | null
  failed_at: string | null
}

export interface DbOrderJoined extends DbOrder {
  order_items: DbOrderItem[] | null
  addresses: DbAddress[] | null
  payments: DbPayment[] | null
}

export interface DbReservationSlot {
  id: string
  title: string
  starts_at: string
  ends_at: string | null
  capacity: number
  active: boolean
}

export interface DbReservation {
  id: string
  user_id: string | null
  slot_id: string | null
  reserved_date: string
  reserved_time: string
  party_size: number
  status: ReservationStatusId
  full_name: string
  email: string
  phone: string
  notes: string | null
  created_at: string
}

export interface DbReservationJoined extends DbReservation {
  reservation_slots: DbReservationSlot | DbReservationSlot[] | null
}

export interface DbPage {
  id: string
  slug: string
  title: string
  meta_description: string | null
  published: boolean
}

export interface DbPageSection {
  id: string
  page_id: string
  section_key: string
  title: string | null
  body: unknown
  sort_order: number
  active: boolean
}

export interface DbPageSectionJoined extends DbPageSection {
  pages: DbPage | DbPage[] | null
}

export interface DbTestimonial {
  id: string
  author: string
  role: string | null
  quote: string
  rating: number
  sort_order: number
  active: boolean
}

export interface DbFaq {
  id: string
  question: string
  answer: string
  category: string | null
  sort_order: number
  active: boolean
}

export interface DbContactRequest {
  id: string
  user_id: string | null
  name: string
  email: string
  phone: string | null
  subject: string | null
  message: string
  status: 'new' | 'in_progress' | 'resolved' | 'closed'
  created_at: string
}

export interface DbInventory {
  id: string
  product_id: string
  track_inventory: boolean
  stock_quantity: number
  reserved_quantity: number
  low_stock_threshold: number
}

export interface DbInventoryJoined extends DbInventory {
  products: { sku: string; name: string } | null
}

export interface DbPriceJoined extends DbProductPrice {
  products: { sku: string; name: string } | null
}

export interface DbAuditLog {
  id: string
  user_id: string | null
  action: string
  entity_type: string
  entity_id: string | null
  metadata: Record<string, unknown>
  created_at: string
}

export interface DbAuditJoined extends DbAuditLog {
  profiles: { email: string } | null
}

export interface DbStockMovement {
  id: string
  product_id: string
  movement_type: 'purchase' | 'sale' | 'reservation' | 'release' | 'adjustment' | 'return'
  quantity_delta: number
  reason: string | null
  reference_type: string | null
  reference_id: string | null
  user_id: string | null
  created_at: string
}