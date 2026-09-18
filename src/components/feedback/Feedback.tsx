import type { ReactNode } from 'react'
import { Spinner } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/lib/utils'

export function LoadingState({
  label = 'Cargando…',
  className,
}: {
  label?: string
  className?: string
}) {
  return (
    <div
      className={cn('flex flex-col items-center justify-center gap-3 py-16 text-mute', className)}
      role="status"
    >
      <Spinner size={28} />
      <p className="text-sm">{label}</p>
    </div>
  )
}

export function CardGridSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: cards }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl border border-line bg-white">
          <Skeleton className="aspect-square rounded-none" />
          <div className="space-y-2 p-4">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <div className="flex items-center justify-between pt-2">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-9 w-24 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: IconName
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center',
        className,
      )}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sand text-mute">
        <Icon name={icon} size={26} />
      </span>
      <h3 className="mt-2 text-lg">{title}</h3>
      {description && <p className="max-w-md text-sm text-mute">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function ErrorState({
  title = 'No pudimos cargar la información',
  description,
  onRetry,
  className,
}: {
  title?: string
  description?: string
  onRetry?: () => void
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-danger/30 bg-white px-6 py-14 text-center',
        className,
      )}
      role="alert"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-danger">
        <Icon name="warning" size={26} />
      </span>
      <h3 className="mt-2 text-lg">{title}</h3>
      {description && <p className="max-w-md text-sm text-mute">{description}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-5 text-sm font-medium text-ink transition-colors hover:bg-sand"
        >
          <Icon name="refresh" size={16} />
          Reintentar
        </button>
      )}
    </div>
  )
}