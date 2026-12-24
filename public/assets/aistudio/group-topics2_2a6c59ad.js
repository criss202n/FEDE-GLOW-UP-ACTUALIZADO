/* ============================================================================
   GRUPO VIVO V6.4 — Parte 2: ETAPA 2 (Días 11–20)
   Rumores de que Fede está cambiando, progreso real y logística justa del asado.
   ============================================================================ */

WHATSAPP_GROUP_THREADS.push(
  {
    id: 'g2-local', stage: 2, subject: 'el patio de Don Tito para el 30',
    messages: [
      { sender: 'Gonza', text: 'Falta definir lugar del 30: ¿patio de Don Tito o mi casa?' },
      { sender: 'Don Tito', text: "Mi patio está impecable y con mesa larga, m'hijos. Abierto para la Promo." },
      { sender: 'Cami', text: 'El patio de Don Tito es místico! Voto ahí de cabeza 😊' },
      { sender: 'Gonza', text: 'Fede, desempatá: ¿patio de Don Tito o plan B en casa?', requiresReply: true,
        options: {
          sincere: 'Patio de Don Tito. Es parte del barrio y nos une a todos.',
          humor: 'Patio de Tito, así si hace calor nos refresca el asador 😂',
          curt: 'Patio de Tito.',
          mysterious: 'Patio de Tito. Tiene la luz perfecta para el reencuentro 😉'
        },
        reactions: {
          sincere: 'Hermoso voto hermano, cerrado con el corazón 💛',
          humor: 'JAJAJA lógica térmica aprobada 😂',
          curt: 'Cerrado sin vueltas ✅',
          mysterious: '¿Luz perfecta? Ya piensa en la foto del antes y después 👀'
        } },
      { sender: 'Don Tito', text: "Patio confirmado entonces, m'hijos. Los espero con todo listo!" }
    ]
  },
  {
    id: 'g2-bebida', stage: 2, subject: 'el asado y quién lleva qué',
    messages: [
      { sender: 'Cami', text: 'Reparto rápido: Tito fuego, Lucas música, yo ensalada y algo dulce 😊' },
      { sender: 'Marcos', text: 'Yo llevo el proyector y cubro el plan B si llega a llover.' },
      { sender: 'Gonza', text: 'Fede, ¿te encargás de las bebidas y el hielo oficial o preferís otra cosa? 😂', requiresReply: true,
        options: {
          sincere: 'De una, llevo bebidas bien frías y hielo de sobra para todos.',
          humor: 'Acepto el título de Señor del Hielo, no fallo ni loco 😂',
          curt: 'Yo llevo bebidas y hielo.',
          mysterious: 'Llevo las bebidas... y una apariencia que no esperaban ver 😉'
        },
        reactions: {
          sincere: 'Qué craack, puesto clave cubierto sin drama 🔥',
          humor: 'JAJAJA credencial de Señor del Hielo otorgada 😂',
          curt: 'Listo, anotado y resuelto ✅',
          mysterious: 'Che, hasta trayendo bebidas tira spoiler del glow up 👀'
        } },
      { sender: 'Lucas', text: 'Tema comida y bebidas cerrado en tiempo récord 🔥' }
    ]
  },
  {
    id: 'g2-progreso', stage: 2, subject: 'rumores de que Fede cambió un montón',
    messages: [
      { sender: 'Don Tito', text: "Che m'hijos, ayer pasó Fede por el barrio y lo vi mucho más derecho y despierto, ¿eh?" },
      { sender: 'Gonza', text: '¡YO TAMBIÉN LO NOTÉ! Lo vi caminando y casi ni lo reconozco de espaldas 👀' },
      { sender: 'Cami', text: 'Pará, ¿en serio?? Ahora sí que necesito ver en qué anda Fede 😅💛' },
      { sender: 'Nico', text: 'Doy fe: viene metiendo constancia real en el gym y cuidándose como nunca. Fede, ¿qué decís de estos rumores?', requiresReply: true,
        options: {
          sincere: 'De a poco se empieza a notar el esfuerzo. Todavía sigo construyendo hasta el 30.',
          humor: '¡Sin spoilers! No me quemen la sorpresa antes del estreno 😂',
          curt: 'Entreno y descanso. Nada más.',
          mysterious: 'Si eso ya se nota ahora, esperen a verme el Día 30 👀'
        },
        reactions: {
          sincere: 'Se nota en la actitud también, Fede. Seguí firme 💛',
          humor: 'JAJAJA prohibido quemar el estreno, boca cerrada 😂',
          curt: 'Disciplina pura. Se respeta 💪',
          mysterious: '¡No aguanto más la intriga para el 30, Fede! 👀✨'
        } },
      { sender: 'Marcos', text: 'El regreso silencioso siempre pega más fuerte. Bien ahí.' }
    ]
  },
  {
    id: 'g2-outfit', stage: 2, subject: 'el look para el Día 30',
    messages: [
      { sender: 'Gonza', text: 'Pregunta seria de mitad de mes: ¿vamos prolijos tipo camisa o remera tranquila?' },
      { sender: 'Cami', text: 'Vayan con algo que los haga sentir cómodos y lindos. Eso se nota al toque ✨' },
      { sender: 'Don Tito', text: "Buena ropa y corte fresco unos días antes. La cara prolija manda, m'hijos." },
      { sender: 'Gonza', text: 'Fede, vos que andás renovando todo: ¿ya tenés pensado el outfit del 30? 😂', requiresReply: true,
        options: {
          sincere: 'Estoy armando un conjunto limpio que refleje cómo me siento hoy.',
          humor: 'Voy tan arreglado que me van a pedir documento en la puerta 😂',
          curt: 'Algo limpio y prolijo.',
          mysterious: 'Solo te digo que nadie se va a esperar cómo voy a caer 👀'
        },
        reactions: {
          sincere: 'Banco al 100%, hermano. Te va a quedar pintado 🔥',
          humor: 'JAJAJA te pongo seguridad en el portón solo para pedirte DNI 😂',
          curt: 'Sobrio y efectivo 👍',
          mysterious: 'Cami ya está preparando cámara HD por tu culpa 👀'
        } },
      { sender: 'Cami', text: '¡Qué emoción verlos a todos bien y contentos! 💛' }
    ]
  },
  {
    id: 'g2-fotos', stage: 2, subject: 'el álbum del antes y después',
    messages: [
      { sender: 'Marcos', text: 'Armé carpeta compartida de fotos viejas para proyectar el Día 30.' },
      { sender: 'Gonza', text: 'Hay fotos de quinto donde teníamos cortes ilegales, por favor piedad 😂' },
      { sender: 'Cami', text: 'Fede, ¿te animás a que mostremos una vieja al lado de la foto nueva del 30? 👀', requiresReply: true, reactBy: 'Cami',
        options: {
          sincere: 'Sí, me animo. No me da miedo mirar atrás si sé todo lo que caminé este mes.',
          humor: 'Solo si pasan rápido la mía vieja antes que se trabe el proyector 😂',
          curt: 'Mostrala. Todo bien.',
          mysterious: 'Mostrala... la comparación va a hablar por sí sola 😉'
        },
        reactions: {
          sincere: 'Qué seguridad linda tenés ahora, Fede 💛',
          humor: 'JAJAJA prohibido pausar en las fotos viejas 😂',
          curt: 'Actitud firme, bien ahí 👍',
          mysterious: '¡Amo esa confianza! Ese antes y después va a ser épico 👀🔥'
        } },
      { sender: 'Marcos', text: 'Carpeta lista. Va a ser un lindo momento en el patio.' }
    ]
  },
  {
    id: 'g2-reencuentro-miedo', stage: 2, subject: 'nervios reales antes de verse',
    messages: [
      { sender: 'Cami', text: 'Confesión rápida: ¿a alguien más le da un poquito de vértigo volver a vernos después de tanto? 💛' },
      { sender: 'Lucas', text: 'Un toque sí, pero apenas arranquemos a charlar se pasa al segundo.' },
      { sender: 'Gonza', text: 'Para romper el hielo me encargo yo a los tres minutos 😂' },
      { sender: 'Cami', text: '¿Y vos, Fede? ¿Cómo llevás la espera estos días? Sin caretas 💛', requiresReply: true, reactBy: 'Cami',
        options: {
          sincere: 'Un poco nervioso, pero tengo muchas más ganas de verlos que miedo.',
          humor: 'Con Gonza rompiendo el hielo no corre peligro nadie 😂',
          curt: 'Tranquilo. Con ganas de ir.',
          mysterious: 'Hace veinte días me escondía; hoy cuento los días para que me vean.'
        },
        reactions: {
          sincere: 'Con leerte así ya vale la pena todo este mes, Fede 💛',
          humor: 'JAJAJA rompe-hielos oficial asegurado 😂',
          curt: 'Firme y claro. Te esperamos allá 😊',
          mysterious: '¡Qué cambio hermoso de energía se te siente, de verdad! ✨'
        } },
      { sender: 'Don Tito', text: "Los nervios solo prueban que les importa, m'hijos." }
    ]
  }
);
