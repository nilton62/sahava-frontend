import { Link } from 'react-router-dom'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Kicker } from '@/components/layout/Kicker'
import { Marquee } from '@/components/layout/Marquee'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Seal } from '@/components/ui/Seal'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { NOSOTROS } from '@/content/nosotros'
import { IMG } from '@/lib/media'

export function NosotrosPage() {
  const { hero, marquee, origin, process, values, quote, visit } = NOSOTROS

  useDocumentMeta({
    title: 'Nosotros',
    description:
      'Sahava Perú: origen, proceso y valores. Café de especialidad y cacao fino de aroma con trazabilidad de Amazonas y Piura.',
  })

  return (
    <>
      <Container className="py-8 sm:py-12">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Nosotros' }]} />

        <section className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Kicker index="01">{hero.kicker}</Kicker>
            <h1 className="mt-5 display-xl text-balance">
              {hero.title}
              <em className="block text-brand-700">{hero.emphasis}</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-soft">{hero.intro}</p>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-line shadow-xl shadow-brand-950/10">
              <img
                src={hero.image}
                alt={hero.imageAlt}
                className="h-[420px] w-full object-cover sm:h-[500px]"
              />
            </div>
            <Seal className="absolute -bottom-8 -left-4 sm:-left-8" />
            <div className="absolute right-4 bottom-4 left-4 flex items-center gap-3 rounded-2xl border border-line bg-white/85 p-4 shadow-lg backdrop-blur sm:left-auto sm:w-72">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500 text-ink">
                <Icon name="leaf" size={20} />
              </span>
              <p className="text-sm font-medium text-ink">{hero.badge}</p>
            </div>
          </div>
        </section>
      </Container>

      <Marquee items={marquee} />

      <Section number="02" pattern id="origen">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
            <div className="relative">
              <div className="overflow-hidden rounded-3xl border border-line bg-white p-6 shadow-sm">
                <img src={origin.map} alt={origin.mapAlt} loading="lazy" className="w-full" />
              </div>
              <img
                src={origin.seal}
                alt=""
                aria-hidden="true"
                className="absolute -right-3 -bottom-6 h-20 w-20 drop-shadow-lg sm:h-24 sm:w-24"
              />
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {origin.regions.map((region) => (
                  <li key={region.name} className="rounded-2xl border border-line bg-white p-4">
                    <p className="flex items-center gap-2 font-display text-lg font-semibold">
                      <Icon name="map-pin" size={16} className="text-brand-700" />
                      {region.name}
                    </p>
                    <p className="mt-1 text-sm text-mute">{region.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <Kicker index="02">{origin.kicker}</Kicker>
              <h2 className="mt-4 display-md text-balance">
                {origin.title} <em className="text-brand-700">{origin.emphasis}</em>
              </h2>
              <p className="mt-4 text-lg text-ink-soft">{origin.body}</p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                {origin.stats.map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-line bg-sand p-5">
                    <p className="font-display text-3xl font-bold text-brand-800">{stat.value}</p>
                    <p className="mt-1 text-sm text-ink-soft">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="sand" number="03" id="proceso">
        <Container>
          <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center text-center">
            <Kicker index="03">{process.kicker}</Kicker>
            <h2 className="mt-4 display-md text-balance">
              {process.title} <em className="text-brand-700">{process.emphasis}</em>
            </h2>
          </div>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {process.steps.map((step) => (
              <li key={step.index} className="rounded-3xl border border-line bg-white p-6">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cream">
                  <img src={step.art} alt="" aria-hidden="true" className="h-10 w-10" />
                </span>
                <p className="mt-5 font-mono text-xs font-semibold tracking-widest text-accent-600">
                  {step.index}
                </p>
                <h3 className="mt-1 text-lg">{step.title}</h3>
                <p className="mt-2 text-sm text-mute">{step.text}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                  <Icon name={step.icon} size={14} />
                  Etapa {step.index}
                </span>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section number="04" id="valores">
        <Container>
          <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center text-center">
            <Kicker index="04">{values.kicker}</Kicker>
            <h2 className="mt-4 display-md text-balance">
              {values.title} <em className="text-brand-700">{values.emphasis}</em>
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.items.map((item) => (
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

      <Container className="pb-14 sm:pb-20">
        <figure className="overflow-hidden rounded-3xl border border-line shadow-sm">
          <img
            src={quote.image}
            alt={quote.imageAlt}
            loading="lazy"
            className="aspect-[21/9] w-full object-cover"
          />
          <figcaption className="flex flex-col gap-2 bg-white px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <span className="kicker text-brand-700">{quote.kicker}</span>
            <p className="text-sm text-ink-soft">{quote.caption}</p>
          </figcaption>
        </figure>
      </Container>

      <Section number="05" id="visita">
        <Container>
          <div className="relative overflow-hidden rounded-3xl bg-brand-950 text-cream">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{ backgroundImage: `url(${IMG.patternBeans})`, backgroundSize: '320px 320px' }}
            />
            <div className="relative grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <Kicker tone="onDark">{visit.kicker}</Kicker>
                <h2 className="mt-4 text-2xl text-balance text-cream sm:text-3xl">{visit.title}</h2>
                <p className="mt-3 max-w-lg text-cream/75">{visit.text}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  {visit.cta.map((cta, index) =>
                    index === 0 ? (
                      <Link key={cta.to} to={cta.to}>
                        <Button variant="accent" size="lg">
                          {cta.label}
                        </Button>
                      </Link>
                    ) : (
                      <Link
                        key={cta.to}
                        to={cta.to}
                        className="inline-flex h-13 select-none items-center justify-center rounded-full border border-cream/30 bg-transparent px-7 text-base font-medium text-cream transition-colors hover:bg-cream/10"
                      >
                        {cta.label}
                      </Link>
                    ),
                  )}
                </div>
              </div>
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-cream/15">
                  <img
                    src={visit.image}
                    alt={visit.imageAlt}
                    loading="lazy"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-2xl border border-cream/15">
                  <img
                    src={visit.card}
                    alt={visit.cardAlt}
                    loading="lazy"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  )
}
