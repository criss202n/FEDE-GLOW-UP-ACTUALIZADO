/* ============================================================================
   MOTOR SOCIAL V6.1 — Parte 4: ARCOS NUEVOS (+1 por NPC)
   Completa los chats privados a 5 arcos por contacto (30 en total).
   Misma estructura de nodos: incoming + options (4 literales) + reaction (4).
   ============================================================================ */

WHATSAPP_CONVERSATION_ARCS.push(
  {
    id: 'cami-invitacion', npcId: 'cami', family: 'social',
    subject: 'el plan de verse antes del reencuentro',
    opener: 'Che, se me ocurrió algo: ¿y si nos vemos antes del asado, aunque sea un ratito, sin el grupo entero mirando?',
    details: ['el café sin apuro', 'la charla que falta antes del día 30'],
    beats: [
      {
        incoming: '¿Qué tipo de plan te haría sentir cómodo antes del día 30?',
        options: {
          sincere: 'Un café tranquilo. Sin apuro, sin gente, solo hablar un rato como antes.',
          humor: 'Un asado de prueba, para ensayar el 30 sin que nadie note los errores 😂',
          curt: 'Un café. Corto.',
          mysterious: 'Un café... en un lugar que te voy a decir yo, porque ahí pasa algo 👀'
        },
        reaction: {
          sincere: 'Un café tranquilo, entonces. Yo sé un lugar donde no molesta nadie y la charla sale sola 💛',
          humor: 'JAJAJA ensayo general del asado con traje de todos los días. Yo voy de público exigente 😂',
          curt: 'Café y corto, dicho y reservado. Me sirve igual, la idea es vernos 😊',
          mysterious: '¿Un lugar que decís vos? Bueno, ahora el café tiene escenario elegido 👀'
        }
      },
      {
        incoming: '¿Preferís que seamos solo nosotros o que sumemos a alguien más?',
        options: {
          sincere: 'Solo nosotros. Hay cosas que quiero contarte sin que sea tema de grupo todavía.',
          humor: 'Solo nosotros, porque si vamos dos más vos me hacés el señor formal y no bailás 😂',
          curt: 'Solo nosotros.',
          mysterious: 'Solo nosotros... porque lo que voy a contar es de dos personas, no de un grupo 👀'
        },
        reaction: {
          sincere: 'Solo nosotros, está bien. Yo no lo voy a convertir en tema de grupo, tranquilo 💛',
          humor: 'JAJAJA el señor formal bajo observación, aceptado. Café sin testigos entonces 😂',
          curt: 'Solo nosotros, reservado. Sin drama, sin audiencia.',
          mysterious: '"De dos personas"... eso ya es un capítulo aparte, ¿eh? Yo voy y escucho.'
        }
      },
      {
        incoming: 'Bueno, ¿le ponemos día y hora a ese café previo o lo dejamos para que el mes lo decida?',
        options: {
          sincere: 'Pongámosle día y hora. Si esperamos a que "se dé", no se da, ya lo aprendí.',
          humor: 'Día y hora, pero yo aviso si me llama la siesta con urgencia laboral 😂',
          curt: 'Día y hora. Decime vos.',
          mysterious: 'Pongámosle día y hora... y llevá el móvil cargado, que ese café trae novedad 👀'
        },
        reaction: {
          sincere: 'Día y hora lo clavo yo entonces, para que no se escape 😊 Ya te paso el lugar por acá 💛',
          humor: 'JAJAJA la siesta con urgencia laboral queda registrada. Yo aviso si se me presenta un asado ajeno 😂',
          curt: 'Va, elijo yo el día y listo. Avisado estás.',
          mysterious: 'Móvil cargado y antena lista. Ese café ya está en el calendario con estrella ⭐'
        }
      }
    ]
  },
  {
    id: 'gonza-serio', npcId: 'gonza', family: 'deep',
    subject: 'la pregunta sin vueltas entre amigos',
    opener: 'Hermano, hoy quiero una charla sin cargadas, ¿se puede? Es corta pero es en serio.',
    details: ['la pregunta que valía una amistad', 'el momento que se nota sin decirlo'],
    beats: [
      {
        incoming: '¿Estás bien de verdad? Sin la respuesta de grupo, la de chat privado, la real.',
        options: {
          sincere: 'Estoy bien, de verdad. Mejor que hace mucho tiempo. Gracias por preguntar así, en serio.',
          humor: 'Estoy bien, salvo por el sofá, que todavía me pide volver 😂 Pero de cabeza, bien.',
          curt: 'Bien. De verdad.',
          mysterious: 'Estoy mejor de lo que imaginás... y eso todavía tiene una parte que se confirma 👀'
        },
        reaction: {
          sincere: 'Me alegra un montón leer eso, hermano. Se te nota, pero era lindo escucharlo de vos.',
          humor: 'JAJAJA el sofá pidiendo retorno. Bueno, que se quede solito entonces 😂',
          curt: 'Bien, de verdad, y se te nota igual. Me quedo tranquilo, hermano.',
          mysterious: '¿Mejor de lo que imagino? Ahora me picó la curiosidad en serio. Cuando se confirme, contá.'
        }
      },
      {
        incoming: '¿Y qué cambió? Porque se te nota distinto y no es magia, ¿eh? ¿Qué hiciste?',
        options: {
          sincere: 'Que empecé por mí. Dejé de esperar a estar "listo" y me puse en marcha aunque me costaba.',
          humor: 'El gimnasio, el orden y una alarma que me grita "FEDE, LA CUEVA NO ES UN PLAN" 😂',
          curt: 'Orden y constancia. Nada mágico.',
          mysterious: 'Cambió algo que no se ve en las fotos todavía... pero el día 30 se ve de una 👀'
        },
        reaction: {
          sincere: '"Empecé aunque me costaba": eso es lo que vale, hermano, y te lo tomo como ejemplo, ¿eh?',
          humor: 'JAJAJA la alarma antcueva, necesito una igual. La compro en el local de Gadgets del barrio 😂',
          curt: 'Orden y constancia, la fórmula clásica. Simple y cierta.',
          mysterious: '¿El día 30 se ve de una? Bueno, ahora el asado tiene doble estreno, ¿eh? 👀'
        }
      },
      {
        incoming: '¿Y para el día 30 querés que estemos con todos o preferís que en algún momento tomemos un momento vos y yo para hablar en serio?',
        options: {
          sincere: 'Mejor un momento aparte, sí. Después del asado, con calma. Tengo algo que quiero decirles a pocos.',
          humor: 'En el asado está bien, no hace falta drama: hablamos entre chorizo y chorizo 😂',
          curt: 'Con todos. No hace falta aparte.',
          mysterious: 'Después del asado tengo algo para contarte a vos primero... y es de peso 👀'
        },
        reaction: {
          sincere: 'Momento aparte después del asado, entonces. Yo te reservo el rincón de siempre, hermano 💛',
          humor: 'Entre chorizo y chorizo JAJAJA. Acta del asado: momento serio, banda sonora: fuego 😂',
          curt: 'Con todos y listo, respetado. Eso también es estar bien, ¿eh?',
          mysterious: '¿A mí primero y de peso? Bueno, hermano, ya quiero que llegue el 30 de verdad 👀'
        }
      }
    ]
  },
  {
    id: 'lucas-laburo', npcId: 'lucas', family: 'work',
    subject: 'el trabajo y la energía para entrenar',
    opener: 'Buenas, Fede. Pregunta práctica de la semana: ¿el laburo te está dejando energía para lo tuyo o te lo está comiendo?',
    details: ['la semana que se come la energía', 'el horario que se acomoda de a poco'],
    beats: [
      {
        incoming: '¿Cómo venís de energía esta semana: el trabajo te deja algo o te funde de día?',
        options: {
          sincere: 'La semana estuvo pesada, pero llegué a entrenar casi todos los días igual.',
          humor: 'Me funde de día, pero de noche revivo como vampiro del gimnasio 😂',
          curt: 'Fundido. Pero entrené igual.',
          mysterious: 'El trabajo menos de lo que creés... lo que me come el tiempo es otra cosa 👀'
        },
        reaction: {
          sincere: 'Llegar igual en la semana pesada es exactamente el hábito que vale, Fede. Bien ahí.',
          humor: 'Vampiro del gimnasio JAJAJA. Igual cuidá el sueño, que los vampiros también se cansan 😂',
          curt: 'Fundido y entrenando igual: eso es constancia con carga, se respeta.',
          mysterious: '¿Lo que te come el tiempo NO es el trabajo? Ahora me quedó la mosca con eso 👀'
        }
      },
      {
        incoming: '¿Cómo hacés para no llegar fundido al gimnasio en los días pesados?',
        options: {
          sincere: 'Entreno más temprano. Si lo dejo para la noche, el cansancio me convence de no ir.',
          humor: 'Me pongo la ropa ANTES de pensarlo. Si pienso, pierdo, es ciencia aplicada 😂',
          curt: 'Horario temprano y listo.',
          mysterious: 'Tengo un truco que estoy probando... si me funciona la semana completa, te lo paso 👀'
        },
        reaction: {
          sincere: 'Entrenar temprano es la jugada correcta: el cansancio de la noche convence a cualquiera. Buena decisión.',
          humor: '"Si pienso, pierdo" JAJAJA. Es literal: el cerebro es el mejor abogado del sofá 😂',
          curt: 'Temprano y listo, simple y efectivo. Así se hace.',
          mysterious: '¿Un truco en prueba de una semana? Sos de los que prueban antes de recomendar, me gusta 😊'
        }
      },
      {
        incoming: '¿Y el finde te despeja de verdad o lo llenás de cosas y llegás al lunes peor?',
        options: {
          sincere: 'Antes lo llenaba de todo. Ahora dejo por lo menos una tarde en blanco y se nota.',
          humor: 'El finde me despeja hasta el domingo a las 8, después me ataca el lunes por sorpresa 😂',
          curt: 'Lo lleno. Siempre. Pero me gusta así.',
          mysterious: 'Lo lleno menos ahora... porque hay un proyecto en marcha que ocupa ese espacio 👀'
        },
        reaction: {
          sincere: 'Una tarde en blanco es un regalo para la cabeza, aunque parezca tiempo perdido. No lo es, ¿eh?',
          humor: 'El lunes atacando por sorpresa es el género más repetido del año, todos lo vivimos 😂',
          curt: 'Si te gusta llenarlo y te sale bien, es válido. Cada uno conoce su motor.',
          mysterious: '¿Un proyecto que ocupa tus fines de semana? Interesante cómo lo contás. Cuando puedas, me interesa.'
        }
      }
    ]
  },
  {
    id: 'marcos-familia', npcId: 'marcos', family: 'deep',
    subject: 'lo que la familia ve desde afuera',
    opener: 'Pregunta de las que hago poco: ¿a tu familia le contás lo que estás haciendo con esta transformación?',
    details: ['la mamá que pregunta por la maña', 'el hermano que mira de reojo'],
    beats: [
      {
        incoming: '¿Se enteraron en casa de lo que venís haciendo o lo llevás bajo perfil?',
        options: {
          sincere: 'Le conté a mi mamá de a poco. Al principio no entendía, ahora me pregunta cómo sigo.',
          humor: 'Mi mamá preguntó si me estoy "dando maña". Le dije que sí, que maña nueva y cara de pocos amigos 😂',
          curt: 'Lo llevan bajo perfil. No lo hablo mucho.',
          mysterious: 'Lo saben menos de lo que van a saber... porque el día 30 hay algo que les cuenta todo 👀'
        },
        reaction: {
          sincere: 'Que tu mamá pase de no entender a preguntar cómo seguís es un avance real, Fede. Eso vale.',
          humor: '"Maña nueva y cara de pocos amigos" JAJAJA. Presentación oficial digna de archivo familiar 😂',
          curt: 'Bajo perfil también es válido. No todo tiene que ser anuncio público.',
          mysterious: '¿Algo que les cuenta todo el día 30? Bueno, ahora tu casa también tiene estreno, ¿eh? 👀'
        }
      },
      {
        incoming: '¿Quién es el que más te banca en casa cuando estás cansado o con dudas?',
        options: {
          sincere: 'Mi mamá. No entiende de rutinas, pero me hace la comida buena igual y eso me sostiene.',
          humor: 'El perro. Me mira entrenar como si fuera el mejor atleta del mundo, es mi público fiel 😂',
          curt: 'Nadie en especial. Me banco yo.',
          mysterious: 'Alguien me banca más de lo que se ve... pero prefiero que se entere del todo el día 30 👀'
        },
        reaction: {
          sincere: 'La comida buena y sin preguntas es una forma de banca muy seria, Fede. Hay que reconocerla.',
          humor: 'El público fiel de cuatro patas JAJAJA. Los mejores entrenadores no hablan, miran 😂',
          curt: 'Bancarse uno mismo también es una respuesta honesta. Se respeta.',
          mysterious: '¿Alguien que se entera el día 30? Bueno, vos cada vez tenés más capítulos pendientes, ¿eh?'
        }
      },
      {
        incoming: '¿Y a la Promo le vas a contar algo de tu vida que no sabe, o nos dejás seguir especulando? 😂',
        options: {
          sincere: 'Hay cosas que no saben y van a saberlas. Con tiempo, contadas bien. Me cuesta pero quiero.',
          humor: 'Les voy a dejar especular hasta el 30, es más divertido para mí, la verdad 😂',
          curt: 'Nada nuevo. Lo mío es lo mío.',
          mysterious: 'Voy a contar una cosa sola, elegida... y está conectada con la sorpresa 👀'
        },
        reaction: {
          sincere: 'Contadas bien y con tiempo es la mejor forma de hacerlo, Fede. Cuesta, pero se agradece siempre.',
          humor: 'Dejarlos especulando hasta el 30 es nivel profesional de show. Respeto total, ¿eh? 😂',
          curt: 'Lo mío es lo mío, dicho y claro. Así se hace.',
          mysterious: '¿Una cosa conectada con la sorpresa? Marcos, tu día 30 tiene más guion que una serie 😅'
        }
      }
    ]
  },
  {
    id: 'barbero-orgullo', npcId: 'barbero', family: 'advice',
    subject: 'cómo mira el barrio el cambio de Fede',
    opener: "Fede, m'hijo, pregunta de la silla: ¿notás que la gente del barrio te mira distinto? Porque yo lo noto desde acá 👀",
    details: ['la mirada nueva de la cuadra', 'el orgullo que no se dice de boca llena'],
    beats: [
      {
        incoming: '¿Lo notás o te lo digo yo porque estoy atento a todo lo que pasa por esta cuadra?',
        options: {
          sincere: 'Lo noto, y me da un poco de vergüenza la verdad. Pero también me da ánimo para seguir.',
          humor: 'Lo noto en el perro del vecino: ahora me saluda más fuerte, ese es mi termómetro 😂',
          curt: 'Sí. No le doy mucha vuelta.',
          mysterious: 'Se nota poco todavía... pero el día 30 esta cuadra se va a enterar de una 👀'
        },
        reaction: {
          sincere: "La vergüenza y el ánimo van juntos, m'hijo. Que te miren bien se disfruta cuando se le agarra la mano, no antes.",
          humor: 'El perro como termómetro oficial del barrio JAJAJA. Es el método más confiable que existe, ¿eh? 😂',
          curt: "Sin darle vuelta, así se hace. El resto es ruido de cuadra, m'hijo.",
          mysterious: "¿Que la cuadra se entera el día 30? Bueno, yo me preparo para escuchar esa historia desde acá 👀"
        }
      },
      {
        incoming: '¿Y eso te ayuda a seguir o te pone presión? Las dos cosas pasan, y conviene saber cuál pesa más.',
        options: {
          sincere: 'Me ayuda más que me pesa. Los días malos lo recuerdo y empuja igual.',
          humor: 'Presión cero: si la gente mira, que mire, yo entreno igual con o sin público 😂',
          curt: 'Me da igual. Sigo igual.',
          mysterious: 'Hay una persona cuya mirada sí me pesa... pero de la buena, y eso se explica después 👀'
        },
        reaction: {
          sincere: "\"Empuja igual en los días malos\": esa es la señal de que va bien encaminado, m'hijo. Sigue así.",
          humor: '"Con o sin público" JAJAJA. Tenés más aplomo que algunos profesionales, te lo digo con experiencia 😂',
          curt: 'Indiferente y constante: combinación rara y valiosa. Bien ahí, campeón.',
          mysterious: "¿Una mirada que pesa de la buena? Eso, m'hijo, es de las cosas que no se cuentan dos veces. Cuando quieras, te escucho."
        }
      },
      {
        incoming: "Última de la silla: ¿qué le dirías a un pibe del barrio que empieza desde cero como empezaste vos?",
        options: {
          sincere: 'Que empiece chiquito y no se compare con nadie. Eso me habría salvado dos años.',
          humor: 'Que compre una conservadora grande ya, porque si entra al grupo le van a asignar el hielo 😂',
          curt: 'Que empiece. Nada más.',
          mysterious: 'Le diría lo mismo que alguien me dijo a mí... y esa frase sale en el asado 👀'
        },
        reaction: {
          sincere: "\"Chiquito y sin compararse\": dos años de experiencia resumidos en dos líneas, m'hijo. Eso vale oro.",
          humor: 'La conservadora como consejo vital JAJAJA. Es el consejo más práctico que di en cuarenta años, ¿eh? 😂',
          curt: '"Que empiece", el mejor consejo en dos palabras. Así se habla, campeón.',
          mysterious: "¿Una frase que sale en el asado? Bueno, ahora tengo dos historias nuevas que esperar ese día, ¿eh? 👀"
        }
      }
    ]
  },
  {
    id: 'coach-horario', npcId: 'coach', family: 'fitness',
    subject: 'los horarios: el trabajo, el gimnasio y el sueño',
    opener: 'Fede, consulta técnica: ¿cómo estás organizando los horarios con el trabajo y el gimnasio? Porque esa es la parte que casi nadie planifica.',
    details: ['el horario que se arma solo', 'la noche que termina tarde'],
    beats: [
      {
        incoming: '¿Tenés los horarios escritos o los armás a ojo cada día?',
        options: {
          sincere: 'A ojo, y ahí pierdo. Esta semana lo voy a escribir en el celular y lo sigo.',
          humor: 'Los armo a ojo, pero mi ojo es re estructurado, decime que cuenta como plan 😂',
          curt: 'A ojo. Funciona.',
          mysterious: 'Los tengo armados de una forma que todavía no cuento... porque forma parte del plan 👀'
        },
        reaction: {
          sincere: 'Escribirlos es el paso que cambia todo: lo que está en la cabeza se negocia, lo que está escrito se cumple. Hacelo y contame.',
          humor: '"Mi ojo es re estructurado" JAJAJA. Presentá el documento y lo auditamos, campeón 😂',
          curt: 'A ojo y funciona: respetado, pero si falla dos veces, lo escribís, ¿eh?',
          mysterious: '¿Horarios que son parte del plan? Bueno, hasta tu agenda tiene trama, Fede. Interesante.'
        }
      },
      {
        incoming: '¿Qué hacés cuando el día se te arma solo y el horario se cae a pedazos?',
        options: {
          sincere: 'Hago la versión corta de la rutina. Veinte minutos, pero hago. Es lo que me salva.',
          humor: 'Acepto la derrota del día y le grito a mi alarma del otro día: "venganza será tuya" 😂',
          curt: 'Versión corta. O nada, según el día.',
          mysterious: 'Tengo un plan B que activo esos días... si funciona bien esta semana, te lo cuento 👀'
        },
        reaction: {
          sincere: 'La versión corta es la decisión correcta: veinte minutos salvan el hábito. Ese criterio ya es nivel avanzado.',
          humor: '"Venganza será tuya" a la alarma JAJAJA. La guerra del despertador, el género más antiguo 😂',
          curt: 'Versión corta o nada según el día: criterio honesto. Se respeta.',
          mysterious: '¿Un plan B en prueba de semana? Sos de los que prueban antes de contar. Bien, así se hace.'
        }
      },
      {
        incoming: 'Última: ¿tenés horario fijo para dormir o va el caos? Eso define la mitad de tus entrenamientos, te lo digo por experiencia.',
        options: {
          sincere: 'Va el caos, y lo sé. Esta semana pongo alarma de dormir, aunque suene a gusto de niño 😅',
          humor: 'Caos total. Pero es un caos CREATIVO, tiene hasta branding 😂',
          curt: 'Caos. Lo sé.',
          mysterious: 'El caos está ordenado de una forma especial esta semana... por algo que estoy terminando 👀'
        },
        reaction: {
          sincere: 'Poner alarma de dormir es de adultos organizados, no de niños. Hacelo y me contás en una semana.',
          humor: '"Caos creativo con branding" JAJAJA. Mejor eslogan que varios del gimnasio, ¿eh? 😂',
          curt: 'Caos reconocido: mitad del camino. La alarma lo arregla, ya lo sabés.',
          mysterious: '¿Caos ordenado por algo que estás terminando? Fede, cada semana tenés una serie nueva. Interesante.'
        }
      }
    ]
  }
);
