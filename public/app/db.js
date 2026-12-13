(function () {
  window.APP = window.APP || {};

  const DB_NAME = 'Aventura1CB_DB';
  const DB_VERSION = 1;
  const STORE_STUDENTS = 'students';
  const STORE_META = 'meta';
  const FALLBACK_STUDENTS_KEY = 'aventura_1cb_db_students_v1';
  const LAST_STUDENT_KEY = 'aventura_1cb_last_student_v1';
  const LEGACY_PROGRESS_KEY = 'aventura_1cb_progress_v1';

  const AVATARS = ['🚀', '🦊', '🐼', '🦁', '🐙', '⚡', '🎨', '🪚'];

  let dbInstance = null;
  let cloudConfigured = null;
  let storageMode = 'checking';
  let storageMessage = '';

  function normalizeId(name) {
    return String(name || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '_');
  }

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve) => {
      if (!window.indexedDB) {
        resolve(null);
        return;
      }
      try {
        const req = window.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_STUDENTS)) {
            db.createObjectStore(STORE_STUDENTS, { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains(STORE_META)) {
            db.createObjectStore(STORE_META, { keyPath: 'key' });
          }
        };
        req.onsuccess = (e) => {
          dbInstance = e.target.result;
          resolve(dbInstance);
        };
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  function readFallbackAll() {
    try {
      return JSON.parse(localStorage.getItem(FALLBACK_STUDENTS_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  function writeFallbackAll(map) {
    try {
      localStorage.setItem(FALLBACK_STUDENTS_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  async function apiRequest(path, options) {
    let response;
    try {
      response = await fetch(path, options);
    } catch (err) {
      throw new Error('No se pudo conectar con el almacenamiento de perfiles.');
    }

    let data;
    try {
      data = await response.json();
    } catch (err) {
      throw new Error('El servidor devolvió una respuesta inválida al gestionar perfiles.');
    }
    if (!response.ok) {
      throw new Error(data.error || 'No se pudo completar la operación de perfiles.');
    }
    return data;
  }

  async function isCloudConfigured() {
    if (cloudConfigured !== null) return cloudConfigured;

    try {
      const response = await fetch('/api/students?status=1');
      if (response.status === 404) {
        cloudConfigured = false;
        storageMode = 'local';
        storageMessage = 'El servidor de perfiles no está disponible; los datos quedan guardados solo en este navegador.';
        return false;
      }

      const status = await response.json();
      if (!response.ok || typeof status.configured !== 'boolean') {
        throw new Error(status.error || 'No se pudo consultar la configuración de perfiles.');
      }
      cloudConfigured = status.configured;
      storageMode = cloudConfigured ? 'cloud' : 'local';
      storageMessage = cloudConfigured
        ? ''
        : 'Supabase aún no está conectado; los perfiles se guardan solo en este navegador.';
      return cloudConfigured;
    } catch (err) {
      if (err instanceof TypeError) {
        cloudConfigured = false;
        storageMode = 'local';
        storageMessage = 'No se pudo contactar el servidor; los perfiles se guardan solo en este navegador.';
        return false;
      }
      storageMode = 'error';
      storageMessage = err.message || 'No se pudo consultar el almacenamiento de perfiles.';
      throw err;
    }
  }

  function getStorageStatus() {
    return { mode: storageMode, message: storageMessage };
  }

  function writeLocalStudent(student) {
    const fallback = readFallbackAll();
    fallback[student.id] = student;
    writeFallbackAll(fallback);
  }

  async function listStudents() {
    const fallbackList = Object.values(readFallbackAll());
    if (await isCloudConfigured()) {
      const remoteStudents = await apiRequest('/api/students');
      const remoteIds = new Set(remoteStudents.map((student) => student.id));
      for (const student of fallbackList) {
        if (!remoteIds.has(student.id)) {
          const migrated = await apiRequest('/api/students', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'save', student })
          });
          remoteStudents.push(migrated);
        }
      }
      remoteStudents.sort((a, b) =>
        (b.updatedAt || '').localeCompare(a.updatedAt || '')
      );
      return remoteStudents;
    }

    const db = await openDB();
    if (!db) {
      return fallbackList.sort((a, b) =>
        (b.updatedAt || '').localeCompare(a.updatedAt || '')
      );
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_STUDENTS, 'readonly');
        const store = tx.objectStore(STORE_STUDENTS);
        const req = store.getAll();
        req.onsuccess = () => {
          const map = {};
          fallbackList.forEach((s) => { if (s && s.id) map[s.id] = s; });
          (req.result || []).forEach((s) => { if (s && s.id) map[s.id] = s; });
          const list = Object.values(map).sort((a, b) =>
            (b.updatedAt || '').localeCompare(a.updatedAt || '')
          );
          resolve(list);
        };
        req.onerror = () => resolve(fallbackList);
      } catch (_) {
        resolve(fallbackList);
      }
    });
  }

  async function getStudent(id) {
    const cleanId = normalizeId(id);
    if (!cleanId) return null;
    if (await isCloudConfigured()) {
      const student = await apiRequest(`/api/students?id=${encodeURIComponent(cleanId)}`);
      if (student) writeLocalStudent(student);
      return student;
    }
    const db = await openDB();
    if (!db) {
      return readFallbackAll()[cleanId] || null;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_STUDENTS, 'readonly');
        const req = tx.objectStore(STORE_STUDENTS).get(cleanId);
        req.onsuccess = () => resolve(req.result || readFallbackAll()[cleanId] || null);
        req.onerror = () => resolve(readFallbackAll()[cleanId] || null);
      } catch (_) {
        resolve(readFallbackAll()[cleanId] || null);
      }
    });
  }

  async function saveStudent(student) {
    if (!student || !student.id) return student;
    student.completed = student.completed || {};
    student.attempts = student.attempts || {};
    student.updatedAt = new Date().toISOString();

    if (await isCloudConfigured()) {
      const saved = await apiRequest('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save', student })
      });
      writeLocalStudent(saved);
      return saved;
    }

    writeLocalStudent(student);
    const db = await openDB();
    if (!db) return student;
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_STUDENTS, 'readwrite');
      tx.objectStore(STORE_STUDENTS).put(student);
      tx.oncomplete = () => resolve(student);
      tx.onerror = () => resolve(student);
    });
  }

  async function deleteStudent(id) {
    const cleanId = normalizeId(id);
    if (await isCloudConfigured()) {
      await apiRequest('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', id: cleanId })
      });
    }
    const fallback = readFallbackAll();
    delete fallback[cleanId];
    writeFallbackAll(fallback);

    if (getLastStudentId() === cleanId) {
      setLastStudentId(null);
    }

    const db = await openDB();
    if (!db) return;
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_STUDENTS, 'readwrite');
      tx.objectStore(STORE_STUDENTS).delete(cleanId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async function loginOrCreate(rawName, chosenAvatar) {
    const cleanName = String(rawName || '').trim();
    const id = normalizeId(cleanName);
    if (!id || cleanName.length > 28) return null;

    if (await isCloudConfigured()) {
      const student = await apiRequest('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', name: cleanName, avatar: chosenAvatar })
      });
      writeLocalStudent(student);
      setLastStudentId(student.id);
      return student;
    }

    let existing = await getStudent(id);
    if (existing) {
      if (chosenAvatar && chosenAvatar !== existing.avatar) {
        existing.avatar = chosenAvatar;
      }
      existing.name = cleanName;
      await saveStudent(existing);
      setLastStudentId(existing.id);
      return existing;
    }

    // Check if there's legacy progress from before profiles existed (only adopt once if DB was empty)
    let legacy = null;
    const all = await listStudents();
    if (all.length === 0) {
      try {
        const rawLeg = localStorage.getItem(LEGACY_PROGRESS_KEY);
        if (rawLeg) legacy = JSON.parse(rawLeg);
      } catch (_) {}
    }

    const now = new Date().toISOString();
    const student = {
      id,
      name: cleanName,
      avatar: chosenAvatar || AVATARS[Math.floor(Math.random() * AVATARS.length)],
      xp: (legacy && legacy.xp) || 0,
      streak: (legacy && legacy.streak) || 0,
      bestStreak: (legacy && legacy.bestStreak) || 0,
      completed: (legacy && legacy.completed) || {},
      attempts: {},
      muted: !!(legacy && legacy.muted),
      createdAt: now,
      updatedAt: now
    };

    await saveStudent(student);
    setLastStudentId(student.id);
    return student;
  }

  function getLastStudentId() {
    try {
      return localStorage.getItem(LAST_STUDENT_KEY) || null;
    } catch (_) {
      return null;
    }
  }

  function setLastStudentId(id) {
    try {
      if (id) localStorage.setItem(LAST_STUDENT_KEY, id);
      else localStorage.removeItem(LAST_STUDENT_KEY);
    } catch (_) {}
  }

  async function exportAllJSON() {
    const students = await listStudents();
    return JSON.stringify(
      {
        app: 'Aventura 1° CB',
        exportedAt: new Date().toISOString(),
        students
      },
      null,
      2
    );
  }

  async function importJSON(jsonText) {
    const data = JSON.parse(jsonText);
    const list = Array.isArray(data.students) ? data.students : (data.id ? [data] : []);
    let count = 0;
    for (const s of list) {
      if (s && s.name) {
        s.id = normalizeId(s.id || s.name);
        s.completed = s.completed || {};
        s.attempts = s.attempts || {};
        await saveStudent(s);
        count++;
      }
    }
    return count;
  }

  window.APP.db = {
    AVATARS,
    normalizeId,
    getStorageStatus,
    listStudents,
    getStudent,
    saveStudent,
    deleteStudent,
    loginOrCreate,
    getLastStudentId,
    setLastStudentId,
    exportAllJSON,
    importJSON
  };
})();
