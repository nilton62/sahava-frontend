import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AccountLayout } from '@/components/layout/AccountLayout'
import type { AuthUser } from '@/state/auth-context'

const authMock = vi.hoisted(() => ({ useAuth: vi.fn() }))

vi.mock('@/state/auth-context', () => authMock)

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="cuenta" element={<AccountLayout />}>
          <Route index element={<div>account-panel</div>} />
          <Route path="pedidos" element={<div>pedidos-content</div>} />
        </Route>
        <Route path="/login" element={<div>login-page</div>} />
        <Route path="/admin" element={<div>admin-page</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('AccountLayout', () => {
  beforeEach(() => {
    authMock.useAuth.mockReturnValue({ user: null })
  })

  it('anónimo redirige a /login', () => {
    renderAt('/cuenta')
    expect(screen.getByText('login-page')).toBeInTheDocument()
  })

  it('admin redirige a /admin sin panel de cliente', () => {
    authMock.useAuth.mockReturnValue({ user: { role: 'admin' } as AuthUser })
    renderAt('/cuenta')
    expect(screen.getByText('admin-page')).toBeInTheDocument()
    expect(screen.queryByText('account-panel')).not.toBeInTheDocument()
  })

  it('customer ve el panel de cliente', () => {
    authMock.useAuth.mockReturnValue({
      user: {
        id: 'u1',
        fullName: 'Cliente',
        email: 'cliente@example.com',
        role: 'customer',
      } satisfies AuthUser,
    })
    renderAt('/cuenta')
    expect(screen.getByText('account-panel')).toBeInTheDocument()
  })

  it('muestra el botón de cerrar sesión y llama a logout', () => {
    const logout = vi.fn()
    authMock.useAuth.mockReturnValue({
      user: {
        id: 'u1',
        fullName: 'Cliente',
        email: 'cliente@example.com',
        role: 'customer',
      } satisfies AuthUser,
      logout,
    })
    renderAt('/cuenta')

    fireEvent.click(screen.getByRole('button', { name: /cerrar sesión/i }))
    expect(logout).toHaveBeenCalledTimes(1)
  })
})