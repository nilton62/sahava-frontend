import type { IconName } from '@/components/ui/Icon'
import { IMG } from '@/lib/media'

export interface ReservasBenefit {
  icon: IconName
  title: string
  text: string
}

export interface ReservasGalleryItem {
  image: string
  alt: string
}

export interface ReservasContent {
  hero: {
    kicker: string
    title: string
    emphasis: string
    intro: string
    image: string
    imageAlt: string
    cta: string
    ctaTarget: string
    microcopy: string
  }
  marquee: string[]
  ritual: {
    kicker: string
    title: string
    emphasis: string
    body: string
    image: string
    imageAlt: string
  }
  benefits: {
    kicker: string
    title: string
    emphasis: string
    items: ReservasBenefit[]
  }
  story: {
    kicker: string
    title: string
    emphasis: string
    body: string
    image: string
    imageAlt: string
  }
  imagine: {
    kicker: string
    title: string
    emphasis: string
    body: string
    gallery: ReservasGalleryItem[]
  }
  urgency: {
    kicker: string
    title: string
    emphasis: string
    body: string
  }
}

export const RESERVAS: ReservasContent = {
  hero: {
    kicker: 'Reservas · Experiencia Sahava',
    title: '¿Un',
    emphasis: 'café?',
    intro:
      'Desde nuestra finca hasta tu mesa, llevamos el alma del café peruano directo a tu taza. Reservá tu mesa y viví un ritual de sabor, música y calma.',
    image: IMG.reservationHeader,
    imageAlt: 'Mesa preparada para una experiencia de café y cacao en Sahava',
    cta: 'Reservar mi mesa',
    ctaTarget: '#reservar',
    microcopy: 'Confirmación en menos de 24 h · Plazas limitadas',
  },
  marquee: [
    'Música en vivo',
    'Artistas locales',
    'Cacao artesanal',
    'Finca propia',
    'Espacio íntimo',
    'Postres exclusivos',
  ],
  ritual: {
    kicker: 'La experiencia',
    title: 'No es solo un café:',
    emphasis: 'es un ritual',
    body:
      'Música tranquila, artistas locales y el mejor cacao del país. Un espacio cálido pensado para bajar el ritmo y disfrutar sin apuro, con la atención que cada visita merece.',
    image: IMG.eventoReserva,
    imageAlt: 'Ambiente cálido con música en vivo y bebidas de cacao en Sahava',
  },
  benefits: {
    kicker: 'Mucho más que un café',
    title: 'Lo que vas a',
    emphasis: 'vivir',
    items: [
      {
        icon: 'music',
        title: 'Música en vivo',
        text: 'Artistas locales tocando en un formato íntimo y cercano.',
      },
      {
        icon: 'bean',
        title: 'Cacao artesanal',
        text: 'Bebidas de cacao y postres exclusivos, hechos en casa.',
      },
      {
        icon: 'leaf',
        title: 'Espacio relajante',
        text: 'Un rincón cálido, ideal para desconectar de la rutina.',
      },
      {
        icon: 'field',
        title: 'Directo de la finca',
        text: 'Producto propio, sin intermediarios: del productor a tu mesa.',
      },
      {
        icon: 'users',
        title: 'Atención personalizada',
        text: 'Te acompañamos para que cada visita sea tu experiencia.',
      },
    ],
  },
  story: {
    kicker: 'Nuestro origen',
    title: 'Desde nuestra tierra,',
    emphasis: 'con amor',
    body:
      'Somos Sahava Perú: cultivamos y procesamos nuestro propio cacao en la selva peruana. Cada taza cuenta una historia real, con raíces profundas en la tierra y notas suaves de tradición.',
    image: IMG.fieldCrop,
    imageAlt: 'Cultivo de café y cacao en los campos del Perú',
  },
  imagine: {
    kicker: 'Vivilo',
    title: 'Imagina sentarte',
    emphasis: 'aquí',
    body:
      'Un espacio cálido, rodeado de aromas a cacao y música en vivo interpretada por artistas de verdad. Eso es Sahava: mucho más que un café.',
    gallery: [
      { image: IMG.eventoReservaAlt, alt: 'Experiencia de cacao artesanal en Sahava' },
      { image: IMG.events, alt: 'Degustaciones y eventos de café y cacao en Sahava' },
    ],
  },
  urgency: {
    kicker: 'Tu mesa te espera',
    title: 'Asegura',
    emphasis: 'tu lugar',
    body:
      'Las reservas son limitadas para mantener la experiencia íntima y auténtica. Asegurá tu lugar y disfrutá de una tarde de sabor, música y calma.',
  },
}
