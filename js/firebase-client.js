// =========================================================================
// FIREBASE REALTIME DATABASE CLIENT (REST + SSE STREAMING, ZERO BUNDLER)
// =========================================================================
(function () {
  const RTDB_BASE_URL = 'https://sundaempire-50198-default-rtdb.asia-southeast1.firebasedatabase.app';

  let activeEventSource = null;
  let activePollTimer = null;
  let activeStreamPath = null;
  let roomMirror = null;

  function getPlayerSessionId() {
    if (!window.activePlayerId) {
      let saved = '';
      try {
        saved = sessionStorage.getItem('sunda_empire_player_id') || '';
      } catch (_) {}
      if (!saved) {
        saved = 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
        try {
          sessionStorage.setItem('sunda_empire_player_id', saved);
        } catch (_) {}
      }
      window.activePlayerId = saved;
    }
    return window.activePlayerId;
  }

  function buildUrl(path) {
    const clean = String(path || '').replace(/^\/+/, '');
    return `${RTDB_BASE_URL}/${clean}.json`;
  }

  async function rtdbRequest(method, path, body) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    if (body !== undefined) {
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(buildUrl(path), opts);
    let data = null;
    try {
      data = await res.json();
    } catch (_) {}
    if (!res.ok) {
      const msg = (data && data.error) ? String(data.error) : `HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      err.isPermissionDenied = res.status === 401 || res.status === 403 || /permission denied/i.test(msg);
      throw err;
    }
    return data;
  }

  function applyRtdbEvent(base, eventPath, data, isPatch) {
    if (!eventPath || eventPath === '/') {
      if (isPatch && data && typeof data === 'object' && !Array.isArray(data)) {
        return Object.assign({}, (base && typeof base === 'object') ? base : {}, data);
      }
      return data;
    }
    const parts = eventPath.replace(/^\/+/, '').split('/').filter(Boolean);
    const root = (base && typeof base === 'object') ? Object.assign({}, base) : {};
    let cur = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      cur[k] = (cur[k] && typeof cur[k] === 'object') ? Object.assign({}, cur[k]) : {};
      cur = cur[k];
    }
    const leaf = parts[parts.length - 1];
    if (isPatch && data && typeof data === 'object' && !Array.isArray(data)) {
      cur[leaf] = Object.assign({}, (cur[leaf] && typeof cur[leaf] === 'object') ? cur[leaf] : {}, data);
    } else if (data === null) {
      delete cur[leaf];
    } else {
      cur[leaf] = data;
    }
    return root;
  }

  function stopListening() {
    if (activeEventSource) {
      try { activeEventSource.close(); } catch (_) {}
      activeEventSource = null;
    }
    if (activePollTimer) {
      clearInterval(activePollTimer);
      activePollTimer = null;
    }
    activeStreamPath = null;
    roomMirror = null;
  }

  function subscribeRoom(pin, onUpdate, onError) {
    stopListening();
    const cleanPin = String(pin || '').trim().toUpperCase();
    if (!cleanPin) return;
    const path = `rooms/${encodeURIComponent(cleanPin)}`;
    activeStreamPath = path;

    const startPollingFallback = () => {
      if (activePollTimer || activeStreamPath !== path) return;
      const pollOnce = async () => {
        if (activeStreamPath !== path) return;
        try {
          const fresh = await rtdbRequest('GET', path);
          roomMirror = fresh;
          if (typeof onUpdate === 'function') onUpdate(fresh);
        } catch (err) {
          if (typeof onError === 'function') onError(err);
        }
      };
      pollOnce();
      activePollTimer = setInterval(pollOnce, 2500);
    };

    if (typeof EventSource === 'function') {
      try {
        const es = new EventSource(buildUrl(path));
        activeEventSource = es;

        const handleSse = (e, isPatch) => {
          if (activeStreamPath !== path) return;
          try {
            const payload = JSON.parse(e.data);
            roomMirror = applyRtdbEvent(roomMirror, payload.path || '/', payload.data, isPatch);
            if (typeof onUpdate === 'function') onUpdate(roomMirror);
          } catch (_) {}
        };

        es.addEventListener('put', (e) => handleSse(e, false));
        es.addEventListener('patch', (e) => handleSse(e, true));
        es.addEventListener('auth_revoked', () => startPollingFallback());
        es.onerror = () => {
          if (activeEventSource === es && es.readyState === EventSource.CLOSED) {
            startPollingFallback();
          }
        };
      } catch (_) {
        startPollingFallback();
      }
    } else {
      startPollingFallback();
    }
  }

  const ROOM_STALE_MS = 15 * 60 * 1000;

  function isRoomStale(room) {
    if (!room || typeof room !== 'object') return true;
    const ts = Number(room.lastHeartbeatAt || room.startedAt || room.createdAt || 0);
    if (!ts) return false;
    return (Date.now() - ts) > ROOM_STALE_MS;
  }

  function isNameTakenInRoom(room, name, excludePid) {
    if (!room || !room.players || typeof room.players !== 'object') return false;
    const target = String(name || '').trim().toLowerCase();
    if (!target) return false;
    return Object.values(room.players).some((p) => {
      if (!p || !p.name) return false;
      if (excludePid && p.id === excludePid) return false;
      return String(p.name).trim().toLowerCase() === target;
    });
  }

  async function findRoomByPin(rawInput) {
    const cleaned = String(rawInput || '').trim().toUpperCase().replace(/[\s-]+/g, '');
    const rawTrimmed = String(rawInput || '').trim().toUpperCase();
    if (!cleaned && !rawTrimmed) return null;
    const candidates = Array.from(new Set([rawTrimmed, cleaned].filter(Boolean)));
    for (const pin of candidates) {
      const data = await rtdbRequest('GET', `rooms/${encodeURIComponent(pin)}`);
      if (data && typeof data === 'object' && data.pin) {
        return data;
      }
    }
    return null;
  }

  const SESSION_STORAGE_KEY = 'sunda_empire_active_session';

  function saveActiveSession(data) {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
        ...data,
        savedAt: Date.now()
      }));
    } catch (_) {}
  }

  function loadActiveSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.pin) return null;
      if (parsed.savedAt && (Date.now() - Number(parsed.savedAt) > 2 * 60 * 60 * 1000)) {
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function clearActiveSession() {
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (_) {}
  }

  async function createOrUpdateHostRoom(roomPayload) {
    const pin = String(roomPayload.pin || '').trim().toUpperCase();
    return rtdbRequest('PUT', `rooms/${encodeURIComponent(pin)}`, roomPayload);
  }

  async function patchRoom(pin, fields) {
    const cleanPin = String(pin || '').trim().toUpperCase();
    return rtdbRequest('PATCH', `rooms/${encodeURIComponent(cleanPin)}`, fields);
  }

  function endRoomKeepalive(pin) {
    const cleanPin = String(pin || '').trim().toUpperCase();
    if (!cleanPin) return;
    try {
      fetch(buildUrl(`rooms/${encodeURIComponent(cleanPin)}`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ended', endedAt: Date.now() }),
        keepalive: true
      }).catch(() => {});
    } catch (_) {}
  }

  async function clearRoomPlayers(pin) {
    const cleanPin = String(pin || '').trim().toUpperCase();
    return rtdbRequest('DELETE', `rooms/${encodeURIComponent(cleanPin)}/players`);
  }

  async function kickPlayer(pin, playerId) {
    const cleanPin = String(pin || '').trim().toUpperCase();
    if (!cleanPin || !playerId) return;
    return rtdbRequest('DELETE', `rooms/${encodeURIComponent(cleanPin)}/players/${encodeURIComponent(playerId)}`);
  }

  async function upsertPlayer(pin, profile) {
    const cleanPin = String(pin || '').trim().toUpperCase();
    const pid = getPlayerSessionId();
    const payload = Object.assign({
      id: pid,
      name: 'Player',
      avatar: 'assets/characters/char_male.png',
      charName: 'Ksatria Sunda',
      score: 0,
      sawah: 0,
      correctCount: 0,
      answeredCount: 0,
      finished: false,
      joinedAt: Date.now()
    }, profile || {});
    await rtdbRequest('PUT', `rooms/${encodeURIComponent(cleanPin)}/players/${encodeURIComponent(pid)}`, payload);
    return pid;
  }

  async function updatePlayerProgress(pin, fields) {
    const cleanPin = String(pin || '').trim().toUpperCase();
    if (!cleanPin) return;
    const pid = getPlayerSessionId();
    return rtdbRequest('PATCH', `rooms/${encodeURIComponent(cleanPin)}/players/${encodeURIComponent(pid)}`, fields);
  }

  async function patchGameState(pin, fields) {
    const cleanPin = String(pin || '').trim().toUpperCase();
    if (!cleanPin) return;
    return rtdbRequest('PATCH', `rooms/${encodeURIComponent(cleanPin)}/gameState`, fields);
  }

  async function patchGalahState(pin, fields) {
    const cleanPin = String(pin || '').trim().toUpperCase();
    if (!cleanPin) return;
    return rtdbRequest('PATCH', `rooms/${encodeURIComponent(cleanPin)}/galahState`, fields);
  }

  async function patchAnyPlayer(pin, playerId, fields) {
    const cleanPin = String(pin || '').trim().toUpperCase();
    if (!cleanPin || !playerId) return;
    return rtdbRequest('PATCH', `rooms/${encodeURIComponent(cleanPin)}/players/${encodeURIComponent(playerId)}`, fields);
  }

  async function setSawahOwner(pin, tileIdx, ownerId) {
    const cleanPin = String(pin || '').trim().toUpperCase();
    if (!cleanPin) return;
    return rtdbRequest('PUT', `rooms/${encodeURIComponent(cleanPin)}/gameState/sawahOwner/${tileIdx}`, ownerId);
  }

  async function fetchRoom(pin) {
    const cleanPin = String(pin || '').trim().toUpperCase();
    if (!cleanPin) return null;
    return rtdbRequest('GET', `rooms/${encodeURIComponent(cleanPin)}`);
  }

  window.firebaseClient = {
    baseUrl: RTDB_BASE_URL,
    getPlayerSessionId,
    isRoomStale,
    isNameTakenInRoom,
    findRoomByPin,
    createOrUpdateHostRoom,
    patchRoom,
    patchGameState,
    patchGalahState,
    patchAnyPlayer,
    setSawahOwner,
    endRoomKeepalive,
    clearRoomPlayers,
    kickPlayer,
    upsertPlayer,
    updatePlayerProgress,
    fetchRoom,
    subscribeRoom,
    stopListening,
    saveActiveSession,
    loadActiveSession,
    clearActiveSession
  };
})();
