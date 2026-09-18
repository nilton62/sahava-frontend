import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Kicker } from '@/components/layout/Kicker'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/components/ui/Icon'
import { Seal } from '@/components/ui/Seal'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { IMG } from '@/lib/media'
import { WHATSAPP_MESSAGE, WHATSAPP_PHONE } from '@/lib/constants'
import { cn } from '@/lib/utils'

const whatsappHref = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`

const channels: { icon: IconName; title: string; lines: string[]; href?: string }[] = [
  {
    icon: 'phone',
    title: 'WhatsApp',
    lines: ['+51 939 674 723', 'Respuesta en minutos'],
    href: whatsappHref,
  },
  { icon: 'map-pin', title: 'Planta', lines: ['Planta de Proceso de Chocolate', 'Junín, Perú'] },
  { icon: 'clock', title: 'Horario', lines: ['Lun a sáb', '9:00 – 19:00'] },
]

export function ContactoPage() {
  useDocumentMeta({
    title: 'Contacto',
    description:
      'Escribinos por WhatsApp sobre pedidos, maquila de cacao, reservas o cotizaciones mayoristas.',
  })

  return (
    <>
      <Container className="py-8 sm:py-12">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Contacto' }]} />

        <section className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Kicker index="01">Contacto</Kicker>
            <h1 className="mt-5 display-xl text-balance">
              Hablemos de <em className="text-brand-700">café y cacao</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-soft">
              Pedidos, cotizaciones mayoristas, maquila de cacao o consultas generales: escribinos
              por WhatsApp y te respondemos al toque.
            </p>
            <div className="mt-8">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                <Button variant="accent" size="lg" icon="arrow-right">
                  Escribinos por WhatsApp
                </Button>
              </a>
            </div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-line shadow-xl shadow-brand-950/10">
              <img
                src={IMG.events}
                alt="Espacio de Sahava para visitas, degustaciones y eventos"
                className="h-[360px] w-full object-cover sm:h-[440px]"
              />
            </div>
            <Seal className="absolute -bottom-8 -left-4 sm:-left-8" />
          </div>
        </section>
      </Container>

      <Section tone="sand" number="02" id="canales">
        <Container>
          <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center text-center">
            <Kicker index="02">Canales</Kicker>
            <h2 className="mt-4 display-md text-balance">
              Estamos a un <em className="text-brand-700">mensaje</em>
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {channels.map((channel) => {
              const content = (
                <>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-900 text-accent-400">
                    <Icon name={channel.icon} size={22} />
                  </span>
                  <div>
                    <h3 className="text-sm">{channel.title}</h3>
                    {channel.lines.map((line) => (
                      <p key={line} className="mt-0.5 text-sm text-mute">
                        {line}
                      </p>
                    ))}
                  </div>
                </>
              )
              const className =
                'flex items-start gap-4 rounded-2xl border border-line bg-white p-5'
              return channel.href ? (
                <a
                  key={channel.title}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(className, 'transition-colors hover:border-brand-700 hover:bg-brand-50')}
                >
                  {content}
                </a>
              ) : (
                <div key={channel.title} className={className}>
                  {content}
                </div>
              )
            })}
          </div>
        </Container>
      </Section>

      <Section number="03" pattern id="ubicacion">
        <Container>
          <div className="mx-auto mb-8 flex max-w-2xl flex-col items-center text-center">
            <Kicker index="03">Encontranos</Kicker>
            <h2 className="mt-4 display-md text-balance">
              Nuestra planta <em className="text-brand-700">en Junín</em>
            </h2>
          </div>
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
            <iframe
              title="Ubicación de Sahava en Google Maps"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3913.1100725426095!2d-74.63681249999999!3d-11.2533125!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x910bc1a51271ac0d%3A0x6e56f85ea55275f9!2sPlanta%20de%20proceso%20de%20Chocolate!5e0!3m2!1ses!2spe!4v1789612086869!5m2!1ses!2spe"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              className="aspect-[16/9] w-full border-0 sm:aspect-[21/9]"
              allowFullScreen
            />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-900 text-accent-400">
                  <Icon name="map-pin" size={20} />
                </span>
                <div>
                  <p className="font-medium">Planta de Proceso de Chocolate</p>
                  <p className="mt-0.5 text-sm text-mute">Junín, Perú</p>
                </div>
              </div>
            </div>
            <a
              href="https://www.google.com/maps/place/Planta+de+proceso+de+Chocolate/@-11.2533125,-74.6368125,17z"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-2xl border border-line bg-white p-5 transition-colors hover:border-brand-700 hover:bg-brand-50"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500 text-ink">
                <Icon name="arrow-right" size={20} />
              </span>
              <div>
                <p className="font-medium group-hover:text-brand-800">Abrir en Google Maps</p>
                <p className="mt-0.5 text-sm text-mute">Ver ruta y direcciones</p>
              </div>
            </a>
          </div>
        </Container>
      </Section>

      <Container className="pb-14 sm:pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-brand-950 p-8 text-cream sm:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{ backgroundImage: `url(${IMG.patternBeans})`, backgroundSize: '320px 320px' }}
          />
          <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Kicker tone="onDark">¿Hablamos?</Kicker>
              <h2 className="mt-3 text-2xl text-balance text-cream sm:text-3xl">
                Escribinos por WhatsApp
              </h2>
              <p className="mt-2 max-w-lg text-cream/75">
                Te respondemos dentro del horario de atención. Sin formularios, sin vueltas.
              </p>
            </div>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
              <Button variant="accent" size="lg" icon="arrow-right">
                Abrir WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </Container>
    </>
  )
}
