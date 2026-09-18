export const CURRENCY_LABEL: Record<string, string> = {
  PEN: 'S/',
  USD: 'US$',
}

export function formatCurrency(amount: number, currency: string = 'PEN'): string {
  const label = CURRENCY_LABEL[currency] ?? currency
  return `${label} ${amount.toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function isValidDate(value: string): boolean {
  return !Number.isNaN(new Date(value).getTime())
}