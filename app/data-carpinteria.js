(function () {
  window.APP = window.APP || {};
  window.APP.subjects = window.APP.subjects || {};

  const I = window.APP.illustrations;

  window.APP.subjects.carpinteria = {
    id: 'carpinteria',
    title: 'Taller de Carpintería',
    subtitle: 'Escuela Técnica N° 3100 • 1° CB',
    emoji: '🪚',
    themeClass: 'theme-carpinteria',
    btnClass: 'btn-carpinteria',
    description: 'La madera, sus propiedades, tipos de corte, herramientas manuales, máquinas y seguridad en el taller en 4 misiones.',
    missions: [
      {
        id: 'car-m1',
        title: 'Misión 1: El Mundo de la Madera',
        badge: 'Materiales y Veta',
        desc: 'Descubrí qué es la madera, sus propiedades, maderas duras vs blandas y qué es la veta.',
        questions: [1, 2, 3, 4]
      },
      {
        id: 'car-m2',
        title: 'Misión 2: Cortes y Herramientas',
        badge: 'Cortes y Manuales',
        desc: 'Identificá cortes longitudinales y transversales, serrucho, martillo y formón.',
        questions: [5, 6, 7, 8, 9, 10, 11]
      },
      {
        id: 'car-m3',
        title: 'Misión 3: Medir, Marcar y Máquinas',
        badge: 'Precisión y Taller',
        desc: 'Armá la caja de medición, diferenciá herramientas manuales de máquinas y conocé la lijadora.',
        questions: [12, 13, 14, 15]
      },
      {
        id: 'car-m4',
        title: 'Misión 4: Seguridad Pro en el Taller',
        badge: 'Normas, EPP y Cuidados',
        desc: 'Equipate con los elementos de protección y aprendé a cuidar máquinas y herramientas.',
        questions: [16, 17, 18, 19, 20]
      }
    ],
    guide: [
      { q: '1. ¿Qué es la madera?', a: 'Material natural obtenido del tronco y ramas de los árboles. Sirve para fabricar muebles, puertas, ventanas y muchos objetos.' },
      { q: '2. Propiedades de la madera', a: 'Relativamente liviana, se puede cortar y trabajar con herramientas, tiene distintos colores y texturas, y es resistente y durable si se cuida.' },
      { q: '3. Maderas duras vs blandas', a: 'Duras: más densas y resistentes. Blandas: más livianas y fáciles de trabajar. No depende solo de que el árbol tenga hojas o no.' },
      { q: '4. ¿Qué es la veta?', a: 'Es el dibujo o las líneas en la superficie de la madera, formadas por cómo crecen sus fibras.' },
      { q: '5-7. Cortes: longitudinal, transversal y veta', a: 'Longitudinal: sigue el largo de la pieza y las fibras. Transversal: atraviesa el ancho o espesor. A favor de la veta da un acabado más limpio.' },
      { q: '8-12. Herramientas manuales', a: 'Serrucho: corta manualmente con hoja dentada. Martillo: clava/retira clavos y da golpes controlados. Formón: quita pequeñas partes, rebajes y encastres. Medir y marcar: cinta métrica, regla, escuadra y lápiz de carpintero.' },
      { q: '13-15. Máquinas del taller', a: 'Manual usa fuerza humana; máquina usa mecanismo o energía y trabaja más rápido. Ejemplos: taladro, lijadora (alisa y quita asperezas), sierra circular, caladora.' },
      { q: '16-20. Seguridad y cuidado', a: 'Seguir al docente, taller limpio y ordenado (evita tropiezos y accidentes), usar EPP (gafas, protección auditiva, calzado cerrado, ropa sin partes sueltas), desconectar máquinas antes de ajustar y guardar herramientas limpias en su lugar.' }
    ],
    activities: [
      {
        num: 1,
        type: 'fill_blanks',
        tag: 'Pregunta 1 • La Madera',
        prompt: '¿Qué es la madera? Completá la definición visual',
        subprompt: 'Tocá las fichas para llenar los espacios.',
        hint: 'Viene de los árboles y se usa para construir cosas de la casa.',
        segments: [
          'La madera es un ',
          { answer: 'material natural' },
          ' que se obtiene del ',
          { answer: 'tronco y las ramas' },
          ' de los árboles. Se utiliza para fabricar ',
          { answer: 'muebles' },
          ', puertas, ventanas y muchos otros objetos.'
        ],
        distractors: ['plástico sintético', 'vidrio fundido'],
        explanation: '¡Exacto! Es un material natural del tronco y ramas de los árboles.'
      },
      {
        num: 2,
        type: 'multi_select',
        tag: 'Pregunta 2 • Propiedades',
        prompt: 'Marcá todas las propiedades reales de la madera',
        subprompt: 'Tocá las 4 características verdaderas y dejá afuera las falsas.',
        hint: 'Pensá cómo se siente la madera al levantarla, cortarla, mirarla y cuidarla.',
        options: [
          { text: 'Es relativamente liviana', emoji: '🪶' },
          { text: 'Se puede cortar y trabajar con herramientas', emoji: '🪚' },
          { text: 'Es totalmente transparente como el vidrio', emoji: '🪟' },
          { text: 'Tiene distintos colores y texturas', emoji: '🪵' },
          { text: 'Puede ser resistente y durable si se la cuida', emoji: '🛡️' },
          { text: 'Atrae imanes como el hierro', emoji: '🧲' }
        ],
        correctIndices: [0, 1, 3, 4],
        explanation: '¡Muy bien! La madera es liviana, trabajable, tiene variados colores/texturas y es resistente y durable.'
      },
      {
        num: 3,
        type: 'classify',
        tag: 'Pregunta 3 • Maderas Duras vs Blandas',
        prompt: '¿Qué caracteriza a las maderas duras y a las blandas?',
        subprompt: 'Clasificá cada característica en la columna correcta.',
        hint: 'Duras = más densidad y resistencia. Blandas = más livianas y fáciles de trabajar.',
        categories: [
          { id: 'dura', label: '🌳 Maderas Duras' },
          { id: 'blanda', label: '🌲 Maderas Blandas' }
        ],
        items: [
          { label: 'Suelen ser más densas y resistentes', answer: 'dura' },
          { label: 'Suelen ser más livianas', answer: 'blanda' },
          { label: 'Son más fáciles de trabajar y cortar', answer: 'blanda' },
          { label: 'Requieren mayor esfuerzo al trabajar por su dureza', answer: 'dura' }
        ],
        explanation: '¡Genial! Y recordá un dato clave del apunte: esta clasificación no depende solamente de que el árbol tenga hojas o no.'
      },
      {
        num: 4,
        type: 'multiple_choice',
        tag: 'Pregunta 4 • La Veta',
        prompt: 'Observá la imagen: ¿qué es la VETA de la madera?',
        subprompt: 'Elegí la definición correcta.',
        svg: I.vetaMadera,
        hint: 'Mirá las líneas curvas que dibujan el patrón de la tabla.',
        options: [
          { text: 'Es el dibujo o las líneas en la superficie de la madera, formadas por cómo crecen sus fibras.', emoji: '🪵' },
          { text: 'Es el tornillo metálico que se usa para unir dos tablas.', emoji: '🔩' },
          { text: 'Es el barniz brillante que se aplica al final del trabajo.', emoji: '🖌️' }
        ],
        correct: 0,
        explanation: '¡Perfecto! La veta es ese dibujo o líneas naturales formadas por el crecimiento de las fibras.'
      },
      {
        num: 5,
        type: 'multiple_choice',
        tag: 'Pregunta 5 • Corte Longitudinal',
        prompt: 'Mirá el diagrama de arriba: ¿cuál es el CORTE LONGITUDINAL?',
        subprompt: 'Prestá atención a la dirección del corte respecto a las fibras.',
        svg: I.cortesMadera,
        hint: 'Longitudinal viene de "longitud" (el largo de la pieza).',
        options: [
          { text: 'Corte A: se realiza siguiendo el largo de la pieza y generalmente la dirección de sus fibras.', emoji: '🟥' },
          { text: 'Corte B: se realiza atravesando el ancho de un lado al otro.', emoji: '🟦' },
          { text: 'Es lijar la superficie en círculos pequeños.', emoji: '🔄' }
        ],
        correct: 0,
        explanation: '¡Exacto! El corte longitudinal sigue el largo de la pieza y la dirección de las fibras.'
      },
      {
        num: 6,
        type: 'fill_blanks',
        tag: 'Pregunta 6 • Corte Transversal',
        prompt: 'Completá cómo es el CORTE TRANSVERSAL (Corte B)',
        subprompt: 'Tocá las palabras para completar la idea.',
        svg: I.cortesMadera,
        hint: 'Cruza la madera de un costado al otro.',
        segments: [
          'El corte transversal es el corte que se realiza ',
          { answer: 'atravesando' },
          ' la pieza, es decir, de un lado al otro de su ',
          { answer: 'ancho o espesor' },
          '.'
        ],
        distractors: ['siguiendo el largo', 'pintando'],
        explanation: '¡Muy bien! El corte transversal atraviesa la pieza de un lado al otro de su ancho o espesor.'
      },
      {
        num: 7,
        type: 'multiple_choice',
        tag: 'Pregunta 7 • A favor o en contra de la veta',
        prompt: '¿Qué diferencia hay entre trabajar a favor o en contra de la veta?',
        subprompt: 'Elegí la afirmación correcta.',
        hint: 'Imaginá peinar el pelo en su dirección natural versus a contrapelo.',
        options: [
          { text: 'Trabajar en contra de la veta siempre deja la madera brillante como espejo.', emoji: '🪞' },
          { text: 'Trabajar a favor de la veta (siguiendo las fibras) suele producir un acabado más limpio.', emoji: '✨' },
          { text: 'No cambia nada, el acabado es exactamente igual.', emoji: '🤷' }
        ],
        correct: 1,
        explanation: '¡Correcto! Trabajar a favor de la veta (siguiendo la dirección de las fibras) da un acabado mucho más limpio.'
      },
      {
        num: 8,
        type: 'fill_blanks',
        tag: 'Pregunta 8 • ¿Qué es una herramienta?',
        prompt: 'Armá la definición de Herramienta',
        subprompt: 'Tocá las fichas para completar.',
        hint: 'Son los objetos que usamos con nuestras manos en el taller.',
        segments: [
          'Una herramienta es un objeto que se utiliza para realizar un ',
          { answer: 'trabajo manual' },
          ', como medir, ',
          { answer: 'marcar' },
          ', cortar, sujetar o ',
          { answer: 'lijar' },
          ' la madera.'
        ],
        distractors: ['cocinar', 'navegar'],
        explanation: '¡Exacto! Nos permiten medir, marcar, cortar, sujetar o lijar en trabajos manuales.'
      },
      {
        num: 9,
        type: 'multiple_choice',
        tag: 'Pregunta 9 • El Serrucho',
        prompt: '¿Para qué se utiliza el serrucho?',
        subprompt: 'Observá las herramientas y elegí la función correcta del serrucho.',
        svg: I.herramientasCarp,
        hint: 'Tiene una hoja metálica con dientes filosos.',
        options: [
          { text: 'Para clavar y sacar clavos de la madera.', emoji: '🔨' },
          { text: 'Para cortar madera manualmente usando su hoja dentada.', emoji: '🪚' },
          { text: 'Para medir ángulos rectos de 90 grados.', emoji: '📐' }
        ],
        correct: 1,
        explanation: '¡Perfecto! El serrucho corta madera manualmente gracias a su hoja dentada.'
      },
      {
        num: 10,
        type: 'multiple_choice',
        tag: 'Pregunta 10 • El Martillo',
        prompt: '¿Para qué se utiliza el martillo en carpintería?',
        subprompt: 'Elegí la respuesta correcta.',
        svg: I.herramientasCarp,
        hint: 'Sirve tanto para meter clavos como para sacarlos y dar golpes controlados.',
        options: [
          { text: 'Para alisar madera quitando astillas.', emoji: '📄' },
          { text: 'Principalmente para clavar y retirar clavos, y realizar golpes controlados.', emoji: '🔨' },
          { text: 'Para hacer agujeros giratorios con mecha.', emoji: '🔩' }
        ],
        correct: 1,
        explanation: '¡Bien! Clava y retira clavos, y permite dar golpes controlados sobre piezas adecuadas.'
      },
      {
        num: 11,
        type: 'multi_select',
        tag: 'Pregunta 11 • El Formón',
        prompt: '¿Para qué sirve el formón y cómo se usa?',
        subprompt: 'Marcá las 3 opciones verdaderas sobre el formón.',
        svg: I.herramientasCarp,
        hint: 'Es una herramienta con filo plano en la punta para tallar o hacer huecos precisos.',
        options: [
          { text: 'Quitar pequeñas partes de madera', emoji: '🪵' },
          { text: 'Hacer rebajes, encastres y trabajos de terminación', emoji: '🧩' },
          { text: 'Usarlo con cuidado y con el filo en buen estado', emoji: '⚠️' },
          { text: 'Cortar cables eléctricos conectados', emoji: '⚡' }
        ],
        correctIndices: [0, 1, 2],
        explanation: '¡Excelente! El formón sirve para rebajes, encastres y quitar pequeñas partes, siempre con cuidado y buen filo.'
      },
      {
        num: 12,
        type: 'multi_select',
        tag: 'Pregunta 12 • Medir y Marcar',
        prompt: '¡Armá la caja de medición! Elegí las 4 herramientas para MEDIR y MARCAR',
        subprompt: 'Tocá las herramientas que sirven para medir y señalar dónde cortar.',
        hint: 'Necesitás medir centímetros, controlar ángulos rectos y dibujar la línea sobre la madera.',
        options: [
          { text: 'Cinta métrica', emoji: '📏' },
          { text: 'Martillo', emoji: '🔨' },
          { text: 'Regla', emoji: '📐' },
          { text: 'Escuadra', emoji: '📐' },
          { text: 'Lápiz de carpintero', emoji: '✏️' },
          { text: 'Lijadora eléctrica', emoji: '🔌' }
        ],
        correctIndices: [0, 2, 3, 4],
        explanation: '¡Caja armada! Cinta métrica, regla, escuadra y lápiz de carpintero son las 4 herramientas para medir y marcar.'
      },
      {
        num: 13,
        type: 'match_pairs',
        tag: 'Pregunta 13 • Manual vs Máquina',
        prompt: 'Uní cada tipo con su característica principal',
        subprompt: 'Tocá un concepto de la izquierda y su descripción a la derecha.',
        hint: 'La herramienta manual usa la fuerza de tus brazos; la máquina usa electricidad o un mecanismo.',
        pairs: [
          { left: '💪 Herramienta manual', right: 'Se utiliza principalmente con la fuerza de la persona.' },
          { left: '⚡ Máquina de taller', right: 'Funciona con mecanismo o energía y trabaja con mayor rapidez.' }
        ],
        explanation: '¡Clarísimo! La diferencia está en la fuerza humana frente a un mecanismo/fuente de energía y velocidad.'
      },
      {
        num: 14,
        type: 'multi_select',
        tag: 'Pregunta 14 • Máquinas del Taller',
        prompt: '¿Qué máquinas se pueden encontrar en un taller de carpintería?',
        subprompt: 'Seleccioná las 4 máquinas reales del taller.',
        hint: 'Sirven para perforar, alisar o cortar madera con energía.',
        options: [
          { text: 'Taladro', emoji: '🔩' },
          { text: 'Lijadora', emoji: '✨' },
          { text: 'Microondas', emoji: '🍲' },
          { text: 'Sierra circular', emoji: '⭕' },
          { text: 'Caladora', emoji: '〰️' },
          { text: 'Licuadora', emoji: '🥤' }
        ],
        correctIndices: [0, 1, 3, 4],
        explanation: '¡Exacto! Taladro, lijadora, sierra circular y caladora son máquinas típicas para cortar, perforar o alisar madera.'
      },
      {
        num: 15,
        type: 'fill_blanks',
        tag: 'Pregunta 15 • La Lijadora',
        prompt: '¿Para qué se utiliza la lijadora? Completá la oración',
        subprompt: 'Tocá las fichas para armar la respuesta.',
        hint: 'Deja la tabla suave y lista para darle color o brillo.',
        segments: [
          'La lijadora se utiliza para ',
          { answer: 'alisar superficies' },
          ' de madera y quitar ',
          { answer: 'asperezas' },
          '. También ayuda a preparar la pieza para ',
          { answer: 'pintarla o barnizarla' },
          '.'
        ],
        distractors: ['romper clavos', 'hacer encastres'],
        explanation: '¡Genial! La lijadora alisa, saca asperezas y deja la madera lista para pintar o barnizar.'
      },
      {
        num: 16,
        type: 'classify',
        tag: 'Pregunta 16 • Normas de Seguridad',
        prompt: '¿Qué acciones son SEGURAS y cuáles son PELIGROSAS en el taller?',
        subprompt: 'Clasificá cada conducta en el taller.',
        hint: 'En el taller nunca se juega ni se usan máquinas sin permiso del profe.',
        categories: [
          { id: 'segura', label: '✅ Norma Correcta' },
          { id: 'peligro', label: '🚫 Conducta Peligrosa' }
        ],
        items: [
          { label: 'Seguir las indicaciones del docente', answer: 'segura' },
          { label: 'Jugar o correr entre los bancos de trabajo', answer: 'peligro' },
          { label: 'Usar una máquina sin autorización del profesor', answer: 'peligro' },
          { label: 'Mantener el lugar ordenado y usar bien cada herramienta', answer: 'segura' }
        ],
        explanation: '¡Seguridad ante todo! Seguir al docente, mantener el orden, no jugar y pedir autorización evitan accidentes.'
      },
      {
        num: 17,
        type: 'multi_select',
        tag: 'Pregunta 17 • Elementos de Protección (EPP)',
        prompt: '¡Equipá al carpintero! Marcá los elementos de protección personal correctos',
        subprompt: 'Tocá todo lo que SÍ protege en el taller.',
        hint: 'Cuidá tus ojos, tus oídos, tus pies y evitá ropa suelta que pueda engancharse.',
        options: [
          { text: 'Gafas de seguridad', emoji: '🥽' },
          { text: 'Protección auditiva', emoji: '🎧' },
          { text: 'Ojotas abiertas', emoji: '🩴' },
          { text: 'Calzado cerrado', emoji: '🥾' },
          { text: 'Ropa adecuada sin partes sueltas', emoji: '🦺' },
          { text: 'Bufanda larga colgando', emoji: '🧣' }
        ],
        correctIndices: [0, 1, 3, 4],
        explanation: '¡Bien equipado! Gafas, protección auditiva, calzado cerrado y ropa sin partes sueltas son clave.'
      },
      {
        num: 18,
        type: 'multiple_choice',
        tag: 'Pregunta 18 • Orden y Limpieza',
        prompt: '¿Por qué es importante mantener limpio y ordenado el taller?',
        subprompt: 'Elegí la opción más completa.',
        hint: 'Pensá qué pasa si dejás cables, aserrín o herramientas tiradas en el piso.',
        options: [
          { text: 'Solo para que se vea lindo en las fotos.', emoji: '📸' },
          { text: 'Porque evita tropiezos, caídas y accidentes, permite encontrar herramientas y facilita el trabajo.', emoji: '🧹' },
          { text: 'Porque así la madera seca más rápido.', emoji: '💨' }
        ],
        correct: 1,
        explanation: '¡Exacto! Un taller limpio y ordenado previene accidentes y hace mucho más fácil trabajar.'
      },
      {
        num: 19,
        type: 'multi_select',
        tag: 'Pregunta 19 • Cuidados con Máquinas',
        prompt: 'Marcá los 4 cuidados obligatorios al utilizar máquinas',
        subprompt: 'Elegí las reglas reales de seguridad con máquinas.',
        hint: 'Antes de cambiar una mecha o ajustar algo, ¿qué hay que hacer con el enchufe?',
        options: [
          { text: 'Usarlas solo con autorización y capacitación', emoji: '🎓' },
          { text: 'Respetar las protecciones de la máquina', emoji: '🛡️' },
          { text: 'Mantener las manos alejadas de las partes móviles', emoji: '✋' },
          { text: 'Desconectarlas antes de hacer ajustes o cambiar accesorios', emoji: '🔌' },
          { text: 'Cambiar accesorios mientras la máquina sigue encendida', emoji: '❌' }
        ],
        correctIndices: [0, 1, 2, 3],
        explanation: '¡10 puntos! Nunca se ajusta o cambia un accesorio con la máquina conectada.'
      },
      {
        num: 20,
        type: 'match_pairs',
        tag: 'Pregunta 20 • Cuidado de Herramientas',
        prompt: '¿Cómo debemos cuidar las herramientas de carpintería?',
        subprompt: 'Uní cada acción con su motivo.',
        hint: 'Cada herramienta tiene un uso específico, debe quedar limpia, en su lugar y en buen estado.',
        pairs: [
          { left: '🎯 Usar para su función', right: 'No usar un formón como destornillador o palanca.' },
          { left: '🧽 Mantenerlas limpias', right: 'Quitar aserrín y cuidar el filo para que duren más.' },
          { left: '🧰 Guardarlas en su lugar', right: 'Para encontrarlas rápido y evitar golpes o pérdidas.' },
          { left: '📢 Avisar si está dañada', right: 'Informar al docente para repararla y evitar accidentes.' }
        ],
        explanation: '¡Misión Carpintería completada! Ya dominás las 20 preguntas del Banco de Carpintería.'
      }
    ]
  };
})();
