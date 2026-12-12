(function () {
  window.APP = window.APP || {};
  window.APP.subjects = window.APP.subjects || {};

  const I = window.APP.illustrations;

  window.APP.subjects.artistica = {
    id: 'artistica',
    title: 'Educación Artística I',
    subtitle: 'Profe Nélida Velásquez • 1° CB',
    emoji: '🎨',
    themeClass: 'theme-artistica',
    btnClass: 'btn-artistica',
    description: 'El arte, la línea, composición, espacio plástico, teoría del color, luz y sombra, volumen, perspectiva y relieve.',
    missions: [
      {
        id: 'art-m1',
        title: 'Misión 1: El Arte, la Línea y el Espacio',
        badge: 'Fundamentos Visuales',
        desc: 'Descubrí qué es el arte, cómo nace la línea según Kandinsky, los tipos de líneas, composición y espacio.',
        questions: [1, 2, 3, 4, 5, 6]
      },
      {
        id: 'art-m2',
        title: 'Misión 2: Laboratorio del Color',
        badge: 'Círculo Cromático',
        desc: 'Mezclá colores primarios, descubrí secundarios, terciarios, neutros, complementarios, cálidos y fríos.',
        questions: [7, 8, 9, 10, 11, 12]
      },
      {
        id: 'art-m3',
        title: 'Misión 3: Luz, Sombra y Volumen',
        badge: 'Tridimensión',
        desc: 'Explorá cómo la luz y la sombra crean profundidad y volumen en 3 dimensiones.',
        questions: [13, 14, 15]
      },
      {
        id: 'art-m4',
        title: 'Misión 4: Perspectiva y Relieve',
        badge: 'Profundidad en la Obra',
        desc: 'Ubicá la línea de horizonte, el punto de fuga y distinguí la técnica del relieve.',
        questions: [16, 17, 18, 19, 20]
      }
    ],
    guide: [
      { q: '1-2. ¿Qué es el arte y sus características?', a: 'Creación humana que expresa ideas, emociones y sentimientos de forma creativa y estética. Refleja la cultura e identidad (música, teatro, danza, literatura, cine, fotografía, escultura, tapiz, arte rupestre).' },
      { q: '3-4. La línea y líneas rectas', a: 'Según Kandinsky, es un punto en movimiento en el espacio. Puede ser recta, curva, horizontal, vertical, diagonal/oblicua, paralela, quebrada o mixta.' },
      { q: '5-6. Composición y espacio plástico', a: 'Composición: organización estructural voluntaria de unidades visuales (abstracta o figurativa). Espacio: sugiere profundidad; puede ser ambiguo (2 o más interpretaciones) o arquitectónico (habitable tridimensional).' },
      { q: '7-8. El color y sus características', a: 'Percepción visual que genera el cerebro cuando la luz llega a los ojos y activa las células llamadas conos (radiaciones cromáticas).' },
      { q: '9-12. Clasificación de colores', a: 'Primarios: puros (rojo, azul, amarillo). Secundarios: mezcla de dos primarios (naranja, verde, violeta). Terciarios: primario + secundario (tierras, ocres, ladrillo, verde oscuro). Neutros: blanco, negro y grises (y complementarios enfrentados restituyen luz blanca). Fríos: azules, celestes, verdes (retroceden, calma). Cálidos: rojos, naranjas, amarillos (avanzan, energía).' },
      { q: '13-15. Tridimensión, luz, sombra y volumen', a: 'Tridimensión: sensación de profundidad en el plano. Luz: espectro visible en la retina. Sombra: zona donde la luz no alcanza a tocar la superficie. Volumen: espacio ocupado en 3 dimensiones (ancho, largo/alto y profundidad).' },
      { q: '16-19. La perspectiva', a: 'Arte de representar objetos en una superficie tal como aparecen a la visión (desarrollada desde el Renacimiento). La línea de horizonte es el nivel de los ojos y el punto de fuga es donde convergen las líneas paralelas.' },
      { q: '20. El relieve', a: 'Técnica escultórica donde las figuras sobresalen de una superficie plana de fondo sin separarse del soporte.' }
    ],
    activities: [
      {
        num: 1,
        type: 'fill_blanks',
        tag: 'Pregunta 1 • ¿Qué es el arte?',
        prompt: 'Completá la definición de Arte',
        subprompt: 'Tocá las fichas para armar la respuesta.',
        hint: 'El arte nace de las personas para mostrar lo que piensan y sienten de forma bella.',
        segments: [
          'El arte es la ',
          { answer: 'creación humana' },
          ' que expresa ',
          { answer: 'ideas y emociones' },
          ', una forma de ver el mundo de manera diferente con un ',
          { answer: 'fin estético' },
          ' y bello.'
        ],
        distractors: ['fórmula matemática', 'regla mecánica'],
        explanation: '¡Muy bien! El arte es creación humana que expresa ideas, emociones y una mirada estética del mundo.'
      },
      {
        num: 2,
        type: 'multi_select',
        tag: 'Pregunta 2 • Características y Disciplinas',
        prompt: '¿Cuáles son características y expresiones del arte?',
        subprompt: 'Marcá todas las afirmaciones verdaderas según el apunte.',
        hint: 'Refleja la cultura de una época e incluye música, teatro, danza, cine, escultura, tapiz y arte rupestre.',
        options: [
          { text: 'Comunica y expresa sentimientos de manera creativa', emoji: '💬' },
          { text: 'Refleja la cultura de una época y la identidad de una comunidad', emoji: '🌍' },
          { text: 'Incluye música, teatro, danza, literatura, cine, fotografía, escultura, tapiz y arte rupestre', emoji: '🎭' },
          { text: 'Solo existe cuando se pinta con acuarelas sobre papel blanco', emoji: '❌' }
        ],
        correctIndices: [0, 1, 2],
        explanation: '¡Exacto! El arte abarca muchísimas disciplinas y comunica sentimientos, cultura e identidad.'
      },
      {
        num: 3,
        type: 'multiple_choice',
        tag: 'Pregunta 3 • ¿Qué es una línea?',
        prompt: 'Según el pintor Kandinsky, ¿qué es una línea?',
        subprompt: 'Elegí la definición correcta del apunte.',
        svg: I.lineasArte,
        hint: 'Imaginá un punto que estaba quieto y de repente empieza a caminar.',
        options: [
          { text: 'Es el producto de un punto en movimiento en el espacio (puede ser recta, curva, abstracta, quebrada...).', emoji: '✏️' },
          { text: 'Es únicamente la sombra negra debajo de un cubo.', emoji: '⬛' },
          { text: 'Es un color mezclado con agua.', emoji: '💧' }
        ],
        correct: 0,
        explanation: '¡Genial! Según Kandinsky, cuando el punto rompe su reposo y se mueve en el espacio, nace la línea.'
      },
      {
        num: 4,
        type: 'match_pairs',
        tag: 'Pregunta 4 • Líneas Rectas',
        prompt: '¿Cómo se caracteriza cada tipo de línea recta?',
        subprompt: 'Uní cada tipo de línea con su forma o dirección.',
        svg: I.lineasArte,
        hint: 'Horizontal = acostada como el horizonte. Vertical = parada. Diagonal/Oblicua = inclinada. Quebrada = en zigzag.',
        pairs: [
          { left: '➖ Horizontal', right: 'Va de izquierda a derecha, acostada y en calma (como el horizonte).' },
          { left: '⬆️ Vertical', right: 'Va de arriba hacia abajo, erguida y firme.' },
          { left: '📐 Diagonal / Oblicua', right: 'Está inclinada, da sensación de movimiento o dinamismo.' },
          { left: '⚡ Quebrada', right: 'Formada por segmentos rectos que cambian de dirección en picos.' }
        ],
        explanation: '¡Perfecto! También existen líneas paralelas (nunca se cruzan) y mixtas (combinan rectas y curvas).'
      },
      {
        num: 5,
        type: 'fill_blanks',
        tag: 'Pregunta 5 • Composición',
        prompt: '¿Qué es una composición en Artística?',
        subprompt: 'Completá la definición con las fichas visuales.',
        hint: 'Es cómo el artista decide acomodar los elementos dentro de su cuadro.',
        segments: [
          'Una composición es la ',
          { answer: 'organización estructural' },
          ' voluntaria de las ',
          { answer: 'unidades visuales' },
          ' en un ',
          { answer: 'campo visual' },
          '. Puede ser ',
          { answer: 'abstracta o figurativa' },
          '.'
        ],
        distractors: ['copia automática', 'mezcla líquida'],
        explanation: '¡Excelente! Componer es organizar voluntariamente las formas y colores en el campo visual.'
      },
      {
        num: 6,
        type: 'match_pairs',
        tag: 'Pregunta 6 • Espacio Plástico Visual',
        prompt: 'Uní cada tipo de espacio plástico visual con su descripción',
        subprompt: 'Tocá cada término y luego su definición.',
        hint: 'Ambiguo = se puede interpretar de dos o más maneras. Arquitectónico = espacio habitable en 3D.',
        pairs: [
          { left: '🌌 Espacio plástico', right: 'Sensación psicológica que sugiere profundidad, dirección, luz y sombra.' },
          { left: '👀 Espacio ambiguo', right: 'Fenómeno visual donde un mismo signo tiene dos o más interpretaciones.' },
          { left: '🏛️ Espacio arquitectónico', right: 'Espacio habitable tridimensional (interior o exterior) que incluye al hombre.' }
        ],
        explanation: '¡Muy bien! Así se distinguen el espacio plástico, el ambiguo y el arquitectónico.'
      },
      {
        num: 7,
        type: 'fill_blanks',
        tag: 'Pregunta 7 • ¿Qué es el color?',
        prompt: '¿Cómo percibimos el color? Completá el proceso visual',
        subprompt: 'Tocá las fichas para completar.',
        hint: 'Sin luz no vemos colores: entra por el ojo y activa células especiales.',
        segments: [
          'El color es la ',
          { answer: 'percepción visual' },
          ' que genera nuestro ',
          { answer: 'cerebro' },
          ' cuando la ',
          { answer: 'luz' },
          ' llega a los ojos y activa las células sensibles llamadas ',
          { answer: 'conos' },
          '.'
        ],
        distractors: ['músculos', 'oídos'],
        explanation: '¡Increíble! La luz rebota en los objetos, activa los conos del ojo y el cerebro interpreta el color.'
      },
      {
        num: 8,
        type: 'multiple_choice',
        tag: 'Pregunta 8 • Características del color',
        prompt: 'Según el apunte, ¿qué produce la sensación del color?',
        subprompt: 'Elegí la afirmación correcta.',
        hint: 'Los cuerpos reflejan radiaciones cromáticas hacia nuestros receptores visuales.',
        options: [
          { text: 'La acción de las radiaciones cromáticas reflejadas por los cuerpos sobre los receptores y centros cerebrales de la visión.', emoji: '🌈' },
          { text: 'El peso físico que tiene la pintura dentro del pomo.', emoji: '⚖️' },
          { text: 'El sonido que hace el pincel al tocar la hoja.', emoji: '🔊' }
        ],
        correct: 0,
        explanation: '¡Exacto! Además, en plástica los colores tienen características como tono/matiz, valor (claridad u oscuridad) y saturación (pureza).'
      },
      {
        num: 9,
        type: 'mix_colors',
        tag: 'Pregunta 9 • Primarios y Secundarios',
        prompt: '¡Laboratorio de Pintura! Mezclá dos colores primarios puros para crear los secundarios',
        subprompt: 'Los primarios (rojo, amarillo, azul) son puros. Tocá el color secundario que nace de cada mezcla.',
        hint: 'Rojo + Amarillo = Naranja. Azul + Amarillo = Verde. Rojo + Azul = Violeta.',
        mixes: [
          {
            aName: 'Rojo', aHex: '#ef4444',
            bName: 'Amarillo', bHex: '#facc15',
            choices: [
              { name: 'Naranja', hex: '#f97316' },
              { name: 'Verde', hex: '#22c55e' },
              { name: 'Violeta', hex: '#8b5cf6' }
            ],
            answerName: 'Naranja'
          },
          {
            aName: 'Azul', aHex: '#3b82f6',
            bName: 'Amarillo', bHex: '#facc15',
            choices: [
              { name: 'Naranja', hex: '#f97316' },
              { name: 'Verde', hex: '#22c55e' },
              { name: 'Violeta', hex: '#8b5cf6' }
            ],
            answerName: 'Verde'
          },
          {
            aName: 'Rojo', aHex: '#ef4444',
            bName: 'Azul', bHex: '#3b82f6',
            choices: [
              { name: 'Naranja', hex: '#f97316' },
              { name: 'Verde', hex: '#22c55e' },
              { name: 'Violeta', hex: '#8b5cf6' }
            ],
            answerName: 'Violeta'
          }
        ],
        explanation: '¡Artista total! Los colores primarios son puros, y los secundarios nacen al mezclar dos primarios.'
      },
      {
        num: 10,
        type: 'multiple_choice',
        tag: 'Pregunta 10 • Colores Terciarios',
        prompt: '¿Cómo se obtienen los colores TERCIARIOS y cuáles son?',
        subprompt: 'Elegí la respuesta correcta según el apunte.',
        hint: 'Aparecen al mezclar uno primario con uno secundario (como tonos tierra, ocre o ladrillo).',
        options: [
          { text: 'Son los llamados tierras, ocres, ladrillos y verde oscuro; nacen de mezclar un primario y un secundario.', emoji: '🍂' },
          { text: 'Son colores puros que no se pueden mezclar nunca.', emoji: '🔵' },
          { text: 'Son únicamente el blanco y el negro.', emoji: '🏁' }
        ],
        correct: 0,
        explanation: '¡Correcto! Los terciarios (tierras, ocres, ladrillo, verde oscuro) resultan de mezclar un color primario y un secundario.'
      },
      {
        num: 11,
        type: 'match_pairs',
        tag: 'Pregunta 11 • Neutros y Complementarios',
        prompt: 'Distinguí los colores NEUTROS de los COMPLEMENTARIOS',
        subprompt: 'Uní cada grupo con su característica correcta.',
        hint: 'Neutros = blanco, negro y grises (acromáticos). Complementarios = opuestos en el círculo cromático.',
        pairs: [
          { left: '⚪⚫ Colores Neutros', right: 'Blanco, negro y grises; no tienen saturación cromática pura y sirven para aclarar u oscurecer.' },
          { left: '🔄 Colores Complementarios', right: 'Se encuentran enfrentados en el círculo cromático y juntos restituyen la luz blanca.' }
        ],
        explanation: '¡Muy bien! Así diferenciás perfectamente neutros (blanco, negro, grises) de complementarios (opuestos en el círculo).'
      },
      {
        num: 12,
        type: 'classify',
        tag: 'Pregunta 12 • Cálidos vs Fríos',
        prompt: 'Separá los colores en 🔥 CÁLIDOS y ❄️ FRÍOS',
        subprompt: 'Según el apunte, los fríos retroceden y dan calma; los cálidos avanzan y transmiten energía o calor.',
        hint: 'Fuego/Sol = cálidos (rojo, naranja, amarillo). Agua/Hielo/Bosque = fríos (azul, celeste, verde).',
        categories: [
          { id: 'calido', label: '🔥 Cálidos (avanzan)', tone: 'warm' },
          { id: 'frio', label: '❄️ Fríos (retroceden)', tone: 'cool' }
        ],
        items: [
          { label: 'Rojo', colorDot: '#ef4444', answer: 'calido' },
          { label: 'Azul', colorDot: '#2563eb', answer: 'frio' },
          { label: 'Naranja', colorDot: '#f97316', answer: 'calido' },
          { label: 'Celeste', colorDot: '#38bdf8', answer: 'frio' },
          { label: 'Amarillo', colorDot: '#eab308', answer: 'calido' },
          { label: 'Verde', colorDot: '#16a34a', answer: 'frio' }
        ],
        explanation: '¡Genial! Los fríos (azules, celestes, verdes) retroceden y dan calma; los cálidos (rojos, naranjas, amarillos) avanzan y dan calor.'
      },
      {
        num: 13,
        type: 'multiple_choice',
        tag: 'Pregunta 13 • Tridimensión',
        prompt: '¿Qué es la TRIDIMENSIÓN en el arte?',
        subprompt: 'Elegí la definición del apunte.',
        hint: 'Hace que un dibujo sobre una hoja plana parezca tener profundidad real.',
        options: [
          { text: 'Es la sensación de profundidad en el plano, efecto del volumen y espacio de los objetos.', emoji: '🧊' },
          { text: 'Es dibujar solamente con tres lápices de colores.', emoji: '🖍️' },
          { text: 'Es doblar la hoja exactamente en tres partes.', emoji: '📄' }
        ],
        correct: 0,
        explanation: '¡Exacto! La tridimensión es la sensación de profundidad en el plano producida por el volumen y el espacio.'
      },
      {
        num: 14,
        type: 'fill_blanks',
        tag: 'Pregunta 14 • Luz y Sombra',
        prompt: 'Observá la esfera y completá cómo funcionan la LUZ y la SOMBRA',
        subprompt: 'Tocá las fichas para completar el texto.',
        svg: I.luzSombra,
        hint: 'El ojo capta el espectro visible de luz, y donde la luz no llega aparece la sombra.',
        segments: [
          'El ojo humano capta una franja llamada ',
          { answer: 'espectro visible' },
          ', que produce una impresión en la ',
          { answer: 'retina' },
          '. Cuando un objeto está iluminado, una zona queda más clara y donde la luz ',
          { answer: 'no alcanza a tocar' },
          ' la superficie aparece la ',
          { answer: 'sombra' },
          '.'
        ],
        distractors: ['sonido grave', 'perspectiva plana'],
        explanation: '¡Perfecto! Luz y sombra juntas logran que una figura plana parezca una esfera con volumen real.'
      },
      {
        num: 15,
        type: 'multi_select',
        tag: 'Pregunta 15 • El Volumen',
        prompt: '¿Qué es el volumen? Marcá las 3 dimensiones que lo forman y su definición',
        subprompt: 'Elegí todas las respuestas correctas.',
        svg: I.luzSombra,
        hint: 'Es el espacio que ocupa un cuerpo y tiene 3 medidas: ancho, largo/alto y profundidad.',
        options: [
          { text: 'Es el espacio que ocupa un cuerpo (estructura formal tridimensional)', emoji: '📦' },
          { text: 'Ancho', emoji: '↔️' },
          { text: 'Largo / Alto', emoji: '↕️' },
          { text: 'Profundidad', emoji: '↗️' },
          { text: 'Temperatura en grados', emoji: '🌡️' }
        ],
        correctIndices: [0, 1, 2, 3],
        explanation: '¡Excelente! El volumen es el espacio ocupado por un cuerpo resultado de sus tres dimensiones: ancho, largo/alto y profundidad.'
      },
      {
        num: 16,
        type: 'multiple_choice',
        tag: 'Pregunta 16 • La Perspectiva',
        prompt: '¿Qué es la PERSPECTIVA?',
        subprompt: 'Mirá el dibujo del camino y elegí la respuesta correcta.',
        svg: I.perspectiva,
        hint: 'Nos permite dibujar cosas lejanas más chiquitas y cosas cercanas más grandes.',
        options: [
          { text: 'El arte que enseña a representar objetos sobre una superficie tal como aparecen a la visión, haciendo converger paralelas.', emoji: '🛤️' },
          { text: 'Pintar todas las figuras del mismo tamaño sin importar la distancia.', emoji: '📏' },
          { text: 'Esculpir una estatua en piedra mármol.', emoji: '🗿' }
        ],
        correct: 0,
        explanation: '¡Exacto! La perspectiva organiza el espacio en una superficie para que parezca real a nuestra vista.'
      },
      {
        num: 17,
        type: 'multiple_choice',
        tag: 'Pregunta 17 • Historia de la Perspectiva',
        prompt: '¿Desde qué época histórica se estudia y dibuja con perspectiva geométrica/cónica?',
        subprompt: 'Elegí el período histórico correcto.',
        svg: I.perspectiva,
        hint: 'Es la famosa época de Leonardo da Vinci y Brunelleschi (siglo XV).',
        options: [
          { text: 'Desde el Renacimiento (siglo XV).', emoji: '🏛️' },
          { text: 'Desde el año 2020 únicamente.', emoji: '📱' },
          { text: 'Desde la Prehistoria en las cavernas.', emoji: '🪨' }
        ],
        correct: 0,
        explanation: '¡Muy bien! Aunque antes había intentos intuitivos, la perspectiva matemática/lineal se desarrolla desde el Renacimiento.'
      },
      {
        num: 18,
        type: 'multiple_choice',
        tag: 'Pregunta 18 • Punto de Fuga',
        prompt: 'Mirá el punto rojo en el diagrama: ¿qué es el PUNTO DE FUGA en un dibujo?',
        subprompt: 'Elegí la respuesta correcta.',
        svg: I.perspectiva,
        hint: 'Mirá qué pasa con los bordes del camino a medida que se alejan hacia el fondo.',
        options: [
          { text: 'Es el lugar sobre la línea de horizonte donde parecen encontrarse o converger las líneas paralelas que se alejan.', emoji: '🎯' },
          { text: 'Es la esquina inferior izquierda de la hoja.', emoji: '📐' },
          { text: 'Es el borrador que se usa cuando nos equivocamos.', emoji: '🧼' }
        ],
        correct: 0,
        explanation: '¡Exacto! En el punto de fuga convergen todas las líneas paralelas que se alejan en profundidad.'
      },
      {
        num: 19,
        type: 'fill_blanks',
        tag: 'Pregunta 19 • Línea de Horizonte',
        prompt: 'Completá qué es la LÍNEA DE HORIZONTE en la perspectiva',
        subprompt: 'Tocá las fichas observando la línea azul punteada del dibujo.',
        svg: I.perspectiva,
        hint: 'Cambia según la altura desde donde miramos la escena.',
        segments: [
          'La línea de horizonte es el ',
          { answer: 'nivel imaginario' },
          ' de los ',
          { answer: 'ojos del espectador' },
          '. Sobre esa línea se ubica el ',
          { answer: 'punto de fuga' },
          ' para crear sensación de ',
          { answer: 'profundidad' },
          ' en el espacio.'
        ],
        distractors: ['centro de la mesa', 'color primario'],
        explanation: '¡Brillante! La línea de horizonte marca la altura de los ojos del observador.'
      },
      {
        num: 20,
        type: 'multiple_choice',
        tag: 'Pregunta 20 • El Relieve',
        prompt: 'Observá la imagen: ¿qué es el RELIEVE en una obra de arte?',
        subprompt: 'Elegí la definición correcta del apunte.',
        svg: I.relieveArte,
        hint: 'Como las monedas o tallados en una pared: las figuras salen hacia afuera pero siguen pegadas al fondo.',
        options: [
          { text: 'Una técnica escultórica donde las figuras sobresalen de una superficie plana de fondo sin separarse del soporte.', emoji: '🪙' },
          { text: 'Una pintura completamente plana sin nada que sobresalga.', emoji: '🖼️' },
          { text: 'Un tipo de canción rápida de tres instrumentos.', emoji: '🎶' }
        ],
        correct: 0,
        explanation: '¡Felicitaciones! Completaste las 20 actividades de Educación Artística I.'
      }
    ]
  };
})();
