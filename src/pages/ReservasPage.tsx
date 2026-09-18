import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Kicker } from '@/components/layout/Kicker'
import { Marquee } from '@/components/layout/Marquee'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Field, Input, Select, Textarea } from '@/components/ui/Form'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Seal } from '@/components/ui/Seal'
import { EmptyState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { createReservation } from '@/data/account'
import { formatDate } from '@/lib/format'
import { RESERVAS } from '@/content/reservas'
import { WHATSAPP_MESSAGE, WHATSAPP_PHONE } from '@/lib/constants'
import { useAuth } from '@/state/auth-context'
import { useToast } from '@/state/toast-context'
import type { Reservation } from '@/lib/types'

const slots = ['10:00', '10:30', '11:00', '11:30', '16:00', '16:30', '17:00']

const reservationSchema = z.object({
  date: z.string().min(1, 'Elegí una fecha'),
  time: z.string().min(1, 'Elegí un horario'),
  partySize: z.coerce.number().int().min(1, 'Al menos 1 persona').max(20, 'Máximo 20 personas'),
  name: z.string().min(3, 'Ingresa tu nombre completo'),
  email: z.string().email('Ingresa un email válido'),
  phone: z.string().min(9, 'Ingresa un teléfono válido'),
  notes: z.string().max(500).optional(),
})

const infos = [
  { icon: 'calendar', title: 'Fechas', text: 'Lun a sáb, mañana y tarde' },
  { icon: 'clock', title: 'Duración', text: 'Aprox. 60 minutos' },
  { icon: 'users', title: 'Grupos', text: 'De 1 a 20 personas' },
  { icon: 'mail', title: 'Confirmación', text: 'Por correo y WhatsApp' },
] as const

export function ReservasPage() {
  useDocumentMeta({
    title: 'Reservas',
    description:
      'Reservá tu mesa para una experiencia de café y cacao de especialidad con música en vivo. Plazas limitadas.',
  })
  const { toast } = useToast()
  const { user } = useAuth()
  const [created, setCreated] = useState<Reservation | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const { hero, marquee, ritual, benefits, story, imagine, urgency } = RESERVAS

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof reservationSchema>, unknown, z.output<typeof reservationSchema>>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      date: '',
      time: slots[1],
      partySize: 2,
      name: '',
      email: '',
      phone: '',
      notes: '',
    },
  })

  const today = new Date().toISOString().slice(0, 10)

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true)
    try {
      const reservation = await createReservation({
        name: values.name,
        email: values.email,
        phone: values.phone,
        date: values.date,
        time: values.time,
        partySize: values.partySize,
        notes: values.notes ?? '',
        capacity: null,
      })
      setCreated(reservation)
    } catch (error) {
      toast({
        title: 'No se pudo enviar la reserva',
        message:
          error instanceof Error && error.message === 'AUTH_REQUIRED'
            ? 'Iniciá sesión con tu cuenta de Sahava para confirmar tu reserva.'
            : error instanceof Error
              ? error.message
              : 'Intentalo de nuevo.',
        tone: 'error',
      })
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <>
      <Container className="py-8 sm:py-12">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Reservas' }]} />

        <section className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Kicker index="01">{hero.kicker}</Kicker>
            <h1 className="mt-5 display-xl text-balance">
              {hero.title} <em className="text-accent-500">{hero.emphasis}</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-soft">{hero.intro}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a href={hero.ctaTarget}>
                <Button variant="accent" size="lg" icon="arrow-right">
                  {hero.cta}
                </Button>
              </a>
              <span className="text-sm text-mute">{hero.microcopy}</span>
            </div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-line shadow-xl shadow-brand-950/10">
              <img
                src={hero.image}
                alt={hero.imageAlt}
                className="h-[420px] w-full object-cover sm:h-[520px]"
              />
            </div>
            <Seal className="absolute -bottom-8 -left-4 sm:-left-8" />
          </div>
        </section>
      </Container>

      <Marquee items={marquee} />

      <Section number="02" pattern id="ritual">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
            <div className="overflow-hidden rounded-3xl border border-line shadow-sm">
              <img
                src={ritual.image}
                alt={ritual.imageAlt}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
            </div>
            <div>
              <Kicker index="02">{ritual.kicker}</Kicker>
              <h2 className="mt-4 display-md text-balance">
                {ritual.title} <em className="text-brand-700">{ritual.emphasis}</em>
              </h2>
              <p className="mt-4 text-lg text-ink-soft">{ritual.body}</p>
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="sand" number="03" id="beneficios">
        <Container>
          <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center text-center">
            <Kicker index="03">{benefits.kicker}</Kicker>
            <h2 className="mt-4 display-md text-balance">
              {benefits.title} <em className="text-brand-700">{benefits.emphasis}</em>
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.items.map((item) => (
              <div key={item.title} className="rounded-2xl border border-line bg-white p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-900 text-accent-400">
                  <Icon name={item.icon} size={24} />
                </span>
                <h3 className="mt-4 text-lg">{item.title}</h3>
                <p className="mt-1 text-sm text-mute">{item.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section number="04" id="historia">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <Kicker index="04">{story.kicker}</Kicker>
              <h2 className="mt-4 display-md text-balance">
                {story.title} <em className="text-brand-700">{story.emphasis}</em>
              </h2>
              <p className="mt-4 text-lg text-ink-soft">{story.body}</p>
            </div>
            <div className="overflow-hidden rounded-3xl border border-line shadow-sm">
              <img
                src={story.image}
                alt={story.imageAlt}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="sand" number="05" id="experiencia">
        <Container>
          <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center text-center">
            <Kicker index="05">{imagine.kicker}</Kicker>
            <h2 className="mt-4 display-md text-balance">
              {imagine.title} <em className="text-brand-700">{imagine.emphasis}</em>
            </h2>
            <p className="mt-4 text-lg text-ink-soft">{imagine.body}</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {imagine.gallery.map((item) => (
              <figure key={item.image} className="overflow-hidden rounded-3xl border border-line shadow-sm">
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </figure>
            ))}
          </div>
        </Container>
      </Section>

      <Section number="06" id="reservar" className="scroll-mt-20">
        <Container>
          <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center text-center">
            <Kicker index="06">{urgency.kicker}</Kicker>
            <h2 className="mt-4 display-md text-balance">
              {urgency.title} <em className="text-brand-700">{urgency.emphasis}</em>
            </h2>
            <p className="mt-4 text-lg text-ink-soft">{urgency.body}</p>
          </div>

          {created ? (
            <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-white p-8 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-success">
                <Icon name="check-circle" size={32} />
              </span>
              <h3 className="mt-4 text-2xl">Solicitud de reserva recibida</h3>
              <p className="mt-2 text-mute">
                Tu reserva de <strong>{created.partySize}</strong> persona(s) para el{' '}
                <strong>
                  {formatDate(created.date)} a las {created.time}
                </strong>{' '}
                fue registrada como <strong>Solicitada</strong> (id: {created.id}).
              </p>
              <p className="mt-3 text-sm text-mute">
                Confirmaremos por WhatsApp y correo en un plazo máximo de 24h. Las reservas quedan
                sujetas a la capacidad disponible.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button variant="ghost" onClick={() => setCreated(null)}>
                  Hacer otra reserva
                </Button>
                <Link to="/cuenta/pedidos">
                  <Button variant="accent">Ir a mi cuenta</Button>
                </Link>
              </div>
            </div>
          ) : user === null ? (
            <EmptyState
              icon="calendar"
              title="Iniciá sesión para reservar"
              description="Las reservas se asocian a tu cuenta de Sahava para que puedas verlas y gestionarlas desde tu panel."
              action={
                <Link to="/login" state={{ from: '/reservas' }}>
                  <Button variant="accent" icon="arrow-right">
                    Iniciar sesión
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
              <form noValidate onSubmit={onSubmit} className="rounded-2xl border border-line bg-white p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Fecha" htmlFor="res-date" error={errors.date?.message}>
                    <Input id="res-date" type="date" min={today} invalid={!!errors.date} {...register('date')} />
                  </Field>
                  <Field label="Horario" htmlFor="res-time" error={errors.time?.message}>
                    <Select id="res-time" invalid={!!errors.time} {...register('time')}>
                      {slots.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Número de personas" htmlFor="res-party" error={errors.partySize?.message}>
                    <Input
                      id="res-party"
                      type="number"
                      min={1}
                      max={20}
                      invalid={!!errors.partySize}
                      {...register('partySize')}
                    />
                  </Field>
                  <div className="hidden sm:block" />
                  <Field label="Nombre completo" htmlFor="res-name" error={errors.name?.message}>
                    <Input id="res-name" placeholder="María Fernández" invalid={!!errors.name} {...register('name')} />
                  </Field>
                  <Field label="Email" htmlFor="res-email" error={errors.email?.message}>
                    <Input
                      id="res-email"
                      type="email"
                      placeholder="correo@ejemplo.com"
                      invalid={!!errors.email}
                      {...register('email')}
                    />
                  </Field>
                  <Field label="Teléfono" htmlFor="res-phone" error={errors.phone?.message} className="sm:col-span-2">
                    <Input
                      id="res-phone"
                      type="tel"
                      placeholder="+51 999 888 777"
                      invalid={!!errors.phone}
                      {...register('phone')}
                    />
                  </Field>
                  <Field label="Notas (opcional)" htmlFor="res-notes" className="sm:col-span-2">
                    <Textarea
                      id="res-notes"
                      placeholder="¿Alguna preferencia, ocasión especial o tipo de degustación?"
                      {...register('notes')}
                    />
                  </Field>
                </div>
                <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-mute">{hero.microcopy}</p>
                  <Button type="submit" variant="accent" size="lg" loading={submitting} icon="arrow-right">
                    {hero.cta}
                  </Button>
                </div>
              </form>

              <aside className="space-y-4">
                <div className="rounded-2xl border border-line bg-white p-6">
                  <h3 className="text-lg">Información práctica</h3>
                  <ul className="mt-4 space-y-4">
                    {infos.map((item) => (
                      <li key={item.title} className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sand text-brand-800">
                          <Icon name={item.icon} size={18} />
                        </span>
                        <div>
                          <p className="text-sm font-medium">{item.title}</p>
                          <p className="text-sm text-mute">{item.text}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-brand-900 p-6 text-cream">
                  <h3 className="text-lg text-cream">¿Dudas?</h3>
                  <p className="mt-2 text-sm text-cream/75">
                    Escribinos por{' '}
                    <a
                      href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent-300 underline"
                    >
                      WhatsApp
                    </a>{' '}
                    y te ayudamos a coordinar tu reserva.
                  </p>
                </div>
              </aside>
            </div>
          )}
        </Container>
      </Section>
    </>
  )
}
