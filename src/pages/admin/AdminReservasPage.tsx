import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useReservations } from '@/hooks/queries'
import { updateReservationStatus } from '@/data/account'
import { formatDate, formatDateTime } from '@/lib/format'
import { RESERVATION_STATUS_LABEL, reservationStatusTone } from '@/lib/status'
import { useToast } from '@/state/toast-context'
import type { Reservation, ReservationStatusId } from '@/lib/types'

const RESERVATION_TRANSITIONS: Partial<Record<ReservationStatusId, ReservationStatusId[]>> = {
  requested: ['confirmed', 'rejected'],
  confirmed: ['attended', 'cancelled'],
}

export function AdminReservasPage() {
  useDocumentMeta({ title: 'Reservas · Admin' })
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { data: reservations, isLoading, isError, refetch } = useReservations(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const onChange = async (reservation: Reservation, status: ReservationStatusId) => {
    setUpdatingId(reservation.id)
    await updateReservationStatus(reservation.id, status)
    await queryClient.invalidateQueries({ queryKey: ['reservations'] }).then(() => refetch())
    toast({
      title: 'Reserva actualizada',
      message: `${reservation.name} · ${RESERVATION_STATUS_LABEL[status]}`,
      tone: 'success',
    })
    setUpdatingId(null)
  }

  if (isLoading) return <LoadingState label="Cargando reservas…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div>
      <p className="mb-6 text-sm text-mute">{reservations?.length ?? 0} reserva(s) registradas.</p>

      {!reservations || reservations.length === 0 ? (
        <EmptyState icon="calendar" title="Sin reservas" description="Cuando haya reservas, aparecerán acá." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-mute uppercase">
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Fecha y hora</th>
                <th className="px-4 py-3">Personas</th>
                <th className="px-4 py-3">Contacto</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {reservations.map((reservation) => {
                const next = RESERVATION_TRANSITIONS[reservation.status] ?? []
                return (
                  <tr key={reservation.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{reservation.name}</p>
                      <p className="text-xs text-mute">{formatDateTime(reservation.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      {formatDate(reservation.date)} · {reservation.time}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{reservation.partySize}</td>
                    <td className="px-4 py-3 text-mute">{reservation.phone}</td>
                    <td className="px-4 py-3">
                      <Badge tone={reservationStatusTone(reservation.status)}>
                        {RESERVATION_STATUS_LABEL[reservation.status]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {next.length > 0 && (
                        <div className="flex justify-end gap-2">
                          {next.map((status) => (
                            <Button
                              key={status}
                              size="sm"
                              variant={status === 'rejected' || status === 'cancelled' ? 'danger' : 'primary'}
                              loading={updatingId === reservation.id}
                              onClick={() => void onChange(reservation, status)}
                            >
                              {RESERVATION_STATUS_LABEL[status]}
                            </Button>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}