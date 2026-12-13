const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const keyStore = require('./key-store');

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const NVIDIA_URL = 'https://ai.api.nvidia.com/v1/retrieval/nvidia/nemotron-3.5-rerank-1b/reranking';
const NVIDIA_CHAT_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const NVIDIA_GRADING_MODEL = 'nvidia/nemotron-3.5-lightning-30b-a3b';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.pdf': 'application/pdf'
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 2 * 1024 * 1024) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function hasAnswer(answer) {
  return answer.trim().length > 0;
}

function isClearlyNonAnswer(answer) {
  const normalized = answer
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ');
  const compact = normalized.replace(/\s/g, '');
  return /^[a-z]$/.test(compact) ||
    new Set(['puede ser', 'tal vez', 'quizas', 'no se', 'no lo se', 'no entiendo', 'no recuerdo']).has(normalized);
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const apiKey = secretKey || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !apiKey) return null;
  return {
    url: url.replace(/\/+$/, ''),
    apiKey,
    authorizationToken: secretKey ? null : apiKey
  };
}

function normalizeStudentId(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_');
}

async function requestSupabase(pathname, options) {
  const config = getSupabaseConfig();
  if (!config) {
    const error = new Error('Supabase no está configurado en el servidor.');
    error.code = 'SUPABASE_NOT_CONFIGURED';
    throw error;
  }

  const response = await fetch(`${config.url}/rest/v1/${pathname}`, {
    ...options,
    headers: {
      apikey: config.apiKey,
      ...(config.authorizationToken
        ? { Authorization: `Bearer ${config.authorizationToken}` }
        : {}),
      'Content-Type': 'application/json',
      ...(options && options.headers)
    }
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Supabase respondió HTTP ${response.status}: ${text.slice(0, 500)}`);
  }
  return text ? JSON.parse(text) : null;
}

function studentFromRow(row) {
  const payload = row.payload && typeof row.payload === 'object' ? row.payload : {};
  return {
    ...payload,
    id: row.id,
    name: row.name,
    createdAt: row.created_at || payload.createdAt,
    updatedAt: row.updated_at || payload.updatedAt
  };
}

function studentToRow(student) {
  const now = new Date().toISOString();
  return {
    id: student.id,
    name: student.name,
    payload: student,
    created_at: student.createdAt || now,
    updated_at: now
  };
}

function validateStudent(student) {
  if (
    !student ||
    typeof student !== 'object' ||
    typeof student.name !== 'string' ||
    student.name.trim().length < 1 ||
    student.name.trim().length > 28 ||
    typeof student.id !== 'string' ||
    normalizeStudentId(student.name) !== student.id ||
    !Number.isFinite(Number(student.xp)) ||
    !student.completed ||
    typeof student.completed !== 'object' ||
    !student.attempts ||
    typeof student.attempts !== 'object' ||
    JSON.stringify(student).length > 1024 * 1024
  ) {
    return false;
  }
  return true;
}

async function evaluateExamAnswer(question, subjectTitle, apiKey) {
  const messages = [
    {
      role: 'system',
      content: [
        'Sos un profesor estricto y justo que evalúa UNA sola respuesta abierta de un estudiante de primer año.',
        'Compará exclusivamente la pregunta y la respuesta del estudiante con la respuesta de referencia. Aceptá paráfrasis que expresen la misma idea.',
        'No agregues datos externos, no mezcles otras preguntas y no atribuyas al estudiante ideas que no escribió.',
        'No supongas que hay opciones múltiples. Una letra aislada no debe interpretarse como una opción elegida.',
        'Una respuesta vaga que no explica ni menciona una idea relacionada con la pregunta no demuestra comprensión y debe obtener score 0. Si contiene solo una parte relevante, asigná un score parcial bajo y explicá qué falta.',
        'No inventes aciertos. strengths debe describir únicamente ideas presentes literalmente en la respuesta; si no hay ninguna, dejalo vacío.',
        'Asigná un score entre 0 y 1 según el contenido escrito: 1 solo si responde correctamente y con suficiente contenido; 0 si no responde o es irrelevante.',
        'Devolvé únicamente JSON válido, sin Markdown ni texto adicional, con esta forma exacta: {"score":0.0,"strengths":"...","errors":"...","reinforce":"..."}'
      ].join(' ')
    },
    {
      role: 'user',
      content: JSON.stringify({
        materia: subjectTitle,
        pregunta: question.prompt,
        respuestaDeReferencia: question.referenceAnswer,
        respuestaDelEstudiante: question.studentAnswer
      })
    }
  ];

  const upstream = await fetch(NVIDIA_CHAT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: NVIDIA_GRADING_MODEL,
      messages,
      temperature: 0.1,
      max_tokens: 800,
      stream: false,
      chat_template_kwargs: { enable_thinking: false }
    })
  });

  const upstreamText = await upstream.text();
  if (!upstream.ok) {
    throw new Error(`NVIDIA respondió HTTP ${upstream.status}: ${upstreamText.slice(0, 1000)}`);
  }

  const completion = JSON.parse(upstreamText);
  const content = completion.choices && completion.choices[0] &&
    completion.choices[0].message && completion.choices[0].message.content;
  const result = JSON.parse(content);
  if (
    !result ||
    typeof result.score !== 'number' ||
    result.score < 0 ||
    result.score > 1 ||
    typeof result.strengths !== 'string' ||
    typeof result.errors !== 'string' ||
    typeof result.reinforce !== 'string'
  ) {
    throw new Error('NVIDIA devolvió una evaluación con formato inválido. Intentá nuevamente.');
  }

  if (isClearlyNonAnswer(question.studentAnswer)) {
    return {
      score: 0,
      strengths: '',
      errors: 'La respuesta no demuestra comprensión del tema; no contiene una explicación o idea suficiente para responder la pregunta.',
      reinforce: 'Respondé con tus propias palabras e incluí una idea relacionada con la pregunta.',
      suggestedAnswer: question.referenceAnswer,
      outcome: 'incorrect'
    };
  }

  return {
    ...result,
    suggestedAnswer: question.referenceAnswer,
    outcome: result.score >= 0.8 ? 'correct' : result.score >= 0.35 ? 'partial' : 'incorrect'
  };
}

const server = http.createServer(async (req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  if (req.method === 'GET' && urlPath === '/api/health') {
    sendJson(res, 200, { ok: true, proxy: 'nvidia-rerank' });
    return;
  }

  if (urlPath === '/api/students') {
    const requestUrl = new URL(req.url || '/api/students', 'http://localhost');
    const supabaseConfig = getSupabaseConfig();

    if (req.method === 'GET' && requestUrl.searchParams.has('status')) {
      sendJson(res, 200, { configured: Boolean(supabaseConfig) });
      return;
    }

    if (!supabaseConfig) {
      sendJson(res, 503, {
        code: 'SUPABASE_NOT_CONFIGURED',
        error: 'El almacenamiento compartido no está configurado. Los perfiles siguen guardándose en este navegador.'
      });
      return;
    }

    try {
      if (req.method === 'GET') {
        const studentId = requestUrl.searchParams.get('id');
        const params = new URLSearchParams({
          select: 'id,name,payload,created_at,updated_at',
          order: 'updated_at.desc'
        });
        if (studentId) {
          if (normalizeStudentId(studentId) !== studentId) {
            sendJson(res, 400, { error: 'El nombre de usuario no es válido.' });
            return;
          }
          params.set('id', `eq.${studentId}`);
          params.set('limit', '1');
        }
        const rows = await requestSupabase(`students?${params}`);
        sendJson(res, 200, studentId
          ? (rows[0] ? studentFromRow(rows[0]) : null)
          : rows.map(studentFromRow));
        return;
      }

      if (req.method !== 'POST') {
        sendJson(res, 405, { error: 'Método no permitido.' });
        return;
      }

      const body = JSON.parse((await readBody(req)) || '{}');
      if (body.action === 'login') {
        const name = typeof body.name === 'string' ? body.name.trim() : '';
        const id = normalizeStudentId(name);
        if (!name || name.length > 28 || !id) {
          sendJson(res, 400, { error: 'Ingresá un nombre de hasta 28 caracteres.' });
          return;
        }

        const query = new URLSearchParams({
          select: 'id,name,payload,created_at,updated_at',
          id: `eq.${id}`,
          limit: '1'
        });
        const existingRows = await requestSupabase(`students?${query}`);
        if (existingRows[0]) {
          sendJson(res, 200, studentFromRow(existingRows[0]));
          return;
        }

        const now = new Date().toISOString();
        const student = {
          id,
          name,
          avatar: typeof body.avatar === 'string' && ['🚀', '🦊', '🐼', '🦁', '🐙', '⚡', '🎨', '🪚'].includes(body.avatar)
            ? body.avatar
            : '🚀',
          xp: 0,
          streak: 0,
          bestStreak: 0,
          completed: {},
          attempts: {},
          muted: false,
          createdAt: now,
          updatedAt: now
        };
        const insertedRows = await requestSupabase('students?on_conflict=id', {
          method: 'POST',
          headers: { Prefer: 'resolution=ignore-duplicates,return=representation' },
          body: JSON.stringify(studentToRow(student))
        });
        if (insertedRows[0]) {
          sendJson(res, 200, studentFromRow(insertedRows[0]));
          return;
        }
        const concurrentRows = await requestSupabase(`students?${query}`);
        sendJson(res, 200, concurrentRows[0] ? studentFromRow(concurrentRows[0]) : student);
        return;
      }

      if (body.action === 'save') {
        if (!validateStudent(body.student)) {
          sendJson(res, 400, { error: 'El perfil del alumno tiene datos inválidos.' });
          return;
        }
        const rows = await requestSupabase('students?on_conflict=id', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
          body: JSON.stringify(studentToRow(body.student))
        });
        sendJson(res, 200, rows[0] ? studentFromRow(rows[0]) : body.student);
        return;
      }

      if (body.action === 'delete') {
        if (typeof body.id !== 'string' || normalizeStudentId(body.id) !== body.id) {
          sendJson(res, 400, { error: 'El usuario indicado no es válido.' });
          return;
        }
        const params = new URLSearchParams({ id: `eq.${body.id}` });
        await requestSupabase(`students?${params}`, { method: 'DELETE' });
        sendJson(res, 200, { deleted: true });
        return;
      }

      sendJson(res, 400, { error: 'La acción solicitada no es válida.' });
    } catch (err) {
      if (err.code === 'SUPABASE_NOT_CONFIGURED') {
        sendJson(res, 503, { code: err.code, error: err.message });
        return;
      }
      console.error('Error de almacenamiento de perfiles en Supabase:', err.message);
      sendJson(res, 502, { error: 'No se pudieron guardar o cargar los perfiles en Supabase. Revisá la conexión y volvé a intentar.' });
    }
    return;
  }

  if (req.method === 'GET' && urlPath === '/api/nvidia/config') {
    sendJson(res, 200, { configured: keyStore.isConfigured() });
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/nvidia/config') {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw || '{}');
      if (typeof body.apiKey !== 'string' || !body.apiKey.trim() || body.apiKey.length > 1024) {
        sendJson(res, 400, { error: 'Ingresá una API Key válida. La clave guardada no se modificó.' });
        return;
      }
      await keyStore.saveApiKey(body.apiKey.trim());
      sendJson(res, 200, { configured: true });
    } catch (err) {
      sendJson(res, 500, { error: 'No se pudo guardar la clave protegida en el servidor: ' + err.message });
    }
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/nvidia/rerank') {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw || '{}');
      const authHeader = req.headers.authorization || '';
      const apiKey = (await keyStore.getApiKey()) ||
        body.apiKey ||
        (authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '');

      if (typeof apiKey !== 'string' || !apiKey) {
        sendJson(res, 400, { error: 'Falta la API Key de NVIDIA (nvapi-...).' });
        return;
      }

      if (!body.query || typeof body.query.text !== 'string' || !Array.isArray(body.passages) || body.passages.length === 0) {
        sendJson(res, 400, { error: 'La consulta debe incluir query.text y al menos un fragmento en passages.' });
        return;
      }

      const payload = {
        model: 'nvidia/nemotron-3.5-rerank-1b',
        query: body.query,
        passages: body.passages,
        truncate: body.truncate === 'END' ? 'END' : 'NONE'
      };

      const upstream = await fetch(NVIDIA_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify(payload)
      });

      const text = await upstream.text();
      res.writeHead(upstream.status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(text);
    } catch (err) {
      sendJson(res, 502, { error: 'Error al conectar con el servicio de ranking de NVIDIA: ' + err.message });
    }
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/nvidia/grade-exam') {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw || '{}');
      const questions = body.questions;

      if (
        typeof body.subjectTitle !== 'string' ||
        !Array.isArray(questions) ||
        questions.length < 1 ||
        questions.length > 10 ||
        questions.some((question) => (
          !question ||
          typeof question.prompt !== 'string' ||
          typeof question.context !== 'string' ||
          typeof question.referenceAnswer !== 'string' ||
          typeof question.studentAnswer !== 'string' ||
          question.prompt.length > 3000 ||
          question.context.length > 12000 ||
          question.referenceAnswer.length > 6000 ||
          question.studentAnswer.length > 6000
        ))
      ) {
        sendJson(res, 400, { error: 'La prueba debe incluir entre 1 y 10 preguntas válidas y respuestas de hasta 6000 caracteres.' });
        return;
      }

      const makeNoAnswerEvaluation = (question) => ({
        score: 0,
        strengths: '',
        errors: 'No respondiste esta pregunta; las respuestas en blanco se califican como incorrectas.',
        reinforce: 'Escribí una respuesta con contenido relacionado con la pregunta.',
        suggestedAnswer: question.referenceAnswer,
        outcome: 'incorrect'
      });
      const answeredQuestions = questions.filter((question) => hasAnswer(question.studentAnswer));
      if (answeredQuestions.length === 0) {
        sendJson(res, 200, {
          grade: 1,
          overallFeedback: 'No respondiste ninguna pregunta. Las respuestas en blanco se calificaron como incorrectas; completá la prueba para recibir una evaluación de tus conocimientos.',
          evaluations: questions.map(makeNoAnswerEvaluation)
        });
        return;
      }

      const apiKey = (await keyStore.getApiKey()) || body.apiKey || '';
      if (typeof apiKey !== 'string' || !apiKey) {
        sendJson(res, 400, { error: 'Falta la API Key de NVIDIA (nvapi-...).' });
        return;
      }

      const evaluations = [];
      for (const question of questions) {
        evaluations.push(hasAnswer(question.studentAnswer)
          ? await evaluateExamAnswer(question, body.subjectTitle, apiKey)
          : makeNoAnswerEvaluation(question));
      }
      const unansweredCount = questions.length - answeredQuestions.length;
      const average = evaluations.reduce((sum, evaluation) => sum + evaluation.score, 0) / evaluations.length;
      const grade = Math.max(1, Math.min(10, Math.round(average * 10)));
      const overallFeedback = unansweredCount > 0
        ? `${unansweredCount} de ${questions.length} respuestas quedaron en blanco y se calificaron como incorrectas. Revisá la devolución de cada pregunta y completá la prueba.`
        : 'Cada respuesta fue evaluada por separado comparándola con su referencia. Revisá los comentarios de cada pregunta para ver tus aciertos y lo que podés reforzar.';

      sendJson(res, 200, { grade, overallFeedback, evaluations });
    } catch (err) {
      sendJson(res, 502, { error: 'No se pudo analizar la prueba con NVIDIA: ' + err.message });
    }
    return;
  }

  const relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const fullPath = path.resolve(ROOT, relPath);
  if (!fullPath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

if (require.main === module) {
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Aventura 1 CB con Nemotron Rerank (NVIDIA proxy) activo en http://127.0.0.1:${PORT}`);
    const addresses = Object.values(os.networkInterfaces())
      .flat()
      .filter((address) => address && !address.internal && (address.family === 'IPv4' || address.family === 4))
      .map((address) => address.address);

    if (addresses.length) {
      console.log('Desde otra computadora de la misma red, abre:');
      addresses.forEach((address) => console.log(`  http://${address}:${PORT}`));
    } else {
      console.log('No se detectó una dirección IPv4 de red para compartir.');
    }
  });
}

module.exports = server;
