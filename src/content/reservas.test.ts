import { describe, expect, it } from 'vitest'
import { RESERVAS } from '@/content/reservas'

const filled = (value: string) => value.trim().length > 0

describe('RESERVAS content', () => {
  it('tiene el hero completo con CTA y ancla', () => {
    expect(filled(RESERVAS.hero.kicker)).toBe(true)
    expect(filled(RESERVAS.hero.title)).toBe(true)
    expect(filled(RESERVAS.hero.emphasis)).toBe(true)
    expect(filled(RESERVAS.hero.intro)).toBe(true)
    expect(filled(RESERVAS.hero.image)).toBe(true)
    expect(filled(RESERVAS.hero.imageAlt)).toBe(true)
    expect(RESERVAS.hero.ctaTarget).toBe('#reservar')
    expect(filled(RESERVAS.hero.microcopy)).toBe(true)
  })

  it('tiene marquee con diferenciales', () => {
    expect(RESERVAS.marquee.length).toBeGreaterThan(0)
    for (const item of RESERVAS.marquee) {
      expect(filled(item)).toBe(true)
    }
  })

  it('tiene sección ritual con imagen', () => {
    expect(filled(RESERVAS.ritual.title)).toBe(true)
    expect(filled(RESERVAS.ritual.emphasis)).toBe(true)
    expect(filled(RESERVAS.ritual.body)).toBe(true)
    expect(filled(RESERVAS.ritual.image)).toBe(true)
    expect(filled(RESERVAS.ritual.imageAlt)).toBe(true)
  })

  it('tiene al menos 4 beneficios con ícono y texto', () => {
    expect(RESERVAS.benefits.items.length).toBeGreaterThanOrEqual(4)
    for (const item of RESERVAS.benefits.items) {
      expect(filled(item.icon)).toBe(true)
      expect(filled(item.title)).toBe(true)
      expect(filled(item.text)).toBe(true)
    }
  })

  it('tiene historia y galería de experiencia', () => {
    expect(filled(RESERVAS.story.body)).toBe(true)
    expect(filled(RESERVAS.story.image)).toBe(true)
    expect(RESERVAS.imagine.gallery.length).toBeGreaterThanOrEqual(2)
    for (const item of RESERVAS.imagine.gallery) {
      expect(filled(item.image)).toBe(true)
      expect(filled(item.alt)).toBe(true)
    }
  })

  it('tiene sección de urgencia', () => {
    expect(filled(RESERVAS.urgency.kicker)).toBe(true)
    expect(filled(RESERVAS.urgency.body)).toBe(true)
  })

  it('no contiene placeholders pendientes', () => {
    const serialized = JSON.stringify(RESERVAS)
    expect(serialized).not.toMatch(/\b(TODO|FIXME)\b/)
    expect(serialized).not.toMatch(/lorem ipsum/i)
  })
})
