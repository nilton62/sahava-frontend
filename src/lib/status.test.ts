import { describe, expect, it } from 'vitest'
import { nextOrderStatuses, paymentMethodLabel } from './status'

describe('nextOrderStatuses', () => {
  it('pending puede confirmarse o cancelarse', () => {
    expect(nextOrderStatuses('pending')).toEqual(['confirmed', 'cancelled'])
  })

  it('processing avanza a shipped y puede cancelarse', () => {
    expect(nextOrderStatuses('processing')).toEqual(['shipped', 'cancelled'])
  })

  it('delivered es terminal', () => {
    expect(nextOrderStatuses('delivered')).toEqual([])
  })

  it('cancelled es terminal', () => {
    expect(nextOrderStatuses('cancelled')).toEqual([])
  })
})

describe('paymentMethodLabel', () => {
  it('traduce los métodos internos', () => {
    expect(paymentMethodLabel('yape')).toBe('Yape')
    expect(paymentMethodLabel('plin')).toBe('Plin')
    expect(paymentMethodLabel('transferencia')).toBe('Transferencia bancaria')
    expect(paymentMethodLabel('efectivo')).toBe('Efectivo')
    expect(paymentMethodLabel('otro')).toBe('Otro')
  })

  it('sin método indica por coordinar', () => {
    expect(paymentMethodLabel(null)).toBe('Por coordinar')
  })
})