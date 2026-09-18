import { describe, expect, it } from 'vitest'
import { accountPath, highestRole, isSuperAdmin, resolvePostLoginPath } from '@/lib/auth'

describe('highestRole', () => {
  it('elige el rol de mayor privilegio', () => {
    expect(highestRole(['admin', 'customer'])).toBe('admin')
    expect(highestRole(['customer', 'admin'])).toBe('admin')
    expect(highestRole(['staff', 'customer'])).toBe('staff')
    expect(highestRole(['customer'])).toBe('customer')
  })

  it('maneja listas vacías o nulas', () => {
    expect(highestRole([])).toBeNull()
    expect(highestRole(null)).toBeNull()
    expect(highestRole(undefined)).toBeNull()
  })
})

describe('accountPath', () => {
  it('el superadmin va a /admin', () => {
    expect(accountPath({ role: 'admin' })).toBe('/admin')
  })

  it('customer y staff van a /cuenta', () => {
    expect(accountPath({ role: 'customer' })).toBe('/cuenta')
    expect(accountPath({ role: 'staff' })).toBe('/cuenta')
    expect(accountPath(null)).toBe('/cuenta')
  })
})

describe('isSuperAdmin', () => {
  it('devuelve true solo con rol admin', () => {
    expect(isSuperAdmin({ role: 'admin' })).toBe(true)
    expect(isSuperAdmin({ role: 'staff' })).toBe(false)
    expect(isSuperAdmin({ role: 'customer' })).toBe(false)
    expect(isSuperAdmin(null)).toBe(false)
  })
})

describe('resolvePostLoginPath', () => {
  it('superadmin va a /admin por defecto', () => {
    expect(resolvePostLoginPath({ role: 'admin' })).toBe('/admin')
  })

  it('superadmin respeta un from de administración', () => {
    expect(resolvePostLoginPath({ role: 'admin' }, '/admin/pedidos/123')).toBe('/admin/pedidos/123')
  })

  it('superadmin ignora un from que no es de administración', () => {
    expect(resolvePostLoginPath({ role: 'admin' }, '/checkout')).toBe('/admin')
  })

  it('customer y staff van a /cuenta por defecto', () => {
    expect(resolvePostLoginPath({ role: 'customer' })).toBe('/cuenta')
    expect(resolvePostLoginPath({ role: 'staff' })).toBe('/cuenta')
  })

  it('customer respeta un from genérico', () => {
    expect(resolvePostLoginPath({ role: 'customer' }, '/checkout')).toBe('/checkout')
  })
})