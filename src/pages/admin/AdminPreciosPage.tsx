import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { priceSchema } from '@/lib/validation/catalog-admin'
import { useQueryClient } from '@tanstack/react-query'
import { PageToolbar } from '@/components/admin/PageToolbar'
import { AdminTable } from '@/components/admin/AdminTable'
import type { AdminTableColumn } from '@/components/admin/AdminTable'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { StatsGrid } from '@/components/admin/StatsGrid'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Form'
import { Icon } from '@/components/ui/Icon'
import { Modal } from '@/components/ui/Modal'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { usePrices, useAllProducts } from '@/hooks/queries'
import { upsertPrice, deletePrice } from '@/data/catalog'
import { formatCurrency, formatDate } from '@/lib/format'
import { useToast } from '@/state/toast-context'
import type { Currency, PriceRecord } from '@/lib/types'

type PriceFormValues = z.output<typeof priceSchema>

const nowIso = () => new Date().toISOString()

function toLocalInput(iso: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function fromLocalInput(value: string | undefined): string | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

export function AdminPreciosPage() {
  useDocumentMeta({ title: 'Precios · Admin' })
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { data: prices, isLoading, isError, refetch } = usePrices()
  const { data: products } = useAllProducts()
  const [term, setTerm] = useState('')
  const [currencyFilter, setCurrencyFilter] = useState<Currency | 'all'>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<PriceRecord | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [confirmDeleting, setConfirmDeleting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof priceSchema>, unknown, z.output<typeof priceSchema>>({
    resolver: zodResolver(priceSchema),
    defaultValues: {
      currency: 'PEN',
      active: true,
      startsAt: toLocalInput(nowIso()),
      endsAt: '',
    },
  })

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase()
    return (prices ?? []).filter((price) => {
      const matchesQuery =
        !query || [price.productName, price.sku].join(' ').toLowerCase().includes(query)
      const matchesCurrency = currencyFilter === 'all' || price.currency === currencyFilter
      return matchesQuery && matchesCurrency
    })
  }, [prices, term, currencyFilter])

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['prices'] }).then(() => refetch())

  const currenciesForProduct = (productId: string) => {
    const used = new Set<Currency>()
    for (const price of prices ?? []) {
      if (price.productId === productId) used.add(price.currency)
    }
    return used
  }

  const openNew = () => {
    setEditing(null)
    reset({
      productId: products?.[0]?.id ?? '',
      currency: 'PEN',
      regularAmount: 0,
      saleAmount: undefined,
      startsAt: toLocalInput(nowIso()),
      endsAt: '',
      active: true,
    })
    setModalOpen(true)
  }

  const openEdit = (price: PriceRecord) => {
    setEditing(price)
    reset({
      productId: price.productId,
      currency: price.currency,
      regularAmount: price.regularAmount,
      saleAmount: price.saleAmount ?? undefined,
      startsAt: toLocalInput(price.startsAt),
      endsAt: toLocalInput(price.endsAt),
      active: price.active,
    })
    setModalOpen(true)
  }

  const onSubmit = handleSubmit(async (values: PriceFormValues) => {
    try {
      await upsertPrice({
        priceId: editing?.id ?? null,
        productId: values.productId,
        currency: values.currency,
        regularAmount: values.regularAmount,
        saleAmount: values.saleAmount ?? null,
        startsAt: fromLocalInput(values.startsAt),
        endsAt: fromLocalInput(values.endsAt),
        active: values.active,
      })
      toast({
        title: editing ? 'Precio actualizado' : 'Precio creado',
        message: products?.find((product) => product.id === values.productId)?.name,
        tone: 'success',
      })
      await invalidate()
      setModalOpen(false)
    } catch (error) {
      toast({ title: 'Error al guardar', message: errorMessage(error), tone: 'error' })
    }
  })

  const onDelete = async () => {
    if (!confirmId) return
    const price = prices?.find((item) => item.id === confirmId)
    setConfirmDeleting(true)
    try {
      await deletePrice(confirmId)
      toast({ title: 'Precio desactivado', message: price?.productName, tone: 'info' })
      setConfirmId(null)
      await invalidate()
    } catch (error) {
      toast({ title: 'Error', message: errorMessage(error), tone: 'error' })
    } finally {
      setConfirmDeleting(false)
    }
  }

  const stats = {
    total: prices?.length ?? 0,
    active: prices?.filter((price) => price.active).length ?? 0,
    inactive: prices?.filter((price) => !price.active).length ?? 0,
    withoutPrice: products?.filter(
      (product) => !(prices ?? []).some((price) => price.productId === product.id && price.active),
    ).length ?? 0,
  }

  const columns: AdminTableColumn<PriceRecord>[] = [
      {
        key: 'product',
        label: 'Producto',
        sortValue: (price) => price.productName,
        render: (price) => (
          <div>
            <p className="font-medium">{price.productName}</p>
            <p className="text-xs text-mute">{price.sku}</p>
          </div>
        ),
      },
      {
        key: 'currency',
        label: 'Moneda',
        sortValue: (price) => price.currency,
        render: (price) => (
          <Badge tone="default">{price.currency === 'PEN' ? 'Soles (PEN)' : 'Dólares (USD)'}</Badge>
        ),
      },
      {
        key: 'regular',
        label: 'Regular',
        align: 'right',
        sortValue: (price) => price.regularAmount,
        render: (price) => (
          <span className="tabular-nums">{formatCurrency(price.regularAmount, price.currency)}</span>
        ),
      },
      {
        key: 'sale',
        label: 'Oferta',
        align: 'right',
        sortValue: (price) => price.saleAmount ?? -1,
        render: (price) =>
          price.saleAmount != null ? (
            <span className="font-medium tabular-nums text-success">
              {formatCurrency(price.saleAmount, price.currency)}
            </span>
          ) : (
            <span className="text-mute">—</span>
          ),
      },
      {
        key: 'period',
        label: 'Vigencia',
        sortValue: (price) => price.startsAt ?? '',
        render: (price) => {
          if (!price.startsAt && !price.endsAt) {
            return <span className="text-mute">Permanente</span>
          }
          return (
            <span className="text-xs text-mute">
              {price.startsAt ? `desde ${formatDate(price.startsAt)}` : 'sin inicio'}
              {price.endsAt ? ` hasta ${formatDate(price.endsAt)}` : ''}
            </span>
          )
        },
      },
      {
        key: 'status',
        label: 'Estado',
        sortValue: (price) => (price.active ? 1 : 0),
        render: (price) =>
          price.active ? (
            <Badge tone="success">
              {price.startsAt && new Date(price.startsAt) > new Date() ? 'Programado' : 'Activo'}
            </Badge>
          ) : (
            <Badge tone="danger">Desactivado</Badge>
          ),
      },
      {
        key: 'actions',
        label: 'Acciones',
        align: 'right',
        render: (price) => (
          <div className="flex justify-end gap-1">
            <button
              type="button"
              onClick={() => openEdit(price)}
              aria-label={`Editar precio de ${price.productName}`}
              className="rounded-lg p-2 text-mute transition-colors hover:bg-sand hover:text-ink"
            >
              <Icon name="edit" size={18} />
            </button>
            <button
              type="button"
              onClick={() => setConfirmId(price.id)}
              aria-label={`Desactivar precio de ${price.productName}`}
              className="rounded-lg p-2 text-mute transition-colors hover:bg-red-50 hover:text-danger"
            >
              <Icon name="trash" size={18} />
            </button>
          </div>
        ),
      },
    ]

  if (isLoading) return <LoadingState label="Cargando precios…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div>
      <StatsGrid
        stats={[
          { label: 'Precios', value: stats.total, icon: 'tag', tone: 'brand' },
          { label: 'Activos', value: stats.active, icon: 'check-circle', tone: 'success' },
          { label: 'Desactivados', value: stats.inactive, icon: 'eye', tone: 'warning' },
          { label: 'Productos sin precio', value: stats.withoutPrice, icon: 'package', tone: 'danger' },
        ]}
      />

      <div className="mb-6">
        <PageToolbar
          searchValue={term}
          onSearchChange={setTerm}
          searchPlaceholder="Buscar por nombre o SKU…"
          filters={
            <Select value={currencyFilter} onChange={(event) => setCurrencyFilter(event.target.value as Currency | 'all')} className="w-40">
              <option value="all">Todas las monedas</option>
              <option value="PEN">Soles (PEN)</option>
              <option value="USD">Dólares (USD)</option>
            </Select>
          }
          actions={
            <Button variant="accent" onClick={openNew}>
              <Icon name="plus" size={18} />
              Nuevo precio
            </Button>
          }
        />
      </div>

      {!filtered || filtered.length === 0 ? (
        <EmptyState
          icon="tag"
          title="No hay precios para mostrar"
          description="Creá un precio para que los productos aparezcan con precio en la tienda. Sin precio, no se pueden vender."
          action={
            <Button onClick={openNew}>
              <Icon name="plus" size={18} />
              Nuevo precio
            </Button>
          }
        />
      ) : (
        <AdminTable columns={columns} rows={filtered} rowKey={(price) => price.id} pageSize={20} />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Precio: ${editing.productName}` : 'Nuevo precio'}
        size="lg"
      >
        <form noValidate onSubmit={onSubmit} className="grid gap-4">
          {editing ? (
            <p className="text-sm text-mute">
              {editing.productName} · {editing.sku}
            </p>
          ) : (
            <Field label="Producto" error={errors.productId?.message}>
              <Select invalid={!!errors.productId} {...register('productId')}>
                {products?.map((product) => {
                  const used = currenciesForProduct(product.id)
                  return (
                    <option key={product.id} value={product.id} disabled={used.size >= 2}>
                      {product.name} — {product.sku}
                      {used.size >= 2 ? ' (ya tiene PEN y USD)' : ` (${used.size > 0 ? `ya tiene ${[...used].join(' y ')}` : 'sin precio'})`}
                    </option>
                  )
                })}
              </Select>
            </Field>
          )}
          <Field label="Moneda" error={errors.currency?.message}>
            <Select invalid={!!errors.currency} {...register('currency')}>
              <option value="PEN">PEN — Sol peruano</option>
              <option value="USD">USD — Dólar</option>
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Precio regular" error={errors.regularAmount?.message}>
              <Input type="number" min={0} step="0.01" invalid={!!errors.regularAmount} {...register('regularAmount')} />
            </Field>
            <Field label="Precio de oferta (opcional)" error={errors.saleAmount?.message}>
              <Input type="number" min={0} step="0.01" invalid={!!errors.saleAmount} {...register('saleAmount')} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Inicio de vigencia" hint="Déjalo vacío para inicio inmediato.">
              <Input type="datetime-local" {...register('startsAt')} />
            </Field>
            <Field label="Fin de vigencia" hint="Vacío = sin fecha de fin.">
              <Input type="datetime-local" {...register('endsAt')} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="accent-brand-800" {...register('active')} />
            Precio activo (visible en la tienda)
          </label>
          <p className="rounded-lg bg-amber-50 p-3 text-xs text-warning">
            Regla de negocio en el servidor: <strong>sale_amount ≤ regular_amount</strong> y precios no
            negativos. Los totales se recalculan en el backend.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {editing ? 'Guardar cambios' : 'Crear precio'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmId != null}
        title="Desactivar precio"
        description="El precio se quitará de la tienda (no se borra físico, queda desactivado). ¿Continuar?"
        confirmLabel="Desactivar"
        destructive
        loading={confirmDeleting}
        onConfirm={() => void onDelete()}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  )
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return 'Ocurrió un error inesperado.'
}