import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Container } from '@/components/layout/Container'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Field, FormSectionTitle, Input, Textarea } from '@/components/ui/Form'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { OrderSummary } from '@/components/commerce/OrderSummary'
import { EmptyState } from '@/components/feedback/Feedback'
import { useCart } from '@/state/cart-context'
import { useAuth } from '@/state/auth-context'
import { useToast } from '@/state/toast-context'
import { useAddresses } from '@/hooks/queries'
import { createOrder, type CreateOrderInput } from '@/data/account'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { cn } from '@/lib/utils'

const contactSchema = z.object({
  fullName: z.string().min(3, 'Ingresa tu nombre completo'),
  email: z.string().email('Ingresa un email válido'),
  phone: z.string().min(9, 'Ingresa un teléfono válido'),
  street: z.string().min(4, 'Ingresa la dirección de entrega'),
  city: z.string().min(2, 'Ingresa la ciudad'),
  region: z.string().min(2, 'Ingresa la región o departamento'),
  postalCode: z.string().min(3, 'Ingresa el código postal'),
})

type ContactValues = z.infer<typeof contactSchema>

const stepLabels = ['Datos y envío', 'Revisión']

export function CheckoutPage() {
  useDocumentMeta({ title: 'Checkout', description: 'Envía tu pedido de café y cacao peruano.' })
  const { items, clear } = useCart()
  const { user } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const { data: addresses } = useAddresses()
  const [step, setStep] = useState(0)
  const [contact, setContact] = useState<ContactValues | null>(null)
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [idempotencyKey] = useState(() => crypto.randomUUID())

  const contactForm = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: contact ?? {
      fullName: '',
      email: '',
      phone: '',
      street: '',
      city: 'Lima',
      region: 'Lima',
      postalCode: '',
    },
  })

  if (items.length === 0) {
    return (
      <Container className="py-12 sm:py-20">
        <EmptyState
          icon="cart"
          title="No hay productos en tu pedido"
          description="Agrega productos al carrito antes de iniciar el checkout."
          action={
            <Link to="/tienda">
              <Button variant="accent" icon="arrow-right">Ir a la tienda</Button>
            </Link>
          }
        />
      </Container>
    )
  }

  if (user === null) {
    return (
      <Container className="py-12 sm:py-20">
        <EmptyState
          icon="shield"
          title="Iniciá sesión para confirmar"
          description="Tu pedido se crea y se protege con tu cuenta de Sahava. Los precios y el stock se confirman en el servidor al registrar la solicitud."
          action={
            <Link to="/login" state={{ from: '/checkout' }}>
              <Button variant="accent" icon="arrow-right">Iniciar sesión</Button>
            </Link>
          }
        />
      </Container>
    )
  }

  const onContact = contactForm.handleSubmit(async (values) => {
    setContact(values)
    setStep(1)
  })

  const submitOrder = async () => {
    if (!contact) return
    setSubmitting(true)
    try {
      const input: CreateOrderInput = {
        items,
        contactName: contact.fullName,
        contactEmail: contact.email,
        contactPhone: contact.phone,
        shippingAddress: {
          id: 'checkout-address',
          fullName: contact.fullName,
          street: contact.street,
          city: contact.city,
          region: contact.region,
          postalCode: contact.postalCode,
          phone: contact.phone,
          isDefault: false,
        },
        notes,
        idempotencyKey,
      }
      const order = await createOrder(input)
      clear()
      navigate(`/pedido-confirmado/${order.orderNumber}`, { state: { orderId: order.id }, replace: true })
    } catch (error) {
      toast({
        title: 'No se pudo enviar el pedido',
        message: error instanceof Error ? error.message : 'Intentalo de nuevo.',
        tone: 'error',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Carrito', to: '/carrito' },
          { label: 'Checkout' },
        ]}
      />

      <div className="mb-8">
        <h1 className="text-3xl">Checkout</h1>
        <ol className="mt-5 flex items-center gap-2" aria-label="Progreso del checkout">
          {stepLabels.map((label, index) => (
            <li key={label} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => index < step && setStep(index)}
                disabled={index > step}
                className={cn(
                  'flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                  index === step
                    ? 'border-brand-800 bg-brand-800 text-cream'
                    : index < step
                      ? 'border-brand-300 bg-brand-100 text-brand-900 hover:bg-brand-200'
                      : 'border-line bg-white text-mute',
                )}
              >
                <span>{index + 1}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
              {index < stepLabels.length - 1 && <Icon name="chevron-right" size={14} className="text-line" />}
            </li>
          ))}
        </ol>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-line bg-white p-6">
          <form noValidate className={step !== 0 ? 'hidden' : ''} onSubmit={onContact}>
            <FormSectionTitle
              title="Datos y dirección de envío"
              subtitle="Completá los datos del destinatario y la dirección de entrega."
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre completo" error={contactForm.formState.errors.fullName?.message} className="sm:col-span-2">
                <Input placeholder="Juan Pérez" invalid={!!contactForm.formState.errors.fullName} {...contactForm.register('fullName')} />
              </Field>
              <Field label="Email" error={contactForm.formState.errors.email?.message}>
                <Input type="email" placeholder="juan@correo.com" invalid={!!contactForm.formState.errors.email} {...contactForm.register('email')} />
              </Field>
              <Field label="Teléfono / WhatsApp" error={contactForm.formState.errors.phone?.message}>
                <Input type="tel" placeholder="+51 999 888 777" invalid={!!contactForm.formState.errors.phone} {...contactForm.register('phone')} />
              </Field>
              <Field label="Calle y número" error={contactForm.formState.errors.street?.message} className="sm:col-span-2">
                <Input
                  placeholder="Av. Siempre Viva 123, Dpto 4B"
                  invalid={!!contactForm.formState.errors.street}
                  {...contactForm.register('street')}
                />
              </Field>
              <Field label="Ciudad" error={contactForm.formState.errors.city?.message}>
                <Input invalid={!!contactForm.formState.errors.city} {...contactForm.register('city')} />
              </Field>
              <Field label="Región / Departamento" error={contactForm.formState.errors.region?.message}>
                <Input invalid={!!contactForm.formState.errors.region} {...contactForm.register('region')} />
              </Field>
              <Field label="Código postal" error={contactForm.formState.errors.postalCode?.message} className="sm:col-span-2">
                <Input invalid={!!contactForm.formState.errors.postalCode} {...contactForm.register('postalCode')} />
              </Field>
            </div>

            {addresses && addresses.length > 0 && (
              <div className="mt-5 rounded-xl bg-sand p-4">
                <p className="mb-2 text-sm font-medium">Usar una dirección guardada</p>
                <div className="flex flex-wrap gap-2">
                  {addresses.map((address) => (
                    <button
                      key={address.id}
                      type="button"
                      onClick={() => {
                        contactForm.setValue('street', address.street, { shouldValidate: true })
                        contactForm.setValue('city', address.city, { shouldValidate: true })
                        contactForm.setValue('region', address.region, { shouldValidate: true })
                        contactForm.setValue('postalCode', address.postalCode, { shouldValidate: true })
                        contactForm.setValue('phone', address.phone, { shouldValidate: true })
                      }}
                      className="rounded-lg border border-line bg-white px-3 py-2 text-xs text-ink-soft transition-colors hover:bg-sand"
                    >
                      {address.street}
                      <span className="text-mute"> · {address.city}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <Button type="submit" icon="arrow-right">Revisar pedido</Button>
            </div>
          </form>

          <div className={step !== 1 ? 'hidden' : ''}>
            <FormSectionTitle title="Revisión del pedido" subtitle="Comprobá los datos antes de enviar. Podés volver a modificarlos." />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line p-4">
                <p className="text-sm font-semibold">Entrega</p>
                <p className="mt-1 text-sm text-ink-soft">
                  {contact?.fullName}
                  <br />
                  {contact?.street}
                  <br />
                  {contact?.city}, {contact?.region}
                  <br />
                  {contact?.phone}
                </p>
              </div>
              <div className="rounded-xl border border-line p-4">
                <p className="text-sm font-semibold">Pago</p>
                <p className="mt-1 text-sm text-ink-soft">
                  Coordinamos el pago por WhatsApp o llamada al confirmar el pedido.
                </p>
                <p className="text-xs text-mute">Yape, Plin, transferencia bancaria o efectivo.</p>
              </div>
            </div>

            <div className="mt-4">
              <Field label="Notas del pedido (opcional)" htmlFor="checkout-notes">
                <Textarea
                  id="checkout-notes"
                  placeholder="Ej.: encontrar una entrega en horario de oficina…"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </Field>
            </div>

            <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-warning">
              <Icon name="info" size={16} className="mr-1 -mt-0.5 inline" />
              No se realiza ningún cobro en la web. Un agente te contactará al <strong>{contact?.phone}</strong> para
              confirmar disponibilidad y coordinar el pago.
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <Button variant="ghost" onClick={() => setStep(0)}>← Volver</Button>
              <Button variant="accent" size="lg" loading={submitting} onClick={() => void submitOrder()}>
                Enviar pedido
              </Button>
            </div>
            <p className="mt-3 text-xs text-mute">
              Al enviar se crea una solicitud idempotente: reenviar esta confirmación no duplica tu pedido.
            </p>
          </div>
        </div>

        <OrderSummary items={items} className="lg:sticky lg:top-24 lg:self-start" />
      </div>
    </Container>
  )
}