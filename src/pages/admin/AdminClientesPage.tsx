import { useMemo, useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Icon } from '@/components/ui/Icon'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/Feedback'
import { Input } from '@/components/ui/Form'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useCustomers } from '@/hooks/queries'
import { formatCurrency, formatDate } from '@/lib/format'

export function AdminClientesPage() {
  useDocumentMeta({ title: 'Clientes · Admin' })
  const { data: customers, isLoading, isError, refetch } = useCustomers()
  const [term, setTerm] = useState('')

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase()
    if (!query) return customers ?? []
    return (customers ?? []).filter((customer) =>
      [customer.fullName, customer.email, customer.phone, customer.id]
        .join(' ')
        .toLowerCase()
        .includes(query),
    )
  }, [customers, term])

  if (isLoading) return <LoadingState label="Cargando clientes…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-mute">{customers?.length ?? 0} clientes registrados.</p>
        <div className="relative w-full max-w-xs">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-mute">
            <Icon name="search" size={16} />
          </span>
          <Input placeholder="Buscar por nombre, email, teléfono…" value={term} onChange={(event) => setTerm(event.target.value)} className="pl-9" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="users" title="Sin clientes" description="No se encontraron clientes con ese filtro." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-mute uppercase">
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Contacto</th>
                <th className="px-4 py-3">Pedidos</th>
                <th className="px-4 py-3">Gasto total</th>
                <th className="px-4 py-3">Desde</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((customer) => (
                <tr key={customer.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{customer.fullName}</p>
                    <p className="text-xs text-mute">{customer.id}</p>
                  </td>
                  <td className="px-4 py-3 text-mute">
                    <p>{customer.email}</p>
                    <p className="text-xs">{customer.phone}</p>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{customer.ordersCount}</td>
                  <td className="px-4 py-3 tabular-nums">{formatCurrency(customer.totalSpent)}</td>
                  <td className="px-4 py-3 text-mute">{formatDate(customer.createdAt)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={customer.status === 'active' ? 'success' : 'default'}>
                      {customer.status === 'active' ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}