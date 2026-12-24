/* ============================================================================
   PRIVADOS V6.4 — PARTE 2: arcos de GONZA
   Amigo leal y directo: apoya el regreso, nota el Glow Up físico/actitud de Fede
   y arma la previa sin relleno repetitivo.
   ============================================================================ */

const PRIVADOS_ARCS_GONZA = {

  // ─── GONZA 1 · "El regreso" · días 1–6 ───
  gonza_arc_01: {
    id: 'gonza_arc_01', contact: 'gonza', fromDay: 1, untilDay: 6,
    timeWindow: ['11:00', '23:00'], priority: 4, requires: null,
    subject: 'tu vuelta a la promo',
    greeting: [
      { id: 'ga01_g1', text: 'eeeeel feeeede 🙌 ¿apareciste por fin, hermano?' }
    ],
    context: [
      { id: 'ga01_c1', text: 'ayer en la cancha marcos decía que estabas en modo fantasma y yo te defendí a muerte. tirame algo real para decirles si vas a caer el 30' }
    ],
    core: [
      { type: 'intervention', id: 'ga01_i1',
        question: '¿estás volviendo de verdad o es amague?',
        replies: {
          sincero:    { id: 'ga01_i1_s', text: 'Estaba hecho pelota, Gonza, por eso me alejé. Pero arranqué a cambiar en serio y el 30 voy.' },
          humor:      { id: 'ga01_i1_h', text: 'Estoy en entrenamiento secreto, hermano. El Día 30 cobro entrada jajaja' },
          directo:    { id: 'ga01_i1_d', text: 'Estoy ordenando mi vida y entrenando. El 30 estoy ahí.' },
          misterioso: { id: 'ga01_i1_m', text: 'Deciles que no se acostumbren al Fede viejo. Eso nomás 😏' }
        },
        ignored: { id: 'ga01_i1_ig', text: 'fede... me dejaste colgado con la defensa jajaja' }
      },
      { type: 'reactions', for: 'ga01_i1',
        sincero:    [{ id: 'ga01_r1', text: 'gracias por contármelo sin vueltas, loco. sabés que contás conmigo para lo que sea 🙌' }],
        humor:      [{ id: 'ga01_r3', text: 'jajaja entrenamiento secreto! me encanta, te guardo el misterio con la banda' }],
        directo:    [{ id: 'ga01_r4', text: 'me gusta esa seguridad. así te quiero ver, hermano 🔥' }],
        misterioso: [{ id: 'ga01_r5', text: 'uhh mirá cómo tiró la bomba y se fue! el 30 se arma show entonces 😎' }]
      },
      { id: 'ga01_v1', text: 'gonza te manda un audio saliendo de la cancha', voiceNote: 9 }
    ],
    close: [
      { id: 'ga01_cl1', text: 'nos vemos pronto en la canchita, crack. no aflojes 🙌' }
    ],
    closeAfterIgnore: [
      { id: 'ga01_ci1', text: 'bueno crack, cuando te liberes avisame y tiramos unos pases!' }
    ],
    effect: { affinity: 2, trust: 1 }
  },

  // ─── GONZA 2 · "Se empieza a notar" · requiere Glow Up 26+ ───
  gonza_arc_02: {
    id: 'gonza_arc_02', contact: 'gonza', fromDay: 6, untilDay: 15,
    timeWindow: ['12:00', '23:00'], priority: 4, requires: { minGlowUp: 26 },
    subject: 'el cambio que ya se ve',
    greeting: [
      { id: 'ga02_g1', text: 'BOENA Fede! che, te cruzaron ayer por el barrio y ya están comentando 👀' }
    ],
    context: [
      { id: 'ga02_c1', text: 'dicen que caminás distinto, más prolijo y hasta con otra cara. pará un poco que nos vas a dejar mal parados al resto jajaja' }
    ],
    core: [
      { type: 'intervention', id: 'ga02_i1',
        question: '¿qué onda ese cambio que ya se está notando?',
        replies: {
          sincero:    { id: 'ga02_i1_s', text: 'Le estoy metiendo constancia al gym, la piel y la ropa. Por fin me siento cómodo saliendo a la calle.' },
          humor:      { id: 'ga02_i1_h', text: 'Y eso que todavía estoy en versión beta, hermano. Esperá al parche del Día 30 😂' },
          directo:    { id: 'ga02_i1_d', text: 'Entrenar, comer bien y cuidarme. Era hora.' },
          misterioso: { id: 'ga02_i1_m', text: 'Si eso ya llamó la atención, el 30 no me van a reconocer 😏' }
        },
        ignored: { id: 'ga02_i1_ig', text: 'dale che, tirame aunque sea el secreto del champú jajaja' }
      },
      { type: 'reactions', for: 'ga02_i1',
        sincero:    [{ id: 'ga02_r1', text: 'hermano, me da una alegría gigante leerte así. se re nota cuando alguien se vuelve a querer!' }],
        humor:      [{ id: 'ga02_r2', text: 'JAJAJA "versión beta"! necesito ver ese parche del Día 30 ya mismo 😂' }],
        directo:    [{ id: 'ga02_r3', text: 'puro mérito tuyo, loco. seguí firme que vas volando 🔥' }],
        misterioso: [{ id: 'ga02_r4', text: 'hasta Cami me preguntó el otro día si sabía qué estabas haciendo, imaginate 👀' }]
      },
      { type: 'intervention', id: 'ga02_i2',
        question: '¿te pasás por la canchita esta semana a despejarte un rato?',
        replies: {
          sincero:    { id: 'ga02_i2_s', text: 'De una, me sirve moverme y reírme un rato con ustedes sin presión.' },
          humor:      { id: 'ga02_i2_h', text: 'Voy, pero ahora que corro más capaz hasta te tiro un caño jaja' },
          directo:    { id: 'ga02_i2_d', text: 'Dale. Paso por la canchita en estos días.' },
          misterioso: { id: 'ga02_i2_m', text: 'Voy un rato corto así no me pierdo el ritmo de entreno 😏' }
        },
        ignored: { id: 'ga02_i2_ig', text: 'bueno, cuando pinten ganas caés directo a la canchita!' }
      },
      { type: 'reactions', for: 'ga02_i2',
        sincero:    [{ id: 'ga02_r5', text: 'hecho! la canchita siempre te recibe como en casa hermano ⚽' }],
        humor:      [{ id: 'ga02_r6', text: 'JAJAJA quiero ver ese caño en vivo, traé rodilleras 😂' }],
        directo:    [{ id: 'ga02_r7', text: 'listo crack, te espero allá!' }],
        misterioso: [{ id: 'ga02_r8', text: 'qué disciplina metiste eh, da gusto verte tan metido!' }]
      }
    ],
    close: [
      { id: 'ga02_cl1', text: 'seguí así hermano, Cami y la banda van a quedar locos el 30 🔥' }
    ],
    closeAfterIgnore: [
      { id: 'ga02_ci1', text: 'cualquier cosa me avisás y nos juntamos en la canchita, abrazo!' }
    ],
    effect: { affinity: 2, trust: 1 }
  },

  // ─── GONZA 3 · "Chisme de la promo" · días 9–17 ───
  gonza_arc_03: {
    id: 'gonza_arc_03', contact: 'gonza', fromDay: 9, untilDay: 17,
    timeWindow: ['13:00', '22:30'], priority: 2, requires: null,
    subject: 'Cami preguntó por vos',
    greeting: [
      { id: 'ga03_g1', text: 'che fede, ¿estás? 🙌 chisme rápido y importante:' }
    ],
    context: [
      { id: 'ga03_c1', text: 'Cami me preguntó dos veces si vos ya estabas re firme para el 30 y tiró un "lo noto distinto últimamente" con sonrisa 👀' }
    ],
    core: [
      { type: 'intervention', id: 'ga03_i1',
        question: '¿qué onda vos con Cami, tirame la posta? 😂',
        replies: {
          sincero:    { id: 'ga03_i1_s', text: 'Me importa mucho, Gonza. Por eso también quiero llegar al 30 siendo mi mejor versión.' },
          humor:      { id: 'ga03_i1_h', text: 'Información clasificada hermano, ni bajo tortura de chori suelto data jaja' },
          directo:    { id: 'ga03_i1_d', text: 'Nos llevamos bien y el 30 charlaremos tranquilos allá.' },
          misterioso: { id: 'ga03_i1_m', text: 'Digamos que el Día 30 va a ser una gran noche para los dos 😉' }
        },
        ignored: { id: 'ga03_i1_ig', text: 'jajaja ese visto te delató más que mil palabras 👀' }
      },
      { type: 'reactions', for: 'ga03_i1',
        sincero:    [{ id: 'ga03_r1', text: 'hermano... te banco A MORIR. se nota que vas con todo y con el corazón en su lugar 💛' }],
        humor:      [{ id: 'ga03_r2', text: 'JAJAJA "tortura de chori", respeto el código de agente secreto 😂' }],
        directo:    [{ id: 'ga03_r3', text: 'me parece lo más sano del mundo. vos tranquilo que la ocasión va a estar servida 😎' }],
        misterioso: [{ id: 'ga03_r4', text: 'VAMOOOO! guardame invitación para esa novela eh 🔥' }]
      }
    ],
    close: [
      { id: 'ga03_cl1', text: 'dale crack, yo te cubro cualquier cosa en el grupo. ¡abrazo!' }
    ],
    closeAfterIgnore: [
      { id: 'ga03_ci1', text: 'no te hago más bullying por hoy jajaja nos vemos!' }
    ],
    effect: { affinity: 2 }
  },

  // ─── GONZA 4 · "Gonza baja la guardia" · días 14–23 ───
  gonza_arc_04: {
    id: 'gonza_arc_04', contact: 'gonza', fromDay: 14, untilDay: 23,
    timeWindow: ['19:00', '23:30'], priority: 3, requires: null,
    subject: 'la charla sincera de Gonza',
    greeting: [
      { id: 'ga04_g1', text: 'holaaa fede, ¿andás despierto?' }
    ],
    context: [
      { id: 'ga04_c1', text: 'me sinceré un toque: el laburo me tiene re quemado y hace semanas que no cumplo ni un plan para mí. veo cómo te ordenaste vos este mes y me dio envidia sana' }
    ],
    core: [
      { type: 'intervention', id: 'ga04_i1',
        question: '¿cómo hiciste para cortar la racha y arrancar en serio?',
        replies: {
          sincero:    { id: 'ga04_i1_s', text: 'Dejé de esperar el lunes perfecto, Gonza. Elegí una cosa chiquita por día y la sostuve.' },
          humor:      { id: 'ga04_i1_h', text: 'Me miré al espejo, me asusté un poco y empecé con una ducha fría jaja. Arrancá de a poco!' },
          directo:    { id: 'ga04_i1_d', text: 'Poniendo una hora fija al día que no se negocia con nadie.' },
          misterioso: { id: 'ga04_i1_m', text: 'Decidí que en 30 días nadie me iba a reconocer. Cuando quieras te paso mi rutina.' }
        },
        ignored: { id: 'ga04_i1_ig', text: 'perdoná si tiré mala onda a esta hora, hermano' }
      },
      { type: 'reactions', for: 'ga04_i1',
        sincero:    [{ id: 'ga04_r1', text: 'tenés toda la razón, loco. hace dos semanas eras vos el perdido y hoy me estás dando cátedra a mí 🙏' }],
        humor:      [{ id: 'ga04_r2', text: 'jajaja la ducha fría terapéutica, mañana la pruebo sin llorar 😂' }],
        directo:    [{ id: 'ga04_r3', text: 'anotado: una hora mía no negociable. gracias por el cable a tierra, hermano' }],
        misterioso: [{ id: 'ga04_r4', text: 'te tomo la palabra eh, después me contás bien cómo la armaste!' }]
      }
    ],
    close: [
      { id: 'ga04_cl1', text: 'gracias por escuchar, fede. de verdad se siente distinto hablar con vos ahora 🙌' }
    ],
    closeAfterIgnore: [
      { id: 'ga04_ci1', text: 'todo bien loco, igual gracias por estar. ¡abrazo!' }
    ],
    effect: { affinity: 2, trust: 2 }
  },

  // ─── GONZA 5 · "Recta final · Estás hecho otro" · requiere Glow Up 48+ ───
  gonza_arc_05: {
    id: 'gonza_arc_05', contact: 'gonza', fromDay: 22, untilDay: 30,
    timeWindow: ['10:00', '23:00'], priority: 4, requires: { minGlowUp: 48 },
    subject: 'la recta final del cambio',
    greeting: [
      { id: 'ga05_g1', text: 'FEDEEEEE 🙌 loco, te vi de lejos hoy y casi paso de largo' }
    ],
    context: [
      { id: 'ga05_c1', text: 'no es joda: la postura, los hombros, la cara, la pinta... metiste terrible cambio en menos de un mes! la promo no tiene idea de lo que va a entrar al patio el Día 30 🔥' }
    ],
    core: [
      { type: 'intervention', id: 'ga05_i1',
        question: '¿listo para entrar y romper todo el 30?',
        replies: {
          sincero:    { id: 'ga05_i1_s', text: 'Gracias hermano. Me costó un montón llegar acá, pero ahora voy al asado con orgullo real.' },
          humor:      { id: 'ga05_i1_h', text: 'Prepará la alfombra roja y las cámaras que entramos en cámara lenta jajaja' },
          directo:    { id: 'ga05_i1_d', text: 'Listo. Nos vemos allá y festejamos como corresponde.' },
          misterioso: { id: 'ga05_i1_m', text: 'Guardo el último toque para ese día. Va a estar épico 😎' }
        },
        ignored: { id: 'ga05_i1_ig', text: 'el campeón ya está en modo zen antes de la final jajaja' }
      },
      { type: 'reactions', for: 'ga05_i1',
        sincero:    [{ id: 'ga05_r1', text: 'como corresponde hermano! te lo ganaste sudando cada día, orgullo total 🔥' }],
        humor:      [{ id: 'ga05_r2', text: 'JAJAJA ya pongo música épica apenas cruces el portón 😎' }],
        directo:    [{ id: 'ga05_r3', text: 'ahí nos vemos crack, va a ser inolvidable!' }],
        misterioso: [{ id: 'ga05_r4', text: '¡el toque final! Cami no va a poder ni disimular la sonrisa 😂🔥' }]
      }
    ],
    close: [
      { id: 'ga05_cl1', text: 'nos vemos el 30 en el patio, hermano. ¡a disfrutarlo! 🙌' }
    ],
    closeAfterIgnore: [
      { id: 'ga05_ci1', text: '¡nos vemos el 30 crack, llegá con toda la facha!' }
    ],
    effect: { affinity: 2, trust: 2 }
  }
};
