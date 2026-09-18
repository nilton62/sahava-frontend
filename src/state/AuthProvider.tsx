import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase/client'
import { highestRole } from '@/lib/auth'
import type { Role } from '@/lib/types'
import { AuthContext, type AuthUser } from '@/state/auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)

  const loadUser = useCallback(async (session: Session | null): Promise<AuthUser | null> => {
    if (!session) {
      setUser(null)
      return null
    }
    const raw = session.user
    let fullName =
      typeof raw.user_metadata?.full_name === 'string' ? raw.user_metadata.full_name : ''

    const [{ data: profile }, { data: roles }] = await Promise.all([
      supabase.from('profiles').select('full_name').eq('id', raw.id).maybeSingle(),
      supabase.from('user_roles').select('role').eq('user_id', raw.id),
    ])
    if (profile?.full_name) fullName = profile.full_name
    const role: Role = highestRole(roles?.map((entry) => entry.role)) ?? 'customer'

    const authUser: AuthUser = {
      id: raw.id,
      fullName: fullName || raw.email?.split('@')[0] || 'Usuario',
      email: raw.email ?? '',
      role,
    }
    setUser(authUser)
    return authUser
  }, [])

  useEffect(() => {
    let mounted = true
    void supabase.auth.getSession().then(({ data }) => {
      if (mounted) void loadUser(data.session)
    })
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) void loadUser(session)
    })
    return () => {
      mounted = false
      subscription.subscription.unsubscribe()
    }
  }, [loadUser])

  const login = useCallback(
    async (email: string, password: string): Promise<AuthUser> => {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw new Error(error.message)
      const authUser = await loadUser(data.session)
      if (!authUser) throw new Error('No se pudo cargar la sesión.')
      return authUser
    },
    [loadUser],
  )

  const signUp = useCallback(async (fullName: string, email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })
    if (error) throw new Error(error.message)
  }, [])

  const loginAsDemo = useCallback(async (role: 'customer' | 'admin') => {
    const demoUser: AuthUser =
      role === 'admin'
        ? {
            id: 'usr-demo-admin',
            fullName: 'Administrador demo',
            email: 'admin.demo@sahava.pe',
            role: 'admin',
            demo: true,
          }
        : {
            id: 'usr-demo',
            fullName: 'María Fernanda Díaz',
            email: 'maria.demo@sahava.pe',
            role: 'customer',
            demo: true,
          }
    setUser(demoUser)
  }, [])

  const logout = useCallback(async () => {
    if (user?.demo) {
      setUser(null)
      return
    }
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(error.message)
  }, [user])

  const requestPasswordReset = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/restablecer`,
    })
    if (error) throw new Error(error.message)
  }, [])

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw new Error(error.message)
    await supabase.auth.signOut()
  }, [])

  const value = useMemo(
    () => ({ user, login, signUp, loginAsDemo, logout, requestPasswordReset, updatePassword }),
    [user, login, signUp, loginAsDemo, logout, requestPasswordReset, updatePassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}