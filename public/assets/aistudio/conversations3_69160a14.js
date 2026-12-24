/* ============================================================================
   MOTOR SOCIAL v3 — Parte 3: ARCOS DE DON TITO Y COACH + BANCOS
   Incluye los bancos del GRUPO: Fede ahora tiene opciones pensadas para el
   grupo y cada NPC reacciona con SU voz (nunca más el mismo texto para todos).
   ============================================================================ */

WHATSAPP_CONVERSATION_ARCS.push(
  /* ----------------------------- DON TITO ----------------------------- */
  {
    id: 'barbero-cuidado', npcId: 'barbero', family: 'daily',
    subject: 'animarse a cambiar el corte',
    opener: "Fede, m'hijo, me quedé pensando en lo que dijiste del pelo. ¿Te gustaría probarte algo distinto?",
    details: ['el corte que se puede hacer por etapas', 'la foto de referencia guardada hace meses'],
    beats: [
      {
        incoming: '¿Preferís un cambio de a poco o algo que se note de una?',
        options: {
          sincere: 'De a poco. Quiero acostumbrarme mientras cambio, no de golpe.',
          humor: 'Algo que se note MUCHO, así mi mamá pregunta quién soy cuando llegue 😂',
          curt: 'De a poco. Sin exagerar.',
          mysterious: "De a poco... aunque hay un corte que quiero pedirte más adelante, cuando esté más pronto 👀"
        },
        reaction: {
          sincere: "De a poco es lo más sensato, m'hijo: el espejo se acostumbra con vos y nadie se asusta. Empezamos esta semana si querés.",
          humor: "JAJAJA que tu mamá pregunte quién sos es el examen final de todo cambio de look. Va a pasar, tenelo por seguro 😂",
          curt: "De a poco y sin exagerar, así se hace. Yo te llevo la mano, no te preocupes.",
          mysterious: "¿Un corte para más adelante? Bueno, yo voy guardando la máquina hasta el día que me digas."
        }
      },
      {
        incoming: '¿Te importa qué diga la gente o lo hacés para vos?',
        options: {
          sincere: 'Para mí. Pero también quiero que se note que estoy cambiando cosas.',
          humor: 'Para mí, obvio. Pero que Gonza se sorprenda también es un beneficio extra no despreciable 😂',
          curt: 'Para mí. Lo demás da igual.',
          mysterious: 'Para mí y para alguien más... pero esa parte todavía no se cuenta 👀'
        },
        reaction: {
          sincere: "Que se note el cambio hace bien, m'hijo, y no es vanidad: es que el esfuerzo se vea. Vas bien encaminado.",
          humor: "La sorpresa de Gonza como beneficio extra JAJAJA. Ese muchacho te va a saltar del asiento, ya lo conozco.",
          curt: "Para uno mismo y listo, así se hace. El resto es ruido.",
          mysterious: "¿Y para alguien más? Con los años aprendí que esas cosas no se esconden mucho tiempo, m'hijo, ¿eh?"
        }
      },
      {
        incoming: '¿Te traés una foto de referencia o te fiás de mi mano?',
        options: {
          sincere: "Me fío de tu mano. Vos conocés lo que me queda mejor que yo.",
          humor: 'Foto no, mejor un dibujo feo de mi autoría, así si sale mal la culpa es compartida 😂',
          curt: "Me fío de tu mano. Vos sabés.",
          mysterious: "De tu mano... pero para el corte de más adelante te voy a traer algo especial, ya lo estoy viendo 👀"
        },
        reaction: {
          sincere: "Me fiás de mi mano y te lo banco, m'hijo. Traé la cabeza tranquila que el resto lo hago yo.",
          humor: 'Un dibujo feo con culpa compartida es el mejor sistema legal que conocí en cuarenta años de barbería 😂',
          curt: "Confiá y listo, así se hace. La cabeza tranquila.",
          mysterious: "¿Algo especial para más adelante? Bueno, yo guardo el día. Estas cosas se anuncian con anticipación, m'hijo."
        }
      }
    ]
  },
  {
    id: 'barbero-anecdota', npcId: 'barbero', family: 'humor',
    subject: 'el cliente que pidió un corte imposible',
    opener: 'Hoy un muchacho me pidió que lo dejara igual que en una foto de cuando tenía ocho años. ¡Casi le pido la partida de nacimiento!',
    details: ['el pedido imposible frente al espejo', 'la máquina que casi pide vacaciones'],
    beats: [
      {
        incoming: '¿Qué le habrías dicho vos en mi lugar?',
        options: {
          sincere: 'Le habría dicho la verdad: que ese corte era para otra época y otra cabeza.',
          humor: 'Le habría pedido la partida de nacimiento, el carnet y el boletín. Documentación COMPLETA 😂',
          curt: 'Le habría dicho que no. Más simple.',
          mysterious: 'Le habría pedido la foto... porque detrás de eso hay una historia, me lo dice la vista 👀'
        },
        reaction: {
          sincere: 'La verdad en dos líneas, así se habla. Igual le expliqué y terminó eligiendo algo de su época, que ya es progreso.',
          humor: 'Documentación COMPLETA JAJAJA. La barbería con protocolo de banco, no se puede ser más profesional 😂',
          curt: 'Un no y listo, te ahorra media hora de charla. Cada uno con su estilo.',
          mysterious: "¿La historia detrás de la foto? Ahora me interesó el caso. Cuando vuelva, le pregunto yo también."
        }
      },
      {
        incoming: '¿Vos tuviste algún corte del que te arrepentís?',
        options: {
          sincere: 'Uno de cuando era chico, con flequillo. Pero lo elegía mi madre, así que la culpa es compartida.',
          humor: 'Todos los cortes entre los doce y los quince. Fue una década experimental... digo, dos años 😂',
          curt: 'Uno, pero está archivado. No se habla de eso.',
          mysterious: 'Hubo uno que guarda un secreto... y el que se lo hizo ya no está para contarlo 👀'
        },
        reaction: {
          sincere: 'La culpa compartida es lo más justo que existe en la historia de los cortes. Las madres mandaban y había que obedecer.',
          humor: 'Década experimental... digo, dos años JAJAJA. Esa cuenta no cierra pero la entendemos todos 😂',
          curt: "Archivado y no se habla: regla de oro. Cada uno tiene su archivo, m'hijo.",
          mysterious: '¿El barbero ya no está para contarlo? Eso ya es un capítulo de novela, no de barbería.'
        }
      },
      {
        incoming: '¿Quién de la Promo se hacía el más moderno con el pelo, según vos?',
        options: {
          sincere: 'Marcos. Siempre llevaba algo distinto, pero le quedaba bien, hay que decirlo.',
          humor: 'Gonza decía que era el más moderno, pero usaba la misma cara de siempre peinada distinto 😂',
          curt: 'Marcos. Es el único que probaba cosas.',
          mysterious: 'El más moderno era uno... pero lo que hacía en secreto no era el pelo, era otra cosa 👀'
        },
        reaction: {
          sincere: 'Marcos y su estilo, sí. Que pruebe cosas y le quede bien es mérito, no suerte. Los dos sabemos que es mérito.',
          humor: 'La misma cara peinada distinto JAJAJA. A Gonza le queda TODO bien porque él se lo cree, esa es su técnica 😂',
          curt: 'Marcos, dale. El resto usamos lo de siempre.',
          mysterious: "¿Lo que hacía en secreto no era el pelo? Bueno, ahora la barbería necesita esta historia, m'hijo."
        }
      }
    ]
  },
  {
    id: 'barbero-consejo', npcId: 'barbero', family: 'advice',
    subject: 'un consejo que aprendió con los años',
    opener: '¿Querés que te cuente algo que aprendí después de meter la pata un par de veces?',
    details: ['el consejo que llegó después de equivocarse', 'la paciencia que aparece con los años'],
    beats: [
      {
        incoming: '¿Qué consejo te dieron a vos que sí te sirvió de verdad?',
        options: {
          sincere: 'Que empezara antes de sentirme listo. Me lo dijo mi viejo y era verdad.',
          humor: 'Que no me cortara el pelo yo mismo en cuarentena. Consejo que no escuché y pagué con interés 😂',
          curt: 'Que empezara antes. Nada más.',
          mysterious: 'Me lo dio alguien que ya no está... y prefiero contarlo con calma, no por chat 👀'
        },
        reaction: {
          sincere: "\"Empezar antes de sentirse listo\" es el consejo que más gente necesita y el que menos se escucha. Tu viejo habló con experiencia, m'hijo.",
          humor: 'El corte de cuarentena: el error que TODO el país cometió y nadie admite. Vos lo admitís, eso ya te hace mejor persona 😂',
          curt: 'En dos palabras y con verdad. Así se dan los consejos que sirven.',
          mysterious: "¿Alguien que ya no está? No hace falta que lo cuentes ahora, pero cuando quieras, te escucho con tiempo."
        }
      },
      {
        incoming: '¿Te cuesta pedir ayuda cuando la necesitás?',
        options: {
          sincere: 'Sí, me cuesta. Siempre pensé que pedirla era mostrar debilidad.',
          humor: 'Me cuesta, pero aprendí que pedir ayuda es mejor que pedir un martillo para salvar el mueble 😂',
          curt: 'Sí. Pero lo hago igual cuando hace falta.',
          mysterious: 'Me costaba... hasta que hubo una vez que la pedí y cambió algo que todavía no cuento 👀'
        },
        reaction: {
          sincere: "Pedir ayuda no es debilidad, m'hijo, es saberse medir. Los que nunca piden terminan solos con dos problemas en vez de uno.",
          humor: 'Pedir ayuda antes que pedir un martillo para el mueble: la relación costo-beneficio siempre gana 😂',
          curt: 'Hacerla igual cuando hace falta es lo que importa. Lo demás es teatro interno.',
          mysterious: '¿Una vez que pediste ayuda y cambió algo? Eso está bueno, Fede. Ese tipo de veces se recuerdan.'
        }
      },
      {
        incoming: '¿Qué aprendiste tarde pero te habría gustado saber antes?',
        options: {
          sincere: 'Que compararme con nadie me ayudó nunca. Cada uno tiene su tiempo.',
          humor: 'Que el cereal de la caja no se repone por arte de magia, aunque uno lo mire con fe 😂',
          curt: 'Eso de no compararme. Tarde, pero aprendido.',
          mysterious: 'Lo aprendí hace poco... y está conectado con la razón por la que desaparecí un tiempo 👀'
        },
        reaction: {
          sincere: '"Cada uno tiene su tiempo" lo aprende uno tarde casi siempre, pero lo importante es que lo aprendiste. Muchos no llegan nunca.',
          humor: 'La fe y el cereal JAJAJA. Esa caja es el experimento científico más repetido de la historia y nunca da resultado 😂',
          curt: "Tarde pero aprendido: eso vale más que saberlo de antes. Así es la vida, m'hijo.",
          mysterious: '¿Conectado con por qué desapareciste? Cuando eso salga, va a ser una buena charla. Acá te espero.'
        }
      }
    ]
  },
  {
    id: 'barbero-barrio', npcId: 'barbero', family: 'social',
    subject: 'los vecinos y la cuadra de siempre',
    opener: 'Hoy se sentaron dos vecinos que no se veían desde hacía años. El corte quedó para después y la charla duró una hora.',
    details: ['la esquina donde todos se saludan', 'la historia que empieza con "cuando yo era chico"'],
    beats: [
      {
        incoming: '¿Te cruzaste con alguien conocido últimamente?',
        options: {
          sincere: 'A un profesor del secundario. Me reconoció de golpe y charlamos diez minutos en la esquina.',
          humor: 'Al perro del vecino, que me saluda más que su dueño. Nunca me pregunta por el trabajo 😂',
          curt: 'Nadie. Hace semanas que no me cruzo con nadie.',
          mysterious: 'Cruce sí... con alguien que está conectado con algo que estoy tramando para el reencuentro 👀'
        },
        reaction: {
          sincere: "Que el profesor te reconozca y se queden diez minutos hablando es de las mejores cosas del barrio, m'hijo. Eso no se paga.",
          humor: 'El perro que saluda más que el dueño JAJAJA. Los mejores vecinos de este barrio tienen cuatro patas, no lo discuto.',
          curt: 'Semanas sin cruces es feo. Salí una vuelta más al día, que el barrio está por ahí.',
          mysterious: "¿Un cruce conectado con algo para el reencuentro? Fede, con vos hasta la esquina tiene trama, ¿eh?"
        }
      },
      {
        incoming: '¿Qué lugar del barrio te trae más recuerdos?',
        options: {
          sincere: 'La cancha donde jugábamos. Hay una esquina que se ve desde afuera y me vuelve a los doce años.',
          humor: 'La parada del colectivo donde pasamos mil horas. Es un monumento histórico no declarado 😂',
          curt: 'La cancha. Sí.',
          mysterious: 'La plaza... donde pasó algo que todavía no le conté a nadie de la Promo 👀'
        },
        reaction: {
          sincere: 'La esquina que se ve desde la cancha: los detalles así son los que valen. Los lugares no cambian; uno es el que vuelve distinto.',
          humor: 'La parada como monumento histórico no declarado JAJAJA. Habría que ponerle placa: "aquí se esperó el 51 por dos horas" 😂',
          curt: 'La cancha para todos, seguro. Es el lugar que más pesa.',
          mysterious: "¿Algo en la plaza que nadie de la Promo sabe? Bueno, m'hijo, ahora la barbería necesita esa historia. Sin apuro, pero la necesita."
        }
      },
      {
        incoming: '¿Te gusta que la gente te pregunte cómo andás o preferís saludar nomás?',
        options: {
          sincere: 'Me gusta, aunque a veces no sé qué contestar. Depende de quién pregunta.',
          humor: 'Depende: si es el vecino del quinto piso, la charla es de una hora. Saludo y preparo excusa 😂',
          curt: 'Saludar nomás. Rápido.',
          mysterious: 'Depende de quién pregunta... porque hay una respuesta que va a cambiar bastante pronto 👀'
        },
        reaction: {
          sincere: 'Que dependa de quién pregunta es lo más honesto. Con los de confianza la pregunta es real; con el resto, es costumbre.',
          humor: 'La charla de una hora con el vecino del quinto JAJAJA. En el edificio se escucha todo igual, mejor rendirse rápido 😂',
          curt: 'Saludar y seguir, así se hace. Sin drama.',
          mysterious: "¿Una respuesta que va a cambiar pronto? Ya sé que el día 30 va a ser interesante, m'hijo. Yo me preparo para escuchar."
        }
      }
    ]
  },

  /* ------------------------------- COACH ------------------------------ */
  {
    id: 'coach-constancia', npcId: 'coach', family: 'fitness',
    subject: 'mantener la constancia esta semana',
    opener: 'Fede, sin medirlo por el resultado: ¿cómo venís con la constancia esta semana?',
    details: ['la sesión que empezaste sin ganas', 'el objetivo que podés sostener'],
    beats: [
      {
        incoming: '¿Qué día te resultó más difícil arrancar?',
        options: {
          sincere: 'El miércoles. El trabajo me comió la tarde y entré casi de mala gana.',
          humor: 'El miércoles. Mi cuerpo pidió licencia por escrito y le dije que no había papel 😂',
          curt: 'El miércoles. Pero entré igual.',
          mysterious: 'El miércoles fue difícil por algo que no tiene que ver con el gimnasio... 👀'
        },
        reaction: {
          sincere: 'Entrar con mala gana y entrar son la misma medalla, Fede. El que entra cansado vale doble: ese día construye hábito, no solo músculo.',
          humor: 'JAJAJA "licencia por escrito": los cuerpos hacen eso siempre. Se les niega dos veces y ya ni presentan papel 😂',
          curt: 'Entrar igual el día difícil es la jugada correcta. Anotado.',
          mysterious: '¿Algo ajeno al gimnasio? No voy a preguntar más, pero si pesa, tampoco lo cargues solo.'
        }
      },
      {
        incoming: '¿La rutina te está quedando cómoda o ya hay que ajustarla?',
        options: {
          sincere: 'Casi cómoda. Creo que la próxima semana puedo sumar una serie más.',
          humor: 'Cómoda no, pero mis piernas ya mandaron el reclamo por escrito y están negociando 😂',
          curt: 'Está bien. La ajusto cuando toque.',
          mysterious: 'Estoy pensando en un ajuste más grande, pero primero quiero consultarlo con vos en persona 👀'
        },
        reaction: {
          sincere: 'Si ya casi te sale cómoda, sumar una serie es el paso correcto. Una sola, sin apuro: se suma cuando la actual sale limpia.',
          humor: 'El reclamo por escrito de las piernas JAJAJA. Esos reclamos se archivan y a la semana el cuerpo pide MÁS, es así 😂',
          curt: 'Ajustar cuando toque es la decisión técnica correcta. Sin apuro.',
          mysterious: '¿Un ajuste grande para consultar en persona? Traé la idea la próxima sesión y lo vemos en detalle.'
        }
      },
      {
        incoming: '¿Qué objetivo chico dejamos definido para la semana próxima?',
        options: {
          sincere: 'No perder ningún día. Aunque sea una sesión corta, pero que no falte ninguno.',
          humor: 'Que mi pierna no escriba otra carta de reclamo formal. Ya van dos 😂',
          curt: 'Ir todos los días. Nada más.',
          mysterious: 'Tengo una meta propia, pero la lanzo cuando tenga dos semanas de pruebas encima 👀'
        },
        reaction: {
          sincere: 'Objetivo definido: cero días perdidos, mínimo veinte minutos si el cuerpo pide tregua. Es medible y se puede. Va.',
          humor: 'Dos cartas de reclamo de la pierna... esa pierna es más sindicalista que el gimnasio entero 😂',
          curt: 'Todos los días, objetivo limpio. Me gusta, es medible.',
          mysterious: '¿Meta propia con dos semanas de pruebas? Eso ya es método profesional. Cuando la lances, la revisamos juntos.'
        }
      }
    ]
  },
  {
    id: 'coach-confianza', npcId: 'coach', family: 'deep',
    subject: 'entrenar sin sentir que todos lo miran',
    opener: 'A muchos les pasa al empezar: sienten que todos están mirando. ¿Te sentís así a veces en el gimnasio?',
    details: ['el primer día entrando al gimnasio', 'la sesión que es tuya, no una audición'],
    beats: [
      {
        incoming: '¿En qué momento te aparece más esa sensación?',
        options: {
          sincere: 'Al entrar. Esos primeros minutos hasta que arranco el primer ejercicio son los peores.',
          humor: 'Cuando la máquina nueva hace un ruido raro y todos se dan vuelta a ver si fui yo 😂',
          curt: 'Al entrar. Después se me pasa.',
          mysterious: 'Hay un sector del gimnasio donde me pasa más... y tiene que ver con algo que no es el gym 👀'
        },
        reaction: {
          sincere: 'Los primeros minutos son el umbral, nada más. Una vez que arrancás, la cabeza entra en lo suyo y el resto desaparece. A todos nos pasa.',
          humor: 'La máquina que suena y todos miran JAJAJA. Es el sonido de la vergüenza nacional, pero nadie se acuerda de eso a los cinco minutos 😂',
          curt: 'El umbral de entrada, sí. Después fluye, está bien.',
          mysterious: '¿Un sector con algo ajeno al gym? No insisto, pero si ese algo necesita charla, el gimnasio también da para eso.'
        }
      },
      {
        incoming: '¿Te serviría tener la rutina anotada antes de entrar?',
        options: {
          sincere: 'Sí, mucho. Con la lista anotada no pienso en quién está mirando, pienso en la próxima serie.',
          humor: 'Sí, pero la voy a escribir con firma y sello oficial para que se vea más profesional 😂',
          curt: 'Sí. Anotala y va.',
          mysterious: 'La tengo anotada... pero sumo un ejercicio extra solo cuando nadie está mirando 👀'
        },
        reaction: {
          sincere: 'La lista anotada es la herramienta más subestimada que existe. La cabeza deja de improvisar y todo se simplifica. Esta semana te la dejo escrita.',
          humor: 'Con firma y sello oficial JAJAJA. El sello no hace falta: que la rutina sea tuya ya la hace oficial, nadie la audita 😂',
          curt: 'Anotada y va, dale. Simple.',
          mysterious: '¿El ejercicio extra cuando nadie mira? Ese va a ser el ejercicio favorito de todos en algún momento, seguro.'
        }
      },
      {
        incoming: '¿Qué te decís para enfocarte en tu propia sesión?',
        options: {
          sincere: 'Que el único que compite conmigo soy yo de ayer. Me sirve repetírmelo.',
          humor: '"Fede, nadie te mira: todos están ocupados sobreviviendo a sus propias series" 😂',
          curt: 'Que mire mi lista y no a los demás.',
          mysterious: 'Me repito algo mejor que eso... pero se lo dije primero a alguien más y no quiero adelantar 👀'
        },
        reaction: {
          sincere: 'Competir con vos de ayer es el único marcador que vale. Con el tiempo ese pensamiento solo ya alcanza y el resto se ordena.',
          humor: '"Todos sobreviviendo a sus propias series" JAJAJA. Es literal: nadie tiene tiempo de juzgar, estamos todos en modo emergencia 😂',
          curt: 'Lista y adelante, así es. Técnica correcta.',
          mysterious: '¿Se lo dijiste a alguien antes que a mí? Bueno, yo también tengo secretos profesionales, así que está parejo.'
        }
      }
    ]
  },
  {
    id: 'coach-comida', npcId: 'coach', family: 'food',
    subject: 'comer mejor sin convertirlo en una obsesión',
    opener: 'No hace falta hacer una dieta perfecta, Fede. ¿Cómo venís organizando las comidas?',
    details: ['la receta que se hace con lo que hay', 'el hábito que no necesita perfección'],
    beats: [
      {
        incoming: '¿Tenés alguna comida que te resulte fácil preparar?',
        options: {
          sincere: 'Pollo con arroz. Es simple y no me da excusas para pedir delivery.',
          humor: 'Fideos. Es mi único plato y ya es parte de mi identidad legal 😂',
          curt: 'Pollo con arroz. Ya está.',
          mysterious: 'Tengo una receta en desarrollo... si sale bien, en el asado del 30 se va a saber 👀'
        },
        reaction: {
          sincere: 'Pollo con arroz es la base de todo plan serio: fácil, barato y no da excusas. Con eso ya tenés el 60% del camino.',
          humor: 'Fideos como identidad legal JAJAJA. "Fede, técnico en fideos": está en el documento y no se puede cambiar 😂',
          curt: 'Pollo con arroz, la base clásica. Con eso se sostiene.',
          mysterious: '¿Una receta en desarrollo para el asado del 30? La mesa ya tiene expectativa oficial. Ojalá no sea un fideo.'
        }
      },
      {
        incoming: '¿El horario te desordena o vos lo llevás?',
        options: {
          sincere: 'Me desordena. Si almuerzo tarde, la tarde entera se llena de antojos.',
          humor: 'El horario me lleva a mí, y el antojo de las once de la noche es mi jefe directo 😂',
          curt: 'Me desordena un poco. Pero lo controlo.',
          mysterious: 'Estoy armándome un sistema de horarios... si funciona, es parte de algo más grande que estoy planeando 👀'
        },
        reaction: {
          sincere: 'El antojo de la tarde es el enemigo número uno de toda organización. La solución no es fuerza de voluntad: es tener la comida lista antes de que aparezca.',
          humor: 'El antojo nocturno como jefe directo JAJAJA. Manda más que cualquier supervisor y no paga horas extra 😂',
          curt: 'Controlarlo a medias también vale. Nadie es un robot, Fede.',
          mysterious: '¿Un sistema de horarios para algo más grande? Ahora hasta tu almuerzo tiene arco narrativo, Fede.'
        }
      },
      {
        incoming: '¿Qué cambio chico probás esta semana?',
        options: {
          sincere: 'Dejar preparada de noche la comida del día siguiente. Eso me salva del antojo.',
          humor: 'Comprar menos galletitas. Si no están en la casa, mi voluntad no se pone a prueba 😂',
          curt: 'Preparar la comida de antes. Ya está.',
          mysterious: 'Voy a probar un cambio, pero este tiene que ver con algo general que estoy cambiando también 👀'
        },
        reaction: {
          sincere: 'Preparar de noche es el hábito que más rinde por hora invertida. Ese cambio solo ya te acomoda la mitad de los días.',
          humor: 'La estrategia del antojo: si no está en la casa, no existe. Es física pura, la más confiable de todas 😂',
          curt: 'Preparar de antes, el clásico que funciona. Va.',
          mysterious: '¿Un cambio de comida conectado con algo general? Cada vez hablás más en modo "hay un plan", y me gusta ese modo.'
        }
      }
    ]
  },
  {
    id: 'coach-absurdo', npcId: 'coach', family: 'humor',
    subject: 'la máquina del gimnasio que parece una nave espacial',
    opener: 'Pregunta técnica de hoy: ¿esa máquina nueva trabaja piernas o despega un satélite?',
    details: ['la máquina con más palancas que un colectivo', 'el asiento que nadie sabe ajustar'],
    beats: [
      {
        incoming: '¿La probaste o todavía le tenés respeto?',
        options: {
          sincere: 'Todavía no. La miro, le doy una vuelta y sigo con lo mío.',
          humor: 'Le tengo más respeto que a mi suegro, y eso ya es decir 😂',
          curt: 'No. Todavía no.',
          mysterious: 'Ya la probé... y descubrí algo sobre ella que la hace más interesante de lo que parece 👀'
        },
        reaction: {
          sincere: 'La mirada técnica también es un paso. Cuando la pruebes, empezá con carga mínima y volvé a preguntarme, te la explico sin vueltas.',
          humor: 'Más respeto que al suegro es EL nivel máximo de respeto. Esa máquina tiene estatus: hay que ir con permiso firmado 😂',
          curt: 'Sin probarla todavía, está bien. Será cuando toque.',
          mysterious: '¿Descubriste algo sobre la máquina? Eso ya merece informe técnico por escrito, Fede.'
        }
      },
      {
        incoming: '¿Qué máquina del gimnasio te parece más intimidante?',
        options: {
          sincere: 'La de sentadilla. Tiene más palancas que un colectivo y nunca sé dónde me agarra.',
          humor: 'La de sentadilla, obvio. Le pusieron tantos botones para que nadie se anime y funcione como decoración 😂',
          curt: 'La de sentadilla. Por lejos.',
          mysterious: 'La intimidante no es la que creés... hay una que uso de noche y que es un tema aparte 👀'
        },
        reaction: {
          sincere: 'La de sentadilla intimida a todos al principio, es su misión oficial. Con dos sesiones acompañado se le pierde el miedo, te lo garantizo.',
          humor: 'Decoración con botones JAJAJA. Esa máquina recibe más visitas fotográficas que deportivas: es un monumento 😂',
          curt: 'La de sentadilla, sí. Por lejos.',
          mysterious: '¿La usás de noche y es "un tema aparte"? El gimnasio está teniendo secretos y yo soy el responsable técnico.'
        }
      },
      {
        incoming: '¿Te animás a probarla si primero leemos el manual juntos?',
        options: {
          sincere: 'Dale, con manual y con vos al lado me animo seguro.',
          humor: 'Con manual sí, pero si suena raro grito "es la máquina, no yo" y me voy caminando 😂',
          curt: 'Dale. Leemos el manual y probamos.',
          mysterious: 'Me animo... pero antes quiero terminar la prueba que vengo haciendo con ella, para mostrar resultados 👀'
        },
        reaction: {
          sincere: 'Trato hecho: manual, máquina y yo al lado. Con esa combinación hasta el satélite se entrena bien, ¿eh?',
          humor: '"Es la máquina, no yo" JAJAJA. Aviso oficial al gimnasio entero: la responsabilidad queda asignada de antemano 😂',
          curt: 'Manual y prueba, dale. Lo arreglamos para esta semana.',
          mysterious: '¿Resultados de una prueba previa? Si le sacás datos a esa máquina antes que yo, me quedo sin laburo, ¿eh?'
        }
      }
    ]
  }
);

/* ------------------- Perfiles sociales de los NPCs ------------------- */
const WHATSAPP_NPC_SOCIAL_PROFILES = {
  cami: { talkativeness: 0.62, patience: 0.62, busyChance: 0.28, continueChance: 0.68, followUpChance: 0.45, availability: ['Mañana', 'Tarde', 'Noche'], interests: ['social', 'deep', 'hobby', 'food', 'conflict'] },
  gonza: { talkativeness: 0.9, patience: 0.86, busyChance: 0.1, continueChance: 0.92, followUpChance: 0.78, availability: ['Mañana', 'Tarde', 'Noche'], interests: ['humor', 'social', 'food', 'fitness', 'work'] },
  lucas: { talkativeness: 0.75, patience: 0.92, busyChance: 0.12, continueChance: 0.85, followUpChance: 0.7, availability: ['Mañana', 'Tarde', 'Noche'], interests: ['fitness', 'rest', 'deep', 'hobby', 'work'] },
  marcos: { talkativeness: 0.62, patience: 0.69, busyChance: 0.22, continueChance: 0.7, followUpChance: 0.55, availability: ['Tarde', 'Noche'], interests: ['hobby', 'humor', 'work', 'social', 'deep'] },
  barbero: { talkativeness: 0.78, patience: 0.91, busyChance: 0.18, continueChance: 0.83, followUpChance: 0.74, availability: ['Mañana', 'Tarde'], interests: ['daily', 'social', 'advice', 'deep', 'rest'] },
  coach: { talkativeness: 0.6, patience: 0.76, busyChance: 0.24, continueChance: 0.68, followUpChance: 0.58, availability: ['Mañana', 'Tarde'], interests: ['fitness', 'rest', 'food', 'advice', 'work', 'deep'] },
  mama: { talkativeness: 0.72, patience: 0.88, busyChance: 0.15, continueChance: 0.75, followUpChance: 0.7, availability: ['Mañana', 'Tarde', 'Noche'], interests: ['food', 'rest', 'daily', 'deep', 'advice'] },
  papa: { talkativeness: 0.45, patience: 0.6, busyChance: 0.3, continueChance: 0.55, followUpChance: 0.4, availability: ['Mañana', 'Tarde', 'Noche'], interests: ['work', 'fitness', 'advice', 'daily'] }
};

/* ----------------------- Despedidas por NPC -------------------------- */
const WHATSAPP_NPC_CLOSINGS = {
  cami: ['Me tengo que ir un rato, pero me gustó hablar con vos. Después seguimos 💛', 'Me están esperando; mañana te pregunto cómo siguió eso.', 'Estoy por salir. No te olvides de lo que me ibas a contar 😊'],
  gonza: ['Me llaman para una misión importantísima: buscar comida. Después seguimos 😂', 'Me tengo que ir, hermano. Te escribo mañana.', 'Cierro por hoy antes de que mande otro audio de tres minutos. Abrazo.'],
  lucas: ['Voy a desconectar un rato. Gracias por la charla, seguimos mañana.', 'Tengo que salir; después retomamos lo de hoy con más tiempo.', 'Me voy a descansar. Que termines bien el día, Fede.'],
  marcos: ['Me tengo que ir. La próxima seguimos con menos mensajes y más decisiones.', 'Cierro acá que mañana arranco temprano. Hablamos.', 'Me están esperando. Dejo el tema guardado para otro día.'],
  barbero: ["Me voy a preparar el local, campeón. Mañana seguimos si querés.", 'Tengo que atender un asunto en casa. Cuidate, Fede.', 'Ya es hora de cerrar por hoy. Me alegró saber de vos.'],
  coach: ['Tengo que preparar la sesión de mañana. Seguimos cuando tengas tiempo.', 'Cierro por hoy. Descansá y no conviertas la rutina en una deuda.', 'Me esperan en el gimnasio. Mañana retomamos el tema con calma.'],
  mama: ['Me voy a preparar la cena, hijo. Acordate de ordenar la pieza.', 'Te dejo descansando. Cuidate mucho, cariño.', 'Hablamos mañana, no te acuestes tardísimo.'],
  papa: ['Tengo cosas que hacer. Seguí firme y hablamos.', 'Cerramos por hoy. Descansá bien.', 'Nos hablamos. A meterle.']
};

/* -------- Banco de respaldo (arcos de texto plano / legacy) ---------- */
const WHATSAPP_FEDE_REPLY_BANK = {
  social: {
    humor: ['La Promo puede tardar cuarenta mensajes en elegir una hora, pero va a llegar 😂', 'Tengo una historia que mejora cada vez que la contamos 😅'],
    sincere: ['Extrañaba estas charlas más de lo que admitía.', 'Me hace bien que me tengan en cuenta, aunque vaya de a poco.'],
    curt: ['Sí, me acuerdo. Prefiero ir despacio con los planes.', 'Estoy viendo cómo me organizo; después te confirmo.'],
    mysterious: ['Hay una parte de esa historia que todavía me guardo 👀', 'Capaz caigo con una sorpresa, pero no prometo nada.']
  },
  deep: {
    humor: ['La cabeza a veces abre veinte pestañas y ninguna se deja cerrar 😂'],
    sincere: ['Me cuesta un poco, pero quiero hablarlo sin hacer como si nada.', 'Gracias por preguntar con cuidado. Sí, esto me mueve bastante.'],
    curt: ['No quiero entrar en eso ahora, pero gracias por preguntar.', 'Lo estoy pensando; prefiero dejarlo acá por hoy.'],
    mysterious: ['Hay más detrás de eso, pero todavía no sé cómo decirlo.', 'Tengo algo en mente, aunque no esté listo para contarlo.']
  },
  food: {
    humor: ['Mi receta tiene dos pasos: mirar la heladera y entrar en pánico 😂'],
    sincere: ['La verdad, me sirve tener algo sencillo listo en vez de improvisar con hambre.'],
    curt: ['Voy viendo qué preparo con lo que tengo.', 'Gracias, estoy bien con la comida por ahora.'],
    mysterious: ['Tengo una receta en prueba, pero todavía no acepto jurado 👀']
  },
  fitness: {
    humor: ['La primera serie me miró feo, pero no me fui 😂'],
    sincere: ['No todos los días me sale bien; igual quiero seguir construyéndolo.'],
    curt: ['Voy a mi ritmo, sin hacer mucho ruido.', 'Bien, sigo trabajando. No hay novedad grande.'],
    mysterious: ['Noté un cambio chico que todavía no voy a contar 👀']
  },
  daily: {
    humor: ['Si el día tuviera botón de pausa ya lo habría usado dos veces 😂'],
    sincere: ['La verdad, eso me viene ocupando más de lo que pensaba.'],
    curt: ['Voy resolviéndolo. No tengo mucho más para agregar ahora.'],
    mysterious: ['Tengo una teoría, pero todavía no la voy a revelar.']
  }
};

const WHATSAPP_NPC_REACTION_BANK = {
  cami: { humor: 'Jajaja, me imaginé la escena. ¿Y qué pasó después?', sincere: 'Gracias por contármelo así, Fede. ¿Cómo te cayó a vos?', curt: 'Dale, no te voy a apurar. ¿Preferís hablar de otra cosa?', mysterious: 'Mmm, me dejaste pensando. ¿Hay algo más que quieras contar?' },
  gonza: { humor: 'JAJAJA, es una escena que necesito ver. ¿Quién salió perdiendo?', sincere: 'Te banco, hermano. Suena a que te quedó dando vueltas. ¿Querés seguir?', curt: 'Todo bien, loco. ¿Cambiamos de tema?', mysterious: 'Uy, ahora sí me dejaste con la duda. ¿Cuándo largás la historia?' },
  lucas: { humor: 'Jajaja, no me lo esperaba. ¿Qué hiciste cuando pasó?', sincere: 'Tiene sentido lo que decís. ¿Qué te gustaría hacer con eso?', curt: 'Entendido, Fede. Lo dejamos para otro momento. ¿Te parece?', mysterious: 'Suena a que hay otra parte. ¿Estoy entendiendo bien?' },
  marcos: { humor: 'Anotado: merece una explicación con gráficos. ¿Hay evidencia?', sincere: 'No voy a tirar una frase hecha. ¿Qué parte te importa más?', curt: 'Dale, tema cerrado por ahora.', mysterious: 'Esa respuesta deja más preguntas que la versión original. ¿Seguís?' },
  barbero: { humor: "¡Jajaja, m'hijo! Eso no le pasa a cualquiera. ¿Y cómo lo arreglaste?", sincere: "Hiciste bien en contármelo, Fede. ¿Qué te gustaría que pase ahora?", curt: "Está bien, campeón. No insistimos. ¿Querés descansar la cabeza?", mysterious: 'Mirá vos, te guardaste una parte. Cuando quieras, te escucho.' },
  coach: { humor: 'Eso sí que fue una repetición inesperada. ¿Qué aprendiste de la jugada?', sincere: 'Gracias por decirlo con claridad. ¿Qué paso concreto te serviría?', curt: 'Entendido. No hace falta forzar el tema; lo dejamos por hoy.', mysterious: 'Interesante. Hay una variable que todavía no conocemos, ¿no?' }
};

/* ------------------- BANCOS DEL GRUPO (nuevos) ----------------------- */
/* Opciones de Fede para responder al grupo, por familia de la escena. */
const WHATSAPP_GROUP_FEDE_BANK = {
  social: {
    humor: ['Este grupo necesita un comité de orden, y me postulo con el lema "más asado, menos audios" 😂', 'Yo diría que la paloma jefe está detrás de todo esto, pero nadie me cree 😂', 'Guardo este chat para el museo de los planes perdidos, piso 3 😅'],
    sincere: ['Yo me sumo. La verdad es que extraño estas juntadas más de lo que contaba.', 'Confirmo: ese día no lo muevo por nada.', 'Voy, y gracias por tenerme en cuenta aunque estuve alejado un tiempo.'],
    curt: ['Yo voy. Avisá día y hora.', 'Confirmo. Nada más.', 'Sumado. Lo vemos ahí.'],
    mysterious: ['Yo voy... y llevo algo que va a levantar más de una ceja 👀', 'Confirmado. Tengo una novedad para ese día, pero no la adelanto 😏', 'Me sumo... y ese día hay algo que quiero contarles a todos.']
  },
  food: {
    humor: ['Yo llevo pan y hielo, que es lo que nadie quiere traer y todos necesitamos 😂', 'Mi plato fuerte es el pan. No lo subestimen: sin pan no hay asado 😂', 'Llevo postre, pero advierto: puede ser helado o puede ser vergüenza 😅'],
    sincere: ['Yo colaboro con lo que haga falta. Denme algo que no sea el fuego y va bien.', 'Puedo llevar algo, diganme qué falta y lo compro.', 'Cuento conmigo para lo que sea, aunque sea ir temprano a ayudar.'],
    curt: ['Llevo pan. Listo.', 'Lo que falte, avisá.', 'Puedo colaborar con algo simple.'],
    mysterious: ['Llevo un plato sorpresa, pero el jurado decide si se habla o no 👀', 'Tengo una idea de comida que va a levantar debate, la traigo 😏', 'Voy a llevar algo... y si sale bien, me hago cargo de la comida del año que viene también.']
  },
  fitness: {
    humor: ['Estoy entrenando para poder comer doble el día del asado, es mi plan real 😂', 'Mi preparación física para el asado ya empezó: se llama "aguantar la carga de Gonza" 😅', 'Vengo entrenando. El objetivo: no quedar sin aire en el primer brindis 😂'],
    sincere: ['Estoy entrenando de a poco, pero voy en serio. El día 30 me voy a presentar bien.', 'Vengo con la rutina al día. El reencuentro me sirve de fecha.', 'Estoy sosteniendo el plan. No es espectacular, pero es constante.'],
    curt: ['Estoy entrenando. Va bien.', 'Siguo con la rutina, sin más.', 'Bien, constante. Nada espectacular.'],
    mysterious: ['Estoy entrenando con un objetivo que todavía no cuento... el día 30 se nota 👀', 'Vengo mejor de lo que se ve en las fotos, pero eso se confirma el día 30 😏', 'Hay un cambio que se va a notar... prefiero que se vea solo.']
  }
};

/* Reacción del grupo al mensaje de Fede: CADA NPC con SU voz.
   El que responde es quien Fede contestó (no un remitente al azar). */
const WHATSAPP_GROUP_REACTION_BANK = {
  gonza: {
    humor: ['JAJAJAJA te zarpaste, hermano. Este mensaje va directo a los clásicos del grupo 😂', 'Te lo banco con risa y todo, hermano 😂', 'No puedo, hermano, me hiciste el día 😂'],
    sincere: ['Eso es de hombre, hermano. Te banco por decirlo así.', 'Buenísimo lo que dijiste. Se nota que estás bien.', 'Dale, hermano, con eso alcanza. Nos vemos ahí.'],
    curt: ['Dale, anotado entonces. Nos vemos ahí, hermano.', 'Bien ahí, corto y claro como siempre 😂', 'Listo, está dicho. Sigo yo.'],
    mysterious: ['¿Y eso? Ahora me quedé con la mosca, hermano 😂', 'Capas que sos... vos siempre con algo guardado, eh 😏', 'Contá, contá, que me morí. O no contes, vale, igual te sigo picando 😂']
  },
  cami: {
    humor: ['JAJAJA Fede, por favor 😂 Te bancamos igual.', 'Me hiciste reír de verdad 😂', 'Este mensaje merece captura para el álbum del grupo 😂'],
    sincere: ['Qué lindo leer eso, Fede 💛', 'Gracias por decirlo así, de verdad.', 'Se te escucha bien, Fede. Me alegra.'],
    curt: ['Dale, anotado. Sin apuro.', 'Perfecto, corto y claro.', 'Bien, entonces listo. Seguimos después.'],
    mysterious: ['Uy, eso es un adelanto oficial, ¿no? 👀', 'Ahora sí que me quedé picando, Fede 😅', 'Vos también andás con capítulo propio, veo...']
  },
  lucas: {
    humor: ['Jajaja, buenísimo 😂 No esperaba menos.', 'Ese mensaje me acomodó el día 😂', 'Jajaja, te salió bien, la verdad.'],
    sincere: ['Bien ahí, Fede. Se te nota más presente.', 'Lo decís bien y se nota que es en serio.', 'Con eso alcanza, gracias por sumarte.'],
    curt: ['Dale, con eso alcanza. Seguimos.', 'Anotado. Simple y claro.', 'Perfecto.'],
    mysterious: ['Interesante... eso se puede leer de dos maneras, ¿eh?', 'Ahora tengo una pregunta nueva, gracias a vos 😅', 'Suena a que hay historia detrás de eso.']
  },
  marcos: {
    humor: ['Anotado para la crónica del grupo 😂', 'Ese mensaje necesita subtítulos, pero está bien 😂', 'Jajaja. Suficiente desastre por hoy.'],
    sincere: ['Bien dicho. Lo tomo como confirmación oficial.', 'Claro y directo, se agradece.', 'Va. Con eso me organizo.'],
    curt: ['Corto, claro, eficiente. Como debe ser.', 'Dale. Cerramos el tema entonces.', 'Perfecto.'],
    mysterious: ['Ese mensaje dejó más preguntas que respuestas, Fede.', 'Interesante. Voy a esperar el día 30, entonces.', 'Anotado en la carpeta de "cosas que Fede no cuenta" 👀']
  },
  barbero: {
    humor: ["¡Jajaja, m'hijo! Buenísimo 😂", 'Ese mensaje me hizo reír, campeón 😂', "¡Jajaja! Tenés más chiste que antes, se nota 😂"],
    sincere: ["Eso me alegra, m'hijo. Se te escucha bien.", 'Bien dicho, campeón. Te esperamos ahí.', "Con eso alcanza, m'hijo. Nos vemos."],
    curt: ['Dale, campeón. Anotado.', 'Perfecto, así se habla.', 'Listo, entonces.'],
    mysterious: ["¿Y eso, m'hijo? Ahora me quedé con la duda 😅", 'Bueno, bueno... ya sé que el 30 va a ser interesante.', 'Te guardo la pregunta para cuando vengas por el corte, ¿eh?']
  },
  coach: {
    humor: ['Jajaja, buen mensaje. Lo tomo como entrenamiento social 😂', 'Ese humor es nuevo, Fede. Se está viendo el progreso 😂', 'Jajaja, dale. Hasta en eso sos constante.'],
    sincere: ['Bien ahí, Fede. Eso es actitud.', 'Confirmación recibida. Nos vemos ahí.', 'Eso se agradece. El 30 va a estar bueno.'],
    curt: ['Confirmado, entonces. Directo y sin vueltas.', 'Dale. Anotado.', 'Perfecto.'],
    mysterious: ['¿Y esa novedad? Ahora tengo una variable nueva en el plan 😅', 'Interesante. Anoto "esperar el día 30" en el calendario 👀', 'Suena a que hay preparación de por medio. Bien, eso es método.']
  }
};

/* Segundo NPC que se suma después de la reacción ({name} = quien reaccionó). */
const WHATSAPP_GROUP_FOLLOWON_BANK = {
  cami: ['Banco lo que dijo {name}. Entonces queda así: día confirmado y quien falte cuenta la excusa 😊', 'Yo estaba pensando lo mismo que {name}. Va saliendo el plan, ¿eh?', 'Bueno, si {name} está, yo también. Que no falte nadie más 😊'],
  gonza: ['LO QUE DIJO {name} ES DE SABIO. Va anotado en el acta del grupo 😂', 'Con {name} de acuerdo 100%. Y el que se pierda paga el hielo, ¿eh?', 'Dale, {name} lo dijo todo. Yo solo sumo el ruido de siempre 😂'],
  lucas: ['De acuerdo con {name}. Si cada uno confirma antes del día 20, esto sale redondo.', '{name} tiene razón. Mejor definirlo ya y no a último momento.', 'Banco lo de {name}. Lo demás son detalles.'],
  marcos: ['Con {name} de acuerdo. Anoto la hora definitiva yo y nadie discute más, ¿eh? 😏', '{name} resumió todo. Cierro el debate por hoy.', 'Lo de {name} va al acta. Yo sumo el desastre de siempre 😂'],
  barbero: ["Lo que dijo {name} está bien dicho, m'hijo. Así se hace.", 'Con {name} de acuerdo. Yo sumo la ensalada, como siempre.', "Dale, {name} tiene razón. El barrio siempre vuelve, ¿eh?"],
  coach: ['Lo de {name} es exactamente el enfoque correcto. Confirmen con tiempo y todo sale.', '{name} tiene razón: constancia también para los planes del grupo.', 'Anoto lo de {name} y cierro por hoy. Buen día a todos.']
};

/* El grupo sigue aunque Fede deje en visto. */
const WHATSAPP_GROUP_SILENT_FOLLOWUP = [
  'Bueno, después vemos, nadie se apura 😂',
  'Fede va a contestar cuando pueda, tranquilo.',
  'Seguimos igual, el plan no se cae por un silencio 😂',
  'Después le pasamos el resumen, igual se enteró de todo leyendo 😅'
];

/* ---------------------- Acceso a los arcos --------------------------- */
function getWhatsAppArc(arcId) {
  return WHATSAPP_CONVERSATION_ARCS.find(arc => arc.id === arcId) || null;
}

function getWhatsAppConversationNodeCount() {
  return WHATSAPP_CONVERSATION_ARCS.reduce((total, arc) => total + arc.beats.length, 0);
}
