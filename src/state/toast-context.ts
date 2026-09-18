import { createContext, useContext } from 'react'

export type ToastTone = 'success' | 'error' | 'info'

export interface ToastMessage {
  id: string
  title: string
  message?: string
  tone: ToastTone
}

export interface ToastInput {
  title: string
  message?: string
  tone?: ToastTone
}

export interface ToastContextValue {
  toasts: ToastMessage[]
  toast: (input: ToastInput) => void
  dismiss: (id: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast debe usarse dentro de <ToastProvider>')
  }
  return context
}