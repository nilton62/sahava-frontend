import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '@/components/layout/AdminLayout'
import type { AuthUser } from '@/state/auth-context'

const authMock = vi.hoisted(() => ({ useAuth: vi.fn() }))
const queriesMock = vi.hoisted(() => ({ useNotificationsBadgeCount: vi.fn() }))

vi.mock('@/state/auth-context', () => authMock)
vi.mock('@/hooks/queries', () => queriesMock)

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<div>panel-content</div>} />
        </Route>
        <Route path="/login" element={<div>login-page</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('AdminLayout', () => {
  beforeEach(() => {
    queriesMock.useNotificationsBadgeCount.mockReturnValue({ data: null })
    authMock.useAuth.mockReturnValue({ user: null })
  })

  it('anónimo redirige a /login', () => {
    renderAt('/')
    expect(screen.getByText('login-page')).toBeInTheDocument()
    expect(screen.queryByText('panel-content')).not.toBeInTheDocument()
  })

  it('customer ve sin permisos', () => {
    authMock.useAuth.mockReturnValue({ user: { role: 'customer' } as AuthUser })
    renderAt('/')
    expect(screen.getByText(/Sin permisos/i)).toBeInTheDocument()
    expect(screen.queryByText('panel-content')).not.toBeInTheDocument()
  })

  it('staff ve sin permisos', () => {
    authMock.useAuth.mockReturnValue({ user: { role: 'staff' } as AuthUser })
    renderAt('/')
    expect(screen.getByText(/Sin permisos/i)).toBeInTheDocument()
  })

  it('admin ve el panel', () => {
    authMock.useAuth.mockReturnValue({
      user: {
        id: 'u1',
        fullName: 'Super Admin',
        email: 'perusahava@gmail.com',
        role: 'admin',
      } satisfies AuthUser,
    })
    renderAt('/')
    expect(screen.getByText('panel-content')).toBeInTheDocument()
    expect(screen.getByText('Super Admin')).toBeInTheDocument()
  })
})