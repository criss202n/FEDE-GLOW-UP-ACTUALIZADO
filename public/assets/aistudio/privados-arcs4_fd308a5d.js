/* ============================================================================
   PRIVADOS V6.4 — PARTE 4: arcos de DON TITO (barbero) y NICO (coach)
   Conversaciones concisas, cálidas y centradas en los cambios visibles de Fede
   (corte, rostro, postura, cuerpo) y la preparación real rumbo al Día 30.
   ============================================================================ */

const PRIVADOS_ARCS_TITO = {

  // ─── TITO 1 · "Bienvenido de vuelta al barrio" · días 4–12 ───
  tito_arc_01: {
    id: 'tito_arc_01', contact: 'barbero', fromDay: 4, untilDay: 12,
    timeWindow: ['09:00', '19:30'], priority: 2, requires: null,
    subject: 'volver a cuidarse',
    greeting: [
      { id: 'ti01_g1', text: '¡Fede querido! qué alegría verlo saliendo otra vez por el barrio' }
    ],
    context: [
      { id: 'ti01_c1', text: 'un buen corte y una barba prolija cambian la cara en diez minutos, m’hijo. si quiere arrancar el cambio con el pie derecho, la silla siempre lo espera' }
    ],
    core: [
      { type: 'intervention', id: 'ti01_i1',
        question: '¿qué anda buscando cambiar primero de su imagen, campeón?',
        replies: {
          sincero:    { id: 'ti01_i1_s', text: 'Quiero volver a reconocerme en el espejo, Don Tito. Empezar por el pelo y cuidarme en serio.' },
          humor:      { id: 'ti01_i1_h', text: 'Primero rescatar esta cabeza antes de que pida asilo político jaja' },
          directo:    { id: 'ti01_i1_d', text: 'Corte prolijo y barba limpia. Voy a pasar por el local.' },
          misterioso: { id: 'ti01_i1_m', text: 'Estoy armando una transformación completa para el Día 30, Don Tito 😏' }
        },
        ignored: { id: 'ti01_i1_ig', text: 'cuando quiera pasa tranquilo, m’hijo' }
      },
      { type: 'reactions', for: 'ti01_i1',
        sincero:    [{ id: 'ti01_r1', text: 'qué bien hablado, m’hijo. cuando uno se cuida por fuera, por dentro también se endereza' }],
        humor:      [{ id: 'ti01_r2', text: 'jajaja acá tenemos tijera de rescate urgente, véngase nomás 😂' }],
        directo:    [{ id: 'ti01_r3', text: 'así me gusta, decidido. lo dejo pintado' }],
        misterioso: [{ id: 'ti01_r4', text: 'uhh qué lindo proyecto! cuente con este viejo para el acabado final' }]
      }
    ],
    close: [
      { id: 'ti01_cl1', text: 'lo espero por la barbería cuando ande cerca, campeón. ¡un abrazo!' }
    ],
    closeAfterIgnore: [
      { id: 'ti01_ci1', text: 'la puerta del local siempre está abierta, ¡cuídese!' }
    ],
    effect: { trust: 2, affinity: 2 }
  },

  // ─── TITO 2 · "Se le afinó el rostro" · requiere Glow Up 32+ ───
  tito_arc_02: {
    id: 'tito_arc_02', contact: 'barbero', fromDay: 11, untilDay: 22,
    timeWindow: ['09:00', '19:30'], priority: 4, requires: { minGlowUp: 32 },
    subject: 'el cambio en la cara y el barrio',
    greeting: [
      { id: 'ti02_g1', text: '¡Fede, campeón! ayer lo vi pasar por la vereda y me sorprendió' }
    ],
    context: [
      { id: 'ti02_c1', text: 'se le nota la cara mucho más descansada y definida, m’hijo. hasta Gonza y Lucas pasaron por el local comentando que está hecho otro muchacho' }
    ],
    core: [
      { type: 'intervention', id: 'ti02_i1',
        question: '¿notó ya cómo lo miran distinto cuando sale arreglado?',
        replies: {
          sincero:    { id: 'ti02_i1_s', text: 'Sí, Don Tito. Más que nada me siento más seguro mirando a la gente a los ojos.' },
          humor:      { id: 'ti02_i1_h', text: '¡Hasta el espejo de mi baño me empezó a saludar con respeto jaja!' },
          directo:    { id: 'ti02_i1_d', text: 'Se nota. Y antes del 30 paso por un retoque fino.' },
          misterioso: { id: 'ti02_i1_m', text: 'Que hablen nomás... el 30 todavía les queda por ver la mejor versión 😉' }
        },
        ignored: { id: 'ti02_i1_ig', text: 'igual el barrio entero ya lo está notando, m’hijo!' }
      },
      { type: 'reactions', for: 'ti02_i1',
        sincero:    [{ id: 'ti02_r1', text: 'eso es lo que más vale: volver a caminar con la frente alta' }],
        humor:      [{ id: 'ti02_r2', text: 'jajaja si el espejo ya saluda vamos por excelente camino 😂' }],
        directo:    [{ id: 'ti02_r3', text: 'acá lo dejo impecable cuando venga por ese retoque' }],
        misterioso: [{ id: 'ti02_r4', text: 'me va a emocionar verlos a todos en mi patio el Día 30!' }]
      }
    ],
    close: [
      { id: 'ti02_cl1', text: 'siga así, m’hijo. el precio amigo en la barbería sigue firme para usted 💈' }
    ],
    closeAfterIgnore: [
      { id: 'ti02_ci1', text: 'un abrazo grande campeón, siga cuidándose!' }
    ],
    effect: { trust: 2, affinity: 2 }
  },

  // ─── TITO 3 · "Último retoque antes del 30" · días 23–30 ───
  tito_arc_03: {
    id: 'tito_arc_03', contact: 'barbero', fromDay: 23, untilDay: 30,
    timeWindow: ['09:00', '20:30'], priority: 3, requires: null,
    subject: 'el patio listo para el 30',
    greeting: [
      { id: 'ti03_g1', text: '¡Fede querido! ya estamos a nada del gran asado en el patio' }
    ],
    context: [
      { id: 'ti03_c1', text: 'tengo las mesas limpias y la música lista. si quiere pasar antes del 30 para un retoque final de corte y barba, le reservo turno con café incluido' }
    ],
    core: [
      { type: 'intervention', id: 'ti03_i1',
        question: '¿cómo siente este cierre de mes comparado con el Día 1?',
        replies: {
          sincero:    { id: 'ti03_i1_s', text: 'Otro mundo, Don Tito. Gracias por darme una mano desde el principio y prestar el patio.' },
          humor:      { id: 'ti03_i1_h', text: 'Del Día 1 al 30 parezco mi propio primo exitoso jaja. ¡Gracias por todo!' },
          directo:    { id: 'ti03_i1_d', text: 'Llegamos impecables. Nos vemos en el local y el 30.' },
          misterioso: { id: 'ti03_i1_m', text: 'Guarde el mejor café que el Día 30 va a ser inolvidable 😉' }
        },
        ignored: { id: 'ti03_i1_ig', text: 'la silla y el patio quedan listos igual, campeón' }
      },
      { type: 'reactions', for: 'ti03_i1',
        sincero:    [{ id: 'ti03_r1', text: 'el mérito es suyo que se levantó todos los días, m’hijo. nos vemos el 30!' }],
        humor:      [{ id: 'ti03_r2', text: 'jajaja su propio primo exitoso, qué buena frase 😂' }],
        directo:    [{ id: 'ti03_r3', text: 'como debe ser. acá lo espero, campeón' }],
        misterioso: [{ id: 'ti03_r4', text: 'con usted y Cami sonriendo en esa mesa ya es fiesta completa 😊' }]
      }
    ],
    close: [
      { id: 'ti03_cl1', text: 'nos vemos muy pronto en el patio, m’hijo. ¡cuídese!' }
    ],
    closeAfterIgnore: [
      { id: 'ti03_ci1', text: 'lo espero el 30 en el patio, ¡un abrazo!' }
    ],
    effect: { affinity: 2 }
  }
};

const PRIVADOS_ARCS_COACH = {

  // ─── NICO 1 · "Check semana 1" · días 1–7 ───
  coach_arc_01: {
    id: 'coach_arc_01', contact: 'coach', fromDay: 1, untilDay: 7,
    timeWindow: ['07:00', '20:30'], priority: 3, requires: null,
    subject: 'la primera semana en serio',
    greeting: [
      { id: 'ni01_g1', text: 'Fede, ¿cómo venís? te escribo para chequear cómo arrancaste' }
    ],
    context: [
      { id: 'ni01_c1', text: 'la primera semana nadie ve cambios enormes en el espejo y ahí es donde la mayoría afloja. vos tenés memoria muscular de antes: si sostenés, vuelve más rápido de lo que pensás' }
    ],
    core: [
      { type: 'intervention', id: 'ni01_i1',
        question: '¿qué es lo que más te cuesta sostener en este arranque?',
        replies: {
          sincero:    { id: 'ni01_i1_s', text: 'La cabeza, Nico. Mirarme hoy y no desesperarme por ver el resultado ya.' },
          humor:      { id: 'ni01_i1_h', text: 'Subir las escaleras después de pierna sin parecer un robot oxidado jaja' },
          directo:    { id: 'ni01_i1_d', text: 'El ritmo de sueño. El resto lo cumplo igual.' },
          misterioso: { id: 'ni01_i1_m', text: 'Nada me frena. Tengo 30 días clavados en la mira 🔥' }
        },
        ignored: { id: 'ni01_i1_ig', text: 'cuando salgas de entrenar me contás cómo sentiste el cuerpo' }
      },
      { type: 'reactions', for: 'ni01_i1',
        sincero:    [{ id: 'ni01_r1', text: 'normal. no busques estar motivado todos los días: buscá aparecer igual. ahí está el cambio' }],
        humor:      [{ id: 'ni01_r2', text: 'jajaja señal de que trabajaste en serio. mañana caminata suave y agua' }],
        directo:    [{ id: 'ni01_r3', text: 'arreglás el sueño y tu cuerpo despega solo. seguí así' }],
        misterioso: [{ id: 'ni01_r4', text: 'esa mentalidad me gusta. dale con cabeza y constancia' }]
      }
    ],
    close: [
      { id: 'ni01_cl1', text: 'descansá bien hoy, nos vemos en el gimnasio 💪' }
    ],
    closeAfterIgnore: [
      { id: 'ni01_ci1', text: 'seguí firme con tus rutinas, acá sigo para lo que necesites' }
    ],
    effect: { trust: 2 }
  },

  // ─── NICO 2 · "Ya cambió tu cuerpo y tu postura" · requiere Glow Up 30+ ───
  coach_arc_02: {
    id: 'coach_arc_02', contact: 'coach', fromDay: 10, untilDay: 21,
    timeWindow: ['07:00', '20:30'], priority: 4, requires: { minGlowUp: 30 },
    subject: 'la evolución física real',
    greeting: [
      { id: 'ni02_g1', text: 'Fede, bien ahí hoy. tengo que decirte algo que vi en el gym' }
    ],
    context: [
      { id: 'ni02_c1', text: 'ya se te abrieron los hombros, tenés otra postura al caminar y bajaste la hinchazón del rostro. la memoria muscular respondió en serio' }
    ],
    core: [
      { type: 'intervention', id: 'ni02_i1',
        question: '¿notaste ya esa diferencia en la ropa o en los hombros?',
        replies: {
          sincero:    { id: 'ni02_i1_s', text: 'Sí, Nico. Las remeras me quedan mejor y camino sin encorvarme. Me devolvió las ganas de todo.' },
          humor:      { id: 'ni02_i1_h', text: 'Ya por lo menos parezco alguien que paga el gym y SÍ va jaja' },
          directo:    { id: 'ni02_i1_d', text: 'Se nota en la fuerza y el espejo. Quiero apretar un poco más.' },
          misterioso: { id: 'ni02_i1_m', text: 'Para el Día 30 todavía tengo margen para sorprender aún más 💪' }
        },
        ignored: { id: 'ni02_i1_ig', text: 'los números de tu entreno no mienten, vas sólido' }
      },
      { type: 'reactions', for: 'ni02_i1',
        sincero:    [{ id: 'ni02_r1', text: 'cuando cambia la postura cambia cómo entrás a cualquier lugar. el 30 lo vas a sentir al instante' }],
        humor:      [{ id: 'ni02_r2', text: 'jajaja socio modelo oficial del gimnasio ahora 😂' }],
        directo:    [{ id: 'ni02_r3', text: 'subimos un punto la exigencia entonces, sin descuidar descanso' }],
        misterioso: [{ id: 'ni02_r4', text: 'con la base que armaste estos días, llegás afiladísimo' }]
      }
    ],
    close: [
      { id: 'ni02_cl1', text: 'seguí cuidando comida y sueño, el resto ya está en marcha 💪' }
    ],
    closeAfterIgnore: [
      { id: 'ni02_ci1', text: 'nos vemos en el próximo entreno, Fede!' }
    ],
    effect: { trust: 2, affinity: 2 }
  },

  // ─── NICO 3 · "Por qué entreno a otros" · días 17–26 ───
  coach_arc_03: {
    id: 'coach_arc_03', contact: 'coach', fromDay: 17, untilDay: 26,
    timeWindow: ['18:00', '22:30'], priority: 3, requires: null,
    subject: 'la historia detrás de Nico',
    greeting: [
      { id: 'ni03_g1', text: 'Fede, ¿andás tranqui? hoy te cuento algo personal de por qué estoy acá' }
    ],
    context: [
      { id: 'ni03_c1', text: 'yo jugaba al fútbol hasta que me rompí cruzado y menisco. subí 15 kilos encerrado hasta que volví a moverme y empecé a entrenar gente. ver tu cambio este mes me recordó por qué amo este laburo' }
    ],
    core: [
      { type: 'intervention', id: 'ni03_i1',
        question: '¿qué es lo que más te llevás de todo este proceso, más allá de los kilos o el físico?',
        replies: {
          sincero:    { id: 'ni03_i1_s', text: 'Que sí puedo cumplir conmigo mismo cuando dejo de poner excusas. Gracias por bancarme, Nico.' },
          humor:      { id: 'ni03_i1_h', text: 'Que sobrevivir al cardio y volver al mundo sin esconderme sí era posible jaja' },
          directo:    { id: 'ni03_i1_d', text: 'Disciplina y respeto por mi cuerpo. Esto queda para siempre.' },
          misterioso: { id: 'ni03_i1_m', text: 'Que nadie vuelve igual después de proponerse algo en serio 😏' }
        },
        ignored: { id: 'ni03_i1_ig', text: 'quedó dicho igual, Fede. orgullo verte crecer' }
      },
      { type: 'reactions', for: 'ni03_i1',
        sincero:    [{ id: 'ni03_r1', text: 'eso no te lo saca nadie nunca más. el físico es el reflejo de esa decisión' }],
        humor:      [{ id: 'ni03_r2', text: 'jajaja y mirá que el cardio al principio casi te gana eh 😂 gran laburo!' }],
        directo:    [{ id: 'ni03_r3', text: 'mentalidad limpia. así se sostiene después del día 30' }],
        misterioso: [{ id: 'ni03_r4', text: 'exacto. ya estás listo para el último tramo 💪' }]
      }
    ],
    close: [
      { id: 'ni03_cl1', text: 'descansá bien y seguí con la misma cabeza, nos vemos en el gym' }
    ],
    closeAfterIgnore: [
      { id: 'ni03_ci1', text: 'seguimos firme en esta recta final, abrazo!' }
    ],
    effect: { trust: 3, affinity: 2 }
  },

  // ─── NICO 4 · "Listo para entrar al patio" · días 26–30 ───
  coach_arc_04: {
    id: 'coach_arc_04', contact: 'coach', fromDay: 26, untilDay: 30,
    timeWindow: ['08:00', '23:00'], priority: 4, requires: null,
    subject: 'la charla previa al Día 30',
    greeting: [
      { id: 'ni04_g1', text: 'Fede, faltan horas para el reencuentro y ya hiciste la parte difícil' }
    ],
    context: [
      { id: 'ni04_c1', text: 'cuando entres al patio, no te van a mirar solo los músculos: van a ver tu postura, cómo mirás de frente y la seguridad que construiste este mes' }
    ],
    core: [
      { type: 'intervention', id: 'ni04_i1',
        question: '¿cómo llegás de ánimo para ese momento en que te vean llegar?',
        replies: {
          sincero:    { id: 'ni04_i1_s', text: 'Con nervios lindos, pero orgulloso de todo lo que cambié. Sin vos no habría sido lo mismo.' },
          humor:      { id: 'ni04_i1_h', text: 'Listo para disfrutar del asado sin romper la dieta ni encorvarme jaja' },
          directo:    { id: 'ni04_i1_d', text: 'Firme y tranquilo. Entrené para llegar así.' },
          misterioso: { id: 'ni04_i1_m', text: 'A disfrutar la reacción de todos... esto recién empieza 💪' }
        },
        ignored: { id: 'ni04_i1_ig', text: 'confiá en todo lo que entrenaste este mes. disfrutalo!' }
      },
      { type: 'reactions', for: 'ni04_i1',
        sincero:    [{ id: 'ni04_r1', text: 'el mérito es 100% tuyo por cada día que cumpliste. disfrutá esa entrada como un campeón' }],
        humor:      [{ id: 'ni04_r2', text: 'jajaja un chori lento, buena postura y cero culpa. aprobado!' }],
        directo:    [{ id: 'ni04_r3', text: 'exacto. andá y disfrutalo, campeón' }],
        misterioso: [{ id: 'ni04_r4', text: 'orgullo total de ver tu evolución, Fede. nos vemos en la cancha!' }]
      }
    ],
    close: [
      { id: 'ni04_cl1', text: 'dormí bien y mañana a brillar en el reencuentro 💪' }
    ],
    closeAfterIgnore: [
      { id: 'ni04_ci1', text: 'todo el éxito mañana en el reencuentro, campeón!' }
    ],
    effect: { trust: 2, affinity: 2 }
  }
};
