import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { categorySchema } from '@/lib/validation/catalog-admin'
import { useQueryClient } from '@tanstack/react-query'
import { PageToolbar } from '@/components/admin/PageToolbar'
import { AdminTable } from '@/components/admin/AdminTable'
import type { AdminTableColumn } from '@/components/admin/AdminTable'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { StatsGrid } from '@/components/admin/StatsGrid'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Form'
import { Icon } from '@/components/ui/Icon'
import { Modal } from '@/components/ui/Modal'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useAllCategories, useAllProducts } from '@/hooks/queries'
import {
  createCategory,
  updateCategory,
  setCategoryActive,
  deleteCategory,
} from '@/data/catalog'
import { useToast } from '@/state/toast-context'
import type { Category } from '@/lib/types'
import { cn } from '@/lib/utils'

type CategoryFormValues = z.output<typeof categorySchema>

export function AdminCategoriasPage() {
  useDocumentMeta({ title: 'Categorías · Admin' })
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { data: categories, isLoading, isError, refetch } = useAllCategories()
  const { data: products } = useAllProducts()
  const [term, setTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [confirmActive, setConfirmActive] = useState<{ category: Category; active: boolean } | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [confirmDeleting, setConfirmDeleting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof categorySchema>, unknown, z.output<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
  })

  const productCountByCategory = useMemo(() => {
    const counts = new Map<string, number>()
    for (const product of products ?? []) {
      counts.set(product.categoryId, (counts.get(product.categoryId) ?? 0) + 1)
    }
    return counts
  }, [products])

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase()
    return (categories ?? []).filter((category) => {
      const matchesQuery =
        !query || [category.name, category.slug].join(' ').toLowerCase().includes(query)
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && category.active) ||
        (statusFilter === 'inactive' && category.active !== true)
      return matchesQuery && matchesStatus
    })
  }, [categories, term, statusFilter])

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['categories'] }).then(() => refetch())

  const openNew = () => {
    setEditing(null)
    reset({
      name: '',
      slug: '',
      shortDescription: '',
      description: '',
      seoTitle: '',
      seoDescription: '',
      sortOrder: 0,
    })
    setModalOpen(true)
  }

  const openEdit = (category: Category) => {
    setEditing(category)
    reset({
      name: category.name,
      slug: category.slug,
      shortDescription: category.shortDescription,
      description: category.description,
      seoTitle: category.seoTitle,
      seoDescription: category.seoDescription,
      sortOrder: category.sortOrder,
    })
    setModalOpen(true)
  }

  const onSubmit = handleSubmit(async (values: CategoryFormValues) => {
    try {
      if (editing) {
        await updateCategory({ ...editing, ...values })
        toast({ title: 'Categoría actualizada', message: values.name, tone: 'success' })
      } else {
        await createCategory(values)
        toast({ title: 'Categoría creada', message: values.name, tone: 'success' })
      }
      await invalidate()
      setModalOpen(false)
    } catch (error) {
      toast({ title: 'Error al guardar', message: errorMessage(error), tone: 'error' })
    }
  })

  const onToggleActive = async () => {
    if (!confirmActive) return
    const { category, active } = confirmActive
    await setCategoryActive(category.id, !active)
    toast({
      title: active ? 'Categoría desactivada' : 'Categoría activada',
      message: category.name,
      tone: 'info',
    })
    setConfirmActive(null)
    await invalidate()
  }

  const onDelete = async () => {
    if (!confirmId) return
    const category = categories?.find((item) => item.id === confirmId)
    setConfirmDeleting(true)
    try {
      await deleteCategory(confirmId)
      toast({ title: 'Categoría eliminada', message: category?.name, tone: 'error' })
      setConfirmId(null)
      await invalidate()
    } catch {
      toast({
        title: 'No se pudo eliminar',
        message: 'La categoría tiene productos asociados. Mové o eliminá sus productos primero.',
        tone: 'error',
      })
    } finally {
      setConfirmDeleting(false)
    }
  }

  const stats = {
    total: categories?.length ?? 0,
    active: categories?.filter((category) => category.active).length ?? 0,
    inactive: categories?.filter((category) => !category.active).length ?? 0,
    products: (productCountByCategory.size ?? 0),
  }

  const columns: AdminTableColumn<Category>[] = [
      {
        key: 'name',
        label: 'Categoría',
        sortValue: (category) => category.name,
        render: (category) => (
          <div>
            <p className={cn('font-medium', !category.active && 'text-mute')}>{category.name}</p>
            <p className="text-xs text-brand-700">/{category.slug}</p>
          </div>
        ),
      },
      {
        key: 'description',
        label: 'Descripción',
        render: (category) => <span className="line-clamp-1 text-mute">{category.shortDescription}</span>,
      },
      {
        key: 'products',
        label: 'Productos',
        align: 'right',
        sortValue: (category) => productCountByCategory.get(category.id) ?? 0,
        render: (category) => (
          <span className="tabular-nums">{productCountByCategory.get(category.id) ?? 0}</span>
        ),
      },
      {
        key: 'sort_order',
        label: 'Orden',
        align: 'right',
        sortValue: (category) => category.sortOrder,
        render: (category) => <span className="tabular-nums text-mute">{category.sortOrder}</span>,
      },
      {
        key: 'status',
        label: 'Estado',
        sortValue: (category) => (category.active ? 1 : 0),
        render: (category) => (
          <Badge tone={category.active ? 'success' : 'danger'}>
            {category.active ? 'Activa' : 'Inactiva'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        label: 'Acciones',
        align: 'right',
        render: (category) => (
          <div className="flex justify-end gap-1">
            <button
              type="button"
              onClick={() => openEdit(category)}
              aria-label={`Editar categoría ${category.name}`}
              className="rounded-lg p-2 text-mute transition-colors hover:bg-sand hover:text-ink"
            >
              <Icon name="edit" size={18} />
            </button>
            <button
              type="button"
              onClick={() => setConfirmActive({ category, active: category.active })}
              aria-label={category.active ? `Desactivar ${category.name}` : `Activar ${category.name}`}
              className={cn(
                'rounded-lg p-2 transition-colors',
                category.active
                  ? 'text-mute hover:bg-red-50 hover:text-danger'
                  : 'text-mute hover:bg-green-50 hover:text-success',
              )}
            >
              <Icon name={category.active ? 'eye' : 'check-circle'} size={18} />
            </button>
            <button
              type="button"
              onClick={() => setConfirmId(category.id)}
              aria-label={`Eliminar categoría ${category.name}`}
              className="rounded-lg p-2 text-mute transition-colors hover:bg-red-50 hover:text-danger"
            >
              <Icon name="trash" size={18} />
            </button>
          </div>
        ),
      },
    ]

  if (isLoading) return <LoadingState label="Cargando categorías…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div>
      <StatsGrid
        stats={[
          { label: 'Categorías', value: stats.total, icon: 'tag', tone: 'brand' },
          { label: 'Activas', value: stats.active, icon: 'check-circle', tone: 'success' },
          { label: 'Inactivas', value: stats.inactive, icon: 'eye', tone: 'warning' },
          { label: 'Categorías con productos', value: stats.products, icon: 'package', tone: 'default' },
        ]}
      />

      <div className="mb-6">
        <PageToolbar
          searchValue={term}
          onSearchChange={setTerm}
          searchPlaceholder="Buscar por nombre o slug…"
          filters={
            <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-36">
              <option value="all">Todos los estados</option>
              <option value="active">Solo activas</option>
              <option value="inactive">Solo inactivas</option>
            </Select>
          }
          actions={
            <Button variant="accent" onClick={openNew}>
              <Icon name="plus" size={18} />
              Nueva categoría
            </Button>
          }
        />
      </div>

      {!filtered || filtered.length === 0 ? (
        <EmptyState
          icon="tag"
          title="No hay categorías"
          description={
            term || statusFilter !== 'all'
              ? 'Ajustá tus filtros o crea una nueva categoría.'
              : 'Creá categorías para organizar tu catálogo.'
          }
        />
      ) : (
        <AdminTable columns={columns} rows={filtered} rowKey={(category) => category.id} pageSize={15} />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar categoría' : 'Nueva categoría'}
        size="lg"
      >
        <form noValidate onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre" error={errors.name?.message}>
              <Input invalid={!!errors.name} {...register('name')} />
            </Field>
            <Field label="Slug (URL)" error={errors.slug?.message} hint="Ej.: cafe, cacao">
              <Input invalid={!!errors.slug} {...register('slug')} />
            </Field>
          </div>
          <Field label="Descripción breve" error={errors.shortDescription?.message}>
            <Textarea rows={2} invalid={!!errors.shortDescription} {...register('shortDescription')} />
          </Field>
          <Field label="Descripción completa" error={errors.description?.message}>
            <Textarea rows={3} invalid={!!errors.description} {...register('description')} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Título SEO" error={errors.seoTitle?.message}>
              <Input invalid={!!errors.seoTitle} {...register('seoTitle')} />
            </Field>
            <Field label="Descripción SEO" error={errors.seoDescription?.message}>
              <Input invalid={!!errors.seoDescription} {...register('seoDescription')} />
            </Field>
          </div>
          <Field label="Orden de navegación" error={errors.sortOrder?.message} hint="Menor número, primero en la tienda.">
            <Input
              type="number"
              min={0}
              step={1}
              invalid={!!errors.sortOrder}
              {...register('sortOrder')}
            />
          </Field>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {editing ? 'Guardar cambios' : 'Crear categoría'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmActive != null}
        title={confirmActive?.active ? 'Desactivar categoría' : 'Activar categoría'}
        description={`¿Confirmás que querés ${
          confirmActive?.active ? 'desactivar' : 'activar'
        } "${confirmActive?.category.name}" en la tienda?`}
        confirmLabel={confirmActive?.active ? 'Desactivar' : 'Activar'}
        destructive={false}
        onConfirm={() => void onToggleActive()}
        onCancel={() => setConfirmActive(null)}
      />

      <ConfirmDialog
        open={confirmId != null}
        title="Eliminar categoría"
        description="La categoría solo se eliminará si no tiene productos asociados. En caso contrario se rechazará la operación."
        confirmLabel="Eliminar"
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