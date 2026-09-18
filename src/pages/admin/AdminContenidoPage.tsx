import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQueryClient } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Field, Input, Textarea } from '@/components/ui/Form'
import { Icon } from '@/components/ui/Icon'
import { Modal } from '@/components/ui/Modal'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useAllPageSections, useContactRequests, useFaqs } from '@/hooks/queries'
import { updateFaq, updatePageSection } from '@/data/content'
import { formatDateTime } from '@/lib/format'
import { useToast } from '@/state/toast-context'
import type { FaqItem, PageSection } from '@/lib/types'
import { cn } from '@/lib/utils'

const PAGE_LABEL: Record<string, string> = {
  home: 'Inicio',
  faq: 'Preguntas frecuentes',
}

const STATIC_PAGE_KEYS = ['nosotros']

type Tab = 'sections' | 'faq' | 'messages'

const sectionSchema = z.object({
  title: z.string().min(3, 'Ingresa el título'),
  body: z.string().min(10, 'Ingresa el contenido'),
})

const faqSchema = z.object({
  question: z.string().min(5, 'Ingresa la pregunta'),
  answer: z.string().min(10, 'Ingresa la respuesta'),
  category: z.string().min(2, 'Ingresa la categoría'),
})

export function AdminContenidoPage() {
  useDocumentMeta({ title: 'Contenido · Admin' })
  const [tab, setTab] = useState<Tab>('sections')

  return (
    <div>
      <div className="mb-6 inline-flex rounded-xl border border-line bg-white p-1">
        {(
          [
            { id: 'sections', label: 'Secciones de página', icon: 'file-text' },
            { id: 'faq', label: 'Preguntas frecuentes', icon: 'help-circle' },
            { id: 'messages', label: 'Mensajes de contacto', icon: 'mail' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
              tab === item.id ? 'bg-brand-800 text-cream' : 'text-mute hover:text-ink',
            )}
          >
            <Icon name={item.icon} size={16} />
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'sections' && <SeccionesTab />}
      {tab === 'faq' && <FaqTab />}
      {tab === 'messages' && <MensajesTab />}
    </div>
  )
}

function SeccionesTab() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { data: sections, isLoading, isError, refetch } = useAllPageSections()
  const [editing, setEditing] = useState<PageSection | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof sectionSchema>>({ resolver: zodResolver(sectionSchema) })

  const openEdit = (section: PageSection) => {
    setEditing(section)
    reset({ title: section.title, body: section.body })
  }

  const onSubmit = handleSubmit(async (values) => {
    if (!editing) return
    await updatePageSection({ ...editing, ...values })
    await queryClient.invalidateQueries({ queryKey: ['pages'] }).then(() => refetch())
    toast({ title: 'Sección actualizada', tone: 'success' })
    setEditing(null)
  })

  if (isLoading) return <LoadingState label="Cargando secciones…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const grouped = (sections ?? [])
    .filter((section) => !STATIC_PAGE_KEYS.includes(section.pageKey))
    .reduce<Record<string, PageSection[]>>((acc, section) => {
      const key = section.pageKey
      acc[key] = acc[key] ?? []
      acc[key].push(section)
      return acc
    }, {})

  return (
    <div className="space-y-6">
      <p className="rounded-xl border border-line bg-sand px-4 py-3 text-sm text-ink-soft">
        Las páginas editoriales de marca (p. ej. <span className="font-medium">/nosotros</span>) son
        estáticas en código y no se editan desde acá.
      </p>
      {Object.entries(grouped).map(([pageKey, pageSections]) => (
        <section key={pageKey} className="rounded-2xl border border-line bg-white p-6">
          <h2 className="mb-4 text-lg">{PAGE_LABEL[pageKey] ?? pageKey}</h2>
          <ul className="space-y-3">
            {pageSections.map((section) => (
              <li key={section.id} className="flex items-start justify-between gap-4 rounded-xl bg-sand p-4">
                <div>
                  <p className="font-medium">{section.title}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-mute">{section.body}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openEdit(section)}
                  aria-label={`Editar ${section.title}`}
                  className="shrink-0 rounded-lg p-2 text-mute transition-colors hover:bg-white hover:text-ink"
                >
                  <Icon name="edit" size={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Modal
        open={editing != null}
        onClose={() => setEditing(null)}
        title={`Editar: ${editing?.title ?? ''}`}
        size="lg"
      >
        {editing && (
          <form noValidate onSubmit={onSubmit} className="grid gap-4">
            <Field label="Título" error={errors.title?.message}>
              <Input invalid={!!errors.title} {...register('title')} />
            </Field>
            <Field label="Contenido" error={errors.body?.message}>
              <Textarea rows={6} invalid={!!errors.body} {...register('body')} />
            </Field>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Cancelar
              </Button>
              <Button type="submit" loading={isSubmitting}>
                Guardar
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}

function FaqTab() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { data: faqs, isLoading, isError, refetch } = useFaqs()
  const [editing, setEditing] = useState<FaqItem | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof faqSchema>>({ resolver: zodResolver(faqSchema) })

  const openEdit = (faq: FaqItem) => {
    setEditing(faq)
    reset({ question: faq.question, answer: faq.answer, category: faq.category })
  }

  const onSubmit = handleSubmit(async (values) => {
    if (!editing) return
    await updateFaq({ ...editing, ...values })
    await queryClient.invalidateQueries({ queryKey: ['faqs'] }).then(() => refetch())
    toast({ title: 'Pregunta actualizada', tone: 'success' })
    setEditing(null)
  })

  if (isLoading) return <LoadingState label="Cargando preguntas…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const grouped = (faqs ?? []).reduce<Record<string, FaqItem[]>>((acc, faq) => {
    acc[faq.category] = acc[faq.category] ?? []
    acc[faq.category].push(faq)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([category, categoryFaqs]) => (
        <section key={category} className="rounded-2xl border border-line bg-white p-6">
          <h2 className="mb-4 text-lg capitalize">{category}</h2>
          <ul className="space-y-3">
            {categoryFaqs.map((faq) => (
              <li key={faq.id} className="flex items-start justify-between gap-4 rounded-xl bg-sand p-4">
                <div>
                  <p className="font-medium">{faq.question}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-mute">{faq.answer}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openEdit(faq)}
                  aria-label={`Editar: ${faq.question}`}
                  className="shrink-0 rounded-lg p-2 text-mute transition-colors hover:bg-white hover:text-ink"
                >
                  <Icon name="edit" size={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Modal
        open={editing != null}
        onClose={() => setEditing(null)}
        title="Editar pregunta frecuente"
        size="lg"
      >
        {editing && (
          <form noValidate onSubmit={onSubmit} className="grid gap-4">
            <Field label="Categoría" error={errors.category?.message}>
              <Input invalid={!!errors.category} {...register('category')} />
            </Field>
            <Field label="Pregunta" error={errors.question?.message}>
              <Input invalid={!!errors.question} {...register('question')} />
            </Field>
            <Field label="Respuesta" error={errors.answer?.message}>
              <Textarea rows={5} invalid={!!errors.answer} {...register('answer')} />
            </Field>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Cancelar
              </Button>
              <Button type="submit" loading={isSubmitting}>
                Guardar
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}

function MensajesTab() {
  const { data: messages, isLoading, isError, refetch } = useContactRequests()

  if (isLoading) return <LoadingState label="Cargando mensajes…" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div>
      {!messages || messages.length === 0 ? (
        <EmptyState icon="mail" title="Sin mensajes" description="Los mensajes del formulario de contacto aparecerán acá." />
      ) : (
        <ul className="space-y-3">
          {messages.map((message) => (
            <li key={message.id} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{message.subject}</p>
                  <p className="text-xs text-mute">
                    {message.name} · {message.email}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-mute">{formatDateTime(message.createdAt)}</span>
                  <Badge
                    tone={
                      message.status === 'new'
                        ? 'warning'
                        : message.status === 'in_progress'
                          ? 'info'
                          : 'success'
                    }
                  >
                    {message.status === 'new'
                      ? 'Nuevo'
                      : message.status === 'in_progress'
                        ? 'En proceso'
                        : 'Resuelto'}
                  </Badge>
                </div>
              </div>
              <p className="mt-3 rounded-xl bg-sand p-4 text-sm">{message.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}