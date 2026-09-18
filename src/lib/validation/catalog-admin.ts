import { z } from 'zod'

export const productSchema = z
  .object({
    name: z.string().min(3, 'Ingresa el nombre'),
    sku: z.string().min(3, 'Ingresa el SKU'),
    slug: z
      .string()
      .min(3, 'Ingresa el slug')
      .regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones'),
    categoryId: z.string().min(1, 'Elegí una categoría'),
    shortDescription: z.string().min(5, 'Ingresa una descripción breve'),
    description: z.string().min(10, 'Ingresa una descripción completa'),
    origin: z.string().min(2, 'Ingresa el origen'),
    weight: z.string().min(1, 'Ingresa el peso'),
    featured: z.boolean(),
    active: z.boolean(),
    seoTitle: z.string().min(5, 'Ingresa el título SEO'),
    seoDescription: z.string().min(5, 'Ingresa la descripción SEO'),
    images: z
      .array(z.object({ url: z.string().min(1, 'URL'), alt: z.string() }))
      .default([]),
    attributes: z
      .array(
        z.object({
          name: z.string().min(1, 'Nombre'),
          value: z.string().min(1, 'Valor'),
        }),
      )
      .default([]),
    currency: z.enum(['PEN', 'USD']).default('PEN'),
    regularAmount: z.coerce.number().min(0, 'El precio no puede ser negativo').optional(),
    saleAmount: z.coerce.number().min(0, 'El precio no puede ser negativo').optional(),
    trackInventory: z.boolean().default(true),
    stockQuantity: z.coerce.number().int('Número entero').min(0, 'No puede ser negativo').optional(),
    lowStockThreshold: z.coerce.number().int('Número entero').min(0, 'No puede ser negativo').default(5),
  })
  .refine(
    (values) => values.saleAmount == null || values.regularAmount == null || values.saleAmount <= values.regularAmount,
    { path: ['saleAmount'], message: 'El precio de oferta debe ser menor o igual al regular' },
  )

export const categorySchema = z.object({
  name: z.string().min(2, 'Ingresa el nombre'),
  slug: z
    .string()
    .min(2, 'Ingresa el slug')
    .regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones'),
  shortDescription: z.string().min(5, 'Ingresa una descripción breve'),
  description: z.string().min(10, 'Ingresa la descripción completa'),
  seoTitle: z.string().min(5, 'Ingresa el título SEO'),
  seoDescription: z.string().min(5, 'Ingresa la descripción SEO'),
  sortOrder: z.coerce.number().int('Ingresa un número entero').min(0, 'No puede ser negativo'),
})

export const priceSchema = z
  .object({
    productId: z.string().min(1, 'Elegí un producto'),
    currency: z.enum(['PEN', 'USD']),
    regularAmount: z.coerce.number().min(0, 'El precio no puede ser negativo'),
    saleAmount: z.coerce.number().min(0, 'El precio no puede ser negativo').optional(),
    startsAt: z.string().optional(),
    endsAt: z.string().optional(),
    active: z.boolean(),
  })
  .refine((values) => values.saleAmount == null || values.saleAmount <= values.regularAmount, {
    path: ['saleAmount'],
    message: 'El precio de oferta debe ser menor o igual al regular',
  })

export const adjustSchema = z.object({
  type: z.enum(['in', 'out']),
  delta: z.coerce.number().int('Ingresa un número entero').positive('Debe ser mayor a 0'),
  reason: z.string().min(3, 'Indicá el motivo del movimiento'),
})

export const trackingSchema = z.object({
  track: z.boolean(),
  threshold: z.coerce.number().int('Número entero').min(0, 'No puede ser negativo'),
})

export const setStockSchema = z.object({
  quantity: z.coerce.number().int('Número entero').min(0, 'No puede ser negativo'),
  reason: z.string().min(3, 'Indicá el motivo del ajuste'),
})

export const registerInventorySchema = z.object({
  productId: z.string().min(1, 'Elegí un producto'),
  quantity: z.coerce.number().int('Número entero').min(0, 'No puede ser negativo'),
  threshold: z.coerce.number().int('Número entero').min(0, 'No puede ser negativo'),
  track: z.boolean(),
})