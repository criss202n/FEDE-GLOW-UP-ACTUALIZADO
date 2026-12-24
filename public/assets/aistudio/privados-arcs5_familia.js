/* ============================================================================
   PRIVADOS V6.4 — PARTE 5: arcos de MAMÁ y PAPÁ
   Mezcla de charlas productivas (comida, orden, plata, constancia, ropa)
   y relleno cotidiano bien real (tuppers, facturas de luz, vecinas, fútbol).
   ============================================================================ */

const PRIVADOS_ARCS_MAMA = {

  // ─── MAMÁ 1 · PRODUCTIVO · "Comida de verdad" · días 2–8 ───
  mama_arc_01: {
    id: 'mama_arc_01', contact: 'mama', fromDay: 2, untilDay: 8,
    timeWindow: ['10:00', '21:30'], priority: 3, requires: null,
    subject: 'comida casera y energía',
    greeting: [
      { id: 'mm01_g1', text: 'Hola hijo, ¿ya comiste algo de verdad hoy o seguís a base de porquerías?' }
    ],
    context: [
      { id: 'mm01_c1', text: 'pasé por la verdulería y me acordé de vos. si me avisás qué te falta te separo algo casero para la semana' }
    ],
    core: [
      { type: 'intervention', id: 'mm01_i1',
        question: '¿cómo venís con las comidas en serio?',
        replies: {
          sincero:    { id: 'mm01_i1_s', text: 'Estoy tratando de dejar el delivery y cocinar más, ma. Me cuesta, pero le meto.' },
          humor:      { id: 'mm01_i1_h', text: 'Hoy tomé agua y comí una manzana, creo que ya califico como adulto funcional jaja.' },
          directo:    { id: 'mm01_i1_d', text: 'Si me dejás algo de comida casera y fruta, me salva la semana entera.' },
          misterioso: { id: 'mm01_i1_m', text: 'Tranqui ma, estoy en modo cambio serio. En unos días vas a ver la heladera.' }
        },
        ignored: { id: 'mm01_i1_ig', text: 'bueno, igual te dejo comida en un tupper porque ya te conozco' }
      },
      { type: 'reactions', for: 'mm01_i1',
        sincero:    [{ id: 'mm01_r1', text: 'qué bien me hace leer eso, Fede. empezá de a poco que el cuerpo lo agradece al toque 💕' }],
        humor:      [{ id: 'mm01_r2', text: 'jajaja con una manzana no sobrevivís ni al mediodía, payaso 😂' }],
        directo:    [{ id: 'mm01_r3', text: 'hecho. ahí te paso ingredientes y algo sano para merendar' }],
        misterioso: [{ id: 'mm01_r4', text: 'ay qué misterio el nene… mientras no esté vacía esa heladera, te creo!' }]
      }
    ],
    close: [
      { id: 'mm01_cl1', text: 'te dejé comida casera y snacks sanos guardados. comé a horario, hijo 💕' }
    ],
    closeAfterIgnore: [
      { id: 'mm01_ci1', text: 'bueno, cuando veas el tupper avisame que no quiero que se eche a perder' }
    ],
    effect: { trust: 2, affinity: 2, energy: 8, stats: { confianza: 2 }, foodStock: { ingredients: 1, snacks: 1 } }
  },

  // ─── MAMÁ 2 · RELLENO · "El tupper desaparecido" · días 6–14 ───
  mama_arc_02: {
    id: 'mama_arc_02', contact: 'mama', fromDay: 6, untilDay: 14,
    timeWindow: ['11:00', '22:00'], priority: 1, requires: null,
    subject: 'el tupper perdido',
    greeting: [
      { id: 'mm02_g1', text: 'Fede, pregunta seria y sin mentir.' }
    ],
    context: [
      { id: 'mm02_c1', text: '¿dónde está el tupper de tapa roja que te llevaste el mes pasado? lo estoy buscando por toda la cocina' }
    ],
    core: [
      { type: 'intervention', id: 'mm02_i1',
        question: '¿sobrevivió o ya tiene vida propia adentro?',
        replies: {
          sincero:    { id: 'mm02_i1_s', text: 'Creo que está atrás de la compu… hoy lo lavo bien y te lo devuelvo, perdón ma.' },
          humor:      { id: 'mm02_i1_h', text: 'Tapa roja… ese ya sacó DNI y paga alquiler en mi escritorio 😂' },
          directo:    { id: 'mm02_i1_d', text: 'Ahora lo busco y te lo dejo en la cocina lavado.' },
          misterioso: { id: 'mm02_i1_m', text: 'Hay misterios de esta casa que es mejor no abrir todavía…' }
        },
        ignored: { id: 'mm02_i1_ig', text: 'tu silencio lo confirma todo, Federico' }
      },
      { type: 'reactions', for: 'mm02_i1',
        sincero:    [{ id: 'mm02_r1', text: 'gracias hijo, si está lavado te perdono todo jaja' }],
        humor:      [{ id: 'mm02_r2', text: 'JAJAJA no me hagas reír que igual lo vas a tener que fregar con agua caliente!' }],
        directo:    [{ id: 'mm02_r3', text: 'eso quiero ver. un milagro doméstico' }],
        misterioso: [{ id: 'mm02_r4', text: 'si le creció pelo te lo tiro por la ventana eh 🙄' }]
      }
    ],
    close: [
      { id: 'mm02_cl1', text: 'bueno me quedé más tranquila… más o menos 😂 un beso hijo' }
    ],
    closeAfterIgnore: [
      { id: 'mm02_ci1', text: 'después no me digas que no te aviso cuando aparezca un hongo nuevo' }
    ],
    effect: { affinity: 2, trust: 2, stats: { social: 1 } }
  },

  // ─── MAMÁ 3 · PRODUCTIVO · "La pieza y la cabeza" · días 10–19 ───
  mama_arc_03: {
    id: 'mama_arc_03', contact: 'mama', fromDay: 10, untilDay: 19,
    timeWindow: ['09:30', '20:30'], priority: 3, requires: null,
    subject: 'orden y aire limpio',
    greeting: [
      { id: 'mm03_g1', text: 'Buen día hijo, te hago una preguntita de madre hincha' }
    ],
    context: [
      { id: 'mm03_c1', text: '¿abriste la ventana hoy? cuando dormís y trabajás en un lugar ordenado te cambia hasta el humor, en serio' }
    ],
    core: [
      { type: 'intervention', id: 'mm03_i1',
        question: '¿cómo venís con el cuarto y el descanso?',
        replies: {
          sincero:    { id: 'mm03_i1_s', text: 'Tenés razón ma. Los días que ordeno y ventilo me siento con mucha más cabeza.' },
          humor:      { id: 'mm03_i1_h', text: 'Ya entra sol sin que me haga daño como vampiro, vamos progresando jaja.' },
          directo:    { id: 'mm03_i1_d', text: 'Lo estoy manteniendo limpio y ventilado. Me sirve para no aflojar.' },
          misterioso: { id: 'mm03_i1_m', text: 'Si pasás hoy capaz ni reconocés el cuarto, aviso nomás.' }
        },
        ignored: { id: 'mm03_i1_ig', text: 'aunque no me contestes, abrí esa ventana diez minutos' }
      },
      { type: 'reactions', for: 'mm03_i1',
        sincero:    [{ id: 'mm03_r1', text: 'me alegra tanto escucharte así, Fede. cuidarte el espacio es quererte un poco más' }],
        humor:      [{ id: 'mm03_r2', text: 'jajaja bueno, un vampiro con luz ya es un avance enorme 😂' }],
        directo:    [{ id: 'mm03_r3', text: 'así me gusta. esa constancia te va a servir para todo' }],
        misterioso: [{ id: 'mm03_r4', text: 'mirá vos… después me paso a inspeccionar con lupa eh!' }]
      }
    ],
    close: [
      { id: 'mm03_cl1', text: 'seguí así, hijo. tomá agua y no te trasnoches mirando el techo 💕' }
    ],
    closeAfterIgnore: [
      { id: 'mm03_ci1', text: 'un beso Fede, ventilá igual aunque sea un ratito' }
    ],
    effect: { trust: 2, affinity: 2, energy: 10, stats: { constancia: 3, confianza: 2 } }
  },

  // ─── MAMÁ 4 · RELLENO · "La vecina pregunta por vos" · días 15–24 ───
  mama_arc_04: {
    id: 'mama_arc_04', contact: 'mama', fromDay: 15, untilDay: 24,
    timeWindow: ['16:00', '21:30'], priority: 2, requires: null,
    subject: 'chisme del barrio',
    greeting: [
      { id: 'mm04_g1', text: 'No sabés con quién me crucé recién en la panadería jaja' }
    ],
    context: [
      { id: 'mm04_c1', text: 'Doña Rosa me dijo que te vio salir más arreglado estos días y me preguntó si ya tenés novia 😂' }
    ],
    core: [
      { type: 'intervention', id: 'mm04_i1',
        question: '¿qué le digo la próxima vez que me encare en la esquina?',
        replies: {
          sincero:    { id: 'mm04_i1_s', text: 'Decile que estoy poniéndome las pilas conmigo primero, ma. Que se ría un rato.' },
          humor:      { id: 'mm04_i1_h', text: 'Decile que tengo cinco pretendientas y tres son imaginarias 😂' },
          directo:    { id: 'mm04_i1_d', text: 'Decile que estoy enfocado y en breve me van a ver bien en el barrio.' },
          misterioso: { id: 'mm04_i1_m', text: 'No le digas nada… dejala que se entere después del 30 👀' }
        },
        ignored: { id: 'mm04_i1_ig', text: 'bueno, le voy a decir que te estoy engordando a milanesas y listo' }
      },
      { type: 'reactions', for: 'mm04_i1',
        sincero:    [{ id: 'mm04_r1', text: 'la mejor respuesta que podías dar, hijo. todo lo demás llega solo' }],
        humor:      [{ id: 'mm04_r2', text: 'JAJAJA sos imposible, si le digo eso me chusmea todo el barrio!' }],
        directo:    [{ id: 'mm04_r3', text: 'me encanta escucharte tan seguro. ya se te nota otra cara' }],
        misterioso: [{ id: 'mm04_r4', text: 'ay por dios, hasta a mí me dejás con la intriga jaja' }]
      }
    ],
    close: [
      { id: 'mm04_cl1', text: 'bueno te mando un beso, galán del barrio 😘' }
    ],
    closeAfterIgnore: [
      { id: 'mm04_ci1', text: 'después no te quejes si Doña Rosa te presenta a la sobrina eh' }
    ],
    effect: { affinity: 2, stats: { social: 3, confianza: 2 } }
  },

  // ─── MAMÁ 5 · PRODUCTIVO · "¿Qué te vas a poner el 30?" · días 22–30 ───
  mama_arc_05: {
    id: 'mama_arc_05', contact: 'mama', fromDay: 22, untilDay: 30,
    timeWindow: ['11:00', '22:00'], priority: 3, requires: null,
    subject: 'la ropa del reencuentro',
    greeting: [
      { id: 'mm05_g1', text: 'Fede, ya falta poquito para el asado de tus amigos del 30' }
    ],
    context: [
      { id: 'mm05_c1', text: 'fijate desde ya qué ropa te vas a poner, que no te agarre a las apuradas con la remera arrugada de siempre' }
    ],
    core: [
      { type: 'intervention', id: 'mm05_i1',
        question: '¿ya elegiste facha o necesitás rescate materno con la plancha?',
        replies: {
          sincero:    { id: 'mm05_i1_s', text: 'Ya estoy armando el look, ma. Quiero ir prolijo y sentirme cómodo de verdad.' },
          humor:      { id: 'mm05_i1_h', text: 'Cualquier cosa menos la remera del 2016 con mancha de fernet, prometido jaja.' },
          directo:    { id: 'mm05_i1_d', text: 'La ropa limpia y prolija ya la tengo pensada. Gracias por estar en el detalle.' },
          misterioso: { id: 'mm05_i1_m', text: 'Cuando me veas salir ese día vas a pedir foto sí o sí, ma.' }
        },
        ignored: { id: 'mm05_i1_ig', text: 'igual te voy a dejar la plancha afuera por las dudas' }
      },
      { type: 'reactions', for: 'mm05_i1',
        sincero:    [{ id: 'mm05_r1', text: 'eso es lo importante hijo: ir seguro y disfrutando de quién sos ahora 💕' }],
        humor:      [{ id: 'mm05_r2', text: 'jajaja esa remera debería estar en un museo de terror, gracias a dios!' }],
        directo:    [{ id: 'mm05_r3', text: 'qué grande te pusiste, Fede. si necesitás un retoque me decís' }],
        misterioso: [{ id: 'mm05_r4', text: 'obvio que te saco foto, aunque me pongas cara de vergüenza 😂' }]
      }
    ],
    close: [
      { id: 'mm05_cl1', text: 'vas a estar hecho un sol, hijo. descansá bien antes del 30 💕' }
    ],
    closeAfterIgnore: [
      { id: 'mm05_ci1', text: 'acordate del perfume y de no salir sin comer algo antes!' }
    ],
    effect: { affinity: 3, trust: 2, energy: 15, stats: { estilo: 3, confianza: 3 } }
  }
};

const PRIVADOS_ARCS_PAPA = {

  // ─── PAPÁ 1 · PRODUCTIVO · "Sin excusas" · días 3–10 ───
  papa_arc_01: {
    id: 'papa_arc_01', contact: 'papa', fromDay: 3, untilDay: 10,
    timeWindow: ['08:30', '20:30'], priority: 3, requires: null,
    subject: 'rutina y disciplina',
    greeting: [
      { id: 'pp01_g1', text: 'Fede. Dos minutos.' }
    ],
    context: [
      { id: 'pp01_c1', text: '¿cómo venís organizando los horarios esta semana? si dejás que el día te lleve puesto, al final del mes estás igual que hoy' }
    ],
    core: [
      { type: 'intervention', id: 'pp01_i1',
        question: '¿hay plan real o puro bla bla?',
        replies: {
          sincero:    { id: 'pp01_i1_s', text: 'Estoy ordenando horarios, entrenando y trabajando cuando puedo. Me falta ritmo pero no voy a aflojar.' },
          humor:      { id: 'pp01_i1_h', text: 'Por ahora no dormí hasta las tres de la tarde, creo que merezco medalla jaja.' },
          directo:    { id: 'pp01_i1_d', text: 'Hay plan y lo estoy cumpliendo día por día. Prefiero mostrar hechos.' },
          misterioso: { id: 'pp01_i1_m', text: 'Dame dos semanas y juzgá con tus propios ojos, pa.' }
        },
        ignored: { id: 'pp01_i1_ig', text: 'cuando contestes hablamos en serio' }
      },
      { type: 'reactions', for: 'pp01_i1',
        sincero:    [{ id: 'pp01_r1', text: 'bien. admitir lo que cuesta ya te pone adelante de la mitad. sostené eso' }],
        humor:      [{ id: 'pp01_r2', text: 'jajaja bueno, es un comienzo. no te conformes con el mínimo' }],
        directo:    [{ id: 'pp01_r3', text: 'así se habla. menos ruido y más hechos' }],
        misterioso: [{ id: 'pp01_r4', text: 'dos semanas pasan rápido, pibe. te tomo la palabra' }]
      }
    ],
    close: [
      { id: 'pp01_cl1', text: 'te dejo algo para gastos del mes. usalo con cabeza, hijo' }
    ],
    closeAfterIgnore: [
      { id: 'pp01_ci1', text: 'avisame cuando quieras charlar en serio' }
    ],
    effect: { trust: 2, affinity: 2, money: 35, stats: { constancia: 3, confianza: 2 } }
  },

  // ─── PAPÁ 2 · RELLENO · "La luz del cuarto" · días 7–15 ───
  papa_arc_02: {
    id: 'papa_arc_02', contact: 'papa', fromDay: 7, untilDay: 15,
    timeWindow: ['18:00', '22:30'], priority: 1, requires: null,
    subject: 'la factura de luz',
    greeting: [
      { id: 'pp02_g1', text: 'Fede, pregunta técnica.' }
    ],
    context: [
      { id: 'pp02_c1', text: '¿compraste acciones de la empresa de luz o te olvidaste todas las luces prendidas otra vez?' }
    ],
    core: [
      { type: 'intervention', id: 'pp02_i1',
        question: '¿estás iluminando el estadio o tu cuarto?',
        replies: {
          sincero:    { id: 'pp02_i1_s', text: 'Colgué, perdón pa. Ya apago lo que no estoy usando.' },
          humor:      { id: 'pp02_i1_h', text: 'Es que si apago la luz me pierdo en mi propia pieza, estoy previniendo accidentes 😂' },
          directo:    { id: 'pp02_i1_d', text: 'Listo, ya quedó apagada. No pasa de nuevo.' },
          misterioso: { id: 'pp02_i1_m', text: 'Era iluminación dramática para un proyecto secreto.' }
        },
        ignored: { id: 'pp02_i1_ig', text: 'el mes que viene te paso el recibo entonces' }
      },
      { type: 'reactions', for: 'pp02_i1',
        sincero:    [{ id: 'pp02_r1', text: 'bien. pequeños hábitos, hijo' }],
        humor:      [{ id: 'pp02_r2', text: 'jajaja con lo que viene de luz te compro una linterna de minero' }],
        directo:    [{ id: 'pp02_r3', text: 'impecable' }],
        misterioso: [{ id: 'pp02_r4', text: 'que el proyecto secreto facture entonces eh' }]
      }
    ],
    close: [
      { id: 'pp02_cl1', text: 'nos vemos más tarde, pibe' }
    ],
    closeAfterIgnore: [
      { id: 'pp02_ci1', text: 'después no te sorprendas si te corto la térmica jaja' }
    ],
    effect: { affinity: 2, trust: 2, stats: { social: 1 } }
  },

  // ─── PAPÁ 3 · PRODUCTIVO · "La plata se respeta" · días 12–21 ───
  papa_arc_03: {
    id: 'papa_arc_03', contact: 'papa', fromDay: 12, untilDay: 21,
    timeWindow: ['09:00', '21:00'], priority: 3, requires: null,
    subject: 'administrar la plata',
    greeting: [
      { id: 'pp03_g1', text: 'Te quería decir una cosa práctica sobre la plata.' }
    ],
    context: [
      { id: 'pp03_c1', text: 'el problema no es ganar poco al principio; es gastarlo en boludeces apenas entra. lo que ahorrás hoy te da libertad mañana' }
    ],
    core: [
      { type: 'intervention', id: 'pp03_i1',
        question: '¿estás guardando algo o quemás todo en delivery?',
        replies: {
          sincero:    { id: 'pp03_i1_s', text: 'Antes quemaba todo sin mirar. Ahora trato de cocinar y laburar más antes de gastar.' },
          humor:      { id: 'pp03_i1_h', text: 'El delivery me consideraba socio fundador, pero ya presenté la renuncia jaja.' },
          directo:    { id: 'pp03_i1_d', text: 'Anotado. Estoy priorizando lo que suma y guardando margen.' },
          misterioso: { id: 'pp03_i1_m', text: 'Estoy invirtiendo en una mejora que el 30 se nota sola.' }
        },
        ignored: { id: 'pp03_i1_ig', text: 'pensalo cuando mires la billetera a fin de mes' }
      },
      { type: 'reactions', for: 'pp03_i1',
        sincero:    [{ id: 'pp03_r1', text: 'darse cuenta temprano vale oro, hijo. buen paso' }],
        humor:      [{ id: 'pp03_r2', text: 'jajaja buena renuncia, te va a subir el sueldo solo con eso' }],
        directo:    [{ id: 'pp03_r3', text: 'exacto. la cabeza fría paga mejor que la suerte' }],
        misterioso: [{ id: 'pp03_r4', text: 'si es inversión en vos mismo, te la banco' }]
      }
    ],
    close: [
      { id: 'pp03_cl1', text: 'te transferí un refuerzo para que no quedes justo. administralo bien' }
    ],
    closeAfterIgnore: [
      { id: 'pp03_ci1', text: 'acordate, la plata cuidada dura el doble' }
    ],
    effect: { trust: 2, affinity: 2, money: 40, stats: { intelecto: 3, constancia: 3 } }
  },

  // ─── PAPÁ 4 · RELLENO · "Fútbol y descanso" · días 17–25 ───
  papa_arc_04: {
    id: 'papa_arc_04', contact: 'papa', fromDay: 17, untilDay: 25,
    timeWindow: ['17:00', '22:30'], priority: 2, requires: null,
    subject: 'el partido del domingo',
    greeting: [
      { id: 'pp04_g1', text: '¿Viste el partido ayer o estabas metido en tus cosas?' }
    ],
    context: [
      { id: 'pp04_c1', text: 'un desastre la defensa, me hizo renegar solo frente al televisor. hacía falta comentarlo con alguien' }
    ],
    core: [
      { type: 'intervention', id: 'pp04_i1',
        question: '¿este domingo lo miramos juntos un rato?',
        replies: {
          sincero:    { id: 'pp04_i1_s', text: 'De una pa, me vendría bárbaro cortar un rato y mirarlo con vos.' },
          humor:      { id: 'pp04_i1_h', text: 'Solo si prometés no putear al árbitro antes del minuto diez 😂' },
          directo:    { id: 'pp04_i1_d', text: 'Hecho. Llevo mate o algo sano y nos sentamos.' },
          misterioso: { id: 'pp04_i1_m', text: 'Capaz te caigo con un par de novedades también.' }
        },
        ignored: { id: 'pp04_i1_ig', text: 'bueno, sigo renegando solo entonces' }
      },
      { type: 'reactions', for: 'pp04_i1',
        sincero:    [{ id: 'pp04_r1', text: 'me parece muy bien. descansar bien también es parte del plan' }],
        humor:      [{ id: 'pp04_r2', text: 'jajaja no te prometo milagros, si no cobran penal me salto igual' }],
        directo:    [{ id: 'pp04_r3', text: 'trato hecho. buen plan' }],
        misterioso: [{ id: 'pp04_r4', text: 'las escucho el domingo entonces, pibe' }]
      }
    ],
    close: [
      { id: 'pp04_cl1', text: 'nos vemos el domingo, hijo. buen resto del día' }
    ],
    closeAfterIgnore: [
      { id: 'pp04_ci1', text: 'bueno, después te cuento si ganaron' }
    ],
    effect: { affinity: 3, trust: 2, stats: { social: 2 } }
  },

  // ─── PAPÁ 5 · PRODUCTIVO · "Llegá entero al 30" · días 23–30 ───
  papa_arc_05: {
    id: 'papa_arc_05', contact: 'papa', fromDay: 23, untilDay: 30,
    timeWindow: ['10:00', '21:30'], priority: 3, requires: null,
    subject: 'cerrar el mes firme',
    greeting: [
      { id: 'pp05_g1', text: 'Fede, ya estás en la recta final del mes.' }
    ],
    context: [
      { id: 'pp05_c1', text: 'el 30 juntate con tus amigos con la cabeza en alto. no vayas a demostrarle nada a ningún gil; andá a disfrutar lo que hiciste' }
    ],
    core: [
      { type: 'intervention', id: 'pp05_i1',
        question: '¿te sentís listo para esa noche?',
        replies: {
          sincero:    { id: 'pp05_i1_s', text: 'Sí, pa. Me costó un montón llegar hasta acá, pero hoy me siento distinto de verdad.' },
          humor:      { id: 'pp05_i1_h', text: 'Igual si me sobra tiempo capaz hago quedar callado a más de uno sin decir palabra jaja.' },
          directo:    { id: 'pp05_i1_d', text: 'Listo. Voy tranquilo, prolijo y sabiendo lo que me costó.' },
          misterioso: { id: 'pp05_i1_m', text: 'Guardate esa frase porque después del 30 te cuento cómo salió todo.' }
        },
        ignored: { id: 'pp05_i1_ig', text: 'igual tenés mi respaldo, pibe' }
      },
      { type: 'reactions', for: 'pp05_i1',
        sincero:    [{ id: 'pp05_r1', text: 'eso es madurar, Fede. bien hecho' }],
        humor:      [{ id: 'pp05_r2', text: 'jajaja con presencia sola alcanza, no hace falta pelear con nadie' }],
        directo:    [{ id: 'pp05_r3', text: 'así quiero verte. firme y sin agachar la cabeza' }],
        misterioso: [{ id: 'pp05_r4', text: 'dale, te espero con el parte al otro día' }]
      }
    ],
    close: [
      { id: 'pp05_cl1', text: 'ahí te dejé un extra para que vayas cubierto el 30. disfrutá, hijo' }
    ],
    closeAfterIgnore: [
      { id: 'pp05_ci1', text: 'suerte el 30, Fede. cuidate' }
    ],
    effect: { affinity: 3, trust: 3, money: 50, stats: { confianza: 4, constancia: 2 } }
  }
};
