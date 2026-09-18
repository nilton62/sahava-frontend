import type { ProductImage } from '@/lib/types'

const path = (file: string) => `/img/${encodeURI(file)}`

export const IMG = {
  fieldCrop: path('Campo-cultivo.png'),
  events: path('Eventos sahava.png'),
  reservationHeader: path('reserva header.png'),
  eventoReserva: path('evento-reserva.png'),
  eventoReservaAlt: path('evento-1-reserva.png'),
  quoteBanner: path(
    'El-tiempo-es-un-juez-tan-sabio-que-no-sentencia-de-inmediato-al-final-da-la-razon-a-quien-la-tiene-_Querido-pasado-deja-de-tocarme-los-hombres-no-voy-a-voltear-a-verte_Terricola-deseas-cafe_.jpg',
  ),
  logoWhite: path('Sahava-logo-blanco-removebg-preview.png'),
  businessCard: path('tarjeta-de-presentacion-black.jpg'),
  cafeCatuaiMedio: path('Café Gourmet catuai 85 pts – tostado medio 1 k.png'),
  cafeCatuaiAchocolatado: path('Café Gourmet catuai 85 pts – tostado achocolatado 1 k.jpeg'),
  cafeGourmet: path('Café Gourmet.png'),
  pergamino25: path('Café orgánico en pergamino 25 kilos.jpeg'),
  cacaoCriollo: path('Cacao criollo Orgánico.png'),
  transparente: path('wmremove-transformed-4.png'),
  cacaoChacra: path('cacao-chacra-Nosotros.jfif'),
  grain: path('gen-grain.svg'),
  patternBeans: path('gen-pattern-beans.svg'),
  arcs: path('gen-arcs.svg'),
  sun: path('gen-sun.svg'),
  originMap: path('gen-origin-map.svg'),
  processCherry: path('gen-process-cherry.svg'),
  processFerment: path('gen-process-ferment.svg'),
  processDry: path('gen-process-dry.svg'),
  processRoast: path('gen-process-roast.svg'),
  sealAltitude: path('gen-seal-altitude.svg'),
} as const

export function productPhoto(images: ProductImage[]): string | undefined {
  return images.find((image) => !image.url.startsWith('art:'))?.url
}