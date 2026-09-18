import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/components/ui/Icon'
import { cn } from '@/lib/utils'
import {
  ToastContext,
  type ToastInput,
  type ToastMessage,
  type ToastTone,
} from '@/state/toast-context'
import { mockId } from '@/lib/utils'

const toneStyles: Record<ToastTone, { bar: string; icon: IconName; iconClass: string }> = {
  success: { bar: 'bg-success', icon: 'check-circle', iconClass: 'text-success' },
  error: { bar: 'bg-danger', icon: 'warning', iconClass: 'text-danger' },
  info: { bar: 'bg-info', icon: 'info', iconClass: 'text-info' },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const toast = useCallback(
    (input: ToastInput) => {
      const id = mockId('toast')
      const message: ToastMessage = {
        id,
        title: input.title,
        message: input.message,
        tone: input.tone ?? 'info',
      }
      setToasts((current) => [...current, message])
      window.setTimeout(() => dismiss(id), 4200)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ toasts, toast, dismiss }), [toasts, toast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((item) => {
          const style = toneStyles[item.tone]
          return (
            <div
              key={item.id}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-xl border border-line bg-white shadow-lg"
              role="status"
            >
              <span className={cn('h-full w-1 shrink-0 self-stretch', style.bar)} />
              <Icon name={style.icon} size={20} className={cn('mt-3 shrink-0', style.iconClass)} />
              <div className="flex-1 py-3 pr-3">
                <p className="text-sm font-semibold">{item.title}</p>
                {item.message && <p className="mt-0.5 text-sm text-ink-soft">{item.message}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Cerrar notificación"
                className="mt-2 mr-2 rounded-lg p-1 text-mute transition-colors hover:bg-sand hover:text-ink"
              >
                <Icon name="x" size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}