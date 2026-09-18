import type { ContactRequest, FaqItem, PageSection, Testimonial } from '@/lib/types'

export const mockTestimonials: Testimonial[] = [
  {
    id: 'ts-001',
    author: 'María Fernanda',
    role: 'Cliente',
    quote:
      'El café Catuai es el mejor que he probado en Lima. Se nota el cuidado en cada lote.',
    rating: 5,
  },
  {
    id: 'ts-002',
    author: 'Jorge Alvarado',
    role: 'Barista',
    quote:
      'Compramos pergamino orgánico para nuestra tostaduría; la calidad es constante lote a lote.',
    rating: 5,
  },
  {
    id: 'ts-003',
    author: 'Lucía Torres',
    role: 'Emprendedora de chocolates',
    quote:
      'La maquila de pasta de cacao transformó mi emprendimiento. Proceso impecable y puntual.',
    rating: 5,
  },
  {
    id: 'ts-004',
    author: 'Carlos Mendoza',
    role: 'Cliente',
    quote: 'Los nibs de cacao orgánico son espectaculares. Envío rápido y bien empacado.',
    rating: 4,
  },
]

export const mockFaqs: FaqItem[] = [
  {
    id: 'faq-001',
    question: '¿Cuáles son los tiempos de entrega?',
    answer:
      'Lima Metropolitana: 2 a 4 días hábiles. Provincias: 5 a 10 días hábiles según destino. Te notificamos el tracking en cuanto se despacha.',
    category: 'Pedidos',
  },
  {
    id: 'faq-002',
    question: '¿Cómo funciona la maquila de cacao?',
    answer:
      'Recibimos tu cacao en grano, lo transformamos en pasta de cacao de alta calidad y te lo devolvemos en bloques. Reserva tu lote desde la página de reservas.',
    category: 'Productos',
  },
  {
    id: 'faq-003',
    question: '¿Puedo realizar una reserva para degustación?',
    answer:
      'Sí. En la sección de reservas puedes elegir fecha, horario y número de personas. Confirmaremos por WhatsApp o email.',
    category: 'Reservas',
  },
  {
    id: 'faq-004',
    question: '¿Los precios incluyen IGV?',
    answer: 'Sí, todos los precios publicados incluyen IGV. El costo de envío se calcula en el checkout.',
    category: 'Pedidos',
  },
  {
    id: 'faq-005',
    question: '¿Cómo realizo el pago?',
    answer:
      'Aceptamos tarjeta de débito/crédito y transferencia bancaria. En la vista de pago del checkout eliges tu método preferido.',
    category: 'Pagos',
  },
  {
    id: 'faq-006',
    question: '¿Puedo cancelar o modificar un pedido?',
    answer:
      'Los pedidos en estado "pendiente" o "confirmado" pueden cancelarse desde tu cuenta. Escríbenos si necesitas modificaciones.',
    category: 'Pedidos',
  },
]

export const mockPageSections: PageSection[] = [
  {
    id: 'sec-nosotros-hero',
    pageKey: 'nosotros',
    title: 'Pasión por el café y cacao peruano',
    body:
      'Sahava Perú nace para celebrar lo mejor del agro peruano. Trabajamos con productores de Amazonas y Piura para llevar café de especialidad y cacao fino de aroma a tu mesa con trazabilidad y comercio justo.',
    sortOrder: 1,
  },
  {
    id: 'sec-nosotros-mision',
    pageKey: 'nosotros',
    title: 'Nuestra misión',
    body:
      'Generar valor compartido: precios justos a los productores, procesos de calidad certificada y un producto final que honra el origen de cada grano.',
    sortOrder: 2,
  },
  {
    id: 'sec-empresa-valores',
    pageKey: 'nosotros',
    title: 'Valores',
    body:
      'Calidad sin concesiones, trazabilidad de origen, sostenibilidad en cada eslabón de la cadena y respeto por las comunidades productoras.',
    sortOrder: 3,
  },
]

export const mockContactRequests: ContactRequest[] = [
  {
    id: 'cr-001',
    name: 'Ana Rosales',
    email: 'ana.rosales@example.com',
    subject: 'Pedido mayorista de café',
    message: '¿Tienen precios especiales para compras de más de 10 kg de café en grano?',
    status: 'new',
    createdAt: '2026-09-09T10:24:00.000Z',
  },
  {
    id: 'cr-002',
    name: 'Pedro Sánchez',
    email: 'pedro.sanchez@example.com',
    subject: 'Consulta por maquila',
    message: 'Quisiera cotizar maquila de 50 kg de cacao de mi chacra en Junín.',
    status: 'in_progress',
    createdAt: '2026-09-07T15:10:00.000Z',
  },
  {
    id: 'cr-003',
    name: 'Rossana Yupanqui',
    email: 'rossana.y@example.com',
    subject: 'Gracias por el kit',
    message: 'El kit de café y cafetera llegó perfecto. Muchas gracias.',
    status: 'resolved',
    createdAt: '2026-09-02T09:00:00.000Z',
  },
]