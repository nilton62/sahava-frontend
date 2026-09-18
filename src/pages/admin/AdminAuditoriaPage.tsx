import { useMemo, useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Form'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useAuditLogs } from '@/hooks/queries'
import { formatDateTime } from '@/lib/format'

const ACTION_LABEL: Record<string, string> = {
  'inventory.adjust': 'Ajuste de inventario',
  'order.update': 'Actualización de pedido',
  'reservation.update': 'Actualización de reserva',
  'price.update': 'Actualización de precio',
}

export function AdminAuditoriaPage() {
  useDocumentMeta({ title: 'Auditoría · Admin' })
  const { data: logs, isLoading, isError, refetch } = useAuditLogs()
  const [term, setTerm] = useState('')

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase()
    if (!query) return logs ?? []
    return (logs ?? []).filter((entry) =>
      [entry.action, entry.actor, entry.target, entry.details]
        .join(' ')
        .toLowerCase()
        .includes(query),
    )
  }, [logs, term])

  if (isLoading) return <LoadingState label="Cargando auditoría…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-mute">{logs?.length ?? 0} eventos registrados.</p>
        <div className="relative w-full max-w-xs">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-mute">
            <Icon name="search" size={16} />
          </span>
          <Input placeholder="Buscar por acción, actor, objetivo…" value={term} onChange={(event) => setTerm(event.target.value)} className="pl-9" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="shield" title="Sin eventos" description="No se encontraron eventos con ese filtro." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-mute uppercase">
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Acción</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Objetivo</th>
                <th className="px-4 py-3">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((entry) => (
                <tr key={entry.id}>
                  <td className="px-4 py-3 whitespace-nowrap text-mute">{formatDateTime(entry.createdAt)}</td>
                  <td className="px-4 py-3">
                    <Badge tone="default">{ACTION_LABEL[entry.action] ?? entry.action}</Badge>
                  </td>
                  <td className="px-4 py-3 text-mute">{entry.actor}</td>
                  <td className="px-4 py-3 font-medium">{entry.target}</td>
                  <td className="px-4 py-3 text-mute">{entry.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}