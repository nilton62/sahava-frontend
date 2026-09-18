import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { Header } from '@/components/layout/Header'
import type { AuthUser } from '@/state/auth-context'

const authMock = vi.hoisted(() => ({ useAuth: vi.fn() }))
const cartMock = vi.hoisted(() => ({ useCart: vi.fn() }))

vi.mock('@/state/auth-context', () => authMock)
vi.mock('@/state/cart-context', () => cartMock)

function renderHeader() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<Header />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Header', () => {
  beforeEach(() => {
    cartMock.useCart.mockReturnValue({ count: 0 })
    authMock.useAuth.mockReturnValue({ user: null, logout: vi.fn() })
  })

  it('anónimo no ve el enlace de cuenta', () => {
    renderHeader()
    expect(screen.queryByRole('link', { name: 'Mi cuenta' })).not.toBeInTheDocument()
  })

  it('icono de cuenta para superadmin lleva a /admin', () => {
    authMock.useAuth.mockReturnValue({ user: { role: 'admin' } as AuthUser, logout: vi.fn() })
    renderHeader()
    expect(screen.getByRole('link', { name: 'Mi cuenta' })).toHaveAttribute('href', '/admin')
  })

  it('icono de cuenta para customer lleva a /cuenta', () => {
    authMock.useAuth.mockReturnValue({ user: { role: 'customer' } as AuthUser, logout: vi.fn() })
    renderHeader()
    expect(screen.getByRole('link', { name: 'Mi cuenta' })).toHaveAttribute('href', '/cuenta')
  })
})