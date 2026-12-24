/* ============================================================================
   GRUPO VIVO V6.4 — Parte 1: ETAPA 1 (Días 1–10)
   Conversaciones breves y con peso: vuelta de Fede, el secreto de los 30 días,
   reto de constancia y organización real del asado.
   ============================================================================ */

const WHATSAPP_GROUP_THREADS = [
  {
    id: 'g1-planilla', stage: 1, subject: 'las confirmaciones del reencuentro',
    messages: [
      { sender: 'Gonza', text: 'Gente, armo la lista oficial para el asado del Día 30. El que va, confirme ahora ✋' },
      { sender: 'Cami', text: '✋ Yo obvio! Muero de ganas de volver a vernos todos 😊' },
      { sender: 'Marcos', text: '✋ Presente. Solo avisen hora exacta con tiempo.' },
      { sender: 'Gonza', text: 'Fede, ¿confirmás por acá o te anotamos en duda como siempre? 👀', requiresReply: true,
        options: {
          sincere: 'Confirmo. Este mes estoy cambiando cosas y no me lo pierdo por nada.',
          humor: 'Confirmo, pero lleguen con hambre porque voy con nueva actitud 😂',
          curt: 'Confirmado. Anoten.',
          mysterious: 'Confirmo... y guarden este mensaje porque el 30 no me van a reconocer 👀'
        },
        reactions: {
          sincere: '¡Esoooo hermano! Qué alegría enorme tenerte adentro 🔥',
          humor: 'JAJAJA actitud nueva anotada en mayúsculas en la planilla 😂',
          curt: 'Anotado sin vueltas. Así me gusta, crack.',
          mysterious: '¿No te vamos a reconocer? Ahora pusiste la vara altísima 👀'
        } },
      { sender: 'Cami', text: '¡Qué lindo que hayas confirmado, Fede! 💛' },
      { sender: 'Lucas', text: 'Listo, banda completa confirmando desde el arranque ✅' }
    ]
  },
  {
    id: 'g1-cueva', stage: 1, subject: 'Fede saliendo de la cueva',
    messages: [
      { sender: 'Gonza', text: 'Alguien vio a Fede saliendo de su cuarto o sigue en modo murciélago? 😂' },
      { sender: 'Lucas', text: 'Hoy lo crucé temprano y tenía otra cara, eh. Parece que arrancó en serio.' },
      { sender: 'Cami', text: 'Igual nadie te presiona, Fede, pero nos alegra un montón verte aparecer 💛' },
      { sender: 'Gonza', text: 'Confesá hermano: ¿qué andás tramando en silencio hasta el Día 30? 👀', requiresReply: true,
        options: {
          sincere: 'Me cansé de esconderme. Estoy entrenando y ordenando mi cabeza paso a paso.',
          humor: 'Estoy cargando la batería social que tenía al 2% hace meses 😂',
          curt: 'Ordenando mi rutina. El 30 ven.',
          mysterious: 'Treinta días en silencio valen más que mil excusas. Ya van a ver 👀'
        },
        reactions: {
          sincere: 'Tremendo paso, hermano. Acá tenés banda que banca de verdad 🙌',
          humor: 'JAJAJA cargador rápido activado entonces 😂',
          curt: 'Cortito y enfocado, respeto total 👍',
          mysterious: 'Cami y yo ya abrimos apuestas de qué estás preparando 👀'
        } },
      { sender: 'Don Tito', text: "Cada cambio chiquito suma grande, m'hijos. Sin apuro pero firmes." },
      { sender: 'Cami', text: 'Yo apuesto a que nos vas a dejar a todos con la boca abierta el 30 😉' }
    ]
  },
  {
    id: 'g1-gym', stage: 1, subject: 'el reto de constancia hasta el Día 30',
    messages: [
      { sender: 'Nico', text: 'Equipo, reto oficial hasta el Día 30: entrenar, caminar o dormir bien sin saltearse días.' },
      { sender: 'Lucas', text: 'Adentro. Esta semana no fallo ni un entrenamiento.' },
      { sender: 'Cami', text: 'Yo sumo caminatas largas aunque no sea fan del gym 😅' },
      { sender: 'Nico', text: 'Fede, vos ya venías metiendo rutina. ¿Te anotás firme al reto de los 30 días?', requiresReply: true,
        options: {
          sincere: 'Me anoto. Quiero demostrarme que puedo sostenerlo todo el mes.',
          humor: 'Me anoto, aunque mis piernas pidan tregua los primeros días 😂',
          curt: 'Sí. Todos los días.',
          mysterious: 'Estoy jugando mi propio reto de 30 días... y voy con todo 💪'
        },
        reactions: {
          sincere: 'Esa constancia te va a cambiar mucho más que el espejo, Fede.',
          humor: 'JAJAJA las piernas protestan al principio y después agradecen 😂',
          curt: 'Objetivo limpio y medible. Así se entrena.',
          mysterious: 'Con ese foco, el día 30 se va a notar a kilómetros 💪'
        } },
      { sender: 'Gonza', text: 'Si Fede se mete al reto no me puedo quedar atrás, adentro también 🔥' }
    ]
  },
  {
    id: 'g1-musica', stage: 1, subject: 'la música y la vibra del reencuentro',
    messages: [
      { sender: 'Marcos', text: 'Abro lista de música para el Día 30. Manden clásicos reales, cero relleno.' },
      { sender: 'Cami', text: 'Los temas del viaje de egresados no pueden faltar aunque nos dé nostalgia 😭' },
      { sender: 'Don Tito', text: "Dejen algo bueno para cuando caiga la tarde, m'hijos." },
      { sender: 'Marcos', text: 'Fede, ¿qué tema ponés cuando nos veamos todos en el patio?', requiresReply: true,
        options: {
          sincere: 'El del último viaje. Ese nos junta a todos al toque.',
          humor: 'Uno épico para mi entrada triunfal al patio después de 30 días 😂',
          curt: 'Los clásicos de la Promo.',
          mysterious: 'Guarden un lugar sorpresa para cuando cruce la puerta 🎧'
        },
        reactions: {
          sincere: 'Anotado directo al centro de la lista.',
          humor: 'JAJAJA entrada con música de estadio aprobada 😂',
          curt: 'Clásicos confirmados sin discusión.',
          mysterious: 'Cupo reservado para la entrada sorpresa 👀'
        } },
      { sender: 'Lucas', text: 'Yo llevo el parlante bueno, cero fallas 🎧' }
    ]
  },
  {
    id: 'g1-horario', stage: 1, subject: 'hora y lugar del gran día',
    messages: [
      { sender: 'Gonza', text: 'Cerramos ahora mismo: ¿a qué hora arrancamos el Día 30 para no colgarse?' },
      { sender: 'Cami', text: 'A las 13:00 es ideal, así almorzamos tranquilos y sobra tarde 😊' },
      { sender: 'Marcos', text: '13:00 oficial. Eficiencia récord del grupo.' },
      { sender: 'Gonza', text: 'Fede, ¿prometés llegar a las 13:00 o vas a caer tarde para hacer misterio? 😂', requiresReply: true,
        options: {
          sincere: 'A las 13:00 en punto. Quiero aprovechar cada hora con ustedes.',
          humor: '13:00 clavado, ni un minuto tarde para que nadie escape del abrazo 😂',
          curt: '13:00 y listo.',
          mysterious: 'Llego a horario... pero prepárense porque no entro igual que antes 👀'
        },
        reactions: {
          sincere: 'Así se habla, hermano! Desde el arranque vale doble.',
          humor: 'JAJAJA abrazo obligatorio anotado en el cronograma 😂',
          curt: '13:00 sellado en piedra ✅',
          mysterious: 'Ya nos tenés a todos esperando ese momento 👀'
        } },
      { sender: 'Cami', text: '¡13:00 oficial! Nos vemos con toda la onda ✨' }
    ]
  },
  {
    id: 'g1-promesa', stage: 1, subject: 'el objetivo personal antes del 30',
    messages: [
      { sender: 'Nico', text: 'Pregunta rápida de semana 1: ¿qué hábito quieren dejar firme antes del Día 30?' },
      { sender: 'Lucas', text: 'Dormir mis horas de verdad y entrenar constante.' },
      { sender: 'Gonza', text: 'Cortar con el laburo a la noche y disfrutar más a la banda.' },
      { sender: 'Cami', text: 'Animarme a decir lo que siento sin dar tantas vueltas. ¿Y vos, Fede? 💛', requiresReply: true, reactBy: 'Cami',
        options: {
          sincere: 'Dejar de esconderme, cuidarme y volver a mirarlos de frente.',
          humor: 'Ganarle al sofá y que la ropa me vuelva a quedar bien 😂',
          curt: 'Ordenar mi vida. Un día a la vez.',
          mysterious: 'Cambiar tanto por fuera como por dentro antes de vernos.'
        },
        reactions: {
          sincere: 'Con leerte así ya ganaste la mitad del mes, Fede 💛',
          humor: 'JAJAJA fuerza en esa batalla contra el sofá 😂',
          curt: 'Claro y firme. Vamos con todo 👍',
          mysterious: 'Me encanta cómo suena eso. Ya quiero verte en el patio 👀'
        } },
      { sender: 'Don Tito', text: "Cada paso firme se nota en la cara, m'hijos. Sigan así." }
    ]
  }
];
