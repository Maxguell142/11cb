(function () {
  window.APP = window.APP || {};

  const SUBJECT_ORDER = ['lengua', 'carpinteria', 'artistica'];

  const BADGES = [
    { id: 'first', icon: '🌟', title: 'Primer Paso', desc: 'Completaste tu primera actividad', check: (st) => Object.keys(st.completed || {}).length >= 1 },
    { id: 'streak5', icon: '🔥', title: 'En Llamas x5', desc: '5 aciertos seguidos sin error', check: (st) => (st.bestStreak || 0) >= 5 },
    { id: 'streak10', icon: '⚡', title: 'Imparable x10', desc: '10 aciertos seguidos', check: (st) => (st.bestStreak || 0) >= 10 },
    { id: 'lengua20', icon: '📚', title: 'Pro de Lengua', desc: 'Completaste las 20 actividades de Lengua I', check: (st) => countSubjectDone(st, 'lengua') === 20 },
    { id: 'carp20', icon: '🪚', title: 'Maestro del Taller', desc: 'Completaste las 20 actividades de Carpintería', check: (st) => countSubjectDone(st, 'carpinteria') === 20 },
    { id: 'art20', icon: '🎨', title: 'Artista Total', desc: 'Completaste las 20 actividades de Artística I', check: (st) => countSubjectDone(st, 'artistica') === 20 },
    { id: 'all60', icon: '👑', title: 'Leyenda de 1° CB', desc: '¡Completaste los 60 desafíos!', check: (st) => Object.keys(st.completed || {}).length >= 60 }
  ];

  const CHEERS = [
    '¡Sos un crack! Seguí así.',
    '¡Excelente! Tu cerebro está a full.',
    '¡De diez! Cada vez más rápido.',
    '¡Genial! Eso estuvo perfecto.',
    '¡Brillante! Sumaste XP y seguís en racha.'
  ];

  let state = emptyState();
  let cachedStudents = [];
  let selectedAvatar = '🚀';
  let nav = {
    view: 'login', // 'login' | 'home' | 'subject' | 'play' | 'celebrate'
    subjectId: null,
    missionId: null,
    queue: [],
    queueIdx: 0,
    sessionXp: 0,
    sessionCorrect: 0,
    sessionMistakes: [],
    sessionAiReport: null,
    sessionAiLoading: false,
    sessionAiError: null,
    sessionAiServerConfigured: null,
    sessionAiServerChecking: false,
    simExam: null,
    simExamAnswers: [],
    simExamResult: null,
    simExamSubmitting: false,
    simExamError: null,
    activityVersions: {},
    persistenceError: null
  };

  // Per-question transient UI state
  let qState = null;

  function emptyState() {
    return {
      id: null,
      name: '',
      avatar: '👤',
      xp: 0,
      streak: 0,
      bestStreak: 0,
      completed: {},
      attempts: {},
      muted: false
    };
  }

  function saveState() {
    if (state && state.id && window.APP.db) {
      return window.APP.db.saveStudent(state)
        .then((savedStudent) => {
          const studentToCache = savedStudent || state;
          const index = cachedStudents.findIndex((student) => student.id === studentToCache.id);
          if (index >= 0) cachedStudents[index] = studentToCache;
          else cachedStudents.push(studentToCache);
          if (nav.persistenceError) {
            nav.persistenceError = null;
            render();
          }
        })
        .catch((err) => {
          nav.persistenceError = err.message || 'No se pudo guardar el progreso.';
          render();
        });
    }
    return Promise.resolve();
  }

  async function refreshStudentCache() {
    if (window.APP.db) {
      cachedStudents = await window.APP.db.listStudents();
    }
  }

  function countSubjectDone(st, subjectId) {
    const subj = window.APP.subjects[subjectId];
    if (!subj) return 0;
    return subj.activities.filter((a) => st.completed[`${subjectId}-${a.num}`]).length;
  }

  function countMissionDone(subjectId, mission) {
    return mission.questions.filter((num) => state.completed[`${subjectId}-${num}`]).length;
  }

  function totalCompleted() {
    let total = 0;
    SUBJECT_ORDER.forEach((id) => { total += countSubjectDone(state, id); });
    return total;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function updateHUD() {
    document.getElementById('hud-student-avatar').textContent = state.id ? state.avatar : '👤';
    document.getElementById('hud-student-name').textContent = state.id ? state.name : 'Entrar';
    const actLbl = document.getElementById('hud-student-action');
    if (actLbl) actLbl.textContent = state.id ? '• Cambiar' : '';
    document.getElementById('hud-xp-val').textContent = state.xp;
    document.getElementById('hud-streak-val').textContent = state.streak;
    const unlockedCount = BADGES.filter((b) => b.check(state)).length;
    document.getElementById('hud-badges-val').textContent = `${unlockedCount}/${BADGES.length}`;
    const aiBadge = document.getElementById('hud-ai-badge');
    if (aiBadge) {
      const mCount = (nav.sessionMistakes || []).length || ((state.lastSessionMistakes || []).length);
      aiBadge.textContent = mCount > 0 ? `(${mCount})` : '';
    }
    window.APP.sound.setMuted(state.muted);
    document.getElementById('sound-icon').textContent = state.muted ? '🔇' : '🔊';
    document.getElementById('sound-label').textContent = state.muted ? 'Silencio' : 'Sonido';
  }

  function permutationCount(length) {
    let count = 1;
    for (let i = 2; i <= length; i++) {
      count = Math.min(120, count * i);
    }
    return count;
  }

  function permutationAt(items, index) {
    const remaining = items.slice();
    const result = [];
    let permutationIndex = index % permutationCount(remaining.length);

    while (remaining.length) {
      const blockSize = permutationCount(remaining.length - 1);
      const selectedIndex = Math.floor(permutationIndex / blockSize);
      permutationIndex %= blockSize;
      result.push(remaining.splice(selectedIndex, 1)[0]);
    }

    return result;
  }

  function selectVariantItems(items, count, version) {
    if (!items.length || count >= items.length) return items.slice();
    const start = version % items.length;
    return Array.from({ length: count }, (_, index) => items[(start + index) % items.length]);
  }

  function uniqueByText(items, excludedTexts) {
    const seen = new Set(excludedTexts || []);
    return items.filter((item) => {
      if (!item || !item.text || seen.has(item.text)) return false;
      seen.add(item.text);
      return true;
    });
  }

  function getWrongOptionPool(subjectId) {
    const subject = window.APP.subjects[subjectId];
    if (!subject) return [];
    return uniqueByText(subject.activities.flatMap((activity) => {
      if (activity.type === 'multiple_choice') {
        return activity.options.filter((_, index) => index !== activity.correct);
      }
      if (activity.type === 'multi_select') {
        return activity.options.filter((_, index) => !activity.correctIndices.includes(index));
      }
      return [];
    }));
  }

  function applyFillBlankTemplate(activity, subjectId, version) {
    const templates = window.APP.exerciseVariants &&
      window.APP.exerciseVariants.fillBlanks[`${subjectId}-${activity.num}`];
    if (!templates || !templates[version]) return;

    const answers = activity.segments.filter((segment) => typeof segment === 'object');
    activity.segments = templates[version].split(/(\{\d+\})/g).map((part) => {
      const placeholder = /^\{(\d+)\}$/.exec(part);
      if (!placeholder) return part;
      const answerIndex = Number(placeholder[1]);
      if (!answers[answerIndex]) {
        throw new Error(`Falta la respuesta ${answerIndex} en ${subjectId}-${activity.num}.`);
      }
      return { ...answers[answerIndex] };
    });
  }

  function contentVariantActivity(sourceActivity, version, subjectId) {
    const activity = JSON.parse(JSON.stringify(sourceActivity));
    const key = `${subjectId}-${activity.num}`;
    const subject = window.APP.subjects[subjectId];

    if (activity.type === 'multiple_choice') {
      const correctOption = activity.options[activity.correct];
      const wrongOptions = getWrongOptionPool(subjectId)
        .filter((option) => option.text !== correctOption.text);
      const alternateWrongOptions = selectVariantItems(wrongOptions, activity.options.length - 1, version);
      if (alternateWrongOptions.length === activity.options.length - 1) {
        activity.options = [correctOption].concat(alternateWrongOptions);
      }
      activity.options = permutationAt(activity.options, version);
      activity.correct = activity.options.indexOf(correctOption);
    } else if (activity.type === 'multi_select') {
      const correctOptions = activity.correctIndices.map((index) => activity.options[index]);
      const correctTexts = new Set(correctOptions.map((option) => option.text));
      const wrongOptions = getWrongOptionPool(subjectId)
        .filter((option) => !correctTexts.has(option.text));
      const alternateWrongOptions = selectVariantItems(
        wrongOptions,
        activity.options.length - correctOptions.length,
        version
      );
      if (alternateWrongOptions.length === activity.options.length - correctOptions.length) {
        activity.options = correctOptions.concat(alternateWrongOptions);
      }
      const correctTextSet = new Set(correctTexts);
      activity.options = permutationAt(activity.options, version);
      activity.correctIndices = activity.options
        .map((option, index) => correctTextSet.has(option.text) ? index : -1)
        .filter((index) => index !== -1);
    } else if (activity.type === 'fill_blanks') {
      applyFillBlankTemplate(activity, subjectId, version);
      const answers = activity.segments
        .filter((segment) => typeof segment === 'object')
        .map((segment) => segment.answer);
      const subjectDistractors = uniqueByText(
        subject.activities
          .filter((candidate) => candidate.type === 'fill_blanks')
          .flatMap((candidate) => (candidate.distractors || []).map((text) => ({ text }))),
        answers
      );
      const selectedDistractors = selectVariantItems(
        subjectDistractors,
        (activity.distractors || []).length,
        version
      );
      if (selectedDistractors.length === (activity.distractors || []).length) {
        activity.distractors = selectedDistractors.map((option) => option.text);
      }
    } else if (activity.type === 'highlight_words') {
      const targetTokens = [];
      activity.paragraphs.forEach((paragraph, paragraphIndex) => {
        const markedWords = /\[\[([^\]|]+)\|([^\]]+)\]\]/g;
        let match;
        while ((match = markedWords.exec(paragraph)) !== null) {
          targetTokens.push({
            paragraphIndex,
            wordIndex: targetTokens.length,
            text: match[1],
            tag: match[2]
          });
        }
      });
      const selectedTargets = new Set(
        selectVariantItems(targetTokens, Math.min(12, targetTokens.length), version)
          .map((target) => target.wordIndex)
      );
      let wordIndex = 0;
      activity.paragraphs = activity.paragraphs.map((paragraph) => (
        paragraph.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (marked, word, tag) => {
          const keepTarget = selectedTargets.has(wordIndex);
          wordIndex++;
          return keepTarget ? marked : word;
        })
      ));
      activity.minRequired = Math.min(12, targetTokens.length);
      const paragraphPermutations = permutationCount(activity.paragraphs.length);
      activity.paragraphs = permutationAt(activity.paragraphs, version);
      activity.brushes = permutationAt(
        activity.brushes,
        Math.floor(version / paragraphPermutations)
      );
    } else if (activity.type === 'classify') {
      const variants = window.APP.exerciseVariants &&
        window.APP.exerciseVariants.classify[key];
      if (variants) {
        activity.items = JSON.parse(JSON.stringify(variants[version]));
      } else if (activity.items.length > 2) {
        const itemCount = activity.items.length <= 4 && version === 4
          ? 2
          : activity.items.length - 1;
        activity.items = selectVariantItems(activity.items, itemCount, version);
      }
      activity.prompt = activity.prompt.replace(/\b\d+\b/g, String(activity.items.length));
      const itemPermutations = permutationCount(activity.items.length);
      const categoryPermutations = permutationCount(activity.categories.length);
      activity.items = permutationAt(activity.items, version);
      activity.categories = permutationAt(
        activity.categories,
        Math.floor(version / itemPermutations)
      );
      activity.variantLayout = Math.floor(
        version / (itemPermutations * categoryPermutations)
      ) % 2;
    } else if (activity.type === 'match_pairs') {
      const variants = window.APP.exerciseVariants &&
        window.APP.exerciseVariants.matchPairs[key];
      if (variants) {
        activity.pairs = JSON.parse(JSON.stringify(variants[version]));
      } else if (activity.pairs.length > 2) {
        const pairCount = activity.pairs.length <= 4 && version === 4
          ? 2
          : activity.pairs.length - 1;
        activity.pairs = selectVariantItems(activity.pairs, pairCount, version);
      }
      activity.prompt = activity.prompt.replace(/\b\d+\b/g, String(activity.pairs.length));
      const pairPermutations = permutationCount(activity.pairs.length);
      const rightOrder = Math.floor(version / pairPermutations) % pairPermutations;
      const reverseSides = Math.floor(version / (pairPermutations * pairPermutations)) % 2;
      activity.pairs = permutationAt(activity.pairs, version);
      if (reverseSides) {
        activity.pairs = activity.pairs.map((pair) => ({
          left: pair.right,
          right: pair.left
        }));
      }
      activity.variantRightOrder = rightOrder;
    } else if (activity.type === 'tag_segments') {
      const variants = window.APP.exerciseVariants &&
        window.APP.exerciseVariants.tagSegments[key];
      if (variants) {
        activity.segments = JSON.parse(JSON.stringify(variants[version]));
      } else if (activity.segments.length > 2) {
        activity.segments = selectVariantItems(
          activity.segments,
          activity.segments.length - 1,
          version
        );
      }
      const segmentPermutations = permutationCount(activity.segments.length);
      activity.segments = permutationAt(activity.segments, version);
      activity.tags = permutationAt(
        activity.tags,
        Math.floor(version / segmentPermutations)
      );
    } else if (activity.type === 'mix_colors') {
      const variants = window.APP.exerciseVariants &&
        window.APP.exerciseVariants.mixColors[key];
      if (variants) {
        const colorPalette = {
          Naranja: '#f97316',
          Verde: '#22c55e',
          Violeta: '#8b5cf6',
          'Rojo anaranjado': '#fb7185',
          'Azul verdoso': '#14b8a6',
          'Amarillo anaranjado': '#fb923c',
          'Amarillo verdoso': '#84cc16',
          'Azul violáceo': '#6366f1',
          'Rojo violáceo': '#c026d3'
        };
        activity.mixes = JSON.parse(JSON.stringify(variants[version])).map((mix) => {
          const isTertiary = !['Naranja', 'Verde', 'Violeta'].includes(mix.answerName);
          const choices = isTertiary
            ? Object.keys(colorPalette).filter((name) => !['Naranja', 'Verde', 'Violeta'].includes(name))
            : ['Naranja', 'Verde', 'Violeta'];
          return {
            ...mix,
            choices: permutationAt(
              choices.map((name) => ({ name, hex: colorPalette[name] })),
              version
            )
          };
        });
        activity.prompt = 'Explorá las mezclas y elegí el color que se forma en cada caso.';
        activity.subprompt = 'Las mezclas pueden combinar dos primarios o un primario con un secundario.';
        activity.hint = 'Los resultados dependen de los colores que combines. Pensá si el resultado es secundario o terciario.';
      }
      const mixPermutations = permutationCount(activity.mixes.length);
      activity.mixes = permutationAt(activity.mixes, version);
      activity.mixes.forEach((mix) => {
        mix.choices = permutationAt(
          mix.choices,
          Math.floor(version / mixPermutations)
        );
      });
    }

    return activity;
  }

  const EXERCISE_MODE_SEQUENCES = {
    multiple_choice: ['multiple_choice', 'multi_select', 'true_false', 'fill_blanks', 'classify'],
    multi_select: ['multi_select', 'multiple_choice', 'true_false', 'fill_blanks', 'classify'],
    fill_blanks: ['fill_blanks', 'multiple_choice', 'true_false', 'match_pairs', 'multi_select'],
    classify: ['classify', 'multiple_choice', 'true_false', 'fill_blanks', 'match_pairs'],
    match_pairs: ['match_pairs', 'multiple_choice', 'true_false', 'fill_blanks', 'classify'],
    highlight_words: ['highlight_words', 'multiple_choice', 'true_false', 'fill_blanks', 'classify'],
    tag_segments: ['tag_segments', 'multiple_choice', 'true_false', 'fill_blanks', 'match_pairs'],
    mix_colors: ['mix_colors', 'multiple_choice', 'true_false', 'fill_blanks', 'classify']
  };

  const EXERCISE_MODE_LABELS = {
    multiple_choice: 'Opción múltiple',
    multi_select: 'Selección múltiple',
    true_false: 'Verdadero o falso',
    fill_blanks: 'Completar',
    classify: 'Clasificación',
    match_pairs: 'Relacionar',
    highlight_words: 'Marcar palabras',
    tag_segments: 'Identificar recursos',
    mix_colors: 'Mezclar colores'
  };

  function activityFacts(activity) {
    if (activity.type === 'multiple_choice') {
      const correct = activity.options[activity.correct];
      return [{
        left: activity.prompt,
        answer: correct.text,
        distractors: activity.options
          .filter((_, index) => index !== activity.correct)
          .map((option) => option.text),
        questionPrompt: activity.prompt,
        clozePrefix: `La respuesta a «${activity.prompt}» es `,
        statementFor: (value) => `La respuesta a «${activity.prompt}» es «${value}».`,
        truth: true
      }];
    }

    if (activity.type === 'multi_select') {
      return activity.options.map((option, index) => ({
        left: option.text,
        answer: option.text,
        questionPrompt: activity.prompt,
        distractors: activity.options
          .filter((_, otherIndex) => otherIndex !== index)
          .map((other) => other.text),
        clozePrefix: 'Una afirmación correcta es ',
        statementFor: (value) => `La afirmación «${value}» es correcta.`,
        truth: activity.correctIndices.includes(index)
      }));
    }

    if (activity.type === 'fill_blanks') {
      const allAnswers = activity.segments
        .filter((segment) => typeof segment === 'object')
        .map((segment) => segment.answer);
      let blankIndex = 0;
      return activity.segments
        .filter((segment) => typeof segment === 'object')
        .map((segment) => {
          const currentIndex = blankIndex++;
          let partIndex = 0;
          const cloze = activity.segments.map((part) => {
            if (typeof part === 'string') return part;
            const text = partIndex === currentIndex ? '______' : part.answer;
            partIndex++;
            return text;
          }).join('');
          return {
            left: cloze,
            answer: segment.answer,
            distractors: distinctStrings([
              ...(activity.distractors || []),
              ...allAnswers.filter((answer) => answer !== segment.answer)
            ]),
            clue: segment.clue || '',
            clozePrefix: `${segment.clue ? `${segment.clue}: ` : ''}${cloze} → `,
            questionPrompt: `Elegí la ficha que completa el fragmento: ${cloze}`,
            statementFor: (value) => cloze.replace('______', value),
            truth: true
          };
        });
    }

    if (activity.type === 'classify') {
      return activity.items.map((item) => {
        const category = activity.categories.find((entry) => entry.id === item.answer);
        return {
          left: item.label,
          answer: category ? category.label : item.answer,
          categoryId: item.answer,
          categoryLabel: category ? category.label : item.answer,
          distractors: activity.categories
            .filter((entry) => entry.id !== item.answer)
            .map((entry) => entry.label),
          questionPrompt: `¿En qué categoría corresponde «${item.label}»?`,
          clozePrefix: `«${item.label}» se clasifica como `,
          statementFor: (value) => `«${item.label}» corresponde a «${value}».`,
          truth: true
        };
      });
    }

    if (activity.type === 'match_pairs') {
      return activity.pairs.map((pair) => ({
        left: pair.left,
        answer: pair.right,
        distractors: activity.pairs
          .filter((other) => other !== pair)
          .map((other) => other.right),
        questionPrompt: `¿Qué descripción corresponde a «${pair.left}»?`,
        clozePrefix: `«${pair.left}» se relaciona con `,
        statementFor: (value) => `«${pair.left}» se relaciona con «${value}».`,
        truth: true
      }));
    }

    if (activity.type === 'highlight_words') {
      const labels = new Map(activity.brushes.map((brush) => [brush.id, brush.label]));
      const facts = [];
      activity.paragraphs.forEach((paragraph) => {
        const markedWords = /\[\[([^\]|]+)\|([^\]]+)\]\]/g;
        let match;
        while ((match = markedWords.exec(paragraph)) !== null) {
          const word = match[1];
          const categoryId = match[2];
          facts.push({
            left: word,
            answer: labels.get(categoryId) || categoryId,
            categoryId,
            categoryLabel: labels.get(categoryId) || categoryId,
            distractors: activity.brushes
              .filter((brush) => brush.id !== categoryId && brush.id !== 'clear')
              .map((brush) => brush.label),
            questionPrompt: `¿Con qué pincel se marca «${word}»?`,
            clozePrefix: `«${word}» se marca con `,
            statementFor: (value) => `La palabra «${word}» se marca con «${value}».`,
            truth: true
          });
        }
      });
      return facts;
    }

    if (activity.type === 'tag_segments') {
      const labels = new Map(activity.tags.map((tag) => [tag.id, tag.label]));
      return activity.segments.map((segment) => ({
        left: segment.text,
        answer: labels.get(segment.answer) || segment.answer,
        categoryId: segment.answer,
        categoryLabel: labels.get(segment.answer) || segment.answer,
        distractors: activity.tags
          .filter((tag) => tag.id !== segment.answer)
          .map((tag) => tag.label),
        questionPrompt: `¿Qué recurso explicativo aparece en este fragmento?`,
        clozePrefix: `El fragmento «${segment.text}» usa el recurso `,
        statementFor: (value) => `El fragmento «${segment.text}» usa «${value}».`,
        truth: true
      }));
    }

    if (activity.type === 'mix_colors') {
      return activity.mixes.map((mix) => ({
        left: `${mix.aName} + ${mix.bName}`,
        answer: mix.answerName,
        distractors: mix.choices
          .filter((choice) => choice.name !== mix.answerName)
          .map((choice) => choice.name),
        questionPrompt: `¿Qué color se forma al mezclar ${mix.aName} y ${mix.bName}?`,
        clozePrefix: `${mix.aName} + ${mix.bName} = `,
        statementFor: (value) => `${mix.aName} + ${mix.bName} = ${value}.`,
        truth: true
      }));
    }

    return [];
  }

  function distinctStrings(values) {
    return Array.from(new Set(values.filter(Boolean)));
  }

  function makeModeActivity(activity, mode, version, subjectId) {
    if (mode === activity.type) return activity;
    const facts = activityFacts(activity);
    if (!facts.length) return activity;

    const base = {
      num: activity.num,
      tag: `${activity.tag} • ${EXERCISE_MODE_LABELS[mode]}`,
      hint: activity.hint || '',
      explanation: activity.explanation || '',
      svg: activity.svg || ''
    };

    if (mode === 'multiple_choice') {
      const fact = facts[version % facts.length];
      const wrongValues = distinctStrings([
        ...(fact.distractors || []),
        ...facts.filter((entry) => entry !== fact).map((entry) => entry.answer),
        ...getWrongOptionPool(subjectId).map((option) => option.text)
      ]).filter((value) => value !== fact.answer);
      const wrongOptions = selectVariantItems(
        wrongValues.map((text) => ({ text })),
        Math.min(3, wrongValues.length),
        version
      );
      const options = permutationAt(
        [{ text: fact.answer }].concat(wrongOptions),
        version
      );
      return {
        ...base,
        type: 'multiple_choice',
        prompt: fact.questionPrompt || `Elegí la respuesta correcta para «${fact.left}».`,
        subprompt: 'Elegí una sola respuesta.',
        options,
        correct: options.findIndex((option) => option.text === fact.answer)
      };
    }

    if (mode === 'multi_select') {
      let options;
      let correctTexts;
      let prompt;
      if (activity.type === 'multiple_choice') {
        const correct = activity.options[activity.correct];
        const secondCorrect = { text: `La respuesta correcta es: ${correct.text}` };
        const wrongOptions = activity.options.filter((_, index) => index !== activity.correct);
        options = [correct, secondCorrect].concat(wrongOptions);
        correctTexts = [correct.text, secondCorrect.text];
        prompt = `Marcá las dos formulaciones correctas sobre: ${activity.prompt}`;
      } else {
        const correctFacts = facts.filter((fact) => fact.truth !== false);
        const selectedFacts = selectVariantItems(correctFacts, Math.min(2, correctFacts.length), version);
        const statements = selectedFacts.map((fact) => fact.statementFor(fact.answer));
        const correctStatements = new Set(statements);
        const wrongStatements = [];
        facts.forEach((fact) => {
          if (wrongStatements.length >= 3) return;
          const wrongValue = (fact.distractors || []).find((value) => value !== fact.answer);
          if (wrongValue) wrongStatements.push(fact.statementFor(wrongValue));
        });
        options = statements.map((text) => ({ text })).concat(
          selectVariantItems(
            distinctStrings(wrongStatements.filter((text) => !correctStatements.has(text))).map((text) => ({ text })),
            Math.min(3, wrongStatements.length),
            version
          )
        );
        correctTexts = statements;
        prompt = 'Marcá todas las afirmaciones que expresan correctamente el contenido del ejercicio.';
      }
      options = permutationAt(options, version);
      return {
        ...base,
        type: 'multi_select',
        prompt,
        subprompt: 'Seleccioná todas las afirmaciones correctas.',
        options,
        correctIndices: options
          .map((option, index) => correctTexts.includes(option.text) ? index : -1)
          .filter((index) => index !== -1)
      };
    }

    if (mode === 'true_false') {
      const items = [];
      const seenStatements = new Set();
      const addItem = (statement, answer) => {
        const cleanStatement = String(statement || '').replace(/\s+/g, ' ').trim();
        if (!cleanStatement || seenStatements.has(cleanStatement)) return;
        seenStatements.add(cleanStatement);
        items.push({ statement: cleanStatement, answer });
      };
      const orderedFacts = permutationAt(facts, version);

      orderedFacts.forEach((fact) => {
        if (items.filter((item) => item.answer).length >= 2) return;
        addItem(fact.statementFor(fact.answer), true);
      });

      orderedFacts.forEach((fact) => {
        if (items.filter((item) => !item.answer).length >= 2) return;
        if (fact.truth !== undefined && activity.type === 'multi_select') {
          addItem(fact.statementFor(fact.answer), false);
          return;
        }
        const wrongValue = distinctStrings(fact.distractors || [])
          .find((value) => value !== fact.answer);
        if (wrongValue) addItem(fact.statementFor(wrongValue), false);
      });

      // For multi-select facts, keep their original truth flag instead of treating every
      // selected option as a false statement.
      if (activity.type === 'multi_select') {
        items.splice(0, items.length);
        seenStatements.clear();
        const trueFacts = orderedFacts.filter((fact) => fact.truth);
        const falseFacts = orderedFacts.filter((fact) => !fact.truth);
        trueFacts.slice(0, 2).forEach((fact) => {
          addItem(fact.statementFor(fact.answer), true);
        });
        falseFacts.slice(0, 2).forEach((fact) => {
          addItem(fact.statementFor(fact.answer), false);
        });
      }

      // Never leave a pair dominated by repeated text or an incomplete side.
      const finalItems = items.length >= 4
        ? items
        : items.filter((item, index) => (
          items.findIndex((candidate) => candidate.statement === item.statement) === index
        ));
      return {
        ...base,
        type: 'true_false',
        prompt: 'Leé cada afirmación y decidí si es verdadera o falsa.',
        subprompt: 'Clasificá todas las afirmaciones.',
        items: permutationAt(finalItems, version).slice(0, 4)
      };
    }

    if (mode === 'fill_blanks') {
      const selectedFacts = selectVariantItems(facts, Math.min(4, facts.length), version);
      const segments = [];
      selectedFacts.forEach((fact, index) => {
        if (index) segments.push('  •  ');
        segments.push(fact.clozePrefix || `${fact.left} → `);
        segments.push({ answer: fact.answer });
      });
      const wrongValues = distinctStrings([
        ...facts.flatMap((fact) => fact.distractors || []),
        ...getWrongOptionPool(subjectId).map((option) => option.text)
      ]).filter((value) => !selectedFacts.some((fact) => fact.answer === value));
      return {
        ...base,
        type: 'fill_blanks',
        prompt: activity.prompt || 'Completá las respuestas con las fichas.',
        subprompt: 'Completá la respuesta con las fichas; cada espacio evalúa una idea del tema.',
        segments,
        distractors: selectVariantItems(wrongValues, Math.min(3, wrongValues.length), version)
      };
    }

    if (mode === 'match_pairs') {
      const byAnswer = [];
      const seenAnswers = new Set();
      facts.forEach((fact) => {
        if (fact.answer && !seenAnswers.has(fact.answer)) {
          seenAnswers.add(fact.answer);
          byAnswer.push(fact);
        }
      });
      const selectedFacts = selectVariantItems(byAnswer, Math.min(6, byAnswer.length), version);
      if (selectedFacts.length < 2) return activity;
      return {
        ...base,
        type: 'match_pairs',
        prompt: 'Relacioná cada ejemplo con la respuesta que le corresponde.',
        subprompt: 'Uní cada elemento de la izquierda con su pareja.',
        pairs: selectedFacts.map((fact) => ({
          left: fact.left,
          right: fact.answer
        }))
      };
    }

    if (mode === 'classify') {
      if (activity.type === 'highlight_words' || activity.type === 'tag_segments') {
        const categorySource = activity.type === 'highlight_words' ? activity.brushes : activity.tags;
        const categories = categorySource
          .filter((category) => category.id !== 'clear')
          .map((category) => ({ id: category.id, label: category.label }));
        return {
          ...base,
          type: 'classify',
          prompt: 'Clasificá cada ejemplo según la categoría que le corresponde.',
          subprompt: 'Elegí una categoría para cada elemento.',
          categories,
          items: facts.map((fact) => ({ label: fact.left, answer: fact.categoryId }))
        };
      }

      if (activity.type === 'mix_colors') {
        const categories = [
          { id: 'secundario', label: 'Color secundario' },
          { id: 'terciario', label: 'Color terciario' }
        ];
        return {
          ...base,
          type: 'classify',
          prompt: 'Clasificá el resultado de cada mezcla.',
          subprompt: 'Decidí si el color resultante es secundario o terciario.',
          categories,
          items: activity.mixes.map((mix) => ({
            label: `${mix.aName} + ${mix.bName} = ${mix.answerName}`,
            answer: ['Naranja', 'Verde', 'Violeta'].includes(mix.answerName) ? 'secundario' : 'terciario'
          }))
        };
      }

      if (activity.type === 'multiple_choice' || activity.type === 'multi_select') {
        const correctTexts = activity.type === 'multiple_choice'
          ? new Set([activity.options[activity.correct].text])
          : new Set(activity.correctIndices.map((index) => activity.options[index].text));
        return {
          ...base,
          type: 'classify',
          prompt: 'Clasificá las opciones según respondan correctamente o no a la pregunta.',
          subprompt: activity.prompt,
          categories: [
            { id: 'correcta', label: '✅ Respuesta correcta' },
            { id: 'distractor', label: '❌ No corresponde' }
          ],
          items: activity.options.map((option) => ({
            label: option.text,
            answer: correctTexts.has(option.text) ? 'correcta' : 'distractor'
          }))
        };
      }

      const items = [];
      facts.forEach((fact) => {
        items.push({
          label: `${fact.left} → ${fact.answer}`,
          answer: 'correcta'
        });
        const wrongValue = (fact.distractors || []).find((value) => value !== fact.answer);
        if (wrongValue) {
          items.push({
            label: `${fact.left} → ${wrongValue}`,
            answer: 'incorrecta'
          });
        }
      });
      return {
        ...base,
        type: 'classify',
        prompt: 'Clasificá cada relación como correcta o incorrecta.',
        subprompt: 'Revisá el contenido de cada relación antes de elegir.',
        categories: [
          { id: 'correcta', label: '✅ Relación correcta' },
          { id: 'incorrecta', label: '❌ Relación incorrecta' }
        ],
        items: items.slice(0, 6)
      };
    }

    return activity;
  }

  function variantActivity(sourceActivity, version, subjectId) {
    // Keep the original mechanic for every activity. Converting an exercise into
    // another mechanic can combine unrelated facts and create false or repeated answers.
    return contentVariantActivity(sourceActivity, version, subjectId);
  }

  function nextActivityVersion(subjectId, activityNum) {
    const key = `${subjectId}-${activityNum}`;
    const history = nav.activityVersions[key] || { seen: [], last: null };
    const seen = history.seen.length < 5 ? history.seen : [];
    const available = [0, 1, 2, 3, 4].filter((version) => (
      !seen.includes(version) && version !== history.last
    ));
    const version = available[Math.floor(Math.random() * available.length)];
    nav.activityVersions[key] = { seen: seen.concat(version), last: version };
    return version;
  }

  function initQuestionState(sourceActivity, version) {
    const activity = variantActivity(sourceActivity, version, nav.subjectId);
    qState = {
      activity,
      version,
      checked: false,
      isCorrect: false,
      showHint: false,
      feedbackMsg: '',
      // mechanic specific
      selectedIndex: null,
      selectedIndices: new Set(),
      blankValues: [],
      wordBank: [],
      activeBlank: 0,
      activeBrush: activity.brushes ? activity.brushes[0].id : null,
      wordTags: {}, // tokenIdx -> brushId
      parsedTokens: [],
      classifyAnswers: {}, // itemIdx -> catId
      trueFalseAnswers: {},
      matchRightList: [],
      matchSelectedLeft: null,
      matchPairs: {}, // leftIdx -> rightIdx
      segmentTags: {}, // segIdx -> tagId
      mixAnswers: {} // mixIdx -> choiceName
    };

    if (activity.type === 'fill_blanks') {
      const blanks = activity.segments.filter((s) => typeof s === 'object');
      qState.blankValues = blanks.map(() => null);
      const answers = blanks.map((b) => b.answer);
      const bankItems = answers.concat(activity.distractors || []).map((text, idx) => ({
        id: `w-${idx}`,
        text,
        used: false
      }));
      qState.wordBank = permutationAt(bankItems, version);
    }

    if (activity.type === 'highlight_words') {
      const tokens = [];
      activity.paragraphs.forEach((para, pIdx) => {
        // Split preserving [[multi word|tag]] tokens or plain words
        const regex = /(\[\[[^\]]+\]\]|\S+)/g;
        let match;
        while ((match = regex.exec(para)) !== null) {
          const raw = match[1];
          if (raw.startsWith('[[')) {
            const inner = raw.slice(2, -2);
            const parts = inner.split('|');
            tokens.push({ idx: tokens.length, pIdx, text: parts[0], target: parts[1] });
          } else {
            tokens.push({ idx: tokens.length, pIdx, text: raw, target: null });
          }
        }
        tokens.push({ idx: tokens.length, pIdx, isBreak: true });
      });
      qState.parsedTokens = tokens;
    }

    if (activity.type === 'match_pairs') {
      qState.matchRightList = permutationAt(
        activity.pairs.map((p, idx) => ({ origIdx: idx, text: p.right })),
        activity.variantRightOrder
      );
    }
  }

  function startMission(subjectId, missionId, startQuestionNum) {
    const subj = window.APP.subjects[subjectId];
    const mission = subj.missions.find((m) => m.id === missionId);
    if (!subj || !mission) return;
    nav.view = 'play';
    nav.subjectId = subjectId;
    nav.missionId = missionId;
    nav.queue = mission.questions.slice();
    nav.queueIdx = startQuestionNum ? Math.max(0, nav.queue.indexOf(startQuestionNum)) : 0;
    nav.sessionXp = 0;
    nav.sessionCorrect = 0;
    nav.sessionMistakes = [];
    nav.sessionAiReport = null;
    nav.sessionAiLoading = false;
    nav.sessionAiError = null;
    const act = getCurrentActivity();
    initQuestionState(act, nextActivityVersion(subjectId, act.num));
    render();
  }

  function startChallenge(subjectId) {
    const subj = window.APP.subjects[subjectId];
    if (!subj) return;
    nav.view = 'play';
    nav.subjectId = subjectId;
    nav.missionId = 'challenge';
    nav.queue = shuffleArray(subj.activities.map((activity) => activity.num));
    nav.queueIdx = 0;
    nav.sessionXp = 0;
    nav.sessionCorrect = 0;
    nav.sessionMistakes = [];
    nav.sessionAiReport = null;
    nav.sessionAiLoading = false;
    nav.sessionAiError = null;
    nav.sessionAiServerConfigured = null;
    nav.sessionAiServerChecking = false;
    const act = getCurrentActivity();
    initQuestionState(act, nextActivityVersion(subjectId, act.num));
    render();
  }

  function getCurrentMission(subject) {
    if (nav.missionId === 'challenge') {
      return { title: `Desafío completo • ${nav.queue.length} preguntas` };
    }
    return subject.missions.find((mission) => mission.id === nav.missionId);
  }

  function getCurrentActivity() {
    const subj = window.APP.subjects[nav.subjectId];
    const num = nav.queue[nav.queueIdx];
    return subj.activities.find((a) => a.num === num);
  }

  function render() {
    updateHUD();
    const root = document.getElementById('app-root');
    if (nav.view === 'login' || !state.id) renderLogin(root);
    else if (nav.view === 'home') renderHome(root);
    else if (nav.view === 'subject') renderSubject(root);
    else if (nav.view === 'play') renderPlay(root);
    else if (nav.view === 'celebrate') renderCelebrate(root);
    else if (nav.view === 'sim-exam-setup') renderSimExamSetup(root);
    else if (nav.view === 'sim-exam') renderSimExam(root);
    else if (nav.view === 'sim-exam-results') renderSimExamResults(root);

    const notice = storageNoticeHtml();
    if (notice) root.insertAdjacentHTML('afterbegin', notice);
  }

  function storageNoticeHtml() {
    if (nav.persistenceError) {
      return `<div class="ai-note storage-notice" style="background:#fee2e2;border-color:#fca5a5;color:#7f1d1d">
        ⚠️ ${escapeHtml(nav.persistenceError)} No cierres esta página hasta confirmar que se guardó el progreso.
      </div>`;
    }

    const storage = window.APP.db && window.APP.db.getStorageStatus
      ? window.APP.db.getStorageStatus()
      : { mode: 'checking', message: '' };
    if (storage.mode === 'local') {
      return `<div class="ai-note storage-notice" style="background:#fff7ed;border-color:#fdba74;color:#9a3412">
        ⚠️ ${escapeHtml(storage.message)} En Vercel, configurá Supabase para compartir los perfiles entre dispositivos.
      </div>`;
    }
    if (storage.mode === 'cloud' && (nav.view === 'login' || nav.view === 'home')) {
      return `<div class="ai-note storage-notice" style="background:#eff6ff;border-color:#93c5fd;color:#1e3a8a">
        ☁️ Perfiles sincronizados. El acceso es solo por nombre; cualquiera que lo conozca puede abrir ese perfil.
      </div>`;
    }
    return '';
  }

  function renderLogin(root) {
    const avatars = window.APP.db ? window.APP.db.AVATARS : ['🚀', '🦊', '🐼', '🦁', '🐙', '⚡', '🎨', '🪚'];
    const savedHtml = cachedStudents.length > 0 ? `
      <div class="saved-students-box">
        <h3>👥 O elegí un alumno ya guardado:</h3>
        <div class="student-list">
          ${cachedStudents.map((st) => {
            const doneCount = Object.keys(st.completed || {}).length;
            return `
              <div class="student-card-row">
                <button class="student-row-main" data-pick-student="${escapeHtml(st.id)}">
                  <span class="student-row-avatar">${st.avatar || '🚀'}</span>
                  <span class="student-row-info">
                    <strong>${escapeHtml(st.name)}</strong>
                    <small>⭐ ${st.xp || 0} XP • ${doneCount}/60 desafíos</small>
                  </span>
                </button>
                <button class="btn btn-primary" style="padding:8px 14px;font-size:0.9rem" data-pick-student="${escapeHtml(st.id)}">
                  Entrar ➔
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    root.innerHTML = `
      <div class="login-shell">
        <div class="login-card">
          <div style="font-size:3rem;margin-bottom:8px">${selectedAvatar}</div>
          <h1>¡Hola! ¿Cómo te llamás? 👋</h1>
          <p>
            Poné tu nombre para que la página guarde tus puntos, medallas y misiones completadas automáticamente.
          </p>
          <form id="login-form" class="login-form">
            <input
              id="student-name-input"
              class="name-input"
              type="text"
              maxlength="28"
              placeholder="Escribí tu nombre (ej: Mateo)"
              autocomplete="off"
              required
            />
            <div>
              <div style="font-weight:800;font-size:0.9rem;color:var(--text-muted);margin-bottom:8px">
                Elegí tu personaje:
              </div>
              <div class="avatar-picker">
                ${avatars.map((av) => `
                  <button type="button" class="avatar-opt ${selectedAvatar === av ? 'active' : ''}" data-avatar="${av}">
                    ${av}
                  </button>
                `).join('')}
              </div>
            </div>
            <button type="submit" class="btn btn-ok" style="font-size:1.1rem;padding:14px">
              🚀 ¡Empezar a Jugar!
            </button>
          </form>
          ${savedHtml}
        </div>
      </div>
    `;

    root.querySelectorAll('[data-avatar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.APP.sound.click();
        selectedAvatar = btn.dataset.avatar;
        renderLogin(root);
      });
    });

    const form = document.getElementById('login-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('student-name-input');
      const nameVal = input.value.trim();
      if (!nameVal) return;
      window.APP.sound.success();
      try {
        state = await window.APP.db.loginOrCreate(nameVal, selectedAvatar);
        if (!state) throw new Error('Ingresá un nombre válido de hasta 28 caracteres.');
        await refreshStudentCache();
        nav.persistenceError = null;
        nav.view = 'home';
        render();
      } catch (err) {
        nav.persistenceError = err.message || 'No se pudo iniciar sesión.';
        render();
      }
    });

    root.querySelectorAll('[data-pick-student]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        window.APP.sound.click();
        try {
          const picked = await window.APP.db.getStudent(btn.dataset.pickStudent);
          if (picked) {
            window.APP.db.setLastStudentId(picked.id);
            state = picked;
            nav.persistenceError = null;
            nav.view = 'home';
            render();
          }
        } catch (err) {
          nav.persistenceError = err.message || 'No se pudo abrir el perfil.';
          render();
        }
      });
    });
  }

  function renderHome(root) {
    const done = totalCompleted();
    const pct = Math.round((done / 60) * 100);

    const cardsHtml = SUBJECT_ORDER.map((id) => {
      const s = window.APP.subjects[id];
      const sDone = countSubjectDone(state, id);
      const sPct = Math.round((sDone / s.activities.length) * 100);
      return `
        <article class="subject-card ${s.themeClass}">
          <div class="subject-head">
            <div class="subject-icon">${s.emoji}</div>
            <div>
              <h2>${s.title}</h2>
              <small>${s.subtitle}</small>
            </div>
          </div>
          <p class="subject-desc">${s.description}</p>
          <div class="subject-stats">
            <span>Progreso: ${sDone} / ${s.activities.length}</span>
            <span>${sPct}%</span>
          </div>
          <div class="progress-track dark">
            <div class="progress-fill" style="width:${sPct}%"></div>
          </div>
          <div class="subject-actions">
            <button class="btn ${s.btnClass} btn-grow" data-open-subject="${s.id}">
              🎮 Jugar Misiones
            </button>
            <button class="btn btn-soft" data-open-guide="${s.id}" title="Ver guía rápida de repaso">
              📖 Guía
            </button>
          </div>
        </article>
      `;
    }).join('');

    root.innerHTML = `
      <section class="hero-banner">
        <div class="hero-copy">
          <h1>¡Hola, ${escapeHtml(state.name)}! ${state.avatar || '🚀'}</h1>
          <p>
            Elegí una materia, completá misiones cortitas a tu ritmo, sumá puntos XP y desbloqueá medallas.
            Todo tu progreso se guarda automáticamente con tu nombre.
          </p>
          <div style="margin-top:12px">
            <button id="btn-hero-switch" class="btn" style="background:rgba(255,255,255,0.2);color:#fff;border:2px solid rgba(255,255,255,0.45);padding:8px 14px;font-size:0.9rem">
              🔄 Cambiar de alumno
            </button>
          </div>
        </div>
        <div class="hero-progress-box">
          <div class="hero-progress-top">
            <span>Progreso Total</span>
            <span>${done} / 60 desafíos (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
      </section>
      <section class="sim-exam-intro">
        <div>
          <h2>📝 Prueba simulada</h2>
          <p>Respondé por escrito 10 preguntas del material de estudio. NVIDIA revisará tus respuestas, te dará una nota y señalará qué reforzar.</p>
        </div>
        <button id="btn-start-sim-exam" class="btn btn-primary">Preparar prueba</button>
      </section>
      <section class="subjects-grid">${cardsHtml}</section>
    `;

    document.getElementById('btn-hero-switch').addEventListener('click', () => {
      window.APP.sound.click();
      openStudentsModal();
    });

    document.getElementById('btn-start-sim-exam').addEventListener('click', () => {
      window.APP.sound.click();
      nav.view = 'sim-exam-setup';
      nav.simExam = null;
      nav.simExamAnswers = [];
      nav.simExamResult = null;
      nav.simExamError = null;
      render();
    });

    root.querySelectorAll('[data-open-subject]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.APP.sound.click();
        nav.view = 'subject';
        nav.subjectId = btn.dataset.openSubject;
        render();
      });
    });

    root.querySelectorAll('[data-open-guide]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.APP.sound.click();
        openGuideModal(btn.dataset.openGuide);
      });
    });
  }

  function renderSimExamSetup(root) {
    const subjects = window.APP.simExam.SUBJECT_IDS.map((id) => window.APP.subjects[id]);
    root.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <button class="btn btn-soft" id="btn-exam-setup-home">⬅ Inicio</button>
          <div>
            <h2>📝 Preparar prueba simulada</h2>
            <small style="color:var(--text-muted);font-weight:700">Elegí una de las materias disponibles</small>
          </div>
        </div>
      </div>
      <section class="sim-exam-panel">
        <p>La prueba usa 10 consignas originales de la materia seleccionada. No se generan preguntas nuevas y todas las respuestas se escriben.</p>
        <form id="sim-exam-setup-form">
          <label for="sim-exam-subject">Materia</label>
          <select id="sim-exam-subject" class="ai-input">
            ${subjects.map((subject) => `<option value="${subject.id}">${escapeHtml(subject.title)}</option>`).join('')}
          </select>
          <button type="submit" class="btn btn-primary">Comenzar prueba</button>
        </form>
        <div class="ai-note">La corrección automática requiere una API Key de NVIDIA con acceso al modelo Nemotron de conversación. La nota es orientativa.</div>
      </section>
    `;

    document.getElementById('btn-exam-setup-home').addEventListener('click', () => {
      nav.view = 'home';
      render();
    });
    document.getElementById('sim-exam-setup-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const subjectId = document.getElementById('sim-exam-subject').value;
      nav.simExam = window.APP.simExam.createExam(subjectId, 10);
      nav.simExamAnswers = new Array(nav.simExam.questions.length).fill('');
      nav.simExamResult = null;
      nav.simExamError = null;
      nav.simExamSubmitting = false;
      nav.view = 'sim-exam';
      render();
    });
  }

  function renderSimExam(root) {
    const exam = nav.simExam;
    if (!exam) {
      nav.view = 'sim-exam-setup';
      render();
      return;
    }

    const questionsHtml = exam.questions.map((question, index) => `
      <article class="sim-exam-question">
        <div class="sim-exam-question-head">
          <span class="q-tag">Pregunta ${index + 1} de ${exam.questions.length}</span>
        </div>
        <h3>${escapeHtml(question.prompt)}</h3>
        <label for="sim-exam-answer-${index}">Tu respuesta</label>
        <textarea id="sim-exam-answer-${index}" class="sim-exam-answer" rows="4" maxlength="6000" placeholder="Escribí tu respuesta..." ${nav.simExamSubmitting ? 'disabled' : ''}>${escapeHtml(nav.simExamAnswers[index] || '')}</textarea>
      </article>
    `).join('');

    root.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <button class="btn btn-soft" id="btn-exam-cancel" ${nav.simExamSubmitting ? 'disabled' : ''}>⬅ Salir</button>
          <div>
            <h2>📝 ${escapeHtml(exam.subjectTitle)}</h2>
            <small style="color:var(--text-muted);font-weight:700">Prueba escrita • ${exam.questions.length} preguntas</small>
          </div>
        </div>
      </div>
      <form id="sim-exam-form">
        <div class="sim-exam-questions">${questionsHtml}</div>
        ${nav.simExamError ? `<div class="ai-note sim-exam-error">⚠️ ${nav.simExamError}</div>` : ''}
        <div class="sim-exam-submit-row">
          <button type="button" class="btn btn-soft" id="btn-exam-config">🔑 Configurar NVIDIA</button>
          <button type="submit" class="btn btn-ok" ${nav.simExamSubmitting ? 'disabled' : ''}>
            ${nav.simExamSubmitting ? 'Analizando respuestas...' : 'Entregar para corregir'}
          </button>
        </div>
      </form>
    `;

    document.getElementById('btn-exam-cancel').addEventListener('click', () => {
      nav.view = 'sim-exam-setup';
      nav.simExamSubmitting = false;
      render();
    });
    document.getElementById('btn-exam-config').addEventListener('click', () => openAiModal('config'));
    exam.questions.forEach((question, index) => {
      document.getElementById(`sim-exam-answer-${index}`).addEventListener('input', (event) => {
        nav.simExamAnswers[index] = event.target.value;
      });
    });
    document.getElementById('sim-exam-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      if (nav.simExamSubmitting) return;
      nav.simExamAnswers = exam.questions.map((question, index) => (
        document.getElementById(`sim-exam-answer-${index}`).value
      ));
      nav.simExamSubmitting = true;
      nav.simExamError = null;
      render();
      try {
        const questions = exam.questions.map((question, index) => ({
          ...question,
          studentAnswer: nav.simExamAnswers[index]
        }));
        nav.simExamResult = await window.APP.ai.gradeSimulatedExam({
          subjectTitle: exam.subjectTitle,
          questions
        });
        nav.view = 'sim-exam-results';
      } catch (err) {
        nav.simExamError = err.message === 'NO_KEY'
          ? 'Primero configurá tu API Key de NVIDIA.'
          : err.message === 'LOCAL_SERVER_OFFLINE'
            ? 'No se pudo conectar con el servidor local. Abrí la app con iniciar-con-ia.bat y dejá esa ventana abierta.'
            : escapeHtml(err.message || 'No se pudo corregir la prueba.');
        nav.simExamSubmitting = false;
      }
      render();
    });
  }

  function renderSimExamResults(root) {
    const exam = nav.simExam;
    const result = nav.simExamResult;
    if (!exam || !result) {
      nav.view = 'sim-exam-setup';
      render();
      return;
    }

    const outcomeLabels = { correct: 'Correcta', partial: 'Parcial', incorrect: 'A reforzar' };
    const outcomeIcons = { correct: '✅', partial: '🟡', incorrect: '❌' };
    const evaluationsHtml = result.evaluations.map((evaluation, index) => {
      const question = exam.questions[index];
      return `
        <article class="sim-exam-result ${evaluation.outcome}">
          <div class="sim-exam-question-head">
            <span class="q-tag">Pregunta ${index + 1} de ${exam.questions.length}</span>
            <strong>${outcomeIcons[evaluation.outcome]} ${outcomeLabels[evaluation.outcome]} • ${Math.round(evaluation.score * 100)}%</strong>
          </div>
          <h3>${escapeHtml(question.prompt)}</h3>
          <p><strong>Tu respuesta:</strong> ${escapeHtml(nav.simExamAnswers[index] || 'Sin respuesta')}</p>
          ${evaluation.strengths ? `<p><strong>Lo que hiciste bien:</strong> ${escapeHtml(evaluation.strengths)}</p>` : ''}
          ${evaluation.errors ? `<p><strong>Qué corregir:</strong> ${escapeHtml(evaluation.errors)}</p>` : ''}
          ${evaluation.reinforce ? `<p><strong>Para reforzar:</strong> ${escapeHtml(evaluation.reinforce)}</p>` : ''}
          ${evaluation.suggestedAnswer ? `<p><strong>Una respuesta posible:</strong> ${escapeHtml(evaluation.suggestedAnswer)}</p>` : ''}
        </article>
      `;
    }).join('');

    root.innerHTML = `
      <section class="sim-exam-grade">
        <span>Nota</span>
        <strong>${result.grade}<small> / 10</small></strong>
        <p>${escapeHtml(result.overallFeedback)}</p>
        <small>Evaluación orientativa de NVIDIA; puede no coincidir exactamente con el criterio de un docente.</small>
      </section>
      <div class="view-header">
        <div>
          <h2>📋 Devolución de ${escapeHtml(exam.subjectTitle)}</h2>
          <small style="color:var(--text-muted);font-weight:700">Aciertos, errores y conceptos para reforzar</small>
        </div>
      </div>
      <div class="sim-exam-questions">${evaluationsHtml}</div>
      <div class="sim-exam-submit-row">
        <button class="btn btn-soft" id="btn-exam-results-home">Volver al inicio</button>
        <button class="btn btn-primary" id="btn-exam-again">Hacer otra prueba</button>
      </div>
    `;

    document.getElementById('btn-exam-results-home').addEventListener('click', () => {
      nav.view = 'home';
      render();
    });
    document.getElementById('btn-exam-again').addEventListener('click', () => {
      nav.simExam = null;
      nav.simExamAnswers = [];
      nav.simExamResult = null;
      nav.view = 'sim-exam-setup';
      render();
    });
  }

  function renderSubject(root) {
    const subj = window.APP.subjects[nav.subjectId];
    const missionsHtml = subj.missions.map((m) => {
      const done = countMissionDone(subj.id, m);
      const total = m.questions.length;
      const pills = m.questions.map((qNum) => {
        const isDone = !!state.completed[`${subj.id}-${qNum}`];
        return `<button class="q-pill ${isDone ? 'done' : ''}" data-start-q="${qNum}" data-mission="${m.id}">
          ${isDone ? '✓ ' : ''}Pregunta ${qNum}
        </button>`;
      }).join('');

      return `
        <article class="mission-card ${subj.themeClass}">
          <span class="mission-badge">${m.badge}</span>
          <h3>${m.title}</h3>
          <p class="subject-desc">${m.desc}</p>
          <div class="subject-stats">
            <span>Completadas: ${done} / ${total}</span>
            <span>${done === total ? '🏆 ¡Lista!' : 'En curso'}</span>
          </div>
          <div class="mission-q-pills">${pills}</div>
          <button class="btn ${subj.btnClass}" data-start-mission="${m.id}">
            ${done === total ? '🔄 Repasar Misión' : '▶ ¡Jugar Misión!'}
          </button>
        </article>
      `;
    }).join('');

    root.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <button class="btn btn-soft" id="btn-back-home">⬅ Inicio</button>
          <div>
            <h2>${subj.emoji} ${subj.title}</h2>
            <small style="color:var(--text-muted);font-weight:700">${subj.subtitle}</small>
          </div>
        </div>
        <button class="btn btn-soft" id="btn-subj-guide">📖 Guía Rápida de Repaso</button>
      </div>
      <div class="challenge-entry">
        <button class="btn ${subj.btnClass}" id="btn-start-challenge">⚡ Desafío: las 20 preguntas</button>
        <span>Una pregunta de cada tema, en orden aleatorio y con ejercicios variados.</span>
      </div>
      <section class="missions-grid">${missionsHtml}</section>
    `;

    document.getElementById('btn-back-home').addEventListener('click', () => {
      window.APP.sound.click();
      nav.view = 'home';
      render();
    });

    document.getElementById('btn-subj-guide').addEventListener('click', () => {
      window.APP.sound.click();
      openGuideModal(subj.id);
    });

    document.getElementById('btn-start-challenge').addEventListener('click', () => {
      window.APP.sound.click();
      startChallenge(subj.id);
    });

    root.querySelectorAll('[data-start-mission]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.APP.sound.click();
        startMission(subj.id, btn.dataset.startMission);
      });
    });

    root.querySelectorAll('[data-start-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.APP.sound.click();
        startMission(subj.id, btn.dataset.mission, Number(btn.dataset.startQ));
      });
    });
  }

  function renderPlay(root) {
    const subj = window.APP.subjects[nav.subjectId];
    const mission = getCurrentMission(subj);
    const act = qState.activity;

    const dotsHtml = nav.queue.map((qNum, i) => {
      let cls = 'step-dot';
      if (i < nav.queueIdx) cls += ' done';
      else if (i === nav.queueIdx) cls += ' current';
      return `<div class="${cls}" title="Desafío ${i + 1}"></div>`;
    }).join('');

    root.innerHTML = `
      <div class="arena-shell ${subj.themeClass}">
        <div class="arena-topbar">
          <button class="btn btn-soft" id="btn-exit-mission">⬅ Misiones</button>
          <div class="step-dots">${dotsHtml}</div>
          <span class="q-tag">${nav.queueIdx + 1} / ${nav.queue.length}</span>
        </div>

        <article class="arena-card">
          <div class="q-meta-row">
            <span class="mission-badge">${mission.title}</span>
            <span class="q-tag">${act.tag}</span>
          </div>

          <h2 class="q-prompt">${act.prompt}</h2>
          <p class="q-subprompt">${act.subprompt || ''}</p>

          ${act.svg ? `<div class="illustration-box">${act.svg}</div>` : ''}

          <div id="hint-container">
            ${qState.showHint ? `<div class="hint-box">💡 <strong>Pista:</strong> ${act.hint}</div>` : ''}
          </div>

          <div id="activity-body"></div>

          <div id="feedback-slot"></div>

          <div class="arena-footer">
            <button class="btn btn-hint" id="btn-toggle-hint">
              ${qState.showHint ? '🙈 Ocultar pista' : '💡 Ver pista'}
            </button>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-left:auto">
              ${renderActionButtons(subj)}
            </div>
          </div>
        </article>
      </div>
    `;

    document.getElementById('btn-exit-mission').addEventListener('click', () => {
      window.APP.sound.click();
      nav.view = 'subject';
      render();
    });

    document.getElementById('btn-toggle-hint').addEventListener('click', () => {
      window.APP.sound.click();
      qState.showHint = !qState.showHint;
      const hintBox = document.getElementById('hint-container');
      hintBox.innerHTML = qState.showHint ? `<div class="hint-box">💡 <strong>Pista:</strong> ${act.hint}</div>` : '';
      document.getElementById('btn-toggle-hint').textContent = qState.showHint ? '🙈 Ocultar pista' : '💡 Ver pista';
    });

    renderActivityBody(act, document.getElementById('activity-body'));
    renderFeedback(act);
    bindActionButtons(act);
  }

  function renderActionButtons(subj) {
    if (!qState.checked) {
      return `<button class="btn ${subj.btnClass}" id="btn-check">Comprobar ✅</button>`;
    }
    if (!qState.isCorrect) {
      return `
        <button class="btn btn-soft" id="btn-retry">🔄 Intentar de nuevo</button>
        <button class="btn ${subj.btnClass}" id="btn-next">Saltar / Siguiente ➔</button>
      `;
    }
    const isLast = nav.queueIdx >= nav.queue.length - 1;
    const finishLabel = nav.missionId === 'challenge' ? '🏁 ¡Terminar Desafío!' : '🏆 ¡Terminar Misión!';
    return `<button class="btn btn-ok" id="btn-next">${isLast ? finishLabel : 'Siguiente Desafío ➔'}</button>`;
  }

  function bindActionButtons(act) {
    const btnCheck = document.getElementById('btn-check');
    if (btnCheck) {
      btnCheck.addEventListener('click', () => evaluateActivity(act));
    }
    const btnRetry = document.getElementById('btn-retry');
    if (btnRetry) {
      btnRetry.addEventListener('click', () => {
        window.APP.sound.click();
        initQuestionState(getCurrentActivity(), nextActivityVersion(nav.subjectId, act.num));
        render();
      });
    }
    const btnNext = document.getElementById('btn-next');
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        window.APP.sound.click();
        if (nav.queueIdx < nav.queue.length - 1) {
          nav.queueIdx++;
          const nextActivity = getCurrentActivity();
          initQuestionState(nextActivity, nextActivityVersion(nav.subjectId, nextActivity.num));
          render();
        } else {
          nav.view = 'celebrate';
          window.APP.sound.fanfare();
          window.APP.launchConfetti();
          render();
        }
      });
    }
  }

  function renderFeedback(act) {
    const slot = document.getElementById('feedback-slot');
    if (!qState.checked) {
      slot.innerHTML = '';
      return;
    }
    slot.innerHTML = `
      <div class="feedback-banner ${qState.isCorrect ? 'ok' : 'err'}">
        <span style="font-size:1.5rem">${qState.isCorrect ? '🎉' : '💪'}</span>
        <div>
          <div>${qState.feedbackMsg}</div>
          ${qState.isCorrect ? `<div style="font-weight:700;margin-top:4px;opacity:0.95">${act.explanation}</div>` : ''}
        </div>
      </div>
    `;
  }

  /* ================== MECHANIC RENDERERS ================== */
  function renderActivityBody(act, container) {
    if (act.type === 'multiple_choice') {
      const letters = ['A', 'B', 'C', 'D'];
      container.innerHTML = `<div class="options-grid">
        ${act.options.map((opt, idx) => {
          let cls = 'option-btn';
          if (qState.checked) {
            if (idx === act.correct) cls += ' correct';
            else if (idx === qState.selectedIndex) cls += ' wrong';
          } else if (idx === qState.selectedIndex) {
            cls += ' selected';
          }
          return `
            <button class="${cls}" data-opt="${idx}" ${qState.checked ? 'disabled' : ''}>
              <span class="option-letter">${letters[idx]}</span>
              <span>${opt.emoji ? opt.emoji + ' ' : ''}${opt.text}</span>
            </button>
          `;
        }).join('')}
      </div>`;
      container.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.APP.sound.click();
          qState.selectedIndex = Number(btn.dataset.opt);
          renderActivityBody(act, container);
        });
      });
    }

    else if (act.type === 'multi_select') {
      container.innerHTML = `<div class="options-grid cols-2">
        ${act.options.map((opt, idx) => {
          const isSel = qState.selectedIndices.has(idx);
          const isRight = act.correctIndices.includes(idx);
          let cls = 'option-btn';
          if (qState.checked) {
            if (isRight && isSel) cls += ' correct';
            else if (!isRight && isSel) cls += ' wrong';
            else if (isRight && !isSel) cls += ' selected';
          } else if (isSel) {
            cls += ' selected';
          }
          return `
            <button class="${cls}" data-mopt="${idx}" ${qState.checked ? 'disabled' : ''}>
              <span class="option-letter">${isSel ? '✓' : '+'}</span>
              <span>${opt.emoji ? opt.emoji + ' ' : ''}${opt.text}</span>
            </button>
          `;
        }).join('')}
      </div>`;
      container.querySelectorAll('[data-mopt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.APP.sound.click();
          const idx = Number(btn.dataset.mopt);
          if (qState.selectedIndices.has(idx)) qState.selectedIndices.delete(idx);
          else qState.selectedIndices.add(idx);
          renderActivityBody(act, container);
        });
      });
    }

    else if (act.type === 'fill_blanks') {
      let blankCounter = 0;
      const storyHtml = act.segments.map((seg) => {
        if (typeof seg === 'string') return seg;
        const bIdx = blankCounter++;
        const filled = qState.blankValues[bIdx];
        let cls = 'blank-slot';
        if (qState.checked) {
          cls += filled && filled.text === seg.answer ? ' correct' : ' wrong';
        } else {
          if (filled) cls += ' filled';
          if (bIdx === qState.activeBlank) cls += ' active-slot';
        }
        const clueHtml = seg.clue ? `<span class="blank-clue">${seg.clue}</span>` : '';
        return `${clueHtml}<button class="${cls}" data-blank="${bIdx}" ${qState.checked ? 'disabled' : ''}>${filled ? filled.text : '______'}</button>`;
      }).join('');

      const bankHtml = qState.wordBank.map((w) => `
        <button class="word-chip ${w.used ? 'used' : ''}" data-chip="${w.id}" ${w.used || qState.checked ? 'disabled' : ''}>
          ${w.text}
        </button>
      `).join('');

      container.innerHTML = `
        <div class="fill-story-box">${storyHtml}</div>
        <div style="font-weight:800;font-size:0.9rem;color:var(--text-muted);margin-bottom:8px">
          👇 Tocá una palabra para colocarla en el espacio resaltado (tocá un espacio lleno para sacarla):
        </div>
        <div class="word-bank">${bankHtml}</div>
      `;

      container.querySelectorAll('[data-blank]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.APP.sound.click();
          const bIdx = Number(btn.dataset.blank);
          if (qState.blankValues[bIdx]) {
            const chip = qState.wordBank.find((c) => c.id === qState.blankValues[bIdx].id);
            if (chip) chip.used = false;
            qState.blankValues[bIdx] = null;
          }
          qState.activeBlank = bIdx;
          renderActivityBody(act, container);
        });
      });

      container.querySelectorAll('[data-chip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.APP.sound.click();
          const chip = qState.wordBank.find((c) => c.id === btn.dataset.chip);
          if (!chip || chip.used) return;
          // Target active blank or first empty
          let targetIdx = qState.activeBlank;
          if (qState.blankValues[targetIdx] !== null) {
            const firstEmpty = qState.blankValues.indexOf(null);
            if (firstEmpty !== -1) targetIdx = firstEmpty;
            else {
              // replace current active blank
              const prev = qState.wordBank.find((c) => c.id === qState.blankValues[targetIdx].id);
              if (prev) prev.used = false;
            }
          }
          chip.used = true;
          qState.blankValues[targetIdx] = chip;
          const nextEmpty = qState.blankValues.indexOf(null);
          if (nextEmpty !== -1) qState.activeBlank = nextEmpty;
          renderActivityBody(act, container);
        });
      });
    }

    else if (act.type === 'highlight_words') {
      const brushesHtml = act.brushes.map((b) => `
        <button class="brush-btn ${b.btnClass} ${qState.activeBrush === b.id ? 'active' : ''}" data-brush="${b.id}" ${qState.checked ? 'disabled' : ''}>
          ${b.label}
        </button>
      `).join('');

      const totalTargets = qState.parsedTokens.filter((t) => t.target).length;
      const markedCount = Object.keys(qState.wordTags).length;

      const textHtml = qState.parsedTokens.map((t) => {
        if (t.isBreak) return '<br/><br/>';
        const tagId = qState.wordTags[t.idx];
        const brushObj = act.brushes.find((b) => b.id === tagId);
        let cls = 'click-word';
        if (brushObj) cls += ' ' + brushObj.colorClass;
        let markBadge = '';
        if (qState.checked && t.target && tagId !== t.target) {
          markBadge = t.target === 'propio' ? ' <small style="color:#dc2626">(Propio)</small>' : ' <small style="color:#2563eb">(Común)</small>';
        }
        return `<span class="${cls}" data-token="${t.idx}">${t.text}${markBadge}</span>`;
      }).join(' ');

      container.innerHTML = `
        <div class="brush-bar">
          ${brushesHtml}
          <span class="q-tag" style="margin-left:auto">Marcadas: ${markedCount} (meta: ${totalTargets})</span>
        </div>
        <div class="interactive-text-box">${textHtml}</div>
      `;

      container.querySelectorAll('[data-brush]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.APP.sound.click();
          qState.activeBrush = btn.dataset.brush;
          renderActivityBody(act, container);
        });
      });

      if (!qState.checked) {
        container.querySelectorAll('[data-token]').forEach((el) => {
          el.addEventListener('click', () => {
            window.APP.sound.click();
            const idx = Number(el.dataset.token);
            if (qState.activeBrush === 'clear' || qState.wordTags[idx] === qState.activeBrush) {
              delete qState.wordTags[idx];
            } else {
              qState.wordTags[idx] = qState.activeBrush;
            }
            renderActivityBody(act, container);
          });
        });
      }
    }

    else if (act.type === 'true_false') {
      container.innerHTML = `<div class="classify-list">
        ${act.items.map((item, idx) => {
          const chosen = qState.trueFalseAnswers[idx];
          const rowCls = qState.checked
            ? `classify-row ${chosen === item.answer ? 'correct' : 'wrong'}`
            : 'classify-row';
          return `
            <div class="${rowCls}">
              <div class="classify-item-label"><span>${item.statement}</span></div>
              <div class="classify-choices">
                <button class="mini-pill ${chosen === true ? 'active' : ''}" data-tf-item="${idx}" data-tf-answer="true" ${qState.checked ? 'disabled' : ''}>✅ Verdadero</button>
                <button class="mini-pill ${chosen === false ? 'active' : ''}" data-tf-item="${idx}" data-tf-answer="false" ${qState.checked ? 'disabled' : ''}>❌ Falso</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>`;

      container.querySelectorAll('[data-tf-item]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.APP.sound.click();
          qState.trueFalseAnswers[Number(btn.dataset.tfItem)] = btn.dataset.tfAnswer === 'true';
          renderActivityBody(act, container);
        });
      });
    }

    else if (act.type === 'classify') {
      container.innerHTML = `<div class="classify-list ${act.variantLayout ? 'variant-grid' : ''}">
        ${act.items.map((item, idx) => {
          const chosen = qState.classifyAnswers[idx];
          let rowCls = 'classify-row';
          if (qState.checked) {
            rowCls += chosen === item.answer ? ' correct' : ' wrong';
          }
          const dotHtml = item.colorDot ? `<span class="color-dot" style="background:${item.colorDot}"></span>` : '';
          const pillsHtml = act.categories.map((cat) => {
            let pCls = 'mini-pill';
            if (chosen === cat.id) {
              if (cat.tone === 'warm') pCls += ' active-warm';
              else if (cat.tone === 'cool') pCls += ' active-cool';
              else pCls += ' active';
            }
            return `<button class="${pCls}" data-citem="${idx}" data-ccat="${cat.id}" ${qState.checked ? 'disabled' : ''}>${cat.label}</button>`;
          }).join('');

          return `
            <div class="${rowCls}">
              <div class="classify-item-label">${dotHtml}<span>${item.emoji ? item.emoji + ' ' : ''}${item.label}</span></div>
              <div class="classify-choices">${pillsHtml}</div>
            </div>
          `;
        }).join('')}
      </div>`;

      container.querySelectorAll('[data-citem]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.APP.sound.click();
          qState.classifyAnswers[Number(btn.dataset.citem)] = btn.dataset.ccat;
          renderActivityBody(act, container);
        });
      });
    }

    else if (act.type === 'match_pairs') {
      const leftHtml = act.pairs.map((p, lIdx) => {
        const pairedRight = qState.matchPairs[lIdx];
        let cls = 'match-card';
        if (qState.matchSelectedLeft === lIdx) cls += ' selected';
        else if (pairedRight !== undefined) cls += ` paired-${lIdx % 5}`;
        return `
          <button class="${cls}" data-mleft="${lIdx}" ${qState.checked ? 'disabled' : ''}>
            <span>${p.left}</span>
            ${pairedRight !== undefined ? `<span class="match-badge">Pareja ${lIdx + 1}</span>` : ''}
          </button>
        `;
      }).join('');

      const rightHtml = qState.matchRightList.map((rObj, rPos) => {
        const pairedLeftEntry = Object.entries(qState.matchPairs).find(([, r]) => r === rPos);
        let cls = 'match-card';
        let badge = '';
        if (pairedLeftEntry) {
          const lIdx = Number(pairedLeftEntry[0]);
          cls += ` paired-${lIdx % 5}`;
          badge = `<span class="match-badge">Pareja ${lIdx + 1}</span>`;
        }
        return `
          <button class="${cls}" data-mright="${rPos}" ${qState.checked ? 'disabled' : ''}>
            <span>${rObj.text}</span>
            ${badge}
          </button>
        `;
      }).join('');

      container.innerHTML = `
        <div class="match-grid">
          <div class="match-col">${leftHtml}</div>
          <div class="match-col">${rightHtml}</div>
        </div>
      `;

      container.querySelectorAll('[data-mleft]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.APP.sound.click();
          const lIdx = Number(btn.dataset.mleft);
          qState.matchSelectedLeft = (qState.matchSelectedLeft === lIdx) ? null : lIdx;
          renderActivityBody(act, container);
        });
      });

      container.querySelectorAll('[data-mright]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.APP.sound.click();
          const rPos = Number(btn.dataset.mright);
          if (qState.matchSelectedLeft !== null) {
            // remove any existing link to rPos
            Object.keys(qState.matchPairs).forEach((k) => {
              if (qState.matchPairs[k] === rPos) delete qState.matchPairs[k];
            });
            qState.matchPairs[qState.matchSelectedLeft] = rPos;
            qState.matchSelectedLeft = null;
          } else {
            // click to unlink
            Object.keys(qState.matchPairs).forEach((k) => {
              if (qState.matchPairs[k] === rPos) delete qState.matchPairs[k];
            });
          }
          renderActivityBody(act, container);
        });
      });
    }

    else if (act.type === 'tag_segments') {
      container.innerHTML = act.segments.map((seg, sIdx) => {
        const chosen = qState.segmentTags[sIdx];
        return `
          <div class="segment-card">
            <p>${seg.text}</p>
            <div class="segment-pills">
              ${act.tags.map((t) => `
                <button class="brush-btn ${t.colorClass} ${chosen === t.id ? 'active' : ''}" data-seg="${sIdx}" data-tag="${t.id}" ${qState.checked ? 'disabled' : ''}>
                  ${t.label}
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');

      container.querySelectorAll('[data-seg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.APP.sound.click();
          qState.segmentTags[Number(btn.dataset.seg)] = btn.dataset.tag;
          renderActivityBody(act, container);
        });
      });
    }

    else if (act.type === 'mix_colors') {
      container.innerHTML = act.mixes.map((mix, mIdx) => {
        const chosen = qState.mixAnswers[mIdx];
        return `
          <div class="mix-card">
            <div class="mix-formula">
              <span class="color-dot" style="background:${mix.aHex}"></span>
              <span>${mix.aName}</span>
              <span>+</span>
              <span class="color-dot" style="background:${mix.bHex}"></span>
              <span>${mix.bName}</span>
              <span>=</span>
            </div>
            <div class="classify-choices">
              ${mix.choices.map((ch) => `
                <button class="mini-pill ${chosen === ch.name ? 'active' : ''}" style="display:inline-flex;align-items:center;gap:6px" data-mix="${mIdx}" data-choice="${ch.name}" ${qState.checked ? 'disabled' : ''}>
                  <span class="color-dot" style="width:16px;height:16px;background:${ch.hex}"></span>
                  ${ch.name}
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');

      container.querySelectorAll('[data-mix]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.APP.sound.click();
          qState.mixAnswers[Number(btn.dataset.mix)] = btn.dataset.choice;
          renderActivityBody(act, container);
        });
      });
    }
  }

  /* ================== EVALUATION ================== */
  function evaluateActivity(act) {
    let ok = false;
    let msg = '';

    if (act.type === 'multiple_choice') {
      if (qState.selectedIndex === null) {
        alert('Elegí una opción antes de comprobar.');
        return;
      }
      ok = qState.selectedIndex === act.correct;
      msg = ok ? randomCheer() : '¡Casi! Revisá la pista y probá otra opción.';
    }

    else if (act.type === 'multi_select') {
      if (qState.selectedIndices.size === 0) {
        alert('Marcá al menos una opción antes de comprobar.');
        return;
      }
      const chosen = Array.from(qState.selectedIndices).sort().join(',');
      const target = act.correctIndices.slice().sort().join(',');
      ok = chosen === target;
      msg = ok
        ? randomCheer()
        : `Faltó ajustar alguna selección (son ${act.correctIndices.length} opciones correctas). ¡Mirá la pista y probá de nuevo!`;
    }

    else if (act.type === 'fill_blanks') {
      const blanks = act.segments.filter((s) => typeof s === 'object');
      if (qState.blankValues.some((v) => v === null)) {
        alert('Completá todos los espacios antes de comprobar.');
        return;
      }
      const allRight = blanks.every((b, idx) => qState.blankValues[idx] && qState.blankValues[idx].text === b.answer);
      ok = allRight;
      msg = ok ? randomCheer() : 'Alguna palabra quedó en otro lugar. Tocá los espacios en rojo para moverlas.';
    }

    else if (act.type === 'highlight_words') {
      const targets = qState.parsedTokens.filter((t) => t.target);
      let hits = 0;
      let wrongMarks = 0;
      qState.parsedTokens.forEach((t) => {
        const tag = qState.wordTags[t.idx];
        if (t.target && tag === t.target) hits++;
        else if (tag && tag !== t.target) wrongMarks++;
      });
      const minNeeded = act.minRequired || targets.length;
      ok = hits >= minNeeded && wrongMarks <= 2;
      if (ok) {
        msg = `¡Excelente caza! Encontraste ${hits} de ${targets.length} sustantivos correctamente.`;
      } else {
        msg = `Llevás ${hits} sustantivos bien marcados y ${wrongMarks} marcas fuera de lugar. ¡Necesitás al menos ${minNeeded} aciertos (tip: propios con mayúscula en Rojo, comunes en Azul)!`;
      }
    }

    else if (act.type === 'true_false') {
      if (Object.keys(qState.trueFalseAnswers).length < act.items.length) {
        alert('Respondé verdadero o falso en todas las afirmaciones antes de comprobar.');
        return;
      }
      ok = act.items.every((item, idx) => qState.trueFalseAnswers[idx] === item.answer);
      msg = ok ? randomCheer() : 'Revisá las afirmaciones marcadas en rojo y volvé a intentarlo.';
    }

    else if (act.type === 'classify') {
      if (Object.keys(qState.classifyAnswers).length < act.items.length) {
        alert('Clasificá todos los elementos antes de comprobar.');
        return;
      }
      ok = act.items.every((item, idx) => qState.classifyAnswers[idx] === item.answer);
      msg = ok ? randomCheer() : 'Revisá las filas en rojo y probá cambiarlas.';
    }

    else if (act.type === 'match_pairs') {
      if (Object.keys(qState.matchPairs).length < act.pairs.length) {
        alert('Uní todas las parejas antes de comprobar.');
        return;
      }
      ok = act.pairs.every((_, lIdx) => {
        const rPos = qState.matchPairs[lIdx];
        return rPos !== undefined && qState.matchRightList[rPos].origIdx === lIdx;
      });
      msg = ok ? randomCheer() : 'Alguna pareja quedó cruzada. Tocá las tarjetas para deshacer y volver a unir.';
    }

    else if (act.type === 'tag_segments') {
      if (Object.keys(qState.segmentTags).length < act.segments.length) {
        alert('Elegí una etiqueta para cada fragmento.');
        return;
      }
      ok = act.segments.every((seg, sIdx) => qState.segmentTags[sIdx] === seg.answer);
      msg = ok ? randomCheer() : 'Revisá qué recurso usa cada fragmento (¿define, compara o reformula con "es decir"?).';
    }

    else if (act.type === 'mix_colors') {
      if (Object.keys(qState.mixAnswers).length < act.mixes.length) {
        alert(`Completá las ${act.mixes.length} mezclas de colores.`);
        return;
      }
      ok = act.mixes.every((m, idx) => qState.mixAnswers[idx] === m.answerName);
      msg = ok ? randomCheer() : 'Alguna mezcla no dio ese color. ¡Probá otra combinación!';
    }

    qState.checked = true;
    qState.isCorrect = ok;
    qState.feedbackMsg = msg;

    const key = `${nav.subjectId}-${act.num}`;
    state.attempts = state.attempts || {};
    const prevAtt = state.attempts[key] || { ok: 0, wrong: 0 };

    if (ok) {
      window.APP.sound.success();
      const isFirstTime = !state.completed[key];
      state.completed[key] = true;
      state.attempts[key] = { ok: prevAtt.ok + 1, wrong: prevAtt.wrong, lastAt: new Date().toISOString() };
      const gained = isFirstTime ? 20 : 5;
      state.xp += gained;
      nav.sessionXp += gained;
      nav.sessionCorrect += 1;
      state.streak += 1;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    } else {
      window.APP.sound.wrong();
      state.attempts[key] = { ok: prevAtt.ok, wrong: prevAtt.wrong + 1, lastAt: new Date().toISOString() };
      state.streak = 0;

      const subjObj = window.APP.subjects[nav.subjectId];
      const details = describeMistakeDetails(act);
      const mistakeEntry = {
        key,
        num: act.num,
        tag: act.tag,
        subjectId: nav.subjectId,
        subjectTitle: subjObj ? subjObj.title : nav.subjectId,
        prompt: act.prompt,
        studentAnswer: details.studentAnswer,
        correctAnswer: details.correctAnswer,
        hint: act.hint || '',
        explanation: act.explanation || '',
        at: new Date().toISOString()
      };
      const existingIdx = nav.sessionMistakes.findIndex((m) => m.key === key);
      if (existingIdx >= 0) nav.sessionMistakes[existingIdx] = mistakeEntry;
      else nav.sessionMistakes.push(mistakeEntry);
      state.lastSessionMistakes = nav.sessionMistakes.slice();
    }

    saveState();
    render();
  }

  function describeMistakeDetails(act) {
    if (act.type === 'multiple_choice') {
      return {
        studentAnswer: act.options[qState.selectedIndex]?.text || 'Sin selección',
        correctAnswer: act.options[act.correct]?.text || ''
      };
    }
    if (act.type === 'multi_select') {
      const sel = Array.from(qState.selectedIndices).map((i) => act.options[i]?.text).filter(Boolean);
      const cor = act.correctIndices.map((i) => act.options[i]?.text).filter(Boolean);
      return {
        studentAnswer: sel.join(', ') || 'Ninguna',
        correctAnswer: cor.join(', ')
      };
    }
    if (act.type === 'true_false') {
      const wrongItems = act.items
        .map((item, idx) => {
          const chosen = qState.trueFalseAnswers[idx];
          if (chosen === item.answer) return null;
          return `"${item.statement}" -> respondió "${chosen === undefined ? 'sin responder' : chosen ? 'Verdadero' : 'Falso'}" (era "${item.answer ? 'Verdadero' : 'Falso'}")`;
        })
        .filter(Boolean);
      return {
        studentAnswer: wrongItems.slice(0, 3).join('; ') || 'Clasificación incompleta',
        correctAnswer: act.items
          .map((item) => `"${item.statement}" es ${item.answer ? 'Verdadero' : 'Falso'}`)
          .join('; ')
      };
    }
    if (act.type === 'fill_blanks') {
      const blanks = act.segments.filter((s) => typeof s === 'object');
      const stu = blanks.map((b, i) => qState.blankValues[i]?.text || '___');
      const cor = blanks.map((b) => b.answer);
      return {
        studentAnswer: stu.join(' / '),
        correctAnswer: cor.join(' / ')
      };
    }
    if (act.type === 'highlight_words') {
      const targets = qState.parsedTokens.filter((t) => t.target);
      let hits = 0;
      const wrongList = [];
      qState.parsedTokens.forEach((t) => {
        const tag = qState.wordTags[t.idx];
        if (t.target && tag === t.target) hits++;
        else if (tag && tag !== t.target) wrongList.push(t.text);
      });
      return {
        studentAnswer: `${hits}/${targets.length} aciertos${wrongList.length ? ' (marcó mal: ' + wrongList.slice(0, 4).join(', ') + ')' : ''}`,
        correctAnswer: 'Propios en rojo (San Juan, Luciana...) y comunes en azul (rayuela, piedra, emoción...)'
      };
    }
    if (act.type === 'classify') {
      const wrongItems = act.items
        .map((it, idx) => {
          const chosenId = qState.classifyAnswers[idx];
          if (chosenId === it.answer) return null;
          const chosenLbl = act.categories.find((c) => c.id === chosenId)?.label || '?';
          const rightLbl = act.categories.find((c) => c.id === it.answer)?.label || '?';
          return `"${it.label}" -> puso "${chosenLbl}" (era "${rightLbl}")`;
        })
        .filter(Boolean);
      return {
        studentAnswer: wrongItems.slice(0, 3).join('; ') || 'Clasificación incompleta',
        correctAnswer: act.items.map((it) => `${it.label}: ${act.categories.find((c) => c.id === it.answer)?.label}`).slice(0, 3).join(' | ')
      };
    }
    if (act.type === 'match_pairs') {
      const wrongPairs = act.pairs
        .map((p, lIdx) => {
          const rPos = qState.matchPairs[lIdx];
          const chosenText = rPos !== undefined ? qState.matchRightList[rPos].text : '?';
          if (rPos !== undefined && qState.matchRightList[rPos].origIdx === lIdx) return null;
          return `${p.left} -> "${chosenText}" (era "${p.right}")`;
        })
        .filter(Boolean);
      return {
        studentAnswer: wrongPairs.slice(0, 2).join('; '),
        correctAnswer: act.pairs.map((p) => `${p.left} = ${p.right}`).slice(0, 2).join('; ')
      };
    }
    if (act.type === 'tag_segments') {
      const wrongSegs = act.segments
        .map((s, idx) => qState.segmentTags[idx] === s.answer ? null : `Fragmento ${idx + 1}: puso ${qState.segmentTags[idx]} (era ${s.answer})`)
        .filter(Boolean);
      return {
        studentAnswer: wrongSegs.join('; '),
        correctAnswer: act.segments.map((s, i) => `Frag ${i + 1}: ${s.answer}`).join(', ')
      };
    }
    if (act.type === 'mix_colors') {
      const wrongMix = act.mixes
        .map((m, idx) => qState.mixAnswers[idx] === m.answerName ? null : `${m.aName}+${m.bName}=${qState.mixAnswers[idx]} (era ${m.answerName})`)
        .filter(Boolean);
      return {
        studentAnswer: wrongMix.join('; '),
        correctAnswer: act.mixes.map((m) => `${m.aName}+${m.bName}=${m.answerName}`).join(', ')
      };
    }
    return { studentAnswer: 'Respuesta incorrecta', correctAnswer: act.explanation || '' };
  }

  function randomCheer() {
    return CHEERS[Math.floor(Math.random() * CHEERS.length)];
  }

  async function runCelebrationAiAnalysis(subj, mission) {
    if (!window.APP.ai || nav.sessionMistakes.length === 0) return;

    nav.sessionAiLoading = true;
    nav.sessionAiError = null;
    if (nav.view === 'celebrate') render();

    try {
      const report = await window.APP.ai.analyzeSessionMistakes({
        studentName: state.name,
        subjectTitle: subj.title,
        missionTitle: mission.title,
        mistakes: nav.sessionMistakes
      });
      nav.sessionAiReport = report;
      state.aiReports = state.aiReports || [];
      state.aiReports.unshift({
        subjectTitle: subj.title,
        missionTitle: mission.title,
        mistakesCount: nav.sessionMistakes.length,
        report,
        at: new Date().toISOString()
      });
      state.aiReports = state.aiReports.slice(0, 10);
      saveState();
    } catch (err) {
      nav.sessionAiError = err.message || 'Error al consultar la API de NVIDIA';
    } finally {
      nav.sessionAiLoading = false;
      if (nav.view === 'celebrate') render();
    }
  }

  function renderCelebrate(root) {
    const subj = window.APP.subjects[nav.subjectId];
    const mission = getCurrentMission(subj);
    const mIdx = subj.missions.findIndex((m) => m.id === nav.missionId);
    const nextMission = nav.missionId === 'challenge' ? null : subj.missions[mIdx + 1];
    const mistakes = nav.sessionMistakes || [];
    const localKey = !!(window.APP.ai && window.APP.ai.getConfig().apiKey);
    const hasKey = localKey || nav.sessionAiServerConfigured === true;

    if (
      nav.sessionAiServerConfigured === null &&
      !nav.sessionAiServerChecking &&
      window.APP.ai &&
      typeof window.APP.ai.getServerConfigStatus === 'function'
    ) {
      nav.sessionAiServerChecking = true;
      window.APP.ai.getServerConfigStatus()
        .then((config) => {
          nav.sessionAiServerConfigured = config.configured === true;
          nav.sessionAiServerChecking = false;
          if (nav.view === 'celebrate') render();
        })
        .catch(() => {
          nav.sessionAiServerConfigured = false;
          nav.sessionAiServerChecking = false;
        });
    }

    let aiSectionHtml = '';
    if (mistakes.length === 0) {
      aiSectionHtml = `
        <div class="ai-panel">
          <div class="ai-panel-head">
            <h3>🤖 Tutor IA NVIDIA Nemotron</h3>
            <span class="q-tag" style="background:#dcfce7;color:#166534">0 errores</span>
          </div>
          <p style="margin:0;font-weight:700;color:#065f46">
            ¡Impecable, ${escapeHtml(state.name)}! Completaste esta sesión sin ninguna equivocación.
          </p>
        </div>
      `;
    } else {
      let bodyHtml = '';
      if (nav.sessionAiLoading) {
        bodyHtml = `<div class="ai-response-box">🤖 <strong>Analizando tus respuestas con IA de NVIDIA...</strong> Dame unos segundos.</div>`;
      } else if (nav.sessionAiReport) {
        bodyHtml = `<div class="ai-response-box">${window.APP.ai.formatAiTextToHtml(nav.sessionAiReport)}</div>`;
      } else if (nav.sessionAiError) {
        const msgErr = nav.sessionAiError === 'LOCAL_SERVER_OFFLINE'
          ? 'El servidor local está apagado. Cerrá esta página y abrí <code>iniciar-con-ia.bat</code>; dejá esa ventana abierta mientras usás la app.'
          : nav.sessionAiError === 'CORS_BLOCKED'
            ? 'El navegador bloqueó la conexión directa por CORS. Abrí la app con <code>iniciar-con-ia.bat</code>.'
            : escapeHtml(nav.sessionAiError);
        bodyHtml = `
          <div class="ai-note" style="margin-bottom:10px;background:#fee2e2;border-color:#fca5a5;color:#7f1d1d">
            ⚠️ ${msgErr}
          </div>
          <div class="ai-response-box">
            <strong>Resumen rápido sin conexión:</strong><br/><br/>
            ${window.APP.ai.formatAiTextToHtml(window.APP.ai.buildLocalFallbackAnalysis(mistakes))}
          </div>
        `;
      } else if (!hasKey) {
        bodyHtml = `
          <div class="ai-note" style="margin-bottom:12px">
            🔑 La clave de NVIDIA se configura una vez en el servidor y queda disponible para los equipos de esta red.
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">
            <button class="btn btn-ok" id="btn-cel-run-ai">🤖 Analizar mis errores con IA NVIDIA</button>
            <button class="btn btn-soft" id="btn-cel-config-ai">🔑 Configurar API Key de NVIDIA</button>
          </div>
        `;
      } else {
        bodyHtml = `
          <button class="btn btn-ok" id="btn-cel-run-ai">🤖 Analizar mis errores con IA NVIDIA</button>
        `;
      }

      aiSectionHtml = `
        <div class="ai-panel">
          <div class="ai-panel-head">
            <h3>🤖 Repaso ordenado por NVIDIA Nemotron</h3>
            <span class="q-tag" style="background:#fee2e2;color:#991b1b">${mistakes.length} ${mistakes.length === 1 ? 'error en esta sesión' : 'errores en esta sesión'}</span>
          </div>
          <div class="ai-mistake-list">
            ${mistakes.map((m) => `
              <div class="ai-mistake-item">
                <strong>${escapeHtml(m.tag)}: ${escapeHtml(m.prompt)}</strong>
                <div style="color:#b91c1c;font-weight:700">❌ Respondiste: ${escapeHtml(m.studentAnswer)}</div>
                <div style="color:#15803d;font-weight:700">✅ Correcto: ${escapeHtml(m.correctAnswer)}</div>
              </div>
            `).join('')}
          </div>
          ${bodyHtml}
        </div>
      `;
    }

    root.innerHTML = `
      <div class="celebration-card" style="max-width:760px">
        <div class="celebration-emoji">🏆🎉</div>
        <h2>${nav.missionId === 'challenge' ? '¡Desafío completado!' : '¡Misión Completada!'}</h2>
        <p style="font-size:1.08rem;color:#475569;font-weight:700">
          Terminaste <strong>${mission.title}</strong> de ${subj.title}.
        </p>
        <div class="celebration-stats">
          <div class="stat-box">
            <strong>+${nav.sessionXp} XP</strong>
            <small>Puntos ganados</small>
          </div>
          <div class="stat-box">
            <strong>🔥 ${state.streak}</strong>
            <small>Racha actual</small>
          </div>
          <div class="stat-box">
            <strong>${totalCompleted()}/60</strong>
            <small>Total general</small>
          </div>
        </div>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-soft" id="btn-cel-subj">📋 Ver Misiones</button>
          ${nextMission ? `<button class="btn ${subj.btnClass}" id="btn-cel-next">🚀 Siguiente: ${nextMission.title}</button>` : ''}
          <button class="btn btn-ok" id="btn-cel-home">🏠 Ir al Inicio</button>
        </div>
        ${aiSectionHtml}
      </div>
    `;

    document.getElementById('btn-cel-subj').addEventListener('click', () => {
      window.APP.sound.click();
      nav.view = 'subject';
      render();
    });
    document.getElementById('btn-cel-home').addEventListener('click', () => {
      window.APP.sound.click();
      nav.view = 'home';
      render();
    });
    const nextBtn = document.getElementById('btn-cel-next');
    if (nextBtn && nextMission) {
      nextBtn.addEventListener('click', () => {
        window.APP.sound.click();
        startMission(subj.id, nextMission.id);
      });
    }
    const cfgBtn = document.getElementById('btn-cel-config-ai');
    if (cfgBtn) {
      cfgBtn.addEventListener('click', () => {
        window.APP.sound.click();
        openAiModal('config');
      });
    }
    const runBtn = document.getElementById('btn-cel-run-ai');
    if (runBtn) {
      runBtn.addEventListener('click', () => runCelebrationAiAnalysis(subj, mission));
    }

    // Auto-run NVIDIA analysis if mistakes exist, key is set, and we haven't run it yet for this celebration
    if (mistakes.length > 0 && hasKey && !nav.sessionAiLoading && !nav.sessionAiReport && !nav.sessionAiError) {
      runCelebrationAiAnalysis(subj, mission);
    }
  }

  /* ================== MODALS ================== */
  function openModal(title, html) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = html;
    document.getElementById('modal-backdrop').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  function openBadgesModal() {
    const html = `
      <div class="badges-grid">
        ${BADGES.map((b) => {
          const unlocked = b.check(state);
          return `
            <div class="badge-tile ${unlocked ? 'unlocked' : 'locked'}">
              <span class="badge-ico">${b.icon}</span>
              <strong>${b.title}</strong>
              <p style="margin:6px 0 0;font-size:0.84rem;color:#475569">${b.desc}</p>
            </div>
          `;
        }).join('')}
      </div>
      <div style="margin-top:18px;text-align:right">
        <button class="btn btn-soft" id="btn-reset-progress" style="font-size:0.86rem;padding:8px 12px">
          🗑️ Reiniciar todo el progreso
        </button>
      </div>
    `;
    openModal('🏆 Mis Logros y Medallas', html);
    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      if (confirm(`¿Seguro que querés reiniciar el progreso de ${state.name || 'este alumno'}?`)) {
        state.xp = 0;
        state.streak = 0;
        state.bestStreak = 0;
        state.completed = {};
        state.attempts = {};
        saveState();
        closeModal();
        render();
      }
    });
  }

  async function openStudentsModal() {
    await refreshStudentCache();
    const listHtml = cachedStudents.length === 0
      ? '<p style="color:var(--text-muted);font-weight:700">Todavía no hay alumnos guardados en la base de datos.</p>'
      : `<div class="student-list">
          ${cachedStudents.map((st) => {
            const lenDone = countSubjectDone(st, 'lengua');
            const carDone = countSubjectDone(st, 'carpinteria');
            const artDone = countSubjectDone(st, 'artistica');
            const isCurrent = state.id === st.id;
            return `
              <div class="student-card-row ${isCurrent ? 'active-student' : ''}">
                <button class="student-row-main" data-switch-student="${escapeHtml(st.id)}">
                  <span class="student-row-avatar">${st.avatar || '🚀'}</span>
                  <span class="student-row-info">
                    <strong>${escapeHtml(st.name)} ${isCurrent ? '(Activo)' : ''}</strong>
                    <small>⭐ ${st.xp || 0} XP • 📚 ${lenDone}/20 • 🪚 ${carDone}/20 • 🎨 ${artDone}/20</small>
                  </span>
                </button>
                <div style="display:flex;gap:6px">
                  ${!isCurrent ? `<button class="btn btn-primary" style="padding:7px 12px;font-size:0.86rem" data-switch-student="${escapeHtml(st.id)}">Elegir</button>` : ''}
                  <button class="btn btn-soft" style="padding:7px 10px;font-size:0.86rem" data-del-student="${escapeHtml(st.id)}" title="Borrar perfil">🗑️</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>`;

    const html = `
      <p style="margin:0 0 12px;color:#475569;font-weight:700">
        Escribí otro nombre para entrar o tocá un alumno guardado:
      </p>
      <form id="modal-quick-login" style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap">
        <input
          id="modal-quick-name"
          class="name-input"
          type="text"
          maxlength="28"
          placeholder="Nombre de otro alumno..."
          autocomplete="off"
          style="flex:1;min-width:190px;padding:10px 14px;font-size:1rem;text-align:left"
          required
        />
        <button type="submit" class="btn btn-ok" style="padding:10px 16px">Entrar ➔</button>
      </form>
      ${listHtml}
      <div class="db-actions-bar">
        <button class="btn btn-soft" id="btn-new-student">🏠 Pantalla de bienvenida</button>
        <button class="btn btn-soft" id="btn-export-db">💾 Guardar copia (.json)</button>
        <button class="btn btn-soft" id="btn-import-db">📂 Cargar copia</button>
        <input type="file" id="input-import-db" accept=".json,application/json" style="display:none" />
      </div>
    `;

    openModal('👥 Cambiar Alumno / Base de Datos', html);

    document.getElementById('modal-quick-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('modal-quick-name');
      const nameVal = input.value.trim();
      if (!nameVal) return;
      window.APP.sound.success();
      try {
        state = await window.APP.db.loginOrCreate(nameVal);
        if (!state) throw new Error('Ingresá un nombre válido de hasta 28 caracteres.');
        await refreshStudentCache();
        nav.persistenceError = null;
        nav.view = 'home';
        closeModal();
        render();
      } catch (err) {
        nav.persistenceError = err.message || 'No se pudo iniciar sesión.';
        closeModal();
        render();
      }
    });

    document.querySelectorAll('[data-switch-student]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        window.APP.sound.click();
        try {
          const picked = await window.APP.db.getStudent(btn.dataset.switchStudent);
          if (picked) {
            window.APP.db.setLastStudentId(picked.id);
            state = picked;
            nav.persistenceError = null;
            nav.view = 'home';
            closeModal();
            render();
          }
        } catch (err) {
          nav.persistenceError = err.message || 'No se pudo abrir el perfil.';
          closeModal();
          render();
        }
      });
    });

    document.querySelectorAll('[data-del-student]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const targetId = btn.dataset.delStudent;
        const st = cachedStudents.find((s) => s.id === targetId);
        if (!confirm(`¿Borrar el perfil y progreso de "${st ? st.name : targetId}"?`)) return;
        try {
          await window.APP.db.deleteStudent(targetId);
          await refreshStudentCache();
          if (state.id === targetId) {
            state = emptyState();
            nav.view = 'login';
            closeModal();
            render();
          } else {
            openStudentsModal();
          }
        } catch (err) {
          nav.persistenceError = err.message || 'No se pudo borrar el perfil.';
          closeModal();
          render();
        }
      });
    });

    document.getElementById('btn-new-student').addEventListener('click', () => {
      window.APP.sound.click();
      window.APP.db.setLastStudentId(null);
      state = emptyState();
      nav.view = 'login';
      closeModal();
      render();
    });

    document.getElementById('btn-export-db').addEventListener('click', async () => {
      const json = await window.APP.db.exportAllJSON();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `progreso-aventura-1cb-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    const fileInput = document.getElementById('input-import-db');
    document.getElementById('btn-import-db').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const count = await window.APP.db.importJSON(text);
        alert(`¡Listo! Se importaron ${count} perfil(es) a la base de datos.`);
        openStudentsModal();
      } catch (_) {
        alert('No se pudo leer el archivo .json de respaldo.');
      }
    });
  }

  function openAiModal(defaultTab) {
    const tab = defaultTab || 'analysis';
    const cfg = window.APP.ai.getConfig();
    const mistakes = (nav.sessionMistakes && nav.sessionMistakes.length > 0)
      ? nav.sessionMistakes
      : (state.lastSessionMistakes || []);
    const reports = state.aiReports || [];
    const analysisHtml = `
      <div>
        <h4 style="margin:0 0 10px">Últimos errores registrados (${mistakes.length})</h4>
        ${mistakes.length === 0
          ? '<p style="color:var(--text-muted);font-weight:700">Todavía no hay errores en esta sesión. Cuando te equivoques en una pregunta, se guardará acá para que la IA te explique dónde está la confusión.</p>'
          : `<div class="ai-mistake-list">
              ${mistakes.map((m) => `
                <div class="ai-mistake-item">
                  <strong>${escapeHtml(m.subjectTitle || '')} • ${escapeHtml(m.tag)}: ${escapeHtml(m.prompt)}</strong>
                  <div style="color:#b91c1c;font-weight:700">❌ Tu respuesta: ${escapeHtml(m.studentAnswer)}</div>
                  <div style="color:#15803d;font-weight:700">✅ Correcto: ${escapeHtml(m.correctAnswer)}</div>
                </div>
              `).join('')}
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">
              <button class="btn btn-ok" id="btn-modal-analyze">🤖 Analizar ahora con IA NVIDIA</button>
              <button class="btn btn-soft" id="btn-modal-goto-cfg">🔑 Configurar API Key</button>
            </div>
            <div id="modal-ai-output"></div>`
        }
        ${reports.length > 0 ? `
          <div style="margin-top:18px;border-top:2px solid var(--border);padding-top:14px">
            <h4 style="margin:0 0 10px">🗂️ Análisis anteriores guardados</h4>
            ${reports.slice(0, 3).map((r) => `
              <div class="guide-card" style="margin-bottom:10px">
                <h4>${escapeHtml(r.subjectTitle)} — ${escapeHtml(r.missionTitle)} (${r.mistakesCount} errores)</h4>
                <div style="font-size:0.9rem;color:#334155">${window.APP.ai.formatAiTextToHtml(r.report)}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;

    const configHtml = `
      <form id="ai-config-form">
        <div class="ai-field">
          <label for="ai-key-input">🔑 API Key de NVIDIA (nvapi-...)</label>
          <input
            id="ai-key-input"
            class="ai-input"
            type="password"
            placeholder="Pegá acá tu clave nvapi-..."
            value="${escapeHtml(cfg.apiKey)}"
            autocomplete="off"
          />
        </div>
        <div class="ai-field">
          <label>🧠 Modelo conectado</label>
          <div class="ai-input" aria-label="Modelo conectado">NVIDIA Nemotron 3.5 Rerank 1B</div>
          <small style="display:block;margin-top:6px;color:var(--text-muted)">Ordena las explicaciones y pistas disponibles para tus errores, así empezás por lo más relevante.</small>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">
          <button type="submit" class="btn btn-ok">💾 Guardar configuración</button>
          <button type="button" class="btn btn-soft" id="btn-ai-test">🧪 Probar conexión NVIDIA</button>
        </div>
        <div id="ai-server-key-status" class="ai-note" style="margin-bottom:12px">Consultando clave guardada en el servidor...</div>
        <div id="ai-cfg-status"></div>
        <div class="ai-note">
          💡 <strong>Tip importante:</strong> Si abrís la página directo haciendo doble clic en <code>index.html</code>, algunos navegadores bloquean la llamada a NVIDIA por seguridad (CORS). Para usar la IA sin bloqueos, abrí la app haciendo doble clic en <strong><code>iniciar-con-ia.bat</code></strong>.
        </div>
        <div class="ai-note" style="margin-top:10px">
          📝 La prueba escrita usa NVIDIA Nemotron 3.5 Lightning para evaluar respuestas abiertas. La API Key debe tener acceso a ese modelo.
        </div>
      </form>
    `;

    const html = `
      <div class="ai-tabs">
        <button class="ai-tab-btn ${tab === 'analysis' ? 'active' : ''}" data-aitab="analysis">📊 Análisis de Errores</button>
        <button class="ai-tab-btn ${tab === 'config' ? 'active' : ''}" data-aitab="config">⚙️ Configurar API NVIDIA</button>
      </div>
      ${tab === 'analysis' ? analysisHtml : configHtml}
    `;

    openModal('🤖 Tutor IA — NVIDIA Nemotron', html);

    document.querySelectorAll('[data-aitab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.APP.sound.click();
        openAiModal(btn.dataset.aitab);
      });
    });

    if (tab === 'analysis') {
      const gotoCfg = document.getElementById('btn-modal-goto-cfg');
      if (gotoCfg) gotoCfg.addEventListener('click', () => openAiModal('config'));

      const analyzeBtn = document.getElementById('btn-modal-analyze');
      if (analyzeBtn) {
        analyzeBtn.addEventListener('click', async () => {
          const out = document.getElementById('modal-ai-output');
          const currentCfg = window.APP.ai.getConfig();
          out.innerHTML = `<div class="ai-response-box">🤖 Analizando con NVIDIA (${escapeHtml(currentCfg.model)})...</div>`;
          try {
            const subjTitle = mistakes[0]?.subjectTitle || 'Práctica';
            const report = await window.APP.ai.analyzeSessionMistakes({
              studentName: state.name,
              subjectTitle: subjTitle,
              missionTitle: 'Repaso de errores',
              mistakes
            });
            state.aiReports = state.aiReports || [];
            state.aiReports.unshift({
              subjectTitle: subjTitle,
              missionTitle: 'Análisis manual',
              mistakesCount: mistakes.length,
              report,
              at: new Date().toISOString()
            });
            state.aiReports = state.aiReports.slice(0, 10);
            saveState();
            out.innerHTML = `<div class="ai-response-box">${window.APP.ai.formatAiTextToHtml(report)}</div>`;
          } catch (err) {
            const msgErr = err.message === 'LOCAL_SERVER_OFFLINE'
              ? 'El servidor local está apagado. Cerrá esta página y abrí <code>iniciar-con-ia.bat</code>; dejá esa ventana abierta mientras usás la app.'
              : err.message === 'CORS_BLOCKED'
                ? 'El navegador bloqueó la conexión directa por CORS. Ejecutá <code>iniciar-con-ia.bat</code> para usar el servidor proxy local.'
                : escapeHtml(err.message);
            out.innerHTML = `<div class="ai-note" style="background:#fee2e2;border-color:#fca5a5;color:#7f1d1d">⚠️ ${msgErr}</div>`;
          }
        });
      }
    } else {
      const keyStatusEl = document.getElementById('ai-server-key-status');
      window.APP.ai.getServerConfigStatus().then((config) => {
        keyStatusEl.innerHTML = config.configured
          ? '✅ La clave está guardada de forma protegida en el servidor y se comparte con los equipos que usan esta dirección.'
          : 'Todavía no hay una clave guardada en el servidor.';
      }).catch((err) => {
        const message = err.message === 'LOCAL_SERVER_OFFLINE'
          ? 'El servidor está apagado. Iniciá la app con iniciar-con-ia.bat.'
          : err.message || 'error desconocido';
        keyStatusEl.innerHTML = `<span style="color:#991b1b">No se pudo consultar el servidor: ${escapeHtml(message)}</span>`;
      });

      document.getElementById('ai-config-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const apiKey = document.getElementById('ai-key-input').value.trim();
        const statusEl = document.getElementById('ai-cfg-status');
        if (!apiKey) {
          try {
            const config = await window.APP.ai.getServerConfigStatus();
            statusEl.innerHTML = config.configured
              ? '<div class="ai-note" style="margin-bottom:12px">La clave que ya está guardada en el servidor se conserva. El campo vacío no la elimina.</div>'
              : '<div class="ai-note" style="margin-bottom:12px">Pegá tu API Key de NVIDIA antes de guardar.</div>';
          } catch (err) {
            const message = err.message === 'LOCAL_SERVER_OFFLINE'
              ? 'El servidor está apagado. Iniciá la app con iniciar-con-ia.bat.'
              : err.message || 'No se pudo consultar el servidor.';
            statusEl.innerHTML = `<div class="ai-note sim-exam-error">${escapeHtml(message)}</div>`;
          }
          return;
        }
        try {
          await window.APP.ai.saveConfig({ apiKey });
          statusEl.innerHTML =
            '<div class="ai-note" style="background:#dcfce7;border-color:#86efac;color:#166534;margin-bottom:12px">✅ Clave guardada de forma protegida en el servidor. No se borra si el campo queda vacío.</div>';
          keyStatusEl.textContent = '✅ Clave guardada en el servidor para todos los equipos que usan esta dirección.';
        } catch (err) {
          const message = err.message === 'LOCAL_SERVER_OFFLINE'
            ? 'El servidor está apagado. Iniciá la app con iniciar-con-ia.bat y volvé a intentar.'
            : err.message || 'error desconocido';
          statusEl.innerHTML = `<div class="ai-note sim-exam-error">No se pudo guardar la clave en el servidor: ${escapeHtml(message)}</div>`;
        }
      });

      document.getElementById('btn-ai-test').addEventListener('click', async () => {
        const statusEl = document.getElementById('ai-cfg-status');
        try {
          const apiKey = document.getElementById('ai-key-input').value.trim();
          if (apiKey) await window.APP.ai.saveConfig({ apiKey });
          statusEl.innerHTML = '<div class="ai-note" style="margin-bottom:12px">⏳ Probando conexión con NVIDIA Nemotron...</div>';
          const reply = await window.APP.ai.testNvidiaConnection();
          statusEl.innerHTML = `<div class="ai-note" style="background:#dcfce7;border-color:#86efac;color:#166534;margin-bottom:12px">✅ ${escapeHtml(reply)}</div>`;
        } catch (err) {
          const msgErr = err.message === 'NO_KEY'
            ? 'Ingresá tu API Key de NVIDIA (nvapi-...) primero.'
            : err.message === 'LOCAL_SERVER_OFFLINE'
              ? 'El servidor local está apagado. Cerrá esta página y abrí <code>iniciar-con-ia.bat</code>; dejá esa ventana abierta.'
            : err.message === 'CORS_BLOCKED'
              ? 'Bloqueado por CORS en el navegador. Abrí la página con doble clic en iniciar-con-ia.bat.'
              : escapeHtml(err.message);
          statusEl.innerHTML = `<div class="ai-note" style="background:#fee2e2;border-color:#fca5a5;color:#7f1d1d;margin-bottom:12px">⚠️ ${msgErr}</div>`;
        }
      });
    }
  }

  function openGuideModal(subjectId) {
    const subj = window.APP.subjects[subjectId];
    const html = `
      <div class="guide-grid">
        ${subj.guide.map((item) => `
          <div class="guide-card">
            <h4>${item.q}</h4>
            <p>${item.a}</p>
          </div>
        `).join('')}
      </div>
    `;
    openModal(`📖 Guía Rápida — ${subj.title}`, html);
  }

  /* ================== BOOTSTRAP ================== */
  document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('btn-home').addEventListener('click', () => {
      window.APP.sound.click();
      nav.view = state.id ? 'home' : 'login';
      render();
    });
    document.getElementById('btn-student').addEventListener('click', () => {
      window.APP.sound.click();
      openStudentsModal();
    });
    document.getElementById('btn-badges').addEventListener('click', () => {
      window.APP.sound.click();
      openBadgesModal();
    });
    document.getElementById('btn-ai').addEventListener('click', () => {
      window.APP.sound.click();
      openAiModal('analysis');
    });
    document.getElementById('btn-sound').addEventListener('click', () => {
      state.muted = !state.muted;
      saveState();
      updateHUD();
      if (!state.muted) window.APP.sound.click();
    });
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });

    try {
      await refreshStudentCache();
      const lastId = window.APP.db ? window.APP.db.getLastStudentId() : null;
      if (lastId) {
        const found = await window.APP.db.getStudent(lastId);
        if (found) {
          state = found;
          nav.view = 'home';
        }
      }
    } catch (err) {
      nav.persistenceError = err.message || 'No se pudo cargar el almacenamiento de perfiles.';
    }
    render();
  });
})();
