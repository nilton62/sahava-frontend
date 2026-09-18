-- migracion: seed (catalogo de demo sin secretos)

insert into public.categories (slug, name, short_description, description, sort_order, active, seo_title, seo_description) values
  ('cafe', 'Café de especialidad', 'Cafés de especialidad tostados en pequeños lotes.',
   'Lotes seleccionados con puntajes de taza superiores, tostados por pedidos en Lima.',
   1, true, 'Café de especialidad peruano | Sahava', 'Café de especialidad peruano: granos, molido y kits. Tostado por lotes, directo del productor.'),
  ('cacao', 'Cacao fino de aroma', 'Cacao orgánico y chocolates fino de aroma.',
   'Cacao criollo de la última cosecha, nibs, pasta y chocolates Dark.',
   2, true, 'Cacao fino de aroma peruano | Sahava', 'Cacao fino de aroma orgánico: granos, nibs, pasta y chocolate. Trazabilidad desde la chacra.');

insert into public.products (sku, slug, name, short_description, description, origin, category_id, active, featured, seo_title, seo_description, attributes) values
  ('CAF-CAT-M1KG', 'cafe-catuai-85-tostado-medio-1kg', 'Café Gourmet catuai 85 pts – tostado medio 1 kg',
   'Lote calificado 85+ SCA, tostado medio para cafetera y prensa francesa.',
   'Catuai lavado del norte del Perú con notas de cítricos y chocolate. Tostado medio 1 kg en grano.',
   'Amazonas', (select id from public.categories where slug = 'cafe'), true, true,
   'Café catuai 85 pts tostado medio 1 kg | Sahava', 'Café catuai lavado 85+ SCA, tostado medio 1 kg. Notas de cítricos y chocolate.',
   '{"weight_kg": 1, "format": "grano", "points": "85+"}'),
  ('CAF-CAT-A1KG', 'cafe-catuai-85-tostado-achocolatado-1kg', 'Café Gourmet catuai 85 pts – tostado achocolatado 1 kg',
   'Tostado achocolatado que intensifica notas dulces y de cacao.',
   'Catuai lavado 85+ SCA con tostado medio-oscuro achocolatado. 1 kg en grano.',
   'Amazonas', (select id from public.categories where slug = 'cafe'), true, true,
   'Café catuai 85 pts tostado achocolatado 1 kg | Sahava', 'Café catuai lavado 85+ SCA, tostado achocolatado 1 kg. Notas dulces de cacao.',
   '{"weight_kg": 1, "format": "grano", "points": "85+"}'),
  ('CAF-CAT-LAVAR-500G', 'cafe-gourmet-caturra-lavado-500g', 'Café Gourmet – Caturra lavado 500 g',
   'Caturra lavado de la finca, 500 g en grano.',
   'Caturra lavado con perfil limpio y taza dulce. Tostado reciente, despacho en 24 h.',
   'Piura', (select id from public.categories where slug = 'cafe'), true, true,
   'Café Gourmet caturra lavado 500 g | Sahava', 'Café caturra lavado 500 g, taza dulce y limpia.',
   '{"weight_kg": 0.5, "format": "grano"}'),
  ('CAF-PER-25KG', 'cafe-organico-pergamino-25kg', 'Café orgánico en pergamino 25 kilos',
   'Café pergamino orgánico para tostadores y micro-tostadores.',
   'Café en pergamino orgánico certificado, 25 kg, apto para maquila y tostadores.',
   'Amazonas', (select id from public.categories where slug = 'cafe'), true, false,
   'Café orgánico en pergamino 25 kilos | Sahava', 'Café pergamino orgánico 25 kg para tostadores.',
   '{"weight_kg": 25, "format": "pergamino", "certified": "orgánico"}'),
  ('CAF-GRA-500G', 'cafe-grano-tostado-medio-500g', 'Café en grano tostado medio 500 g',
   'Grano de especialidad tostado medio para tu molino de casa.',
   'Café en grano tostado medio, 500 g, perfil balanceado para espressos y filtrados.',
   'Cajamarca', (select id from public.categories where slug = 'cafe'), true, true,
   'Café en grano tostado medio 500 g | Sahava', 'Café en grano 500 g tostado medio, balanceado.',
   '{"weight_kg": 0.5, "format": "grano"}'),
  ('CAC-CRIO-1KG', 'granos-cacao-criollo-1kg', 'Granos de cacao criollo 1 kg',
   'Cacao criollo fino de aroma de la última cosecha.',
   'Granos de cacao criollo orgánico, fermentación controlada, 1 kg.',
   'Piura', (select id from public.categories where slug = 'cacao'), true, true,
   'Granos de cacao criollo 1 kg | Sahava', 'Cacao criollo fino de aroma, 1 kg.',
   '{"weight_kg": 1, "type": "criollo"}'),
  ('KIT-CAF-FR', 'kit-cafe-cafetera-francesa', 'Kit café + cafetera francesa',
   'Café de especialidad + cafetera francesa para empezar a filtrar.',
   'Kit compuesto por 250 g de café molido de especialidad y cafetera francesa 350 ml con estuche.',
   'Amazonas', (select id from public.categories where slug = 'cafe'), true, true,
   'Kit café + cafetera francesa | Sahava', 'Kit de inicio: café de especialidad y prensa francesa.',
   '{"format": "kit", "includes": ["cafe 250g", "cafetera francesa 350ml"]}'),
  ('CHO-DARK-70', 'chocolate-dark-70', 'Chocolate Dark 70%',
   'Chocolate oscuro de cacao peruano 70% en tableta.',
   'Tableta 70 g de chocolate oscuro con cacao fino de aroma, sin leche.',
   'Lima', (select id from public.categories where slug = 'cacao'), true, true,
   'Chocolate Dark 70% | Sahava', 'Chocolate oscuro 70% cacao peruano, tableta 70 g.',
   '{"weight_g": 70, "cacao_pct": 70}'),
  ('CAC-NIBS-ORG', 'nibs-cacao-organico-200g', 'Nibs de cacao orgánico 200 g',
   'Nibs de cacao crujientes, sin azúcar.',
   'Nibs de cacao orgánico tostado, 200 g. Ideales para bowls y repostería.',
   'Piura', (select id from public.categories where slug = 'cacao'), true, false,
   'Nibs de cacao orgánico 200 g | Sahava', 'Nibs de cacao orgánico tostado, 200 g.',
   '{"weight_g": 200}'),
  ('CAC-PASTA-1KG', 'pasta-de-cacao-1kg', 'Pasta de cacao 1 kg',
   'Pasta pura de cacao criollo para repostería.',
   'Pasta de cacao 100% criollo, sin azúcar ni aditivos, 1 kg.',
   'Piura', (select id from public.categories where slug = 'cacao'), true, false,
   'Pasta de cacao 1 kg | Sahava', 'Pasta pura de cacao criollo 1 kg.',
   '{"weight_kg": 1}'),
  ('SER-MAQ-PASTA', 'maquila-pasta-cacao', 'Maquila de pasta de cacao (por kg)',
   'Maquila y producción de pasta de cacao por encargo.',
   'Servicio de maquila de pasta de cacao. Consultar disponibilidad y lote mínimo.',
   'Lima', (select id from public.categories where slug = 'cacao'), true, false,
   'Maquila de pasta de cacao | Sahava', 'Servicio de maquila de pasta de cacao.',
   '{"service": true}');

insert into public.product_prices (product_id, currency, regular_amount, sale_amount, starts_at, ends_at, active) values
  ((select id from public.products where slug = 'cafe-catuai-85-tostado-medio-1kg'), 'PEN', 79.00, null, now() - interval '1 year', null, true),
  ((select id from public.products where slug = 'cafe-catuai-85-tostado-achocolatado-1kg'), 'PEN', 79.00, 71.10, now() - interval '1 year', null, true),
  ((select id from public.products where slug = 'cafe-gourmet-caturra-lavado-500g'), 'PEN', 45.00, null, now() - interval '1 year', null, true),
  ((select id from public.products where slug = 'cafe-organico-pergamino-25kg'), 'PEN', 520.00, null, now() - interval '1 year', null, true),
  ((select id from public.products where slug = 'cafe-grano-tostado-medio-500g'), 'PEN', 42.00, null, now() - interval '1 year', null, true),
  ((select id from public.products where slug = 'granos-cacao-criollo-1kg'), 'PEN', 38.00, null, now() - interval '1 year', null, true),
  ((select id from public.products where slug = 'kit-cafe-cafetera-francesa'), 'PEN', 159.00, 139.00, now() - interval '1 year', null, true),
  ((select id from public.products where slug = 'chocolate-dark-70'), 'PEN', 24.00, null, now() - interval '1 year', null, true),
  ((select id from public.products where slug = 'nibs-cacao-organico-200g'), 'PEN', 28.00, null, now() - interval '1 year', null, true),
  ((select id from public.products where slug = 'pasta-de-cacao-1kg'), 'PEN', 85.00, null, now() - interval '1 year', null, true);

insert into public.product_images (product_id, url, alt, sort_order) values
  ((select id from public.products where slug = 'cafe-catuai-85-tostado-medio-1kg'), '/img/Caf%C3%A9%20Gourmet%20catuai%2085%20pts%20%E2%80%93%20tostado%20medio%201%20k.png', 'Café Gourmet catuai 85 pts tostado medio 1 kg', 1),
  ((select id from public.products where slug = 'cafe-catuai-85-tostado-achocolatado-1kg'), '/img/Caf%C3%A9%20Gourmet%20catuai%2085%20pts%20%E2%80%93%20tostado%20achocolatado%201%20k.jpeg', 'Café Gourmet catuai 85 pts tostado achocolatado 1 kg', 1),
  ((select id from public.products where slug = 'cafe-gourmet-caturra-lavado-500g'), '/img/Caf%C3%A9%20Gourmet.png', 'Café Gourmet caturra lavado 500 g', 1),
  ((select id from public.products where slug = 'cafe-organico-pergamino-25kg'), '/img/Caf%C3%A9%20org%C3%A1nico%20en%20pergamino%2025%20kilos.jpeg', 'Café orgánico en pergamino 25 kilos', 1),
  ((select id from public.products where slug = 'cafe-grano-tostado-medio-500g'), '/img/wmremove-transformed-4.png', 'Café en grano tostado medio 500 g', 1),
  ((select id from public.products where slug = 'granos-cacao-criollo-1kg'), '/img/Cacao%20criollo%20Org%C3%A1nico.png', 'Granos de cacao criollo 1 kg', 1);

insert into public.inventory (product_id, track_inventory, stock_quantity, low_stock_threshold) values
  ((select id from public.products where slug = 'cafe-catuai-85-tostado-medio-1kg'), true, 30, 5),
  ((select id from public.products where slug = 'cafe-catuai-85-tostado-achocolatado-1kg'), true, 25, 5),
  ((select id from public.products where slug = 'cafe-gourmet-caturra-lavado-500g'), true, 40, 5),
  ((select id from public.products where slug = 'cafe-organico-pergamino-25kg'), true, 12, 3),
  ((select id from public.products where slug = 'cafe-grano-tostado-medio-500g'), true, 35, 5),
  ((select id from public.products where slug = 'granos-cacao-criollo-1kg'), true, 20, 5),
  ((select id from public.products where slug = 'kit-cafe-cafetera-francesa'), true, 15, 3),
  ((select id from public.products where slug = 'chocolate-dark-70'), true, 50, 8),
  ((select id from public.products where slug = 'nibs-cacao-organico-200g'), true, 28, 5),
  ((select id from public.products where slug = 'pasta-de-cacao-1kg'), true, 18, 4),
  ((select id from public.products where slug = 'maquila-pasta-cacao'), false, 0, 0);

insert into public.testimonials (author, role, quote, rating, sort_order, active) values
  ('Ana Torres', 'Cliente frecuente', 'El catuai 85 es otro nivel. Llegó tostado hace dos días y se nota la frescura.', 5, 1, true),
  ('Carlos Mendoza', 'Amante de la especialidad', 'La trazabilidad por chacra me da mucha confianza. El chocolate 70% no tiene rival.', 5, 2, true),
  ('Lucía Paredes', 'Barista en casa', 'Pedí el kit con la cafetera francesa y fue la mejor compra. La maquila de cacao, espectacular.', 5, 3, true),
  ('Jorge Nuñez', 'Cliente mayorista', 'El pergamino orgánico en 25 kg llegó con todos los documentos de origen.', 4, 4, true);

insert into public.faqs (question, answer, category, sort_order, active) values
  ('¿Hacen envíos a todo el Perú?', 'Sí, despachamos por courier con entrega en 24 h en Lima Metropolitana y 2 a 5 días al interior del país.', 'Envíos', 1, true),
  ('¿Cuáles son los medios de pago?', 'Aceptamos tarjetas, Yape y transferencias. Los totales se confirman en el servidor antes de procesar el pedido.', 'Pagos', 2, true),
  ('¿El café se tuesta en el día?', 'El café se tuesta por lotes al confirmar el pedido; por eso llega con máxima frescura.', 'Producto', 3, true),
  ('¿Cómo reservo una degustación?', 'Completá el formulario de reservas con fecha, horario y cantidad de personas. Confirmamos por WhatsApp y correo.', 'Reservas', 4, true),
  ('¿El cacao es orgánico?', 'Sí, nuestros cacaos son finos de aroma y contamos con lotes orgánicos certificados.', 'Producto', 5, true);

insert into public.pages (slug, title, meta_description, published) values
  ('home', 'Inicio', 'Café de especialidad y cacao fino de aroma del Perú, directo del productor.', true),
  ('tienda', 'Tienda', 'Catálogo completo de café y cacao de origen.', true),
  ('nosotros', 'Nosotros', 'Chacras de Amazonas y Piura con comercio justo.', true),
  ('contacto', 'Contacto', 'Escribinos por pedidos, maquila o consultas.', true);

insert into public.page_sections (page_id, section_key, title, body, sort_order, active) values
  ((select id from public.pages where slug = 'home'), 'hero', 'Café y cacao del Perú', '{"title": "La mejor taza del Perú, de la chacra a tu mesa", "subtitle": "Café tostado por lotes y cacao fino de aroma con trazabilidad."}', 1, true),
  ((select id from public.pages where slug = 'home'), 'categories', 'El origen', '{"title": "Hecho con cariño peruano"}', 2, true),
  ((select id from public.pages where slug = 'home'), 'featured', 'Destacados', '{"title": "Favoritos de la temporada"}', 3, true),
  ((select id from public.pages where slug = 'home'), 'testimonials', 'Testimonios', '{"title": "Lo que dicen nuestros clientes"}', 4, true),
  ((select id from public.pages where slug = 'home'), 'cta', 'Reserva', '{"title": "Reserva tu degustación", "subtitle": "Visitános en Surco y descubrí el origen de tu café."}', 5, true),
  ((select id from public.pages where slug = 'nosotros'), 'story', 'Nuestra historia', '{"title": "Del campo a tu taza"}', 1, true);

insert into public.reservation_slots (title, starts_at, ends_at, capacity, active) values
  ('Degustación guiada de café', now() + interval '3 days', now() + interval '3 days 1 hour', 6, true),
  ('Taller de chocolate', now() + interval '10 days', now() + interval '10 days 2 hours', 8, true);