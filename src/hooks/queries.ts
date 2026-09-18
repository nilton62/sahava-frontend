import { useQuery } from '@tanstack/react-query'
import {
  getCategoryBySlug,
  getProductBySlug,
  listCategories,
  listAllCategories,
  listFeaturedProducts,
  listProducts,
  listProductsByCategory,
  listAllProducts,
} from '@/data/catalog'
import { listAllPageSections, listFaqs, listPageSections, listTestimonials } from '@/data/content'
import {
  getOrderById,
  getOrderByNumber,
  getProfile,
  listAddresses,
  listAllOrders,
  listMyOrders,
  listReservations,
} from '@/data/account'
import {
  getDashboardStats,
  getNotificationsBadgeCount,
  listAuditLogs,
  listContactRequests,
  listCustomers,
  listInventory,
  listPrices,
  listStockMovements,
} from '@/data/admin'

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: listCategories })
}

export function useAllCategories() {
  return useQuery({ queryKey: ['categories', 'all'], queryFn: listAllCategories })
}

export function useProducts() {
  return useQuery({ queryKey: ['products'], queryFn: listProducts })
}

export function useAllProducts() {
  return useQuery({ queryKey: ['products', 'all'], queryFn: listAllProducts })
}

export function useFeaturedProducts() {
  return useQuery({ queryKey: ['products', 'featured'], queryFn: listFeaturedProducts })
}

export function useProductsByCategory(categorySlug: string) {
  return useQuery({
    queryKey: ['products', 'category', categorySlug],
    queryFn: () => listProductsByCategory(categorySlug),
  })
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['products', 'slug', slug],
    queryFn: () => getProductBySlug(slug),
  })
}

export function useCategory(slug: string) {
  return useQuery({
    queryKey: ['categories', 'slug', slug],
    queryFn: () => getCategoryBySlug(slug),
  })
}

export function useTestimonials() {
  return useQuery({ queryKey: ['testimonials'], queryFn: listTestimonials })
}

export function useFaqs() {
  return useQuery({ queryKey: ['faqs'], queryFn: listFaqs })
}

export function usePageSections(pageKey: string) {
  return useQuery({
    queryKey: ['pages', pageKey],
    queryFn: () => listPageSections(pageKey),
  })
}

export function useAllPageSections() {
  return useQuery({ queryKey: ['pages', 'all'], queryFn: listAllPageSections })
}

export function useProfile() {
  return useQuery({ queryKey: ['profile'], queryFn: getProfile })
}

export function useAddresses() {
  return useQuery({ queryKey: ['addresses'], queryFn: listAddresses })
}

export function useMyOrders() {
  return useQuery({ queryKey: ['orders', 'mine'], queryFn: listMyOrders })
}

export function useAllOrders() {
  return useQuery({ queryKey: ['orders', 'all'], queryFn: listAllOrders })
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ['orders', id],
    queryFn: () => getOrderById(id),
  })
}

export function useOrderByNumber(orderNumber: string) {
  return useQuery({
    queryKey: ['orders', 'number', orderNumber],
    queryFn: () => getOrderByNumber(orderNumber),
  })
}

export function useReservations(includeAll = false) {
  return useQuery({
    queryKey: ['reservations', includeAll],
    queryFn: () => listReservations(includeAll),
  })
}

export function useInventory() {
  return useQuery({ queryKey: ['inventory'], queryFn: listInventory })
}

export function usePrices() {
  return useQuery({ queryKey: ['prices'], queryFn: listPrices })
}

export function useStockMovements(productId: string) {
  return useQuery({
    queryKey: ['stock-movements', productId],
    queryFn: () => listStockMovements(productId),
    enabled: productId.length > 0,
  })
}

export function useCustomers() {
  return useQuery({ queryKey: ['customers'], queryFn: listCustomers })
}

export function useAuditLogs() {
  return useQuery({ queryKey: ['audit'], queryFn: listAuditLogs })
}

export function useContactRequests() {
  return useQuery({ queryKey: ['contacts'], queryFn: listContactRequests })
}

export function useDashboardStats() {
  return useQuery({ queryKey: ['dashboard'], queryFn: getDashboardStats })
}

export function useNotificationsBadgeCount() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: getNotificationsBadgeCount,
  })
}