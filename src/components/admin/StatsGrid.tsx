import type { IconName } from '@/components/ui/Icon'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/utils'

export interface StatCard {
  label: string
  value: number
  icon: IconName
  tone?: 'default' | 'brand' | 'success' | 'danger' | 'warning'
}

const toneStyles = {
  default: 'bg-sand text-mute',
  brand: 'bg-brand-100 text-brand-800',
  success: 'bg-green-50 text-success',
  danger: 'bg-red-50 text-danger',
  warning: 'bg-amber-50 text-warning',
}

export function StatsGrid({ stats }: { stats: StatCard[] }) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-line bg-white p-4">
          <span
            className={cn(
              'mb-3 flex h-9 w-9 items-center justify-center rounded-full',
              toneStyles[stat.tone ?? 'default'],
            )}
          >
            <Icon name={stat.icon} size={18} />
          </span>
          <p className="text-2xl font-bold tabular-nums">{stat.value}</p>
          <p className="text-xs text-mute">{stat.label}</p>
        </div>
      ))}
    </div>
  )
}