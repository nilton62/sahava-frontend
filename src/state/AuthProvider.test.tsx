import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useEffect } from 'react'
import { render, waitFor } from '@testing-library/react'
import type { AuthContextValue } from '@/state/auth-context'

const supabaseMock = vi.hoisted(() => ({
  auth: {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    updateUser: vi.fn(),
    signOut: vi.fn(),
  },
  from: vi.fn(),
}))

vi.mock('@/lib/supabase/client', () => ({ supabase: supabaseMock }))

import { AuthProvider } from '@/state/AuthProvider'
import { useAuth } from '@/state/auth-context'

let ctx: AuthContextValue | null = null

function Probe() {
  const value = useAuth()
  useEffect(() => {
    ctx = value
  }, [value])
  return null
}

function renderProvider() {
  return render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  )
}

describe('AuthProvider · recuperación de contraseña', () => {
  beforeEach(() => {
    ctx = null
    supabaseMock.auth.getSession.mockResolvedValue({ data: { session: null } })
    supabaseMock.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    })
    supabaseMock.auth.resetPasswordForEmail.mockResolvedValue({ error: null })
    supabaseMock.auth.updateUser.mockResolvedValue({ error: null })
    supabaseMock.auth.signOut.mockResolvedValue({ error: null })
  })

  it('envía el enlace con redirectTo a /restablecer', async () => {
    renderProvider()
    await waitFor(() => expect(ctx).not.toBeNull())

    await ctx!.requestPasswordReset('ana@correo.com')

    expect(supabaseMock.auth.resetPasswordForEmail).toHaveBeenCalledWith(
      'ana@correo.com',
      expect.objectContaining({ redirectTo: expect.stringContaining('/restablecer') }),
    )
  })

  it('propaga el error de Supabase', async () => {
    supabaseMock.auth.resetPasswordForEmail.mockResolvedValue({ error: { message: 'boom' } })
    renderProvider()
    await waitFor(() => expect(ctx).not.toBeNull())

    await expect(ctx!.requestPasswordReset('ana@correo.com')).rejects.toThrow('boom')
  })

  it('actualiza la contraseña y cierra la sesión', async () => {
    renderProvider()
    await waitFor(() => expect(ctx).not.toBeNull())

    await ctx!.updatePassword('segura123')

    expect(supabaseMock.auth.updateUser).toHaveBeenCalledWith({ password: 'segura123' })
    expect(supabaseMock.auth.signOut).toHaveBeenCalled()
  })
})
