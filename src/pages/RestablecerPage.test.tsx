import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

const authMock = vi.hoisted(() => ({ useAuth: vi.fn() }))
const toastMock = vi.hoisted(() => ({ useToast: vi.fn() }))
vi.mock('@/state/auth-context', () => authMock)
vi.mock('@/state/toast-context', () => toastMock)

import { RestablecerPage } from '@/pages/RestablecerPage'

const toast = vi.fn()

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/restablecer']}>
      <Routes>
        <Route path="/restablecer" element={<RestablecerPage />} />
        <Route path="/login" element={<div>Pantalla de login</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('RestablecerPage', () => {
  beforeEach(() => {
    toastMock.useToast.mockReturnValue({ toasts: [], toast, dismiss: vi.fn() })
    authMock.useAuth.mockReturnValue({
      user: { id: 'u1', fullName: 'Ana', email: 'ana@correo.com', role: 'customer' },
      updatePassword: vi.fn().mockResolvedValue(undefined),
    })
  })

  it('muestra el enlace como inválido cuando no hay sesión de recuperación', async () => {
    authMock.useAuth.mockReturnValue({ user: null, updatePassword: vi.fn() })
    renderPage()

    expect(await screen.findByText(/enlace no válido/i, undefined, { timeout: 2500 })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /pedir un nuevo enlace/i })).toHaveAttribute('href', '/recuperar')
  })

  it('valida que las contraseñas coincidan y el mínimo de 8', async () => {
    renderPage()
    await screen.findByLabelText('Nueva contraseña')

    fireEvent.change(screen.getByLabelText('Nueva contraseña'), { target: { value: 'corta' } })
    fireEvent.change(screen.getByLabelText('Confirmar contraseña'), { target: { value: 'otra' } })
    fireEvent.click(screen.getByRole('button', { name: /guardar contraseña/i }))

    expect(await screen.findByText(/mínimo 8 caracteres/i)).toBeInTheDocument()
    expect(await screen.findByText(/no coinciden/i)).toBeInTheDocument()
  })

  it('actualiza la contraseña y redirige al login', async () => {
    const updatePassword = vi.fn().mockResolvedValue(undefined)
    authMock.useAuth.mockReturnValue({
      user: { id: 'u1', fullName: 'Ana', email: 'ana@correo.com', role: 'customer' },
      updatePassword,
    })
    renderPage()
    await screen.findByLabelText('Nueva contraseña')

    fireEvent.change(screen.getByLabelText('Nueva contraseña'), { target: { value: 'segura123' } })
    fireEvent.change(screen.getByLabelText('Confirmar contraseña'), { target: { value: 'segura123' } })
    fireEvent.click(screen.getByRole('button', { name: /guardar contraseña/i }))

    await waitFor(() => expect(updatePassword).toHaveBeenCalledWith('segura123'))
    expect(await screen.findByText('Pantalla de login')).toBeInTheDocument()
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ tone: 'success' }))
  })
})
