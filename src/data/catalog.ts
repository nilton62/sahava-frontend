import { supabase } from '@/lib/supabase/client'
import type { DbCategory, DbProductJoined, DbProductPrice } from '@/lib/supabase/types'
import type {
  Category,
  Currency,
  Product,
  ProductAttribute,
  ProductImage,
  ProductPrice,
} from '@/lib/types'

const productSelect = `*,
  categories (id, slug, name, sort_order),
  product_images (id, url, alt, sort_order),
  product_prices (id, currency, regular_amount, sale_amount, starts_at, ends_at, active)`

function asRecord(value: unknown): Record<string, unknown> {
  return value != null && typeof value === 'object'
    ? (value as Record<string, unknown>)
    : {}
}

function mapCategory(row: DbCategory): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description ?? '',
    description: row.description ?? '',
    imageAlt: row.name,
    seoTitle: row.seo_title ?? '',
    seoDescription: row.seo_description ?? '',
    sortOrder: row.sort_order,
    active: row.active,
  }
}

function mapImage(row: {
  id: string
  url: string
  alt: string | null
  sort_order: number
}): ProductImage {
  return { id: row.id, url: row.url, alt: row.alt ?? '', sortOrder: row.sort_order }
}

function mapPrice(row: DbProductPrice): ProductPrice {
  const currency: Currency = row.currency === 'USD' ? 'USD' : 'PEN'
  return {
    id: row.id,
    currency,
    regularAmount: Number(row.regular_amount),
    saleAmount: row.sale_amount == null ? null : Number(row.sale_amount),
    startsAt: row.starts_at,
    endsAt: row.ends_at,
  }
}

function parseAttributes(value: unknown): ProductAttribute[] {
  return Object.entries(asRecord(value)).map(([name, attributeValue]) => ({
    id: name,
    name,
    value: String(attributeValue),
  }))
}

function mapProduct(row: DbProductJoined): Product {
  const attributes = asRecord(row.attributes)
  const weight = attributes['weight'] != null ? String(attributes['weight']) : ''
  const priceRow =
    row.product_prices?.find((price) => price.currency === 'PEN') ??
    row.product_prices?.[0] ??
    null
  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description ?? '',
    description: row.description ?? '',
    categoryId: row.category_id,
    active: row.active,
    featured: row.featured,
    images: (row.product_images ?? [])
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(mapImage),
    price: priceRow ? mapPrice(priceRow) : null,
    attributes: parseAttributes(row.attributes),
    origin: row.origin ?? '',
    weight,
    seoTitle: row.seo_title ?? '',
    seoDescription: row.seo_description ?? '',
  }
}

export async function listCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapCategory)
}

export async function listAllCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapCategory)
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapCategory(data) : undefined
}

export async function listProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select(productSelect)
    .eq('active', true)
    .order('name', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapProduct)
}

export async function listAllProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select(productSelect)
    .order('name', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapProduct)
}

export async function listFeaturedProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select(productSelect)
    .eq('active', true)
    .eq('featured', true)
    .order('name', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapProduct)
}

export async function listProductsByCategory(categorySlug: string): Promise<Product[]> {
  const category = await getCategoryBySlug(categorySlug)
  if (!category) return []
  const { data, error } = await supabase
    .from('products')
    .select(productSelect)
    .eq('active', true)
    .eq('category_id', category.id)
    .order('name', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapProduct)
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const { data, error } = await supabase
    .from('products')
    .select(productSelect)
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapProduct(data) : undefined
}

export type CategoryInput = Pick<
  Category,
  'slug' | 'name' | 'shortDescription' | 'description' | 'seoTitle' | 'seoDescription'
> & { sortOrder?: number }

export async function createCategory(input: CategoryInput): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert({
      slug: input.slug,
      name: input.name,
      short_description: input.shortDescription,
      description: input.description,
      seo_title: input.seoTitle,
      seo_description: input.seoDescription,
      sort_order: input.sortOrder ?? 0,
      active: true,
    })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return mapCategory(data)
}

export async function updateCategory(input: Category): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .update({
      slug: input.slug,
      name: input.name,
      short_description: input.shortDescription,
      description: input.description,
      seo_title: input.seoTitle,
      seo_description: input.seoDescription,
      sort_order: input.sortOrder,
    })
    .eq('id', input.id)
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return mapCategory(data)
}

export async function setCategoryActive(id: string, active: boolean): Promise<void> {
  const { error } = await supabase.from('categories').update({ active }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase.rpc('catalog_admin_delete_category', { p_category_id: id })
  if (error) throw new Error(error.message)
}

export type ProductInput = Pick<
  Product,
  | 'sku'
  | 'slug'
  | 'name'
  | 'shortDescription'
  | 'description'
  | 'categoryId'
  | 'featured'
  | 'active'
  | 'origin'
  | 'weight'
  | 'seoTitle'
  | 'seoDescription'
> & {
  attributes?: Array<{ name: string; value: string }>
}

function attributesToJson(attributes: Array<{ name: string; value: string }>, weight: string): Record<string, unknown> {
  const json: Record<string, unknown> = {}
  for (const attribute of attributes) json[attribute.name] = attribute.value
  if (weight) json['weight'] = weight
  return json
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .insert({
      sku: input.sku,
      slug: input.slug,
      name: input.name,
      short_description: input.shortDescription,
      description: input.description,
      category_id: input.categoryId,
      featured: input.featured,
      active: input.active,
      origin: input.origin || null,
      attributes: attributesToJson(input.attributes ?? [], input.weight),
      seo_title: input.seoTitle,
      seo_description: input.seoDescription,
    })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return mapProduct({ ...data, categories: null, product_images: [], product_prices: [] })
}

export async function updateProduct(input: ProductInput & { id: string }): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .update({
      sku: input.sku,
      slug: input.slug,
      name: input.name,
      short_description: input.shortDescription,
      description: input.description,
      category_id: input.categoryId,
      featured: input.featured,
      active: input.active,
      origin: input.origin || null,
      attributes: attributesToJson(input.attributes ?? [], input.weight),
      seo_title: input.seoTitle,
      seo_description: input.seoDescription,
    })
    .eq('id', input.id)
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return mapProduct({ ...data, categories: null, product_images: [], product_prices: [] })
}

export async function toggleProductActive(id: string): Promise<Product[]> {
  const { data: current, error: readError } = await supabase
    .from('products')
    .select('active')
    .eq('id', id)
    .maybeSingle()
  if (readError) throw new Error(readError.message)
  const { error } = await supabase
    .from('products')
    .update({ active: current ? !current.active : true })
    .eq('id', id)
  if (error) throw new Error(error.message)
  return listAllProducts()
}

export type DeleteProductResult = 'archived' | 'deleted'

export async function deleteProduct(id: string): Promise<DeleteProductResult> {
  const { data, error } = await supabase.rpc('catalog_admin_delete_product', {
    p_product_id: id,
  })
  if (error) throw new Error(error.message)
  return (data as DeleteProductResult) ?? 'archived'
}

export interface PriceInput {
  priceId: string | null
  productId: string
  currency: Currency
  regularAmount: number
  saleAmount: number | null
  startsAt: string | null
  endsAt: string | null
  active: boolean
}

export async function upsertPrice(input: PriceInput): Promise<void> {
  const { error } = await supabase.rpc('catalog_admin_upsert_price', {
    p_price_id: input.priceId,
    p_product_id: input.productId,
    p_currency: input.currency,
    p_regular_amount: input.regularAmount,
    p_sale_amount: input.saleAmount,
    p_starts_at: input.startsAt,
    p_ends_at: input.endsAt,
    p_active: input.active,
  })
  if (error) throw new Error(error.message)
}

export async function deletePrice(id: string): Promise<void> {
  const { error } = await supabase.rpc('catalog_admin_delete_price', { p_price_id: id })
  if (error) throw new Error(error.message)
}

export interface ProductImageInput {
  url: string
  alt: string
}

export async function setProductImages(productId: string, images: ProductImageInput[]): Promise<void> {
  const { error } = await supabase.rpc('catalog_admin_set_product_images', {
    p_product_id: productId,
    p_images: images.map((image) => ({ url: image.url, alt: image.alt })),
  })
  if (error) throw new Error(error.message)
}