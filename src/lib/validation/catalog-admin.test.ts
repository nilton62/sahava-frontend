import { describe, expect, it } from 'vitest'
import {
  adjustSchema,
  categorySchema,
  priceSchema,
  productSchema,
  trackingSchema,
} from './catalog-admin'

const validProduct = {
  name: 'Café Gourmet',
  sku: 'CAFE-001',
  slug: 'cafe-gourmet-1kg',
  categoryId: 'cat-cafe',
  shortDescription: 'Café de especialidad peruano.',
  description: 'Café de especialidad calificado con 85 puntos SCA, taza dulce y cuerpo sedoso.',
  origin: 'Lonya Grande, Amazonas',
  weight: '1 kg',
  featured: false,
  active: true,
  seoTitle: 'Café Gourmet | Sahava',
  seoDescription: 'Café peruano de especialidad.',
  images: [],
  attributes: [],
}

describe('productSchema', () => {
  it('acepta un producto válido', () => {
    const result = productSchema.safeParse(validProduct)
    expect(result.success).toBe(true)
  })

  it('rechaza un slug con mayúsculas o espacios', () => {
    const result = productSchema.safeParse({ ...validProduct, slug: 'Café Gourmet' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes('slug'))).toBe(true)
    }
  })

  it('rechaza sku menor a 3 caracteres', () => {
    const result = productSchema.safeParse({ ...validProduct, sku: 'ab' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes('sku'))).toBe(true)
    }
  })

  it('aplicar defaults de imágenes y atributos vacíos', () => {
    const result = productSchema.safeParse(validProduct)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.images).toEqual([])
      expect(result.data.attributes).toEqual([])
    }
  })

  it('acepta un producto con precio regular', () => {
    const result = productSchema.safeParse({ ...validProduct, regularAmount: 45 })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.regularAmount).toBe(45)
    }
  })

  it('acepta un producto con precio regular y de oferta', () => {
    const result = productSchema.safeParse({ ...validProduct, regularAmount: 45, saleAmount: 35 })
    expect(result.success).toBe(true)
  })

  it('rechaza precio de oferta mayor al regular', () => {
    const result = productSchema.safeParse({ ...validProduct, regularAmount: 30, saleAmount: 50 })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes('saleAmount'))).toBe(true)
    }
  })

  it('acepta precio de oferta igual al regular', () => {
    const result = productSchema.safeParse({ ...validProduct, regularAmount: 45, saleAmount: 45 })
    expect(result.success).toBe(true)
  })

  it('acepta moneda USD', () => {
    const result = productSchema.safeParse({ ...validProduct, currency: 'USD', regularAmount: 12 })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.currency).toBe('USD')
    }
  })

  it('aplica defaults de inventario', () => {
    const result = productSchema.safeParse(validProduct)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.trackInventory).toBe(true)
      expect(result.data.lowStockThreshold).toBe(5)
    }
  })

  it('acepta stock inicial cero', () => {
    const result = productSchema.safeParse({ ...validProduct, trackInventory: true, stockQuantity: 0 })
    expect(result.success).toBe(true)
  })

  it('rechaza stock inicial negativo', () => {
    const result = productSchema.safeParse({ ...validProduct, trackInventory: true, stockQuantity: -1 })
    expect(result.success).toBe(false)
  })

  it('rechaza umbral negativo', () => {
    const result = productSchema.safeParse({ ...validProduct, lowStockThreshold: -1 })
    expect(result.success).toBe(false)
  })
})

describe('categorySchema', () => {
  const base = {
    name: 'Café',
    slug: 'cafe',
    shortDescription: 'Café de especialidad peruano.',
    description: 'Cafés de especialidad peruanos en grano, molido y presentaciones para todos los paladares.',
    seoTitle: 'Café de especialidad peruano | Sahava',
    seoDescription: 'Café de especialidad peruano.',
  }

  it('acepta una categoría válida con sortOrder', () => {
    const result = categorySchema.safeParse({ ...base, sortOrder: 1 })
    expect(result.success).toBe(true)
    expect(result.data?.sortOrder).toBe(1)
  })

  it('convierte sortOrder numérico en string (z.coerce)', () => {
    const result = categorySchema.safeParse({ ...base, sortOrder: '3' })
    expect(result.success).toBe(true)
    expect(result.data?.sortOrder).toBe(3)
  })

  it('rechaza slug inválido', () => {
    const result = categorySchema.safeParse({ ...base, slug: 'cafe gourmet' })
    expect(result.success).toBe(false)
  })

  it('rechaza sortOrder negativo', () => {
    const result = categorySchema.safeParse({ ...base, sortOrder: -1 })
    expect(result.success).toBe(false)
  })
})

describe('priceSchema', () => {
  it('acepta solo precio regular', () => {
    const result = priceSchema.safeParse({
      productId: 'prod-1',
      currency: 'PEN',
      regularAmount: 45,
      active: true,
    })
    expect(result.success).toBe(true)
  })

  it('rechaza precio de oferta mayor al regular', () => {
    const result = priceSchema.safeParse({
      productId: 'prod-1',
      currency: 'USD',
      regularAmount: 10,
      saleAmount: 12,
      active: true,
    })
    expect(result.success).toBe(false)
  })

  it('rechaza precio regular negativo', () => {
    const result = priceSchema.safeParse({
      productId: 'prod-1',
      currency: 'PEN',
      regularAmount: -1,
      active: true,
    })
    expect(result.success).toBe(false)
  })

  it('acepta oferta igual al regular', () => {
    const result = priceSchema.safeParse({
      productId: 'prod-1',
      currency: 'PEN',
      regularAmount: 20,
      saleAmount: 20,
      active: true,
    })
    expect(result.success).toBe(true)
  })
})

describe('adjustSchema', () => {
  it('acepta ingreso positivo', () => {
    const result = adjustSchema.safeParse({ type: 'in', delta: 5, reason: 'compra a proveedor' })
    expect(result.success).toBe(true)
  })

  it('acepta salida con delta positivo', () => {
    const result = adjustSchema.safeParse({ type: 'out', delta: 2, reason: 'merma de producción' })
    expect(result.success).toBe(true)
  })

  it('rechaza delta cero o negativo', () => {
    expect(adjustSchema.safeParse({ type: 'in', delta: 0, reason: 'prueba' }).success).toBe(false)
    expect(adjustSchema.safeParse({ type: 'in', delta: -3, reason: 'prueba' }).success).toBe(false)
  })

  it('rechaza motivo muy corto', () => {
    const result = adjustSchema.safeParse({ type: 'in', delta: 1, reason: 'a' })
    expect(result.success).toBe(false)
  })

  it('rechaza delta no entero', () => {
    const result = adjustSchema.safeParse({ type: 'in', delta: 2.5, reason: 'compra' })
    expect(result.success).toBe(false)
  })
})

describe('trackingSchema', () => {
  it('acepta track con umbral', () => {
    const result = trackingSchema.safeParse({ track: true, threshold: 8 })
    expect(result.success).toBe(true)
  })

  it('rechaza umbral negativo', () => {
    const result = trackingSchema.safeParse({ track: true, threshold: -1 })
    expect(result.success).toBe(false)
  })

  it('acepta umbral cero', () => {
    const result = trackingSchema.safeParse({ track: false, threshold: 0 })
    expect(result.success).toBe(true)
  })
})