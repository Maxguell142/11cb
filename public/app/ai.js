(function () {
  window.APP = window.APP || {};

  const CFG_KEY = 'aventura_1cb_nvidia_cfg_v1';
  const MODEL_ID = 'nvidia/nemotron-3.5-rerank-1b';
  const DIRECT_NVIDIA_URL = 'https://ai.api.nvidia.com/v1/retrieval/nvidia/nemotron-3.5-rerank-1b/reranking';
  const SERVER_API_MISSING = 'El servidor no reconoce las rutas nuevas de NVIDIA (HTTP 404). Cerrá cualquier servidor anterior y volvé a abrir iniciar-con-ia.bat; la dirección debe usar el puerto 3000.';
  const PRESET_MODELS = [{ id: MODEL_ID, label: 'NVIDIA Nemotron 3.5 Rerank 1B' }];

  function getConfig() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
      return { apiKey: parsed.apiKey || '', model: MODEL_ID };
    } catch (_) {
      return { apiKey: '', model: MODEL_ID };
    }
  }

  function proxyUrl(route) {
    return window.location.protocol === 'file:'
      ? `http://127.0.0.1:3000${route}`
      : route;
  }

  async function saveConfig(cfg) {
    const apiKey = String(cfg.apiKey || '').trim();
    if (!apiKey) return false;
    let response;
    try {
      response = await fetch(proxyUrl('/api/nvidia/config'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey })
      });
    } catch (err) {
      if (err instanceof TypeError) throw new Error('LOCAL_SERVER_OFFLINE');
      throw err;
    }
    const data = await response.json().catch(() => null);
    if (response.status === 404) throw new Error(SERVER_API_MISSING);
    if (!response.ok || !data || data.configured !== true) {
      throw new Error((data && data.error) || `Error HTTP ${response.status}`);
    }
    return true;
  }

  async function getServerConfigStatus() {
    let response;
    try {
      response = await fetch(proxyUrl('/api/nvidia/config'));
    } catch (err) {
      if (err instanceof TypeError) throw new Error('LOCAL_SERVER_OFFLINE');
      throw err;
    }
    const data = await response.json().catch(() => null);
    if (response.status === 404) throw new Error(SERVER_API_MISSING);
    if (!response.ok || !data || typeof data.configured !== 'boolean') {
      throw new Error((data && data.error) || `Error HTTP ${response.status}`);
    }
    return data;
  }

  async function hasLocalProxy() {
    if (!window.location.protocol.startsWith('http')) return false;
    try {
      const r = await fetch('/api/health');
      if (!r.ok) return false;
      const d = await r.json();
      return !!(d && d.proxy === 'nvidia-rerank');
    } catch (_) { return false; }
  }

  async function rankPassages(query, passages) {
    const cfg = getConfig();
    const payload = {
      model: MODEL_ID,
      query: { text: query },
      passages: passages.map((text) => ({ text })),
      truncate: 'END'
    };

    let response;
    let usingLocalProxy = false;
    if (await hasLocalProxy()) {
      usingLocalProxy = true;
      response = await fetch('/api/nvidia/rerank', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, ...(cfg.apiKey ? { apiKey: cfg.apiKey } : {}) })
      });
    } else if (window.location.protocol === 'file:') {
      try {
        usingLocalProxy = true;
        response = await fetch('http://127.0.0.1:3000/api/nvidia/rerank', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, ...(cfg.apiKey ? { apiKey: cfg.apiKey } : {}) })
        });
      } catch (_) { throw new Error('LOCAL_SERVER_OFFLINE'); }
    } else {
      if (!cfg.apiKey) throw new Error('NO_KEY');
      try {
        response = await fetch(DIRECT_NVIDIA_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.apiKey}` },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        if (err instanceof TypeError || String(err.message).includes('Failed to fetch')) throw new Error('CORS_BLOCKED');
        throw err;
      }
    }
    const data = await response.json().catch(() => ({}));
    if (usingLocalProxy && response.status === 404) throw new Error(SERVER_API_MISSING);
    if (!response.ok) {
      const detail = Array.isArray(data.detail) ? data.detail.map((item) => item.msg).join('; ') : data.detail;
      throw new Error(data.error || detail || data.message || `Error HTTP ${response.status}`);
    }
    return data.rankings || [];
  }

  async function gradeSimulatedExam({ subjectTitle, questions }) {
    const cfg = getConfig();
    if (!window.location.protocol.startsWith('http')) throw new Error('LOCAL_SERVER_OFFLINE');

    let response;
    try {
      response = await fetch('/api/nvidia/grade-exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(cfg.apiKey ? { apiKey: cfg.apiKey } : {}),
          subjectTitle,
          questions: questions.map((question) => ({
            prompt: question.prompt,
            context: question.context,
            referenceAnswer: question.referenceAnswer,
            studentAnswer: question.studentAnswer
          }))
        })
      });
    } catch (err) {
      if (err instanceof TypeError) throw new Error('LOCAL_SERVER_OFFLINE');
      throw err;
    }

    const data = await response.json().catch(() => null);
    if (response.status === 404) throw new Error(SERVER_API_MISSING);
    if (!response.ok) {
      throw new Error((data && data.error) || `Error HTTP ${response.status}`);
    }
    if (
      !data ||
      !Number.isInteger(data.grade) ||
      data.grade < 1 ||
      data.grade > 10 ||
      !Array.isArray(data.evaluations) ||
      data.evaluations.length !== questions.length ||
      data.evaluations.some((evaluation) => (
        !evaluation ||
        typeof evaluation.score !== 'number' ||
        evaluation.score < 0 ||
        evaluation.score > 1 ||
        !['correct', 'partial', 'incorrect'].includes(evaluation.outcome) ||
        typeof evaluation.strengths !== 'string' ||
        typeof evaluation.errors !== 'string' ||
        typeof evaluation.reinforce !== 'string' ||
        typeof evaluation.suggestedAnswer !== 'string'
      )) ||
      typeof data.overallFeedback !== 'string'
    ) {
      throw new Error('NVIDIA devolvió una evaluación con formato inválido. Intentá nuevamente.');
    }
    return data;
  }

  function passageForMistake(m) {
    return [
      `Tema: ${m.tag || m.subjectTitle || 'Actividad'}`,
      `Consigna: ${m.prompt || ''}`,
      `Respuesta del alumno: ${m.studentAnswer || ''}`,
      `Respuesta correcta: ${m.correctAnswer || ''}`,
      m.explanation ? `Explicación: ${m.explanation}` : '',
      m.hint ? `Pista: ${m.hint}` : ''
    ].filter(Boolean).join('\n');
  }

  async function analyzeSessionMistakes({ subjectTitle, missionTitle, mistakes }) {
    if (!mistakes || mistakes.length === 0) return '¡No tuviste ningún error en esta sesión! Dominaste todas las consignas.';
    const passages = mistakes.map(passageForMistake);
    const query = `Ayuda a un estudiante de primer año a repasar estos errores de ${subjectTitle || 'la materia'} en ${missionTitle || 'la actividad'}. Ordená primero los fragmentos que mejor explican qué concepto debe repasar y cómo corregir su respuesta. Errores: ${mistakes.map((m) => `${m.tag || ''}: respondió ${m.studentAnswer || ''}; era ${m.correctAnswer || ''}`).join('. ')}`;
    const rankings = await rankPassages(query, passages);
    const ordered = rankings
      .filter((r) => Number.isInteger(r.index) && passages[r.index])
      .map((r) => ({ mistake: mistakes[r.index], logit: r.logit }));
    const fallback = mistakes.map((mistake) => ({ mistake }));
    const selected = (ordered.length ? ordered : fallback).slice(0, 5);
    const items = selected.map(({ mistake: m }, i) => {
      const answer = m.correctAnswer ? `La respuesta correcta era **${m.correctAnswer}**.` : '';
      const explanation = m.explanation ? ` ${m.explanation}` : '';
      const hint = m.hint ? ` **Pista:** ${m.hint}` : '';
      return `**${i + 1}. ${m.tag || m.subjectTitle || 'Repasemos este tema'}**\n${m.prompt ? `Consigna: ${m.prompt}\n` : ''}Vos respondiste **${m.studentAnswer || 'otra opción'}**. ${answer}${explanation}${hint}`.trim();
    });
    return `**🔍 Empezá por estos temas**\nNemotron ordenó tus errores según qué contenidos conviene repasar primero.\n\n${items.join('\n\n')}\n\n**🚀 Vas aprendiendo: cada error te muestra qué practicar.**`;
  }

  async function testNvidiaConnection() {
    const rankings = await rankPassages('¿Cuál fragmento explica qué es un sustantivo?', [
      'Un sustantivo es una palabra que nombra personas, animales, lugares, objetos o ideas.',
      'La fotosíntesis es el proceso por el que las plantas producen su alimento.'
    ]);
    if (!rankings.length) throw new Error('NVIDIA no devolvió resultados para ordenar.');
    return 'Conexión lista: Nemotron ordenó los contenidos de prueba.';
  }

  function buildLocalFallbackAnalysis(mistakes) {
    if (!mistakes || mistakes.length === 0) return '¡Excelente! No cometiste errores en esta sesión.';
    return mistakes.map((m, i) => (
      `**${i + 1}. ${m.tag || 'Actividad'}:** Te confundiste al elegir **${m.studentAnswer}**. ` +
      `La idea clave era **${m.correctAnswer}**. ${m.hint ? 'Pista: ' + m.hint : ''}`
    )).join('\n\n');
  }

  function formatAiTextToHtml(text) {
    const escaped = String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const bolded = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    return bolded.split(/\n{2,}/).map((block) => `<p style="margin:0 0 10px;line-height:1.55">${block.replace(/\n/g, '<br/>')}</p>`).join('');
  }

  window.APP.ai = { PRESET_MODELS, getConfig, saveConfig, getServerConfigStatus, analyzeSessionMistakes, gradeSimulatedExam, testNvidiaConnection, buildLocalFallbackAnalysis, formatAiTextToHtml };
})();
