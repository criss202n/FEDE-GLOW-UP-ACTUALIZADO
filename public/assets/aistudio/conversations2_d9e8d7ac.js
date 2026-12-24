/* ============================================================================
   MOTOR SOCIAL v3 — Parte 2: ARCOS DE LUCAS Y MARCOS
   Misma estructura de nodos: incoming + options (4 literales) + reaction (4).
   ============================================================================ */

WHATSAPP_CONVERSATION_ARCS.push(
  /* ------------------------------- LUCAS ------------------------------ */
  {
    id: 'lucas-entreno', npcId: 'lucas', family: 'fitness',
    subject: 'mantener el ritmo de entrenamiento',
    opener: 'Buenas, Fede. ¿Cómo te estás sintiendo con la rutina esta semana?',
    details: ['la técnica que empezó a salir más limpia', 'la sesión corta que igual cuenta'],
    beats: [
      {
        incoming: '¿Qué parte te está saliendo más natural de lo que esperabas?',
        options: {
          sincere: 'La constancia. Antes abandonaba en la semana dos; ahora llego aunque sea cansado.',
          humor: 'Ninguna, pero aprendí a disimular: cara seria y mucha hidratación 😂',
          curt: 'Nada todavía. Voy con esfuerzo.',
          mysterious: 'Hay un ejercicio que me está saliendo raro de bien; cuando lo confirme te cuento 👀'
        },
        reaction: {
          sincere: 'Eso de llegar aunque sea cansado es exactamente el punto. Lo demás se acomoda después.',
          humor: 'JAJAJA cara seria e hidratación: el 80% del gimnasio es teatro y todos lo sabemos 😂',
          curt: 'Con esfuerzo también vale, Fede. Nadie arranca con todo fácil.',
          mysterious: '¿Un ejercicio "raro de bien"? Eso me interesa. Avisame cuando lo confirmes.'
        }
      },
      {
        incoming: '¿Los días con poca energía los manejás igual o cambiás el plan?',
        options: {
          sincere: 'Los cambio. Prefiero una sesión corta a abandonar por forzar una larga.',
          humor: 'Los días de poca energía mi plan es mirar el banco y decirle "mañana nos vemos" 😂',
          curt: 'Cambio el plan. Corto y listo.',
          mysterious: 'Tengo un método para esos días, pero lo pruebo dos semanas antes de compartirlo 👀'
        },
        reaction: {
          sincere: 'Cortar en vez de abandonar es la decisión correcta. La rutina se sostiene con esas decisiones, no con heroísmo.',
          humor: '"Mañana nos vemos, banco" JAJAJA. Es una relación con plazo de gracia, se respeta 😂',
          curt: 'Cortar es válido. Mejor corto que nada.',
          mysterious: '¿Dos semanas de prueba? Sos más riguroso con tus cosas que yo con las mías, jaja. Me interesa el resultado.'
        }
      },
      {
        incoming: '¿Qué objetivo chico te gustaría sostener la semana que viene?',
        options: {
          sincere: 'No saltearme ni un día. Aunque sea una sesión de veinte minutos.',
          humor: 'Que mi pierna no me escriba otra carta de reclamo formal el miércoles 😂',
          curt: 'Ir todos los días. Nada más.',
          mysterious: 'Tengo una meta, pero se la voy a contar a Coach primero, por si me tira la data 👀'
        },
        reaction: {
          sincere: 'Veinte minutos cuentan igual que una hora. Con eso llegás, te lo digo por experiencia.',
          humor: 'La carta de reclamo formal de la pierna, con membreté y todo JAJAJA. Espero que no pida menos escaleras 😂',
          curt: 'Todos los días es una meta clara. Me gusta, es medible.',
          mysterious: '¿Coach primero? Respetado, ese tipo sabe. Después contame qué te dijo.'
        }
      }
    ]
  },
  {
    id: 'lucas-autoestima', npcId: 'lucas', family: 'deep',
    subject: 'medir el progreso sin compararse',
    opener: '¿Te pasa que a veces mirás el resultado de otros y sentís que vas lento?',
    details: ['la comparación que aparece sin permiso', 'el avance que no salió en la foto'],
    beats: [
      {
        incoming: '¿Con quién te comparás cuando te agarra esa sensación?',
        options: {
          sincere: 'Con vos y con Marcos. Ustedes siempre parecen tenerlo todo ordenado.',
          humor: 'Con los chicos del gimnasio que entrenan desde antes de que yo exista 😂',
          curt: 'Con vos. Nada más.',
          mysterious: 'Con alguien que ni se imagina que lo uso de medida... y es alguien conocido 👀'
        },
        reaction: {
          sincere: 'A mí me pasa igual, Fede, aunque no parezca. Yo me comparo con vos y salgo perdiendo en constancia. Somos dos.',
          humor: 'JAJAJA "entrenan desde antes de que yo exista". Yo a esos los miro como piezas de museo: respeto y distancia 😂',
          curt: 'Yo tampoco estoy tan ordenado como creés, te lo digo honesto.',
          mysterious: '¿Alguien conocido como medida? Eso ya es muy específico. ¿Ellos se enteran?'
        }
      },
      {
        incoming: '¿Qué cosa tuya mejoró aunque sea un poco?',
        options: {
          sincere: 'Que ya no le doy vueltas a ir o no ir. Voy, simplemente.',
          humor: 'Que ahora la alarma me despierta a mí y no al fantasma del Fede que apagaba todo 😂',
          curt: 'Que voy seguido. Eso.',
          mysterious: 'Mejoró algo que no se ve en el espejo, pero prefiero confirmarlo yo primero 👀'
        },
        reaction: {
          sincere: 'Eso de "voy, simplemente" es el cambio grande, aunque no se vea en foto. Ese es el que pesa.',
          humor: 'El fantasma del Fede apagador de alarmas, descansa en paz JAJAJA. Ya está en el pasado 😂',
          curt: 'Ir seguido ES el progreso. Lo demás es publicidad.',
          mysterious: '¿Algo que no se ve en el espejo? Eso suele ser lo más importante, igual.'
        }
      },
      {
        incoming: '¿Qué te ayudaría a compararte menos esta semana?',
        options: {
          sincere: 'Anotar lo mío. Si veo mi propio progreso escrito, dejo de mirar el de otros.',
          humor: 'Dejar de seguir a tres influencers de fitness que viven de eso. Es mi mejor opción 😂',
          curt: 'Nada en particular. Me da igual, sigo igual.',
          mysterious: 'Tengo una idea, pero la pruebo yo primero y después te la paso 👀'
        },
        reaction: {
          sincere: 'Anotar lo mío es muy buena idea. Si querés lo hacemos juntos y nos mandamos el registro cada semana.',
          humor: 'Dejar de seguir a los influencers es el mejor entrenamiento mental que existe. Va con mi apoyo total 😂',
          curt: 'Seguir igual es válido también. No todo necesita análisis.',
          mysterious: '¿Probarla primero vos? Me gusta: sos de los que prueban antes de recomendar.'
        }
      }
    ]
  },
  {
    id: 'lucas-musica', npcId: 'lucas', family: 'hobby',
    subject: 'la música que acompaña el entrenamiento',
    opener: 'Estoy buscando algo nuevo para escuchar mientras entreno. ¿Tenés alguna recomendación?',
    details: ['el tema que entra justo en la última serie', 'la canción de la Promo que vuelve sola'],
    beats: [
      {
        incoming: '¿Elegís música por el ritmo o por la letra?',
        options: {
          sincere: 'Por el ritmo. La letra me distrae si me pongo a cantar en medio de la serie.',
          humor: 'Por el ritmo, porque si la letra me emociona termino llorando en el banco de pressing 😂',
          curt: 'Ritmo. La letra no me importa.',
          mysterious: 'Por la letra, en realidad... hay una canción que va directo con algo que estoy viviendo 👀'
        },
        reaction: {
          sincere: 'Ritmo entonces, te voy a armar algo sin letra pegadiza. Cantar en la serie rompe la concentración, es ciencia.',
          humor: 'Llorar en el banco de pressing es un género, no lo niegues. Se llama "hacé de cuenta que nadie te ve" 😂',
          curt: 'Ritmo y listo, fácil de complacer. Me sirve.',
          mysterious: '¿Una canción que va con algo que estás viviendo? Eso cambia la playlist por completo, ¿eh?'
        }
      },
      {
        incoming: '¿Te acordás de alguna canción que escuchábamos en la Promo?',
        options: {
          sincere: 'La del último viaje. Cada vez que la escucho, vuelvo a ese día.',
          humor: 'Todas, pero en especial la que Gonza pedía tres veces y cantábamos por obediencia 😂',
          curt: 'La de la Promo. Sí.',
          mysterious: 'Una sí... y hubo una noche en particular que no está en ninguna playlist 👀'
        },
        reaction: {
          sincere: 'La del último viaje... buena. A mí también me vuelve ahí. Las canciones tienen memoria, es raro.',
          humor: 'Por OBEDIENCIA JAJAJA. Gonza tenía un sistema de votación con un solo voto: el suyo 😂',
          curt: 'La de la Promo, dale. Está anotada.',
          mysterious: '¿Una noche que no está en ninguna playlist? Bueno, ahora el tema me interesa como investigador.'
        }
      },
      {
        incoming: 'Pasame un tema y te digo qué me pareció. ¿Cuál va?',
        options: {
          sincere: 'Te paso la que uso para arrancar. Es simple, pero me acomoda la cabeza.',
          humor: 'Te paso la mía, pero aviso: si te gusta no me lo digas en el gym, que me cresco 😂',
          curt: 'Te paso una. Ya está, es la que va.',
          mysterious: 'Te paso una... pero la escuchás con auriculares y sin interrupciones. Se lo merece 👀'
        },
        reaction: {
          sincere: 'Dale, mandame la de arrancar. Si me acomoda la cabeza, ya cumplió su misión.',
          humor: '"No me lo digas en el gym que me cresco" JAJAJA. Prometido: la escucha va a ser confidencial 😂',
          curt: 'Mandala, la escucho y listo.',
          mysterious: 'Con auriculares y sin interrupciones, orden del dueño de la playlist. Va a ser respetado.'
        }
      }
    ]
  },
  {
    id: 'lucas-sueno', npcId: 'lucas', family: 'rest',
    subject: 'descansar mejor para recuperar',
    opener: 'Che, pregunta de alguien que también subestima el sueño: ¿estás descansando bien?',
    details: ['la hora que se fue mirando el techo', 'la alarma puesta demasiado temprano'],
    beats: [
      {
        incoming: '¿Te cuesta dormir o te despertás cansado?',
        options: {
          sincere: 'Me cuesta dormir. La cabeza sigue funcionando aunque el cuerpo ya se rindió.',
          humor: 'Dormir me cuesta, pero despertarme me sale de primera. Es mi talento oculto 😂',
          curt: 'Me desperto cansado. Suficiente con eso.',
          mysterious: 'Duermo... pero tengo razones para estar despierto de más esta semana 👀'
        },
        reaction: {
          sincere: 'La cabeza que sigue encendida es lo peor. A mí me ayuda dejar el celular lejos de la cama, aunque cueste.',
          humor: '"Despertarme me sale de primera, es mi talento oculto" JAJAJA. Hay que festejar los talentos que uno tiene 😂',
          curt: 'Despertarse cansado siempre es un desgaste. Probá cambiar algo esta semana.',
          mysterious: '¿Razones para estar despierto de más? Si pesa, no lo guardes solo, Fede.'
        }
      },
      {
        incoming: '¿El teléfono te roba más tiempo del que pensás?',
        options: {
          sincere: 'Sí, muchísimo. Digo "cinco minutos" y son cuarenta.',
          humor: 'El teléfono es un secuestrador profesional y yo pago rescate todos los días 😂',
          curt: 'Sí. Lo uso más de lo que debería.',
          mysterious: 'El teléfono menos de lo que creés... lo que me roba tiempo es otra cosa 👀'
        },
        reaction: {
          sincere: '"Cinco minutos" que son cuarenta: el clásico. Yo puse una alarma para apagar todo, es fea pero funciona.',
          humor: 'Secuestrador profesional con rescate diario JAJAJA. El peor trato de la historia y lo firmamos igual 😂',
          curt: 'Usarlo más de la cuenta lo hacen todos. Igual bajale un poco, te lo digo de onda.',
          mysterious: '¿Lo que te roba tiempo NO es el teléfono? Ahora me quedé pensando en qué será.'
        }
      },
      {
        incoming: '¿Qué cambio pequeño podrías probar esta noche?',
        options: {
          sincere: 'Dejar el teléfono a cargar lejos de la cama. Es simple y lo vengo postergando.',
          humor: 'Cerrar la serie a mitad de capítulo y resistirme. Es una prueba de carácter, no de sueño 😂',
          curt: 'Irme a dormir temprano. Ya está.',
          mysterious: 'Esta noche no... hay algo que tengo que terminar primero, pero en dos días me pongo con eso 👀'
        },
        reaction: {
          sincere: 'Lejos de la cama es el cambio número uno, el que más sirve. Hacelo y mañana me contás.',
          humor: 'Cortar la serie a mitad de capítulo es ENTRENAMIENTO de élite. Más duro que el gym, te lo juro 😂',
          curt: 'Temprano y listo, a veces es la única solución. Dale, probalo.',
          mysterious: '¿Algo que hay que terminar primero? No investigo, pero si necesitás un respaldo, avisá.'
        }
      }
    ]
  },

  /* ------------------------------ MARCOS ------------------------------ */
  {
    id: 'marcos-playlist', npcId: 'marcos', family: 'hobby',
    subject: 'la playlist para el reencuentro',
    opener: 'Estoy armando la música para el asado. Si me dejan solo, pongo una hora de temas viejos.',
    details: ['la canción que todos gritaban desafinados', 'el primer tema cuando llegue la gente'],
    beats: [
      {
        incoming: '¿Qué canción de la Promo te sigue gustando de verdad?',
        options: {
          sincere: 'La que sonaba en cada salida. Me trae esos días sin haberlos idealizado.',
          humor: 'La que todos cantábamos mal. Si suena en el asado, la grito igual y sin arrepentirme 😂',
          curt: 'La clásica de la Promo. Anda bien.',
          mysterious: 'Hay una que me gusta por una razón que no tiene nada que ver con la canción... 👀'
        },
        reaction: {
          sincere: 'Eso está bueno: canciones que te llevan a un lugar sin hacerlo más grande de lo que fue. Va a la lista.',
          humor: 'Cantarla mal y sin arrepentimiento es el requisito oficial de toda playlist de asado. Anotado 😂',
          curt: 'La clásica, dale. No falla nunca.',
          mysterious: '¿Una razón que no tiene que ver con la canción? Ahora esa entra obligatoria a la lista.'
        }
      },
      {
        incoming: '¿Ponemos algo nuevo o dejamos que Gonza discuta los clásicos?',
        options: {
          sincere: 'Mezcla. Algo nuevo al principio y clásicos cuando esté todo el mundo.',
          humor: 'Ponemos los clásicos y le avisamos a Gonza DESPUÉS, así el debate ya está resuelto 😂',
          curt: 'Clásicos. Con eso alcanza.',
          mysterious: 'Voy a poner un tema nuevo justo a mitad de asado y me interesa ver quién pregunta 👀'
        },
        reaction: {
          sincere: 'Mezcla está bien pensado: se entra con lo nuevo y se queda con los clásicos. Armá así, dale.',
          humor: 'Avisarle a Gonza DESPUÉS es estrategia de nivel profesional. La política de hechos consumados 😂',
          curt: 'Clásicos y listo. La gente viene por eso, aunque no lo admita.',
          mysterious: '¿El tema nuevo a mitad de asado para ver quién pregunta? Sos un científico social, Marcos.'
        }
      },
      {
        incoming: '¿Qué tema te gustaría escuchar cuando llegues vos?',
        options: {
          sincere: 'Algo tranquilo de entrada. Después, cuando esté el grupo, lo que sea.',
          humor: 'Algo que suene a "llegó el dueño de la música", aunque sea mentira 😂',
          curt: 'Lo que esté sonando está bien.',
          mysterious: 'Tengo uno elegido, pero se lo dedico a alguien y prefiero que sea sorpresa 👀'
        },
        reaction: {
          sincere: 'Algo tranquilo al llegar y después el caos coordinado. Plan perfecto, se respeta.',
          humor: '"Llegó el dueño de la música" JAJAJA, con entrada épica y todo. Igual vas a llegar sin que nadie se dé cuenta.',
          curt: 'Como llegues y suene algo, ya está. Fácil.',
          mysterious: '¿Una dedicatoria en secreto? Ahora la playlist tiene versión oficial y no oficial.'
        }
      }
    ]
  },
  {
    id: 'marcos-ironia', npcId: 'marcos', family: 'humor',
    subject: 'el plan que se organizó en cuarenta mensajes',
    opener: 'Logramos mandar cuarenta mensajes para decidir una hora. La eficiencia del grupo sigue intacta.',
    details: ['la encuesta que nadie contestó', 'la hora elegida por agotamiento'],
    beats: [
      {
        incoming: '¿En qué mensaje creés que empezó a desviarse todo?',
        options: {
          sincere: 'Cuando alguien preguntó si estaba bien para todos y todos dijeron que sí sin leer.',
          humor: 'En el 7, exacto. Ahí alguien propuso una encuesta y nació el desastre 😂',
          curt: 'Desde el primero. Era obvio que iba a salir mal.',
          mysterious: 'En el 31 hay un mensaje que explica todo lo que vino después... pero su autor lo guarda 👀'
        },
        reaction: {
          sincere: 'Que todos digan "sí, para mí bien" sin leer es el motor de todo desastre de grupo. Es ley.',
          humor: 'El mensaje 7 como origen del caos, con precisión de historiador. Vas a necesitar cronología con imágenes 😂',
          curt: 'Lo sabías desde el primero y igual leíste los cuarenta. Eso es dedicación.',
          mysterious: '¿El mensaje 31 y su autor misterioso? Yo sé quién fue, obviamente. Se nota en la redacción.'
        }
      },
      {
        incoming: '¿Cómo lo resumirías en un título de película?',
        options: {
          sincere: '"Una hora imposible". Es lento, pero tiene final feliz: alguien eligió por todos.',
          humor: '"Cuarenta mensajes y un pizarrón". Estreno directo en el grupo, con secuela garantizada 😂',
          curt: '"Desastre grupal". Listo.',
          mysterious: 'El título exacto lo mandó alguien en ese chat y revelarlo sería traición 👀'
        },
        reaction: {
          sincere: '"Una hora imposible" con final feliz es EXACTAMENTE lo que pasó. Alguien eligió y el grupo respiró.',
          humor: '"Cuarenta mensajes y un pizarrón" con secuela garantizada... la secuela es el asado, ya está en rodaje 😂',
          curt: '"Desastre grupal" es directo y honesto. Cine independiente.',
          mysterious: '¿Traición revelar al autor del título? Vos y tu código de honor de chat viejo, Marcos.'
        }
      },
      {
        incoming: '¿Te sumás al plan aunque no sepamos dónde?',
        options: {
          sincere: 'Sí. El lugar es lo de menos, la gente es lo que cuenta.',
          humor: 'Me sumo, pero llevo mi propio mapa por si el grupo decide otra hora en cuarenta mensajes 😂',
          curt: 'Sí, me sumo. Avisá dónde.',
          mysterious: 'Me sumo... y llevo algo que resuelve el problema del lugar, pero es sorpresa 👀'
        },
        reaction: {
          sincere: 'Bien dicho: la gente es lo que cuenta. Igual te aviso el lugar con tiempo, que no querés viajar de más.',
          humor: 'Mapa propio por si hay segunda votación JAJAJA. Sos el sobreviviente oficial del grupo 😂',
          curt: 'Dale, te aviso apenas se decida. O lo decido yo, que ya va a ser más rápido.',
          mysterious: '¿Algo que resuelve el problema del lugar? Cada vez que decís "sorpresa" me da curiosidad y miedo a la vez.'
        }
      }
    ]
  },
  {
    id: 'marcos-futuro', npcId: 'marcos', family: 'deep',
    subject: 'lo que cada uno pensaba que sería a esta altura',
    opener: '¿Vos imaginabas que tu vida iba a verse así cuando estábamos en quinto?',
    details: ['la idea que teníamos a los diecisiete', 'el camino que tomó un desvío'],
    beats: [
      {
        incoming: '¿Qué cosa salió más distinta de lo que esperabas?',
        options: {
          sincere: 'Todo, más o menos. Pero lo raro es que no me quejo de cómo salió.',
          humor: 'Yo pensaba que iba a ser rockero y acá estoy, discutiendo playlist de asado 😂',
          curt: 'Casi todo. Estoy bien igual.',
          mysterious: 'Hay una cosa que salió MUY distinta... y prefiero contarlo cuando se confirme 👀'
        },
        reaction: {
          sincere: 'Que no te quejes de cómo salió es más raro de lo que pensás. La mayoría vive en modo reclamo permanente.',
          humor: 'De rockero a coordinador de playlist de asado: es una carrera natural, todos pasamos por esa evolución 😂',
          curt: 'Casi todo distinto y bien igual: eso es madurez o resignación, depende del día 😂',
          mysterious: '¿Algo MUY distinto que se va a confirmar? Ahora sí que me quedé esperando ese capítulo.'
        }
      },
      {
        incoming: '¿Qué consejo le darías al Fede de hace unos años?',
        options: {
          sincere: 'Que deje de esperar el momento perfecto para empezar. Ese momento no llega.',
          humor: 'Que compre acciones del grupo de WhatsApp, que esa empresa no falla 😂',
          curt: 'Que empiece antes. Nada más.',
          mysterious: 'Le diría una cosa sobre alguien que todavía no sabe que va a ser importante... 👀'
        },
        reaction: {
          sincere: '"El momento perfecto no llega" es el consejo más honesto que existe. Le habría servido a los dos.',
          humor: 'Acciones del grupo de WhatsApp JAJAJA. Empresa valuada en audios de tres minutos: invertí fuerte, hermano 😂',
          curt: 'Que empiece antes, en dos palabras. El mejor consejo siempre es el corto.',
          mysterious: '¿Alguien que todavía no sabe que va a ser importante? ¿Eso va con nombre o con inicial?'
        }
      },
      {
        incoming: '¿Hay algo que todavía quieras intentar?',
        options: {
          sincere: 'Terminar esta transformación y ver qué queda de mí. Eso es lo primero.',
          humor: 'Aprender a cocinar algo que no sea fideos. Es mi desafío del año 😂',
          curt: 'Sí, pero está en proceso. Después lo cuento.',
          mysterious: 'Sí... y es de las cosas que se cuentan cuando ya están hechas, no antes 👀'
        },
        reaction: {
          sincere: 'Eso de "ver qué queda de mí" está muy bien pensado. Es la primera vez que escucho a alguien decirlo así.',
          humor: '¿Algo que no sea fideos? Marcos, el listón está MUY bajo y aun así apuesto a que ganás 😂',
          curt: 'En proceso y después lo contás, dale. Voy a esperar ese informe.',
          mysterious: 'Se cuentan cuando ya están hechas... sos el único del grupo con protocolo oficial de anuncio.'
        }
      }
    ]
  },
  {
    id: 'marcos-laburo', npcId: 'marcos', family: 'work',
    subject: 'una semana cargada de trabajo',
    opener: 'Esta semana el trabajo decidió aparecer en todas las horas disponibles. ¿Vos cómo venís?',
    details: ['el correo que llegó a las seis y cinco', 'la pausa que se convirtió en otra reunión'],
    beats: [
      {
        incoming: '¿Tenés días más tranquilos o todo es parecido?',
        options: {
          sincere: 'Hay días tranquilos, pero esta semana no hubo ninguno. Estoy esperando el viernes.',
          humor: 'Todos parecidos, salvo el lunes que fue PEOR, lo cual técnicamente es una mejora estadística 😂',
          curt: 'Todo parecido. Ni un día tranquilo.',
          mysterious: 'Hay un día tranquilo que se acerca... y ese día va a pasar algo que ya tengo planeado 👀'
        },
        reaction: {
          sincere: 'La semana sin días tranquilos desgasta el doble. El viernes llega, aunque parezca mentira.',
          humor: 'Que el lunes sea PEOR y lo cuentes como mejora estadística es la salud mental del trabajador moderno 😂',
          curt: 'Sin un día tranquilo, la semana pesa el doble. Aguanta, falta poco.',
          mysterious: '¿El día tranquilo con plan secreto? Con vos nada es casual, ¿eh?'
        }
      },
      {
        incoming: '¿Podés desconectar cuando termina el horario o te sigue a casa?',
        options: {
          sincere: 'Me cuesta desconectar. Digo "último mail" y son tres mails más.',
          humor: 'Desconectar no existe en mi rubro, pero hago el cierre ceremonial de la compu con enojo 😂',
          curt: 'Desconecto. Cierro la compu y ya está.',
          mysterious: 'Desconecto... porque en casa me espera un proyecto propio que todavía no puedo contar 👀'
        },
        reaction: {
          sincere: '"Último mail" que son tres mails: la frase más universal del trabajo. Nadie la dice una sola vez.',
          humor: 'El cierre ceremonial de compu con enojo es un ritual ancestral, se respeta. Igual después la abrís de nuevo, ¿no? 😂',
          curt: 'Cerrar y ya está, así se hace. El trabajo no es la vida entera.',
          mysterious: '¿Un proyecto propio que no se puede contar? Ahora hasta el trabajo es lo menos interesante de tu día.'
        }
      },
      {
        incoming: '¿Qué plan te despeja cuando cerrás todo?',
        options: {
          sincere: 'Caminar una vuelta sin auriculares. Media hora y la cabeza vuelve al lugar.',
          humor: 'Mirar la pared y esperar que se apague sola. Es mi plan de lujo 😂',
          curt: 'Mirar una serie. Nada más.',
          mysterious: 'Caminar también... con destino a un lugar donde está pasando algo que voy a contar pronto 👀'
        },
        reaction: {
          sincere: 'Caminar sin auriculares es lo más sabio que existe. La cabeza necesita silencio de vez en cuando.',
          humor: 'Mirar la pared hasta que se apague sola: plan de lujo con presupuesto cero. Se respeta la técnica 😂',
          curt: 'Serie y listo, plan honesto. Sin drama.',
          mysterious: '¿Un lugar donde está pasando algo? Marcos, sos la persona con más pendientes no contados del grupo.'
        }
      }
    ]
  }
);
