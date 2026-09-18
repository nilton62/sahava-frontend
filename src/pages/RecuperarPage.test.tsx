import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

const authMock = vi.hoisted(() => ({ useAuth: vi.fn() }))
vi.mock('@/state/auth-context', () => authMock)

import { RecuperarPage } from '@/pages/RecuperarPage'

function renderPage() {
  return render(
    <MemoryRouter>
      <RecuperarPage />
    </MemoryRouter>,
  )
}

describe('RecuperarPage', () => {
  beforeEach(() => {
    authMock.useAuth.mockReturnValue({
      requestPasswordReset: vi.fn().mockResolvedValue(undefined),
    })
  })

  it('solicita el enlace y muestra el mensaje genérico', async () => {
    const requestPasswordReset = vi.fn().mockResolvedValue(undefined)
    authMock.useAuth.mockReturnValue({ requestPasswordReset })
    renderPage()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ana@correo.com' } })
    fireEvent.click(screen.getByRole('button', { name: /enviar enlace/i }))

    expect(await screen.findByText(/revisá tu correo/i)).toBeInTheDocument()
    expect(requestPasswordReset).toHaveBeenCalledWith('ana@correo.com')
  })

  it('no revela si el correo existe cuando la solicitud falla', async () => {
    authMock.useAuth.mockReturnValue({
      requestPasswordReset: vi.fn().mockRejectedValue(new Error('rate limit')),
    })
    renderPage()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'noexiste@correo.com' } })
    fireEvent.click(screen.getByRole('button', { name: /enviar enlace/i }))

    expect(await screen.findByText(/revisá tu correo/i)).toBeInTheDocument()
    expect(screen.queryByText(/no existe|no encontrado|no se pudo/i)).not.toBeInTheDocument()
  })

  it('valida el formato del email', async () => {
    renderPage()
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'invalido' } })
    fireEvent.click(screen.getByRole('button', { name: /enviar enlace/i }))

    expect(await screen.findByText(/ingresa un email válido/i)).toBeInTheDocument()
  })
})
