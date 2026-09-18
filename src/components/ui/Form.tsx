import type {
  InputHTMLAttributes,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/lib/utils'

const baseControl =
  'w-full rounded-lg border border-line bg-white px-3 text-sm text-ink shadow-sm transition-colors placeholder:text-mute/60 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/15 disabled:cursor-not-allowed disabled:bg-sand disabled:text-mute'

export function Label({
  htmlFor,
  className,
  children,
}: {
  htmlFor?: string
  className?: string
  children: string
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn('mb-1.5 block text-sm font-medium text-ink-soft', className)}
    >
      {children}
    </label>
  )
}

export function Input({
  ref,
  invalid,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement>; invalid?: boolean }) {
  return (
    <input
      ref={ref}
      className={cn(
        baseControl,
        'h-11',
        invalid && 'border-danger focus:border-danger focus:ring-danger/15',
        className,
      )}
      aria-invalid={invalid}
      {...props}
    />
  )
}

export function Textarea({
  ref,
  invalid,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  ref?: Ref<HTMLTextAreaElement>
  invalid?: boolean
}) {
  return (
    <textarea
      ref={ref}
      className={cn(
        baseControl,
        'min-h-28 py-2.5',
        invalid && 'border-danger focus:border-danger focus:ring-danger/15',
        className,
      )}
      aria-invalid={invalid}
      {...props}
    />
  )
}

export function Select({
  ref,
  invalid,
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  ref?: Ref<HTMLSelectElement>
  invalid?: boolean
}) {
  return (
    <select
      ref={ref}
      className={cn(
        baseControl,
        'h-11 appearance-none bg-no-repeat pr-9',
        'bg-[url("data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2716%27%20height=%2716%27%20fill=%27none%27%20stroke=%27%234a3a2b%27%20stroke-width=%272%27%20viewBox=%270%200%2024%2024%27%3E%3Cpath%20d=%27m6%209%206%206%206-6%27/%3E%3C/svg%3E")]',
        'bg-[position:right_0.75rem_center]',
        invalid && 'border-danger focus:border-danger focus:ring-danger/15',
        className,
      )}
      aria-invalid={invalid}
      {...props}
    >
      {children}
    </select>
  )
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label?: string
  htmlFor?: string
  hint?: string
  error?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      {label && <Label htmlFor={htmlFor}>{label}</Label>}
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-mute">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  )
}

export function FormSectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-lg">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-mute">{subtitle}</p>}
    </div>
  )
}