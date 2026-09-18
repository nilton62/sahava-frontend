import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/ui/Icon'

type ButtonVariant = 'primary' | 'accent' | 'outline' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  fullWidth?: boolean
  icon?: 'arrow-right'
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-brand-800 text-cream hover:bg-brand-900 active:bg-brand-950 disabled:bg-brand-300',
  accent: 'bg-accent-500 text-ink hover:bg-accent-600 active:bg-accent-700 disabled:bg-accent-200',
  outline: 'border border-line bg-transparent text-ink hover:bg-sand active:bg-brand-100 disabled:text-mute',
  ghost: 'bg-transparent text-ink hover:bg-sand active:bg-brand-100 disabled:text-mute',
  danger: 'bg-danger text-white hover:opacity-90 active:opacity-100 disabled:opacity-50',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-13 px-7 text-base gap-2',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  icon,
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex select-none items-center justify-center rounded-full font-medium transition-colors',
        'disabled:cursor-not-allowed',
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && 'w-full',
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading}
      {...props}
    >
      {loading && <Spinner size={16} />}
      <span>{children}</span>
      {icon && !loading && <Icon name={icon} size={16} className="shrink-0" />}
    </button>
  )
}

export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg
      className="animate-spin"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}