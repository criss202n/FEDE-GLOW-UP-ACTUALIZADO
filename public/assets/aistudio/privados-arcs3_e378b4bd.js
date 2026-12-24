/* ============================================================================
   PRIVADOS V6.4 — PARTE 3: arcos de LUCAS y MARCOS
   Diálogos directos, sin relleno innecesario, donde ambos amigos notan
   la evolución física, de postura y de actitud de Fede rumbo al Día 30.
   ============================================================================ */

const PRIVADOS_ARCS_LUCAS = {

  // ─── LUCAS 1 · "Rutina y ritmo" · días 3–10 ───
  lucas_arc_01: {
    id: 'lucas_arc_01', contact: 'lucas', fromDay: 3, untilDay: 10,
    timeWindow: ['13:00', '23:00'], priority: 2, requires: null,
    subject: 'arrancar sin quemarse',
    greeting: [
      { id: 'lu01_g1', text: 'hola fede, ¿todo bien? vi que volviste a moverte en serio' }
    ],
    context: [
      { id: 'lu01_c1', text: 'yo cuando arranqué también quería cambiar todo en tres días. después entendí que dormir y trotar suave suma más que matarse una tarde' }
    ],
    core: [
      { type: 'intervention', id: 'lu01_i1',
        question: '¿cómo venís manejando la ansiedad de ver cambios rápido?',
        replies: {
          sincero:    { id: 'lu01_i1_s', text: 'Cuesta esperar, Lucas. Quiero llegar distinto al 30 y a veces siento que falta un montón.' },
          humor:      { id: 'lu01_i1_h', text: 'Mirándome al espejo cada dos horas a ver si ya bajé la panza jaja. Sigo en eso.' },
          directo:    { id: 'lu01_i1_d', text: 'Voy día por día, cumpliendo lo que toca.' },
          misterioso: { id: 'lu01_i1_m', text: 'Tengo el proceso calculado hasta el Día 30, vas a ver 😏' }
        },
        ignored: { id: 'lu01_i1_ig', text: 'tranqui, cuando quieras salimos a trotar por el parque' }
      },
      { type: 'reactions', for: 'lu01_i1',
        sincero:    [{ id: 'lu01_r1', text: 'cuando llegás al día 14 sin faltar, el cambio empieza a aparecer solo. vas re bien' }],
        humor:      [{ id: 'lu01_r2', text: 'jajaja el espejo no cambia cada dos horas, dale una semana de tregua 😂' }],
        directo:    [{ id: 'lu01_r3', text: 'esa es la clave. sin ruido, sumando días' }],
        misterioso: [{ id: 'lu01_r4', text: 'qué enfocado estás, da gusto verte así de metido!' }]
      }
    ],
    close: [
      { id: 'lu01_cl1', text: 'si pintan ganas de bajar la cabeza un rato, nos vemos en el parque. abrazo' }
    ],
    closeAfterIgnore: [
      { id: 'lu01_ci1', text: 'seguí firme a tu ritmo, nos hablamos después' }
    ],
    effect: { trust: 2, affinity: 1 }
  },

  // ─── LUCAS 2 · "Ya se te nota en el parque" · requiere Glow Up 28+ ───
  lucas_arc_02: {
    id: 'lucas_arc_02', contact: 'lucas', fromDay: 9, untilDay: 19,
    timeWindow: ['11:00', '22:30'], priority: 4, requires: { minGlowUp: 28 },
    subject: 'la diferencia que ya se nota',
    greeting: [
      { id: 'lu02_g1', text: 'che fede, ¿cómo andás? hoy te vi trotando y me quedé pensando' }
    ],
    context: [
      { id: 'lu02_c1', text: 'no es chamuyo: te deshinchaste un montón la cara y corrés mucho más derecho que la primera semana. se re nota que no aflojaste' }
    ],
    core: [
      { type: 'intervention', id: 'lu02_i1',
        question: '¿vos ya te sentís distinto también o todavía no lo ves?',
        replies: {
          sincero:    { id: 'lu02_i1_s', text: 'Recién ahora lo empiezo a sentir en la energía y en la ropa. Escucharlo de vos me re motiva.' },
          humor:      { id: 'lu02_i1_h', text: 'Ya por lo menos no resoplo como tren viejo en la segunda vuelta jaja' },
          directo:    { id: 'lu02_i1_d', text: 'Se siente. Y todavía falta la mejor parte antes del 30.' },
          misterioso: { id: 'lu02_i1_m', text: 'Esto es apenas el calentamiento antes del Día 30 😏' }
        },
        ignored: { id: 'lu02_i1_ig', text: 'igual queda dicho: el progreso se re nota' }
      },
      { type: 'reactions', for: 'lu02_i1',
        sincero:    [{ id: 'lu02_r1', text: 'disfrutalo, es todo laburo tuyo. yo también pasé por un año malo y sé lo que cuesta arrancar de cero' }],
        humor:      [{ id: 'lu02_r2', text: 'jajaja pasar del tren viejo a ritmo parejo es el mejor logro de todos 😂' }],
        directo:    [{ id: 'lu02_r3', text: 'se te ve con hambre de llegar impecable, dale para adelante' }],
        misterioso: [{ id: 'lu02_r4', text: 'si esto es el calentamiento, la entrada en el asado va a ser tremenda 🔥' }]
      }
    ],
    close: [
      { id: 'lu02_cl1', text: 'nos vemos en el parque o en el gym, fede. seguí así 💪' }
    ],
    closeAfterIgnore: [
      { id: 'lu02_ci1', text: 'abrazo fede, seguí cuidando ese ritmo!' }
    ],
    effect: { trust: 2, affinity: 2 }
  },

  // ─── LUCAS 3 · "Yo también estuve ahí" · requiere confianza ───
  lucas_arc_03: {
    id: 'lucas_arc_03', contact: 'lucas', fromDay: 14, untilDay: 23,
    timeWindow: ['17:00', '23:00'], priority: 3, requires: { minTrust: 35 },
    subject: 'salir de la cueva',
    greeting: [
      { id: 'lu03_g1', text: 'hola fede, ¿estás por casa? te cuento algo corto que nunca dije en el grupo' }
    ],
    context: [
      { id: 'lu03_c1', text: 'en 2023 dejé la facu y me encerré meses mirando el techo. salí el día que agarré la bici sin pensarlo tanto. por eso te banco tanto en este cambio' }
    ],
    core: [
      { type: 'intervention', id: 'lu03_i1',
        question: '¿sentís que ya dejaste atrás esa etapa de esconderte?',
        replies: {
          sincero:    { id: 'lu03_i1_s', text: 'Gracias por contarme eso, Lucas. Sí, cada día me escondo menos. Me ayudó mucho no sentirme solo.' },
          humor:      { id: 'lu03_i1_h', text: 'Oficialmente entregué la credencial del Club del Techo jaja. Ya tocaba aire!' },
          directo:    { id: 'lu03_i1_d', text: 'Quedó atrás. Ahora solo miro para adelante.' },
          misterioso: { id: 'lu03_i1_m', text: 'El 30 cierro esa etapa delante de todos, especialmente delante de Cami.' }
        },
        ignored: { id: 'lu03_i1_ig', text: 'tranqui, lo importante es que no estás solo en esto' }
      },
      { type: 'reactions', for: 'lu03_i1',
        sincero:    [{ id: 'lu03_r1', text: 'y no lo estás. acá estamos para sostener, no solo para el asado. abrazo grande' }],
        humor:      [{ id: 'lu03_r2', text: 'jajaja baja definitiva del club! qué bueno reírnos de eso ahora' }],
        directo:    [{ id: 'lu03_r3', text: 'me alegra escucharlo tan claro. vas por re buen camino' }],
        misterioso: [{ id: 'lu03_r4', text: 'Cami ya está re pendiente de vos, te lo aseguro. andá tranquilo' }]
      }
    ],
    close: [
      { id: 'lu03_cl1', text: 'nos vemos pronto, fede. seguí firme con lo tuyo' }
    ],
    closeAfterIgnore: [
      { id: 'lu03_ci1', text: 'cuando quieras hablamos, abrazo' }
    ],
    effect: { trust: 3, affinity: 2 }
  },

  // ─── LUCAS 4 · "Antes de vernos" · días 24–30 ───
  lucas_arc_04: {
    id: 'lucas_arc_04', contact: 'lucas', fromDay: 24, untilDay: 30,
    timeWindow: ['16:00', '23:00'], priority: 3, requires: null,
    subject: 'la previa del Día 30',
    greeting: [
      { id: 'lu04_g1', text: 'hola fede, ¿cómo venís en estos últimos días?' }
    ],
    context: [
      { id: 'lu04_c1', text: 'ya tengo la playlist cerrada para el patio de Don Tito. te soy sincero: de todo el grupo, sos el que más cambió la cara y la presencia este mes' }
    ],
    core: [
      { type: 'intervention', id: 'lu04_i1',
        question: '¿cómo te sentís para entrar al patio frente a todos?',
        replies: {
          sincero:    { id: 'lu04_i1_s', text: 'Con un poco de nervios lindos, pero seguro de todo lo que me esforcé estos días.' },
          humor:      { id: 'lu04_i1_h', text: 'Listo para acaparar el parlante y la mesa de chori al mismo tiempo jaja' },
          directo:    { id: 'lu04_i1_d', text: 'Tranquilo y con ganas de verlos a todos.' },
          misterioso: { id: 'lu04_i1_m', text: 'Solo dejame un tema bien arriba cuando cruce la puerta 😏' }
        },
        ignored: { id: 'lu04_i1_ig', text: 'tranqui, si te agarra vértigo el 30 me buscás al lado de los parlantes' }
      },
      { type: 'reactions', for: 'lu04_i1',
        sincero:    [{ id: 'lu04_r1', text: 'entrá con esa frente en alto porque te lo re ganaste. nos vemos ahí' }],
        humor:      [{ id: 'lu04_r2', text: 'jajaja trato cerrado, te reservo la esquina buena!' }],
        directo:    [{ id: 'lu04_r3', text: 'va a ser una gran tarde, nos vemos allá' }],
        misterioso: [{ id: 'lu04_r4', text: 'hecho, entrada épica asegurada 🔥' }]
      }
    ],
    close: [
      { id: 'lu04_cl1', text: 'descansá bien antes del 30, fede. nos vemos allá!' }
    ],
    closeAfterIgnore: [
      { id: 'lu04_ci1', text: 'nos vemos el 30 en el patio, abrazo!' }
    ],
    effect: { trust: 2, affinity: 2 }
  }
};

const PRIVADOS_ARCS_MARCOS = {

  // ─── MARCOS 1 · "Algo cambiaste" · días 4–12 ───
  marcos_arc_01: {
    id: 'marcos_arc_01', contact: 'marcos', fromDay: 4, untilDay: 12,
    timeWindow: ['12:00', '22:00'], priority: 2, requires: null,
    subject: 'la previa y un comentario directo',
    greeting: [
      { id: 'ma01_g1', text: 'che fede, te consulto una cosa corta para el 30.' }
    ],
    context: [
      { id: 'ma01_c1', text: 'estoy armando las fotos y la logística del patio. aparte de eso: vi que dejaste de encerrarte y hasta se te nota otra onda' }
    ],
    core: [
      { type: 'intervention', id: 'ma01_i1',
        question: '¿vas en serio con este cambio hasta el 30 o es racha de una semana?',
        replies: {
          sincero:    { id: 'ma01_i1_s', text: 'Voy en serio, Marcos. Me cansé de mirar la vida pasar desde la cama.' },
          humor:      { id: 'ma01_i1_h', text: 'Firmé contrato por 30 días sin cláusula de salida jaja. Ya no vuelvo atrás.' },
          directo:    { id: 'ma01_i1_d', text: 'En serio. El día 30 lo ves.' },
          misterioso: { id: 'ma01_i1_m', text: 'Anotá la fecha: en unas semanas vas a tener que cambiar todas las fotos del proyector 😏' }
        },
        ignored: { id: 'ma01_i1_ig', text: 'bueno, los hechos hablan solos igual' }
      },
      { type: 'reactions', for: 'ma01_i1',
        sincero:    [{ id: 'ma01_r1', text: 'me alegra escucharlo. no soy de tirar flores, pero hacía falta verte salir' }],
        humor:      [{ id: 'ma01_r2', text: 'jajaja contrato sin salida, así me gusta la seriedad' }],
        directo:    [{ id: 'ma01_r3', text: 'perfecto. corto y claro, nos vemos pronto' }],
        misterioso: [{ id: 'ma01_r4', text: 'te tomo la palabra, veremos ese cambio entonces 👀' }]
      }
    ],
    close: [
      { id: 'ma01_cl1', text: 'si necesitás algún dato de laburo por PC avisame y te tiro una mano.' }
    ],
    closeAfterIgnore: [
      { id: 'ma01_ci1', text: 'cualquier cosa me escribís, saludos.' }
    ],
    effect: { trust: 2, affinity: 1 }
  },

  // ─── MARCOS 2 · "No sos el mismo" · requiere Glow Up 34+ ───
  marcos_arc_02: {
    id: 'marcos_arc_02', contact: 'marcos', fromDay: 11, untilDay: 22,
    timeWindow: ['12:00', '22:00'], priority: 4, requires: { minGlowUp: 34 },
    subject: 'cuando casi no te reconoce',
    greeting: [
      { id: 'ma02_g1', text: 'che fede. no soy de decir estas cosas, así que aprovechá' }
    ],
    context: [
      { id: 'ma02_c1', text: 'hoy te crucé de reojo por el barrio y tardé tres segundos en darme cuenta que eras vos. otra postura, otra pinta, mejor cara. posta está funcionando lo que hacés' }
    ],
    core: [
      { type: 'intervention', id: 'ma02_i1',
        question: '¿la estás rompiendo en el gym o qué tocaste además de entrenar?',
        replies: {
          sincero:    { id: 'ma02_i1_s', text: 'Todo junto: gym, dormir mejor, ordenar mi pieza y cuidar cómo me visto. Gracias por notarlo, Marcos.' },
          humor:      { id: 'ma02_i1_h', text: 'Descubrí que bañarse, peinarse y dormir 8 horas era legal jaja' },
          directo:    { id: 'ma02_i1_d', text: 'Constancia en todo. Todavía sigo puliendo detalles.' },
          misterioso: { id: 'ma02_i1_m', text: 'Y eso que todavía estoy guardando lo mejor para el patio el 30 😏' }
        },
        ignored: { id: 'ma02_i1_ig', text: 'ok, igual quedó dicho' }
      },
      { type: 'reactions', for: 'ma02_i1',
        sincero:    [{ id: 'ma02_r1', text: 'se nota desde afuera que es un cambio completo, no solo fierros. seguí así' }],
        humor:      [{ id: 'ma02_r2', text: 'jajaja bueno, te sienta bárbaro haberte enterado a tiempo' }],
        directo:    [{ id: 'ma02_r3', text: 'bien. con esa cabeza llegás sobrado al 30' }],
        misterioso: [{ id: 'ma02_r4', text: 'Cami ni se imagina el nivel al que estás llegando, te lo digo yo 👀' }]
      }
    ],
    close: [
      { id: 'ma02_cl1', text: 'seguí metiéndole, fede. nos vemos pronto' }
    ],
    closeAfterIgnore: [
      { id: 'ma02_ci1', text: 'saludos, nos vemos el 30.' }
    ],
    effect: { trust: 2, affinity: 2 }
  },

  // ─── MARCOS 3 · "Consejo seco" · días 18–26 ───
  marcos_arc_03: {
    id: 'marcos_arc_03', contact: 'marcos', fromDay: 18, untilDay: 26,
    timeWindow: ['18:30', '23:00'], priority: 3, requires: null,
    subject: 'no volver a desaparecer',
    greeting: [
      { id: 'ma03_g1', text: 'che fede, ¿tenés un minuto? me salió el lado serio hoy' }
    ],
    context: [
      { id: 'ma03_c1', text: 'yo también pasé casi un año aislado cuando me mudé por laburo y pensé que era normal. no vuelvas a desaparecer después del 30, ¿dale?' }
    ],
    core: [
      { type: 'intervention', id: 'ma03_i1',
        question: '¿prometido que este cambio es para quedarte y no solo para la foto?',
        replies: {
          sincero:    { id: 'ma03_i1_s', text: 'Prometido, Marcos. El Día 30 es el comienzo de estar mejor, no una meta pasajera.' },
          humor:      { id: 'ma03_i1_h', text: 'Ya limpié hasta mi cuarto, mirá si voy a volver a la cueva jaja. Me quedo!' },
          directo:    { id: 'ma03_i1_d', text: 'Hecho. No me borro más.' },
          misterioso: { id: 'ma03_i1_m', text: 'Tengo demasiados planes nuevos para después del 30 como para esconderme 😏' }
        },
        ignored: { id: 'ma03_i1_ig', text: 'bueno, igual lo dejo anotado' }
      },
      { type: 'reactions', for: 'ma03_i1',
        sincero:    [{ id: 'ma03_r1', text: 'exacto. eso mismo quería escuchar' }],
        humor:      [{ id: 'ma03_r2', text: 'jajaja si limpiaste el cuarto es irreversible entonces' }],
        directo:    [{ id: 'ma03_r3', text: 'anotado. nos cubrimos entre todos' }],
        misterioso: [{ id: 'ma03_r4', text: 'así me gusta, con proyecto para adelante' }]
      }
    ],
    close: [
      { id: 'ma03_cl1', text: 'cierro la versión sincera por este año jajaja nos vemos el 30, fede' }
    ],
    closeAfterIgnore: [
      { id: 'ma03_ci1', text: 'igual nos vemos el 30, saludos' }
    ],
    effect: { trust: 3, affinity: 2 }
  },

  // ─── MARCOS 4 · "Confirmación final" · días 25–30 ───
  marcos_arc_04: {
    id: 'marcos_arc_04', contact: 'marcos', fromDay: 25, untilDay: 30,
    timeWindow: ['12:00', '22:30'], priority: 3, requires: null,
    subject: 'todo listo para el 30',
    greeting: [
      { id: 'ma04_g1', text: 'hola fede, cerrando logística final para el asado' }
    ],
    context: [
      { id: 'ma04_c1', text: 'patio de Don Tito confirmado y proyector listo. la verdad: entre lo que entrenaste y cómo cambiaste la actitud, te convertiste en el regreso del año' }
    ],
    core: [
      { type: 'intervention', id: 'ma04_i1',
        question: '¿llegás a las 13:00 en punto con el grupo?',
        replies: {
          sincero:    { id: 'ma04_i1_s', text: 'Ahí voy a estar, temprano y con la mejor energía para disfrutar con todos.' },
          humor:      { id: 'ma04_i1_h', text: 'A las 13:00 clavado, ni un minuto tarde para el estreno jaja' },
          directo:    { id: 'ma04_i1_d', text: '13:00 confirmado.' },
          misterioso: { id: 'ma04_i1_m', text: 'A las 13:00 entro por ese portón y se van a acordar de este día 😏' }
        },
        ignored: { id: 'ma04_i1_ig', text: 'te anoto 13:00 igual, no falles' }
      },
      { type: 'reactions', for: 'ma04_i1',
        sincero:    [{ id: 'ma04_r1', text: 'excelente. te esperamos en el patio, fede' }],
        humor:      [{ id: 'ma04_r2', text: 'jajaja estreno anotado en el cronograma!' }],
        directo:    [{ id: 'ma04_r3', text: 'perfecto. nos vemos allá' }],
        misterioso: [{ id: 'ma04_r4', text: 'ya lo creo que sí. nos vemos el 30, crack' }]
      }
    ],
    close: [
      { id: 'ma04_cl1', text: 'nos vemos el 30 en el patio. un abrazo' }
    ],
    closeAfterIgnore: [
      { id: 'ma04_ci1', text: 'nos vemos el 30, saludos' }
    ],
    effect: { affinity: 2 }
  }
};
