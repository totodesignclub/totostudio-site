// ─────────────────────────────────────────────────────────────
// Toto &Co · datos editables de la web
// Todo lo que cambia seguido (links, precios, contacto) vive acá.
// Los valores marcados con PENDIENTE son placeholders.
// ─────────────────────────────────────────────────────────────

export const contacto = {
  email: 'hola@toto-co.com',
  whatsapp: '5491173512215', // sin + ni espacios, formato wa.me
  whatsappVisible: '+54 9 11 7351-2215',
  tiktok: 'totodesign.studio', // sin @
};

export const links = {
  // PENDIENTE: link público de Cal.com (ej. https://cal.com/toto-studio/consulta).
  // Si queda vacío, "Agendá consulta gratis" lleva al formulario.
  calendario: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ23eA80YC7V9Bsb3zbOED76DSjykGriUQk6qnbWMFIHgOw-a-N6-Twzja-EL6guwc9xtpvbtqII',
  formulario: 'https://tally.so/r/Zj4K8y',
};

// ── Precios ───────────────────────────────────────────────────
// Los precios se cargan en USD y la web los muestra en pesos.
// Para actualizar: cambiá tipoDeCambio y la fecha.
export const tipoDeCambio = 1540; // dólar oficial BNA venta
export const fechaCambio = '9/10/2026';
const redondeo = 1000; // redondea a miles de pesos

export const pesos = (usd: number) => Math.round((usd * tipoDeCambio) / redondeo) * redondeo;
export const ars = (usd: number) => '$ ' + pesos(usd).toLocaleString('es-AR');

export const notaPrecios = 'El plan de Tienda Nube, las apps y la pauta publicitaria los paga la marca directo.';

// ── Hero ──────────────────────────────────────────────────────
export const hero = {
  bajada:
    'Creamos tiendas online. Diseño personalizado, configuración completa y soporte continuo.',
  plataformas: ['Tienda Nube', 'Shopify'],
  puntos: [
    'Diseño 100% enfocado en tu usuario',
    'Configuración completa y optimizada',
    'Te acompañamos en el lanzamiento',
  ],
};

// ── Precio ────────────────────────────────────────────────────
export const lanzamiento = {
  nombre: 'Lanzamiento Ecommerce',
  usd: 643,
  bajada: 'Tu tienda diseñada a medida y lista para vender.',
  incluye: [
    { icono: 'house', texto: 'Home diseñada a medida para tu marca' },
    { icono: 'files', texto: 'Categorías, páginas y políticas' },
    { icono: 'credit-card', texto: 'Pagos, envíos, dominio, WhatsApp y redes' },
    { icono: 'package', texto: '10 productos de muestra cargados' },
    { icono: 'sliders-horizontal', texto: '14 días de ajustes después del lanzamiento' },
  ],
};

export const rediseno = {
  nombre: 'Rediseño',
  usd: 650,
  bajada: 'Para tiendas que ya venden y necesitan verse y funcionar mejor.',
};

export const descuentoRediseno = Math.round((1 - rediseno.usd / lanzamiento.usd) * 100);

export const extras = [
  { id: 'carga', icono: 'package', nombre: 'Carga de productos', usd: 100, unidad: 'cada 50 productos', cantidad: 'bloques',
    texto: 'Orden de productos, nombre, descripción, precio, stock, peso y medidas, y variantes de color, talle u otras.' },
  { id: 'fotos', icono: 'sparkles', nombre: 'Edición de fotos', usd: 97.5, unidad: 'pack de 25 fotos',
    texto: 'Edición de fotos: fondo, recorte y mejora con IA.' },
  { id: 'identidad', icono: 'pen-tool', nombre: 'Mini identidad', usd: 200, unidad: 'pago único',
    texto: 'Logo, paleta y tipografías.' },
];

// Carga de productos: bloques de 50 con 29 de tolerancia (hasta 79 = 1 bloque, 80 a 129 = 2, 130 = 3)
export const reglaCarga = { tamano: 50, tolerancia: 29, inicial: 50, paso: 10 };

// ── Diseño y Configuración de Tienda (detalle en /servicios) ──
export const disenoTienda = {
  nombre: 'Diseño y Configuración de Tienda',
  usd: 643,
  items: [
    { icono: 'key-round', titulo: 'Acceso y plan de tienda', texto: 'Creamos tu cuenta y elegimos el plan en Tienda Nube o Shopify.' },
    { icono: 'globe', titulo: 'Dirección web (tumarca.com)', texto: 'Registramos y configuramos el dominio de tu marca (tumarca.com.ar o .com).' },
    { icono: 'palette', titulo: 'Diseño y experiencia de tienda', texto: 'Diseño de estilo, banners, tarjetas de productos y categorías.' },
    { icono: 'credit-card', titulo: 'Configuración de pagos', texto: 'Conectamos Pago Nube u otra pasarela, transferencias, descuentos por medio de pago y cuotas.' },
    { icono: 'truck', titulo: 'Configuración de envíos', texto: 'Envío Nube, Correo Argentino y otros. Zonas, tarifas, retiro en local y carga de peso y medidas.' },
    { icono: 'badge-check', titulo: 'Páginas de confianza', texto: 'Nosotros, contacto, preguntas frecuentes y cómo comprar.' },
    { icono: 'scale', titulo: 'Legales', texto: 'Términos (cambios y devoluciones) y privacidad.' },
    { icono: 'message-circle', titulo: 'Atención al cliente', texto: 'Botón de WhatsApp, formulario de contacto y mail de notificaciones.' },
    { icono: 'mail', titulo: 'Flujo de compra y avisos', texto: 'Mails automáticos del pedido: confirmación, pago y envío.' },
    { icono: 'shopping-cart', titulo: 'Prueba, compra y gestión', texto: 'Compra de prueba completa: pago, envío y mails.' },
  ],
};

// ── Gestión mensual de la tienda: tres planes ─────────────────
export const planesGestion = [
  {
    id: 'aldia', icono: 'calendar-check', corto: 'Al día', nombre: "Gestión tienda 'Al día'", usd: 80,
    bajada: 'Tu tienda siempre actualizada y funcionando.',
    incluye: [
      'Hasta 20 productos trabajados por mes',
      'Hasta 2 actualizaciones masivas de precio o stock',
      '1 banner por mes',
      'Revisión mensual básica: compra de prueba, pagos, envíos y links',
      'Resumen mensual · respuesta en 72 h hábiles',
    ],
  },
  {
    id: 'activa', icono: 'activity', corto: 'Activa', nombre: "Gestión tienda 'Activa'", usd: 150,
    bajada: 'Tu tienda con movimiento cada mes: productos, banners y atención.',
    incluye: [
      'Hasta 50 productos trabajados por mes',
      'Actualizaciones masivas de precio y stock, sin límite',
      '2 banners por mes',
      'Revisión mensual completa, con formularios, mails y apps',
      'Informe mensual · respuesta en 48 h hábiles',
    ],
  },
  {
    id: 'vende', icono: 'trending-up', corto: 'Vende', nombre: "Gestión tienda 'Vende'", usd: 330,
    bajada: 'Tu tienda con campañas y mejoras para vender más.',
    incluye: [
      'Hasta 100 productos trabajados por mes',
      'Actualizaciones masivas de precio y stock, sin límite',
      '4 banners, 1 actualización de la home y 10 fotos con IA por mes',
      'Revisión quincenal y aviso de vencimientos',
      '1 campaña o promoción por mes',
      '1 mejora de conversión y SEO de 10 productos por mes',
      'Informe con recomendaciones y videollamada · respuesta en 24 h hábiles',
    ],
  },
];
export const notaGestion = 'Mínimo de 3 meses, pago adelantado mes a mes. Cada producto tocado cuenta 1 (más de 15 variantes, según la regla de carga). Lo que no se usa en el mes no se acumula.';

// ── Servicios de marketing (calculadora y /servicios) ─────────
export const serviciosMarketing = [
  { id: 'mybusiness', canal: 'mybusiness', icono: 'map-pin', nombre: 'Marketing · Google My Business', usd: 65,
    texto: 'Tu ficha de Google al día: fotos, horarios, novedades y respuestas a reseñas, con informe mensual.' },
  { id: 'google', canal: 'googleads', icono: 'search', nombre: 'Marketing · Google Ads', usd: 200,
    texto: 'Gestión de campañas en Google Ads: búsquedas, textos de los anuncios y páginas de destino, con informe mensual.' },
  { id: 'email', canal: 'email', icono: 'mail', nombre: 'Marketing · Email marketing', usd: 100,
    texto: 'Carrito abandonado automatizado, newsletters mensuales e informe.' },
  { id: 'meta', canal: 'instagram', icono: 'megaphone', nombre: 'Marketing · Meta (Facebook + Instagram)', usd: 312,
    texto: 'Campañas en Facebook e Instagram gestionadas por el equipo, con informe mensual.' },
  { id: 'tiktok', canal: 'tiktok', icono: 'clapperboard', nombre: 'Marketing · TikTok', usd: 312,
    texto: 'Campañas en TikTok gestionadas por el equipo, con informe mensual.' },
];

export const marketing = [
  {
    id: 'gestion',
    nombre: 'Gestión de tienda',
    usd: 80,
    desde: true,
    texto: 'Tres planes: Al día, Activa y Vende. Productos, banners, revisión e informe mensual.',
  },
  {
    id: 'google',
    nombre: 'Google Ads y My Business',
    usd: 65,
    desde: true,
    texto: 'Campañas de búsqueda y Shopping, y tu ficha de Google al día.',
  },
  {
    id: 'email',
    nombre: 'Email marketing',
    usd: 100,
    desde: false,
    texto: 'Carrito abandonado automatizado y newsletters mensuales.',
  },
  {
    id: 'social',
    nombre: 'Meta Ads o TikTok Ads',
    usd: 312,
    desde: true,
    texto: 'Campañas en Instagram, Facebook o TikTok gestionadas por el equipo.',
  },
];

// ── Diseños realizados ────────────────────────────────────────
export const casos = [
  { marca: 'Más Lanas', rubro: 'Tejidos & Deco', url: 'https://maslanas.com.ar/', slug: 'maslanas', dominio: 'maslanas.com.ar', color: '#F6E6EC', tinta: '#7A2343' },
  { marca: 'Chilu Atelier', rubro: 'Indumentaria', url: 'https://chiluatelier.mitiendanube.com/', slug: 'chilu', dominio: 'chiluatelier.mitiendanube.com', color: '#EFE7DC', tinta: '#4A3A2A' },
  { marca: 'Pasto', rubro: 'Almacén natural', url: 'https://pasto.com.ar/', slug: 'pasto', dominio: 'pasto.com.ar', color: '#E7EBD8', tinta: '#2E3A1F' },
  { marca: 'Danco', rubro: 'Industria B2B', url: 'https://www.danco.com.ar/', slug: 'danco', dominio: 'danco.com.ar', color: '#1C2B45', tinta: '#F1F3FA' },
];

// ── Quién soy ─────────────────────────────────────────────────
export const quienSoy = {
  nombre: 'Tomi',
  rol: 'Diseñador de producto digital · Buenos Aires',
  parrafos: [
    'Vengo del mundo del diseño digital. De entender por qué hacemos clic, por qué abandonamos una página y qué hace que una experiencia se sienta bien.',
  ],
};

// ── Preguntas ─────────────────────────────────────────────────
export const preguntas = [
  {
    p: '¿Trabajan con Tienda Nube o con Shopify?',
    r: 'Con las dos. Para la mayoría de las marcas argentinas recomendamos Tienda Nube: pagos, envíos y soporte local. Si vendés afuera o necesitás algo más a medida, Shopify.',
  },
  {
    p: '¿Qué plan de Tienda Nube necesito?',
    r: 'Recomendamos el plan Esencial: $ 27.999 por mes. Permite dominio propio, cualquier plantilla y estilos personalizados. Lo pagás directo a Tienda Nube.',
  },
  {
    p: '¿Qué necesito para empezar?',
    r: 'Estar inscripto en ARCA, tener tu catálogo ordenado (nombre, precio, stock y descripción) y un canal de atención como WhatsApp. Si no tenés fotos de producto, las resolvemos con la edición con IA.',
  },
  {
    p: '¿Por qué se paga el 100% por adelantado?',
    r: 'Porque reserva tu lugar en la agenda y nos deja enfocarnos en el trabajo y no en la cobranza. Te indicamos los medios de pago disponibles al momento de contratar.',
  },
  {
    p: '¿Cómo se cuenta la carga de productos?',
    r: 'Por bloques de 50: hasta 79 productos es un bloque, de 80 a 129 son dos. Cada producto incluye hasta 15 variantes; si tiene más, cada 15 extra cuenta como un producto.',
  },
  {
    p: '¿El dominio queda a mi nombre?',
    r: 'Siempre, es tuyo desde el primer día.',
  },
  {
    p: '¿Qué pasa después del lanzamiento?',
    r: 'Tenés 14 días para mandar una lista de ajustes. Después cerramos el proyecto con un mail de entrega. Si querés seguir creciendo, sumás la gestión mensual o un servicio de marketing.',
  },
  {
    p: '¿Atienden a mis clientes?',
    r: 'No. La atención la hace tu marca, que es quien mejor conoce sus productos. Te dejamos WhatsApp y mail configurados.',
  },
];

// ── Página /marketing ─────────────────────────────────────────
// borrador: true muestra un aviso arriba y marca la página como noindex.
export const paginaMarketing = {
  borrador: false,
  hero: {
    bajada:
      'Armamos la estrategia, la bajamos a cada canal y la gestionamos mes a mes. Vos ves en qué se trabaja y qué resultados trae.',
    puntos: [
      'Primero la estrategia, después las herramientas',
      'Cuentas, píxeles y medición a tu nombre',
      'Informe mensual claro, sin vueltas',
    ],
    canales: ['Google', 'Instagram', 'Facebook', 'TikTok', 'Email'],
  },
  nota: 'La inversión en anuncios se paga directo a Google, Meta y TikTok. Los servicios mensuales se pagan por adelantado, mes a mes.',
};

export const pasosMarketing = [
  { n: '01', titulo: 'Estrategia', texto: 'Definimos a quién le hablás, qué ofrecés mejor y qué número querés mover.' },
  { n: '02', titulo: 'Voz y mensaje', texto: 'Tono de voz, pilares de contenido y mensajes clave, para sonar siempre como tu marca.' },
  { n: '03', titulo: 'Configuración', texto: 'Cuentas, píxeles y medición listos para empezar sin perder datos.' },
  { n: '04', titulo: 'Gestión y mejora', texto: 'Publicamos, optimizamos y te mostramos cada mes qué funcionó y qué ajustamos.' },
];

// `servicio` es el id de un concepto facturable de `marketing` (arriba).
// Si es null, usa `factura` como texto propio.
export const canalesMarketing: {
  id: string; icono: string; nombre: string; gancho: string; explica: string; puntos: string[];
  servicio: 'google' | 'email' | 'social' | null; factura?: string; chip: string;
}[] = [
  {
    id: 'mybusiness', icono: 'mybusiness', nombre: 'Google My Business', chip: 'My Business',
    gancho: 'Tu ficha de Google: lo primero que ve quien te busca.',
    explica: 'Es el cuadro que aparece en Google y en Maps con tu nombre, fotos, horarios, ubicación y reseñas.',
    puntos: [
      'Creación o recuperación de la ficha, y verificación',
      'Categorías, datos de contacto, horarios y servicios',
      'Fotos, publicaciones y respuesta a reseñas',
    ],
    servicio: 'google',
  },
  {
    id: 'googleads', icono: 'googleads', nombre: 'Google Ads', chip: 'Google Ads',
    gancho: 'Anuncios que aparecen cuando alguien ya está buscando lo que ofrecés.',
    explica: 'Armamos las campañas de punta a punta: qué buscan tus clientes, cómo se escribe cada anuncio y adónde llegan.',
    puntos: [
      'Palabras clave y estructura de campañas',
      'Textos en búsqueda: títulos, descripciones y extensiones',
      'Anuncios en sitios web de la red de Google, con imagen y texto',
      'Medición de llamadas, mensajes y ventas',
    ],
    servicio: 'google',
  },
  {
    id: 'organica', icono: 'organica', nombre: 'Búsqueda orgánica', chip: 'Búsqueda orgánica',
    gancho: 'Aparecer en Google sin pagar cada clic.',
    explica: 'Trabajamos tu sitio para que Google lo entienda y lo muestre, y para que las respuestas con IA puedan citarte.',
    puntos: [
      'Palabras clave, títulos y descripciones que invitan al clic',
      'Contenido claro y estructurado, y velocidad de carga',
      'Search Console, indexación y seguimiento mensual',
      'Sin promesas de posiciones: te mostramos la evolución',
    ],
    servicio: null, factura: 'Se cotiza según el proyecto',
  },
  {
    id: 'instagram', icono: 'instagram', nombre: 'Anuncios en Instagram', chip: 'Instagram',
    gancho: 'Que te descubran en el feed, las historias y los reels.',
    explica: 'Piezas pensadas para que se vean bien en el celular y frenen el scroll.',
    puntos: [
      'Piezas gráficas y guiones de reels',
      'Públicos por intereses, zona y remarketing',
      'Pruebas de creatividades y optimización del presupuesto',
    ],
    servicio: 'social',
  },
  {
    id: 'facebook', icono: 'facebook', nombre: 'Anuncios en Facebook', chip: 'Facebook',
    gancho: 'Llegá a tu zona y a quienes ya te visitaron.',
    explica: 'Campañas con segmentación fina para generar consultas y recuperar visitas.',
    puntos: [
      'Segmentación por zona, edad e intereses',
      'Formularios de contacto y mensajes por WhatsApp o Messenger',
      'Remarketing a quienes visitaron tu web o tu perfil',
    ],
    servicio: 'social',
  },
  {
    id: 'tiktok', icono: 'tiktok', nombre: 'Anuncios en TikTok', chip: 'TikTok',
    gancho: 'Video corto para llegar a quienes todavía no te conocen.',
    explica: 'Ideas y campañas con el lenguaje de la plataforma, sin que parezca publicidad de otra época.',
    puntos: [
      'Ideas y guiones de video según tu marca',
      'Campañas en TikTok Ads',
      'Píxel y medición de resultados',
    ],
    servicio: 'social',
  },
  {
    id: 'email', icono: 'email', nombre: 'Email marketing', chip: 'Email',
    gancho: 'Hablale directo a quienes ya te conocen.',
    explica: 'Tu lista de contactos es un canal propio: no depende de ningún algoritmo.',
    puntos: [
      'Armado y limpieza de tu lista de contactos',
      'Diseño de newsletters y campañas',
      'Automatizaciones: bienvenida y seguimiento',
      'Reportes de aperturas y clics',
    ],
    servicio: 'email',
  },
];

// Qué se factura: texto propio de esta página; el precio sale de `marketing`.
export const conceptosMarketing = [
  { id: 'google', texto: 'Campañas en Google y tu ficha siempre al día.' },
  { id: 'social', texto: 'Campañas en Instagram, Facebook o TikTok gestionadas por el equipo.' },
  { id: 'email', texto: 'Newsletters y automatizaciones todos los meses.' },
];

export const preguntasMarketing = [
  {
    p: '¿La inversión en anuncios está incluida?',
    r: 'No. La pauta se paga directo a Google, Meta o TikTok, con tu cuenta y tu tarjeta. Nosotros cobramos la gestión.',
  },
  {
    p: '¿Puedo contratar un solo canal?',
    r: 'Sí. Podés empezar por el que más te importa, por ejemplo Google, y sumar los demás cuando quieras.',
  },
  {
    p: '¿Cuánto tarda en verse resultados?',
    r: 'Depende del canal. Con anuncios se ven señales en las primeras semanas; la búsqueda orgánica es de mediano plazo. No prometemos posiciones ni ventas: te mostramos los números todos los meses.',
  },
  {
    p: '¿Hay un compromiso mínimo?',
    r: 'Los servicios mensuales se contratan por un mínimo de 3 meses, pagados por adelantado cada mes.',
  },
];

// ── Planes por horas (página /planes-horas) ───────────────────
// Fuente: Propuesta_TotoDesign.pdf. Precios en pesos, por mes.
// precioOferta: precio con descuento. linkPago: link de pago de Rebill (si queda vacío, el botón abre WhatsApp).
export const planesHoras = [
  { id: 'mantenimiento', icono: 'calendar-check', nombre: 'Mantenimiento', horas: 20, precio: 634000, precioOferta: 412000, linkPago: 'https://pay.rebill.com/toto-co/pl_495d4ac9e01749a4af758eedacc14eeb' },
  { id: 'crecimiento', icono: 'activity', nombre: 'Crecimiento', horas: 40, precio: 1147000, precioOferta: 756000, linkPago: 'https://pay.rebill.com/toto-co/pl_b8ddb2c17ec34c3a90be2d3a29b8634d' },
  { id: 'impulso', icono: 'trending-up', nombre: 'Impulso', horas: 80, precio: 1931000, precioOferta: 1256000, linkPago: 'https://pay.rebill.com/toto-co/pl_529745c6a12b4cfeb256190a8b0fb104' },
];

export const incluyeHoras = [
  { icono: 'sliders-horizontal', texto: 'Horas de trabajo dedicadas a ecommerce, diseño UI/UX y automatizaciones o tareas técnicas, según lo que necesites cada mes.' },
  { icono: 'files', texto: 'Reporte semanal con el detalle de las horas trabajadas y las tareas realizadas en ese período.' },
  { icono: 'calendar', texto: 'Hasta 3 visitas mensuales, presenciales o virtuales, para relevamiento, seguimiento o definición de tareas.' },
];

// ── Planes mensuales (página /precios) ───────────────────────
// Precios en USD; la página los muestra en pesos con tipoDeCambio.
// Cada plan suma lo del anterior. linkPago: link de Rebill (si queda vacío, el botón abre WhatsApp).
// Descuento por pago trimestral (switch de la página), en %.
export const descuentoTrimestral = 18;

export const planesMensuales = [
  {
    id: 'destacate', icono: 'store', nombre: 'Destacate', usd: 290, linkPago: '',
    bajada: 'Tu marca, productos e información de tu negocio al día con un diseño que se destaca de la competencia.',
    suma: null,
    incluye: [
      'Productos, precios, stock y novedades siempre actualizados',
      'Diseño a demanda: banners, piezas y presentaciones',
      'SEO para Google y para las búsquedas con IA',
      'Una mejora por mes para que tu tienda venda mejor',
    ],
    limite: 'Hasta 200 productos. ¿Tenés más? Vemos tu caso.',
  },
  {
    id: 'posicionate', icono: 'sparkles', nombre: 'Posicionate', usd: 520, linkPago: '',
    bajada: 'Una marca consistente y presente en redes, todos los meses.',
    suma: 'Destacate',
    incluye: [
      'Calendario mensual de contenido que aprobás vos',
      'Publicaciones e historias diseñadas para tu marca',
      'Tu red principal al día y adaptada a una segunda red',
    ],
    limite: null,
  },
  {
    id: 'potenciate', icono: 'megaphone', nombre: 'Potenciate', usd: 790, linkPago: '',
    bajada: 'Llevá tu marca a más personas con anuncios y email marketing.',
    suma: 'Posicionate',
    incluye: [
      'Anuncios en Meta, TikTok o Google, según lo que le convenga a tu negocio',
      'Email marketing: carrito abandonado y newsletters',
      'Informe mensual de resultados',
    ],
    limite: 'La inversión en anuncios la pagás directo a cada plataforma. LinkedIn, a consultar.',
  },
];

export const incluidoSiempre = [
  { icono: 'calendar', texto: 'Estrategia y una llamada por mes para definir prioridades' },
  { icono: 'message-circle', texto: 'Resumen semanal por WhatsApp: qué se hizo y qué viene' },
  { icono: 'key-round', texto: 'Tus cuentas de tienda, redes y anuncios siempre a tu nombre' },
];

// Pago único: incluye estrategia, identidad y diseño de tienda. USD 435 = $670.000 con el tipo de cambio del 9/10/2026.
export const disenoTiendaPlanes = { icono: 'store', nombre: 'Diseño de tienda', usd: 435, linkPago: '',
  texto: 'Conocemos tu negocio y planificamos la estrategia digital. Definimos tu estilo de marca, colores y tipografía, y diseñamos tu tienda nueva (o rediseñamos la que tenés).' };

export const preguntasPrecios = [
  { p: '¿Tengo que quedarme un mínimo de meses?',
    r: 'No. Podés pausar el servicio cuando quieras y seguimos trabajando hasta el final del período que ya pagaste. Cuando quieras retomar, seguimos desde donde quedamos, con el contexto de tu negocio.' },
  { p: '¿Cómo funciona el pago trimestral?',
    r: `Pagás 3 meses juntos y tenés un ${descuentoTrimestral}% de descuento sobre el precio mensual.` },
  { p: '¿Necesito el diseño de tienda para empezar?',
    r: 'No. Es un pago único para quien no tiene tienda o necesita rediseñarla. Si tu tienda ya está bien, empezás directo con el plan.' },
  { p: '¿Puedo empezar directo por Posicionate o Potenciate?',
    r: 'Sí. Cada plan incluye lo de los anteriores: si tu tienda y tu marca ya están bien resueltas, mejor; si vemos mejoras, las aplicamos dentro del plan.' },
  { p: '¿Y si ya tengo resuelta una parte?',
    r: 'Ese tiempo no se pierde: lo usamos en lo que más te sirva, como más diseño, landing pages, tu ficha de Google o mejoras en la web.' },
  { p: '¿La inversión en anuncios está incluida?',
    r: 'No. La pauta la pagás directo a Meta, TikTok o Google, con tu cuenta y tu tarjeta. Nosotros gestionamos las campañas.' },
  { p: '¿Qué pasa si necesito algo que se pasa del plan?',
    r: 'Te avisamos antes de hacerlo y te pasamos el valor del extra. Nada se cobra sin que lo apruebes.' },
  { p: '¿Hay pedidos que no cubren?',
    r: 'Sí. No hacemos impresión ni gestión con imprentas o proveedores (te dejamos el archivo listo para imprimir), cartelería, vía pública, stands, ferias o eventos, fotografía y video con producción presencial, animación 3D o motion complejo, packaging con troquel, diseño editorial extenso (catálogos impresos, revistas o libros), apps o software a medida, prensa o gestión de influencers, ni atención al cliente de tu marca.' },
];

// ── Panel del cliente (/admin) ───────────────────────────────
// Lo que se puede marcar como "en gestión" para cada cliente. La clave se guarda en Rebill: no la cambies.
export const elementosGestion = [
  { clave: 'tienda', nombre: 'Tienda o web', icono: 'store' },
  { clave: 'gmb', nombre: 'Google My Business', icono: 'map-pin' },
  { clave: 'instagram', nombre: 'Instagram', icono: 'image' },
  { clave: 'facebook', nombre: 'Facebook', icono: 'message-circle' },
  { clave: 'tiktok', nombre: 'TikTok', icono: 'clapperboard' },
  { clave: 'google-ads', nombre: 'Google Ads', icono: 'search' },
  { clave: 'meta-ads', nombre: 'Meta Ads · Instagram y Facebook', icono: 'megaphone' },
  { clave: 'email', nombre: 'Email marketing', icono: 'mail' },
];

// Lo que se cobra en pesos por período: mensual = 1 mes; trimestral = 3 meses con descuento, cobrados juntos.
export const precioPlan = (usd: number, periodo: 'mensual' | 'trimestral') =>
  periodo === 'mensual' ? pesos(usd) : pesos(usd * (1 - descuentoTrimestral / 100)) * 3;
