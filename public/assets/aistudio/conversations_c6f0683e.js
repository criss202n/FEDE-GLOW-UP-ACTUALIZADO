/* ============================================================================
   MOTOR SOCIAL v3 — Parte 1: ARCOS DE CAMI Y GONZA
   Cada beat es un NODO conversacional: el mensaje entrante del NPC trae sus
   4 opciones literales de Fede (sincere / humor / curt / mysterious) y la
   reacción del NPC a CADA opción elegida. Nada de bancos genéricos.
   ============================================================================ */

const WHATSAPP_CONVERSATION_ARCS = [
  /* ------------------------------- CAMI ------------------------------- */
  {
    id: 'cami-desaparecido', npcId: 'cami', family: 'deep',
    subject: 'los días en que Fede se aisló',
    opener: 'Fede, te pregunto sin reproche: ¿por qué te alejaste tanto estos días?',
    details: ['el mensaje que quedó sin contestar', 'el silencio de esos días'],
    beats: [
      {
        incoming: '¿Fue algo puntual o venías necesitando bajar el ruido?',
        options: {
          sincere: 'Fue un poco las dos cosas. Andaba con la cabeza a mil y preferí no arrastrar a nadie.',
          humor: 'Estaba en una misión secreta. Nivel 1: no contestar a nadie 😂',
          curt: 'No fue nada malo. Necesitaba estar solo, nada más.',
          mysterious: 'Digamos que estaba procesando algo que todavía no sé contar...'
        },
        reaction: {
          sincere: 'Gracias por decírmelo así. No hace falta que lo tengas resuelto; yo solo quería saber si estabas bien.',
          humor: 'JAJAJA misión secreta nos quedó bárbaro. Igual tu espía me mandó un visto, así que falló un poco 😂',
          curt: 'Está bien, respetado. Igual si algún día querés contarlo, acá estoy.',
          mysterious: 'Uy, "procesando algo"... ahora sí me quedé picando. No voy a insistir, pero te guardo el lugar.'
        }
      },
      {
        incoming: '¿Te costaba contestar o directamente preferías que nadie preguntara?',
        options: {
          sincere: 'Me costaba un montón. Cuanto más pasaba, más vergüenza me daba escribir.',
          humor: 'Ambas, pero sobre todo me daba pereza redactar el mensaje más largo de mi vida 😅',
          curt: 'Prefería que no. Pero no es contra ustedes.',
          mysterious: 'Capaz cuando se resuelva lo que tenía adentro, contestar me salga solo.'
        },
        reaction: {
          sincere: 'Te entiendo, y por eso no te lo tomo a mal. La vergüenza engorda con los días; después se te hace bola y ya no sabés cómo empezar.',
          humor: 'JAJAJA "estimado grupo, les debo tres semanas de respuesta". Mandame el borrador, lo corregimos entre todos 😂',
          curt: 'Bueno, nadie se lo tomó así. Te lo confirmo yo misma.',
          mysterious: 'Esa frase tiene aroma a anuncio... Estoy atenta, pero sin apurarte, ¿eh?'
        }
      },
      {
        incoming: 'La verdad que me alegro de que estés de vuelta. ¿Qué te ayudaría a que esto no vuelva a pasar?',
        options: {
          sincere: 'Que me escriban aunque no conteste. Un mensaje tuyo aunque esté en la luna me ayuda.',
          humor: 'Que me pongas una alarma tipo "FEDE RESPONDE O GANA LA CUEVA" 😂',
          curt: 'Nada especial. Si me ven desaparecido, escriban igual.',
          mysterious: 'Si esto se repite, ya sé con quién tengo una charla pendiente...'
        },
        reaction: {
          sincere: 'Trato hecho: te voy a escribir igual aunque me dejes en visto. Eso no me hace bajar los brazos 💛',
          humor: 'JAJAJA aceptado, con recordatorio diario incluido. La cueva no tiene chance contra mi constancia 😂',
          curt: 'Dale, lo anoto y listo. Sin drama.',
          mysterious: 'Me gusta esa promesa con asterisco. Igual te la reclamo, ¿eh?'
        }
      }
    ]
  },
  {
    id: 'cami-cafe', npcId: 'cami', family: 'social',
    subject: 'el café que quedó pendiente',
    opener: 'Che, me acordé de que nos debemos un café de hace siglos. ¿Seguís con ganas de ponerle fecha?',
    details: ['esa cafetería chiquita de la esquina', 'la charla que quedó a mitad de camino'],
    beats: [
      {
        incoming: '¿Sos de pedir siempre lo mismo o de probarte algo distinto?',
        options: {
          sincere: 'Siempre pido lo mismo. Cortado, así no me equivoco ni un día.',
          humor: 'Depende de mi nivel de valentía: los lunes pido lo seguro, los viernes me atrevo hasta al submarino 😂',
          curt: 'Cortado. Lo mismo siempre.',
          mysterious: 'Tengo un pedido que ya es leyenda entre los mozos, pero eso es otro tema...'
        },
        reaction: {
          sincere: 'Cortado, el clásico infalible. Yo soy de la misma escuela, así que ese local ya lo tenemos resuelto.',
          humor: 'JAJAJA el submarino de los viernes es la estabilidad emocional que necesitamos los dos 😂',
          curt: 'Cortado y listo, me gusta la gente que sabe lo que quiere.',
          mysterious: '¿Leyenda entre los mozos? Ahora NECESITO esa historia en el café.'
        }
      },
      {
        incoming: '¿Preferís charlar sentados tranquilo o mejor caminando, con el tema de fondo?',
        options: {
          sincere: 'Sentados. Cuesta menos abrirme cuando no estoy pensando en cruzar la calle.',
          humor: 'Caminando, así si digo algo tonto lo vento un poco y nadie lo puede recontar 😂',
          curt: 'Sentados, sin vueltas.',
          mysterious: 'Digamos que el lugar depende de lo que traiga para contar...'
        },
        reaction: {
          sincere: 'Sentados entonces. Igual te voy a hacer caminar dos cuadras hasta la panadería, que es parte del ritual 💛',
          humor: 'JAJAJA sistema antichisme activado. Igual yo te voy a contar TODO, no te hagas ilusiones 😂',
          curt: 'Sentados, dale. Reservado.',
          mysterious: 'Uy, "lo que traiga para contar"... empezá a pensar el café que ya me picó la curiosidad.'
        }
      },
      {
        incoming: 'Bueno, ¿le ponemos día o lo dejamos flotando otra vez?',
        options: {
          sincere: 'Pongámosle día. Después de tanto tiempo, me gusta que esta vez se dé.',
          humor: 'Pongámosle día, que si lo dejamos flotando termina en el museo de los planes perdidos 😂',
          curt: 'Pongámosle día. Decime vos cuándo.',
          mysterious: 'Pongámosle día... y capaz ese día traigo más de una novedad.'
        },
        reaction: {
          sincere: 'Qué lindo leer eso. Entonces lo clavo yo: esta semana, con día y hora, para que no se escape 😊',
          humor: 'JAJAJA el museo de los planes perdidos, sala 5, entre "la salida que no fue" y "el gym de enero" 😂',
          curt: 'Va, elijo yo el día entonces. Avisado estás.',
          mysterious: 'Doble novedad... eso ya es cita importante. Yo aviso con todo en orden.'
        }
      }
    ]
  },
  {
    id: 'cami-post', npcId: 'cami', family: 'social',
    subject: 'la foto con un chico que ya recorrió todo el grupo',
    opener: 'Necesito desahogarme: subí una foto con un chico y el grupo ya se organizó para cargarme. ¿Viste la cantidad de mensajes? 😂',
    details: ['la foto que recorrió el grupo', 'la corte de la Promo evaluando'],
    beats: [
      {
        incoming: '¿Vos también te reís o me vas a decir que la foto está bien?',
        options: {
          sincere: 'La foto está bien y nadie tiene por qué hacerte sentir mal por eso.',
          humor: 'Me reí un montón, pero del grupo, no de vos. ¿Quién fue el fiscal del caso? 😂',
          curt: 'Me reí. No pasa nada, son cargadas.',
          mysterious: 'Me reí... aunque haya una parte de esa historia que me dejó pensando 👀'
        },
        reaction: {
          sincere: 'Gracias, en serio. A veces necesito que alguien lo diga simple y sin vueltas.',
          humor: 'El fiscal fue Gonza, obvio. Lucas de testigo y Marcos de perito. La corte completa 😂',
          curt: 'Sí, son cargadas y se bancan. Igual gracias por ser honesto.',
          mysterious: '"...me dejó pensando" ¿y eso? Vos también andás con capítulo propio, ¿eh?'
        }
      },
      {
        incoming: '¿A vos qué te parece cuando te cargan por algo así?',
        options: {
          sincere: 'Depende del día. Hay días que me hace bien y otros que me pesa un poco.',
          humor: 'Cárguenme todo lo que quieran, pero que sea con material nuevo, por favor 😂',
          curt: 'Me banca igual. No me cambia nada.',
          mysterious: 'Capaz por eso entiendo a los que se alejan cuando los cargan...'
        },
        reaction: {
          sincere: 'Sí, tiene que ver con cómo estés ese día. Si te pesa algo así, avisame y yo corto la joda, ¿dale?',
          humor: 'Material nuevo pide el pueblo. Voy a llevar mi carpeta de denuncias al asado 😂',
          curt: 'Bueno, entonces estamos en paz con las cargadas. Más fácil así.',
          mysterious: 'Eso me suena a que sabés bien lo que se siente. Cuando quieras, te escucho.'
        }
      },
      {
        incoming: 'Bueno, cambio de tema antes de seguir dándome vergüenza: ¿vos cómo venís con la transformación?',
        options: {
          sincere: 'Bien, de a poco. Hay días duros, pero no pienso bajarme.',
          humor: 'Voy por el día 12 y todavía no muerdo nada. Se podría decir que estoy ganando 😂',
          curt: 'Bien. Sigo.',
          mysterious: 'Voy bien... y hay algo que se nota que todavía no viste 👀'
        },
        reaction: {
          sincere: 'De a poco y sin bajarte: eso es lo que vale. Igual me encanta ver las fotos que subís.',
          humor: 'JAJAJA "todavía no muerdo", el estándar más bajo posible y me encanta 😂 Seguí así, campeón.',
          curt: 'Un día a la vez. Eso es exactamente como se empieza.',
          mysterious: '¿Qué se nota que no viste? Ahora voy a entrar a tu perfil con lupa, ¿eh?'
        }
      }
    ]
  },
  {
    id: 'cami-recuerdo', npcId: 'cami', family: 'humor',
    subject: 'el karaoke del cumple que nadie olvida',
    opener: 'Me apareció una foto del cumpleaños donde cantamos sin micrófono y terminé mirando el álbum entero. ¿Te acordás del karaoke?',
    details: ['el micrófono que nunca existió', 'la canción pedida tres veces'],
    beats: [
      {
        incoming: '¿Quién cantaba peor: vos, Gonza o yo? Sé honesto, está entre nosotros.',
        options: {
          sincere: 'Cantabas vos, pero con tanta onda que ganaba puntos por convicción.',
          humor: 'Ganaste vos por margen histórico, pero Gonza se llevó el premio al tema más gritado 😂',
          curt: 'Vos. Sin debate.',
          mysterious: 'Tengo una grabación de esa noche que resolvería el debate para siempre...'
        },
        reaction: {
          sincere: 'Con convicción y todo, gracias. Me tomo ese elogio aunque suene a consuelo.',
          humor: 'JAJAJA el premio al tema más gritado es REAL y se lo merecía. Fue la única vez que todos lo escuchamos a la vez 😂',
          curt: 'Vos, sin debate. Al menos sos honesto, jajaja.',
          mysterious: '¿GRABACIÓN? Si existe, ese archivo vale más que todo el álbum. Sueltala 👀'
        }
      },
      {
        incoming: '¿Qué canción era la que no podía faltar en esas reuniones?',
        options: {
          sincere: 'La de la Promo, la que cantábamos todos mal pero todos juntos.',
          humor: 'La que Gonza pedía TRES veces seguidas y todos le decíamos que no 😂',
          curt: 'La clásica de la Promo.',
          mysterious: 'Hubo una que se cantó una sola vez y por una buena razón...'
        },
        reaction: {
          sincere: 'Juntos y desafinados: esa es la versión oficial. Me alegra que la tengas guardada igual que yo.',
          humor: 'Tres veces seguidas y una cuarta que le negamos. La cuarta fue en su cumple y ahí no había apelación posible 😂',
          curt: 'La clásica. Tema resuelto, jaja.',
          mysterious: '¿Una sola vez y por una buena razón? ¿QUÉ PASÓ? Ahora te toca largar algo a vos.'
        }
      },
      {
        incoming: 'Si armamos karaoke en el reencuentro, ¿vos te prendes o te hacés el que no sabe?',
        options: {
          sincere: 'Me prendo. Salir mal cantando con ustedes vale más que mirar desde la mesa.',
          humor: 'Me prendo, pero exijo traducción simultánea de lo que canta Gonza, porque no se entiende 😂',
          curt: 'Me prendo. Una canción y listo.',
          mysterious: 'Me prendo... y tengo pensado un tema que va a sorprender a más de uno 👀'
        },
        reaction: {
          sincere: 'Esa frase me dio ternura. Dicho y hecho: te anoto como primer confirmado del karaoke 💛',
          humor: 'JAJAJA traducción simultánea para Gonza, contrato firmado. Yo hago la voz oficial del traductor 😂',
          curt: 'Una canción y listo. Bien, será una canción. Ni una más. Bueno, quizás dos.',
          mysterious: '¿Un tema que sorprende? Ahora el karaoke tiene lista de espera y expectativa oficial.'
        }
      }
    ]
  },

  /* ------------------------------- GONZA ------------------------------ */
  {
    id: 'gonza-viaje', npcId: 'gonza', family: 'social',
    subject: 'aquel viaje corto que se alargó por perdernos',
    opener: '¿Te acordás cuando nos pasamos de parada y terminamos caminando como si hubiera sido el plan?',
    details: ['la parada que nunca era', 'la cara de Marcos preguntando dónde estábamos'],
    beats: [
      {
        incoming: '¿Qué es lo primero que te viene a la cabeza de ese día?',
        options: {
          sincere: 'Que nos reímos el doble por estar perdidos. Salió mejor que el plan original.',
          humor: 'La cara de Marcos cuando le dijimos "ya llegamos" por tercera vez 😂',
          curt: 'La caminata eterna. Fue un quilombo.',
          mysterious: 'Ese día tengo una parte que nunca te conté... 👀'
        },
        reaction: {
          sincere: 'Te juro que igual salió mejor que si llegábamos directo. A veces el desastre arma los mejores días.',
          humor: 'JAJAJA Marcos y sus tres "ya llegamos"... ese tipo envejeció tres años en una cuadra 😂',
          curt: 'Fue un quilombo, sí, pero de los que se cuentan. No todo desastre es malo, hermano.',
          mysterious: '¿Cómo una parte que no contaste? Vos sabés que me pico con esas cosas. Contá.'
        }
      },
      {
        incoming: '¿Le contamos esta historia al grupo en el asado o queda entre nosotros?',
        options: {
          sincere: 'Contala tranquilo, yo la banco. Es buena y a todos les va a hacer reír.',
          humor: 'Contala, pero avisame antes para ensayar mi cara de víctima 😂',
          curt: 'Dale, contá. No tengo problema.',
          mysterious: 'Contá... pero dejá afuera la parte que te dije que nunca te conté.'
        },
        reaction: {
          sincere: 'Dale, entonces la lanzo yo, con la versión oficial: la de los héroes perdidos que igual llegaron.',
          humor: 'Ensayá la cara, pero rápido, que en el asado se cuenta sola 😂',
          curt: 'Dale, te la dejo a vos que la contás mejor.',
          mysterious: 'Va, versión editada. Pero algún día la parte faltante también sale, ¿eh?'
        }
      },
      {
        incoming: 'Hablando de planes: ¿ya sabés si el día 30 estás para el reencuentro?',
        options: {
          sincere: 'Sí, ese día no lo muevo por nada. Es el que más espero.',
          humor: 'Lo estoy contando en el calendario como vos contás los goles de tu equipo 😂',
          curt: 'Sí, voy. Estoy organizándome.',
          mysterious: 'Voy... y llevo algo preparado que les va a voltear la cabeza 👀'
        },
        reaction: {
          sincere: 'Me alegra leer eso, hermano. El 30 va a estar bueno también por vos.',
          humor: 'JAJAJA contando días como yo con los goles... esperá, ¿mis goles? Que no son TANTOS 😂',
          curt: 'Dale, anotado. Con verte ahí alcanza.',
          mysterious: '¿Algo preparado? Ahora el asado tiene segunda parte. No me dejés con la duda, che.'
        }
      }
    ]
  },
  {
    id: 'gonza-asado', npcId: 'gonza', family: 'food',
    subject: 'quién se va a ocupar de la comida del asado',
    opener: 'Hermano, hay que organizar la comida del asado antes de que terminemos comiendo pan solo 😂',
    details: ['la parrilla que nadie quiere prender', 'el plato que desaparece primero'],
    beats: [
      {
        incoming: '¿Vos sos del equipo carne o del equipo ensalada?',
        options: {
          sincere: 'Carne, pero la ensalada salva cuando alguien se pasa de punto. Las dos cosas sirven.',
          humor: 'Equipo carne, pero si Cami trae ensalada me hago el sofisticado dos minutos 😂',
          curt: 'Carne. Sin vueltas.',
          mysterious: 'Tengo un plato sorpresa, pero el equipo lo confirma el día... 👀'
        },
        reaction: {
          sincere: 'Bien dicho, hermano. La carne manda, pero la ensalada rescata. Armamos las dos entonces.',
          humor: 'JAJAJA "me hago el sofisticado dos minutos"... igual se te ven las piernas temblar frente a la ensalada 😂',
          curt: 'Carne y listo, así se habla. Yo hago el fuego.',
          mysterious: '¿Plato sorpresa? Ahora sí o sí hay mesa larga. Ojalá se anime otro también.'
        }
      },
      {
        incoming: '¿Quién de la Promo va a llegar con hambre ANTES de que encendamos el fuego?',
        options: {
          sincere: 'Lucas, seguro. Pero llega con fruta para aguantar, así que es el más organizado también.',
          humor: 'Todos. Pero el que llega con hambre Y con la anécdota sos vos, no lo discutas 😂',
          curt: 'Todos. Es un asado.',
          mysterious: 'Va a haber uno que llega doblemente hambriento, pero es parte del plan 👀'
        },
        reaction: {
          sincere: 'Lucas y su fruta preventiva, jaja. Un ejemplo para todos nosotros, la verdad.',
          humor: 'JAJAJA ¿yo con el hambre Y la anécdota? Eso es técnica, hermano, no es casualidad 😂',
          curt: 'Todos, sí. Como debe ser en un asado.',
          mysterious: '¿Doble hambre? ¿Cómo se hace eso? Ahora me quedó la mosca.'
        }
      },
      {
        incoming: '¿Te animás a traer algo o te dejo a cargo de la música, que igual la vas a terminar eligiendo vos?',
        options: {
          sincere: 'Prefiero la música. La elijo con calma y queda bien para todos.',
          humor: 'Música, pero aviso: entra una hora de clásicos de la Promo y NO se salta ninguno 😂',
          curt: 'Música. Rápido y listo.',
          mysterious: 'Música... y una canción específica que va a levantar más de una ceja 👀'
        },
        reaction: {
          sincere: 'Perfecto, la música te la dejo. Vos siempre la terminás eligiendo bien para todos.',
          humor: 'UNA HORA COMPLETA sin saltar ninguno, dice el hombre 😂 Vale, vale, pero la balada de siete minutos NO entra. Eso se discute.',
          curt: 'Música va. Te paso la lista cuando la tenga.',
          mysterious: '¿La canción que levanta cejas? La quiero saber. Ponela primera y nos reímos todos.'
        }
      }
    ]
  },
  {
    id: 'gonza-amistad', npcId: 'gonza', family: 'deep',
    subject: 'volver a hablar después de mucho tiempo',
    opener: 'Hermano, me alegra que estemos hablando más. ¿Vos extrañabas al grupo o estabas cómodo en la tuya?',
    details: ['la charla que quedó pendiente entre amigos', 'el lugar que nunca se perdió en el grupo'],
    beats: [
      {
        incoming: '¿Qué te hizo alejarte de todos?',
        options: {
          sincere: 'No fue una cosa sola. Estaba cansado y no quería llegar siempre con la misma cara.',
          humor: 'El sofá me secuestró, hermano. Tuvo cómplices: la siesta y una serie 😂',
          curt: 'Cansancio, nomás. Nada grave.',
          mysterious: 'Había algo pasando que todavía no cuento bien... pero ya está saliendo.'
        },
        reaction: {
          sincere: 'Te entiendo, y no hace falta que llegues con la mejor cara. Llegá nomás, el resto lo arma el grupo.',
          humor: 'JAJAJA el sofá con cómplices es un caso grave. Igual eso se cura con un asado, la ciencia es clara 😂',
          curt: 'El cansancio pasa, hermano. Acá seguimos igual.',
          mysterious: '¿Algo que ya está saliendo? Eso me suena bien. Cuando quieras lo contamos.'
        }
      },
      {
        incoming: '¿Hubo alguien a quien quisiste escribirle y lo fuiste dejando?',
        options: {
          sincere: 'A vos, la verdad. Pero cuanto más pasaba, más difícil se hacía.',
          humor: 'A todos, pero a vos doble, porque sabés que me cargás y me faltaba energía para eso 😂',
          curt: 'A algunos. Pasó, ya está.',
          mysterious: 'Hubo alguien... pero prefiero arreglar esa cosa de otra manera, no por chat 👀'
        },
        reaction: {
          sincere: '¿A mí, en serio? Entonces estamos pares, porque yo también lo pensé y me frenó lo mismo. Pero acá estamos, y eso es lo que vale, hermano.',
          humor: 'JAJAJA ¿cargarte necesita energía extra? Eso es nivel profesional, no es para cualquiera 😂',
          curt: 'A todos les pasa, hermano. Ya está, estamos hablando.',
          mysterious: '¿Arreglar de otra manera? Ahora sí me dejaste picando. Va a ser en el reencuentro, ¿no?'
        }
      },
      {
        incoming: '¿Qué te gustaría que el grupo entienda de vos para estas alturas?',
        options: {
          sincere: 'Que aunque desaparezca un rato, ustedes siempre me importan igual.',
          humor: 'Que si no contesto no es drama: es que estoy perdido en un video o en un sueño 😂',
          curt: 'Que estoy bien. Solamente que soy así.',
          mysterious: 'Que hay cosas que estoy cambiando y en el día 30 van a entender todo 👀'
        },
        reaction: {
          sincere: 'Eso ya lo sabemos, hermano, pero está bueno que lo digas. Igual te voy a escribir cuando desaparezcas, avisado estás.',
          humor: 'JAJAJA video o sueño, los dos sospechosos eternos. Vamos a inventar un código de rescate para la cueva 😂',
          curt: 'Sos así y ya, está claro. Por eso te bancamos.',
          mysterious: '¿El día 30 lo explica todo? Bueno, ahora el reencuentro tiene TEASER OFICIAL. Te voy a estar mirando, eh.'
        }
      }
    ]
  },
  {
    id: 'gonza-absurdo', npcId: 'gonza', family: 'humor',
    subject: 'la teoría de que las palomas tienen reuniones',
    opener: 'Necesito una opinión seria: ¿las palomas caminan así porque tienen una misión secreta? 😂',
    details: ['la paloma con cara de gerente', 'el operativo migas'],
    beats: [
      {
        incoming: '¿Qué misión tendría la paloma jefe?',
        options: {
          sincere: 'Ninguna, solo buscan comida. Pero te la compraste igual y a mí me hace reír.',
          humor: 'Cobrar el área de migas. Tiene gerente, tiene pasantes y tiene horario de oficina 😂',
          curt: 'Ninguna. Buscan comida.',
          mysterious: 'Tengo una teoría de por qué nunca chocan entre ellas, pero no es para todos 👀'
        },
        reaction: {
          sincere: 'JAJAJA "te la compraste igual", qué mal. Pero sí, a vos te compran cualquier teoría y después la contás como ciencia.',
          humor: 'El gerente de migas con pasantes JAJAJA. Seguro tiene correo corporativo: "estimados, hoy migas en la plaza" 😂',
          curt: 'Comida y listo. Pero te reconozco la misión como concesión, eh 😂',
          mysterious: '¿Por qué NO chocan entre ellas? Vos siempre tenés la más rara guardada. Soltala.'
        }
      },
      {
        incoming: '¿A qué compañero de la Promo reclutarían primero para la operación?',
        options: {
          sincere: 'A Lucas, por organizado. Algo útil tendría que hacer en la misión.',
          humor: 'A Marcos, para que arme la playlist del operativo. Sin música no hay misión seria 😂',
          curt: 'A Lucas. Es el más útil.',
          mysterious: 'A mí ya me reclutaron. Por eso te estoy contando esto: es el primer paso 👀'
        },
        reaction: {
          sincere: 'Lucas con plan de acción y todo, jaja. Va a querer hacer una planilla con los movimientos de las palomas.',
          humor: 'Playlist del operativo JAJAJA. Igual Marcos pone algo que no se puede bailar y dice que es "para concentrarse" 😂',
          curt: 'Lucas, dale. El resto, a mirar.',
          mysterious: '¿TE RECLUTARON? Bueno, me avisás cuando haya reunión, que yo llevo migas de calidad.'
        }
      },
      {
        incoming: '¿Qué contraseña usarían para entrar al asado?',
        options: {
          sincere: 'No hace falta contraseña, el asado es de todos. Pero el chiste queda.',
          humor: '"Vino la carne", y el que no la diga se queda a cargo del hielo todo el día 😂',
          curt: 'Ninguna. Se entra y listo.',
          mysterious: 'La contraseña existe, pero solo la saben los que van con el plato sorpresa 👀'
        },
        reaction: {
          sincere: 'JAJAJA igual vos me la vas a preguntar en la puerta, sé cómo sos. El chiste queda oficial.',
          humor: '"Vino la carne" como clave JAJAJA. El castigo del hielo es MUY duro: es TODO el día, hermano 😂',
          curt: 'Se entra y listo. Igual yo grito algo al entrar, es costumbre.',
          mysterious: 'Los del plato sorpresa tienen jerarquía AHORA. Bueno, me preparo para el ritual de ingreso.'
        }
      }
    ]
  }
];

/* Parte 2 (Lucas y Marcos) y Parte 3 (Don Tito, Coach y bancos) están en
   conversations2.js y conversations3.js */
