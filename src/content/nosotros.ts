import type { IconName } from '@/components/ui/Icon'
import { IMG } from '@/lib/media'

export interface NosotrosStat {
  value: string
  label: string
}

export interface NosotrosRegion {
  name: string
  detail: string
}

export interface NosotrosStep {
  index: string
  title: string
  text: string
  icon: IconName
  art: string
}

export interface NosotrosValue {
  icon: IconName
  title: string
  text: string
}

export interface NosotrosCta {
  label: string
  to: string
}

export interface NosotrosContent {
  hero: {
    kicker: string
    title: string
    emphasis: string
    intro: string
    image: string
    imageAlt: string
    badge: string
  }
  marquee: string[]
  origin: {
    kicker: string
    title: string
    emphasis: string
    body: string
    map: string
    mapAlt: string
    seal: string
    regions: NosotrosRegion[]
    stats: NosotrosStat[]
  }
  process: {
    kicker: string
    title: string
    emphasis: string
    steps: NosotrosStep[]
  }
  values: {
    kicker: string
    title: string
    emphasis: string
    items: NosotrosValue[]
  }
  quote: {
    kicker: string
    caption: string
    image: string
    imageAlt: string
  }
  visit: {
    kicker: string
    title: string
    text: string
    image: string
    imageAlt: string
    card: string
    cardAlt: string
    cta: NosotrosCta[]
  }
}

export const NOSOTROS: NosotrosContent = {
  hero: {
    kicker: 'Café & cacao del Perú',
    title: 'Nuestra historia',
    emphasis: 'del campo a tu taza',
    intro:
      'Sahava nace para acercar el café de especialidad y el cacao fino de aroma del Perú a tu mesa. Trabajamos con productores de Amazonas y Piura, tostamos en pequeños lotes y cuidamos cada paso hasta que llega a tus manos.',
    image: IMG.fieldCrop,
    imageAlt: 'Cultivo de café y cacao en los campos del Perú',
    badge: 'Chacras de Amazonas y Piura trabajadas con comercio justo.',
  },
  marquee: [
    'Catuai 85+',
    'Cacao criollo',
    'Tostado por lotes',
    'Pergamino orgánico',
    'Comercio justo',
    'Amazonas · Piura',
  ],
  origin: {
    kicker: 'El origen',
    title: 'Raíces de altura',
    emphasis: 'en el Perú',
    body:
      'Seleccionamos lotes de café y cacao cultivados en zonas de altura, con procesos de fermentado y secado al sol que respetan el trabajo de cada productor. La trazabilidad es nuestra promesa: sabemos de qué chacra viene cada grano.',
    map: IMG.cacaoChacra,
    mapAlt: 'Cacao en chacra cultivado en el Perú',
    seal: IMG.sealAltitude,
    regions: [
      { name: 'Amazonas', detail: 'Café de especialidad de altura' },
      { name: 'Piura', detail: 'Cacao fino de aroma' },
    ],
    stats: [
      { value: '10+', label: 'Años de trayectoria' },
      { value: '2', label: 'Regiones de origen' },
      { value: '85+', label: 'Puntos SCA' },
      { value: '100%', label: 'Café y cacao peruano' },
    ],
  },
  process: {
    kicker: 'El proceso',
    title: 'Del grano a la taza',
    emphasis: 'paso a paso',
    steps: [
      {
        index: '01',
        title: 'Cosecha selectiva',
        text: 'Recolectamos solo los frutos en su punto exacto de maduración.',
        icon: 'bean',
        art: IMG.processCherry,
      },
      {
        index: '02',
        title: 'Fermentado',
        text: 'Procesos controlados que desarrollan el perfil de taza.',
        icon: 'refresh',
        art: IMG.processFerment,
      },
      {
        index: '03',
        title: 'Secado al sol',
        text: 'Secado lento y natural para estabilizar la humedad del grano.',
        icon: 'sun',
        art: IMG.processDry,
      },
      {
        index: '04',
        title: 'Tostado por lotes',
        text: 'Tostamos en pequeños lotes para resaltar cada origen.',
        icon: 'coffee',
        art: IMG.processRoast,
      },
    ],
  },
  values: {
    kicker: 'Lo que nos mueve',
    title: 'Nuestros valores',
    emphasis: 'sin atajos',
    items: [
      {
        icon: 'shield',
        title: 'Trazabilidad',
        text: 'Sabemos la chacra, el productor y el proceso de cada lote que vendemos.',
      },
      {
        icon: 'users',
        title: 'Comercio justo',
        text: 'Precios que dignifican el trabajo de los productores de Amazonas y Piura.',
      },
      {
        icon: 'star',
        title: 'Calidad certificada',
        text: 'Puntajes de taza SCA y cacao fino de aroma fermentado y secado al sol.',
      },
      {
        icon: 'leaf',
        title: 'Sostenibilidad',
        text: 'Cultivos que cuidan el suelo, el agua y la biodiversidad del Perú.',
      },
    ],
  },
  quote: {
    kicker: 'Cultura de origen',
    caption: 'El tiempo, la paciencia y el respeto por el proceso son parte de cada taza.',
    image: IMG.businessCard,
    imageAlt: 'Tarjeta de presentación de Sahava',
  },
  visit: {
    kicker: '¿Nos visitás?',
    title: 'Vení a probar el origen',
    text:
      'Reservá una degustación guiada y conocé nuestros lotes, métodos de preparación y servicios de maquila. Te esperamos en Surco.',
    image: IMG.events,
    imageAlt: 'Degustaciones y eventos de café y cacao en Sahava',
    card: IMG.businessCard,
    cardAlt: 'Tarjeta de presentación de Sahava',
    cta: [
      { label: 'Reservar visita', to: '/reservas' },
      { label: 'Ver la tienda', to: '/tienda' },
    ],
  },
}
