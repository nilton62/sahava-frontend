import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQueryClient } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Form'
import { Icon } from '@/components/ui/Icon'
import { Modal } from '@/components/ui/Modal'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useAddresses } from '@/hooks/queries'
import { addAddress, removeAddress, updateAddress } from '@/data/account'
import { useToast } from '@/state/toast-context'
import type { Address } from '@/lib/types'

const addressSchema = z.object({
  fullName: z.string().min(3, 'Ingresa el nombre del destinatario'),
  street: z.string().min(4, 'Ingresa la calle y número'),
  city: z.string().min(2, 'Ingresa la ciudad'),
  region: z.string().min(2, 'Ingresa la región o departamento'),
  postalCode: z.string().min(3, 'Ingresa el código postal'),
  phone: z.string().min(9, 'Ingresa un teléfono válido'),
  isDefault: z.boolean(),
})

type AddressFormValues = z.infer<typeof addressSchema>

export function DireccionesPage() {
  useDocumentMeta({ title: 'Mis direcciones', description: 'Administrá tus direcciones de envío.' })
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { data: addresses, isLoading, isError, refetch } = useAddresses()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Address | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
  })

  const openNew = () => {
    setEditing(null)
    reset({
      fullName: '',
      street: '',
      city: 'Lima',
      region: 'Lima',
      postalCode: '',
      phone: '',
      isDefault: false,
    })
    setModalOpen(true)
  }

  const openEdit = (address: Address) => {
    setEditing(address)
    reset({
      fullName: address.fullName,
      street: address.street,
      city: address.city,
      region: address.region,
      postalCode: address.postalCode,
      phone: address.phone,
      isDefault: address.isDefault,
    })
    setModalOpen(true)
  }

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['addresses'] })

  const onSubmit = handleSubmit(async (values) => {
    if (editing) {
      await updateAddress({ ...values, id: editing.id }).then(invalidate)
      toast({ title: 'Dirección actualizada', tone: 'success' })
    } else {
      await addAddress(values).then(invalidate)
      toast({ title: 'Dirección agregada', tone: 'success' })
    }
    setModalOpen(false)
  })

  const onRemove = async (id: string) => {
    await removeAddress(id).then(invalidate)
    toast({ title: 'Dirección eliminada', tone: 'info' })
  }

  if (isLoading) return <LoadingState label="Cargando direcciones…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl">Mis direcciones</h1>
          <p className="mt-1 text-sm text-mute">Guardá las direcciones que usás para recibir tus pedidos.</p>
        </div>
        <Button variant="accent" onClick={openNew}>
          <Icon name="plus" size={18} />
          Nueva dirección
        </Button>
      </div>

      {!addresses || addresses.length === 0 ? (
        <EmptyState
          icon="map-pin"
          title="No tenés direcciones guardadas"
          description="Agregá tu primera dirección para agilizar el checkout."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <div key={address.id} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  {address.isDefault && <Badge tone="brand">Por defecto</Badge>}
                  <h3 className="mt-2 text-sm font-semibold">{address.fullName}</h3>
                  <p className="mt-1 text-sm text-ink-soft">
                    {address.street}
                    <br />
                    {address.city}, {address.region} — {address.postalCode}
                  </p>
                  <p className="mt-2 text-sm text-mute">{address.phone}</p>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(address)}
                    aria-label={`Editar dirección ${address.street}`}
                    className="rounded-lg p-2 text-mute transition-colors hover:bg-sand hover:text-ink"
                  >
                    <Icon name="edit" size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onRemove(address.id)}
                    aria-label={`Eliminar dirección ${address.street}`}
                    className="rounded-lg p-2 text-mute transition-colors hover:bg-red-50 hover:text-danger"
                  >
                    <Icon name="trash" size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar dirección' : 'Nueva dirección'}
      >
        <form noValidate onSubmit={onSubmit} className="grid gap-4">
          <Field label="Nombre del destinatario" error={errors.fullName?.message}>
            <Input invalid={!!errors.fullName} {...register('fullName')} />
          </Field>
          <Field label="Calle y número" error={errors.street?.message}>
            <Input invalid={!!errors.street} {...register('street')} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Ciudad" error={errors.city?.message}>
              <Input invalid={!!errors.city} {...register('city')} />
            </Field>
            <Field label="Región / Departamento" error={errors.region?.message}>
              <Input invalid={!!errors.region} {...register('region')} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Código postal" error={errors.postalCode?.message}>
              <Input invalid={!!errors.postalCode} {...register('postalCode')} />
            </Field>
            <Field label="Teléfono" error={errors.phone?.message}>
              <Input type="tel" invalid={!!errors.phone} {...register('phone')} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="accent-brand-800" {...register('isDefault')} />
            Usar como dirección por defecto
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Guardar dirección</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}