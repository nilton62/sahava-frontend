import { useMemo, useState } from 'react'
import { Container } from '@/components/layout/Container'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Icon } from '@/components/ui/Icon'
import { Skeleton, TextSkeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useFaqs } from '@/hooks/queries'
import { cn } from '@/lib/utils'
import type { FaqItem } from '@/lib/types'

export function FaqPage() {
  useDocumentMeta({
    title: 'Preguntas frecuentes',
    description: 'Respuestas sobre entrega, pagos, reservas, maquila de cacao y pedidos en Sahava.',
  })
  const { data: faqs, isLoading, isError, refetch } = useFaqs()
  const [openId, setOpenId] = useState<string | null>(null)

  const grouped = useMemo(() => {
    const groups = new Map<string, FaqItem[]>()
    for (const item of faqs ?? []) {
      const list = groups.get(item.category) ?? []
      list.push(item)
      groups.set(item.category, list)
    }
    return [...groups.entries()]
  }, [faqs])

  const toggle = (id: string) => setOpenId((current) => (current === id ? null : id))

  return (
    <Container className="max-w-3xl py-8 sm:py-12">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'FAQ' }]} />
      <div className="mb-10">
        <p className="mb-2 text-xs font-semibold tracking-widest text-brand-700 uppercase">Ayuda</p>
        <h1 className="text-3xl sm:text-4xl">Preguntas frecuentes</h1>
        <p className="mt-3 text-mute">¿No encontrás tu respuesta? Escríbenos desde la página de contacto.</p>
      </div>

      {isLoading && <TextSkeleton lines={12} />}
      {isError && <ErrorState onRetry={() => refetch()} />}

      {grouped.map(([category, items]) => (
        <section key={category} className="mb-8">
          <h2 className="mb-3 text-xl">{category}</h2>
          <div className="space-y-3">
            {items.map((item) => {
              const open = openId === item.id
              return (
                <div key={item.id} className="overflow-hidden rounded-xl border border-line bg-white">
                  <button
                    type="button"
                    onClick={() => toggle(item.id)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-medium">{item.question}</span>
                    <Icon
                      name="chevron-down"
                      size={18}
                      className={cn('shrink-0 text-mute transition-transform', open && 'rotate-180')}
                    />
                  </button>
                  {open && (
                    <p className="border-t border-line px-5 py-4 text-sm leading-relaxed text-ink-soft">
                      {item.answer}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
          {isLoading && faqs == null && <Skeleton className="h-20 rounded-xl" />}
        </section>
      ))}
    </Container>
  )
}