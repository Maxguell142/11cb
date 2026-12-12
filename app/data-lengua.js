(function () {
  window.APP = window.APP || {};
  window.APP.subjects = window.APP.subjects || {};

  const I = window.APP.illustrations;

  window.APP.subjects.lengua = {
    id: 'lengua',
    title: 'Lengua I',
    subtitle: 'Profe Beatriz Casimiro • 1° CB',
    emoji: '📚',
    themeClass: 'theme-lengua',
    btnClass: 'btn-lengua',
    description: 'Sustantivos, adjetivos, verbos, propiedades textuales, texto expositivo y análisis de oraciones en misiones interactivas.',
    missions: [
      {
        id: 'len-m1',
        title: 'Misión 1: Cazadores de Palabras',
        badge: 'Sustantivos y Adjetivos',
        desc: 'Descubrí qué es un sustantivo, cazá palabras en "Vacaciones" y describí herramientas con adjetivos.',
        questions: [1, 2, 3, 4, 5]
      },
      {
        id: 'len-m2',
        title: 'Misión 2: Verbos en Acción',
        badge: 'Descripciones y Verbos',
        desc: 'Diferenciá escenas estáticas y dinámicas, ordená infinitivos y completá una historia visual.',
        questions: [6, 7, 8, 9, 10]
      },
      {
        id: 'len-m3',
        title: 'Misión 3: El Secreto de los Textos',
        badge: 'Propiedades y Texto Expositivo',
        desc: 'Detectá errores textuales y explorá el cine sonoro identificando definiciones y comparaciones.',
        questions: [11, 12, 13, 14, 15, 16]
      },
      {
        id: 'len-m4',
        title: 'Misión 4: Laboratorio de Oraciones',
        badge: 'Esquemas y Oración Simple',
        desc: 'Armá esquemas descriptivos, separá oraciones unimembres/bimembres y analizá "El mono que piensa".',
        questions: [17, 18, 19, 20]
      }
    ],
    guide: [
      { q: '1. ¿Qué es un sustantivo?', a: 'Es la palabra que nombra personas, animales, cosas, lugares o ideas (ej: Luciana, piedra, emoción).' },
      { q: '2-3. Sustantivos Propios y Comunes', a: 'Propios: nombres particulares con mayúscula (San Juan, Luciana). Comunes: pueden ser individuales (rayuela) o colectivos (bandada, muchedumbre), concretos (piedra) o abstractos (fuerza, emoción).' },
      { q: '4-5. ¿Qué es el adjetivo?', a: 'Modifica o acompaña al sustantivo para describir sus cualidades o características (la sierra de arco es metálica, filosa, dentada, ligera, resistente).' },
      { q: '6. Descripción estática vs dinámica', a: 'Dinámica: muestra movimiento y acciones (viento, lluvia, gente apurada). Estática: describe un lugar o escena quieta como una foto.' },
      { q: '7-8. El verbo y sus conjugaciones', a: 'Designan acciones, estados o emociones. Los infinitivos terminan en -ar (1ª: desatar, pensar), -er (2ª: correr, tener, ver) o -ir (3ª: mentir, subir, decir, dormir).' },
      { q: '9. Tiempos verbales del pretérito', a: 'Pret. imperfecto (-aba/-ía: estaba, recorría, miraba) para acciones duraderas; Pret. perfecto simple (iluminó, instaló, tomó) para acciones puntuales; Pluscuamperfecto (había vivido) para algo anterior.' },
      { q: '10-12. El texto y sus propiedades', a: 'Un texto tiene sentido completo y estructura. Sus 4 propiedades son: Adecuación (registro acorde), Coherencia (unidad temática), Cohesión (conectores y pronombres) y Corrección (ortografía y sintaxis).' },
      { q: '13-17. Texto expositivo-explicativo', a: 'Informa de modo objetivo y claro. Usa recursos como Definición, Comparación, Reformulación ("es decir") y Ejemplificación. El texto del cine sonoro tiene organización Descriptiva.' },
      { q: '18-20. Oración unimembre y bimembre', a: 'Comienza con mayúscula y termina en punto. Bimembre (OB) tiene Sujeto y Predicado (La vida era sencilla). Unimembre (OU) no se divide en sujeto/predicado (Claro. / Hacía mucho frío).' }
    ],
    activities: [
      {
        num: 1,
        type: 'multiple_choice',
        tag: 'Pregunta 1 • Sustantivos',
        prompt: '¿Qué es un sustantivo?',
        subprompt: 'Elegí la opción correcta.',
        hint: 'Pensá en palabras como "Luciana", "piedra", "San Juan" o "emoción". ¿Para qué sirven?',
        options: [
          { text: 'Una palabra que describe cómo es algo.', emoji: '🎨' },
          { text: 'Una palabra que nombra personas, animales, cosas, lugares o ideas.', emoji: '🏷️' },
          { text: 'Una palabra que indica únicamente una acción.', emoji: '🏃' }
        ],
        correct: 1,
        explanation: '¡Exacto! El sustantivo es la palabra que nombra personas, animales, cosas, lugares o ideas.'
      },
      {
        num: 2,
        type: 'highlight_words',
        tag: 'Actividad 2 • Juego "Vacaciones"',
        prompt: '¡Cazador de Sustantivos en el texto "Vacaciones"!',
        subprompt: 'Elegí el pincel Rojo (Sustantivo Propio) o Azul (Sustantivo Común) y tocá las palabras correctas en el texto.',
        hint: 'Tip: Los sustantivos PROPIOS siempre empiezan con mayúscula y nombran lugares o personas específicas (San Juan, Luciana...). ¡No te olvides de marcar al menos 12 sustantivos!',
        brushes: [
          { id: 'propio', label: '🔴 Sustantivo Propio', colorClass: 'tag-red', btnClass: 'brush-red' },
          { id: 'comun', label: '🔵 Sustantivo Común', colorClass: 'tag-blue', btnClass: 'brush-blue' },
          { id: 'clear', label: '🧹 Borrar', colorClass: '', btnClass: 'brush-eraser' }
        ],
        minRequired: 12,
        paragraphs: [
          'En [[San Juan|propio]] acostumbramos a jugar a la [[rayuela|comun]]. Era [[Luciana|propio]] la que siempre saltaba afuera, pero era [[Federico|propio]] el que tiraba la [[piedra|comun]] demostrando su [[fuerza|comun]] y había que buscarla entre las [[margaritas|comun]], los [[autos|comun]] estacionados y la [[muchedumbre|comun]].',
          'Aquel [[verano|comun]], [[Luli|propio]] y [[Juan|propio]] se encontraron en la [[playa|comun]] de las [[bandadas|comun]]. Los [[lugareños|comun]] le decían así (aunque se llamaba [[Playa Escondida|propio]]) porque durante el [[atardecer|comun]] miles de [[gaviotas|comun]] revoloteaban por sus [[costas|comun]] provocando en los [[veraneantes|comun]] una [[emoción|comun]] sin par.'
        ],
        explanation: '¡Genial! Los propios son nombres propios (San Juan, Luciana, Federico, Luli, Juan, Playa Escondida) y los comunes nombran cosas, animales, lugares o sentimientos generales (rayuela, piedra, fuerza, gaviotas, emoción...).'
      },
      {
        num: 3,
        type: 'classify',
        tag: 'Actividad 3 • Clasificación',
        prompt: 'Clasificá estos sustantivos de "Vacaciones"',
        subprompt: 'Tocá la categoría correcta para cada sustantivo.',
        hint: 'Colectivos nombran un grupo en singular (bandadas, muchedumbre). Abstractos son ideas o sentimientos que no se tocan (fuerza, emoción).',
        categories: [
          { id: 'propio', label: 'Propio' },
          { id: 'ind_con', label: 'Común Individual Concreto' },
          { id: 'col_con', label: 'Común Colectivo Concreto' },
          { id: 'ind_abs', label: 'Común Abstracto' }
        ],
        items: [
          { label: 'San Juan', emoji: '🗺️', answer: 'propio' },
          { label: 'rayuela', emoji: '🎲', answer: 'ind_con' },
          { label: 'Luciana', emoji: '👧', answer: 'propio' },
          { label: 'bandadas', emoji: '🐦', answer: 'col_con' },
          { label: 'fuerza', emoji: '💪', answer: 'ind_abs' },
          { label: 'muchedumbre', emoji: '👥', answer: 'col_con' },
          { label: 'emoción', emoji: '✨', answer: 'ind_abs' },
          { label: 'piedra', emoji: '🪨', answer: 'ind_con' }
        ],
        explanation: '¡Excelente clasificación! Recordá: "bandadas" y "muchedumbre" son colectivos porque en singular nombran un conjunto; "fuerza" y "emoción" son abstractos.'
      },
      {
        num: 4,
        type: 'multiple_choice',
        tag: 'Pregunta 4 • Adjetivos',
        prompt: '¿Qué es el adjetivo?',
        subprompt: 'Marcá la definición correcta.',
        hint: 'Por ejemplo: "sierra METÁLICA", "hoja FILOSA". Dice cómo es el objeto.',
        options: [
          { text: 'La palabra que nombra personas, animales, cosas o lugares.', emoji: '📦' },
          { text: 'La palabra que expresa una acción, estado o proceso.', emoji: '⚡' },
          { text: 'La palabra que modifica o acompaña a un sustantivo para describir sus cualidades o características.', emoji: '✨' }
        ],
        correct: 2,
        explanation: '¡Perfecto! El adjetivo acompaña al sustantivo para describir sus cualidades, características o propiedades.'
      },
      {
        num: 5,
        type: 'multi_select',
        tag: 'Actividad 5 • Descripción Visual',
        prompt: 'Observá la sierra de arco y elegí los adjetivos que la describen',
        subprompt: 'Tocá todas las cualidades que corresponden a esta herramienta.',
        svg: I.sierraArco,
        hint: 'Pensá cómo es una sierra de arco real del taller (metálica, filosa, práctica...) y descartá los disparates.',
        options: [
          { text: 'Metálica', emoji: '🔩' },
          { text: 'Filosa y dentada', emoji: '🪚' },
          { text: 'Comestible', emoji: '🍕' },
          { text: 'Ajustable y ligera', emoji: '⚖️' },
          { text: 'Invisible', emoji: '👻' },
          { text: 'Precisa, práctica y resistente', emoji: '🛠️' }
        ],
        correctIndices: [0, 1, 3, 5],
        explanation: '¡Muy bien! Como dice el apunte: la sierra de arco es metálica, filosa, dentada, peligrosa, ajustable, ligera, precisa, versátil, práctica y resistente.'
      },
      {
        num: 6,
        type: 'classify',
        tag: 'Actividad 6 • Tipos de Descripción',
        prompt: '¿Descripción Estática o Dinámica?',
        subprompt: 'Leé cada escena y elegí qué tipo de descripción predomina.',
        svg: I.lluviaDinamica,
        hint: 'Dinámica = hay movimiento y cambios (llovizna que cae, viento, gente apurada). Estática = todo está quieto como en una fotografía.',
        categories: [
          { id: 'dinamica', label: '💨 Descripción Dinámica' },
          { id: 'estatica', label: '🖼️ Descripción Estática' }
        ],
        items: [
          {
            label: '"Había empezado a caer una llovizna helada; las ráfagas inciertas se transformaron en un viento constante. Los pocos peatones se apresuraban..."',
            answer: 'dinamica'
          },
          {
            label: '"Aquí y allá se veían las luces de alguna cigarrería o de un bar abierto durante toda la noche, pero la mayoría de las puertas correspondían a locales cerrados."',
            answer: 'estatica'
          }
        ],
        explanation: '¡Exacto! En la lluvia con peatones apurados hay movimiento (dinámica); en los locales cerrados nocturnos la escena está quieta (estática).'
      },
      {
        num: 7,
        type: 'multiple_choice',
        tag: 'Pregunta 7 • Verbos',
        prompt: '¿Qué es un verbo?',
        subprompt: 'Elegí la respuesta correcta.',
        hint: 'Pensá en palabras como "correr", "dormir", "iluminó", "pensar".',
        options: [
          { text: 'La palabra que nombra objetos físicos y siempre lleva artículo delante.', emoji: '🪑' },
          { text: 'La clase de palabras que designan acciones, estados o emociones.', emoji: '🎬' },
          { text: 'La clase de palabras que indican grados de comparación entre dos cosas.', emoji: '📏' }
        ],
        correct: 1,
        explanation: '¡Correcto! Los verbos designan acciones, estados o emociones.'
      },
      {
        num: 8,
        type: 'classify',
        tag: 'Actividad 8 • Infinitivos y Conjugaciones',
        prompt: 'Clasificá cada palabra según su conjugación (¡cuidado con las trampas!)',
        subprompt: 'Los infinitivos terminan en -ar, -er o -ir. Algunas palabras de la lista NO son verbos.',
        hint: '1ª: -ar (desatar). 2ª: -er (correr). 3ª: -ir (salir). Ojo: "disfraz", "hogar", "tapir", "mar" y "ayer" no son verbos infinitivos.',
        categories: [
          { id: 'ar', label: '1ª (-ar)' },
          { id: 'er', label: '2ª (-er)' },
          { id: 'ir', label: '3ª (-ir)' },
          { id: 'no', label: '❌ No es verbo' }
        ],
        items: [
          { label: 'desatar', answer: 'ar' },
          { label: 'correr', answer: 'er' },
          { label: 'subir', answer: 'ir' },
          { label: 'disfraz', answer: 'no' },
          { label: 'transportar', answer: 'ar' },
          { label: 'crecer', answer: 'er' },
          { label: 'decir', answer: 'ir' },
          { label: 'tapir', answer: 'no' },
          { label: 'soplar', answer: 'ar' },
          { label: 'tener', answer: 'er' },
          { label: 'dormir', answer: 'ir' },
          { label: 'ayer', answer: 'no' }
        ],
        explanation: '¡Crack! Solo los verbos en infinitivo terminan en -ar (1ª), -er (2ª) o -ir (3ª). Palabras como "tapir" o "ayer" no son verbos.'
      },
      {
        num: 9,
        type: 'fill_blanks',
        tag: 'Actividad 9 • Completar Historia Visual',
        prompt: 'Completá la historia con los verbos conjugados',
        subprompt: 'Tocá un verbo de abajo para ubicarlo en el espacio correcto según la pista de tiempo verbal.',
        hint: 'Pretérito imperfecto suele terminar en -aba o -ía (estaba, recorría). Pretérito perfecto simple es una acción puntual (iluminó, instaló, tomó). Pluscuamperfecto usa "había + participio".',
        segments: [
          'En la esquina ',
          { clue: 'estar - pret. imperf.', answer: 'estaba' },
          ' ella, intranquila. Su mirada ',
          { clue: 'recorrer - pret. imperf.', answer: 'recorría' },
          ' las veredas. ',
          { clue: 'mirar - pret. imperf.', answer: 'Miraba' },
          ' su reloj y se ',
          { clue: 'acomodar - pret. imperf.', answer: 'acomodaba' },
          ' el pelo con un gesto que ',
          { clue: 'demostrar - pret. imperf.', answer: 'demostraba' },
          ' su nerviosismo. De pronto, su rostro se ',
          { clue: 'iluminar - pret. perf. simple', answer: 'iluminó' },
          ' y una sonrisa se ',
          { clue: 'instalar - pret. perf. simple', answer: 'instaló' },
          ' en su boca. Ahí ',
          { clue: 'estar - pret. imperf.', answer: 'estaba' },
          ' él. ',
          { clue: 'tomar - pret. perf. simple', answer: 'Tomó' },
          ' su rostro y la besó. El dolor que ',
          { clue: 'vivir - pret. pluscuamp.', answer: 'había vivido' },
          ' antes, se estaba terminando.'
        ],
        distractors: ['estará', 'corriendo'],
        explanation: '¡Excelente lectura! Así queda completa y coherente la historia usando los tiempos del pretérito.'
      },
      {
        num: 10,
        type: 'multi_select',
        tag: 'Pregunta 10 • ¿Qué es un texto?',
        prompt: 'Marcá todas las características verdaderas sobre qué es un TEXTO',
        subprompt: 'En el PDF hay 4 afirmaciones verdaderas y 2 falsas. ¡Encontralas!',
        hint: 'Un texto NO es una lista de palabras sueltas y NO sirve solo para informar (también puede contar historias, convencer, etc.).',
        options: [
          { text: 'Las oraciones forman un texto cuando tienen un tema o contenido en común.', emoji: '🧩' },
          { text: 'Los textos solamente brindan información.', emoji: '❌' },
          { text: 'Una sola palabra o frase puede ser un texto si tiene sentido completo.', emoji: '💬' },
          { text: 'Es una lista de palabras sueltas sin relación ni propósito.', emoji: '❌' },
          { text: 'Todos los textos tienen una estructura o una forma.', emoji: '🏗️' },
          { text: 'La palabra texto proviene del latín "textum", que significa tejido.', emoji: '🧶' }
        ],
        correctIndices: [0, 2, 4, 5],
        explanation: '¡Muy bien! Un texto es como un "tejido" de ideas con un tema en común, estructura y sentido completo.'
      },
      {
        num: 11,
        type: 'match_pairs',
        tag: 'Pregunta 11 • Propiedades Textuales',
        prompt: 'Uní cada propiedad textual con su significado',
        subprompt: 'Tocá una propiedad de la izquierda y luego su definición a la derecha.',
        hint: 'Adecuación = situación/registro. Coherencia = orden lógico y tema. Cohesión = conectores y pronombres. Corrección = ortografía.',
        pairs: [
          { left: '🎭 Adecuación', right: 'Adapta el texto a la situación (formal o informal, receptor y propósito).' },
          { left: '🧠 Coherencia', right: 'Asegura la unidad temática y el orden lógico sin contradicciones.' },
          { left: '🔗 Cohesión', right: 'Conecta palabras y oraciones usando conectores, pronombres y sinónimos.' },
          { left: '✍️ Corrección', right: 'Respeta las normas de ortografía, léxico y sintaxis.' }
        ],
        explanation: '¡Genial! Esas son las 4 propiedades que hacen que un escrito sea un verdadero texto.'
      },
      {
        num: 12,
        type: 'classify',
        tag: 'Actividad 12 • Detector de Errores',
        prompt: '¿Es un texto o qué propiedad está fallando?',
        subprompt: 'Analizá estos 4 escritos del apunte y clasificá cada uno.',
        hint: 'Si salta de tema sin sentido falla Coherencia. Si habla muy informal a la directora falla Adecuación. Si tiene faltas de ortografía ("corason", "aujero") falla Corrección.',
        categories: [
          { id: 'coherencia', label: 'Falla Coherencia' },
          { id: 'adecuacion', label: 'Falla Adecuación' },
          { id: 'correccion', label: 'Falla Corrección' },
          { id: 'si_texto', label: '✅ SÍ es un texto' }
        ],
        items: [
          { label: '"Afuera llueve y los árboles están húmedos. La humedad es terrible en Buenos Aires. Esta ciudad es la que más me gusta."', answer: 'coherencia' },
          { label: '"Hola, dire ¿Qué onda? Dentro de un rato nos vamos de la escuela porque pintó."', answer: 'adecuacion' },
          { label: 'Noticia "SIN SALUD": Los médicos del Hospital del Milagro anunciaron un paro por 24 hs...', answer: 'si_texto' },
          { label: '"El corason es un organo re – musculoso... Se compone de cuatro aujeros."', answer: 'correccion' }
        ],
        explanation: '¡Ojo de águila! Detectaste exactamente qué propiedad falla en cada caso y reconociste la noticia que sí es un texto completo.'
      },
      {
        num: 13,
        type: 'fill_blanks',
        tag: 'Pregunta 13 • Texto Expositivo-Explicativo',
        prompt: 'Completá la definición de Texto Expositivo-Explicativo',
        subprompt: 'Tocá las fichas para armar el concepto.',
        hint: 'Este tipo de texto quiere enseñar o informar de manera clara y objetiva, sin dar opiniones personales.',
        segments: [
          'Un texto expositivo-explicativo presenta información ',
          { answer: 'objetiva y clara' },
          ' sobre un tema para que el lector lo ',
          { answer: 'comprenda' },
          ' o amplíe sus conocimientos. No busca convencer ni dar ',
          { answer: 'opiniones personales' },
          ', sino ',
          { answer: 'informar y aclarar' },
          ' conceptos, procesos o hechos.'
        ],
        distractors: ['chistes cortos', 'inventar cuentos'],
        explanation: '¡Excelente! Su objetivo es informar y aclarar de manera objetiva, nunca opinar ni convencer.'
      },
      {
        num: 14,
        type: 'multi_select',
        tag: 'Pregunta 14 • Recursos Explicativos',
        prompt: 'Marcá los 4 recursos explicativos vistos en clase',
        subprompt: 'Elegí solo los que se usan para explicar en un texto expositivo.',
        hint: 'Son cuatro: definir algo, dar ejemplos, comparar dos cosas y volver a decirlo con otras palabras.',
        options: [
          { text: 'Reformulación ("es decir...")', emoji: '🔄' },
          { text: 'Diálogo teatral', emoji: '🎭' },
          { text: 'Ejemplificación', emoji: '📌' },
          { text: 'Definición', emoji: '📖' },
          { text: 'Metáforas poéticas', emoji: '🌹' },
          { text: 'Comparación', emoji: '⚖️' }
        ],
        correctIndices: [0, 2, 3, 5],
        explanation: '¡Exacto! Los cuatro recursos explicativos son: Definición, Ejemplificación, Comparación y Reformulación.'
      },
      {
        num: 15,
        type: 'multiple_choice',
        tag: 'Actividad 15 • Lectura "El cine sonoro"',
        prompt: 'Según el texto "El cine sonoro: una nueva forma de expresión", ¿por qué inventaron cabinas insonorizadas y la "jirafa"?',
        subprompt: 'Leé la idea principal del texto y elegí la respuesta correcta.',
        hint: 'Las cámaras hacían mucho ruido al moverse y los micrófonos captaban todo el bullicio del set.',
        options: [
          { text: 'Para decorar el set de filmación con luces más brillantes.', emoji: '💡' },
          { text: 'Para evitar el ruido de las cámaras y captar mejor la voz de los actores sin el bullicio del set.', emoji: '🎙️' },
          { text: 'Para que las películas duraran menos tiempo en el cine mudo.', emoji: '⏱️' }
        ],
        correct: 1,
        explanation: '¡Muy bien! Diseñaron cabinas con ruedas sin ruido y el micrófono "jirafa" en lo alto para aislar las voces.'
      },
      {
        num: 16,
        type: 'tag_segments',
        tag: 'Actividad 16 • Colorear Recursos',
        prompt: 'Identificá qué recurso explicativo se usa en cada parte del texto "El cine sonoro"',
        subprompt: 'Elegí la etiqueta correcta para cada fragmento del texto.',
        hint: 'Si dice qué es algo = Definición. Si contrasta cine sonoro con cine mudo = Comparación. Si usa "es decir" para explicarlo más fácil = Reformulación.',
        tags: [
          { id: 'definicion', label: '🟥 Definición', colorClass: 'brush-red' },
          { id: 'comparacion', label: '🟩 Comparación', colorClass: 'brush-teal' },
          { id: 'reformulacion', label: '🟦 Reformulación', colorClass: 'brush-blue' }
        ],
        segments: [
          {
            text: '"El cine sonoro no puede definirse solo como la incorporación de sonido al antiguo cine mudo. Esta innovación supuso una nueva forma de expresión más compleja..."',
            answer: 'definicion'
          },
          {
            text: '"...la integración de imagen y sonido permitió representar nuevos mundos posibles que eran impensables para las posibilidades que tenía el cine mudo."',
            answer: 'comparacion'
          },
          {
            text: '"Luego se inventó la \'jirafa\', es decir, el micrófono que se coloca en posición cenital, en lo alto de la escena..."',
            answer: 'reformulacion'
          }
        ],
        explanation: '¡Perfecto! Identificaste los tres recursos tal como estaban marcados en el texto del cine sonoro.'
      },
      {
        num: 17,
        type: 'multiple_choice',
        tag: 'Pregunta 17 • Organización y Esquema',
        prompt: '¿Cuál es el modo de organización de ideas que posee el texto "El cine sonoro"?',
        subprompt: 'Mirá el esquema de cajas que resume sus características, problemas y soluciones.',
        svg: I.esquemaDescriptivo,
        hint: 'El texto presenta el tema y describe sus características, dificultades y avances.',
        options: [
          { text: 'Organización Descriptiva (presenta un tema y despliega sus rasgos y partes).', emoji: '🗂️' },
          { text: 'Organización en verso con rima poética.', emoji: '🎵' },
          { text: 'Organización de receta paso a paso para cocinar.', emoji: '🍳' }
        ],
        correct: 0,
        explanation: '¡Exacto! El modo de organización del texto es DESCRIPTIVA, como muestra el esquema de llaves/cajas.'
      },
      {
        num: 18,
        type: 'fill_blanks',
        tag: 'Pregunta 18 • ¿Qué es una oración?',
        prompt: 'Completá la definición visual de Oración',
        subprompt: 'Tocá las palabras para completar el concepto.',
        hint: 'Empieza siempre con una letra grande y termina con un signo de cierre.',
        segments: [
          'La oración es una ',
          { answer: 'unidad comunicativa' },
          ' que puede estar formada por una o más palabras y tiene ',
          { answer: 'sentido completo' },
          '. Gráficamente comienza siempre con ',
          { answer: 'mayúscula' },
          ' y termina en un ',
          { answer: 'punto' },
          '. Pueden clasificarse en ',
          { answer: 'unimembre' },
          ' y ',
          { answer: 'bimembre' },
          '.'
        ],
        distractors: ['sílaba', 'coma'],
        explanation: '¡Brillante! Recordá: mayúscula al inicio, punto al final y sentido completo.'
      },
      {
        num: 19,
        type: 'classify',
        tag: 'Actividad 19 • Unimembre vs Bimembre',
        prompt: 'Clasificá estas 6 oraciones en Unimembre (OU) o Bimembre (OB)',
        subprompt: 'Si tiene Sujeto y Predicado (aunque el sujeto sea tácito) es OB. Si NO se puede dividir (clima, "hay", frases sin verbo conjugado) es OU.',
        hint: '"Hacía mucho frío" y "Hay ruidos extraños" son impersonales -> OU. "Pasamos..." (Nosotros) e "Intentarán..." (Ellos) tienen sujeto tácito -> OB.',
        categories: [
          { id: 'ob', label: 'OB (Bimembre)' },
          { id: 'ou', label: 'OU (Unimembre)' }
        ],
        items: [
          { label: 'a) La famosa banda dio un espectacular concierto.', answer: 'ob' },
          { label: 'b) Hacía mucho frío esa noche.', answer: 'ou' },
          { label: 'c) Pasamos un momento increíble.', answer: 'ob' },
          { label: 'd) Los dueños de la casa están preocupados.', answer: 'ob' },
          { label: 'e) Hay ruidos extraños en el piso de arriba.', answer: 'ou' },
          { label: 'f) Intentarán vender la propiedad.', answer: 'ob' }
        ],
        explanation: '¡Excelente! "Hacía mucho frío" y "Hay ruidos" son Unimembres (OU); las otras cuatro tienen Sujeto (expreso o tácito) y Predicado, así que son Bimembres (OB).'
      },
      {
        num: 20,
        type: 'classify',
        tag: 'Actividad 20 • "El mono que piensa"',
        prompt: 'En el texto "El mono que piensa", ¿cuáles oraciones son Unimembres y cuáles Bimembres?',
        subprompt: 'Además, repasá el análisis sintáctico: en "La vida era sencilla", [La vida] es Sujeto y [era sencilla] es Predicado.',
        hint: '"Claro.", "Pensar." y "Se dice fácil." (o preguntas sin verbo conjugado) son OU. Las que tienen un sujeto que realiza la acción son OB.',
        categories: [
          { id: 'ou', label: 'OU (Unimembre)' },
          { id: 'ob', label: 'OB (Bimembre)' }
        ],
        items: [
          { label: '[Claro.]', answer: 'ou' },
          { label: '[Pensar.]', answer: 'ou' },
          { label: '[¿Pero hace seis millones de años, un mono, recostado sobre una mullida rama?]', answer: 'ou' },
          { label: '[La vida era sencilla.]  →  Sujeto: "La vida" | Predicado: "era sencilla"', answer: 'ob' },
          { label: '[Los hombres piensan desde hace siglos.]  →  Sujeto: "Los hombres" | Predicado: "piensan..."', answer: 'ob' },
          { label: '[Allí arrancaba alguna fruta y comía.]  →  Sujeto tácito + Predicado verbal compuesto', answer: 'ob' }
        ],
        explanation: '¡Misión completada! Terminaste todo Lengua I dominando sustantivos, adjetivos, verbos, textos y análisis de oraciones.'
      }
    ]
  };
})();
