import { useMemo, useRef, useState } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { productSchema } from '@/lib/validation/catalog-admin'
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
import { ProductArt } from '@/components/ui/ProductArt'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useAllCategories, useAllProducts, useInventory } from '@/hooks/queries'
import {
  createProduct,
  updateProduct,
  toggleProductActive,
  deleteProduct,
  setProductImages,
  upsertPrice,
  type ProductInput,
} from '@/data/catalog'
import { registerInventory } from '@/data/admin'
import { uploadProductImage } from '@/data/storage'
import { formatCurrency } from '@/lib/format'
import { useToast } from '@/state/toast-context'
import type { Product, InventoryEntry } from '@/lib/types'
import { cn } from '@/lib/utils'

type ProductFormValues = z.output<typeof productSchema>

export function AdminProductosPage() {
  useDocumentMeta({ title: 'Productos · Admin' })
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { data: products, isLoading, isError, refetch } = useAllProducts()
  const { data: categories } = useAllCategories()
  const { data: inventory } = useInventory()
  const [term, setTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [lowStockOnly, setLowStockOnly] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [confirmDeleting, setConfirmDeleting] = useState(false)
  const [confirmActive, setConfirmActive] = useState<{ product: Product; active: boolean } | null>(null)
  const [uploading, setUploading] = useState(false)
  const [priceExpanded, setPriceExpanded] = useState(false)
  const [inventoryExpanded, setInventoryExpanded] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof productSchema>, unknown, z.output<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      images: [],
      attributes: [],
      featured: false,
      active: true,
      currency: 'PEN',
      trackInventory: true,
      lowStockThreshold: 5,
    },
  })

  const imagesField = useFieldArray({ control, name: 'images' })
  const attributesField = useFieldArray({ control, name: 'attributes' })
  const watchedImages = useWatch({ control, name: 'images' })
  const watchedCurrency = useWatch({ control, name: 'currency' })
  const watchedTrackInventory = useWatch({ control, name: 'trackInventory' })
  const watchedRegularAmount = useWatch({ control, name: 'regularAmount' })

  const onUploadImages = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return
    setUploading(true)
    try {
      const uploaded: { url: string; alt: string }[] = []
      for (const file of files) {
        const url = await uploadProductImage(file)
        uploaded.push({ url, alt: file.name.replace(/\.[^.]+$/, '') })
      }
      imagesField.append(uploaded)
      toast({ title: 'Imágenes subidas', message: `${uploaded.length} archivo(s)`, tone: 'success' })
    } catch (error) {
      toast({ title: 'Error al subir', message: errorMessage(error), tone: 'error' })
    } finally {
      setUploading(false)
    }
  }

  const inventoryMap = useMemo(() => {
    const map = new Map<string, InventoryEntry>()
    for (const entry of inventory ?? []) map.set(entry.productId, entry)
    return map
  }, [inventory])

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase()
    return (products ?? []).filter((product) => {
      const matchesQuery =
        !query ||
        [product.name, product.sku, product.origin].join(' ').toLowerCase().includes(query)
      const matchesCategory = categoryFilter === 'all' || product.categoryId === categoryFilter
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && product.active) ||
        (statusFilter === 'inactive' && !product.active)
      const matchesLowStock =
        !lowStockOnly ||
        (() => {
          const inv = inventoryMap.get(product.id)
          return inv && inv.trackInventory && inv.stockQuantity <= inv.lowStockThreshold
        })()
      return matchesQuery && matchesCategory && matchesStatus && matchesLowStock
    })
  }, [products, term, categoryFilter, statusFilter, lowStockOnly, inventoryMap])

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['products'] }).then(() => refetch())

  const openNew = () => {
    setEditing(null)
    reset({
      name: '',
      sku: '',
      slug: '',
      categoryId: categories?.[0]?.id ?? '',
      shortDescription: '',
      description: '',
      origin: '',
      weight: '',
      featured: false,
      active: true,
      seoTitle: '',
      seoDescription: '',
      images: [],
      attributes: [],
      currency: 'PEN',
      trackInventory: true,
      lowStockThreshold: 5,
    })
    setPriceExpanded(false)
    setInventoryExpanded(false)
    setModalOpen(true)
  }

  const openEdit = (product: Product) => {
    setEditing(product)
    reset({
      name: product.name,
      sku: product.sku,
      slug: product.slug,
      categoryId: product.categoryId,
      shortDescription: product.shortDescription,
      description: product.description,
      origin: product.origin,
      weight: product.weight,
      featured: product.featured,
      active: product.active,
      seoTitle: product.seoTitle,
      seoDescription: product.seoDescription,
      images: product.images.map((image) => ({ url: image.url, alt: image.alt })),
      attributes: product.attributes.filter((attribute) => attribute.name !== 'weight').map((attribute) => ({
        name: attribute.name,
        value: attribute.value,
      })),
      currency: product.price?.currency ?? 'PEN',
      regularAmount: product.price?.regularAmount ?? undefined,
      saleAmount: product.price?.saleAmount ?? undefined,
      trackInventory: inventoryMap.get(product.id)?.trackInventory ?? true,
      stockQuantity: inventoryMap.get(product.id)?.stockQuantity ?? undefined,
      lowStockThreshold: inventoryMap.get(product.id)?.lowStockThreshold ?? 5,
    })
    setPriceExpanded(!!product.price)
    setInventoryExpanded(!!inventoryMap.get(product.id))
    setModalOpen(true)
  }

  const onSubmit = handleSubmit(async (values: ProductFormValues) => {
    const input: ProductInput = {
      sku: values.sku,
      slug: values.slug,
      name: values.name,
      shortDescription: values.shortDescription,
      description: values.description,
      categoryId: values.categoryId,
      featured: values.featured,
      active: values.active,
      origin: values.origin,
      weight: values.weight,
      seoTitle: values.seoTitle,
      seoDescription: values.seoDescription,
      attributes: values.attributes,
    }
    let productId: string
    const warnings: string[] = []

    try {
      if (editing) {
        const result = await updateProduct({ id: editing.id, ...input })
        productId = result.id
        toast({ title: 'Producto actualizado', message: values.name, tone: 'success' })
      } else {
        const result = await createProduct(input)
        productId = result.id
        toast({ title: 'Producto creado', message: values.name, tone: 'success' })
      }

      if (values.images.length > 0 || editing?.images.length) {
        await setProductImages(productId, values.images)
      }

      if (values.regularAmount != null && values.regularAmount > 0) {
        try {
          await upsertPrice({
            priceId: editing?.price?.id ?? null,
            productId,
            currency: values.currency,
            regularAmount: values.regularAmount,
            saleAmount: values.saleAmount ?? null,
            startsAt: null,
            endsAt: null,
            active: true,
          })
        } catch {
          warnings.push('precio')
        }
      }

      if (!editing && values.trackInventory) {
        try {
          await registerInventory(
            productId,
            values.stockQuantity ?? 0,
            values.lowStockThreshold ?? 5,
            values.trackInventory,
          )
        } catch {
          warnings.push('inventario')
        }
      }

      if (warnings.length > 0) {
        toast({
          title: 'Producto guardado',
          message: `No se pudo guardar: ${warnings.join(' y ')}. Editá el producto para completarlo.`,
          tone: 'info',
        })
      }

      await invalidate()
      setModalOpen(false)
    } catch (error) {
      toast({ title: 'Error al guardar', message: errorMessage(error), tone: 'error' })
    }
  })

  const onToggleActive = async () => {
    if (!confirmActive) return
    const { product, active } = confirmActive
    await toggleProductActive(product.id)
    toast({
      title: active ? 'Producto desactivado' : 'Producto activado',
      message: product.name,
      tone: 'info',
    })
    setConfirmActive(null)
    await invalidate()
  }

  const onDelete = async () => {
    if (!confirmId) return
    setConfirmDeleting(true)
    try {
      await deleteProduct(confirmId)
      toast({
        title: 'Producto eliminado',
        message: 'Se eliminó el producto y todo su historial.',
        tone: 'error',
      })
      setConfirmId(null)
      await invalidate()
    } catch (error) {
      toast({ title: 'Error al eliminar', message: errorMessage(error), tone: 'error' })
    } finally {
      setConfirmDeleting(false)
    }
  }

  const stats = {
    total: products?.length ?? 0,
    active: products?.filter((product) => product.active).length ?? 0,
    withoutPrice: products?.filter((product) => product.price == null).length ?? 0,
    featured: products?.filter((product) => product.featured).length ?? 0,
    lowStock:
      products?.filter((product) => {
        const inv = inventoryMap.get(product.id)
        return inv && inv.trackInventory && inv.stockQuantity <= inv.lowStockThreshold
      }).length ?? 0,
  }

  const columns: AdminTableColumn<Product>[] = [
    {
      key: 'name',
      label: 'Producto',
        sortValue: (product) => product.name,
        render: (product) => (
          <div className="flex items-center gap-3">
            <div className="w-10 shrink-0 overflow-hidden rounded-md border border-line">
              <ProductArt
                variant={product.categoryId}
                label={product.name}
                src={product.images[0]?.url}
                className="aspect-square"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium">{product.name}</p>
              <p className="text-xs text-mute">{product.sku}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'category',
        label: 'Categoría',
        sortValue: (product) =>
          categories?.find((category) => category.id === product.categoryId)?.name ?? '',
        render: (product) => (
          <span className="text-mute">
            {categories?.find((category) => category.id === product.categoryId)?.name ?? '—'}
          </span>
        ),
      },
      {
        key: 'price',
        label: 'Precio',
        align: 'right',
        sortValue: (product) => product.price?.regularAmount ?? -1,
        render: (product) =>
          product.price ? (
            <span className="tabular-nums">
              {formatCurrency(product.price.saleAmount ?? product.price.regularAmount, product.price.currency)}
            </span>
          ) : (
            <span className="text-mute">—</span>
          ),
      },
      {
        key: 'stock',
        label: 'Stock',
        align: 'right',
        sortValue: (product) => {
          const inv = inventoryMap.get(product.id)
          if (!inv || !inv.trackInventory) return -1
          return inv.stockQuantity - inv.reservedQuantity
        },
        render: (product) => {
          const inv = inventoryMap.get(product.id)
          if (!inv || !inv.trackInventory) {
            return <span className="text-mute">—</span>
          }
          const available = inv.stockQuantity - inv.reservedQuantity
          const isLow = inv.stockQuantity <= inv.lowStockThreshold
          return (
            <div className="flex flex-col items-end gap-0.5">
              <span
                className={cn(
                  'font-semibold tabular-nums',
                  available < 0 ? 'text-danger' : isLow ? 'text-warning' : 'text-success',
                )}
              >
                {available}
              </span>
              {inv.stockQuantity <= 0 ? (
                <Badge tone="danger">Sin stock</Badge>
              ) : isLow ? (
                <Badge tone="warning">Stock bajo</Badge>
              ) : (
                <Badge tone="success">OK</Badge>
              )}
            </div>
          )
        },
      },
      {
        key: 'role',
        label: 'Rol',
        render: (product) => (
          <div className="flex flex-wrap items-center gap-1">
            {product.featured && <Badge tone="brand">Destacado</Badge>}
            {product.origin && <Badge tone="default">{product.origin}</Badge>}
          </div>
        ),
      },
      {
        key: 'status',
        label: 'Estado',
        sortValue: (product) => (product.active ? 1 : 0),
        render: (product) => (
          <Badge tone={product.active ? 'success' : 'danger'}>{product.active ? 'Activo' : 'Inactivo'}</Badge>
        ),
      },
      {
        key: 'actions',
        label: 'Acciones',
        align: 'right',
        render: (product) => (
          <div className="flex justify-end gap-1">
            <button
              type="button"
              onClick={() => openEdit(product)}
              aria-label={`Editar ${product.name}`}
              className="rounded-lg p-2 text-mute transition-colors hover:bg-sand hover:text-ink"
            >
              <Icon name="edit" size={18} />
            </button>
            <button
              type="button"
              onClick={() => setConfirmActive({ product, active: product.active })}
              aria-label={product.active ? `Desactivar ${product.name}` : `Activar ${product.name}`}
              className={cn(
                'rounded-lg p-2 transition-colors',
                product.active
                  ? 'text-mute hover:bg-red-50 hover:text-danger'
                  : 'text-mute hover:bg-green-50 hover:text-success',
              )}
            >
              <Icon name={product.active ? 'eye' : 'check-circle'} size={18} />
            </button>
            <button
              type="button"
              onClick={() => setConfirmId(product.id)}
              aria-label={`Eliminar ${product.name}`}
              className="rounded-lg p-2 text-mute transition-colors hover:bg-red-50 hover:text-danger"
            >
              <Icon name="trash" size={18} />
            </button>
          </div>
        ),
      },
    ]

  if (isLoading) return <LoadingState label="Cargando productos…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const confirmTarget = confirmId ? products?.find((product) => product.id === confirmId) : null

  return (
    <div>
      <StatsGrid
        stats={[
          { label: 'Productos', value: stats.total, icon: 'package', tone: 'brand' },
          { label: 'Activos', value: stats.active, icon: 'check-circle', tone: 'success' },
          { label: 'Sin precio', value: stats.withoutPrice, icon: 'tag', tone: 'warning' },
          { label: 'Destacados', value: stats.featured, icon: 'star', tone: 'default' },
          { label: 'Stock bajo', value: stats.lowStock, icon: 'warning', tone: 'danger' },
        ]}
      />

      <div className="mb-6">
        <PageToolbar
          searchValue={term}
          onSearchChange={setTerm}
          searchPlaceholder="Buscar por nombre, SKU, origen…"
          filters={
            <>
              <Select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="w-44">
                <option value="all">Todas las categorías</option>
                {categories?.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
              <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-36">
                <option value="all">Todos los estados</option>
                <option value="active">Solo activos</option>
                <option value="inactive">Solo inactivos</option>
              </Select>
              <button
                type="button"
                onClick={() => setLowStockOnly((current) => !current)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium transition-colors',
                  lowStockOnly
                    ? 'border-danger/40 bg-red-50 text-danger'
                    : 'border-line bg-white text-mute hover:bg-sand',
                )}
              >
                Stock bajo
              </button>
            </>
          }
          actions={
            <Button variant="accent" onClick={openNew}>
              <Icon name="plus" size={18} />
              Nuevo producto
            </Button>
          }
        />
      </div>

      {!filtered || filtered.length === 0 ? (
        <EmptyState
          icon="package"
          title="No hay productos"
          description={
            term || categoryFilter !== 'all' || statusFilter !== 'all'
              ? 'Ajustá tus filtros o crea un nuevo producto.'
              : 'Creá tu primer producto para publicar en la tienda.'
          }
        />
      ) : (
        <AdminTable
          columns={columns}
          rows={filtered}
          rowKey={(product) => product.id}
          pageSize={15}
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar producto' : 'Nuevo producto'}
        size="lg"
      >
        <form noValidate onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre" error={errors.name?.message} className="sm:col-span-2">
            <Input invalid={!!errors.name} {...register('name')} />
          </Field>
          <Field label="SKU" error={errors.sku?.message}>
            <Input invalid={!!errors.sku} {...register('sku')} />
          </Field>
          <Field label="Slug (URL)" error={errors.slug?.message} hint="Ej.: cafe-gourmet-1kg">
            <Input invalid={!!errors.slug} {...register('slug')} />
          </Field>
          <Field label="Categoría" error={errors.categoryId?.message}>
            <Select invalid={!!errors.categoryId} {...register('categoryId')}>
              {categories?.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Peso / presentación" error={errors.weight?.message}>
            <Input placeholder="1 kg" invalid={!!errors.weight} {...register('weight')} />
          </Field>
          <Field label="Origen" error={errors.origin?.message} className="sm:col-span-2">
            <Input placeholder="Ej.: Lonya Grande, Amazonas" invalid={!!errors.origin} {...register('origin')} />
          </Field>
          <Field label="Descripción breve" error={errors.shortDescription?.message} className="sm:col-span-2">
            <Textarea rows={2} invalid={!!errors.shortDescription} {...register('shortDescription')} />
          </Field>
          <Field label="Descripción completa" error={errors.description?.message} className="sm:col-span-2">
            <Textarea rows={3} invalid={!!errors.description} {...register('description')} />
          </Field>

          <div className="sm:col-span-2">
            <FieldsBlock
              title="Imágenes"
              subtitle="Subí archivos o pegá una URL. La primera es la portada."
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                className="hidden"
                onChange={(event) => void onUploadImages(event)}
              />
              {imagesField.fields.map((field, index) => {
                const imageErrors = errors.images?.[index]
                const url = watchedImages?.[index]?.url ?? field.url
                return (
                  <div key={field.id} className="grid gap-2 sm:grid-cols-[auto_1fr_1fr_auto]">
                    <div className="h-16 w-16 shrink-0 self-end overflow-hidden rounded-lg border border-line bg-sand">
                      {url ? (
                        <img
                          src={url}
                          alt={field.alt || `Imagen ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-mute">
                          <Icon name="image" size={20} />
                        </div>
                      )}
                    </div>
                    <Field label={`URL ${index + 1}`} error={imageErrors?.url?.message}>
                      <Input
                        placeholder="https://…"
                        invalid={!!imageErrors?.url}
                        {...register(`images.${index}.url`)}
                      />
                    </Field>
                    <Field label="Texto alt">
                      <Input {...register(`images.${index}.alt`)} />
                    </Field>
                    <button
                      type="button"
                      onClick={() => imagesField.remove(index)}
                      aria-label={`Quitar imagen ${index + 1}`}
                      className="self-end rounded-lg p-2.5 text-mute transition-colors hover:bg-red-50 hover:text-danger"
                    >
                      <Icon name="trash" size={18} />
                    </button>
                  </div>
                )
              })}
              <div className="mt-1 flex flex-wrap gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  loading={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Icon name="upload" size={16} />
                  Subir imágenes
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => imagesField.append({ url: '', alt: '' })}
                >
                  <Icon name="plus" size={16} />
                  Agregar por URL
                </Button>
              </div>
            </FieldsBlock>
          </div>

          <div className="sm:col-span-2">
            <FieldsBlock title="Atributos" subtitle="Ej.: Puntos SCA, formato, certificación.">
              {attributesField.fields.map((field, index) => {
                const attributeErrors = errors.attributes?.[index]
                return (
                  <div key={field.id} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                    <Field label="Nombre" error={attributeErrors?.name?.message}>
                      <Input placeholder="Puntos" invalid={!!attributeErrors?.name} {...register(`attributes.${index}.name`)} />
                    </Field>
                    <Field label="Valor" error={attributeErrors?.value?.message}>
                      <Input placeholder="85+" invalid={!!attributeErrors?.value} {...register(`attributes.${index}.value`)} />
                    </Field>
                    <button
                      type="button"
                      onClick={() => attributesField.remove(index)}
                      aria-label={`Quitar atributo ${index + 1}`}
                      className="self-end rounded-lg p-2.5 text-mute transition-colors hover:bg-red-50 hover:text-danger"
                    >
                      <Icon name="trash" size={18} />
                    </button>
                  </div>
                )
              })}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => attributesField.append({ name: '', value: '' })}
                className="mt-1"
              >
                <Icon name="plus" size={16} />
                Agregar atributo
              </Button>
            </FieldsBlock>
          </div>

          <Field label="Título SEO" error={errors.seoTitle?.message} className="sm:col-span-2">
            <Input invalid={!!errors.seoTitle} {...register('seoTitle')} />
          </Field>
          <Field label="Descripción SEO" error={errors.seoDescription?.message} className="sm:col-span-2">
            <Textarea rows={2} invalid={!!errors.seoDescription} {...register('seoDescription')} />
          </Field>

          <div className="sm:col-span-2">
            <CollapsibleBlock
              title="Precio"
              subtitle="Configurá el precio regular y opcionalmente el de oferta."
              expanded={priceExpanded}
              onToggle={() => setPriceExpanded((v) => !v)}
              hasValue={!!watchedRegularAmount}
            >
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Moneda">
                  <Select {...register('currency')}>
                    <option value="PEN">Soles (S/)</option>
                    <option value="USD">Dólares ($)</option>
                  </Select>
                </Field>
                <Field
                  label={watchedCurrency === 'USD' ? 'Precio regular ($)' : 'Precio regular (S/)'}
                  error={errors.regularAmount?.message}
                >
                  <Input type="number" min={0} step="0.01" placeholder="0.00" {...register('regularAmount')} />
                </Field>
                <Field
                  label={watchedCurrency === 'USD' ? 'Precio de oferta ($)' : 'Precio de oferta (S/)'}
                  error={errors.saleAmount?.message}
                  hint="Opcional. Si se ingresa, debe ser ≤ al regular."
                >
                  <Input type="number" min={0} step="0.01" placeholder="Opcional" {...register('saleAmount')} />
                </Field>
              </div>
            </CollapsibleBlock>
          </div>

          <div className="sm:col-span-2">
            <CollapsibleBlock
              title="Inventario"
              subtitle="Controlá el stock y las alertas de stock bajo."
              expanded={inventoryExpanded}
              onToggle={() => setInventoryExpanded((v) => !v)}
              hasValue={false}
            >
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="flex items-center gap-2 text-sm sm:col-span-3">
                  <input type="checkbox" className="accent-brand-800" {...register('trackInventory')} />
                  Controlar inventario
                </label>
                {watchedTrackInventory && (
                  <>
                    <Field
                      label="Stock inicial"
                      error={errors.stockQuantity?.message}
                      hint="Cantidad disponible al crear el producto."
                    >
                      <Input type="number" min={0} step="1" placeholder="0" {...register('stockQuantity')} />
                    </Field>
                    <Field
                      label="Umbral de stock bajo"
                      error={errors.lowStockThreshold?.message}
                      hint="Se mostrará alerta cuando el stock sea igual o menor."
                    >
                      <Input type="number" min={0} step="1" placeholder="5" {...register('lowStockThreshold')} />
                    </Field>
                  </>
                )}
              </div>
            </CollapsibleBlock>
          </div>

          <div className="flex flex-wrap gap-6 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="accent-brand-800" {...register('featured')} />
              Marcar como destacado en la tienda
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="accent-brand-800" {...register('active')} />
              Publicado (visible en la tienda)
            </label>
          </div>

          <div className="flex justify-end gap-3 sm:col-span-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {editing ? 'Guardar cambios' : 'Crear producto'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmActive != null}
        title={confirmActive?.active ? 'Desactivar producto' : 'Activar producto'}
        description={`¿Confirmás que querés ${
          confirmActive?.active ? 'desactivar' : 'activar'
        } "${confirmActive?.product.name}" en la tienda?`}
        confirmLabel={confirmActive?.active ? 'Desactivar' : 'Activar'}
        destructive={false}
        onConfirm={() => void onToggleActive()}
        onCancel={() => setConfirmActive(null)}
      />

      <ConfirmDialog
        open={confirmId != null}
        title="Eliminar producto"
        description={
          confirmTarget
            ? `¿Eliminar "${confirmTarget.name}"? Se borrarán precios, inventario e imágenes. Esta acción no se puede deshacer.`
            : 'Se eliminará el producto definitivamente.'
        }
        confirmLabel="Eliminar"
        destructive
        loading={confirmDeleting}
        onConfirm={() => void onDelete()}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  )
}

function FieldsBlock({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-line bg-sand/40 p-4">
      <p className="text-sm font-medium">{title}</p>
      <p className="mb-3 text-xs text-mute">{subtitle}</p>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function CollapsibleBlock({
  title,
  subtitle,
  expanded,
  onToggle,
  hasValue,
  children,
}: {
  title: string
  subtitle: string
  expanded: boolean
  onToggle: () => void
  hasValue: boolean
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-line bg-sand/40">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between p-4 text-left"
      >
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-mute">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          {hasValue && !expanded && (
            <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-800">
              Configurado
            </span>
          )}
          <Icon name="chevron-down" size={18} className={cn('text-mute transition-transform', expanded && 'rotate-180')} />
        </div>
      </button>
      {expanded && <div className="border-t border-line px-4 pb-4 pt-3">{children}</div>}
    </div>
  )
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return 'Ocurrió un error inesperado.'
}