import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { AuthUser } from '@/state/auth-context'

vi.mock('@/lib/supabase/client', () => ({
  supabase: { rpc: vi.fn(), from: vi.fn(), auth: { getUser: vi.fn() } },
}))

const authMock = vi.hoisted(() => ({ useAuth: vi.fn() }))
const toastMock = vi.hoisted(() => ({ useToast: vi.fn() }))

vi.mock('@/state/auth-context', () => authMock)
vi.mock('@/state/toast-context', () => toastMock)

import { ReservasPage } from '@/pages/ReservasPage'

function renderPage() {
  return render(
    <MemoryRouter>
      <ReservasPage />
    </MemoryRouter>,
  )
}

const authValue = (user: AuthUser | null) => ({
  user,
  login: vi.fn(),
  signUp: vi.fn(),
  loginAsDemo: vi.fn(),
  logout: vi.fn(),
})

describe('ReservasPage', () => {
  beforeEach(() => {
    toastMock.useToast.mockReturnValue({ toasts: [], toast: vi.fn(), dismiss: vi.fn() })
  })

  it('renderiza la landing con el hero y el CTA a #reservar', () => {
    authMock.useAuth.mockReturnValue(authValue(null))
    renderPage()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('¿Un')
    expect(screen.getByRole('link', { name: /reservar mi mesa/i })).toHaveAttribute('href', '#reservar')
  })

  it('invita a iniciar sesión a los anónimos en el formulario', () => {
    authMock.useAuth.mockReturnValue(authValue(null))
    renderPage()
    expect(screen.getByRole('link', { name: /iniciar sesión/i })).toHaveAttribute('href', '/login')
  })

  it('muestra el formulario a los usuarios autenticados', () => {
    authMock.useAuth.mockReturnValue(
      authValue({ id: 'u1', fullName: 'Ana', email: 'ana@correo.com', role: 'customer' }),
    )
    renderPage()
    expect(screen.getByLabelText('Fecha')).toBeInTheDocument()
    expect(screen.getByLabelText('Número de personas')).toBeInTheDocument()
  })
})
