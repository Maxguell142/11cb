(function () {
  window.APP = window.APP || {};

  const SUBJECT_IDS = ['lengua', 'carpinteria', 'artistica'];
  const QUESTION_TEXT = {
    lengua: [
      '¿Qué es un sustantivo?',
      '¿Cuáles son los sustantivos propios y cuáles los sustantivos comunes del texto "Vacaciones"?',
      '¿Cómo se clasifican los sustantivos del texto "Vacaciones"?',
      '¿Qué es un adjetivo?',
      '¿Qué adjetivos describen a una sierra de arco?',
      '¿Qué diferencia hay entre una descripción estática y una dinámica?',
      '¿Qué es un verbo?',
      '¿Cómo se clasifican las palabras según su conjugación verbal?',
      '¿Qué verbos completan la historia según las pistas de tiempo verbal?',
      '¿Cuáles son las características de un texto?',
      '¿Cuáles son las propiedades textuales y qué significa cada una?',
      '¿Qué escritos son textos y qué propiedad textual falla en cada uno?',
      '¿Qué es un texto expositivo-explicativo?',
      '¿Cuáles son los recursos explicativos vistos en clase?',
      '¿Por qué inventaron cabinas insonorizadas y la "jirafa" en el texto sobre el cine sonoro?',
      '¿Qué recurso explicativo se usa en cada parte del texto "El cine sonoro"?',
      '¿Cuál es el modo de organización de ideas del texto "El cine sonoro"?',
      '¿Qué es una oración?',
      '¿Cómo se distinguen las oraciones unimembres de las bimembres?',
      '¿Cuáles oraciones del texto "El mono que piensa" son unimembres y cuáles bimembres?'
    ],
    carpinteria: [
      '¿Qué es la madera?',
      '¿Cuáles son algunas propiedades de la madera?',
      '¿Qué diferencia hay entre maderas duras y blandas?',
      '¿Qué es la veta de la madera?',
      '¿Qué es un corte longitudinal?',
      '¿Qué es un corte transversal?',
      '¿Qué es un corte a favor o en contra de la veta?',
      '¿Qué es una herramienta?',
      '¿Para qué se utiliza el serrucho?',
      '¿Para qué se utiliza el martillo en carpintería?',
      '¿Para qué sirve el formón?',
      '¿Qué herramientas se utilizan para medir y marcar?',
      '¿Qué diferencia hay entre una herramienta manual y una máquina?',
      '¿Qué máquinas se pueden encontrar en un taller de carpintería?',
      '¿Para qué se utiliza la lijadora?',
      '¿Qué normas básicas de seguridad debemos respetar en el taller?',
      '¿Qué elementos de protección personal se pueden utilizar?',
      '¿Por qué es importante mantener limpio y ordenado el taller?',
      '¿Qué cuidados debemos tener al utilizar máquinas?',
      '¿Cómo debemos cuidar las herramientas de carpintería?'
    ],
    artistica: [
      '¿Qué es el arte?',
      '¿Cuáles son las características del arte?',
      '¿Qué es una línea y cuáles son algunas de sus formas?',
      '¿Cuántas líneas rectas hay y cómo se caracteriza cada una?',
      '¿Qué es una composición?',
      '¿Qué es un espacio plástico visual?',
      '¿Qué es el color?',
      '¿Cuáles son las características del color?',
      '¿Cuáles son los colores primarios y secundarios?',
      '¿Cuáles son los colores terciarios y cuáles son sus características?',
      '¿Cuáles son los colores neutros y cuáles son sus características?',
      '¿Cuáles son los colores cálidos y fríos?',
      '¿Qué es la tridimensión?',
      '¿Qué son la luz y la sombra en el dibujo?',
      '¿Qué es el volumen y cuáles son sus características?',
      '¿Qué es la perspectiva?',
      '¿Desde qué época se dibuja con perspectiva?',
      '¿Qué es un punto de fuga en un dibujo?',
      '¿Qué es la línea de horizonte en la perspectiva?',
      '¿Qué es el relieve en una obra de arte?'
    ]
  };

  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function labelFor(categories, id) {
    const category = categories.find((item) => item.id === id);
    return category ? category.label : id;
  }

  function referenceAnswer(activity) {
    if (activity.type === 'multiple_choice') {
      return activity.options[activity.correct].text;
    }
    if (activity.type === 'multi_select') {
      return activity.correctIndices.map((index) => activity.options[index].text).join('; ');
    }
    if (activity.type === 'fill_blanks') {
      return activity.segments.map((segment) => (
        typeof segment === 'string' ? segment : segment.answer
      )).join('');
    }
    if (activity.type === 'classify') {
      return activity.items.map((item) => (
        `${item.label}: ${labelFor(activity.categories, item.answer)}`
      )).join('; ');
    }
    if (activity.type === 'match_pairs') {
      return activity.pairs.map((pair) => `${pair.left}: ${pair.right}`).join('; ');
    }
    if (activity.type === 'highlight_words') {
      const grouped = {};
      activity.paragraphs.forEach((paragraph) => {
        const markedWords = /\[\[([^\]|]+)\|([^\]]+)\]\]/g;
        let match;
        while ((match = markedWords.exec(paragraph)) !== null) {
          if (!grouped[match[2]]) grouped[match[2]] = [];
          grouped[match[2]].push(match[1]);
        }
      });
      return activity.brushes
        .filter((brush) => brush.id !== 'clear' && grouped[brush.id])
        .map((brush) => `${brush.label}: ${grouped[brush.id].join(', ')}`)
        .join('; ');
    }
    if (activity.type === 'tag_segments') {
      return activity.segments.map((segment) => (
        `${segment.text}: ${labelFor(activity.tags, segment.answer)}`
      )).join('; ');
    }
    if (activity.type === 'mix_colors') {
      return activity.mixes.map((mix) => (
        `${mix.aName} + ${mix.bName}: ${mix.answerName}`
      )).join('; ');
    }
    return activity.explanation || '';
  }

  function questionContext(activity) {
    const sections = [];
    if (activity.options) {
      sections.push(`Opciones disponibles:\n${activity.options.map((option) => `- ${option.text}`).join('\n')}`);
    }
    if (activity.categories && activity.items) {
      sections.push(`Categorías: ${activity.categories.map((category) => category.label).join(', ')}\nElementos: ${activity.items.map((item) => item.label).join('; ')}`);
    }
    if (activity.pairs) {
      sections.push(`Elementos a relacionar: ${activity.pairs.map((pair) => pair.left).join('; ')}\nDescripciones disponibles: ${shuffle(activity.pairs.map((pair) => pair.right)).join('; ')}`);
    }
    if (activity.type === 'fill_blanks') {
      const template = activity.segments.map((segment) => (
        typeof segment === 'string' ? segment : '________'
      )).join('');
      sections.push(`Completá el texto: ${template}`);
    }
    if (activity.paragraphs) {
      const paragraphs = activity.paragraphs.map((paragraph) => (
        paragraph.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$1')
      ));
      sections.push(`Texto para analizar:\n${paragraphs.join('\n')}`);
    }
    if (activity.type === 'tag_segments') {
      sections.push(`Fragmentos: ${activity.segments.map((segment, index) => `${index + 1}) ${segment.text}`).join('\n')}\nRecursos: ${activity.tags.map((tag) => tag.label).join(', ')}`);
    }
    if (activity.type === 'mix_colors') {
      sections.push(`Mezclas: ${activity.mixes.map((mix) => `${mix.aName} + ${mix.bName} = ?`).join('; ')}`);
    }
    return sections.join('\n\n');
  }

  function toExamQuestion(subjectId, activity) {
    return {
      id: `${subjectId}-${activity.num}`,
      number: activity.num,
      tag: activity.tag,
      prompt: QUESTION_TEXT[subjectId][activity.num - 1],
      subprompt: activity.subprompt || '',
      context: questionContext(activity),
      referenceAnswer: referenceAnswer(activity),
      svg: activity.svg || ''
    };
  }

  function createExam(subjectId, count) {
    const subject = window.APP.subjects[subjectId];
    if (!subject || SUBJECT_IDS.indexOf(subjectId) === -1) {
      throw new Error('Elegí una de las materias disponibles para la prueba.');
    }
    if (!Number.isInteger(count) || count < 1 || count > subject.activities.length) {
      throw new Error('La cantidad de preguntas solicitada no es válida.');
    }
    return {
      subjectId,
      subjectTitle: subject.title,
      questions: shuffle(subject.activities).slice(0, count).map((activity) => toExamQuestion(subjectId, activity))
    };
  }

  window.APP.simExam = { SUBJECT_IDS, createExam };
})();
