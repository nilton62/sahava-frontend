import { Link } from 'react-router-dom'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Kicker } from '@/components/layout/Kicker'
import { Marquee } from '@/components/layout/Marquee'
import { Button } from '@/components/ui/Button'
import { ProductCard } from '@/components/commerce/ProductCard'
import { Rating } from '@/components/commerce/Rating'
import { Seal } from '@/components/ui/Seal'
import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/components/ui/Icon'
import { CardGridSkeleton, ErrorState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useCategories, useFeaturedProducts, useTestimonials } from '@/hooks/queries'
import { Skeleton } from '@/components/ui/Skeleton'
import { IMG } from '@/lib/media'

const trustItems: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'truck',
    title: 'Envíos a todo el Perú',
    text: 'Despacho en 24h desde Lima Metropolitana.',
  },
  {
    icon: 'shield',
    title: 'Origen trazable',
    text: 'Productores de Amazonas y Piura, comercio justo.',
  },
  {
    icon: 'credit-card',
    title: 'Pago seguro',
    text: 'Tarjeta o transferencia con totales verificados en el servidor.',
  },
  {
    icon: 'refresh',
    title: 'Frescura garantizada',
    text: 'Tostado por lotes y cacao de la última cosecha.',
  },
]

const heroFacts: { icon: IconName; label: string }[] = [
  { icon: 'shield', label: 'Origen trazable' },
  { icon: 'leaf', label: '100% peruano' },
  { icon: 'truck', label: 'Envíos en 24h' },
]

const marqueeItems = [
  'Catuai 85+',
  'Cacao criollo',
  'Tostado por lotes',
  'Pergamino orgánico',
  'Comercio justo',
  'Amazonas · Piura',
]

export function HomePage() {
  useDocumentMeta({
    title: 'Café y cacao de especialidad del Perú',
    description:
      'Café de especialidad peruano y cacao fino de aroma: granos, molido, kits, chocolates y maquila. Directo del productor a tu mesa.',
  })
  const { data: featured, isLoading, isError, refetch } = useFeaturedProducts()
  const { data: testimonials, isLoading: loadingTestimonials } = useTestimonials()
  const { data: categories, isLoading: loadingCategories } = useCategories()

  const cafe = categories?.find((category) => category.slug === 'cafe')
  const cacao = categories?.find((category) => category.slug === 'cacao')

  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{ backgroundImage: `url(${IMG.patternBeans})`, backgroundSize: '320px 320px' }}
        />
        <Container className="relative grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Kicker index="01">Café &amp; cacao del Perú</Kicker>
            <h1 className="mt-5 display-xl text-balance">
              La mejor taza del Perú,
              <em className="block text-brand-700">de la chacra a tu mesa</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-soft">
              Café de especialidad tostado en pequeños lotes y cacao fino de aroma con trazabilidad.
              Comprá online con envíos a todo el país o reservá tu degustación con nosotros.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/tienda">
                <Button size="lg" variant="primary" icon="arrow-right">
                  Explorar la tienda
                </Button>
              </Link>
              <Link to="/reservas">
                <Button size="lg" variant="outline">
                  Reservar degustación
                </Button>
              </Link>
            </div>
            <ul className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-line pt-6 text-sm font-medium text-ink-soft">
              {heroFacts.map((fact) => (
                <li key={fact.label} className="flex items-center gap-2">
                  <Icon name={fact.icon} size={18} className="text-brand-700" />
                  {fact.label}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-line shadow-xl shadow-brand-950/10">
              <img
                src={IMG.fieldCrop}
                alt="Cultivo de café y cacao en los campos del Perú"
                className="h-[440px] w-full object-cover sm:h-[520px]"
              />
            </div>
            <Seal className="absolute -bottom-8 -left-4 sm:-left-8" />
            <div className="absolute right-4 bottom-4 left-4 flex items-center gap-3 rounded-2xl border border-line bg-white/85 p-4 shadow-lg backdrop-blur sm:left-auto sm:w-72">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500 text-ink">
                <Icon name="leaf" size={20} />
              </span>
              <p className="text-sm font-medium text-ink">
                Chacras de Amazonas y Piura trabajadas con comercio justo.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Marquee items={marqueeItems} />

      <Section number="02" pattern id="origen">
        <Container>
          <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center text-center">
            <Kicker>El origen</Kicker>
            <h2 className="mt-4 display-md text-balance">
              Hecho con cariño <em className="text-brand-700">peruano</em>
            </h2>
            <p className="mt-4 text-lg text-ink-soft">
              Seleccionamos lotes con puntajes de taza superiores y cacao de aroma fino para que cada
              producto cuente una historia de origen.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {loadingCategories &&
              Array.from({ length: 2 }, (_, index) => <Skeleton key={index} className="h-44 rounded-3xl" />)}
            {cafe && (
              <Link
                to="/categoria/cafe"
                className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-3xl border border-line bg-white p-8 transition-shadow hover:shadow-md"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-5 -right-2 font-display text-[7rem] leading-none font-bold text-ink/[0.05]"
                >
                  02
                </span>
                <div>
                  <p className="kicker text-brand-700">Cultivos de altura</p>
                  <h3 className="mt-2 text-2xl">{cafe.name}</h3>
                  <p className="mt-1 max-w-xs line-clamp-2 text-sm text-mute">{cafe.shortDescription}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 group-hover:underline">
                    Ver cafés <Icon name="arrow-right" size={16} />
                  </span>
                </div>
                <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-100 to-cream text-brand-800">
                  <Icon name="coffee" size={48} strokeWidth={1.3} />
                </span>
              </Link>
            )}
            {cacao && (
              <Link
                to="/categoria/cacao"
                className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-3xl border border-line bg-white p-8 transition-shadow hover:shadow-md"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-5 -right-2 font-display text-[7rem] leading-none font-bold text-ink/[0.05]"
                >
                  02
                </span>
                <div>
                  <p className="kicker text-accent-600">Fino de aroma</p>
                  <h3 className="mt-2 text-2xl">{cacao.name}</h3>
                  <p className="mt-1 max-w-xs line-clamp-2 text-sm text-mute">{cacao.shortDescription}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 group-hover:underline">
                    Ver cacaos <Icon name="arrow-right" size={16} />
                  </span>
                </div>
                <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-100 to-cream text-accent-800">
                  <Icon name="bean" size={48} strokeWidth={1.3} />
                </span>
              </Link>
            )}
          </div>
        </Container>
      </Section>

      <Section tone="sand" number="03" id="destacados">
        <Container>
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Kicker>Destacados</Kicker>
              <h2 className="mt-3 display-md text-balance">
                Favoritos de <em className="text-brand-700">la temporada</em>
              </h2>
            </div>
            <Link
              to="/tienda"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 hover:underline"
            >
              Ver todo <Icon name="arrow-right" size={16} />
            </Link>
          </div>
          {isLoading && <CardGridSkeleton cards={4} />}
          {isError && <ErrorState onRetry={() => refetch()} />}
          {featured && featured.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i + 1} />
              ))}
            </div>
          )}
        </Container>
      </Section>

      <Section number="04" id="por-que">
        <Container>
          <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center text-center">
            <Kicker>¿Por qué Sahava?</Kicker>
            <h2 className="mt-4 display-md text-balance">
              Directo del productor, <em className="text-brand-700">con confianza</em>
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {trustItems.map((item) => (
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

      <Marquee items={marqueeItems} tone="light" />

      <Section tone="sand" number="05" id="testimonios">
        <Container>
          <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center text-center">
            <Kicker>Testimonios</Kicker>
            <h2 className="mt-4 display-md text-balance">
              Lo que dicen <em className="text-brand-700">nuestros clientes</em>
            </h2>
          </div>
          {loadingTestimonials && <CardGridSkeleton cards={4} />}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {testimonials?.map((testimonial) => (
              <figure key={testimonial.id} className="rounded-2xl border border-line bg-white p-6">
                <Rating value={testimonial.rating} />
                <blockquote className="mt-3 text-sm text-ink-soft">“{testimonial.quote}”</blockquote>
                <figcaption className="mt-4 border-t border-line pt-3">
                  <p className="text-sm font-semibold">{testimonial.author}</p>
                  <p className="text-xs text-mute">{testimonial.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </Section>

      <Section number="06" id="reserva">
        <Container>
          <div className="relative overflow-hidden rounded-3xl bg-brand-950 text-cream">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{ backgroundImage: `url(${IMG.patternBeans})`, backgroundSize: '320px 320px' }}
            />
            <div className="relative grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <Kicker tone="onDark">Origen &amp; experiencia</Kicker>
                <h2 className="mt-4 text-2xl text-balance text-cream sm:text-3xl">
                  ¿Querés conocer el origen de tu café y cacao?
                </h2>
                <p className="mt-3 max-w-lg text-cream/75">
                  Visitános en Surco para una degustación guiada. Elegí fecha, horario y personas;
                  confirmamos tu reserva por WhatsApp y correo.
                </p>
                <Link to="/reservas" className="mt-6 inline-block">
                  <Button variant="accent" size="lg" icon="arrow-right">
                    Reservar mi visita
                  </Button>
                </Link>
              </div>
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-cream/15">
                  <img
                    src={IMG.events}
                    alt="Degustaciones y eventos de café y cacao en Sahava"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-2xl border border-cream/15 bg-cream/5 p-5">
                    <p className="font-display text-3xl font-bold text-accent-400">10+</p>
                    <p className="text-sm text-cream/70">Años de trayectoria</p>
                  </div>
                  <div className="rounded-2xl border border-cream/15 bg-cream/5 p-5">
                    <p className="font-display text-3xl font-bold text-accent-400">100%</p>
                    <p className="text-sm text-cream/70">Café y cacao peruano</p>
                  </div>
                  <div className="rounded-2xl border border-cream/15 bg-cream/5 p-5">
                    <p className="font-display text-3xl font-bold text-accent-400">2</p>
                    <p className="text-sm text-cream/70">Regiones de origen</p>
                  </div>
                  <div className="rounded-2xl border border-cream/15 bg-cream/5 p-5">
                    <p className="font-display text-3xl font-bold text-accent-400">85+</p>
                    <p className="text-sm text-cream/70">Puntos SCA alcanzados</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  )
}