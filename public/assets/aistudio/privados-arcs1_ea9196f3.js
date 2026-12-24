/* ============================================================================
   PRIVADOS V6.4 — PARTE 1: bancos de saludo + arcos de CAMI
   Enfoque central: la conexión con Cami, su curiosidad por el cambio de Fede
   y la tensión del secreto rumbo al reencuentro del Día 30.
   ============================================================================ */

const PRIVATE_GREETING_BANKS = {
  cami: [
    'holaaa fede 😄 ¿cómo andás?',
    'che, apareciste por fin',
    'fede!! hace mil que no hablábamos, ¿todo bien?',
    'holaaa, ¿se puede saber en qué andás metido?',
    'hola hola, pasé a saludarte 😊'
  ],
  gonza: [
    'eeeeel feeeede 🙌 ¿cómo andás, crack?',
    'BOENA, ¿quién apareció por acá?',
    'che vida, ¿cómo va todo?',
    'FEDE, mi pibe. ¿cómo venís?',
    'holaaa boludo, pensé que seguías encerrado jaja'
  ],
  lucas: [
    'hola fede, ¿todo bien?',
    'che fede, ¿cómo andás?',
    'fede! qué alegría, ¿cómo venís?',
    'hola, ¿tenés un minuto? paso a charlar tranqui',
    'che, ¿todo en orden fede?'
  ],
  marcos: [
    'che.',
    'fede, ¿andás? te consulto algo rápido',
    'hola, ¿tenés un minuto?',
    'che fede, ¿cómo va?',
    'buenas, paso rápido por un tema del 30'
  ],
  barbero: [
    '¡Fede querido! ¿cómo anda ese muchacho?',
    'buenas, campeón. ¿todo bien por casa?',
    'hola, m’hijo. me acordé de vos al abrir el local',
    '¿qué hacés, pibe? ¿cómo va todo?',
    'holaaa campeón, lindo día hoy, ¿cómo venís?'
  ],
  coach: [
    'Fede, ¿cómo venís con todo?',
    'hola Fede, ¿todo en orden?',
    'che, pasé a ver cómo venís hoy.',
    'Fede. ¿cómo va el cuerpo? ¿descansaste bien?',
    'hola. hoy quiero medir tu ritmo y postura, ¿cómo estás?'
  ]
};

const PRIVADOS_ARCS_CAMI = {

  // ─── CAMI 1 · "Primera señal" · días 2–8 ───
  cami_arc_01: {
    id: 'cami_arc_01', contact: 'cami', fromDay: 2, untilDay: 8,
    timeWindow: ['17:00', '22:30'], priority: 3, requires: null,
    subject: 'su título y tu regreso',
    greeting: [
      { id: 'ca01_g1', text: 'holaaa fede 😄 no me lo puedo creer, ¿volviste al mundo?' }
    ],
    context: [
      { id: 'ca01_c1', text: 'yo acá re feliz: ¡¡me recibí!! la semana que viene arranco en el consultorio 🩺 pero igual me quedé pensando en vos: todos decían "fede se borró" y yo no les creí del todo' }
    ],
    core: [
      { type: 'intervention', id: 'ca01_i1',
        question: '¿qué pasó, fede? ¿por qué te alejaste tanto?',
        replies: {
          sincero:    { id: 'ca01_i1_s', text: 'Estaba en un pozo feo, Cami. No quería que me vean así y me cerré. Pero ya empecé a cambiarlo.' },
          humor:      { id: 'ca01_i1_h', text: 'Estaba en modo avión de la vida jaja. Igual te felicito por el título, ¡sos enorme!' },
          directo:    { id: 'ca01_i1_d', text: 'Prefería ordenar unas cosas mías primero. Felicitaciones por el consultorio, Cami.' },
          misterioso: { id: 'ca01_i1_m', text: 'Digamos que estoy preparando mi regreso para el Día 30. Y felicidades, doctora 😏' }
        },
        ignored: { id: 'ca01_i1_ig', text: 'che... ¿estás ahí? jaja' }
      },
      { type: 'reactions', for: 'ca01_i1',
        sincero:    [{ id: 'ca01_r1a', text: 'ay fede... gracias por decírmelo sin caretas. sabés que acá estoy, no hace falta esconderse conmigo 💛' }],
        humor:      [{ id: 'ca01_r2a', text: 'jajaja gracias! igual tomá nota: la próxima que te pongas en modo avión, avisame antes 😂' }],
        directo:    [{ id: 'ca01_r3a', text: 'bueno, lo valoro. gracias por acordarte del título, el consultorio me tiene re ilusionada 😊' }],
        misterioso: [{ id: 'ca01_r4a', text: '¿preparando tu regreso?? ahora me dejaste re picando hasta el 30, ¿eh? 😏' }]
      },
      { type: 'intervention', id: 'ca01_i2',
        question: '¿vas a ir seguro al reencuentro del día 30?',
        replies: {
          sincero:    { id: 'ca01_i2_s', text: 'Sí, voy seguro. Quiero llegar bien y volver a mirarlos de frente.' },
          humor:      { id: 'ca01_i2_h', text: 'Obvio que voy, aunque sea para robarte la primera charla antes que Gonza jaja' },
          directo:    { id: 'ca01_i2_d', text: 'Sí. Voy a estar ahí, prometido.' },
          misterioso: { id: 'ca01_i2_m', text: 'Voy... y creo que te vas a llevar una sorpresa cuando me veas entrar 😏' }
        },
        ignored: { id: 'ca01_i2_ig', text: 'bueno, cuando lo confirmes me avisás jaja' }
      },
      { type: 'reactions', for: 'ca01_i2',
        sincero:    [{ id: 'ca01_r5', text: 'me encanta leer eso. nos vemos allá entonces, fede 💛' }],
        humor:      [{ id: 'ca01_r6', text: 'jajaja trato hecho, lugar reservado lejos del micrófono de Gonza 😂' }],
        directo:    [{ id: 'ca01_r7', text: 'promesa anotada. me alegra un montón que vuelvas 😊' }],
        misterioso: [{ id: 'ca01_r8', text: '¡otra pista más! voy a estar contando los días para ver esa entrada 👀' }]
      }
    ],
    close: [
      { id: 'ca01_cl1', text: 'te dejo que sigo ordenando cosas del consultorio. ¡cuidate, fede! 😊' }
    ],
    closeAfterIgnore: [
      { id: 'ca01_ci1', text: 'parece que andás ocupado... hablamos después, ¡un abrazo!' }
    ],
    effect: { trust: 2, affinity: 2 }
  },

  // ─── CAMI 2 · "Vi tu post" · requiere post de Fede ───
  cami_arc_02: {
    id: 'cami_arc_02', contact: 'cami', fromDay: 5, untilDay: 15,
    timeWindow: ['14:00', '21:30'], priority: 3, requires: { igPost: true },
    subject: 'tu publicación en Insta',
    greeting: [
      { id: 'ca02_g1', text: 'holaaa 😊 ¿tengo un minuto de tu regreso triunfal?' }
    ],
    context: [
      { id: 'ca02_c1', text: 'vi lo que subiste en Insta... "{lastPost}". che, {lastPostLead}, una onda de estar volviendo en serio' }
    ],
    core: [
      { type: 'intervention', id: 'ca02_i1',
        question: '¿qué te hizo cambiar el chip así?',
        replies: {
          sincero:    { id: 'ca02_i1_s', text: 'Un día me cansé de verme apagado. Empecé a entrenar, cuidarme y ordenar mi rutina de a poco.' },
          humor:      { id: 'ca02_i1_h', text: 'Descubrí la luz del sol y el jabón facial, tecnología de punta jaja' },
          directo:    { id: 'ca02_i1_d', text: 'Gimnasio, descanso y disciplina. Paso a paso.' },
          misterioso: { id: 'ca02_i1_m', text: 'Eso es solo un adelanto. El Día 30 recién ves la versión completa 😏' }
        },
        ignored: { id: 'ca02_i1_ig', text: 'mmm... ¿me dejaste con la intriga?' }
      },
      { type: 'reactions', for: 'ca02_i1',
        sincero:    [{ id: 'ca02_r1', text: 'se te nota muchísimo en la mirada, en serio. me alegro un montón por vos 💛' }],
        humor:      [{ id: 'ca02_r2', text: 'jajaja bueno, te queda bárbaro el combo sol + jabón 😂' }],
        directo:    [{ id: 'ca02_r3', text: 'qué bien suena eso, sin excusas. ya se nota la diferencia ✨' }],
        misterioso: [{ id: 'ca02_r4', text: '¿un adelanto nomás?! Fede, me estás dejando re ansiosa por el 30 jaja' }]
      },
      { type: 'intervention', id: 'ca02_i2',
        question: '¿me prometés que si un día bajonea no te volvés a encerrar?',
        replies: {
          sincero:    { id: 'ca02_i2_s', text: 'Te lo prometo. Ya entendí que aislarse empeora todo; prefiero escribirte.' },
          humor:      { id: 'ca02_i2_h', text: 'Prometido, y si desaparezco tenés permiso de mandarme memes de rescate 😂' },
          directo:    { id: 'ca02_i2_d', text: 'Prometido. Esta vez me quedo.' },
          misterioso: { id: 'ca02_i2_m', text: 'Esta vez no hay cueva que me frene, vas a ver 😏' }
        },
        ignored: { id: 'ca02_i2_ig', text: 'igual ya sabés dónde encontrarme 💛' }
      },
      { type: 'reactions', for: 'ca02_i2',
        sincero:    [{ id: 'ca02_r5', text: 'eso quería leer. me hace muy feliz verte así de firme 💛' }],
        humor:      [{ id: 'ca02_r6', text: 'jajaja carpeta de memes de rescate lista por las dudas 😂' }],
        directo:    [{ id: 'ca02_r7', text: 'hecho. qué lindo escucharte tan seguro 😊' }],
        misterioso: [{ id: 'ca02_r8', text: 'jajaja me encanta esa seguridad nueva que traés ✨' }]
      }
    ],
    close: [
      { id: 'ca02_cl1', text: 'bueno, te dejo seguir con tu día. la promo no se va a esperar lo que se viene el 30 😉' }
    ],
    closeAfterIgnore: [
      { id: 'ca02_ci1', text: 'igual lo que dije vale: se te nota distinto. ¡hablamos!' }
    ],
    effect: { trust: 2, affinity: 2 }
  },

  // ─── CAMI 3 · "Algo estás tramando" · requiere Glow Up 24+ ───
  cami_arc_03: {
    id: 'cami_arc_03', contact: 'cami', fromDay: 9, untilDay: 18,
    timeWindow: ['16:00', '22:30'], priority: 4, requires: { minGlowUp: 24 },
    subject: 'los comentarios sobre tu cambio',
    greeting: [
      { id: 'ca03_g1', text: 'holaaa detective 😄 me llegaron rumores del barrio...' }
    ],
    context: [
      { id: 'ca03_c1', text: 'me contaron que te cruzaron saliendo de entrenar y que estás re enfocado en vos. ¿por qué tanto secreto antes del Día 30? 👀' }
    ],
    core: [
      { type: 'intervention', id: 'ca03_i1',
        question: '¿estás guardando la sorpresa para el asado?',
        replies: {
          sincero:    { id: 'ca03_i1_s', text: 'Un poco sí. Quiero sorprenderlos, pero sobre todo quiero sentirme bien conmigo antes de reencontrarme con vos.' },
          humor:      { id: 'ca03_i1_h', text: 'Operación Alfombra Roja en marcha, Cami. Ni los paparazzi tienen permiso todavía jaja' },
          directo:    { id: 'ca03_i1_d', text: 'Sí. Quiero llegar al 30 en mi mejor versión, sin apurar nada.' },
          misterioso: { id: 'ca03_i1_m', text: 'Si te muestro todo ahora arruino la entrada del Día 30 😏' }
        },
        ignored: { id: 'ca03_i1_ig', text: 'jaja ese silencio confirma mis sospechas 👀' }
      },
      { type: 'reactions', for: 'ca03_i1',
        sincero:    [{ id: 'ca03_r1', text: 'ay fede... "antes de reencontrarme con vos" me dejó sonriendo sola frente al celu 💛' }],
        humor:      [{ id: 'ca03_r2', text: 'jajaja Operación Alfombra Roja! bueno, me quedo en primera fila entonces 😂' }],
        directo:    [{ id: 'ca03_r3', text: 'qué determinación, me gusta muchísimo verte así de enfocado ✨' }],
        misterioso: [{ id: 'ca03_r4', text: 'sos imposible con el suspenso jaja pero admito que funciona!' }]
      },
      { type: 'intervention', id: 'ca03_i2',
        question: '¿y un café rápido antes del 30 te animás o seguimos en modo secreto?',
        replies: {
          sincero:    { id: 'ca03_i2_s', text: 'Si coincidimos en la cafetería me encantaría charlar tranquilos, sin caretas.' },
          humor:      { id: 'ca03_i2_h', text: 'Café sí, pero con anteojos oscuros para no spoilear el look final jaja' },
          directo:    { id: 'ca03_i2_d', text: 'Dame unos días más de entreno y nos vemos antes del asado.' },
          misterioso: { id: 'ca03_i2_m', text: 'Quizás aparezca cuando menos te lo esperes... o directo el 30 👀' }
        },
        ignored: { id: 'ca03_i2_ig', text: 'bueno, queda abierto por si pintan ganas ☕' }
      },
      { type: 'reactions', for: 'ca03_i2',
        sincero:    [{ id: 'ca03_r5', text: 'me encantaría, en serio. avisame cuando estés listo y coordinamos ☕💛' }],
        humor:      [{ id: 'ca03_r6', text: 'jajaja acepto el café incógnito con anteojos y todo 😂' }],
        directo:    [{ id: 'ca03_r7', text: 'perfecto, respetado. metele con todo que acá te espero 😊' }],
        misterioso: [{ id: 'ca03_r8', text: 'qué personaje estás hecho jaja te tomo la palabra 👀' }]
      }
    ],
    close: [
      { id: 'ca03_cl1', text: 'seguí metiéndole así, Fede. ya hasta se siente distinto hablar con vos 💛' }
    ],
    closeAfterIgnore: [
      { id: 'ca03_ci1', text: 'te dejo seguir con tu operación secreta jaja ¡nos leemos!' }
    ],
    effect: { trust: 2, affinity: 2 }
  },

  // ─── CAMI 4 · "Control de verdad" · días 14–22 ───
  cami_arc_04: {
    id: 'cami_arc_04', contact: 'cami', fromDay: 14, untilDay: 22,
    timeWindow: ['18:00', '22:30'], priority: 3, requires: { minTrust: 30 },
    subject: 'cómo venís por dentro',
    greeting: [
      { id: 'ca04_g1', text: 'holaaa, hoy paso en modo charla real, ¿tenés un minuto? 😊' }
    ],
    context: [
      { id: 'ca04_c1', text: 'en el consultorio veo mucha gente queriendo cambiar todo en una semana. vos llevás días sosteniéndolo en silencio y quería saber cómo estás de verdad' }
    ],
    core: [
      { type: 'intervention', id: 'ca04_i1',
        question: 'más allá de lo físico, ¿cómo te sentís hoy, fede?',
        replies: {
          sincero:    { id: 'ca04_i1_s', text: 'Mucho más tranquilo. Sigo teniendo días pesados, pero ya no me tiran abajo ni me hacen desaparecer.' },
          humor:      { id: 'ca04_i1_h', text: 'Doctora, el paciente sonríe más, cocina decente y ya sobrevivió al gym sin llorar jaja' },
          directo:    { id: 'ca04_i1_d', text: 'Firme y con la cabeza ordenada. Mejor que hace meses.' },
          misterioso: { id: 'ca04_i1_m', text: 'Más seguro que nunca. Me hacía falta demostrarme de qué soy capaz 😏' }
        },
        ignored: { id: 'ca04_i1_ig', text: 'fede... no me dejes en visto justo hoy 😅' }
      },
      { type: 'reactions', for: 'ca04_i1',
        sincero:    [{ id: 'ca04_r1', text: '"ya no me tiran abajo"... eso vale mil veces más que cualquier espejo, fede 💛' }],
        humor:      [{ id: 'ca04_r2', text: 'jajaja alta evolución clínica, aprobado con diez 😂' }],
        directo:    [{ id: 'ca04_r3', text: 'qué paz leerte así de claro. de verdad me alegra mucho ✨' }],
        misterioso: [{ id: 'ca04_r4', text: 'y se re nota esa seguridad, hasta por chat cambia la vibra 😏' }]
      },
      { type: 'intervention', id: 'ca04_i2',
        question: '¿qué esperás vos del reencuentro aparte de la foto?',
        replies: {
          sincero:    { id: 'ca04_i2_s', text: 'Poder sentarme al lado tuyo y charlar toda la tarde sintiendo que no tengo nada que ocultar.' },
          humor:      { id: 'ca04_i2_h', text: 'Que Gonza no acapare la parrilla ni el parlante, y tener un rato para hablar con vos jaja' },
          directo:    { id: 'ca04_i2_d', text: 'Pasarla bien y cerrar esta etapa con la gente que quiero.' },
          misterioso: { id: 'ca04_i2_m', text: 'Que cuando me veas llegar sientas que valió cada día de espera 😉' }
        },
        ignored: { id: 'ca04_i2_ig', text: 'bueno, me lo contás en persona el 30 😉' }
      },
      { type: 'reactions', for: 'ca04_i2',
        sincero:    [{ id: 'ca04_r5', text: 'ay fede... yo también espero exactamente ese rato con vos 💛' }],
        humor:      [{ id: 'ca04_r6', text: 'jajaja trato cerrado, lo mandamos a Gonza a cuidar las brasas 😂' }],
        directo:    [{ id: 'ca04_r7', text: 'simple y sincero. así va a ser, vas a ver 😊' }],
        misterioso: [{ id: 'ca04_r8', text: 'ya siento que va a valer la pena, no tenés que convencerme 💛' }]
      }
    ],
    close: [
      { id: 'ca04_cl1', text: 'cuidate mucho estos días, fede. acá estoy siempre que necesites hablar 💛' }
    ],
    closeAfterIgnore: [
      { id: 'ca04_ci1', text: 'cuando quieras me contestás tranqui, sigo acá 😊' }
    ],
    effect: { trust: 3, affinity: 2 }
  },

  // ─── CAMI 5 · "Ganas de verte el 30" · días 21–27 ───
  cami_arc_05: {
    id: 'cami_arc_05', contact: 'cami', fromDay: 21, untilDay: 27,
    timeWindow: ['12:00', '21:30'], priority: 3, requires: null,
    subject: 'la previa del reencuentro',
    greeting: [
      { id: 'ca05_g1', text: 'holaaa! ¿ya caíste que falta menos de una semana para el 30? 😍' }
    ],
    context: [
      { id: 'ca05_c1', text: 'estoy cerrando todo para el patio de Don Tito. los chicos andan re manija y yo admito que la que más ganas tiene de verte llegar soy yo 😅' }
    ],
    core: [
      { type: 'intervention', id: 'ca05_i1',
        question: '¿llegás temprano o querés caer cuando esté todo el mundo?',
        replies: {
          sincero:    { id: 'ca05_i1_s', text: 'Temprano, con vos. Prefiero saludar tranqui antes de que se llene de ruido.' },
          humor:      { id: 'ca05_i1_h', text: 'Llego justo para inspeccionar el fuego y hacer entrada dramática jaja' },
          directo:    { id: 'ca05_i1_d', text: 'A horario. Ahí voy a estar desde el arranque.' },
          misterioso: { id: 'ca05_i1_m', text: 'Llego cuando menos te distraigas... y quiero ver tu cara primero 😉' }
        },
        ignored: { id: 'ca05_i1_ig', text: 'fede no te desaparezcas ahora que ya llegamos jaja' }
      },
      { type: 'reactions', for: 'ca05_i1',
        sincero:    [{ id: 'ca05_r1', text: 'te tomo la palabra. llegá temprano así charlamos antes del caos 💛' }],
        humor:      [{ id: 'ca05_r2', text: 'jajaja si hacés entrada dramática te aplaudo desde la mesa 😂' }],
        directo:    [{ id: 'ca05_r3', text: 'me encanta, cero vueltas. allá nos vemos 😊' }],
        misterioso: [{ id: 'ca05_r4', text: 'uy qué presión, ahora voy a estar mirando la puerta cada dos minutos 👀💛' }]
      }
    ],
    close: [
      { id: 'ca05_cl1', text: 'nos vemos en nada, fede. vení con ganas de disfrutar ✨' }
    ],
    closeAfterIgnore: [
      { id: 'ca05_ci1', text: 'igual ya sabés: te guardo lugar el 30 😊' }
    ],
    effect: { trust: 2, affinity: 2 }
  },

  // ─── CAMI 6 · "La noche antes de vernos" · días 26–30 ───
  cami_arc_06: {
    id: 'cami_arc_06', contact: 'cami', fromDay: 26, untilDay: 30,
    timeWindow: ['20:00', '23:45'], priority: 4, requires: null,
    subject: 'la noche antes del Día 30',
    greeting: [
      { id: 'ca06_g1', text: 'holaaa... ¿estás despierto? se acerca el 30 y no me puedo dormir 😅' }
    ],
    context: [
      { id: 'ca06_c1', text: 'pensaba en todo este mes. al principio pensé que no ibas a aparecer, y hoy todo el mundo comenta lo enfocado y distinto que estás' }
    ],
    core: [
      { type: 'intervention', id: 'ca06_i1',
        question: '¿qué sentís ahora que ya casi estamos ahí, fede?',
        replies: {
          sincero:    { id: 'ca06_i1_s', text: 'Nervios lindos. Quiero que me veas bien y que sintamos que este mes valió la pena de verdad.' },
          humor:      { id: 'ca06_i1_h', text: 'Solo espero no tropezarme al entrar haciendo facha jaja' },
          directo:    { id: 'ca06_i1_d', text: 'Tranquilo y con ganas. Hice todo lo que tenía que hacer.' },
          misterioso: { id: 'ca06_i1_m', text: 'Solo guardame una mirada cuando cruce la puerta del patio 😉' }
        },
        ignored: { id: 'ca06_i1_ig', text: 'che... me dejaste con las mariposas sola acá jaja' }
      },
      { type: 'reactions', for: 'ca06_i1',
        sincero:    [{ id: 'ca06_r1', text: 'ya valió la pena, fede. para mí ya ganaste antes de entrar 💛' }],
        humor:      [{ id: 'ca06_r2', text: 'jajaja si te tropezás finjo que era un paso de baile 😂' }],
        directo:    [{ id: 'ca06_r3', text: 'esa tranquilidad tuya dice todo lo que creciste este mes ✨' }],
        misterioso: [{ id: 'ca06_r4', text: 'te la guardo desde ahora. no sabés las ganas que tengo de verte 👀💛' }]
      }
    ],
    close: [
      { id: 'ca06_cl1', text: 'descansá bien, fede. nos vemos en la foto completa esta vez 💛' }
    ],
    closeAfterIgnore: [
      { id: 'ca06_ci1', text: 'dormí bien igual, ¡nos vemos en el patio! 💛' }
    ],
    effect: { trust: 2, affinity: 3 }
  }
};
