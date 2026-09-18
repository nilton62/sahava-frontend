import type { ReactNode } from 'react'
import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/utils'

export interface AdminTableColumn<T> {
  key: string
  label: string
  align?: 'left' | 'right' | 'center'
  sortValue?: (row: T) => string | number
  render: (row: T) => ReactNode
  className?: string
}

interface AdminTableProps<T> {
  columns: AdminTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  emptyLabel?: string
  pageSize?: number
}

export function AdminTable<T>({ columns, rows, rowKey, emptyLabel, pageSize = 20 }: AdminTableProps<T>) {
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null)
  const [page, setPage] = useState(1)

  const sortedRows = sort
    ? [...rows].sort((a, b) => {
        const column = columns.find((candidate) => candidate.key === sort.key)
        if (!column?.sortValue) return 0
        const av = column.sortValue(a)
        const bv = column.sortValue(b)
        const result =
          typeof av === 'number' && typeof bv === 'number'
            ? av - bv
            : String(av).localeCompare(String(bv), 'es')
        return sort.dir === 'asc' ? result : -result
      })
    : rows

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = sortedRows.slice((safePage - 1) * pageSize, safePage * pageSize)

  const toggleSort = (key: string) => {
    setPage(1)
    setSort((current) =>
      current?.key === key
        ? { key, dir: current.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' },
    )
  }

  if (sortedRows.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center text-sm text-mute">
        {emptyLabel ?? 'Sin datos'}
      </p>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs text-mute uppercase">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cn(
                    'px-4 py-3',
                    column.align === 'right' && 'text-right',
                    column.align === 'center' && 'text-center',
                    column.sortValue && 'text-brand-800',
                  )}
                >
                  <button
                    type="button"
                    disabled={!column.sortValue}
                    onClick={() => toggleSort(column.key)}
                    className={cn(
                      'inline-flex items-center gap-1',
                      column.align === 'right' && 'flex-row-reverse',
                      column.sortValue ? 'cursor-pointer' : 'cursor-default',
                    )}
                  >
                    {column.label}
                    {column.sortValue && (
                      <Icon
                        name="chevron-down"
                        size={14}
                        className={cn(
                          'transition-transform',
                          sort?.key === column.key && sort.dir === 'desc' && 'rotate-180',
                        )}
                      />
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {pageRows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      'px-4 py-3 align-middle',
                      column.align === 'right' && 'text-right',
                      column.align === 'center' && 'text-center',
                      column.className,
                    )}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm">
          <p className="text-mute">
            Mostrando {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, sortedRows.length)} de{' '}
            {sortedRows.length}
          </p>
          <div className="flex gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage(safePage - 1)}
              aria-label="Página anterior"
              className="rounded-lg p-2 text-mute transition-colors hover:bg-sand hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon name="chevron-left" size={18} />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage(safePage + 1)}
              aria-label="Página siguiente"
              className="rounded-lg p-2 text-mute transition-colors hover:bg-sand hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon name="chevron-right" size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}