import { describe, expect, it } from 'vitest'
import { NOSOTROS } from '@/content/nosotros'

const filled = (value: string) => value.trim().length > 0

describe('NOSOTROS content', () => {
  it('tiene el hero completo', () => {
    expect(filled(NOSOTROS.hero.title)).toBe(true)
    expect(filled(NOSOTROS.hero.emphasis)).toBe(true)
    expect(filled(NOSOTROS.hero.intro)).toBe(true)
    expect(filled(NOSOTROS.hero.image)).toBe(true)
    expect(filled(NOSOTROS.hero.imageAlt)).toBe(true)
  })

  it('tiene marquee y origen con regiones y stats', () => {
    expect(NOSOTROS.marquee.length).toBeGreaterThan(0)
    expect(NOSOTROS.origin.regions).toHaveLength(2)
    expect(NOSOTROS.origin.stats).toHaveLength(4)
    for (const stat of NOSOTROS.origin.stats) {
      expect(filled(stat.value)).toBe(true)
      expect(filled(stat.label)).toBe(true)
    }
  })

  it('tiene 4 pasos de proceso, cada uno con arte', () => {
    expect(NOSOTROS.process.steps).toHaveLength(4)
    for (const step of NOSOTROS.process.steps) {
      expect(filled(step.index)).toBe(true)
      expect(filled(step.title)).toBe(true)
      expect(filled(step.text)).toBe(true)
      expect(filled(step.art)).toBe(true)
    }
  })

  it('tiene valores y dos CTA de visita', () => {
    expect(NOSOTROS.values.items.length).toBeGreaterThanOrEqual(3)
    expect(NOSOTROS.visit.cta).toHaveLength(2)
  })

  it('no contiene placeholders pendientes', () => {
    const serialized = JSON.stringify(NOSOTROS)
    expect(serialized).not.toMatch(/\b(TODO|FIXME)\b/)
    expect(serialized).not.toMatch(/lorem ipsum/i)
  })
})
