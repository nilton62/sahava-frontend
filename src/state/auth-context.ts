import { createContext, useContext } from 'react'
import type { Role } from '@/lib/types'

export interface AuthUser {
  id: string
  fullName: string
  email: string
  role: Role
  demo?: boolean
}

export interface AuthContextValue {
  user: AuthUser | null
  login: (email: string, password: string) => Promise<AuthUser>
  signUp: (fullName: string, email: string, password: string) => Promise<void>
  loginAsDemo: (role: 'customer' | 'admin') => Promise<void>
  logout: () => Promise<void>
  requestPasswordReset: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  }
  return context
}