import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { adjustSchema, trackingSchema, setStockSchema, registerInventorySchema } from '@/lib/validation/catalog-admin'
import { useQueryClient } from '@tanstack/react-query'
import { PageToolbar } from '@/components/admin/PageToolbar'
import { AdminTable } from '@/components/admin/AdminTable'
import type { AdminTableColumn } from '@/components/admin/AdminTable'
import { StatsGrid } from '@/components/admin/StatsGrid'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Form'
import { Icon } from '@/components/ui/Icon'
import { Modal } from '@/components/ui/Modal'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useInventory, useAllProducts, useStockMovements } from '@/hooks/queries'
import { adjustInventory, setInventoryTracking, setStockQuantity, registerInventory } from '@/data/admin'
import { formatDateTime } from '@/lib/format'
import { useToast } from '@/state/toast-context'
import type { InventoryEntry, StockMovement } from '@/lib/types'
import { cn } from '@/lib/utils'

type AdjustFormValues = z.output<typeof adjustSchema>

type TrackingFormValues = z.output<typeof trackingSchema>

type SetStockFormValues = z.output<typeof setStockSchema>

type RegisterInventoryFormValues = z.output<typeof registerInventorySchema>

export function AdminInventarioPage() {
  useDocumentMeta({ title: 'Inventario · Admin' })
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { data: inventory, isLoading, isError, refetch } = useInventory()
  const { data: products } = useAllProducts()
  const [term, setTerm] = useState('')
  const [lowOnly, setLowOnly] = useState(false)
  const [noControlOnly, setNoControlOnly] = useState(false)
  const [adjusting, setAdjusting] = useState<InventoryEntry | null>(null)
  const [editingTarget, setEditingTarget] = useState<InventoryEntry | null>(null)
  const [trackingTarget, setTrackingTarget] = useState<InventoryEntry | null>(null)
  const [historyTarget, setHistoryTarget] = useState<InventoryEntry | null>(null)
  const [creating, setCreating] = useState(false)

  const {
    register: registerAdjust,
    handleSubmit: handleSubmitAdjust,
    reset: resetAdjust,
    formState: { errors: adjustErrors, isSubmitting: adjustingSaving },
  } = useForm<z.input<typeof adjustSchema>, unknown, AdjustFormValues>({
    resolver: zodResolver(adjustSchema),
  })

  const {
    register: registerTracking,
    handleSubmit: handleSubmitTracking,
    reset: resetTracking,
    formState: { errors: trackingErrors, isSubmitting: trackingSaving },
  } = useForm<z.input<typeof trackingSchema>, unknown, TrackingFormValues>({
    resolver: zodResolver(trackingSchema),
  })

  const {
    register: registerSetStock,
    handleSubmit: handleSubmitSetStock,
    reset: resetSetStock,
    formState: { errors: setStockErrors, isSubmitting: setStockSaving },
  } = useForm<z.input<typeof setStockSchema>, unknown, SetStockFormValues>({
    resolver: zodResolver(setStockSchema),
  })

  const {
    register: registerInventoryForm,
    handleSubmit: handleSubmitRegisterInventory,
    reset: resetRegisterInventory,
    formState: { errors: registerErrors, isSubmitting: registerSaving },
  } = useForm<z.input<typeof registerInventorySchema>, unknown, RegisterInventoryFormValues>({
    resolver: zodResolver(registerInventorySchema),
    defaultValues: { productId: '', quantity: 0, threshold: 5, track: true },
  })

  const { data: movements, isLoading: loadingMovements } = useStockMovements(historyTarget?.productId ?? '')

  const inventoryProductIds = useMemo(() => new Set((inventory ?? []).map((e) => e.productId)), [inventory])

  const productsWithoutInventory = useMemo(
    () => (products ?? []).filter((p) => p.active && !inventoryProductIds.has(p.id)),
    [products, inventoryProductIds],
  )

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase()
    return (inventory ?? []).filter((entry) => {
      const matchesQuery =
        !query || [entry.productName, entry.sku].join(' ').toLowerCase().includes(query)
      const matchesLow =
        !lowOnly || (entry.trackInventory && entry.stockQuantity <= entry.lowStockThreshold)
      const matchesNoControl = !noControlOnly || !entry.trackInventory
      return matchesQuery && matchesLow && matchesNoControl
    })
  }, [inventory, term, lowOnly, noControlOnly])

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['inventory'] }).then(() => refetch())

  const openCreate = () => {
    setCreating(true)
    resetRegisterInventory({ productId: productsWithoutInventory[0]?.id ?? '', quantity: 0, threshold: 5, track: true })
  }

  const onRegisterInventory = handleSubmitRegisterInventory(async (values: RegisterInventoryFormValues) => {
    try {
      await registerInventory(values.productId, values.quantity, values.threshold, values.track)
      toast({ title: 'Inventario registrado', message: `${values.quantity} unidades iniciales`, tone: 'success' })
      await invalidate()
      setCreating(false)
    } catch (error) {
      toast({ title: 'Error al registrar', message: errorMessage(error), tone: 'error' })
    }
  })

  const openAdjust = (entry: InventoryEntry) => {
    setAdjusting(entry)
    resetAdjust({ type: 'in', delta: 1, reason: '' })
  }

  const openTracking = (entry: InventoryEntry) => {
    setTrackingTarget(entry)
    resetTracking({ track: entry.trackInventory, threshold: entry.lowStockThreshold })
  }

  const openEditStock = (entry: InventoryEntry) => {
    setEditingTarget(entry)
    resetSetStock({ quantity: entry.stockQuantity, reason: '' })
  }

  const onSetStock = handleSubmitSetStock(async (values: SetStockFormValues) => {
    if (!editingTarget) return
    try {
      await setStockQuantity(editingTarget.productId, values.quantity, values.reason)
      toast({
        title: 'Stock actualizado',
        message: `${editingTarget.productName}: ${values.quantity} unidades`,
        tone: 'success',
      })
      await invalidate()
      setEditingTarget(null)
    } catch (error) {
      toast({ title: 'Error al editar stock', message: errorMessage(error), tone: 'error' })
    }
  })

  const onAdjust = handleSubmitAdjust(async (values: AdjustFormValues) => {
    if (!adjusting) return
    const delta = values.type === 'in' ? values.delta : -values.delta
    try {
      await adjustInventory(adjusting.productId, delta, values.reason)
      toast({
        title: 'Movimiento registrado',
        message: `${delta > 0 ? '+' : ''}${delta} unidades de ${adjusting.productName}`,
        tone: 'success',
      })
      await invalidate()
      setAdjusting(null)
    } catch (error) {
      toast({ title: 'Error al ajustar', message: errorMessage(error), tone: 'error' })
    }
  })

  const onTracking = handleSubmitTracking(async (values: TrackingFormValues) => {
    if (!trackingTarget) return
    try {
      await setInventoryTracking(trackingTarget.productId, values.track, values.threshold)
      toast({
        title: values.track ? 'Control de stock activado' : 'Control de stock desactivado',
        message: trackingTarget.productName,
        tone: 'success',
      })
      await invalidate()
      setTrackingTarget(null)
    } catch (error) {
      toast({ title: 'Error', message: errorMessage(error), tone: 'error' })
    }
  })

  const stats = {
    total: inventory?.length ?? 0,
    low: inventory?.filter(
      (entry) => entry.trackInventory && entry.stockQuantity <= entry.lowStockThreshold,
    ).length ?? 0,
    noControl: inventory?.filter((entry) => !entry.trackInventory).length ?? 0,
    available:
      inventory?.reduce(
        (sum, entry) => sum + Math.max(0, entry.stockQuantity - entry.reservedQuantity),
        0,
      ) ?? 0,
  }

  const columns: AdminTableColumn<InventoryEntry>[] = [
      {
        key: 'product',
        label: 'Producto',
        sortValue: (entry) => entry.productName,
        render: (entry) => (
          <div>
            <p className="font-medium">{entry.productName}</p>
            <p className="text-xs text-mute">{entry.sku}</p>
          </div>
        ),
      },
      {
        key: 'available',
        label: 'Disponible',
        align: 'right',
        sortValue: (entry) => entry.stockQuantity - entry.reservedQuantity,
        render: (entry) => {
          const available = entry.stockQuantity - entry.reservedQuantity
          return (
            <span
              className={cn(
                'font-semibold tabular-nums',
                available < 0 ? 'text-danger' : available <= entry.lowStockThreshold ? 'text-warning' : '',
              )}
            >
              {available}
            </span>
          )
        },
      },
      {
        key: 'reserved',
        label: 'Reservado',
        align: 'right',
        render: (entry) => <span className="tabular-nums text-mute">{entry.reservedQuantity}</span>,
      },
      {
        key: 'stock',
        label: 'Stock físico',
        align: 'right',
        sortValue: (entry) => entry.stockQuantity,
        render: (entry) => <span className="tabular-nums">{entry.stockQuantity}</span>,
      },
      {
        key: 'tracking',
        label: 'Control',
        sortValue: (entry) => (entry.trackInventory ? 1 : 0),
        render: (entry) => {
          const low = entry.trackInventory && entry.stockQuantity <= entry.lowStockThreshold
          return entry.trackInventory ? (
            low ? <Badge tone="danger">Stock bajo</Badge> : <Badge tone="success">OK</Badge>
          ) : (
            <Badge tone="default">Sin control</Badge>
          )
        },
      },
      {
        key: 'threshold',
        label: 'Umbral',
        align: 'right',
        render: (entry) => (
          <span className="tabular-nums text-mute">{entry.trackInventory ? entry.lowStockThreshold : '—'}</span>
        ),
      },
      {
        key: 'actions',
        label: 'Acciones',
        align: 'right',
        render: (entry) => (
          <div className="flex justify-end gap-1">
            <button
              type="button"
              onClick={() => openTracking(entry)}
              aria-label={`Configurar control de ${entry.productName}`}
              title="Configurar control de stock"
              className="rounded-lg p-2 text-mute transition-colors hover:bg-sand hover:text-ink"
            >
              <Icon name="shield" size={18} />
            </button>
            <button
              type="button"
              onClick={() => setHistoryTarget(entry)}
              aria-label={`Historial de ${entry.productName}`}
              title="Ver historial de movimientos"
              className="rounded-lg p-2 text-mute transition-colors hover:bg-sand hover:text-ink"
            >
              <Icon name="file-text" size={18} />
            </button>
            <button
              type="button"
              onClick={() => openEditStock(entry)}
              aria-label={`Editar stock de ${entry.productName}`}
              title="Establecer cantidad exacta"
              className="rounded-lg p-2 text-mute transition-colors hover:bg-sand hover:text-ink"
            >
              <Icon name="pencil" size={18} />
            </button>
            <button
              type="button"
              onClick={() => openAdjust(entry)}
              aria-label={`Ajustar stock de ${entry.productName}`}
              title="Registrar ingreso o salida"
              className="rounded-lg p-2 text-mute transition-colors hover:bg-sand hover:text-ink"
            >
              <Icon name="edit" size={18} />
            </button>
          </div>
        ),
      },
    ]

  if (isLoading) return <LoadingState label="Cargando inventario…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div>
      <StatsGrid
        stats={[
          { label: 'Productos', value: stats.total, icon: 'package', tone: 'brand' },
          { label: 'Stock bajo', value: stats.low, icon: 'warning', tone: 'danger' },
          { label: 'Sin control', value: stats.noControl, icon: 'shield', tone: 'warning' },
          { label: 'Unidades disponibles', value: stats.available, icon: 'box', tone: 'success' },
        ]}
      />

      <div className="mb-6">
        <PageToolbar
          searchValue={term}
          onSearchChange={setTerm}
          searchPlaceholder="Buscar por nombre o SKU…"
          filters={
            <>
              <button
                type="button"
                onClick={() => setLowOnly((current) => !current)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium transition-colors',
                  lowOnly
                    ? 'border-danger/40 bg-red-50 text-danger'
                    : 'border-line bg-white text-mute hover:bg-sand',
                )}
              >
                Stock bajo
              </button>
              <button
                type="button"
                onClick={() => setNoControlOnly((current) => !current)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium transition-colors',
                  noControlOnly
                    ? 'border-warning/40 bg-amber-50 text-warning'
                    : 'border-line bg-white text-mute hover:bg-sand',
                )}
              >
                Sin control
              </button>
            </>
          }
          actions={
            <Button variant="accent" onClick={openCreate} disabled={productsWithoutInventory.length === 0}>
              <Icon name="plus" size={18} />
              Registrar inventario
            </Button>
          }
        />
      </div>

      {!filtered || filtered.length === 0 ? (
        <EmptyState
          icon="box"
          title="No hay registros de inventario"
          description={
            productsWithoutInventory.length > 0
              ? 'Usá "Registrar inventario" para crear el primer registro de stock.'
              : 'Todos los productos tienen inventario registrado.'
          }
        />
      ) : (
        <AdminTable columns={columns} rows={filtered} rowKey={(entry) => entry.productId} pageSize={20} />
      )}

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Registrar inventario"
        size="sm"
      >
        <form noValidate onSubmit={onRegisterInventory} className="grid gap-4">
          <Field label="Producto" error={registerErrors.productId?.message}>
            <Select invalid={!!registerErrors.productId} {...registerInventoryForm('productId')}>
              {productsWithoutInventory.length === 0 && <option value="">Sin productos disponibles</option>}
              {productsWithoutInventory.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.sku})
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Cantidad inicial" error={registerErrors.quantity?.message}>
            <Input type="number" min={0} step={1} invalid={!!registerErrors.quantity} {...registerInventoryForm('quantity')} />
          </Field>
          <Field label="Umbral de stock bajo" error={registerErrors.threshold?.message} hint="Se alertará cuando el stock llegue a este valor o menos.">
            <Input type="number" min={0} step={1} invalid={!!registerErrors.threshold} {...registerInventoryForm('threshold')} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="accent-brand-800" {...registerInventoryForm('track')} />
            Controlar stock de este producto
          </label>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setCreating(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={registerSaving}>
              Registrar
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={editingTarget != null}
        onClose={() => setEditingTarget(null)}
        title={`Editar stock: ${editingTarget?.productName ?? ''}`}
        size="sm"
      >
        {editingTarget && (
          <form noValidate onSubmit={onSetStock} className="grid gap-4">
            <div className="rounded-xl bg-sand p-4 text-sm">
              Stock actual: <strong>{editingTarget.stockQuantity}</strong> · Reservado:{' '}
              <strong>{editingTarget.reservedQuantity}</strong> · Disponible:{' '}
              <strong>{editingTarget.stockQuantity - editingTarget.reservedQuantity}</strong>
            </div>
            <Field label="Nueva cantidad de stock" error={setStockErrors.quantity?.message}>
              <Input type="number" min={0} step={1} invalid={!!setStockErrors.quantity} {...registerSetStock('quantity')} />
            </Field>
            <Field label="Motivo" error={setStockErrors.reason?.message} hint="Queda registrado en el historial, no se puede editar.">
              <Input
                placeholder="Ej.: corrección de inventario físico"
                invalid={!!setStockErrors.reason}
                {...registerSetStock('reason')}
              />
            </Field>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setEditingTarget(null)}>
                Cancelar
              </Button>
              <Button type="submit" loading={setStockSaving}>
                Guardar stock
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={adjusting != null}
        onClose={() => setAdjusting(null)}
        title={`Ajustar stock: ${adjusting?.productName ?? ''}`}
        size="sm"
      >
        {adjusting && (
          <form noValidate onSubmit={onAdjust} className="grid gap-4">
            <div className="rounded-xl bg-sand p-4 text-sm">
              Stock físico: <strong>{adjusting.stockQuantity}</strong> · Reservado:{' '}
              <strong>{adjusting.reservedQuantity}</strong> · Disponible:{' '}
              <strong>{adjusting.stockQuantity - adjusting.reservedQuantity}</strong>
            </div>
            <Field label="Tipo de movimiento">
              <Select {...registerAdjust('type')}>
                <option value="in">Ingreso — sumar stock</option>
                <option value="out">Salida — restar stock</option>
              </Select>
            </Field>
            <Field label="Unidades" error={adjustErrors.delta?.message}>
              <Input type="number" min={1} step={1} invalid={!!adjustErrors.delta} {...registerAdjust('delta')} />
            </Field>
            <Field label="Motivo" error={adjustErrors.reason?.message} hint="Queda registrado en el historial, no se puede editar.">
              <Input
                placeholder="Ej.: ingreso por compra a proveedor"
                invalid={!!adjustErrors.reason}
                {...registerAdjust('reason')}
              />
            </Field>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setAdjusting(null)}>
                Cancelar
              </Button>
              <Button type="submit" loading={adjustingSaving}>
                Registrar movimiento
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={trackingTarget != null}
        onClose={() => setTrackingTarget(null)}
        title={`Control de stock: ${trackingTarget?.productName ?? ''}`}
        size="sm"
      >
        {trackingTarget && (
          <form noValidate onSubmit={onTracking} className="grid gap-4">
            <Field
              label="Umbral de stock bajo"
              error={trackingErrors.threshold?.message}
              hint="Se alertará cuando el stock físico llegue a este valor o menos."
            >
              <Input
                type="number"
                min={0}
                step={1}
                invalid={!!trackingErrors.threshold}
                {...registerTracking('threshold')}
              />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="accent-brand-800" {...registerTracking('track')} />
              Controlar stock de este producto
            </label>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setTrackingTarget(null)}>
                Cancelar
              </Button>
              <Button type="submit" loading={trackingSaving}>
                Guardar
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={historyTarget != null}
        onClose={() => setHistoryTarget(null)}
        title={`Historial: ${historyTarget?.productName ?? ''}`}
        size="lg"
      >
        {historyTarget && (
          <HistoryMovements movements={movements ?? []} loading={loadingMovements} />
        )}
      </Modal>
    </div>
  )

  function HistoryMovements({ movements, loading }: { movements: StockMovement[]; loading: boolean }) {
    if (loading) return <LoadingState label="Cargando movimientos…" />
    if (movements.length === 0) {
      return <EmptyState icon="file-text" title="Sin movimientos" description="Todavía no hay movimientos registrados para este producto." />
    }
    return (
      <div className="max-h-96 overflow-y-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs text-mute uppercase">
              <th className="px-4 py-2">Fecha</th>
              <th className="px-4 py-2">Tipo</th>
              <th className="px-4 py-2 text-right">Cantidad</th>
              <th className="px-4 py-2">Motivo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {movements.map((movement) => (
              <tr key={movement.id}>
                <td className="px-4 py-3 text-xs text-mute whitespace-nowrap">
                  {formatDateTime(movement.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <MovementBadge type={movement.type} />
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  <span className={cn('font-semibold', movement.delta > 0 ? 'text-success' : 'text-danger')}>
                    {movement.delta > 0 ? '+' : ''}
                    {movement.delta}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-mute">{movement.reason || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
}

function MovementBadge({ type }: { type: StockMovement['type'] }) {
  const tones: Record<StockMovement['type'], 'success' | 'danger' | 'warning' | 'info' | 'default'> = {
    purchase: 'success',
    return: 'success',
    adjustment: 'info',
    reservation: 'warning',
    release: 'default',
    sale: 'danger',
  }
  const labels: Record<StockMovement['type'], string> = {
    purchase: 'Compra',
    return: 'Devolución',
    adjustment: 'Ajuste',
    reservation: 'Reserva',
    release: 'Liberación',
    sale: 'Venta',
  }
  return <Badge tone={tones[type]}>{labels[type]}</Badge>
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return 'Ocurrió un error inesperado.'
}