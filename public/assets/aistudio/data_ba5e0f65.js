/* ============================================================================
   2. LOCATION_SYSTEM: LUGARES, HORARIOS Y COSTE EN ENERGÍA
   ============================================================================ */
const LOCATION_STATES = {
  LOCKED: 'LOCKED',
  AVAILABLE: 'AVAILABLE',
  CURRENT: 'CURRENT',
  UNAVAILABLE: 'UNAVAILABLE',
  STORY_ONLY: 'STORY_ONLY'
};

const LOCATION_CATALOG = {
  casa: {
    id: 'casa',
    name: 'Casa / Habitación',
    scene: 'bedroom',
    unlockDay: 1,
    unlockReason: 'Tu cuarto.',
    availableTimes: ['Mañana', 'Tarde', 'Noche'],
    travelEnergyCost: 0,
    travelMoneyCost: 0,
    storyOnly: false,
    desc: 'Tu refugio personal. Único lugar para dormir, trabajar o estudiar en la PC.'
  },
  bano: {
    id: 'bano',
    name: 'Baño',
    scene: 'bathroom',
    unlockDay: 1,
    unlockReason: 'Disponible en casa.',
    availableTimes: ['Mañana', 'Tarde', 'Noche'],
    travelEnergyCost: 0,
    travelMoneyCost: 0,
    storyOnly: false,
    desc: 'Ducha, espejo y rutina diaria de higiene y piel.'
  },
  tienda_personal: {
    id: 'tienda_personal',
    name: 'Farmacia & Cuidado',
    scene: 'pharmacy',
    unlockDay: 3,
    unlockReason: 'Se habilita cuando empezás a cuidar tu piel e higiene.',
    availableTimes: ['Mañana', 'Tarde'],
    travelEnergyCost: 4,
    travelMoneyCost: 0,
    hasPhysicalShop: true,
    storyOnly: false,
    desc: 'Limpiadores faciales, cera mate y cuidado personal básico.'
  },
  peluqueria: {
    id: 'peluqueria',
    name: 'Barbería de Don Tito',
    scene: 'barber',
    unlockDay: 5,
    unlockReason: 'Aparece cuando decidís enfrentar tu corte y barba.',
    availableTimes: ['Mañana', 'Tarde'],
    travelEnergyCost: 4,
    travelMoneyCost: 0,
    storyOnly: false,
    desc: 'Corte de cabello, perfilado de barba y charla de barrio.'
  },
  gimnasio: {
    id: 'gimnasio',
    name: 'Gimnasio Hierro & Pulmón',
    scene: 'gym',
    unlockDay: 7,
    unlockReason: 'Se desbloquea el Día 7 cuando Fede decide empezar a moverse.',
    availableTimes: ['Mañana', 'Tarde', 'Noche'],
    travelEnergyCost: 5,
    travelMoneyCost: 0,
    storyOnly: false,
    desc: 'Pesas, poleas y cardio. Abierto Mañana, Tarde y Noche.'
  },
  parque: {
    id: 'parque',
    name: 'Parque Central',
    scene: 'park',
    unlockDay: 8,
    unlockReason: 'Se abre cuando salís a despejar la cabeza al aire libre.',
    availableTimes: ['Mañana', 'Tarde'],
    travelEnergyCost: 4,
    travelMoneyCost: 0,
    storyOnly: false,
    desc: 'Aire libre, caminatas, trote suave y paseos/repartos.'
  },
  canchita: {
    id: 'canchita',
    name: 'Canchita del Barrio',
    scene: 'soccer_court',
    unlockDay: 9,
    unlockReason: 'Se habilita cuando Fede vuelve a conectar con el barrio.',
    availableTimes: ['Tarde', 'Noche'],
    travelEnergyCost: 4,
    travelMoneyCost: 0,
    storyOnly: false,
    desc: 'Un lugar tranquilo para jugar un rato y cruzarte con amigos.'
  },
  supermercado: {
    id: 'supermercado',
    name: 'Supermercado del Barrio',
    scene: 'store',
    unlockDay: 1,
    unlockReason: 'Disponible desde el comienzo.',
    availableTimes: ['Mañana', 'Tarde'],
    travelEnergyCost: 3,
    travelMoneyCost: 0,
    hasPhysicalShop: true,
    storyOnly: false,
    desc: 'Ingredientes frescos y snacks para tener en casa.'
  },
  tienda_suplementos: {
    id: 'tienda_suplementos',
    name: 'Bazar y Suplementos',
    scene: 'supplements',
    unlockDay: 7,
    unlockReason: 'Se habilita al comenzar el plan de entrenamiento.',
    availableTimes: ['Mañana', 'Tarde'],
    travelEnergyCost: 4,
    travelMoneyCost: 0,
    hasPhysicalShop: true,
    storyOnly: false,
    desc: 'Suplementos deportivos y artículos para mejorar tu habitación.'
  },
  tienda_ropa: {
    id: 'tienda_ropa',
    name: 'Tienda de Indumentaria',
    scene: 'clothing',
    unlockDay: 10,
    unlockReason: 'Se habilita tras depurar el ropero de la vergüenza.',
    availableTimes: ['Mañana', 'Tarde'],
    travelEnergyCost: 5,
    travelMoneyCost: 0,
    hasPhysicalShop: true,
    storyOnly: false,
    desc: 'Prendas de buen corte, calzado limpio y accesorios.'
  },
  cafeteria: {
    id: 'cafeteria',
    name: 'Cafetería del Barrio',
    scene: 'cafe',
    unlockDay: 13,
    unlockReason: 'Se abre cuando volvés a frecuentar lugares sociales.',
    availableTimes: ['Tarde', 'Noche'],
    travelEnergyCost: 4,
    travelMoneyCost: 0,
    storyOnly: false,
    desc: 'Café caliente, charlas y trabajo de turno en barra.'
  },
  centro_comercial: {
    id: 'centro_comercial',
    name: 'Centro Comercial',
    scene: 'mall',
    unlockDay: 16,
    unlockReason: 'Disponible en la segunda mitad de la campaña.',
    availableTimes: ['Tarde', 'Noche'],
    travelEnergyCost: 6,
    travelMoneyCost: 5,
    hasPhysicalShop: true,
    storyOnly: false,
    desc: 'Paseo amplio, compras y encargos comerciales bien pagos.'
  },
  colegio_reencuentro: {
    id: 'colegio_reencuentro',
    name: 'Sede Reencuentro Promo 2016',
    scene: 'reunion',
    unlockDay: 30,
    unlockReason: 'Objetivo final. Solo accesible la noche del Día 30.',
    availableTimes: ['Noche'],
    travelEnergyCost: 0,
    travelMoneyCost: 0,
    storyOnly: true,
    desc: 'El lugar del reencuentro de la Promo 2016.'
  }
};

/* Redes sociales: contenido y voces del teléfono, sin dependencias externas. */
const INSTAGRAM_PROFILES = {
  cami: { name: 'Cami', handle: '@cami.2016', bio: 'Café, caminatas y guardar recuerdos ✨', icon: '🌼', frequency: 0.82 },
  gonza: { name: 'Gonza', handle: '@gonza16', bio: 'Amigos, asados y volver a juntarnos 🤝', icon: '🔥', frequency: 0.7 },
  lucas: { name: 'Lucas', handle: '@lucas.entrena', bio: 'Entrenar sin apuro. Constancia > motivación 💪', icon: '🏋️', frequency: 0.58 },
  marcos: { name: 'Marcos', handle: '@marcos.enfoco', bio: 'Música, laburo y algunos planes pendientes 🎧', icon: '🎧', frequency: 0.48 },
  barbero: { name: 'Don Tito', handle: '@don.tito.barber', bio: 'La barbería del barrio. Historias entre corte y corte 💈', icon: '💈', frequency: 0.34 },
  coach: { name: 'Nico', handle: '@nico.entrena', bio: 'Técnica, paciencia y entrenamiento para todos 🏃', icon: '📋', frequency: 0.42 },
  promo: { name: 'Promo 2016', handle: '@promo2016', bio: 'Un grupo, mil recuerdos y un asado pendiente 🍻', icon: '🎓', frequency: 0.86 },
  santi: { name: 'Santi', handle: '@santi.vip', bio: 'La buena vida, café y no esconderse 😎', icon: '😏', frequency: 0 },
  javi: { name: 'Javi', handle: '@javi.facha', bio: 'Joda, facha y poco filtro', icon: '😎', frequency: 0 },
  rami: { name: 'Rami', handle: '@rami.banca', bio: 'Risas con los de siempre', icon: '🙃', frequency: 0 },
  tomi: { name: 'Tomi', handle: '@tomi.delbarrio', bio: 'Barrio, calle y cero chamuyo', icon: '🧢', frequency: 0 },
  valen: { name: 'Valen', handle: '@valen.mira', bio: 'Mirando todo desde la esquina ☕', icon: '💅', frequency: 0 },
  fran: { name: 'Fran', handle: '@fran.gymbro', bio: 'Proteína, técnica y ego controlado 💪', icon: '💪', frequency: 0 },
  mama: { name: 'Mamá', handle: 'familia', bio: 'Siempre pendiente de vos', icon: '👩', frequency: 0 },
  papa: { name: 'Papá', handle: 'familia', bio: 'Disciplina y hechos', icon: '👨', frequency: 0 }
};

const INSTAGRAM_POST_LIBRARY = {
  cami: [
    'Hay tardes que piden café largo y cero apuro ☕',
    'Encontré una foto vieja de la Promo y me reí sola.',
    'Un rato de aire fresco acomoda más de lo que parece 🌿',
    'No hace falta tener todo resuelto para disfrutar el día.',
    'Plan espontáneo con gente que quiero; de esos que salen bien.',
    'La playlist de hoy quedó demasiado tranquila para mi humor 🎶',
    'Me gusta cuando una charla se alarga sin mirar la hora.',
    'Domingo de ordenar fotos y guardar las que importan 📷',
    'Volví a pasar por una calle que no veía desde el colegio.',
    'Un cafecito, una libreta y una tarde sin notificaciones.',
    'Pequeños planes también terminan siendo buenos recuerdos.',
    'Me recomendaron una serie y ahora necesito comentarla con alguien.',
    'Día de caminar un poco más y pensar un poco menos.',
    'A veces extrañar una época también es agradecerla.',
    'Hoy salió bien una cosa chiquita y ya me alcanza 😊',
    'La luz de la tarde siempre hace que el barrio parezca distinto.',
    '¿Quién más guarda entradas viejas como si fueran tesoros?',
    'Me dieron ganas de cocinar algo rico para compartir.',
    'Un mensaje inesperado puede mejorar una semana entera.',
    'Guardando energía para ese reencuentro que venimos prometiendo.',
    'Esta semana ya se siente olor a reencuentro en el barrio ✨',
    'Volví a escuchar una canción del viaje de egresados y sonreí sola.',
    'Qué lindo cuando uno se anima a cambiar algo por sí mismo.',
    'Me compré algo tranqui para el reencuentro, sin complicarme mucho.',
    'El grupo está más vivo que nunca y eso me pone re contenta 💛',
    'Ojalá nos podamos quedar charlando hasta tarde como antes.',
    'Falta nada para el Día 30 y todavía no caigo.',
    'Esta noche va a ser de esas que se guardan para siempre ✨'
  ],
  gonza: [
    'La juntada del otro día terminó con las mismas historias de siempre 😂',
    'Hay que poner fecha para ese asado, no puede quedar en charla.',
    'Encontré la foto del equipo de quinto. Qué épocas, hermano.',
    'Un mate y un partido viejo: planazo de tarde ⚽',
    'Hoy me crucé a uno de la Promo y nos quedamos hablando media hora.',
    'La próxima juntada la organizo yo, después no se quejen.',
    'Si alguien tiene la lista de temas de la fiesta de egresados, pásela.',
    'Día largo de laburo, pero ya estoy pensando en el finde.',
    'Los amigos de siempre no necesitan ponerse al día para arrancar.',
    'Asado sin discusión de fútbol no cuenta como asado 🥩',
    'Me apareció un recuerdo del colegio y me pegó la nostalgia.',
    'Hay que dejar de decir “algún día” y armar el plan de una vez.',
    'Partidito con los pibes: perdí, pero la revancha está pedida.',
    'Qué lindo cuando el grupo vuelve a estar activo por una buena razón.',
    'La playlist de la Promo sigue intacta en mi teléfono 🎵',
    'Hoy toca descansar; mañana vuelvo a resolver pendientes.',
    'Una buena charla entre amigos te cambia el ánimo al toque.',
    '¿Quién trae el postre para el asado? Yo ya hice mi parte 😎',
    'Pasé por la cancha y me acordé de nuestros partidos eternos.',
    'Treinta días pasan volando: confirmen quién viene.',
    'Ya compré el carbón, si llueve improviso igual 🔥',
    'Qué ansiedad linda por volver a ver a toda la banda junta.',
    'Hoy me probé la camisa del reencuentro y todavía entra 😂',
    'Prometo no sacar las fotos más comprometedoras hasta después de comer.',
    'Ya casi estamos todos confirmados, esto va a ser épico 🤝',
    'Llegó la semana final: preparen las anécdotas porque no perdono una.'
  ],
  lucas: [
    'Sesión corta, técnica prolija. También cuenta ✅',
    'No todo entrenamiento tiene que ser récord personal.',
    'Hoy volví a una rutina que tenía abandonada hace meses.',
    'El progreso no siempre se nota en una foto; a veces se siente.',
    'Dormir bien también forma parte del entrenamiento.',
    'Un día flojo no borra las semanas de constancia.',
    'Movilidad primero, ego después. Las rodillas lo agradecen.',
    'Me tocó ayudar a un principiante y me recordó mis comienzos.',
    'Caminata suave para soltar las piernas después de ayer.',
    'La mejor rutina es la que podés sostener sin odiarla.',
    'Día de espalda y paciencia; las repeticiones salieron limpias.',
    'Tomar agua parece básico hasta que te olvidás de hacerlo 💧',
    'Hoy no había ganas, así que hice lo mínimo y fui igual.',
    'Cada cuerpo tiene su ritmo. Compararse no ayuda.',
    'Descanso activo: paseo tranquilo y música en los auriculares.',
    'La barra pesa igual, pero la cabeza llega más liviana.',
    'Anoté los pesos de hoy para no confiarme de la memoria.',
    'Las primeras semanas cuestan; después aparece la costumbre.',
    'Alguien nuevo se sumó al turno y le dimos una mano.',
    'Mañana toca entrenar temprano. Dejo todo listo esta noche.'
  ],
  marcos: [
    'Rescaté un disco que escuchaba en la secundaria y sigue sonando bien.',
    'Día de trabajo intenso; por suerte la música acompaña 🎧',
    '¿Alguien tiene recomendaciones de bandas para escuchar caminando?',
    'Me olvidé de almorzar por cerrar un pendiente. No lo repitan.',
    'La ciudad se ve mejor cuando salís sin mirar el reloj.',
    'Hoy terminé algo que venía pateando desde hace semanas.',
    'Una canción vieja y de golpe volvés a tener diecisiete.',
    'Café fuerte, auriculares y a resolver una cosa por vez.',
    'Encontré un cuaderno con dibujos del colegio. Qué vergüenza y qué lindo.',
    'Plan tranquilo esta noche; necesito recargar las pilas.',
    'La lista compartida del grupo necesita una actualización urgente.',
    'Me recomendaron un lugar nuevo para merendar. Lo voy a probar.',
    'Un buen equipo hace que hasta el lunes pese menos.',
    'Hoy fui a pie en vez de tomar el colectivo y estuvo bueno.',
    'Los mejores recuerdos suelen empezar con “¿te acordás cuando...?”',
    'Tarde de lluvia, ventana abierta y música bajita.',
    'Estoy armando una selección para el asado. Acepto pedidos.',
    'Terminé el día con la cabeza más ordenada que cuando empezó.',
    'A veces hay que responder ese mensaje que venís dejando para después.',
    'La Promo vuelve a juntarse; quiero escuchar todas las novedades.'
  ],
  barbero: [
    'Mañana movida en la barbería: tres cortes y muchas anécdotas 💈',
    'Un buen corte no cambia quién sos, pero te ayuda a salir con otra cara.',
    'Hoy vino un cliente con una foto de cuando tenía veinte años.',
    'La charla del sillón también es parte del servicio, muchachos.',
    'Recordatorio amistoso: el pelo crece, el apuro no ayuda.',
    'Día de afilar tijeras y poner al día el local.',
    'Me preguntaron por un estilo clásico; nunca pasa de moda.',
    'Cada vecino que vuelve trae una historia nueva.',
    'La barbería abre temprano; el café también está listo ☕',
    'Hay que animarse a pedir el corte que uno quiere.',
    'Hoy arreglé una máquina vieja que ya daba por perdida.',
    'El espejo es sincero, pero uno puede mirarse con paciencia.',
    'Un cliente nuevo salió sonriendo; misión cumplida.',
    'Sábado de agenda llena. Gracias por recomendar el local.',
    'La conversación de hoy fue sobre fútbol, como corresponde.',
    'Un poco de cuidado personal nunca está de más.',
    'Me encontré una foto de la primera barbería donde trabajé.',
    'A veces un cambio chico alcanza para levantar el ánimo.',
    'Pasen a saludar aunque no necesiten un corte, che.',
    'Se viene el reencuentro de la Promo; seguro aparece alguno por acá.'
  ],
  coach: [
    'Hoy trabajamos técnica básica: primero control, después velocidad.',
    'Una caminata de veinte minutos también es entrenamiento.',
    'No hace falta entrenar perfecto; hace falta volver mañana.',
    'Preparé una rutina simple para quienes recién empiezan.',
    'La recuperación es parte del plan, no un premio por terminar.',
    'Hoy el grupo tuvo energía para rato. Buen trabajo, equipo.',
    'Si una molestia duele de verdad, se para y se consulta.',
    'El progreso más sólido suele ser el que no apura resultados.',
    'Práctica de movilidad antes de cargar peso, como siempre.',
    'Me gusta ver a la gente ayudarse en el gimnasio.',
    'Día de parque: trote suave, respiración y cero competencia.',
    'Cada persona llega con una historia distinta; el plan también.',
    'Tomarse un descanso a tiempo evita perder semanas después.',
    'Hoy alguien logró su primera serie completa. Gran momento.',
    'La constancia se construye con decisiones pequeñas.',
    'Ajustamos la técnica y el ejercicio se sintió mucho mejor.',
    'No existe una rutina mágica que reemplace dormir y comer bien.',
    'Entrenar acompañado puede hacer más fácil empezar.',
    'El objetivo de esta semana: moverse un poco más que la anterior.',
    'Festejen las mejoras que no salen en la balanza también.'
  ],
  promo: [
    '¿Quién conserva las fotos del último año? Hay que armar un álbum.',
    'El asado de la Promo ya no puede seguir siendo una idea 😅',
    'Propongo que cada uno lleve una historia que no haya contado.',
    'Confirmado: nos juntamos. Falta elegir quién hace el postre.',
    'Apareció el video de la fiesta y alguien tiene que explicar ese baile.',
    'Armen una lista de canciones para viajar hasta el lugar.',
    'Hay que avisarle a los que están más desaparecidos.',
    'Uno propone fecha y de repente estamos todos opinando a la vez.',
    '¿Seguimos usando el mismo apodo para el profe de historia?',
    'El grupo está más organizado que en quinto, increíblemente.',
    'Quedan pocos días. Vayan guardando la noche para nosotros.',
    'No importa si venís cinco minutos: lo importante es verte.',
    'Estamos juntando fotos viejas para proyectarlas en el asado.',
    'Alguien se ofrece a llevar hielo. Es una responsabilidad seria.',
    'Yo llevo algo para picar; no acepto reclamos por la cantidad.',
    'Hoy alguien compartió una anécdota y el chat explotó 😂',
    'Quedan dos semanas y todavía no decidimos la música.',
    'La cuenta regresiva ya empezó. ¿Quién se suma?',
    'Mañana cerramos la lista para calcular la comida.',
    '¡Llegó el día! Nos vemos esta noche, Promo 2016 🎓',
    'Última semana: el que se baja a esta altura paga el hielo doble 🧊',
    'Ya confirmamos el lugar y la parrilla. Solo faltan ustedes 🔥',
    '¿Quién trae cámara descartable o celular cargado para las fotos?',
    'Diez años después seguimos debatiendo quién ganó el torneo de quinto 😂',
    'Se nota que todos le metimos ganas a este reencuentro 🎓',
    'Ya quedó armada la playlist oficial para la noche 🎶',
    'Último aviso para los colgados: mañana nos vemos sin excusas.',
    'Gracias por seguir estando, Promo 2016. Nos vemos en la cena ✨'
  ]
};

/* Metadatos visuales de cada post de NPC: alterna tarjetas de frases y fotos SVG con personajes en escena. */
const INSTAGRAM_NPC_POST_META = {
  cami: [
    { kind: 'photo', scene: 'cafe_table', pose: 'pose-medium', loc: 'Cafetería del Barrio', filter: 'valencia' },
    { kind: 'photo', scene: 'old_memories', pose: 'pose-medium pos-left', loc: 'Casa', filter: 'valencia' },
    { kind: 'photo', scene: 'park_walk', pose: 'pose-selfie pos-right', loc: 'Parque Central', filter: 'clarendon' },
    { kind: 'caption', quote: 'No hace falta tener todo resuelto para disfrutar el día.', sub: 'Recordatorio de hoy ✨', theme: 'warm' },
    { kind: 'photo', scene: 'cafe_table', pose: 'pose-selfie pos-right', loc: 'Cafetería del Barrio', filter: 'clarendon' },
    { kind: 'photo', scene: 'music_chill', pose: 'pose-medium', loc: 'Casa', filter: 'valencia' },
    { kind: 'caption', quote: 'Me gusta cuando una charla se alarga sin mirar la hora.', sub: 'De esas tardes que valen oro.', theme: 'rose' },
    { kind: 'photo', scene: 'old_memories', pose: 'pose-medium pos-right', loc: 'Casa', filter: 'bw' },
    { kind: 'photo', scene: 'street_stroll', pose: 'pose-selfie pos-left', loc: 'El Barrio', filter: 'valencia' },
    { kind: 'photo', scene: 'cafe_notebook', pose: 'pose-medium', loc: 'Cafetería del Barrio', filter: 'clarendon' },
    { kind: 'caption', quote: 'Pequeños planes también terminan siendo buenos recuerdos.', sub: 'Guardado 😊', theme: 'warm' },
    { kind: 'photo', scene: 'sofa_chill', pose: 'pose-medium pos-left', loc: 'Casa', filter: 'normal' },
    { kind: 'photo', scene: 'park_walk', pose: 'pose-wide pos-left', loc: 'Parque Central', filter: 'clarendon' },
    { kind: 'caption', quote: 'A veces extrañar una época también es agradecerla.', sub: 'Nostalgia linda 💛', theme: 'rose' },
    { kind: 'photo', scene: 'street_stroll', pose: 'pose-selfie', loc: 'El Barrio', filter: 'clarendon' },
    { kind: 'photo', scene: 'sunset_balcony', pose: 'pose-selfie pos-right', loc: 'El Barrio', filter: 'valencia' },
    { kind: 'caption', quote: '¿Quién más guarda entradas viejas como si fueran tesoros?', sub: 'Encontré una caja entera jajaja 🎟️', theme: 'sky' },
    { kind: 'photo', scene: 'kitchen_bake', pose: 'pose-medium', loc: 'Casa', filter: 'valencia' },
    { kind: 'caption', quote: 'Un mensaje inesperado puede mejorar una semana entera.', sub: 'De verdad.', theme: 'rose' },
    { kind: 'photo', scene: 'cafe_table', pose: 'pose-selfie', loc: 'Cafetería del Barrio', filter: 'clarendon' },
    { kind: 'photo', scene: 'sunset_balcony', pose: 'pose-medium', loc: 'El Barrio', filter: 'valencia' },
    { kind: 'photo', scene: 'music_chill', pose: 'pose-selfie pos-left', loc: 'Casa', filter: 'valencia' },
    { kind: 'caption', quote: 'Qué lindo cuando uno se anima a cambiar algo por sí mismo.', sub: 'Se re nota ✨', theme: 'warm' },
    { kind: 'photo', scene: 'street_stroll', pose: 'pose-medium pos-right', loc: 'Centro', filter: 'clarendon' },
    { kind: 'caption', quote: 'El grupo está más vivo que nunca y eso me pone re contenta 💛', sub: 'Nos vemos pronto.', theme: 'rose' },
    { kind: 'caption', quote: 'Ojalá nos podamos quedar charlando hasta tarde como antes.', sub: 'Como en 2016.', theme: 'sky' },
    { kind: 'photo', scene: 'old_memories', pose: 'pose-selfie', loc: 'Casa', filter: 'valencia' },
    { kind: 'photo', scene: 'reunion_toast', pose: 'pose-selfie pos-right', loc: 'Sede Reencuentro', filter: 'clarendon' }
  ],
  gonza: [
    { kind: 'photo', scene: 'cafe_table', pose: 'pose-medium pos-left', loc: 'Cafetería del Barrio', filter: 'clarendon' },
    { kind: 'caption', quote: 'Hay que poner fecha para ese asado, no puede quedar en charla.', sub: 'Después no digan que no avisé 😂', theme: 'amber' },
    { kind: 'photo', scene: 'old_memories', pose: 'pose-medium', loc: 'Canchita del Barrio', filter: 'bw' },
    { kind: 'photo', scene: 'mate_soccer', pose: 'pose-medium pos-left', loc: 'Canchita del Barrio', filter: 'valencia' },
    { kind: 'photo', scene: 'street_stroll', pose: 'pose-selfie pos-right', loc: 'El Barrio', filter: 'normal' },
    { kind: 'caption', quote: 'La próxima juntada la organizo yo, después no se quejen.', sub: 'El que avisa no traiciona 😎', theme: 'amber' },
    { kind: 'photo', scene: 'music_chill', pose: 'pose-medium pos-right', loc: 'Casa', filter: 'clarendon' },
    { kind: 'photo', scene: 'cafe_table', pose: 'pose-selfie pos-left', loc: 'Cafetería del Barrio', filter: 'normal' },
    { kind: 'caption', quote: 'Los amigos de siempre no necesitan ponerse al día para arrancar.', sub: 'Corta 🤝', theme: 'sky' },
    { kind: 'photo', scene: 'asado_grill', pose: 'pose-medium', loc: 'Quincho', filter: 'clarendon' },
    { kind: 'photo', scene: 'old_memories', pose: 'pose-medium pos-left', loc: 'El Barrio', filter: 'valencia' },
    { kind: 'caption', quote: 'Hay que dejar de decir “algún día” y armar el plan de una vez.', sub: 'Este mes sale sí o sí.', theme: 'amber' },
    { kind: 'photo', scene: 'soccer_field', pose: 'pose-wide', loc: 'Canchita del Barrio', filter: 'clarendon' },
    { kind: 'caption', quote: 'Qué lindo cuando el grupo vuelve a estar activo por una buena razón.', sub: 'Promo 2016 intacta 🔥', theme: 'sky' },
    { kind: 'photo', scene: 'music_chill', pose: 'pose-selfie', loc: 'Casa', filter: 'valencia' },
    { kind: 'photo', scene: 'sofa_chill', pose: 'pose-medium', loc: 'Casa', filter: 'normal' },
    { kind: 'caption', quote: 'Una buena charla entre amigos te cambia el ánimo al toque.', sub: 'Posta.', theme: 'amber' },
    { kind: 'photo', scene: 'asado_grill', pose: 'pose-selfie pos-right', loc: 'Quincho', filter: 'clarendon' },
    { kind: 'photo', scene: 'soccer_field', pose: 'pose-medium pos-left', loc: 'Canchita del Barrio', filter: 'valencia' },
    { kind: 'photo', scene: 'reunion_toast', pose: 'pose-selfie', loc: 'El Barrio', filter: 'clarendon' },
    { kind: 'photo', scene: 'asado_grill', pose: 'pose-medium', loc: 'Quincho', filter: 'valencia' },
    { kind: 'caption', quote: 'Qué ansiedad linda por volver a ver a toda la banda junta.', sub: 'Ya no queda nada 🔥', theme: 'amber' },
    { kind: 'photo', scene: 'street_stroll', pose: 'pose-selfie', loc: 'Casa', filter: 'clarendon' },
    { kind: 'caption', quote: 'Prometo no sacar las fotos más comprometedoras hasta después de comer.', sub: 'Solo después del postre 😂', theme: 'sky' },
    { kind: 'photo', scene: 'reunion_toast', pose: 'pose-medium pos-left', loc: 'El Barrio', filter: 'clarendon' },
    { kind: 'caption', quote: 'Llegó la semana final: preparen las anécdotas porque no perdono una.', sub: '¡Vamos la Promo! 🤝', theme: 'amber' }
  ],
  lucas: [
    { kind: 'photo', scene: 'gym_weights', pose: 'pose-medium', loc: 'Gimnasio Hierro & Pulmón', filter: 'clarendon' },
    { kind: 'caption', quote: 'No todo entrenamiento tiene que ser récord personal.', sub: 'Constancia > motivación.', theme: 'mint' },
    { kind: 'photo', scene: 'gym_stretch', pose: 'pose-medium pos-left', loc: 'Gimnasio Hierro & Pulmón', filter: 'normal' },
    { kind: 'caption', quote: 'El progreso no siempre se nota en una foto; a veces se siente.', sub: 'Paso a paso.', theme: 'sky' },
    { kind: 'caption', quote: 'Dormir bien también forma parte del entrenamiento.', sub: 'Descansen, gente 😴', theme: 'mint' },
    { kind: 'caption', quote: 'Un día flojo no borra las semanas de constancia.', sub: 'Se vuelve mañana y listo.', theme: 'mint' },
    { kind: 'photo', scene: 'gym_stretch', pose: 'pose-wide', loc: 'Gimnasio Hierro & Pulmón', filter: 'clarendon' },
    { kind: 'photo', scene: 'gym_weights', pose: 'pose-medium pos-left', loc: 'Gimnasio Hierro & Pulmón', filter: 'normal' },
    { kind: 'photo', scene: 'park_walk', pose: 'pose-wide pos-right', loc: 'Parque Central', filter: 'valencia' },
    { kind: 'caption', quote: 'La mejor rutina es la que podés sostener sin odiarla.', sub: 'Clave para arrancar.', theme: 'sky' },
    { kind: 'photo', scene: 'gym_weights', pose: 'pose-selfie', loc: 'Gimnasio Hierro & Pulmón', filter: 'clarendon' },
    { kind: 'photo', scene: 'hydration_post', pose: 'pose-selfie pos-left', loc: 'Parque Central', filter: 'normal' },
    { kind: 'photo', scene: 'gym_weights', pose: 'pose-medium pos-right', loc: 'Gimnasio Hierro & Pulmón', filter: 'bw' },
    { kind: 'caption', quote: 'Cada cuerpo tiene su ritmo. Compararse no ayuda.', sub: 'A tu tiempo 💪', theme: 'mint' },
    { kind: 'photo', scene: 'park_walk', pose: 'pose-selfie', loc: 'Parque Central', filter: 'valencia' },
    { kind: 'photo', scene: 'gym_weights', pose: 'pose-medium', loc: 'Gimnasio Hierro & Pulmón', filter: 'clarendon' },
    { kind: 'photo', scene: 'cafe_notebook', pose: 'pose-medium pos-left', loc: 'Cafetería del Barrio', filter: 'normal' },
    { kind: 'caption', quote: 'Las primeras semanas cuestan; después aparece la costumbre.', sub: 'Aguanten esas primeras dos semanas.', theme: 'mint' },
    { kind: 'photo', scene: 'gym_stretch', pose: 'pose-selfie', loc: 'Gimnasio Hierro & Pulmón', filter: 'clarendon' },
    { kind: 'photo', scene: 'sofa_chill', pose: 'pose-medium pos-right', loc: 'Casa', filter: 'normal' }
  ],
  marcos: [
    { kind: 'photo', scene: 'music_chill', pose: 'pose-medium', loc: 'Casa', filter: 'valencia' },
    { kind: 'photo', scene: 'cafe_table', pose: 'pose-selfie pos-left', loc: 'Centro', filter: 'bw' },
    { kind: 'photo', scene: 'park_walk', pose: 'pose-selfie', loc: 'Parque Central', filter: 'valencia' },
    { kind: 'caption', quote: 'Me olvidé de almorzar por cerrar un pendiente. No lo repitan.', sub: 'Error de principiante 😅', theme: 'violet' },
    { kind: 'caption', quote: 'La ciudad se ve mejor cuando salís sin mirar el reloj.', sub: 'Recomendado.', theme: 'sky' },
    { kind: 'photo', scene: 'cafe_notebook', pose: 'pose-medium pos-right', loc: 'Casa', filter: 'normal' },
    { kind: 'caption', quote: 'Una canción vieja y de golpe volvés a tener diecisiete.', sub: 'Viaje directo al 2016 🎧', theme: 'violet' },
    { kind: 'photo', scene: 'cafe_notebook', pose: 'pose-medium pos-left', loc: 'Cafetería del Barrio', filter: 'clarendon' },
    { kind: 'photo', scene: 'old_memories', pose: 'pose-medium', loc: 'Casa', filter: 'valencia' },
    { kind: 'photo', scene: 'sofa_chill', pose: 'pose-medium pos-left', loc: 'Casa', filter: 'bw' },
    { kind: 'photo', scene: 'music_chill', pose: 'pose-selfie pos-right', loc: 'Casa', filter: 'clarendon' },
    { kind: 'photo', scene: 'cafe_table', pose: 'pose-medium', loc: 'Cafetería del Barrio', filter: 'valencia' },
    { kind: 'caption', quote: 'Un buen equipo hace que hasta el lunes pese menos.', sub: 'Buen arranque de semana.', theme: 'sky' },
    { kind: 'photo', scene: 'street_stroll', pose: 'pose-wide', loc: 'El Barrio', filter: 'valencia' },
    { kind: 'caption', quote: 'Los mejores recuerdos suelen empezar con “¿te acordás cuando...?”', sub: 'Nunca falla.', theme: 'violet' },
    { kind: 'photo', scene: 'rainy_window', pose: 'pose-medium pos-left', loc: 'Casa', filter: 'bw' },
    { kind: 'photo', scene: 'music_chill', pose: 'pose-medium', loc: 'Casa', filter: 'clarendon' },
    { kind: 'caption', quote: 'Terminé el día con la cabeza más ordenada que cuando empezó.', sub: 'Pequeña victoria.', theme: 'sky' },
    { kind: 'caption', quote: 'A veces hay que responder ese mensaje que venís dejando para después.', sub: 'Nota mental.', theme: 'violet' },
    { kind: 'photo', scene: 'reunion_toast', pose: 'pose-medium pos-right', loc: 'El Barrio', filter: 'valencia' }
  ],
  barbero: [
    { kind: 'photo', scene: 'barber_chair', pose: 'pose-medium', loc: 'Barbería de Don Tito', filter: 'valencia' },
    { kind: 'caption', quote: 'Un buen corte no cambia quién sos, pero te ayuda a salir con otra cara.', sub: 'Palabra de barbero 💈', theme: 'warm' },
    { kind: 'photo', scene: 'barber_mirror', pose: 'pose-medium pos-left', loc: 'Barbería de Don Tito', filter: 'normal' },
    { kind: 'caption', quote: 'La charla del sillón también es parte del servicio, muchachos.', sub: 'Acá se escucha de todo.', theme: 'amber' },
    { kind: 'caption', quote: 'Recordatorio amistoso: el pelo crece, el apuro no ayuda.', sub: 'Sin ansiedad 😉', theme: 'warm' },
    { kind: 'photo', scene: 'barber_chair', pose: 'pose-medium pos-right', loc: 'Barbería de Don Tito', filter: 'clarendon' },
    { kind: 'photo', scene: 'barber_mirror', pose: 'pose-selfie', loc: 'Barbería de Don Tito', filter: 'valencia' },
    { kind: 'photo', scene: 'street_stroll', pose: 'pose-wide pos-left', loc: 'El Barrio', filter: 'normal' },
    { kind: 'photo', scene: 'cafe_table', pose: 'pose-medium', loc: 'Barbería de Don Tito', filter: 'valencia' },
    { kind: 'caption', quote: 'Hay que animarse a pedir el corte que uno quiere.', sub: 'Después vemos cómo queda ✂️', theme: 'amber' },
    { kind: 'photo', scene: 'barber_chair', pose: 'pose-selfie pos-left', loc: 'Barbería de Don Tito', filter: 'bw' },
    { kind: 'caption', quote: 'El espejo es sincero, pero uno puede mirarse con paciencia.', sub: 'Siempre.', theme: 'warm' },
    { kind: 'photo', scene: 'barber_mirror', pose: 'pose-medium', loc: 'Barbería de Don Tito', filter: 'clarendon' },
    { kind: 'photo', scene: 'barber_chair', pose: 'pose-wide', loc: 'Barbería de Don Tito', filter: 'valencia' },
    { kind: 'photo', scene: 'mate_soccer', pose: 'pose-medium pos-right', loc: 'Barbería de Don Tito', filter: 'normal' },
    { kind: 'caption', quote: 'Un poco de cuidado personal nunca está de más.', sub: 'Arranca por los detalles.', theme: 'warm' },
    { kind: 'photo', scene: 'old_memories', pose: 'pose-medium pos-left', loc: 'Barbería de Don Tito', filter: 'bw' },
    { kind: 'caption', quote: 'A veces un cambio chico alcanza para levantar el ánimo.', sub: 'Comprobado.', theme: 'amber' },
    { kind: 'photo', scene: 'barber_chair', pose: 'pose-selfie', loc: 'Barbería de Don Tito', filter: 'valencia' },
    { kind: 'photo', scene: 'reunion_toast', pose: 'pose-medium', loc: 'El Barrio', filter: 'clarendon' }
  ],
  coach: [
    { kind: 'photo', scene: 'gym_weights', pose: 'pose-medium', loc: 'Gimnasio Hierro & Pulmón', filter: 'clarendon' },
    { kind: 'photo', scene: 'park_walk', pose: 'pose-wide pos-left', loc: 'Parque Central', filter: 'normal' },
    { kind: 'caption', quote: 'No hace falta entrenar perfecto; hace falta volver mañana.', sub: 'Regla número uno 📋', theme: 'mint' },
    { kind: 'photo', scene: 'cafe_notebook', pose: 'pose-medium pos-right', loc: 'Gimnasio Hierro & Pulmón', filter: 'normal' },
    { kind: 'caption', quote: 'La recuperación es parte del plan, no un premio por terminar.', sub: 'Cuiden el descanso.', theme: 'sky' },
    { kind: 'photo', scene: 'gym_weights', pose: 'pose-medium pos-right', loc: 'Gimnasio Hierro & Pulmón', filter: 'clarendon' },
    { kind: 'caption', quote: 'Si una molestia duele de verdad, se para y se consulta.', sub: 'Entrenar inteligente.', theme: 'mint' },
    { kind: 'caption', quote: 'El progreso más sólido suele ser el que no apura resultados.', sub: 'Paso firme.', theme: 'sky' },
    { kind: 'photo', scene: 'gym_stretch', pose: 'pose-medium', loc: 'Gimnasio Hierro & Pulmón', filter: 'normal' },
    { kind: 'photo', scene: 'gym_stretch', pose: 'pose-wide', loc: 'Gimnasio Hierro & Pulmón', filter: 'valencia' },
    { kind: 'photo', scene: 'park_walk', pose: 'pose-selfie pos-right', loc: 'Parque Central', filter: 'clarendon' },
    { kind: 'caption', quote: 'Cada persona llega con una historia distinta; el plan también.', sub: 'Cero moldes únicos.', theme: 'mint' },
    { kind: 'caption', quote: 'Tomarse un descanso a tiempo evita perder semanas después.', sub: 'Escuchen al cuerpo.', theme: 'sky' },
    { kind: 'photo', scene: 'gym_weights', pose: 'pose-selfie', loc: 'Gimnasio Hierro & Pulmón', filter: 'clarendon' },
    { kind: 'caption', quote: 'La constancia se construye con decisiones pequeñas.', sub: 'Todos los días suman.', theme: 'mint' },
    { kind: 'photo', scene: 'gym_stretch', pose: 'pose-selfie pos-left', loc: 'Gimnasio Hierro & Pulmón', filter: 'normal' },
    { kind: 'caption', quote: 'No existe una rutina mágica que reemplace dormir y comer bien.', sub: 'Sin humo 💪', theme: 'amber' },
    { kind: 'photo', scene: 'gym_weights', pose: 'pose-medium', loc: 'Gimnasio Hierro & Pulmón', filter: 'clarendon' },
    { kind: 'photo', scene: 'hydration_post', pose: 'pose-medium', loc: 'Parque Central', filter: 'valencia' },
    { kind: 'caption', quote: 'Festejen las mejoras que no salen en la balanza también.', sub: 'Postura, energía y ánimo 🙌', theme: 'mint' }
  ],
  promo: [
    { kind: 'photo', scene: 'promo_album', loc: 'Álbum 2016', filter: 'valencia' },
    { kind: 'caption', quote: 'El asado de la Promo ya no puede seguir siendo una idea 😅', sub: 'Toca confirmar fecha.', theme: 'amber' },
    { kind: 'caption', quote: 'Propongo que cada uno lleve una historia que no haya contado.', sub: 'Va a estar picante 👀', theme: 'rose' },
    { kind: 'photo', scene: 'promo_countdown', loc: 'Grupo Promo 2016', filter: 'normal' },
    { kind: 'photo', scene: 'promo_album', loc: 'Fiesta de Egresados 2016', filter: 'bw' },
    { kind: 'photo', scene: 'promo_playlist', loc: 'Promo 2016', filter: 'clarendon' },
    { kind: 'caption', quote: 'Hay que avisarle a los que están más desaparecidos.', sub: 'Etiqueten al que vive en modo cueva 👀', theme: 'sky' },
    { kind: 'caption', quote: 'Uno propone fecha y de repente estamos todos opinando a la vez.', sub: 'Como en quinto año 😂', theme: 'amber' },
    { kind: 'caption', quote: '¿Seguimos usando el mismo apodo para el profe de historia?', sub: 'Obvio que sí 😂', theme: 'amber' },
    { kind: 'photo', scene: 'promo_countdown', loc: 'Promo 2016', filter: 'normal' },
    { kind: 'caption', quote: 'Quedan pocos días. Vayan guardando la noche para nosotros.', sub: 'Día 30 marcado en rojo 🎓', theme: 'rose' },
    { kind: 'caption', quote: 'No importa si venís cinco minutos: lo importante es verte.', sub: '10 años después, te esperamos.', theme: 'sky' },
    { kind: 'photo', scene: 'promo_album', loc: 'Álbum 2016', filter: 'valencia' },
    { kind: 'caption', quote: 'Alguien se ofrece a llevar hielo. Es una responsabilidad seria.', sub: 'Cargo vitalicio en el asado 🧊', theme: 'sky' },
    { kind: 'photo', scene: 'promo_countdown', loc: 'Promo 2016', filter: 'valencia' },
    { kind: 'photo', scene: 'promo_album', loc: 'Recuerdos 2016', filter: 'clarendon' },
    { kind: 'photo', scene: 'promo_playlist', loc: 'Promo 2016', filter: 'valencia' },
    { kind: 'caption', quote: 'La cuenta regresiva ya empezó. ¿Quién se suma?', sub: 'Faltan poquitos días 🔥', theme: 'amber' },
    { kind: 'photo', scene: 'promo_countdown', loc: 'Promo 2016', filter: 'clarendon' },
    { kind: 'photo', scene: 'promo_countdown', loc: 'Sede Reencuentro', filter: 'clarendon' },
    { kind: 'caption', quote: 'Última semana: el que se baja a esta altura paga el hielo doble 🧊', sub: 'Nadie se escapa.', theme: 'sky' },
    { kind: 'photo', scene: 'promo_countdown', loc: 'Sede Reencuentro', filter: 'valencia' },
    { kind: 'caption', quote: '¿Quién trae cámara descartable o celular cargado para las fotos?', sub: 'Que quede todo registrado 📸', theme: 'amber' },
    { kind: 'caption', quote: 'Diez años después seguimos debatiendo quién ganó el torneo de quinto 😂', sub: 'Lo definimos en el postre.', theme: 'rose' },
    { kind: 'caption', quote: 'Se nota que todos le metimos ganas a este reencuentro 🎓', sub: 'Nos merecemos esta noche.', theme: 'warm' },
    { kind: 'photo', scene: 'promo_playlist', loc: 'Promo 2016', filter: 'clarendon' },
    { kind: 'caption', quote: 'Último aviso para los colgados: mañana nos vemos sin excusas.', sub: 'Anotado el horario 🔥', theme: 'amber' },
    { kind: 'photo', scene: 'reunion_toast', loc: 'Sede Reencuentro', filter: 'valencia' }
  ]
};

const WHATSAPP_SOCIAL_TOPICS = [
  { id: 'reunion', label: 'el reencuentro', prompts: ['¿Te entusiasma volver a ver a todos?', '¿Qué es lo primero que te gustaría hacer cuando lleguemos?', '¿Hay alguien de la Promo con quien tengas ganas de hablar?'] },
  { id: 'week', label: 'la semana', prompts: ['¿Cómo viene tu semana de verdad?', '¿Qué fue lo mejor de estos días?', '¿Te quedó algo pendiente para mañana?'] },
  { id: 'memories', label: 'el colegio', prompts: ['¿Te acordás de alguna historia del colegio que siempre te haga reír?', '¿Qué profe te acordás más?', '¿Hay alguna foto vieja que todavía te dé vergüenza?'] },
  { id: 'music', label: 'música', prompts: ['¿Qué estuviste escuchando últimamente?', '¿Qué tema no puede faltar en una juntada?', '¿Seguís escuchando las canciones de esos años?'] },
  { id: 'plans', label: 'planes tranquilos', prompts: ['¿Qué plan simple te vendría bien esta semana?', '¿Preferís salir un rato o quedarte descansando?', '¿Hace mucho que no hacés algo solo porque te gusta?'] },
  { id: 'work', label: 'el trabajo y las rutinas', prompts: ['¿Cómo te está tratando el trabajo?', '¿Pudiste encontrar un rato para vos?', '¿Qué te ayuda a ordenar los días?'] },
  { id: 'fitness', label: 'moverse un poco', prompts: ['¿Estás pudiendo moverte como querías?', '¿Qué actividad te resulta más llevadera?', '¿Te cuesta más arrancar o mantener el ritmo?'] },
  { id: 'food', label: 'comida y café', prompts: ['¿Cuál es tu comida de confianza cuando el día se complica?', '¿Café, mate o ninguna de las dos?', '¿Conocés algún lugar rico por el barrio?'] },
  { id: 'photos', label: 'fotos y recuerdos', prompts: ['¿Te gusta guardar fotos o sos de borrar todo?', 'Me apareció un recuerdo viejo y me dio nostalgia.', '¿Qué momento de este año te gustaría recordar?'] },
  { id: 'mood', label: 'el ánimo', prompts: ['¿Cómo venís de ánimo, sin responder por compromiso?', '¿Te estás dando tiempo para acomodar tus cosas?', '¿Qué te ayudaría a cerrar bien el día?'] },
  { id: 'neighborhood', label: 'el barrio', prompts: ['¿Hace mucho que no pasás por la plaza?', 'Hoy me crucé a alguien conocido por el barrio.', '¿Qué lugar de acá te trae recuerdos?'] },
  { id: 'random', label: 'cualquier cosa', prompts: ['Pregunta importante: ¿pizza con o sin ananá?', '¿Qué talento inútil te gustaría tener?', 'Si hoy te regalaran una tarde libre, ¿qué harías?'] }
];

const WHATSAPP_NPC_VOICES = {
  cami: {
    name: 'Cami', tone: 'cálida y curiosa', talkativeness: 0.68, availability: ['Mañana', 'Tarde', 'Noche'],
    opening: ['Che Fede, me acordé de vos por algo que vi hoy.', 'Hola, ¿cómo va? Tenía ganas de saber cómo andabas.', 'Me apareció una foto vieja de la Promo y pensé en escribirte.'],
    sincere: ['Gracias por contármelo así. No hace falta que tengas todo resuelto.', 'Te entiendo. A veces cuesta encontrar cómo explicar lo que pasa.', 'Me alegra que me lo digas con confianza. ¿Y ahora cómo te sentís?'],
    humor: ['Jajaja, sabía que ibas a salir con algo así 😂', 'Bueno, al menos no perdimos el sentido del humor.', 'Me hiciste reír, necesitaba eso hoy.'],
    curt: ['Dale, tranqui. No te saco más tiempo.', 'Está bien, hablamos cuando tengas ganas.', 'Todo bien, Fede. No hace falta forzar la charla.'],
    mysterious: ['Mmm, me dejaste con la duda 👀', 'Siempre guardándote una parte de la historia, vos.', 'Bueno, cuando quieras contarme, te leo.'],
    silent: ['Veo que estás ocupado; te dejo seguir con lo tuyo.', 'No pasa nada, hablamos otro día 😊', 'Te mando un abrazo igual.'],
    followup: ['Después me contás cómo terminó eso, ¿sí?', 'Me quedé pensando en lo que dijiste.', 'Cuando tengas un rato seguimos esta charla.'],
    close: ['Me gustó ponernos al día. Que descanses, Fede 💛', 'Te dejo, pero me alegró que me escribieras.', 'Hablamos pronto. Cuidate mucho.']
  },
  gonza: {
    name: 'Gonza', tone: 'canchero y leal', talkativeness: 0.78, availability: ['Mañana', 'Tarde', 'Noche'],
    opening: ['¡Fede! Mirá quién salió de la cueva, ¿todo bien?', 'Hermano, justo estaba pensando en escribirte.', 'Qué hacés, loco. ¿Cómo viene la semana?'],
    sincere: ['Te banco, hermano. Gracias por hablarme de frente.', 'Es un montón, pero se nota que le estás poniendo ganas.', 'Si necesitás descargar, acá estoy. Sin vueltas.'],
    humor: ['JAJA, esa respuesta te la tenía guardada.', 'Sos un caso, Fede 😂', 'Bueno, me hiciste el día, no te voy a mentir.'],
    curt: ['Dale, loco. Cuando estés libre me avisás.', 'Todo bien, no hay apuro.', 'Listo, te dejo tranquilo. Abrazo.'],
    mysterious: ['Uy, ahora quiero saber la historia completa 😏', 'No sé si creerte, pero te sigo la corriente.', 'Misterioso el muchacho... ya me vas a contar.'],
    silent: ['Te dejo en paz, después aparece el doble tilde 😂', 'Seguro estás a mil. Abrazo, hermano.', 'No hay drama, seguimos por acá.'],
    followup: ['Che, ¿y al final qué pasó con eso?', 'Después armamos algo y me contás bien.', 'Me quedé pensando en lo que dijiste, loco.'],
    close: ['Bueno, hermano, te dejo. ¡Nos vemos pronto! 🤝', 'Cerramos por hoy, pero el asado sigue en pie.', 'Abrazo grande. No desaparezcas de nuevo 😂']
  },
  lucas: {
    name: 'Lucas', tone: 'tranquilo y práctico', talkativeness: 0.61, availability: ['Mañana', 'Tarde', 'Noche'],
    opening: ['Buenas, Fede. ¿Cómo te está tratando el día?', 'Che, ¿pudiste descansar después de la semana?', 'Hola. Vi algo que me hizo acordar a una charla nuestra.'],
    sincere: ['Gracias por confiarme eso. Cada uno tiene su propio ritmo.', 'Está bueno reconocerlo; es más difícil de lo que parece.', 'Te entiendo. A veces lo importante es poder empezar de nuevo.'],
    humor: ['Jajaja, me hiciste soltar una carcajada.', 'Eso fue inesperado, pero te la doy 😂', 'Bueno, punto para vos con esa respuesta.'],
    curt: ['Dale, no te preocupes. Hablamos otro día.', 'Está bien. Descansá un poco.', 'Sin problema, Fede. Que andes bien.'],
    mysterious: ['Suena a que hay una historia detrás.', 'No voy a insistir, pero me dio curiosidad.', 'Bueno, queda anotado para cuando quieras contarlo.'],
    silent: ['Todo bien, seguro estás ocupado.', 'Te leo cuando puedas.', 'No pasa nada; cuidate.'],
    followup: ['¿Cómo siguió eso que me contaste?', 'Cuando tengas tiempo, contame si te sirvió.', 'Me acordé de tu mensaje hoy.'],
    close: ['Me alegra que hayamos hablado. Descansá.', 'Bueno, nos vemos en el gimnasio cuando coincidamos.', 'Que tengas buena semana, Fede.']
  },
  marcos: {
    name: 'Marcos', tone: 'irónico y reservado', talkativeness: 0.52, availability: ['Tarde', 'Noche'],
    opening: ['Ey, Fede. ¿Todo en orden por ahí?', 'Hace rato no hablábamos. ¿Qué contás?', 'Me crucé con una canción vieja y me acordé de la Promo.'],
    sincere: ['Gracias por decirlo sin disfrazarlo. Te entiendo.', 'No voy a tirar una frase hecha: ojalá se acomode.', 'Está bueno que lo puedas poner en palabras.'],
    humor: ['Humor de calidad cuestionable, como en quinto 😂', 'No esperaba menos de vos.', 'Bien, al menos todavía tenemos chistes malos.'],
    curt: ['Dale, cero drama. Hablamos.', 'Todo bien, te dejo seguir.', 'Entendido. Que andes bien.'],
    mysterious: ['Ah, el clásico “después te cuento”.', 'Misterio registrado. No voy a preguntar dos veces.', 'Bueno, me guardo la intriga para el asado.'],
    silent: ['Te escribo otro día, no hay apuro.', 'Visto y entendido 😅', 'Seguro estás haciendo algo más interesante.'],
    followup: ['¿Quedó resuelto lo que me decías?', 'Me acordé de eso que nombraste.', 'Cuando tengas novedades, pasalas.'],
    close: ['Me voy a desconectar un rato. Buena charla.', 'Listo, te dejo con tu día. Nos vemos.', 'Hasta la próxima, Fede.']
  },
  barbero: {
    name: 'Don Tito', tone: 'afectuoso y paternal', talkativeness: 0.64, availability: ['Mañana', 'Tarde'],
    opening: ['¡Fede querido! ¿Cómo anda ese muchacho?', 'Buenas, campeón. ¿Todo bien en casa?', 'Me acordé de vos cuando abrí el local hoy.'],
    sincere: ['Hiciste bien en contármelo, m’hijo. No te guardes todo.', 'Las cosas llevan tiempo. Lo importante es no dejar de cuidarse.', 'Te escucho, Fede. Acá no hay apuro ni juicio.'],
    humor: ['¡Mirá el comediante! Me sacaste una sonrisa 😂', 'Así me gusta, con humor y la cabeza en su lugar.', 'Jajaja, esa estuvo buena, campeón.'],
    curt: ['Bueno, querido. Te dejo seguir con tus cosas.', 'Está bien, cuando quieras charlamos.', 'Dale, cuidate mucho.'],
    mysterious: ['Algo me dice que todavía no me contaste todo.', 'Bueno, guardate la sorpresa para el sillón de la barbería.', 'No voy a insistir; las historias salen solas.'],
    silent: ['Seguro estás ocupado, Fede. Te mando un abrazo.', 'No hay problema, campeón. Otro día.', 'Cuando quieras hablar, sabés dónde encontrarme.'],
    followup: ['¿Y cómo siguió ese asunto, querido?', 'Me quedé pensando en lo que me contaste.', 'La próxima me contás el resto, ¿dale?'],
    close: ['Te dejo, que mañana abre temprano el local. Abrazo.', 'Me gustó saber de vos. Cuidate, Fede.', 'Un abrazo grande, campeón.']
  },
  coach: {
    name: 'Nico', tone: 'sereno y alentador', talkativeness: 0.5, availability: ['Mañana', 'Tarde'],
    opening: ['Hola, Fede. ¿Cómo venís con tus objetivos?', 'Buenas. Me quedé pensando en lo que hablamos.', '¿Qué tal la semana? ¿Pudiste encontrar un ritmo cómodo?'],
    sincere: ['Gracias por compartirlo. Ajustar el plan también es avanzar.', 'No hace falta medir todo por resultados inmediatos.', 'Es válido tomarse una pausa y retomar con calma.'],
    humor: ['Jajaja, esa estuvo buena. También cuenta como cardio reírse.', 'Me hiciste reír, Fede. Buen cambio de ritmo.', 'Bueno, el humor también suma a la recuperación.'],
    curt: ['Entendido. No te quito más tiempo.', 'Está bien, lo dejamos acá por hoy.', 'De acuerdo. Que tengas buen día.'],
    mysterious: ['Suena a que tenés un objetivo en mente.', 'No voy a adivinar; cuando quieras lo conversamos.', 'Interesante. Lo retomamos cuando te venga bien.'],
    silent: ['No te preocupes, contestá cuando puedas.', 'Todo bien. Descansar también importa.', 'Te leo otro día, Fede.'],
    followup: ['¿Cómo te sentiste después de probarlo?', 'Cuando tengas novedades, revisamos el plan.', 'Me interesa saber qué te funcionó mejor.'],
    close: ['Buena charla, Fede. Seguimos cuando quieras.', 'Listo por hoy. Que descanses bien.', 'Nos vemos en el próximo entrenamiento.']
  },
  mama: {
    name: 'Mamá', tone: 'cariñosa pero directa', talkativeness: 0.72, availability: ['Mañana', 'Tarde', 'Noche'],
    opening: ['Hola hijo, ¿comiste algo decente hoy o seguís a pura galletita?', 'Fede, abrí la ventana de tu cuarto un rato por favor.', '¿Cómo estás durmiendo esta semana, cariño?'],
    sincere: ['Me deja más tranquila saberlo. Cuidate el cuerpo y la cabeza, hijo.', 'Paso a paso, pero no te dejes estar como antes.', 'Te quiero mucho, por eso te lo digo de frente.'],
    humor: ['Ay Fede, con esas respuestas saliste igualito a tu padre 😂', 'Más humor y menos mugre en esa pieza, por favor.', 'Bueno, al menos te reís. Eso ya suma.'],
    curt: ['Está bien hijo, después me avisás cómo venís.', 'Bueno, no te olvides de comer bien.', 'Dale, cuidate. Te dejé dicho.'],
    mysterious: ['Mmm, cuando andás misterioso es porque algo bueno te traés entre manos.', 'Está bien, sorprendeme con la pieza limpia entonces.', 'Ya me vas a contar cuando quieras.'],
    silent: ['Bueno hijo, cuando te desocupes contestame aunque sea un ok.', 'Te dejo, pero no te encierres todo el día.', 'Cuidate mucho, cariño.'],
    followup: ['¿Al final ordenaste tu cuarto o sigue igual?', 'Avisame cuando comas algo real hoy.', 'Te sigo preguntando mañana, no te escapás.'],
    close: ['Descansá bien, hijo. Te quiero mucho 💛', 'Cuidate, y acordate de tomar agua.', 'Un beso enorme. Mañana me contás.']
  },
  papa: {
    name: 'Papá', tone: 'seco, práctico y exigente', talkativeness: 0.45, availability: ['Mañana', 'Tarde', 'Noche'],
    opening: ['Fede. ¿Cómo venís con el laburo y el gimnasio?', 'Hijo, ¿ya dejaste de dar vueltas y te pusiste en serio?', 'Buenas. Acordate que los resultados no llegan durmiendo hasta tarde.'],
    sincere: ['Así se habla. Con hechos, no con excusas.', 'Está bien reconocer en qué fallás. Ahora arreglalo.', 'Mientras te vea constante, vas a tener mi apoyo.'],
    humor: ['Menos chistes y más resultados, campeón.', 'Gracioso saliste. Fijate si el humor paga las cuentas.', 'Jaja, está bien. Pero no aflojes la rutina.'],
    curt: ['Ok. Seguí con lo tuyo y cumplí.', 'Bien. Hablamos en unos días.', 'Hecho. No me defraudes.'],
    mysterious: ['A mí no me vengas con misterios. Mostrá hechos.', 'Sorprendeme con constancia, no con frases.', 'Veremos a fin de mes.'],
    silent: ['Cuando tengas ganas de hablar en serio, me escribís.', 'Te dejo pensando. Cuidate.', 'Ok.'],
    followup: ['¿Seguís firme o ya te enfriaste?', 'A fin de semana me contás cuánto avanzaste.', 'No bajes el ritmo.'],
    close: ['A meterle, hijo. Confío en vos.', 'Listo. Dormí bien y mañana temprano arriba.', 'Un abrazo. Seguí derecho.']
  }
};

const WHATSAPP_GROUP_SCENES = [
  [
    { sender: 'Gonza', text: '¿Alguien guardó las fotos de la fiesta de egresados?' },
    { sender: 'Marcos', text: 'Yo tengo algunas. En una Lucas está bailando como si nadie lo viera.' },
    { sender: 'Lucas', text: 'Eso es falso y exijo pruebas 😂' }
  ],
  [
    { sender: 'Cami', text: 'Pregunta seria: ¿qué comida no puede faltar en el asado?' },
    { sender: 'Gonza', text: 'Carne, obvio. Y alguien que se encargue del hielo.' },
    { sender: 'Don Tito', text: 'Yo llevo ensalada, que después dicen que no pensamos en todo.' }
  ],
  [
    { sender: 'Marcos', text: 'Estoy armando la música para cuando nos juntemos.' },
    { sender: 'Cami', text: 'Tiene que haber aunque sea una canción de la fiesta de quinto.' },
    { sender: 'Gonza', text: 'Y prohibido saltarse los clásicos de la Promo.' }
  ],
  [
    { sender: 'Lucas', text: 'Hoy me crucé a un compañero que no veía desde que egresamos.' },
    { sender: 'Gonza', text: 'El barrio es chico. ¿Se suma al asado?' },
    { sender: 'Lucas', text: 'Le pasé el dato; dijo que va a intentar.' }
  ],
  [
    { sender: 'Cami', text: 'Encontré una foto del curso y estamos todos irreconocibles.' },
    { sender: 'Marcos', text: 'Eso pasa cuando pasan años y nadie cuida el flequillo.' },
    { sender: 'Gonza', text: 'Hablá por vos, yo estaba impecable 😎' }
  ],
  [
    { sender: 'Don Tito', text: 'Me crucé con un par de ustedes por el barrio. Qué lindo que siga la amistad.' },
    { sender: 'Cami', text: 'Tito tiene más memoria de la Promo que nosotros.' },
    { sender: 'Don Tito', text: 'Y todavía me acuerdo de quién llegaba tarde, eh.' }
  ],
  [
    { sender: 'Nico', text: 'Si alguno anda con ganas de volver a moverse, el parque está lindo esta semana.' },
    { sender: 'Lucas', text: 'Un trote suave y después café. Plan equilibrado.' },
    { sender: 'Gonza', text: 'Siempre encontrás la forma de incluir café, Lucas.' }
  ],
  [
    { sender: 'Gonza', text: 'Fui a buscar una foto para el grupo y terminé mirando todo el álbum.' },
    { sender: 'Cami', text: 'Misión imposible: encontrar una sola foto normal.' },
    { sender: 'Marcos', text: 'No prometo nada.' }
  ],
  [
    { sender: 'Lucas', text: '¿Alguien se prende a caminar por la plaza esta semana?' },
    { sender: 'Cami', text: 'Yo puedo una tarde. Hace rato quiero salir un poco.' },
    { sender: 'Gonza', text: 'Anoten día y hora, que si no queda en la nada.' }
  ],
  [
    { sender: 'Marcos', text: 'La cuenta regresiva del asado ya debería tener su propia canción.' },
    { sender: 'Gonza', text: 'La compongo cuando me confirmen quién trae el postre.' },
    { sender: 'Cami', text: 'El postre aparece. Primero definamos dónde.' }
  ],
  [
    { sender: 'Cami', text: '¿Les pasa que una canción los lleva directo a un año específico?' },
    { sender: 'Lucas', text: 'Sí. Hay temas que me acuerdo hasta dónde estaba parado.' },
    { sender: 'Marcos', text: 'La música tiene memoria propia.' }
  ],
  [
    { sender: 'Gonza', text: 'Bueno, ya somos varios confirmados. Esto va en serio.' },
    { sender: 'Don Tito', text: 'Guarden una silla para el que llegue tarde.' },
    { sender: 'Cami', text: 'Esa silla ya tiene nombre y apellido 😂' }
  ]
];


const NPCS_DB = {
  cami: { id: 'cami', name: 'Cami', role: 'Excompañera • Promo 2016', personality: 'Observadora, cálida y directa', color: '#ec4899', hair: '#7c2d12', shirt: '#f472b6', allowsRomance: true },
  gonza: { id: 'gonza', name: 'Gonza', role: 'Amigo del colegio', personality: 'Leal, bromista y frontal', color: '#38bdf8', hair: '#1e293b', shirt: '#0284c7', allowsRomance: false },
  lucas: { id: 'lucas', name: 'Lucas', role: 'Excompañero', personality: 'Tranquilo, curioso y sincero', color: '#34d399', hair: '#451a03', shirt: '#059669', allowsRomance: false },
  marcos: { id: 'marcos', name: 'Marcos', role: 'Conocido de la promo', personality: 'Práctico y observador', color: '#f59e0b', hair: '#292524', shirt: '#d97706', allowsRomance: false },
  barbero: { id: 'barbero', name: 'Don Tito', role: 'Barbero del barrio', personality: 'Experimentado y de charla franca', color: '#eab308', hair: '#9ca3af', shirt: '#111827', allowsRomance: false },
  coach: { id: 'coach', name: 'Coach Nico', role: 'Entrenador de gym', personality: 'Exigente, técnico y motivador', color: '#ef4444', hair: '#18181b', shirt: '#dc2626', allowsRomance: false }
};


/* ============================================================================
   4. APARIENCIA, FÍSICO, TIENDA Y ESTADO GLOBAL
   ============================================================================ */
const INITIAL_APPEARANCE = {
  bodyType: 'heavy',
  bellyLevel: 4,
  faceRoundness: 4,
  shoulderPosture: 'slouched',
  skinState: 'greasy_acne',
  hairState: 'hippie_long',
  beardState: 'full',
  glasses: true,
  clothingState: 'stained_tee',
  shoeState: 'worn_sneakers',
  accessory: 'none',
  expression: 'tired'
};

const INITIAL_PHYSIQUE = {
  bodyFat: 95,
  strength: 28,
  muscleMass: 30,
  endurance: 14,
  armsDev: 28,
  shouldersDev: 28,
  backDev: 24,
  legsDev: 22,
  postureScore: 12,
  recovery: 45,
  fatigue: 82
};

const ROOM_SLOTS = [
  { id: 'rug', name: 'Alfombra / Piso', zone: 'Centro del cuarto', z: 1 },
  { id: 'bedding', name: 'Cama y Sábanas', zone: 'Cama', z: 2 },
  { id: 'curtains', name: 'Cortinas', zone: 'Ventana', z: 2 },
  { id: 'wall_art', name: 'Pared / Pósters', zone: 'Pared izquierda', z: 2 },
  { id: 'plant', name: 'Rincón Verde', zone: 'Entre cama y escritorio', z: 3 },
  { id: 'ambient_lamp', name: 'Luz Ambiental', zone: 'Cabecera de cama', z: 3 },
  { id: 'shelf_supps', name: 'Repisa / Suplementos', zone: 'Estante superior', z: 4 },
  { id: 'desk_lamp', name: 'Lámpara de Escritorio', zone: 'Escritorio izquierda', z: 4 },
  { id: 'desk_surface', name: 'Organizador de Mesa', zone: 'Escritorio derecha', z: 4 },
  { id: 'cooling_spot', name: 'Climatización', zone: 'Esquina del escritorio', z: 5 },
  { id: 'laundry_spot', name: 'Cesto de Ropa', zone: 'Piso junto a la cama', z: 5 },
  { id: 'cleaning_spot', name: 'Rincón de Limpieza', zone: 'Bajo escritorio', z: 5 },
  { id: 'bin_spot', name: 'Papelera', zone: 'Piso derecho', z: 5 },
  { id: 'chair', name: 'Silla de Escritorio', zone: 'Frente a la PC', z: 6 }
];

const INITIAL_ROOM_SLOTS = {
  rug: 'starter_small_rug',
  bedding: 'starter_bedding',
  curtains: 'starter_curtains',
  wall_art: 'starter_posters',
  plant: 'starter_plants',
  ambient_lamp: null,
  shelf_supps: null,
  desk_lamp: 'starter_desk_lamp',
  desk_surface: null,
  cooling_spot: null,
  laundry_spot: null,
  cleaning_spot: null,
  bin_spot: null,
  chair: 'starter_wood_chair'
};

const INITIAL_ROOM_STATE = {
  roomCleanliness: 0,
  trashLevel: 3,
  bedState: 'messy',
  deskState: 'cluttered',
  lightingState: 'cave_blue',
  windowState: 'closed',
  fliesLevel: 6,
  odorLevel: 5,
  dustLevel: 4,
  laundryLevel: 4,
  laundryState: 'dirty',
  windowDecisionDone: false,
  cleaningApproach: null,
  decorations: [],
  slots: { ...INITIAL_ROOM_SLOTS }
};

const STARTER_ROOM_ITEMS = [
  { id: 'starter_bedding_item', name: 'Sábanas Básicas', cat: 'room', slot: 'room_item', roomSlot: 'bedding', val: 'starter_bedding', isStarter: true, sellPrice: 12, sprite: '/assets/images/room_starter_bedding.webp', desc: 'Ropa de cama inicial de Fede. Podés guardarla o venderla.' },
  { id: 'starter_curtains_item', name: 'Cortinas Azules Básicas', cat: 'room', slot: 'room_item', roomSlot: 'curtains', val: 'starter_curtains', isStarter: true, sellPrice: 10, sprite: '/assets/images/room_starter_curtains.webp', desc: 'Las cortinas que ya estaban colgadas en la ventana.' },
  { id: 'starter_posters_item', name: 'Pósters Abstractos', cat: 'room', slot: 'room_poster', roomSlot: 'wall_art', val: 'starter_posters', isStarter: true, sellPrice: 8, sprite: '/assets/images/room_starter_posters.webp', desc: 'Los dos cuadros pegados en la pared izquierda.' },
  { id: 'starter_wood_chair_item', name: 'Silla de Madera', cat: 'room', slot: 'room_item', roomSlot: 'chair', val: 'starter_wood_chair', isStarter: true, sellPrice: 18, sprite: '/assets/images/room_starter_wood_chair.webp', desc: 'Silla clásica de madera del escritorio.' },
  { id: 'starter_desk_lamp_item', name: 'Flexo Metálico Viejo', cat: 'room', slot: 'room_item', roomSlot: 'desk_lamp', val: 'starter_desk_lamp', isStarter: true, sellPrice: 10, sprite: '/assets/images/room_starter_desk_lamp.webp', desc: 'Lámpara básica de escritorio.' },
  { id: 'starter_small_rug_item', name: 'Alfombrita de Entrada', cat: 'room', slot: 'room_item', roomSlot: 'rug', val: 'starter_small_rug', isStarter: true, sellPrice: 10, sprite: '/assets/images/room_starter_small_rug.webp', desc: 'Alfombra chica junto a la cama.' },
  { id: 'starter_plants_item', name: 'Maceta Básica', cat: 'room', slot: 'room_item', roomSlot: 'plant', val: 'starter_plants', isStarter: true, sellPrice: 10, sprite: '/assets/images/room_starter_plants.webp', desc: 'Planta verde en maceta de barro.' }
];

const SHOP_CATALOG = [
  { id: 'clean_tee_item', name: 'Remera Limpia Azul', cat: 'top', slot: 'clothingState', val: 'clean_tee', price: 35, styleBonus: 6, locations: ['tienda_ropa', 'centro_comercial'], desc: 'Básica limpia que reemplaza la remera manchada.' },
  { id: 'casual_shirt_item', name: 'Camisa Oscura Casual', cat: 'top', slot: 'clothingState', val: 'casual_shirt', price: 75, styleBonus: 12, locations: ['tienda_ropa', 'centro_comercial'], desc: 'Corte prolijo para tardes en café o salidas.' },
  { id: 'smart_jacket_item', name: 'Chaqueta Urbana', cat: 'top', slot: 'clothingState', val: 'smart_jacket', price: 115, styleBonus: 16, locations: ['tienda_ropa', 'centro_comercial'], desc: 'Aporta estructura y presencia.' },
  { id: 'clean_sneakers_item', name: 'Zapatillas Blancas', cat: 'shoes', slot: 'shoeState', val: 'clean_sneakers', price: 65, styleBonus: 10, locations: ['tienda_ropa', 'centro_comercial'], desc: 'Limpias y versátiles.' },
  { id: 'urban_boots_item', name: 'Botas Urbanas', cat: 'shoes', slot: 'shoeState', val: 'urban_boots', price: 95, styleBonus: 14, locations: ['tienda_ropa', 'centro_comercial'], desc: 'Ideales para noches y el reencuentro.' },
  { id: 'watch_item', name: 'Reloj Clásico', cat: 'accessory', slot: 'accessory', val: 'watch', price: 50, styleBonus: 8, amazonAvailable: true, locations: ['tienda_ropa', 'centro_comercial'], desc: 'Detalle de muñeca con carácter.' },
  { id: 'skincare_kit', name: 'Kit Cuidado Facial', cat: 'hygiene', slot: 'skin', val: 'clean', price: 40, styleBonus: 5, amazonAvailable: true, locations: ['tienda_personal', 'centro_comercial'], desc: 'Mejora higiene y reduce grasa/acné.' },
  { id: 'lamp_warm', name: 'Lámpara Cálida (Cuarto)', cat: 'room', slot: 'room_lamp', roomSlot: 'ambient_lamp', val: 'warm_cozy', price: 45, sellPrice: 24, styleBonus: 3, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_warm_cozy.webp', desc: 'Iluminación cálida persistente en tu cuarto.' },
  { id: 'poster_promo', name: 'Póster Clásico (Cuarto)', cat: 'room', slot: 'room_poster', roomSlot: 'wall_art', val: 'poster_retro', price: 30, sellPrice: 16, styleBonus: 4, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_poster_retro.webp', desc: 'Decora la pared de tu habitación.' },
  { id: 'laundry_basket', name: 'Cesto de Ropa', cat: 'room', slot: 'room_item', roomSlot: 'laundry_spot', val: 'laundry_basket', price: 25, sellPrice: 14, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_laundry_basket.webp', desc: 'Un lugar para dejar la ropa usada en vez de tirarla por el suelo.' },
  { id: 'lidded_bin', name: 'Papelera con Tapa', cat: 'room', slot: 'room_item', roomSlot: 'bin_spot', val: 'lidded_bin', price: 20, sellPrice: 11, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_lidded_bin.webp', desc: 'Ayuda a mantener los residuos contenidos.' },
  { id: 'fresh_bedding', name: 'Juego de Sábanas Nuevo', cat: 'room', slot: 'room_item', roomSlot: 'bedding', val: 'fresh_bedding', price: 45, sellPrice: 24, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_fresh_bedding.webp', desc: 'Ropa de cama limpia y cómoda. Mejora ligeramente el descanso.' },
  { id: 'new_curtains', name: 'Cortinas Nuevas', cat: 'room', slot: 'room_item', roomSlot: 'curtains', val: 'new_curtains', price: 35, sellPrice: 18, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_new_curtains.webp', desc: 'Renueva la ventana y la luz del cuarto.' },
  { id: 'desk_lamp', name: 'Lámpara de Escritorio', cat: 'room', slot: 'room_item', roomSlot: 'desk_lamp', val: 'desk_lamp', price: 30, sellPrice: 16, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_desk_lamp.webp', desc: 'Una luz de trabajo cálida para estudiar o trabajar.' },
  { id: 'room_plant', name: 'Planta Decorativa', cat: 'room', slot: 'room_item', roomSlot: 'plant', val: 'room_plant', price: 25, sellPrice: 14, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_room_plant.webp', desc: 'Un toque verde para que la habitación deje de parecer una cueva.' },
  { id: 'ergonomic_chair', name: 'Silla Ergonómica', cat: 'room', slot: 'room_item', roomSlot: 'chair', val: 'ergonomic_chair', price: 85, sellPrice: 45, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_ergonomic_chair.webp', desc: 'Reduce ligeramente el esfuerzo del trabajo en PC.' },
  { id: 'room_fan', name: 'Ventilador', cat: 'room', slot: 'room_item', roomSlot: 'cooling_spot', val: 'room_fan', price: 55, sellPrice: 30, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_room_fan.webp', desc: 'Mejora la comodidad del cuarto durante los días cálidos.' },
  { id: 'room_rug', name: 'Alfombra', cat: 'room', slot: 'room_item', roomSlot: 'rug', val: 'room_rug', price: 40, sellPrice: 22, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_room_rug.webp', desc: 'Un detalle cálido para el suelo.' },
  { id: 'desk_organizer', name: 'Organizador de Escritorio', cat: 'room', slot: 'room_item', roomSlot: 'desk_surface', val: 'desk_organizer', price: 30, sellPrice: 16, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_desk_organizer.webp', desc: 'Organiza los accesorios del escritorio.' },
  { id: 'electric_toothbrush', name: 'Cepillo Eléctrico', cat: 'hygiene', slot: 'bath_item', val: 'electric_toothbrush', price: 45, styleBonus: 0, amazonAvailable: true, locations: ['tienda_personal', 'centro_comercial'], desc: 'Desbloquea una rutina bucal mejorada.' },
  { id: 'electric_razor', name: 'Máquina de Afeitar', cat: 'grooming', slot: 'bath_item', val: 'electric_razor', price: 60, styleBonus: 0, amazonAvailable: true, locations: ['tienda_personal', 'centro_comercial'], desc: 'Desbloquea el afeitado y perfilado en casa.' },
  { id: 'hair_dryer', name: 'Secador de Pelo', cat: 'grooming', slot: 'bath_item', val: 'hair_dryer', price: 40, styleBonus: 0, amazonAvailable: true, locations: ['tienda_personal', 'centro_comercial'], desc: 'Permite peinados más trabajados.' },
  { id: 'shampoo_conditioner', name: 'Shampoo y Acondicionador', cat: 'hygiene', slot: 'bath_item', val: 'shampoo_conditioner', price: 25, styleBonus: 0, amazonAvailable: true, locations: ['tienda_personal', 'centro_comercial'], desc: 'Desbloquea el cuidado capilar completo.' },
  { id: 'perfume_bottle', name: 'Perfume', cat: 'grooming', slot: 'bath_item', val: 'perfume_bottle', price: 45, styleBonus: 0, amazonAvailable: true, locations: ['tienda_personal', 'centro_comercial'], desc: 'Un toque final de presentación personal.' },
  { id: 'new_towels', name: 'Toallas Nuevas', cat: 'bathroom', slot: 'bath_item', val: 'new_towels', price: 25, styleBonus: 0, amazonAvailable: true, locations: ['tienda_personal', 'centro_comercial'], desc: 'Toallas limpias para el baño.' },
  { id: 'lit_mirror', name: 'Espejo con Iluminación', cat: 'bathroom', slot: 'bath_item', val: 'lit_mirror', price: 55, styleBonus: 0, amazonAvailable: true, locations: ['tienda_personal', 'centro_comercial'], desc: 'Mejora la iluminación frente al lavabo.' },
  { id: 'bath_organizer', name: 'Organizador de Baño', cat: 'bathroom', slot: 'bath_item', val: 'bath_organizer', price: 25, styleBonus: 0, amazonAvailable: true, locations: ['tienda_personal', 'centro_comercial'], desc: 'Mantiene los productos de aseo a mano.' },
  { id: 'rain_shower', name: 'Ducha Mejorada', cat: 'bathroom', slot: 'bath_item', val: 'rain_shower', price: 65, styleBonus: 0, amazonAvailable: true, locations: ['tienda_personal', 'centro_comercial'], desc: 'Una ducha más cómoda y agradable.' },
  { id: 'market_ingredients', name: 'Ingredientes frescos (3 comidas)', cat: 'food', slot: 'food_stock', val: 'ingredients', quantity: 3, price: 28, styleBonus: 0, locations: ['supermercado'], desc: 'Verduras, arroz y proteínas para cocinar en casa.' },
  { id: 'healthy_snacks', name: 'Snacks para la semana (4)', cat: 'food', slot: 'food_stock', val: 'snacks', quantity: 4, price: 18, styleBonus: 0, locations: ['supermercado'], desc: 'Colaciones para recuperar un poco de energía.' },
  { id: 'protein_powder', name: 'Proteína en Polvo', cat: 'supplement', slot: 'supplement', roomSlot: 'shelf_supps', val: 'protein_powder', price: 65, sellPrice: 32, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_protein_powder.webp', desc: 'Permite preparar una merienda post-entreno en casa.' },
  { id: 'creatine', name: 'Creatina', cat: 'supplement', slot: 'supplement', roomSlot: 'shelf_supps', val: 'creatine', price: 45, sellPrice: 22, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_creatine.webp', desc: 'Con ella, cada sesión de gimnasio suma +1 Fuerza.' },
  { id: 'room_cleaning_kit', name: 'Kit de Limpieza Multiuso', cat: 'misc', slot: 'misc_item', roomSlot: 'cleaning_spot', val: 'room_cleaning_kit', price: 32, sellPrice: 16, styleBonus: 0, amazonAvailable: true, locations: ['tienda_suplementos', 'centro_comercial'], sprite: '/assets/images/room_room_cleaning_kit.webp', desc: 'Hace más eficiente la limpieza del cuarto: ordenás más en una sola sesión.' }
];

function getAllRoomSlotItems() {
  return [...STARTER_ROOM_ITEMS, ...SHOP_CATALOG.filter(it => Boolean(it.roomSlot))];
}

function getRoomItemByIdOrVal(idOrVal) {
  if (!idOrVal) return null;
  return getAllRoomSlotItems().find(it => it.id === idOrVal || it.val === idOrVal) || null;
}

function getRoomSlotMeta(slotId) {
  return ROOM_SLOTS.find(s => s.id === slotId) || null;
}


/* ============================================================================
   7. MENSAJES PRIVADOS DE CAMI AL PASAR LOS DÍAS
   ============================================================================ */
const CAMI_PRIVATE_CHATS = {
  4: {
    id: 'cami_day4',
    title: 'Cami • Promo 2016',
    sub: 'En línea',
    initialMessages: [
      { sender: 'Cami', text: '¡Hola Fede! Tanto tiempo 😊' },
      { sender: 'Cami', text: 'Che, ando por el centro hoy a la tarde. ¿Nos tomamos un café rápido y nos ponemos al día?', highlight: true }
    ],
    options: [
      {
        label: '🧊 Seco: "No puedo. Ando ocupado."',
        meText: 'No puedo. Ando ocupado.',
        replies: [{ sender: 'Cami', text: 'Ah, ok... disculpá si molesté. ¡Éxitos con eso!' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity - 3, -50, 100);
          state.relationships.cami.suspicion += 1;
          state.relationships.cami.opinion = 'Te notó bastante cortante cuando te escribió.';
          addNPCMemory('cami', 'Le respondió muy seco cuando lo invitó a tomar un café.', state);
        }
      },
      {
        label: '😂 Humor/Excusa: "Estoy en modo cueva, parezco un oso recién levantado jajaja"',
        meText: 'Estoy en modo cueva terminando unas cosas, parezco un oso recién levantado jajaja. ¡En unos días mejor!',
        replies: [{ sender: 'Cami', text: 'Jajaja bueno dale! Igual no seas exagerado, nos vemos pronto 😉' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 2, -50, 100);
          state.relationships.cami.suspicion += 1;
          addNPCMemory('cami', 'Tiró un chiste para no verse todavía.', state);
        }
      },
      {
        label: '🕶️ Misterio: "Estos días estoy a mil con mis cosas. Nos vemos en el asado."',
        meText: 'Estos días estoy a mil con mis cosas, Cami. Nos vemos bien en el asado.',
        replies: [{ sender: 'Cami', text: 'Mmm qué misterioso 👀 Bueno, ¡más te vale no faltar!' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 1, -50, 100);
          state.relationships.cami.trust = clampVal(state.relationships.cami.trust + 2, 0, 100);
          addNPCMemory('cami', 'Dijo que estaba ocupado y pateó verse hasta el reencuentro.', state);
        }
      },
      {
        label: '🙂 Sincero sin mostrarse: "Gracias por escribir, prefiero acomodar unas cosas mías antes de salir."',
        meText: 'Gracias por escribir, Cami. Estoy ordenando unas cosas personales primero antes de salir, después charlamos tranqui.',
        replies: [{ sender: 'Cami', text: 'Re entiendo Fede, cero drama. Cuando te sientas con ganas avisame 💛' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 4, -50, 100);
          state.relationships.cami.trust = clampVal(state.relationships.cami.trust + 5, 0, 100);
          addNPCMemory('cami', 'Fue sincero sobre estar ordenando sus cosas antes de salir.', state);
        }
      }
    ]
  },
  11: {
    id: 'cami_day11',
    title: 'Cami • Promo 2016',
    sub: 'Escribiendo...',
    initialMessages: [
      { sender: 'Cami', text: 'Che Fede, re desaparecido estás 👀' },
      { sender: 'Cami', text: 'Mandate aunque sea una selfie así veo esa cara de dormido jajaja', highlight: true }
    ],
    options: [
      {
        label: '🧊 Seco: "No me saco fotos. Todo bien."',
        meText: 'No me saco fotos. Todo bien.',
        replies: [{ sender: 'Cami', text: 'Bueno che, era en broma nomás 😅' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity - 2, -50, 100);
          state.relationships.cami.suspicion += 1;
          addNPCMemory('cami', 'Cortó seco el pedido de foto.', state);
        }
      },
      {
        label: '😂 Excusa: "Si mando foto rompo la pantalla jajaja esperá al reencuentro"',
        meText: 'Si mando foto ahora se te triza la pantalla jajaja. Esperá al reencuentro!',
        replies: [{ sender: 'Cami', text: 'Jajaja sos un personaje Fede, ¡me dejás re intrigada!' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 3, -50, 100);
          state.relationships.cami.suspicion += 1;
          addNPCMemory('cami', 'Esquivó mandar foto con humor.', state);
        }
      },
      {
        label: '📱 Evasiva: "Ando con la cámara hecha pelota y entrenando a full. ¿Vos bien?"',
        meText: 'Ando con la cámara frontal rota y re enfocado en mis rutinas. ¿Vos todo bien?',
        replies: [{ sender: 'Cami', text: 'Todo re bien! Qué bueno que estés enfocado, después contame!' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 2, -50, 100);
          state.relationships.cami.trust = clampVal(state.relationships.cami.trust + 2, 0, 100);
          addNPCMemory('cami', 'Evadió la selfie diciendo que está enfocado en sus rutinas.', state);
        }
      },
      {
        label: '⚡ Promesa: "Todavía estoy en proceso... pero en el reencuentro te vas a sorprender."',
        meText: 'Todavía no es momento de foto... pero te prometo que en el asado me vas a ver distinto.',
        replies: [{ sender: 'Cami', text: 'Uhh ¿qué estás tramando Fede? Ahora sí que cuento los días jaja 🔥' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 4, -50, 100);
          state.relationships.cami.suspicion += 1;
          state.stats.confianza = clampVal(state.stats.confianza + 2, 0, 100);
          addNPCMemory('cami', 'Le prometió que se va a sorprender en el reencuentro.', state);
        }
      }
    ]
  },
  17: {
    id: 'cami_day17',
    title: 'Cami • Promo 2016',
    sub: 'En línea',
    getInitialMessages(state) {
      if (state.flags.camiRecognizedEarly) {
        return [
          { sender: 'Cami', text: '¡Fede! Qué bueno haberte cruzado en el gym el otro día 😄' },
          { sender: 'Cami', text: 'Ya faltan menos de dos semanas para el asado, ¿nos tomamos un café antes?', highlight: true }
        ];
      }
      return [
        { sender: 'Cami', text: 'Fede! Faltan menos de dos semanas para el asado de la promo.' },
        { sender: 'Cami', text: '¿Seguís escondido en tu cueva o ya podemos vernos sin tanto misterio? 😅', highlight: true }
      ];
    },
    options: [
      {
        label: '🧊 Seco: "Nos vemos directo el día del asado."',
        meText: 'Nos vemos directo el día del asado.',
        replies: [{ sender: 'Cami', text: 'Ok misterioso! Allá te quiero ver entonces.' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity - 1, -50, 100);
          addNPCMemory('cami', 'Siguió firme en verse recién el día del asado.', state);
        }
      },
      {
        label: '😂 Humor: "Estoy guardando el estreno para la alfombra roja de la promo jajaja"',
        meText: 'Estoy guardando el look para la alfombra roja del asado jajaja.',
        replies: [{ sender: 'Cami', text: 'Jajaja bueno, ¡espero entrada triunfal eh!' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 3, -50, 100);
          addNPCMemory('cami', 'Bromeó con guardar su cambio para el reencuentro.', state);
        }
      },
      {
        label: '☕ Abrir puerta: "La semana que viene capaz me tomo un café si coincidimos."',
        meText: 'Esta semana termino unas cosas y capaz nos vemos en el café del barrio.',
        replies: [{ sender: 'Cami', text: '¡Me re copa! Avisame cuando te liberes 😊' }],
        effect(state) {
          state.flags.camiCoffeeInvite = true;
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 5, -50, 100);
          state.relationships.cami.trust = clampVal(state.relationships.cami.trust + 4, 0, 100);
          addNPCMemory('cami', 'Dejó abierta la puerta para verse en la cafetería.', state);
        }
      },
      {
        label: '😎 Seguro: "Tranquila, ya vas a ver por qué me tomé este mes."',
        meText: 'Tranquila Cami, ya vas a ver por qué me tomé este mes en serio.',
        replies: [{ sender: 'Cami', text: 'Me encanta escucharte así de seguro, Fede ✨' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 4, -50, 100);
          state.stats.confianza = clampVal(state.stats.confianza + 3, 0, 100);
          addNPCMemory('cami', 'Mostró seguridad sobre su transformación.', state);
        }
      }
    ]
  },
  24: {
    id: 'cami_day24',
    title: 'Cami • Promo 2016',
    sub: 'En línea',
    getInitialMessages(state) {
      if ((state.glowUp || 0) >= 45) {
        return [
          { sender: 'Cami', text: 'Fede 👀 Gonza y Don Tito me contaron que te cruzaron y estás RE cambiado.' },
          { sender: 'Cami', text: '¿En serio me vas a hacer esperar hasta el Día 30 para verte de frente? 😅💛', highlight: true }
        ];
      }
      return [
        { sender: 'Cami', text: 'Che Fede, falta menos de una semana para el Día 30.' },
        { sender: 'Cami', text: '¿Cómo venís con todo este mes? Tengo muchas ganas de verte bien allá 💛', highlight: true }
      ];
    },
    options: [
      {
        label: '🧊 Seco: "Falta poco, el 30 nos vemos directo."',
        meText: 'Falta poco ya, el Día 30 nos vemos directo allá.',
        replies: [{ sender: 'Cami', text: 'Bueno misterioso! Allá nos vemos sin falta.' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity - 1, -50, 100);
          addNPCMemory('cami', 'Mantuvo el misterio hasta el Día 30.', state);
        }
      },
      {
        label: '😂 Humor: "Si te spoileo ahora Gonza me cobra multa por arruinar el estreno jaja"',
        meText: 'Si te muestro ahora Gonza me cobra multa por arruinar el estreno del 30 jajaja.',
        replies: [{ sender: 'Cami', text: 'Jajaja está bien, espero el estreno entonces! ✨' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 3, -50, 100);
          addNPCMemory('cami', 'Bromeó con guardar su cambio para el Día 30.', state);
        }
      },
      {
        label: '💛 Sincero: "Me esforcé un montón este mes, quiero que valga la pena cuando nos veamos."',
        meText: 'Me esforcé un montón este mes, Cami. Quiero llegar sintiéndome bien y mirarte tranquilo cuando nos veamos.',
        replies: [{ sender: 'Cami', text: 'Ya me emociona leerte así, Fede. No faltes por nada 💛' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 5, -50, 100);
          state.relationships.cami.trust = clampVal(state.relationships.cami.trust + 4, 0, 100);
          addNPCMemory('cami', 'Le confesó cuánto se esforzó para verse bien en el reencuentro.', state);
        }
      },
      {
        label: '😏 Seguro: "Solo guardame una silla cerca tuyo el 30. Vas a entender todo."',
        meText: 'Solo guardame un lugar cerca tuyo el Día 30. Cuando me veas entrar vas a entender todo.',
        replies: [{ sender: 'Cami', text: 'Lugar reservado desde ya 👀✨ ¡Qué ganas de verte!' }],
        effect(state) {
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 4, -50, 100);
          state.stats.confianza = clampVal(state.stats.confianza + 3, 0, 100);
          addNPCMemory('cami', 'Le pidió que le guarde un lugar en el reencuentro.', state);
        }
      }
    ]
  }
};


/* ============================================================================
   8. EVENTOS CONTEXTUALES (CON ENCUENTRO DEL GYM + CAMBIO DE HORARIO)
   ============================================================================ */
const EVENT_PRIORITY = {
  STORY_CRITICAL: 100,
  STORY_CONTEXTUAL: 80,
  RELATIONSHIP: 60,
  LOCATION: 40,
  RANDOM: 20
};

const DAILY_EVENTS = [
  {
    id: 'gym_cami_almost_spotted',
    title: '“¿FEDE? ¿SOS VOS?”',
    badge: 'ENCUENTRO INESPERADO',
    priority: EVENT_PRIORITY.STORY_CRITICAL,
    once: true,
    canTrigger(state) {
      if (state.triggeredEvents.gym_cami_almost_spotted) return false;
      if (state.location !== 'gimnasio') return false;
      if (state.day < 7 || state.day > 24) return false;
      if (TIME_SLOTS[state.timeOfDayIndex] !== 'Tarde') return false;
      if (state.glowUp >= 68) return false;
      return true;
    },
    renderVisual() {
      return `
        <div class="event-portrait">${renderFedeSVG(gameState.appearance, 'action', gameState.physique)}</div>
        <div style="font-size:20px; font-weight:900; color:#dc2626;">⚡👀</div>
        <div class="event-portrait">${renderNPCSVG('cami')}</div>
      `;
    },
    getStory() {
      return `Fede va al gimnasio presencialmente por la tarde. Mientras intenta terminar su serie, transpirado, con la cara roja y todavía lejos de su mejor forma, escucha una voz conocida a pocos metros:\n\nCHICA (CAMI): “¿Fede?”\n\nFede se queda helado. Se da vuelta apenitas de reojo: ¡es Cami!\n\nCAMI: “¿Fede? ¿Sos vos?”\n\nFede entra en pánico interno: no puede dejar que lo vea así como está todavía.`;
    },
    choices: [
      {
        label: 'A • Hacerse el que no escuchó, bajar la gorra/mirada y cambiar al horario de MAÑANA',
        styleClass: 'choice-a',
        resolve(state) {
          state.flags.camiAlmostRecognizedAtGym = true;
          state.flags.camiStoppedGoingSameGym = true;
          state.relationships.cami.suspicion += 1;
          addNPCMemory('cami', 'Vio a alguien muy parecido a Fede en el gym de tarde, pero no se dio vuelta.', state);
          state.routines.gymShift = 'Mañana';
          state.flags.changedGymShiftToMorning = true;
          state.location = 'casa';
          return {
            speaker: 'FEDE',
            speech: '“Qué raro... debo estar equivocada”, dice Cami y sigue. Fede sale tranquilo a casa respirando agitado: “¡Casi me infarto! Desde mañana vengo al horario de la MAÑANA así no me cruza.”',
            summary: 'CONSECUENCIA EN EL MUNDO:\n• Cami se fue dudando (+1 Sospecha) y ya no coincide con vos en el gym.\n• Volviste a Casa y tu horario del Gym pasó a TURNO MAÑANA.\n• Podés cruzarla en la Cafetería (viernes a la noche desde el Día 18 o con invitación al café) y el gran encuentro es el Día 30.'
          };
        }
      },
      {
        label: 'B • Girarse, secarse el sudor y saludarla de frente',
        styleClass: 'choice-b',
        resolve(state) {
          state.flags.camiRecognizedEarly = true;
          state.relationships.cami.affinity = clampVal(state.relationships.cami.affinity + 7, -50, 100);
          state.relationships.cami.trust = clampVal(state.relationships.cami.trust + 8, 0, 100);
          state.stats.confianza = clampVal(state.stats.confianza + 5, 0, 100);
          addNPCMemory('cami', 'Se cruzó con Fede entrenando en el gym y admiró que le pusiera el pecho.', state);
          return {
            speaker: 'CAMI',
            speech: '“¡Sí eras vos! Qué bueno verte metiéndole pila, Fede. Nos vemos por acá.”',
            summary: 'CONSECUENCIA EN EL MUNDO:\n• Cami reconoció a Fede antes de tiempo.\n• +5 Confianza, +7 Afinidad y +8 Confianza con Cami.'
          };
        }
      },
      {
        label: 'C • Cortar la serie, irse rápido a casa y pasarse al horario de MAÑANA',
        styleClass: 'choice-c',
        resolve(state) {
          state.flags.camiAlmostRecognizedAtGym = true;
          state.flags.camiStoppedGoingSameGym = true;
          state.relationships.cami.suspicion += 2;
          state.routines.gymShift = 'Mañana';
          state.flags.changedGymShiftToMorning = true;
          state.location = 'casa';
          addNPCMemory('cami', 'Vio a alguien salir apurado del gym cuando lo llamó Fede.', state);
          return {
            speaker: 'FEDE',
            speech: 'Agarró el bolso y salió sin mirar atrás. “Listo, de ahora en más entreno de mañana o de noche, ni loco me arruino la sorpresa.”',
            summary: 'CONSECUENCIA EN EL MUNDO:\n• Escapaste rápido a Casa (+2 Sospecha en Cami) y ya no coincide con vos en el gym.\n• Cambiaste tu horario del Gym a MAÑANA para entrenar tranquilo.\n• Podés cruzarla en la Cafetería (viernes a la noche desde el Día 18 o con invitación al café) y el gran encuentro es el Día 30.'
          };
        }
      }
    ]
  },
  {
    id: 'barber_don_tito_comment',
    title: 'EL OJO DE DON TITO',
    badge: 'BARBERÍA',
    priority: EVENT_PRIORITY.LOCATION,
    once: true,
    canTrigger(state) {
      return !state.triggeredEvents.barber_don_tito_comment && state.location === 'peluqueria' && state.day >= 12;
    },
    renderVisual() {
      return `
        <div class="event-portrait">${renderFedeSVG(gameState.appearance, 'confident', gameState.physique)}</div>
        <div class="event-portrait">${renderNPCSVG('barbero')}</div>
      `;
    },
    getStory() {
      return `Don Tito frena la tijera un segundo y te mira de arriba abajo por el espejo:\n\nDON TITO: “Fede... ¿vos sos el mismo pibe que entró acá con esa barba de náufrago hace unas semanas? Qué diferencia, hermano.”`;
    },
    choices: [
      {
        label: 'A • Agradecerle y charlar sobre el cambio',
        styleClass: 'choice-a',
        resolve(state) {
          state.stats.confianza = clampVal(state.stats.confianza + 4, 0, 100);
          state.relationships.barbero.affinity = clampVal(state.relationships.barbero.affinity + 8, -50, 100);
          addNPCMemory('barbero', 'Charló con orgullo sobre su cambio desde el primer día.', state);
          return {
            speaker: 'DON TITO',
            speech: '“Cuando uno se empieza a cuidar, se le nota hasta en cómo camina. ¡Acá tenés precio amigo siempre!”',
            summary: '+4 Confianza • Don Tito ahora te aplica tarifa de amigo ($20 el corte).'
          };
        }
      },
      {
        label: 'B • Reírse: “Todavía falta, Don Tito”',
        styleClass: 'choice-b',
        resolve(state) {
          state.stats.constancia = clampVal(state.stats.constancia + 4, 0, 100);
          state.relationships.barbero.trust = clampVal(state.relationships.barbero.trust + 6, 0, 100);
          addNPCMemory('barbero', 'Mostró humildad y constancia en la barbería.', state);
          return {
            speaker: 'DON TITO',
            speech: '“Esa es la actitud. Sin creérsela, pero sin frenar.”',
            summary: '+4 Constancia • +6 Confianza con Don Tito.'
          };
        }
      }
    ]
  },
  {
    id: 'barber_friend_gift',
    title: 'DETALLE DE AMIGO',
    badge: 'BENEFICIO POR AMISTAD',
    priority: EVENT_PRIORITY.RELATIONSHIP,
    once: true,
    canTrigger(state) {
      return !state.triggeredEvents.barber_friend_gift && state.location === 'peluqueria' && hasBarberFriendPerk(state);
    },
    renderVisual() {
      return `
        <div class="event-portrait">${renderFedeSVG(gameState.appearance, 'happy', gameState.physique)}</div>
        <div class="event-portrait">${renderNPCSVG('barbero')}</div>
      `;
    },
    getStory() {
      return `Don Tito te sonríe apenas cruzás la puerta:\n\nDON TITO: “¡Fede querido! Mirá, me sobró un frasquito nuevo de tónico facial y cera mate de primera. Llevátelo, va de regalo por la buena onda de siempre.”`;
    },
    choices: [
      {
        label: 'A • Aceptar agradecido el regalo de Don Tito',
        styleClass: 'choice-a',
        resolve(state) {
          state.stats.estilo = clampVal(state.stats.estilo + 4, 0, 100);
          state.stats.higiene = clampVal(state.stats.higiene + 4, 0, 100);
          state.glowUp = clampVal(state.glowUp + 2, 0, 100);
          addNPCMemory('barbero', 'Le regaló tónico y cera por ser buen amigo.', state);
          return {
            speaker: 'DON TITO',
            speech: '“¡Para eso están los amigos del barrio, campeón!”',
            summary: 'BENEFICIO POR AMISTAD:\n+4 Estilo • +4 Higiene • +2% Glow Up gratis.'
          };
        }
      }
    ]
  },
  {
    id: 'store_shirt_fit_check',
    title: 'EL PROBADOR NO MIENTE',
    badge: 'TIENDA',
    priority: EVENT_PRIORITY.LOCATION,
    once: true,
    canTrigger(state) {
      return !state.triggeredEvents.store_shirt_fit_check && state.location === 'tienda_ropa' && state.day >= 11;
    },
    renderVisual() {
      return `<div style="width:105px; height:130px;">${renderFedeSVG(gameState.appearance, 'idle', gameState.physique)}</div>`;
    },
    getStory() {
      const stillHeavy = gameState.physique.bodyFat > 55 && gameState.physique.muscleMass < 28;
      return stillHeavy
        ? `Fede entra al probador con una remera entallada. Se mira de perfil: todavía tira un poco en el abdomen y los hombros caen hacia adelante. No es mágico, pero ahora sabe exactamente en qué trabajar.`
        : `Fede entra al probador con una remera de corte limpio. Se mira de perfil y nota algo nuevo: los hombros calzan mejor y la caída en el torso es completamente distinta.`;
    },
    choices: [
      {
        label: 'A • Tomarlo como motivación real',
        styleClass: 'choice-a',
        resolve(state) {
          state.stats.constancia = clampVal(state.stats.constancia + 4, 0, 100);
          state.stats.estilo = clampVal(state.stats.estilo + 3, 0, 100);
          return {
            speaker: 'FEDE',
            speech: '“El espejo dice la verdad, y hoy me gusta hacia dónde vamos.”',
            summary: '+4 Constancia • +3 Estilo.'
          };
        }
      }
    ]
  },
  {
    id: 'park_lucas_run',
    title: '¿ESE ES FEDE?',
    badge: 'PARQUE',
    priority: EVENT_PRIORITY.RELATIONSHIP,
    once: true,
    canTrigger(state) {
      return !state.triggeredEvents.park_lucas_run && state.location === 'parque' && getPresentNPCs(state).includes('lucas') && state.day >= 10;
    },
    renderVisual() {
      return `
        <div class="event-portrait">${renderFedeSVG(gameState.appearance, 'action', gameState.physique)}</div>
        <div class="event-portrait">${renderNPCSVG('lucas')}</div>
      `;
    },
    getStory() {
      return `Lucas viene trotando por el sendero del parque, te cruza, sigue dos pasos y frena mirando hacia atrás:\n\nLUCAS: “¡Pará! ¿Fede? Casi paso de largo, hermano. Te ves re distinto.”`;
    },
    choices: [
      {
        label: 'A • Compartir un rato de caminata con Lucas',
        styleClass: 'choice-a',
        resolve(state) {
          state.relationships.lucas.affinity = clampVal(state.relationships.lucas.affinity + 8, -50, 100);
          state.stats.social = clampVal(state.stats.social + 4, 0, 100);
          addNPCMemory('lucas', 'Se sorprendió al verlo activo en el parque y caminaron juntos.', state);
          return {
            speaker: 'LUCAS',
            speech: '“Qué bueno que saliste de la cueva, loco. Nos vemos en el reencuentro.”',
            summary: '+8 Afinidad con Lucas • +4 Social.'
          };
        }
      }
    ]
  },
  {
    id: 'cafe_gonza_talk',
    title: 'CHARLA EN EL CAFÉ',
    badge: 'CAFETERÍA',
    priority: EVENT_PRIORITY.RELATIONSHIP,
    once: true,
    canTrigger(state) {
      return !state.triggeredEvents.cafe_gonza_talk && state.location === 'cafeteria' && getPresentNPCs(state).includes('gonza');
    },
    renderVisual() {
      return `
        <div class="event-portrait">${renderFedeSVG(gameState.appearance, 'confident', gameState.physique)}</div>
        <div class="event-portrait">${renderNPCSVG('gonza')}</div>
      `;
    },
    getStory() {
      return `Gonza levanta su taza desde una mesa del rincón y te hace seña:\n\nGONZA: “¡Vení! Hermano, hace un mes no salías ni de tu pieza y mirate ahora.”`;
    },
    choices: [
      {
        label: 'A • Sentarse y contarle cómo venís llevando los 30 días',
        styleClass: 'choice-a',
        resolve(state) {
          state.relationships.gonza.affinity = clampVal(state.relationships.gonza.affinity + 8, -50, 100);
          state.relationships.gonza.trust = clampVal(state.relationships.gonza.trust + 6, 0, 100);
          state.stats.social = clampVal(state.stats.social + 5, 0, 100);
          addNPCMemory('gonza', 'Charlaron en la cafetería sobre cómo Fede salió de su encierro.', state);
          return {
            speaker: 'GONZA',
            speech: '“Me alegra un montón verte así, Fede. La promo se va a quedar helada.”',
            summary: '+8 Afinidad con Gonza • +5 Social.'
          };
        }
      }
    ]
  },
  {
    id: 'gym_spotter_help',
    title: '¿ME DÁS UNA MANO CON LA BARRA?',
    badge: 'GIMNASIO',
    priority: EVENT_PRIORITY.LOCATION,
    once: true,
    canTrigger(state) {
      return !state.triggeredEvents.gym_spotter_help && state.location === 'gimnasio' && state.physique.strength >= 28;
    },
    renderVisual() {
      return `<div style="width:105px; height:130px;">${renderFedeSVG(gameState.appearance, 'flex', gameState.physique)}</div>`;
    },
    getStory() {
      return `Un chico del turno se acerca respetuoso:\n\n“Che, disculpá, ¿me podés cuidar en la última serie de press?”\n\nPor primera vez, nadie te ve como el novato perdido del primer día.`;
    },
    choices: [
      {
        label: 'A • Ayudarlo con técnica y seguridad',
        styleClass: 'choice-a',
        resolve(state) {
          state.stats.confianza = clampVal(state.stats.confianza + 5, 0, 100);
          state.physique.strength = clampVal(state.physique.strength + 3, 0, 100);
          return {
            speaker: 'FEDE',
            speech: '“Dale, yo te sigo la barra. Tranquilo.”',
            summary: '+5 Confianza • +3 Fuerza.'
          };
        }
      }
    ]
  },
  {
    id: 'first_confident_post',
    title: 'UN PASO A LA VEZ',
    badge: 'INSTA2016 • PRIMER POST',
    priority: EVENT_PRIORITY.STORY_CONTEXTUAL,
    once: true,
    canTrigger(state) {
      return state.day >= 8 && state.phase === 'FREE_TIME' && state.stats.confianza >= 30 && !state.flags.socialPostEventSeen && !(state.socialPosts || []).some(post => post.day === state.day);
    },
    renderVisual() {
      return `<div style="width:105px;height:130px;">${renderFedeSVG(gameState.appearance, 'confident', gameState.physique)}</div><div style="font-size:25px;">📱✨</div>`;
    },
    getStory() {
      return 'Fede mira su perfil de Insta2016. Hace tiempo que no publica nada, pero hoy se siente un poco más orgulloso del esfuerzo que viene haciendo. No necesita mostrar un resultado perfecto: puede compartir una frase honesta, a su ritmo.';
    },
    choices: [
      {
        label: '📱 Publicar: “Volviendo a creer en mí. Un paso a la vez.”',
        styleClass: 'choice-a',
        resolve(state) {
          state.flags.socialPostEventSeen = true;
          createInstagramPost('caption', 'Volviendo a creer en mí. Un paso a la vez.', 'event');
          state.stats.confianza = clampVal(state.stats.confianza + 2, 0, 100);
          state.stats.social = clampVal(state.stats.social + 2, 0, 100);
          return {
            speaker: 'FEDE',
            speech: '“No es una transformación terminada. Es mi primer paso y me hace bien compartirlo.”',
            summary: '📱 Fede publicó su primera frase en Insta2016. Gonza y Lucas reaccionaron con apoyo; su confianza y presencia social crecieron.'
          };
        }
      },
      {
        label: '⏳ Esperar un poco más antes de publicar',
        styleClass: 'choice-b',
        resolve(state) {
          state.flags.socialPostEventSeen = true;
          state.stats.confianza = clampVal(state.stats.confianza + 1, 0, 100);
          return {
            speaker: 'FEDE',
            speech: '“Voy a publicar cuando me nazca. No tengo que apurarme para demostrar nada.”',
            summary: 'Fede decidió esperar y respetar sus tiempos. La app queda disponible cuando quiera compartir algo.'
          };
        }
      }
    ]
  },
  {
    id: 'first_selfie_confidence',
    title: 'DÍA 9 • ¿ME ANIMO A MI PRIMERA FOTO?',
    badge: 'INSTA2016 • DESBLOQUEO DE SELFIES',
    priority: EVENT_PRIORITY.STORY_CRITICAL - 1,
    once: true,
    canTrigger(state) {
      if (state.triggeredEvents.first_selfie_confidence) return false;
      if (state.flags.selfiesUnlocked || state.flags.selfieBreakthroughSeen || state.flags.postedPhoto) return false;
      return state.phase === 'FREE_TIME' && state.day >= 9 && state.day < 30;
    },
    renderVisual() {
      return `<div style="width:105px;height:130px;">${renderFedeSVG(gameState.appearance, 'confident', gameState.physique)}</div><div style="font-size:25px;">📸✨</div>`;
    },
    getStory() {
      const conf = Math.round(gameState.stats?.confianza || 0);
      const quoteLikes = typeof getFedeQuoteLikesTotal === 'function' ? getFedeQuoteLikesTotal(gameState) : 0;
      const likesLine = quoteLikes > 0 ? ` Tus frases ya acumulan ${quoteLikes} Me gusta.` : '';
      if (conf >= 40) {
        return `Día 9. Fede se mira al espejo y nota un cambio claro en su postura y su ánimo (Confianza: ${conf}).${likesLine}\n\nDespués de tantos días y pasos chicos, hoy se abre la posibilidad de subir su primera foto en Insta2016.\n\n(Elijas lo que elijas, las selfies quedan desbloqueadas a partir de hoy.)`;
      }
      return `Día 9. Fede se mira al espejo todavía con algunas dudas (Confianza: ${conf}),${likesLine || ' sintiendo que recién está empezando,'} pero ya dio varios pasos desde el Día 1.\n\nHoy es decisión tuya: podés animarte a subir una primera foto igual —y las reacciones van a reflejar cómo llegás hoy— o esperar y seguir con frases.\n\n(Elijas lo que elijas, las selfies quedan desbloqueadas a partir de hoy.)`;
    },
    choices: [
      {
        label: '📸 Sí, animarme y subir mi primera foto ahora',
        styleClass: 'choice-a',
        resolve(state) {
          const conf = Math.round(state.stats?.confianza || 0);
          const highConf = conf >= 40;
          state.flags.selfiesUnlocked = true;
          state.flags.selfieBreakthroughSeen = true;
          state.flags.postedPhoto = true;
          state.stats.confianza = clampVal(state.stats.confianza + (highConf ? 6 : 3), 0, 100);
          state.stats.social = clampVal(state.stats.social + (highConf ? 4 : 3), 0, 100);
          if (state.relationships?.cami) {
            state.relationships.cami.affinity = clampVal((state.relationships.cami.affinity || 0) + (highConf ? 2 : 1), -50, 100);
          }
          if (typeof createInstagramPost === 'function') {
            const caption = highConf
              ? 'Primera foto en mucho tiempo. Un paso a la vez 📸'
              : 'Me costó un poco, pero acá estoy dando la cara. Un paso a la vez.';
            createInstagramPost('selfie', caption, 'event', { filter: 'clarendon', pose: highConf ? 'confident' : 'idle' });
          }
          return {
            speaker: 'FEDE',
            speech: highConf
              ? '“Me costó animarme, pero ya no me escondo más. Este soy yo hoy.”'
              : '“Todavía me da algo de cosa, pero igual me animé. Es un avance.”',
            summary: highConf
              ? '📸 ¡Primera foto subida con buena confianza!\n• Selfies desbloqueadas permanentemente.\n• +6 Confianza • +4 Social • +2 Afinidad con Cami.\n• Los comentarios en Insta2016 ya reflejan tu seguridad.'
              : '📸 ¡Te animaste a subir tu primera foto aunque todavía estés tomando ritmo!\n• Selfies desbloqueadas permanentemente.\n• +3 Confianza • +3 Social • +1 Afinidad con Cami.\n• Los comentarios en Insta2016 se adaptan a tu confianza actual.'
          };
        }
      },
      {
        label: '💬 Hoy no, pero dejar desbloqueadas las selfies',
        styleClass: 'choice-b',
        resolve(state) {
          state.flags.selfiesUnlocked = true;
          state.flags.selfieBreakthroughSeen = true;
          state.stats.confianza = clampVal(state.stats.confianza + 2, 0, 100);
          state.stats.constancia = clampVal(state.stats.constancia + 2, 0, 100);
          return {
            speaker: 'FEDE',
            speech: '“No hace falta apurarse. Saber que ya puedo subir una foto cuando quiera me alcanza.”',
            summary: '✨ Decidiste no subir foto hoy.\n• Selfies desbloqueadas permanentemente en Insta2016 (podés subir una cuando quieras).\n• +2 Confianza • +2 Constancia.\n• Si llegás al Día 30 sin subir selfies (y sin que Cami te reconozca antes), ganás el logro 🕶️ Misterioso.'
          };
        }
      }
    ]
  }
];


/* ============================================================================
   10. EPISODIOS DE 30 DÍAS (CON ITEMS EN INVENTARIO Y COHERENCIA)
   ============================================================================ */
const EPISODES = [
  {
    day: 1, title: "DÍA 1 — EL MENSAJE QUE LO CAMBIÓ TODO", scene: "bedroom", speaker: "FEDE",
    speech: "Che... ¿qué es todo ese ruido en el grupo de WhatsApp?",
    narrative: "Son las 10:30 AM. La habitación de Fede parece una zona arqueológica: cajas de pizza abiertas, platos viejos, ropa por el suelo, latas, una ventana cerrada y varias moscas patrullando los restos del delivery. El teléfono vibra sin parar. Años atrás Fede entrenaba con disciplina y hasta armaba rutinas para sus amigos; después dejó el gimnasio y se fue dejando estar. La invitación al asado en 30 días le recuerda que esa base no desapareció: su memoria muscular sigue ahí, esperando que vuelva a ponerse en marcha.",
    cinematicIntro: "DAY1_WHATSAPP",
    choiceA: {
      label: "Ducharse ya y arrancar el plan", icon: "shower", actionScene: "bathroom",
      actionText: "🚿 Fede abre la ducha fría y espabila de golpe...", fxType: "bubbles",
      glowDelta: 4, moneyDelta: 0, energyDelta: -6,
      statsDelta: { higiene: 6, constancia: 3 },
      physiquePatch: { fatigue: -6, recovery: 4, endurance: 2 },
      appearancePatch: { skinState: "oily", expression: "neutral" },
      resultText: "El agua fresca le sacó la modorra. Todavía queda un largo camino, pero dio el primer paso real."
    },
    choiceB: {
      label: "Quedarse en shock scrolleando memes", icon: "phone_bed", actionScene: "bedroom",
      actionText: "📱 Fede se tapa con la frazada mirando fotos viejas...", fxType: "none",
      glowDelta: 0, moneyDelta: 0, energyDelta: -8,
      statsDelta: { confianza: -2, constancia: -2 },
      physiquePatch: { fatigue: 6 },
      appearancePatch: { expression: "shocked" },
      resultText: "Pasaron tres horas volando y Fede sigue en pijama. Al menos ya asumió que Cami y la banda lo esperan en el asado."
    }
  },
  {
    day: 2, title: "DÍA 2 — EL ESPEJO NO MIENTE", scene: "bathroom", speaker: "FEDE",
    speech: "Ok... llevamos meses viviendo a base de delivery y trasnoches.",
    narrative: "Fede se mira frente al espejo del baño con luz de día. Es hora de definir la prioridad de esta primera semana.",
    choiceA: {
      label: "Priorizar rutina y orden diario", icon: "mirror_plan", actionScene: "bathroom",
      actionText: "📝 Fede anota horarios de sueño, agua y hábitos...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: 0, energyDelta: -5,
      statsDelta: { constancia: 6, higiene: 2 },
      physiquePatch: { endurance: 2 },
      flagPatch: { goalFocus: "habits" }, appearancePatch: { expression: "neutral" },
      resultText: "Tener una hoja de ruta clara le baja la ansiedad. No busca magia, busca constancia."
    },
    choiceB: {
      label: "Enfocarse primero en imagen y presencia", icon: "outfit_shirt", actionScene: "bedroom",
      actionText: "👕 Fede revisa qué ropa zafa y qué hay que jubilar...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: 0, energyDelta: -5,
      statsDelta: { estilo: 6, confianza: 4, constancia: 2 },
      flagPatch: { goalFocus: "style" }, appearancePatch: { expression: "neutral" },
      resultText: "Fede identifica rápido qué detalles visuales lo están tirando para abajo."
    }
  },
  {
    day: 3, title: "DÍA 3 — OPERACIÓN CUARTO Y CUEVA", scene: "bedroom", speaker: "FEDE",
    speech: "No puedo construir una mejor versión viviendo adentro de una caja de pizza.",
    narrative: "Fede decide ordenar de una vez su ambiente. Además, hoy se habilita la Farmacia & Cuidado del barrio.",
    choiceA: {
      label: "LIMPIEZA PROFUNDA: sacar todo el desastre", icon: "clean_room", actionScene: "bedroom",
      actionText: "🧹 Fede se arremanga: bolsas, cajas de pizza, platos, ropa y escritorio... ¡todo afuera!", fxType: "sparkles",
      glowDelta: 4, moneyDelta: 20, energyDelta: -12,
      statsDelta: { higiene: 5, constancia: 4 },
      physiquePatch: { bodyFat: -2, endurance: 2, fatigue: 6 },
      roomPatch: { roomCleanliness: 3, trashLevel: 0, bedState: "made", deskState: "organized", lightingState: "cave_blue", fliesLevel: 1, odorLevel: 3, dustLevel: 1, laundryLevel: 2, cleaningApproach: "deep", windowState: "closed", windowDecisionDone: false },
      flagPatch: { roomCleaned: true },
      dynamicKey: "room_clean_check",
      resultText: "¡La limpieza profunda fue un éxito! Desaparecieron las cajas, la basura y el caos principal. Pero la ventana sigue cerrada: el aire está pesado y todavía queda decidir qué hacer con la ventilación. Vendió latas y chatarra por $20."
    },
    choiceB: {
      label: "LIMPIEZA SUPERFICIAL: juntar lo más visible", icon: "phone_bed", actionScene: "bedroom",
      actionText: "🗑️ Fede llena una bolsa con lo que está a la vista, pero no se mete con la cama ni el escritorio...", fxType: "none",
      glowDelta: 1, moneyDelta: 0, energyDelta: -5,
      statsDelta: { higiene: 2, constancia: -1 },
      roomPatch: { roomCleanliness: 1, trashLevel: 1, bedState: "messy", deskState: "cluttered", lightingState: "cave_blue", fliesLevel: 4, odorLevel: 5, dustLevel: 4, laundryLevel: 4, cleaningApproach: "surface", windowState: "closed", windowDecisionDone: false },
      resultText: "Algo de espacio se liberó, pero quedaron ropa, platos, polvo y un escritorio imposible. La ventana sigue cerrada y el ambiente continúa pesado."
    }
  },
  {
    day: 4, title: "DÍA 4 — OPERACIÓN PIEL", scene: "bathroom", speaker: "FEDE",
    speech: "Mi cara brilla más que la pantalla del celular a las 3 AM.",
    narrative: "Fede busca algo sencillo para cuidar su piel sin gastar una fortuna ni complicarse de más.",
    choiceA: {
      label: "Limpiador facial + hidratante diario ($25)", icon: "skincare", actionScene: "bathroom",
      actionText: "🧴 Fede lava su rostro con agua tibia y aplica crema...", fxType: "bubbles",
      glowDelta: 3, moneyDelta: -25, energyDelta: -4,
      statsDelta: { higiene: 6, estilo: 3, constancia: 3 },
      itemPatch: ['skincare_kit'],
      flagPatch: { skincareStarted: true }, appearancePatch: { skinState: "oily" },
      resultText: "Gastó $25 en el Kit Cuidado Facial. La piel se siente fresca y menos irritada."
    },
    choiceB: {
      label: "Lavarse solo con jabón común rápido", icon: "shower", actionScene: "bathroom",
      actionText: "🧼 Lavado rápido de 10 segundos y a otra cosa...", fxType: "bubbles",
      glowDelta: 1, moneyDelta: 0, energyDelta: -2,
      statsDelta: { higiene: 2 },
      resultText: "Zafa para salir del paso, aunque deja la piel un poco tirante."
    }
  },
  {
    day: 5, title: "DÍA 5 — EL BARBERO DEL BARRIO", scene: "barber", speaker: "DON TITO",
    speech: "Decime la verdad campeón, ¿hace cuánto no pasás por acá?",
    narrative: "Barbería de Don Tito desbloqueada. El pelo grasoso y la barba despareja piden auxilio.",
    choiceA: {
      label: "Corte degradé prolijo + perfilar barba ($45)", icon: "barber_cut", actionScene: "barber",
      actionText: "✂️ Tijera, máquina y prolijidad total en el espejo...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: -45, energyDelta: -5,
      statsDelta: { estilo: 7, higiene: 5, confianza: 4 },
      flagPatch: { haircutStyle: "fade" },
      appearancePatch: { hairState: "fade", beardState: "trimmed", expression: "happy" },
      resultText: "¡Primer cambio visual fuerte! El rostro de Fede se ve mucho más despejado y prolijo."
    },
    choiceB: {
      label: "Emprolijar puntas y afeitar ($30)", icon: "mirror_plan", actionScene: "barber",
      actionText: "🪒 Un recorte conservador y afeitado clásico...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: -30, energyDelta: -4,
      statsDelta: { higiene: 6, estilo: 4, confianza: 3 },
      flagPatch: { haircutStyle: "combed" },
      appearancePatch: { hairState: "combed", beardState: "clean", expression: "happy" },
      resultText: "Mucho más limpio y presentable. Fede sale de la barbería sintiéndose renovado."
    }
  },
  {
    day: 6, title: "DÍA 6 — DOMAR EL PEINADO", scene: "bathroom", speaker: "FEDE",
    speech: "Ayer quedó genial en la barbería, ahora tengo que lograr hacerlo yo.",
    narrative: "Fede intenta peinarse solo por la mañana antes de arrancar su jornada.",
    choiceA: {
      label: "Usar cera mate y peinar con paciencia ($20)", icon: "mirror_plan", actionScene: "bathroom",
      actionText: "💇‍♂️ Moldeando el cabello con técnica y sin apuro...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: -20, energyDelta: -5,
      statsDelta: { estilo: 5, constancia: 3, confianza: 2 },
      dynamicKey: "hair_style",
      resultText: "¡Le agarró la mano! Ya no depende de que lo peine el barbero."
    },
    choiceB: {
      label: "Mojarse con agua y salir despeinado", icon: "shower", actionScene: "bathroom",
      actionText: "💧 Un poco de agua de la canilla y listo...", fxType: "bubbles",
      glowDelta: 1, moneyDelta: 0, energyDelta: -2,
      statsDelta: { estilo: -1, constancia: 1 },
      resultText: "A los veinte minutos el pelo volvió a hacer lo que quiso."
    }
  },
  {
    day: 7, title: "DÍA 7 — PRIMER DÍA DE MOVIMIENTO", scene: "gym", speaker: "FEDE",
    speech: "Bueno... quizá debería empezar a moverme en serio.",
    narrative: "¡GIMNASIO DESBLOQUEADO! Fede da su primer paso físico real. Desde hoy podés ir presencialmente al Gym en Tiempo Libre.",
    choiceA: {
      label: "Anotarse al gym + charla con Coach Nico", icon: "gym_weights", actionScene: "gym",
      actionText: "💪 Primeros ejercicios guiados y charlando en el gym...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: 0, energyDelta: -14,
      statsDelta: { constancia: 5, social: 4 },
      physiquePatch: { strength: 5, muscleMass: 4, endurance: 5, bodyFat: -4, fatigue: 10 },
      flagPatch: { workoutStarted: true, socialInitiative: true },
      appearancePatch: { shoulderPosture: "neutral" },
      resultText: "Terminó cansado pero feliz. El gimnasio quedó desbloqueado para entrenar presencialmente cuando quieras."
    },
    choiceB: {
      label: "Rutina de fuerza en casa con auriculares", icon: "gym_weights", actionScene: "bedroom",
      actionText: "🔥 Flexiones, sentadillas y transpiración en casa...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: 0, energyDelta: -13,
      statsDelta: { constancia: 6, confianza: 2 },
      physiquePatch: { strength: 6, muscleMass: 4, legsDev: 4, endurance: 4, bodyFat: -3, fatigue: 8 },
      flagPatch: { workoutStarted: true },
      resultText: "Buen esfuerzo físico en solitario. Además el gimnasio del barrio ya quedó habilitado para cuando vayas."
    }
  },
  {
    day: 8, title: "DÍA 8 — AIRE LIBRE O CUEVA", scene: "park", speaker: "FEDE",
    speech: "Llevo una semana cumpliendo. El Parque Central está ahí nomás.",
    narrative: "PARQUE CENTRAL DESBLOQUEADO. Fede tiene el día para elegir cómo recargar baterías.",
    choiceA: {
      label: "Caminata de 45 min en el parque con música", icon: "walk_park", actionScene: "park",
      actionText: "🚶‍♂️ Caminando a buen ritmo bajo el sol...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: 0, energyDelta: -10,
      statsDelta: { constancia: 4, confianza: 3 },
      physiquePatch: { endurance: 7, bodyFat: -4 },
      appearancePatch: { expression: "happy" },
      dynamicKey: "park_face_cap",
      resultText: "El aire libre le despejó la mente, subió su resistencia (más energía máxima) y se le nota el rostro menos hinchado."
    },
    choiceB: {
      label: "Maratón de pantallas hasta la madrugada ($25)", icon: "phone_bed", actionScene: "bedroom",
      actionText: "📺 Un capítulo más... y otro más...", fxType: "none",
      glowDelta: -2, moneyDelta: -25, energyDelta: -14,
      statsDelta: { constancia: -4, higiene: -2 },
      physiquePatch: { fatigue: 16, recovery: -8 },
      appearancePatch: { expression: "tired" },
      resultText: "Gastó $25 en snacks y se acostó tarde. Las ojeras volvieron a hacerse notar."
    }
  },
  {
    day: 9, title: "DÍA 9 — EL PODER DE DORMIR BIEN", scene: "bedroom", speaker: "FEDE",
    speech: "Si sigo durmiendo poco, ninguna crema me va a salvar.",
    narrative: "El cuerpo empieza a sentir las agujetas de los primeros entrenamientos.",
    choiceA: {
      label: "Apagar pantallas y dormir 8 horas", icon: "clean_room", actionScene: "bedroom",
      actionText: "😴 Descanso profundo reparador...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: 0, energyDelta: 22,
      statsDelta: { constancia: 4, higiene: 2 },
      physiquePatch: { endurance: 3 },
      dynamicKey: "sleep_skin",
      flagPatch: { sleepRoutine: true },
      appearancePatch: { expression: "happy" },
      resultText: "Despertó con energía real. Su piel y su mirada se ven mucho más descansadas."
    },
    choiceB: {
      label: "Quedarse chateando hasta las 2 AM", icon: "phone_bed", actionScene: "bedroom",
      actionText: "💬 Respondiendo mensajes a medianoche...", fxType: "none",
      glowDelta: 0, moneyDelta: 0, energyDelta: -10,
      statsDelta: { social: 3, constancia: -2 },
      physiquePatch: { fatigue: 10 },
      resultText: "Se rió un rato en el chat, pero arrancó el día siguiente medio dormido."
    }
  },
  {
    day: 10, title: "DÍA 10 — EL ARMARIO DE LA VERGÜENZA", scene: "bedroom", speaker: "FEDE",
    speech: "Esta remera tiene manchas de hace años...",
    narrative: "Fede abre su ropero y encuentra remeras estiradas y viejas. Hoy también se abre la Tienda de Indumentaria.",
    choiceA: {
      label: "Depurar ropa vieja y dejar prendas limpias listas", icon: "outfit_shirt", actionScene: "bedroom",
      actionText: "👕 Doblando prendas limpias y jubilando trapos viejos...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: 15, energyDelta: -8,
      statsDelta: { estilo: 6, higiene: 4, constancia: 3 },
      itemPatch: ['clean_tee_item'],
      flagPatch: { closetPurged: true },
      appearancePatch: { clothingState: "clean_tee" },
      resultText: "¡Adiós camiseta manchada! Ahora Fede viste prendas limpias que ya quedaron en su vestidor."
    },
    choiceB: {
      label: "Guardar todo y lavar solo una remera", icon: "clean_room", actionScene: "bedroom",
      actionText: "🧺 Lavando lo mínimo indispensable...", fxType: "bubbles",
      glowDelta: 2, moneyDelta: 0, energyDelta: -5,
      statsDelta: { higiene: 3, estilo: 2 },
      itemPatch: ['clean_tee_item'],
      appearancePatch: { clothingState: "clean_tee" },
      resultText: "Al menos hoy lleva ropa limpia, aunque el ropero sigue cargado."
    }
  },
  {
    day: 11, title: "DÍA 11 — PROBANDO ESTILO PROPIO", scene: "store", speaker: "FEDE",
    speech: "No quiero disfrazarme de alguien que no soy, quiero ropa que me quede bien.",
    narrative: "Fede visita la Tienda de Indumentaria para elegir una prenda clave con su dinero.",
    choiceA: {
      label: "Camisa casual oscura de buen corte ($60)", icon: "outfit_shirt", actionScene: "store",
      actionText: "🪞 Probándose camisas frente al espejo...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: -60, energyDelta: -6,
      statsDelta: { estilo: 7, confianza: 5 },
      itemPatch: ['casual_shirt_item'],
      appearancePatch: { clothingState: "casual_shirt", expression: "confident" },
      resultText: "¡Tremendo salto! La camisa oscura ya quedó en tu vestidor y mejora tu presencia al instante."
    },
    choiceB: {
      label: "Remera básica lisa de buena calidad ($35)", icon: "sneakers", actionScene: "store",
      actionText: "👕 Eligiendo colores neutros que combinan con todo...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: -35, energyDelta: -5,
      statsDelta: { estilo: 5, confianza: 3, constancia: 2 },
      itemPatch: ['clean_tee_item'],
      appearancePatch: { clothingState: "clean_tee" },
      resultText: "Sencillo, prolijo y cómodo. Fede empieza a entender qué le favorece."
    }
  },
  {
    day: 12, title: "DÍA 12 — ZAPATILLAS Y DETALLES", scene: "store", speaker: "FEDE",
    speech: "Dicen que la gente siempre mira las zapatillas primero.",
    narrative: "Las zapatillas desgastadas de Fede piden cambio. También evalúa sus lentes.",
    choiceA: {
      label: "Zapatillas urbanas limpias + probar lentes de contacto ($70)", icon: "sneakers", actionScene: "store",
      actionText: "👟 Estrenando calzado impecable y probando lentes de contacto...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: -70, energyDelta: -6,
      statsDelta: { estilo: 7, confianza: 6 },
      itemPatch: ['clean_sneakers_item'],
      flagPatch: { contactsAdopted: true },
      appearancePatch: { shoeState: "clean_sneakers", glasses: false },
      resultText: "¡Cambio claro en su expresión! Con zapatillas blancas en el vestidor y sin lentes gruesos se ve renovado."
    },
    choiceB: {
      label: "Limpiar a fondo las zapas y conservar gafas ($20)", icon: "skincare", actionScene: "bathroom",
      actionText: "🧽 Cepillando suelas y dejando todo impecable...", fxType: "bubbles",
      glowDelta: 2, moneyDelta: -20, energyDelta: -5,
      statsDelta: { higiene: 5, estilo: 3, constancia: 3 },
      itemPatch: ['clean_sneakers_item'],
      appearancePatch: { shoeState: "clean_sneakers", glasses: true },
      resultText: "Conservar sus gafas con buena actitud y calzado limpio también tiene su sello propio."
    }
  },
  {
    day: 13, title: "DÍA 13 — COMER CON CABEZA", scene: "cafe", speaker: "FEDE",
    speech: "Cero dietas extremas: comida real, agua y equilibrio.",
    narrative: "CAFETERÍA DEL BARRIO DESBLOQUEADA. Llega la hora de comer y Fede tiene hambre tras entrenar.",
    choiceA: {
      label: "Plato casero equilibrado + agua ($25)", icon: "healthy_food", actionScene: "cafe",
      actionText: "🥗 Disfrutando comida rica y nutritiva...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: -25, energyDelta: 12,
      statsDelta: { constancia: 5, higiene: 2 },
      physiquePatch: { bodyFat: -4, muscleMass: 3, endurance: 3, recovery: 8 },
      flagPatch: { nutritionImproved: true },
      appearancePatch: { skinState: "clean" },
      resultText: "Se siente liviano, con energía estable y sin pesadez."
    },
    choiceB: {
      label: "Combo doble rápido 'por hoy' ($30)", icon: "phone_bed", actionScene: "cafe",
      actionText: "🍔 Comiendo rápido y pesado...", fxType: "none",
      glowDelta: -1, moneyDelta: -30, energyDelta: -6,
      statsDelta: { constancia: -3 },
      physiquePatch: { bodyFat: 2, fatigue: 7 },
      resultText: "Estaba rico, pero le dio pesadez el resto de la tarde."
    }
  },
  {
    day: 14, title: "DÍA 14 — CAMBIO DE ACTITUD", scene: "park", speaker: "MARCOS",
    speech: "¡Ey Fede! ¿Cómo andás tanto tiempo?",
    narrative: "Fede se cruza en el parque con Marcos, un compañero de la promo que no veía hace tiempo.",
    choiceA: {
      label: "Saludar con seguridad y charlar 10 minutos", icon: "chat_cami", actionScene: "park",
      actionText: "🗣️ Charlando relajado y con una sonrisa genuina...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: 0, energyDelta: -6,
      statsDelta: { social: 7, confianza: 6 },
      dynamicKey: "social_reaction",
      relationshipPatch: { groupBond: 2 },
      appearancePatch: { shoulderPosture: "upright", expression: "confident" },
      resultText: "Terminó la charla con buena energía y más confianza."
    },
    choiceB: {
      label: "Saludo rápido con la mano y seguir caminando", icon: "walk_park", actionScene: "park",
      actionText: "👋 Un saludo cordial pero breve...", fxType: "none",
      glowDelta: 1, moneyDelta: 0, energyDelta: -2,
      statsDelta: { social: 2, confianza: 1 },
      resultText: "Saludo cordial y siguió su camino sin sobresaltos."
    }
  },
  {
    day: 15, title: "DÍA 15 — MITAD DEL CAMINO", scene: "bedroom", speaker: "FEDE",
    speech: "Quince días... ya no soy el mismo que arrancó encerrado a oscuras.",
    narrative: "Llegamos a la mitad de los 30 días. Fede observa su evolución real hasta hoy.",
    cinematicPost: "DAY15_COMPARE",
    choiceA: {
      label: "Hacer balance y reforzar los hábitos clave", icon: "mirror_plan", actionScene: "bedroom",
      actionText: "⚡ Revisando progreso y ajustando la segunda mitad...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: 30, energyDelta: -8,
      statsDelta: { constancia: 6, confianza: 5 },
      physiquePatch: { strength: 6, muscleMass: 5, endurance: 4, postureScore: 10 },
      appearancePatch: { expression: "confident" },
      resultText: "Su postura y presencia ya muestran un cambio real según tu entrenamiento. Además cobró $30 por un trabajo hecho desde la PC."
    },
    choiceB: {
      label: "Tomarse la mañana libre para descansar la mente", icon: "clean_room", actionScene: "bedroom",
      actionText: "🎧 Escuchando música tranquilo en su cuarto...", fxType: "sparkles",
      glowDelta: 2, moneyDelta: 0, energyDelta: 16,
      statsDelta: { confianza: 2 },
      physiquePatch: { recovery: 12, fatigue: -10, endurance: 2 },
      resultText: "Un respiro saludable para no quemarse antes de la recta final."
    }
  },
  {
    day: 16, title: "DÍA 16 — LA PRIMERA FOTO", scene: "park", speaker: "FEDE",
    speech: "Hace mucho que no subo una foto mía...",
    narrative: "Con buena luz natural en el parque, Fede saca su teléfono. Hoy también abre el Centro Comercial.",
    choiceA: {
      label: "Sacarse una foto natural y subirla", icon: "chat_cami", actionScene: "park",
      actionText: "📸 ¡Click! Foto espontánea con buena luz...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: 0, energyDelta: -5,
      statsDelta: { confianza: 7, social: 6 },
      flagPatch: { postedPhoto: true, selfiesUnlocked: true, selfieBreakthroughSeen: true },
      relationshipPatch: { camiAffinity: 2, groupBond: 2 },
      resultText: "¡Varios compañeros reaccionaron! Incluso Cami dejó un comentario buena onda."
    },
    choiceB: {
      label: "Guardarla solo para él en su galería", icon: "mirror_plan", actionScene: "park",
      actionText: "📱 Mirando la foto con orgullo personal...", fxType: "sparkles",
      glowDelta: 2, moneyDelta: 0, energyDelta: -3,
      statsDelta: { confianza: 4, constancia: 2 },
      flagPatch: { selfiesUnlocked: true, selfieBreakthroughSeen: true },
      resultText: "No necesita aprobación externa para notar cuánto mejoró. Selfies desbloqueadas en Insta2016 para cuando quiera."
    }
  },
  {
    day: 17, title: "DÍA 17 — DETALLES QUE SUMAN", scene: "bathroom", speaker: "FEDE",
    speech: "Cejas prolijas, fragancia suave, manos limpias. Los detalles silenciosos.",
    narrative: "Fede dedica tiempo al cuidado personal fino.",
    choiceA: {
      label: "Rutina completa de detalles y fragancia ($30)", icon: "skincare", actionScene: "bathroom",
      actionText: "✨ Cuidado personal completo y perfume suave...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: -30, energyDelta: -5,
      statsDelta: { higiene: 7, estilo: 5, confianza: 3 },
      appearancePatch: { skinState: "glow" },
      resultText: "La piel tiene un brillo saludable y Fede transmite limpieza y dedicación."
    },
    choiceB: {
      label: "Aseo básico rápido y seguir", icon: "shower", actionScene: "bathroom",
      actionText: "🚿 Ducha rápida y listo...", fxType: "bubbles",
      glowDelta: 2, moneyDelta: 0, energyDelta: -3,
      statsDelta: { higiene: 4 },
      resultText: "Mantiene la base limpia sin perder tiempo."
    }
  },
  {
    day: 18, title: "DÍA 18 — CAMINAR CON SEGURIDAD", scene: "gym", speaker: "COACH NICO",
    speech: "Hombros atrás, pecho abierto y paso firme.",
    narrative: "Años encorvado habían afectado la postura de Fede. Hoy trabaja espalda y actitud.",
    choiceA: {
      label: "Ejercicios de espalda + entrenar postura", icon: "gym_weights", actionScene: "gym",
      actionText: "🏋️‍♂️ Fortaleciendo espalda y corrigiendo postura...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: 0, energyDelta: -15,
      statsDelta: { confianza: 6, estilo: 4 },
      physiquePatch: { strength: 7, muscleMass: 6, endurance: 4, backDev: 8, shouldersDev: 7, postureScore: 15 },
      flagPatch: { postureTrained: true },
      appearancePatch: { shoulderPosture: "upright" },
      resultText: "La espalda más firme y la postura erguida cambian toda su silueta."
    },
    choiceB: {
      label: "Caminata tranquila estirando hombros", icon: "walk_park", actionScene: "park",
      actionText: "🚶‍♂️ Estiramientos suaves al aire libre...", fxType: "sparkles",
      glowDelta: 2, moneyDelta: 0, energyDelta: -7,
      statsDelta: { constancia: 3 },
      physiquePatch: { postureScore: 6, endurance: 3, fatigue: -4 },
      resultText: "Menos tensión en los hombros y mejor ánimo."
    }
  },
  {
    day: 19, title: "DÍA 19 — ¿Y SI HABLO CON CAMI?", scene: "school_memory", speaker: "FEDE",
    speech: "Me acuerdo cuando en el colegio charlábamos tranquilos...",
    narrative: "Nostalgia de secundaria. Fede piensa en escribirle a Cami sobre el reencuentro.",
    choiceA: {
      label: "Mandarle un mensaje relajado sobre el reencuentro", icon: "chat_cami", actionScene: "cafe",
      actionText: "💬 Escribiéndole a Cami con naturalidad...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: 0, energyDelta: -5,
      statsDelta: { social: 7, confianza: 6 },
      dynamicKey: "cami_photo_context",
      flagPatch: { messagedCamiEarly: true, camiRepliedWarm: true },
      relationshipPatch: { camiAffinity: 4 },
      resultText: "¡Cami respondió con buena onda!"
    },
    choiceB: {
      label: "Esperar a verla directamente en persona", icon: "mirror_plan", actionScene: "bedroom",
      actionText: "🤔 Fede decide esperar al encuentro en vivo...", fxType: "none",
      glowDelta: 2, moneyDelta: 0, energyDelta: -3,
      statsDelta: { confianza: 3, constancia: 2 },
      resultText: "Prefiere no forzar chats y dejar que la charla fluya en persona."
    }
  },
  {
    day: 20, title: "DÍA 20 — EL GRUPO SE ACTIVA", scene: "bedroom", speaker: "GRUPO PROMO 2016",
    speech: "¡Quedan 10 días! Empiecen a confirmar detalles del reencuentro.",
    narrative: "El chat de la promo se activa con anécdotas y planes.",
    cinematicIntro: "DAY20_WHATSAPP",
    choiceA: {
      label: "Participar con humor y sumarse a organizar", icon: "chat_cami", actionScene: "bedroom",
      actionText: "😂 Tirando buena onda en el grupo...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: 0, energyDelta: -6,
      statsDelta: { social: 7, confianza: 4 },
      relationshipPatch: { groupBond: 3, camiAffinity: 1 },
      resultText: "Todos celebraron los mensajes de Fede. Volvió a sentirse integrado."
    },
    choiceB: {
      label: "Confirmar asistencia y seguir entrenando", icon: "gym_weights", actionScene: "gym",
      actionText: "💪 Modo enfocado sin distracciones...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: 0, energyDelta: -14,
      statsDelta: { constancia: 6 },
      physiquePatch: { strength: 5, muscleMass: 4, endurance: 5 },
      resultText: "Pocos mensajes, mucha acción. Fede sigue sumando progreso."
    }
  },
  {
    day: 21, title: "DÍA 21 — EL OUTFIT DEFINITIVO", scene: "store", speaker: "FEDE",
    speech: "Quiero un conjunto que refleje quién soy hoy: cuidado y auténtico.",
    narrative: "Fede arma su combinación principal para la noche del reencuentro.",
    choiceA: {
      label: "Chaqueta urbana + remera limpia + botas ($80)", icon: "outfit_shirt", actionScene: "store",
      actionText: "🧥 Probando la combinación completa...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: -80, energyDelta: -6,
      statsDelta: { estilo: 8, confianza: 6 },
      itemPatch: ['smart_jacket_item', 'urban_boots_item', 'watch_item'],
      flagPatch: { outfitChosen: "modern" },
      appearancePatch: { clothingState: "smart_jacket", shoeState: "urban_boots", accessory: "watch" },
      resultText: "¡Gran conjunto! Todo quedó guardado en tu vestidor."
    },
    choiceB: {
      label: "Camisa oscura + zapatillas limpias ($55)", icon: "sneakers", actionScene: "store",
      actionText: "👔 Eligiendo un clásico limpio y cómodo...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: -55, energyDelta: -5,
      statsDelta: { estilo: 7, higiene: 4, confianza: 5 },
      itemPatch: ['casual_shirt_item', 'clean_sneakers_item', 'watch_item'],
      flagPatch: { outfitChosen: "classic" },
      appearancePatch: { clothingState: "casual_shirt", shoeState: "clean_sneakers", accessory: "watch" },
      resultText: "Prolijo, cómodo y sin exageraciones."
    }
  },
  {
    day: 22, title: "DÍA 22 — VENCER EL BAJÓN DE ÚLTIMA SEMANA", scene: "bedroom", speaker: "FEDE",
    speech: "Hoy el día está gris y da pereza moverse...",
    narrative: "A ocho días del reencuentro aparece la tentación de aflojar.",
    choiceA: {
      label: "Cumplir la rutina igual con constancia", icon: "gym_weights", actionScene: "gym",
      actionText: "🔥 Entrenando con disciplina a pesar del cansancio...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: 0, energyDelta: -15,
      statsDelta: { constancia: 8, confianza: 4 },
      physiquePatch: { strength: 6, muscleMass: 5, endurance: 4, bodyFat: -3 },
      resultText: "La constancia venció al cansancio y el cambio físico se consolida."
    },
    choiceB: {
      label: "Aflojar hoy y pedir algo rico ($25)", icon: "phone_bed", actionScene: "bedroom",
      actionText: "🍕 Un descanso liviano...", fxType: "none",
      glowDelta: -2, moneyDelta: -25, energyDelta: 8,
      statsDelta: { constancia: -4 },
      resultText: "Un día tranquilo, aunque sintió un pequeño retroceso en su ritmo."
    }
  },
  {
    day: 23, title: "DÍA 23 — TENER ALGO REAL QUE CONTAR", scene: "cafe", speaker: "FEDE",
    speech: "Más allá de cómo te veas, importa lo que estás construyendo.",
    narrative: "Fede dedica tiempo a sus intereses y proyectos personales.",
    choiceA: {
      label: "Retomar su hobby creativo y charlar en el café ($20)", icon: "mirror_plan", actionScene: "cafe",
      actionText: "📚 Anotando ideas y compartiendo inquietudes...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: -20, energyDelta: -5,
      statsDelta: { social: 6, confianza: 6, constancia: 3 },
      flagPatch: { preparedStories: true },
      resultText: "Fede tiene entusiasmo genuino para conversar sin poses."
    },
    choiceB: {
      label: "Practicar charlas naturales frente al espejo", icon: "chat_cami", actionScene: "bathroom",
      actionText: "🗣️ Ensayando hablar con calma...", fxType: "sparkles",
      glowDelta: 2, moneyDelta: 0, energyDelta: -4,
      statsDelta: { confianza: 5, social: 3 },
      resultText: "Se siente más tranquilo y seguro."
    }
  },
  {
    day: 24, title: "DÍA 24 — SEGURIDAD PERSONAL REAL", scene: "park", speaker: "GONZA",
    speech: "¡Che Fede, qué distinto se te ve! ¿Tomamos algo antes del sábado?",
    narrative: "Gonza invita a Fede a charlar tranquilos unos días antes del evento.",
    choiceA: {
      label: "Ir con Gonza y charlar sin presión ($20)", icon: "chat_cami", actionScene: "cafe",
      actionText: "☕ Riendo y poniendo al día la amistad...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: -20, energyDelta: -6,
      statsDelta: { social: 7, confianza: 6 },
      physiquePatch: { endurance: 2 },
      relationshipPatch: { groupBond: 3 },
      resultText: "Gonza notó el cambio de actitud de Fede y quedó re contento."
    },
    choiceB: {
      label: "Quedarse ordenando la habitación a fondo", icon: "clean_room", actionScene: "bedroom",
      actionText: "🧹 Dejando cada rincón impecable...", fxType: "sparkles",
      glowDelta: 2, moneyDelta: 0, energyDelta: -8,
      statsDelta: { constancia: 4, higiene: 3 },
      roomPatch: { roomCleanliness: 3, trashLevel: 0, bedState: "made", deskState: "organized", lightingState: "warm_cozy", fliesLevel: 0, odorLevel: 0, dustLevel: 0, windowState: "open" },
      resultText: "Su habitación está limpia, ordenada y acogedora."
    }
  },
  {
    day: 25, title: "DÍA 25 — UNA NOTIFICACIÓN INESPERADA", scene: "cafe", speaker: "CAMI",
    speech: "💬 'Che Fede, ¿vas temprano al reencuentro?'",
    narrative: "Mensaje directo de Cami. Tus decisiones previas influyen en cómo responde.",
    choiceA: {
      label: "Responder con buena onda y charlar allá", icon: "chat_cami", actionScene: "cafe",
      actionText: "📱 Respondiendo con tranquilidad y humor...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: 0, energyDelta: -4,
      statsDelta: { social: 6, confianza: 6 },
      dynamicKey: "cami_early_bonus",
      resultText: "Cami respondió con buena energía y quedaron en saludarse al llegar."
    },
    choiceB: {
      label: "Responder cordial y sin apuro", icon: "mirror_plan", actionScene: "cafe",
      actionText: "📱 '¡Sí Cami! Nos vemos allá con la banda.'", fxType: "sparkles",
      glowDelta: 2, moneyDelta: 0, energyDelta: -3,
      statsDelta: { confianza: 4, constancia: 2 },
      relationshipPatch: { camiAffinity: 1 },
      resultText: "Respuesta amable, serena y natural."
    }
  },
  {
    day: 26, title: "DÍA 26 — RETOQUE FINAL DE BARBERÍA", scene: "barber", speaker: "DON TITO",
    speech: "Mirá cómo cambió la cosa desde el primer día que viniste.",
    narrative: "A cuatro días del evento, Fede pasa a refrescar su corte.",
    choiceA: {
      label: "Retoque de corte y perfilado prolijo ($35)", icon: "barber_cut", actionScene: "barber",
      actionText: "✂️ Dejando el corte limpio para el gran día...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: -35, energyDelta: -5,
      statsDelta: { estilo: 6, higiene: 5, confianza: 4 },
      appearancePatch: { hairState: "styled", beardState: "trimmed" },
      resultText: "Corte fresco y natural para llegar impecable."
    },
    choiceB: {
      label: "Emprolijar bordes rápidos ($20)", icon: "mirror_plan", actionScene: "barber",
      actionText: "🪒 Retoque rápido...", fxType: "sparkles",
      glowDelta: 2, moneyDelta: -20, energyDelta: -3,
      statsDelta: { higiene: 4, estilo: 3 },
      resultText: "Prolijo y sin cambios bruscos."
    }
  },
  {
    day: 27, title: "DÍA 27 — AUTOCUIDADO Y CALMA", scene: "bathroom", speaker: "FEDE",
    speech: "Nada de experimentos raros a último momento.",
    narrative: "Fede mantiene su rutina de piel, hidratación y descanso.",
    choiceA: {
      label: "Skincare suave + hidratación + estiramientos", icon: "skincare", actionScene: "bathroom",
      actionText: "🧴 Cuidando la piel y relajando el cuerpo...", fxType: "bubbles",
      glowDelta: 3, moneyDelta: 0, energyDelta: 10,
      statsDelta: { higiene: 5, constancia: 4 },
      physiquePatch: { recovery: 10, fatigue: -8, endurance: 3 },
      appearancePatch: { skinState: "glow" },
      resultText: "Rostro descansado y limpio."
    },
    choiceB: {
      label: "Probar una mezcla casera sin probar antes", icon: "skincare", actionScene: "bathroom",
      actionText: "😬 Probando algo improvisado...", fxType: "bubbles",
      glowDelta: -1, moneyDelta: 0, energyDelta: -4,
      statsDelta: { higiene: -2, confianza: -1 },
      resultText: "No salió como esperaba; se lavó rápido con agua fresca."
    }
  },
  {
    day: 28, title: "DÍA 28 — TODO LISTO", scene: "bedroom", speaker: "FEDE",
    speech: "Ropa lista, zapatillas limpias y mente serena.",
    narrative: "Fede deja preparado todo lo necesario para evitar corridas.",
    choiceA: {
      label: "Preparar conjunto y dejar todo ordenado", icon: "outfit_shirt", actionScene: "bedroom",
      actionText: "👔 Dejando cada prenda lista...", fxType: "sparkles",
      glowDelta: 3, moneyDelta: 0, energyDelta: -5,
      statsDelta: { estilo: 5, constancia: 5, confianza: 3 },
      resultText: "Todo preparado con calma y anticipación."
    },
    choiceB: {
      label: "Descansar y ver una película tranquila", icon: "phone_bed", actionScene: "bedroom",
      actionText: "🎬 Noche tranquila en casa...", fxType: "none",
      glowDelta: 1, moneyDelta: 0, energyDelta: 10,
      statsDelta: { constancia: -1 },
      resultText: "Descansó bien, aunque mañana armará todo más rápido."
    }
  },
  {
    day: 29, title: "DÍA 29 — LA NOCHE ANTERIOR", scene: "bedroom", speaker: "FEDE",
    speech: "Mañana es el día. Pase lo que pase, ya gané.",
    narrative: "Fede mira su cuarto y su conjunto listo. Recuerda cómo empezó hace un mes.",
    cinematicPost: "DAY29_NIGHT",
    choiceA: {
      label: "Dormir temprano y descansar a fondo", icon: "clean_room", actionScene: "bedroom",
      actionText: "🌙 Descanso profundo antes del gran día...", fxType: "sparkles",
      glowDelta: 4, moneyDelta: 0, energyDelta: 30,
      statsDelta: { confianza: 5, constancia: 4 },
      physiquePatch: { recovery: 18, fatigue: -20, endurance: 3 },
      appearancePatch: { expression: "confident" },
      resultText: "Descansó como necesitaba. Mañana llega el Día 30."
    },
    choiceB: {
      label: "Repasar fotos y recuerdos del colegio", icon: "chat_cami", actionScene: "school_memory",
      actionText: "📸 Recordando viejas etapas de la Promo 2016...", fxType: "sparkles",
      glowDelta: 2, moneyDelta: 0, energyDelta: -4,
      statsDelta: { social: 4 },
      resultText: "Nostalgia tranquila antes de dormir."
    }
  },
  {
    day: 30, title: "DÍA 30 — EL GRAN REENCUENTRO", scene: "reunion", speaker: "FEDE",
    speech: "30 días después... acá estamos.",
    narrative: "Llegó la noche del reencuentro de la Promo 2016.",
    isFinaleEpisode: true
  }
];

// Duración narrativa de la misión principal de cada día (opción A/B).
// Las actividades libres tienen sus propios costes independientes.
const EPISODE_ACTION_DURATIONS = {
  1: { A: 25, B: 40 }, 2: { A: 45, B: 45 }, 3: { A: 60, B: 25 },
  4: { A: 20, B: 10 }, 5: { A: 60, B: 40 }, 6: { A: 20, B: 10 },
  7: { A: 75, B: 45 }, 8: { A: 45, B: 120 }, 9: { A: 30, B: 60 },
  10: { A: 60, B: 25 }, 11: { A: 90, B: 60 }, 12: { A: 90, B: 35 },
  13: { A: 45, B: 30 }, 14: { A: 30, B: 15 }, 15: { A: 45, B: 30 },
  16: { A: 30, B: 15 }, 17: { A: 35, B: 15 }, 18: { A: 60, B: 40 },
  19: { A: 20, B: 10 }, 20: { A: 30, B: 20 }, 21: { A: 90, B: 60 },
  22: { A: 60, B: 30 }, 23: { A: 90, B: 30 }, 24: { A: 90, B: 60 },
  25: { A: 30, B: 15 }, 26: { A: 60, B: 30 }, 27: { A: 30, B: 15 },
  28: { A: 45, B: 90 }, 29: { A: 30, B: 60 }
};


const DAILY_ACTIVITY_DEFS = {
  home: {
    cook: { title: '🍳 Cocinar algo saludable', desc: '40 min • requiere 1 ingrediente • -4 ⚡ y recuperás +14 ⚡ • mejora el físico', duration: 40, energyCost: 4, energyGain: 14, requiredFood: 'ingredients', consumeFood: 'ingredients', limit: 1, message: 'Fede preparó una comida saludable con lo que compró en el súper.', effect(s) { s.stats.constancia = clampVal(s.stats.constancia + 2, 0, 100); s.physique.bodyFat = clampVal(s.physique.bodyFat - 1, 0, 100); } },
    cleanRoom: { title: '🧹 Limpiar y ordenar el cuarto', desc: '30 min • -8 ⚡ • mejora el ambiente y las fotos', duration: 30, energyCost: 8, limit: 1, message: 'Fede ordenó el cuarto y dejó entrar un poco de aire.', effect(s) { const kitBonus = s.inventory.includes('room_cleaning_kit') ? 1 : 0; s.roomState.roomCleanliness = clampVal(s.roomState.roomCleanliness + 1 + kitBonus, 0, 3); s.roomState.trashLevel = clampVal(s.roomState.trashLevel - 1 - kitBonus, 0, 3); s.roomState.fliesLevel = clampVal(s.roomState.fliesLevel - 2 - kitBonus, 0, 8); s.roomState.odorLevel = clampVal(s.roomState.odorLevel - 2 - kitBonus, 0, 8); s.roomState.dustLevel = clampVal(s.roomState.dustLevel - 1 - kitBonus, 0, 5); s.roomState.laundryLevel = clampVal(s.roomState.laundryLevel - 1, 0, 5); s.roomState.deskState = 'organized'; s.stats.constancia = clampVal(s.stats.constancia + 2, 0, 100); } },
    homeWorkout: { title: '🏋️ Entrenamiento en casa', desc: '45 min • -12 ⚡ • +3 Fuerza, +2 Constancia', duration: 45, energyCost: 12, limit: 1, message: 'Entrenamiento completado en casa.', effect(s) { s.physique.strength = clampVal(s.physique.strength + 3, 0, 100); s.physique.endurance = clampVal(s.physique.endurance + 1, 0, 100); s.stats.constancia = clampVal(s.stats.constancia + 2, 0, 100); s.glowUp = clampVal(s.glowUp + 1, 0, 100); } },
    hobby: { title: '🎨 Practicar un hobby', desc: '60 min • -3 ⚡ • +2 Confianza y +2 Social', duration: 60, energyCost: 3, limit: 1, message: 'Fede dedicó tiempo a algo que disfruta.', effect(s) { s.stats.confianza = clampVal(s.stats.confianza + 2, 0, 100); s.stats.social = clampVal(s.stats.social + 2, 0, 100); } },
    study: { title: '📚 Estudiar en la PC', desc: '45 min • -4 ⚡ • +3 Intelecto, +1 Confianza', duration: 45, energyCost: 4, limit: 1, message: 'Fede estudió algo nuevo en la computadora.', effect(s) { s.stats.constancia = clampVal(s.stats.constancia + 2, 0, 100); s.stats.confianza = clampVal(s.stats.confianza + 1, 0, 100); s.stats.intelecto = clampVal(s.stats.intelecto + 3, 0, 100); } },
    healthySnack: { title: '🍎 Comer un snack', desc: '10 min • requiere 1 snack • recupera +6 ⚡', duration: 10, requiredFood: 'snacks', consumeFood: 'snacks', energyGain: 6, limit: 2, message: 'Fede comió algo y recuperó un poco de energía.', effect(s) { s.physique.fatigue = clampVal(s.physique.fatigue - 2, 0, 100); } },
    proteinShake: { title: '🥤 Preparar merienda post-entreno', desc: '20 min • requiere Proteína en Polvo • recupera +5 ⚡', duration: 20, energyCost: 2, energyGain: 5, requiredItem: 'protein_powder', limit: 1, message: 'Fede preparó una merienda post-entreno.', effect(s) { s.physique.recovery = clampVal(s.physique.recovery + 4, 0, 100); s.stats.constancia = clampVal(s.stats.constancia + 1, 0, 100); } },
    nap: { title: '😴 Tomar una siesta', desc: '30 min • recupera +15 ⚡ (+3 con ventilador) • una vez al día', duration: 30, energyGain: 15, limit: 1, message: 'Una pausa corta le devolvió un poco de energía.', effect(s) { if (s.roomState.decorations.includes('room_fan')) s.energy = clampVal(s.energy + 3, 0, getMaxEnergy(s)); s.physique.fatigue = clampVal(s.physique.fatigue - 6, 0, 100); s.physique.recovery = clampVal(s.physique.recovery + 2, 0, 100); } },
    gaming: { title: '🎮 Jugar videojuegos', desc: '45 min • -2 ⚡ • baja un poco el estrés, sin bonus de Glow Up', duration: 45, energyCost: 2, limit: 2, message: 'Fede jugó un rato para despejarse. La partida online estuvo intensa.', effect(s) { s.physique.fatigue = clampVal(s.physique.fatigue - 2, 0, 100); } },
    laundry: { title: '🧺 Poner una lavadora', desc: '45 min • -3 ⚡ • deja ropa limpia para el vestidor', duration: 45, energyCost: 3, limit: 1, message: 'La ropa quedó lavándose. Fede tendrá prendas limpias disponibles.', effect(s) { s.roomState.laundryState = 'clean'; s.roomState.laundryLevel = 0; s.stats.higiene = clampVal(s.stats.higiene + 1, 0, 100); } },
    mirrorPractice: { title: '🪞 Practicar conversaciones', desc: '20 min • -2 ⚡ • +2 Confianza y +2 Social', duration: 20, energyCost: 2, limit: 1, message: 'Fede practicó hablar con naturalidad frente al espejo.', effect(s) { s.stats.confianza = clampVal(s.stats.confianza + 2, 0, 100); s.stats.social = clampVal(s.stats.social + 2, 0, 100); } },
    music: { title: '🎧 Escuchar música y relajarse', desc: '20 min • recupera +3 ⚡ y reduce fatiga', duration: 20, energyGain: 3, limit: 2, message: 'Fede puso música y bajó un cambio.', effect(s) { s.physique.fatigue = clampVal(s.physique.fatigue - 3, 0, 100); } }
  },
  bathroom: {
    quickShower: { title: '🚿 Ducha rápida', desc: '15 min • -2 ⚡ • +3 Higiene', duration: 15, energyCost: 2, limitKey: 'shower', limit: 1, message: 'Ducha rápida completada.', effect(s) { s.stats.higiene = clampVal(s.stats.higiene + 3, 0, 100); s.flags.showeredToday = true; } },
    fullShower: { title: '🛁 Ducha completa', desc: '25 min • -3 ⚡ • +5 Higiene y +1 Constancia', duration: 25, energyCost: 3, limitKey: 'shower', limit: 1, message: 'Ducha completa. Fede salió renovado.', effect(s) { s.stats.higiene = clampVal(s.stats.higiene + 5, 0, 100); s.stats.constancia = clampVal(s.stats.constancia + 1, 0, 100); s.flags.showeredToday = true; } },
    teeth: { title: '🪥 Higiene bucal', desc: '5 min • +2 Higiene; con cepillo eléctrico, +3', duration: 5, limit: 1, message: 'Higiene bucal lista.', effect(s) { s.stats.higiene = clampVal(s.stats.higiene + (s.inventory.includes('electric_toothbrush') ? 3 : 2), 0, 100); } },
    faceWash: { title: '💧 Lavarse la cara', desc: '10 min • +2 Higiene; +3 con kit facial', duration: 10, limit: 1, message: 'Fede se lavó la cara y quedó más fresco.', effect(s) { s.stats.higiene = clampVal(s.stats.higiene + (s.inventory.includes('skincare_kit') ? 3 : 2), 0, 100); s.appearance.skinState = s.inventory.includes('skincare_kit') ? 'clean' : s.appearance.skinState; } },
    skincare: { title: '🧴 Skincare frente al espejo', desc: '15 min • requiere Kit Cuidado Facial • +4 Higiene, +2 Confianza y atractivo temporal', duration: 15, energyCost: 2, requiredItem: 'skincare_kit', limit: 1, message: 'Rutina facial completa. Fede se siente más fresco y con mejor ánimo.', effect(s) { s.stats.higiene = clampVal(s.stats.higiene + 4, 0, 100); s.stats.confianza = clampVal(s.stats.confianza + 2, 0, 100); s.stats.constancia = clampVal(s.stats.constancia + 1, 0, 100); s.dailyAppearanceBonus = clampVal(s.dailyAppearanceBonus + 8, 0, 20); s.appearance.skinState = 'clean'; s.appearance.expression = 'confident'; } },
    hair: { title: '💈 Peinarse y arreglar el pelo', desc: '10 min • requiere Shampoo y Acondicionador o Secador • +2 Estilo', duration: 10, requiredAny: ['shampoo_conditioner','hair_dryer'], limit: 1, message: 'Fede se acomodó el pelo antes de seguir con el día.', effect(s) { s.stats.estilo = clampVal(s.stats.estilo + 2, 0, 100); s.appearance.expression = 'confident'; } },
    shave: { title: '🪒 Afeitarse / perfilar barba', desc: '20 min • requiere Máquina de Afeitar • +3 Estilo', duration: 20, energyCost: 2, requiredItem: 'electric_razor', limit: 1, message: 'Barba prolija: la cara de Fede se ve más definida.', effect(s) { s.stats.estilo = clampVal(s.stats.estilo + 3, 0, 100); s.appearance.beardState = 'clean'; s.equipped.beard = 'clean'; } },
    perfume: { title: '✨ Perfume y desodorante', desc: '5 min • requiere Perfume • +1 Higiene y +1 Confianza', duration: 5, requiredItem: 'perfume_bottle', limit: 1, message: 'Fede agregó el toque final antes de salir.', effect(s) { s.stats.higiene = clampVal(s.stats.higiene + 1, 0, 100); s.stats.confianza = clampVal(s.stats.confianza + 1, 0, 100); } },
    nails: { title: '✂️ Cuidado de uñas', desc: '10 min • -1 ⚡ • +2 Higiene', duration: 10, energyCost: 1, limit: 1, message: 'Manos prolijas, detalle pequeño pero visible.', effect(s) { s.stats.higiene = clampVal(s.stats.higiene + 2, 0, 100); } }
  }
};
