// =========================================================================
// MEKANIK GAME GALAH ASIN (GOBAK SODOR) — HALAMAN 3 (#scene-3)
// - Mendukung Multiplayer Real-Time (0 Bot dalam Room Host, Tim Genap 50:50)
//   serta Mode Simulasi Lokal (AI) saat latihan offline
// - Mendukung Pengaturan Jumlah Ronde dari Host (1 / 2 / 3 Ronde = 2 / 4 / 6 Sesi)
// - Mode Spectate saat tertangkap / finish, Power-Up Skill saat jawab kuis benar
// =========================================================================
(function () {
  const X_LINES = [29.9, 48.34, 66.75, 85.16];
  const Y_MID = 53.5;

  const COURT_Y_MIN = 25.0;
  const COURT_Y_MAX = 82.0;
  const START_X_MAX = 28.8;
  const BALIK_X_MIN = 85.8;

  const DEFAULT_ROUNDS = 2;
  const DEFAULT_SESSION_SEC = 60;
  const SURVIVAL_TICK_MS = 5000;
  const SURVIVAL_POINTS = 100;
  const QUIZ_TIME_DEFAULT_MS = 12000;
  const PANIC_MS = 3000;

  const PLAYER_BASE_SPEED = 15.6;
  const DEFENDER_BASE_MULTIPLIER = 1.12; // Penjaga sedikit lebih cepat daripada penyerang
  const DASH_MULTIPLIER = 1.72;
  const DASH_DURATION_MS = 460;
  const DASH_COOLDOWN_MS = 2600;

  const SERGAP_DURATION_MS = 480;
  const SERGAP_COOLDOWN_MS = 1750;
  const TAG_RADIUS_BASE = 3.85;
  const TAG_RADIUS_SERGAP = 7.1;
  const SPAWN_GRACE_MS = 2000;

  const PENALTY_WRONG_ANSWER = 100;

  const POWERUP_SKILLS = [
    {
      id: 'shield',
      label: '🛡️ Perisai Bambu',
      desc: 'Menahan 1x tangkapan penjaga saat menerobos!'
    },
    {
      id: 'speed',
      label: '⚡ Langkah Kilat',
      desc: 'Kecepatan gerak +50% selama 7 detik!'
    },
    {
      id: 'ghost',
      label: '💨 Jurus Halimun',
      desc: 'Kebal tak tersentuh penjaga selama 3.5 detik!'
    }
  ];

  const sceneGalahEl = document.getElementById('sceneGalahAsin');
  const scene3El = document.getElementById('scene-3');
  const entitiesLayer = document.getElementById('galahEntitiesLayer');
  const burstLayer = document.getElementById('galahBurstLayer');
  const floatLayer = document.getElementById('galahFloatLayer');
  const zoneStartEl = document.getElementById('galahZoneStart');
  const zoneBalikEl = document.getElementById('galahZoneBalik');
  const guardLineEls = Array.from(document.querySelectorAll('#galahCourtOverlay .galah-guard-line'));
  const rolePillEl = document.getElementById('galahRolePill');
  const attackScorePillEl = document.getElementById('galahAttackScorePill');
  const defendScorePillEl = document.getElementById('galahDefendScorePill');
  const myScorePillEl = document.getElementById('galahMyScorePill');
  const hudStatsEl = document.getElementById('galahHudStats');
  const timerPillEl = document.getElementById('galahTimerPill');
  const spectateBadgeEl = document.getElementById('galahSpectateBadge');
  const hudMsgEl = document.getElementById('galahHudMsg');
  const actionBtn = document.getElementById('galahActionBtn');
  const skillBtn = document.getElementById('galahSkillBtn');
  const finishBtn = document.getElementById('galahFinishBtn');
  const skipIntroBtn = document.getElementById('galahSkipIntroBtn');
  const emoteAnchorEl = document.querySelector('#sceneGalahAsin .galah-emote-anchor');
  const cutsceneOverlayEl = document.getElementById('galahCutsceneOverlay');
  const cutsceneCardEl = document.getElementById('galahCutsceneCard');
  const cutsceneBadgeEl = document.getElementById('galahCutsceneBadge');
  const cutsceneTitleEl = document.getElementById('galahCutsceneTitle');
  const cutsceneReasonEl = document.getElementById('galahCutsceneReason');
  const cutsceneLabelAEl = document.getElementById('galahCsLabelA');
  const cutsceneScoreAEl = document.getElementById('galahCsScoreA');
  const cutsceneLabelBEl = document.getElementById('galahCsLabelB');
  const cutsceneScoreBEl = document.getElementById('galahCsScoreB');
  const cutsceneNextEl = document.getElementById('galahCutsceneNext');
  const cutsceneCountdownEl = document.getElementById('galahCutsceneCountdown');

  const ALL_CHAR_KEYS = [
    'assets/characters/char_male.png',
    'assets/characters/char_female.png',
    'assets/characters/char_nyi_galuh.png',
    'assets/characters/char_kang_raka.png',
    'assets/characters/char_neng_sekar.png',
    'assets/characters/char_neng_mayang.png',
    'assets/characters/char_kang_bagja.png',
    'assets/characters/char_ki_purnama.png'
  ];

  const CHAR_DISPLAY_NAMES = {
    'assets/characters/char_male.png': 'Ksatria Sunda',
    'assets/characters/char_female.png': 'Mojang Priangan',
    'assets/characters/char_nyi_galuh.png': 'Nyi Galuh',
    'assets/characters/char_kang_raka.png': 'Kang Raka',
    'assets/characters/char_neng_sekar.png': 'Neng Sekar',
    'assets/characters/char_neng_mayang.png': 'Neng Mayang',
    'assets/characters/char_kang_bagja.png': 'Kang Bagja',
    'assets/characters/char_ki_purnama.png': 'Ki Purnama'
  };

  let active = false;
  let isMultiplayer = false;
  let myPid = 'player';
  let myTeam = 'A'; // 'A' | 'B'
  let phase = 'idle'; // idle | playing | transition | quiz
  let sessionNum = 1;
  let totalSessions = DEFAULT_ROUNDS * 2;
  let role = 'penyerang'; // penyerang | penjaga
  let playerStatus = 'active'; // active | caught | finished
  let asinCount = 0;

  let teamAttackerScore = 0;
  let teamDefenderScore = 0;
  let teamAScore = 0;
  let teamBScore = 0;

  let individualScore = 0;
  let aiRosterScores = {};

  let answeredCount = 0;
  let correctCount = 0;
  let matchStartAt = 0;

  let sessionEndAt = 0;
  let quizPausedAt = 0;
  let nextSurvivalTickAt = 0;

  let ownedSkill = null;
  let shieldArmed = false;
  let speedBoostUntil = 0;
  let ghostUntil = 0;
  let skillGrantCursor = 0;

  let attackerLeg = 'goingOut';
  let graceUntil = 0;
  let actionActiveUntil = 0;
  let actionCooldownUntil = 0;
  let lastSideWarnAt = 0;

  let playerUnit = null;
  let guardUnits = [];
  let attackerUnits = [];
  let remoteUnits = new Map(); // pid -> unit (Multiplayer real players ONLY)
  let lastPosSyncAt = 0;
  let lastHudUiAt = 0;
  let lastAfterimageAt = 0;
  let coordinatorSentSession = 0;
  let coordinatorSentStart = false;
  let introWaitingEnteredAt = 0;
  let sessionGraceIgnoreSpectateUntil = 0;
  let matchCutsceneShown = false;
  let cutsceneTimers = [];

  let usedQuestionIds = [];
  let rafId = null;
  let lastFrameTs = null;
  let pendingTimers = [];

  const keyInput = { up: false, down: false, left: false, right: false };
  const mobileInput = { up: false, down: false, left: false, right: false };
  let clickTarget = null;
  let defenderPath = [];

  function addTimer(fn, ms) {
    const id = setTimeout(() => {
      pendingTimers = pendingTimers.filter((t) => t !== id);
      fn();
    }, ms);
    pendingTimers.push(id);
    return id;
  }

  function clearAllTimers() {
    pendingTimers.forEach((id) => clearTimeout(id));
    pendingTimers = [];
    cutsceneTimers.forEach((id) => clearTimeout(id));
    cutsceneTimers = [];
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function getTotalSessions() {
    if (isMultiplayer && window.activeRoomData && window.activeRoomData.galahState && Number(window.activeRoomData.galahState.totalSessions) >= 2) {
      return Number(window.activeRoomData.galahState.totalSessions);
    }
    const setupCfg = (window.activeRoomData && window.activeRoomData.setup) || (typeof hostSetupState !== 'undefined' ? hostSetupState : null);
    const rounds = setupCfg ? Number(setupCfg.galahRounds) : DEFAULT_ROUNDS;
    return Math.max(1, rounds || DEFAULT_ROUNDS) * 2;
  }

  function getSessionDurationMs() {
    const setupCfg = (window.activeRoomData && window.activeRoomData.setup) || (typeof hostSetupState !== 'undefined' ? hostSetupState : null);
    const sec = setupCfg ? Number(setupCfg.galahSessionTime) : 0;
    const resolved = sec >= 15 ? sec : DEFAULT_SESSION_SEC;
    return resolved * 1000;
  }

  function getBaseQuizTimeMs() {
    const setupCfg = (window.activeRoomData && window.activeRoomData.setup) || (typeof hostSetupState !== 'undefined' ? hostSetupState : null);
    if (window.hasActiveHostSession && setupCfg && setupCfg.timeLimit !== 'SOAL') {
      const sec = Number(setupCfg.timeLimit);
      if (sec > 0) return sec * 1000;
    }
    if (window.activeRoomData && window.activeRoomData.setup && window.activeRoomData.setup.timeLimit !== 'SOAL') {
      const sec = Number(window.activeRoomData.setup.timeLimit);
      if (sec > 0) return sec * 1000;
    }
    return QUIZ_TIME_DEFAULT_MS;
  }

  function getSpriteSetForKey(key) {
    if (typeof charSpriteSets !== 'undefined' && charSpriteSets[key]) {
      return charSpriteSets[key];
    }
    return typeof getActiveSpriteSet === 'function' ? getActiveSpriteSet() : null;
  }

  function getOtherCharacterKeys() {
    const myKey = typeof currentSelectedImg !== 'undefined' ? currentSelectedImg : ALL_CHAR_KEYS[0];
    return ALL_CHAR_KEYS.filter((k) => k !== myKey);
  }

  function addAiIndividualScore(spriteKey, delta, teamTag) {
    if (!spriteKey) return;
    if (!aiRosterScores[spriteKey]) {
      aiRosterScores[spriteKey] = {
        name: CHAR_DISPLAY_NAMES[spriteKey] || 'Pemain',
        avatar: spriteKey,
        score: 0,
        teamTag: teamTag || ''
      };
    }
    aiRosterScores[spriteKey].score += delta;
    if (teamTag) aiRosterScores[spriteKey].teamTag = teamTag;
  }

  function countActiveAttackers() {
    let count = 0;
    if (role === 'penyerang' && playerStatus === 'active') count++;
    if (isMultiplayer) {
      remoteUnits.forEach((u) => {
        if (u.teamRole === 'penyerang' && u.status === 'active') count++;
      });
      return count;
    }
    for (let i = 0; i < attackerUnits.length; i++) {
      if (attackerUnits[i].status === 'active') count++;
    }
    return count;
  }

  function getTotalAttackerCount() {
    if (isMultiplayer) {
      let total = role === 'penyerang' ? 1 : 0;
      remoteUnits.forEach((u) => {
        if (u.teamRole === 'penyerang') total++;
      });
      return Math.max(1, total);
    }
    return (role === 'penyerang' ? 1 : 0) + attackerUnits.length;
  }

  function isSpectating() {
    return role === 'penyerang' && playerStatus !== 'active';
  }

  function syncPlayerProgressToRoom(finished = false, extraFields = {}) {
    if (!window.firebaseClient || !window.activePlayerRoomPin) return;
    const payload = Object.assign({
      score: Math.max(0, individualScore),
      individualScore,
      teamAttackerScore,
      teamDefenderScore,
      sawah: asinCount,
      asinCount,
      correctCount,
      answeredCount,
      finished
    }, extraFields || {});
    if (isMultiplayer && playerUnit) {
      payload.galahIntroReady = true;
      payload.galahX = Number(playerUnit.x.toFixed(2));
      payload.galahY = Number(playerUnit.y.toFixed(2));
      payload.galahFacingRight = Boolean(playerUnit.facingRight);
      payload.galahFacingDir = playerUnit.facingDir || 'side';
      payload.galahStatus = playerStatus;
      payload.galahLeg = attackerLeg;
      payload.galahShield = Boolean(shieldArmed);
      payload.galahGhost = Date.now() < ghostUntil;
      payload.galahSpeed = Date.now() < speedBoostUntil;
      payload.galahSergapUntil = role === 'penjaga' ? actionActiveUntil : 0;
    }
    window.firebaseClient.updatePlayerProgress(window.activePlayerRoomPin, payload).catch(() => {});
  }

  function adjustMultiplayerTeamScore(scoreTeamRole, delta) {
    if (!isMultiplayer || !window.firebaseClient || !window.activePlayerRoomPin) return;
    const gs = (window.activeRoomData && window.activeRoomData.galahState) || {};
    const teamAIsAttacking = gs.teamAAttacking !== false;
    const isTeamA = (scoreTeamRole === 'penyerang') ? teamAIsAttacking : !teamAIsAttacking;
    if (isTeamA) {
      teamAScore += delta;
      window.firebaseClient.patchGalahState(window.activePlayerRoomPin, { teamAScore }).catch(() => {});
    } else {
      teamBScore += delta;
      window.firebaseClient.patchGalahState(window.activePlayerRoomPin, { teamBScore }).catch(() => {});
    }
    if (scoreTeamRole === 'penyerang') teamAttackerScore += delta;
    else teamDefenderScore += delta;
  }

  function showHudMsg(text, tone = '') {
    if (!hudMsgEl) return;
    hudMsgEl.textContent = text;
    hudMsgEl.className = 'engklek-hud-msg' + (tone ? ' is-' + tone : '');
  }

  function updateHudUI(now = Date.now()) {
    const isAtt = role === 'penyerang';
    const spectating = isSpectating();

    if (rolePillEl) {
      rolePillEl.textContent = isMultiplayer
        ? `TIM ${myTeam} • ${isAtt ? 'PENYERANG' : 'BERTAHAN'}`
        : (isAtt ? 'PENYERANG' : 'BERTAHAN');
      rolePillEl.classList.toggle('is-attacker', isAtt);
      rolePillEl.classList.toggle('is-defender', !isAtt);
    }

    if (attackScorePillEl) {
      if (isMultiplayer) {
        attackScorePillEl.textContent = `Tim A: ${teamAScore}`;
        attackScorePillEl.classList.toggle('is-active-team', myTeam === 'A');
      } else {
        attackScorePillEl.textContent = `⚔️ Penyerang: ${teamAttackerScore}`;
        attackScorePillEl.classList.toggle('is-active-team', isAtt);
      }
    }

    if (defendScorePillEl) {
      if (isMultiplayer) {
        defendScorePillEl.textContent = `Tim B: ${teamBScore}`;
        defendScorePillEl.classList.toggle('is-active-team', myTeam === 'B');
      } else {
        defendScorePillEl.textContent = `🛡️ Bertahan: ${teamDefenderScore}`;
        defendScorePillEl.classList.toggle('is-active-team', !isAtt);
      }
    }

    if (myScorePillEl) {
      myScorePillEl.textContent = `⭐ Poin: ${individualScore}`;
    }

    if (hudStatsEl) {
      const alive = countActiveAttackers();
      const totalAtt = getTotalAttackerCount();
      const totalRounds = Math.max(1, Math.ceil(totalSessions / 2));
      const curRound = Math.min(totalRounds, Math.ceil(sessionNum / 2));
      hudStatsEl.textContent = `Ronde ${curRound}/${totalRounds} (Sesi ${sessionNum}/${totalSessions}) • Aktif: ${alive}/${totalAtt}`;
    }

    if (timerPillEl) {
      if (phase === 'waiting_intro') {
        timerPillEl.textContent = 'Menunggu...';
      } else {
        const remMs = phase === 'quiz' && quizPausedAt > 0
          ? Math.max(0, sessionEndAt - quizPausedAt)
          : Math.max(0, sessionEndAt - now);
        const secs = Math.max(0, Math.ceil(remMs / 1000));
        timerPillEl.textContent = `Sesi: ${secs}s`;
      }
      timerPillEl.style.display = 'inline-flex';
    }

    if (spectateBadgeEl) {
      spectateBadgeEl.style.display = spectating ? 'inline-flex' : 'none';
    }

    if (actionBtn) {
      if (spectating) {
        actionBtn.style.display = 'none';
      } else {
        actionBtn.style.display = 'inline-flex';
        const baseLabel = isAtt ? 'Kecoh! (Spasi)' : 'Dash Sergap! (Spasi)';
        const rem = Math.max(0, actionCooldownUntil - now);
        if (rem > 0) {
          actionBtn.textContent = `${isAtt ? 'Kecoh' : 'Dash Sergap'} (${(rem / 1000).toFixed(1)}s)`;
          actionBtn.classList.add('is-cooldown');
        } else {
          actionBtn.textContent = baseLabel;
          actionBtn.classList.remove('is-cooldown');
        }
        actionBtn.classList.toggle('is-gold', isAtt);
        actionBtn.classList.toggle('is-teal', !isAtt);
      }
    }

    if (skillBtn) {
      const speedRem = Math.max(0, speedBoostUntil - now);
      const ghostRem = Math.max(0, ghostUntil - now);
      if (spectating) {
        skillBtn.style.display = 'none';
      } else if (speedRem > 0) {
        skillBtn.style.display = 'inline-flex';
        skillBtn.classList.add('is-active');
        skillBtn.textContent = `⚡ Kilat (${(speedRem / 1000).toFixed(1)}s)`;
      } else if (ghostRem > 0) {
        skillBtn.style.display = 'inline-flex';
        skillBtn.classList.add('is-active');
        skillBtn.textContent = `💨 Halimun (${(ghostRem / 1000).toFixed(1)}s)`;
      } else if (shieldArmed) {
        skillBtn.style.display = 'inline-flex';
        skillBtn.classList.add('is-active');
        skillBtn.textContent = '🛡️ Perisai AKTIF';
      } else if (ownedSkill) {
        skillBtn.style.display = 'inline-flex';
        skillBtn.classList.remove('is-active');
        skillBtn.textContent = `${ownedSkill.label} (E)`;
      } else {
        skillBtn.style.display = 'none';
        skillBtn.classList.remove('is-active');
      }
    }

    const mgBtn = document.getElementById('mgJumpBtn');
    if (mgBtn && sceneGalahEl && sceneGalahEl.classList.contains('active') && scene3El && scene3El.classList.contains('is-active')) {
      mgBtn.textContent = getActionLabel();
      mgBtn.style.display = spectating ? 'none' : '';
    }
    const mgSkillBtn = document.getElementById('mgSkillBtn');
    if (mgSkillBtn && sceneGalahEl && sceneGalahEl.classList.contains('active') && scene3El && scene3El.classList.contains('is-active')) {
      mgSkillBtn.style.display = (!spectating && hasSkillReady()) ? 'inline-flex' : 'none';
    }

    // Di mode multiplayer, jangan izinkan lompat Podium prematur sebelum ronde selesai bersama
    if (finishBtn) {
      if (isMultiplayer) {
        finishBtn.style.display = 'none';
      } else {
        finishBtn.style.display = (sessionNum > 1 || individualScore !== 0 || teamAttackerScore !== 0 || teamDefenderScore !== 0) && phase === 'playing'
          ? 'inline-flex'
          : 'none';
      }
    }

    if (zoneStartEl && zoneBalikEl) {
      const showBalikTarget = isAtt && !spectating && attackerLeg === 'goingOut';
      const showStartTarget = isAtt && !spectating && attackerLeg === 'returning';
      zoneBalikEl.classList.toggle('is-target', showBalikTarget);
      zoneStartEl.classList.toggle('is-target', showStartTarget);
    }

    guardLineEls.forEach((lineEl) => {
      lineEl.classList.toggle('is-defender-mode', !isAtt);
    });
  }

  function burstParticles(xPct, yPct, palette) {
    if (!burstLayer) return;
    const colors = palette || ['#2ecc71', '#f1c40f', '#ffffff', '#ffd84d'];
    for (let i = 0; i < 22; i++) {
      const dot = document.createElement('span');
      dot.className = 'engklek-particle';
      const angle = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.25;
      const dist = 22 + Math.random() * 52;
      dot.style.left = xPct + '%';
      dot.style.top = yPct + '%';
      dot.style.setProperty('--p-tx', (Math.cos(angle) * dist).toFixed(1) + 'px');
      dot.style.setProperty('--p-ty', (Math.sin(angle) * dist).toFixed(1) + 'px');
      dot.style.setProperty('--p-size', (5 + Math.random() * 5).toFixed(1) + 'px');
      dot.style.setProperty('--p-color', colors[i % colors.length]);
      dot.style.setProperty('--p-dur', (0.45 + Math.random() * 0.35).toFixed(2) + 's');
      burstLayer.appendChild(dot);
      setTimeout(() => dot.remove(), 850);
    }
  }

  function spawnShockwave(xPct, yPct, color = '#ffd84d') {
    if (!burstLayer) return;
    const wave = document.createElement('span');
    wave.className = 'galah-shockwave';
    wave.style.left = xPct + '%';
    wave.style.top = yPct + '%';
    wave.style.borderColor = color;
    wave.style.boxShadow = `0 0 16px ${color}`;
    burstLayer.appendChild(wave);
    setTimeout(() => wave.remove(), 520);
  }

  function spawnGalahFloat(xPct, yPct, text, color = '#ffd84d') {
    if (!floatLayer || !text) return;
    const el = document.createElement('span');
    el.className = 'galah-float-text';
    el.textContent = text;
    el.style.left = xPct.toFixed(2) + '%';
    el.style.top = Math.max(12, yPct - 8).toFixed(2) + '%';
    el.style.color = color;
    floatLayer.appendChild(el);
    setTimeout(() => el.remove(), 1080);
  }

  function spawnAfterimage(unit) {
    if (!entitiesLayer || !unit || !unit.spriteEl) return;
    const ghost = document.createElement('img');
    ghost.src = unit._lastSrc || unit.spriteEl.src;
    ghost.alt = '';
    ghost.draggable = false;
    ghost.className = 'galah-afterimage pixel-art';
    ghost.style.left = unit.x.toFixed(2) + '%';
    ghost.style.top = unit.y.toFixed(2) + '%';
    const flipX = (unit.facingDir === 'side' && unit.facingRight) ? -1 : 1;
    ghost.style.transform = `translate(-50%, -88%) scaleX(${flipX})`;
    entitiesLayer.appendChild(ghost);
    setTimeout(() => ghost.remove(), 350);
  }

  function updateGuardDangerVfx(now) {
    if (!guardLineEls.length) return;
    if (role !== 'penyerang' || playerStatus !== 'active' || !playerUnit || now < ghostUntil) {
      guardLineEls.forEach((el) => el.classList.remove('is-danger'));
      return;
    }
    const dangerIdx = new Set();
    const checkUnit = (g) => {
      if (!g) return;
      if (Math.hypot(playerUnit.x - g.x, playerUnit.y - g.y) < 12.5) {
        if (g.lineType === 'sodor') dangerIdx.add('sodor');
        else if (typeof g.lineIndex === 'number' && g.lineIndex >= 0) dangerIdx.add(String(g.lineIndex));
        else {
          let bestIdx = 0;
          let bestDist = Infinity;
          for (let i = 0; i < X_LINES.length; i++) {
            const d = Math.abs(g.x - X_LINES[i]);
            if (d < bestDist) { bestDist = d; bestIdx = i; }
          }
          dangerIdx.add(String(bestIdx));
        }
      }
    };
    if (isMultiplayer) {
      remoteUnits.forEach((u) => { if (u.teamRole === 'penjaga') checkUnit(u); });
    } else {
      guardUnits.forEach(checkUnit);
    }
    guardLineEls.forEach((el) => {
      const k = el.dataset.guardLine;
      el.classList.toggle('is-danger', dangerIdx.has(k));
    });
  }

  function renderWaitingIntroOverlay(room) {
    if (!cutsceneOverlayEl) return;
    const playersMap = (room && room.players) || {};
    const gs = (room && room.galahState) || {};
    const allList = Object.values(playersMap).filter(Boolean);
    const readyList = allList.filter((p) => p.id === myPid || Boolean(p.galahIntroReady));
    const pendingNames = allList
      .filter((p) => p.id !== myPid && !p.galahIntroReady)
      .map((p) => p.name || 'Pemain');

    const teamAIds = Array.isArray(gs.teamAIds) ? gs.teamAIds : [];
    const teamBIds = Array.isArray(gs.teamBIds) ? gs.teamBIds : [];
    const teamAReady = teamAIds.filter((pid) => pid === myPid || (playersMap[pid] && playersMap[pid].galahIntroReady)).length;
    const teamBReady = teamBIds.filter((pid) => pid === myPid || (playersMap[pid] && playersMap[pid].galahIntroReady)).length;

    if (cutsceneBadgeEl) cutsceneBadgeEl.textContent = 'PERSIAPAN GALAH ASIN • MULTIPLAYER';
    if (cutsceneTitleEl) cutsceneTitleEl.textContent = `MENUNGGU PEMAIN LAIN (${readyList.length}/${Math.max(1, allList.length)})`;
    if (cutsceneReasonEl) {
      cutsceneReasonEl.textContent = pendingNames.length > 0
        ? `Sedang menyelesaikan intro: ${pendingNames.slice(0, 4).join(', ')}${pendingNames.length > 4 ? '...' : ''}`
        : 'Semua pemain sudah siap! Memulai pertandingan bersama...';
    }
    if (cutsceneLabelAEl) cutsceneLabelAEl.textContent = `TIM A (${teamAIds.length})`;
    if (cutsceneScoreAEl) cutsceneScoreAEl.textContent = `${teamAReady}/${Math.max(1, teamAIds.length)}`;
    if (cutsceneLabelBEl) cutsceneLabelBEl.textContent = `TIM B (${teamBIds.length})`;
    if (cutsceneScoreBEl) cutsceneScoreBEl.textContent = `${teamBReady}/${Math.max(1, teamBIds.length)}`;
    if (cutsceneNextEl) {
      cutsceneNextEl.textContent = 'Permainan baru dimulai serentak setelah semua pemain selesai atau klik Lewati Intro!';
    }
    if (cutsceneCountdownEl) cutsceneCountdownEl.textContent = '⏳';
    if (cutsceneCardEl) {
      cutsceneCardEl.classList.remove('is-win', 'is-lose', 'is-draw');
      cutsceneCardEl.classList.add('is-draw');
    }
    cutsceneOverlayEl.style.display = 'flex';
  }

  function tryStartSyncedGalahMatch(room) {
    if (!active || !isMultiplayer || phase !== 'waiting_intro' || !room || !room.galahState) return;
    if (!window.firebaseClient || !window.activePlayerRoomPin) return;
    const gs = room.galahState;
    if (gs.matchStarted || coordinatorSentStart) return;

    const allPlayers = Object.values(room.players || {}).filter(Boolean);
    const allReady = allPlayers.length > 0 && allPlayers.every((p) => p.id === myPid || Boolean(p.galahIntroReady));
    if (!allReady) return;

    const primaryLeader = (Array.isArray(gs.teamAIds) && gs.teamAIds[0]) || myPid;
    const backupLeader = (Array.isArray(gs.teamBIds) && gs.teamBIds[0]) || primaryLeader;
    const allowBackup = Date.now() - introWaitingEnteredAt > 1800;
    if (myPid !== primaryLeader && !(allowBackup && myPid === backupLeader)) return;

    coordinatorSentStart = true;
    window.firebaseClient.patchGalahState(window.activePlayerRoomPin, {
      matchStarted: true,
      sessionEndAt: Date.now() + 2600 + getSessionDurationMs()
    }).catch(() => {
      coordinatorSentStart = false;
    });
  }

  function hideGalahCutscene() {
    cutsceneTimers.forEach((id) => clearTimeout(id));
    cutsceneTimers = [];
    if (cutsceneOverlayEl) cutsceneOverlayEl.style.display = 'none';
  }

  function getReasonSubtitle(reason) {
    if (reason === 'all_finished') return 'Semua Penyerang Berhasil Masuk Garis Finish!';
    if (reason === 'all_caught') return 'Semua Penyerang Tertangkap Habis oleh Penjaga!';
    return 'Waktu Sesi Habis!';
  }

  function showGalahCutscene({
    badge = 'SESI SELESAI',
    title = 'RONDE SELESAI!',
    reason = '',
    tone = 'draw',
    scoreALabel = 'TIM A',
    scoreA = 0,
    scoreBLabel = 'TIM B',
    scoreB = 0,
    nextText = 'Bersiap Ronde Selanjutnya...',
    durationMs = 3300,
    isFinal = false,
    onDone = null
  }) {
    phase = 'transition';
    if (typeof closeQuestionScreen === 'function') closeQuestionScreen();
    hideGalahCutscene();

    if (cutsceneBadgeEl) cutsceneBadgeEl.textContent = badge;
    if (cutsceneTitleEl) cutsceneTitleEl.textContent = title;
    if (cutsceneReasonEl) cutsceneReasonEl.textContent = reason;
    if (cutsceneLabelAEl) cutsceneLabelAEl.textContent = scoreALabel;
    if (cutsceneScoreAEl) cutsceneScoreAEl.textContent = String(scoreA);
    if (cutsceneLabelBEl) cutsceneLabelBEl.textContent = scoreBLabel;
    if (cutsceneScoreBEl) cutsceneScoreBEl.textContent = String(scoreB);
    if (cutsceneNextEl) cutsceneNextEl.textContent = nextText;
    if (cutsceneCardEl) {
      cutsceneCardEl.classList.remove('is-win', 'is-lose', 'is-draw');
      cutsceneCardEl.classList.add(`is-${tone || 'draw'}`);
    }
    if (cutsceneOverlayEl) cutsceneOverlayEl.style.display = 'flex';

    initAudio();
    if (tone === 'lose') {
      if (typeof playDefeatJingle === 'function') playDefeatJingle();
      else playErrorBuzz();
      if (typeof triggerScreenFlash === 'function') triggerScreenFlash('red');
      burstParticles(50, 44, ['#ff7675', '#d63031', '#ffe8a8']);
    } else {
      if (typeof playVictoryFanfare === 'function') playVictoryFanfare();
      else playFanfare();
      if (typeof triggerScreenFlash === 'function') triggerScreenFlash(tone === 'win' ? 'green' : 'gold');
      burstParticles(50, 44, ['#2ecc71', '#ffd84d', '#ffffff', '#52d669']);
    }

    if (cutsceneCountdownEl) {
      if (isFinal) {
        cutsceneCountdownEl.textContent = '🏆';
      } else {
        const steps = ['3', '2', '1', 'MULAI!'];
        const stepMs = Math.max(520, Math.floor((durationMs - 250) / steps.length));
        steps.forEach((txt, idx) => {
          const tid = setTimeout(() => {
            if (!active) return;
            if (cutsceneCountdownEl) cutsceneCountdownEl.textContent = txt;
            initAudio();
            if (typeof playCountdownBeep === 'function') playCountdownBeep(txt === 'MULAI!');
            else playTone(txt === 'MULAI!' ? 784 : 523, 'triangle', 0.08, 0.11);
          }, idx * stepMs);
          cutsceneTimers.push(tid);
        });
      }
    }

    addTimer(() => {
      if (!active) return;
      hideGalahCutscene();
      if (typeof onDone === 'function') onDone();
    }, durationMs);
  }

  function createUnit({ id, name, spriteKey, roleClass, x, y, facingRight = true }) {
    const spriteSet = getSpriteSetForKey(spriteKey);
    const el = document.createElement('div');
    el.className = `galah-unit ${roleClass}`;
    el.dataset.unitId = id;

    const nametag = document.createElement('div');
    nametag.className = 'galah-unit-nametag';
    nametag.textContent = name;

    const body = document.createElement('div');
    body.className = 'galah-unit-body';

    const ring = document.createElement('div');
    ring.className = 'galah-unit-ring';

    const reachRing = document.createElement('div');
    reachRing.className = 'galah-reach-ring';

    const sprite = document.createElement('img');
    sprite.className = 'galah-unit-sprite pixel-art';
    sprite.alt = name;
    sprite.draggable = false;
    sprite.src = spriteSet ? spriteSet.neutral : 'assets/characters/char_male_neutral.png';

    body.appendChild(ring);
    body.appendChild(reachRing);
    body.appendChild(sprite);
    el.appendChild(nametag);
    el.appendChild(body);

    if (entitiesLayer) entitiesLayer.appendChild(el);

    const unit = {
      id,
      name,
      spriteKey,
      spriteSet,
      roleClass,
      el,
      bodyEl: body,
      spriteEl: sprite,
      nametagEl: nametag,
      x,
      y,
      facingRight,
      facingDir: 'side',
      lastAnimDir: '',
      walkIndex: 0,
      walkTimer: 0,
      nextDustAt: 0,
      targetX: x,
      targetY: y,
      _lastLeft: '',
      _lastTop: '',
      _lastZ: '',
      _lastFlip: null,
      _lastSrc: spriteSet ? spriteSet.neutral : 'assets/characters/char_male_neutral.png',
      _lastWalk: null,
      _lastShield: null,
      _lastSpeed: null,
      _lastGhost: null,
      status: 'active',
      teamRole: 'penyerang',
      nextSurvivalAt: 0,
      leg: 'goingOut',
      patrolDir: 1,
      laneY: y,
      lineType: 'vert',
      lineIndex: 0,
      sergapUntil: 0,
      isShielded: false,
      isGhost: false,
      isSpeed: false
    };
    renderUnitDom(unit, false, performance.now());
    return unit;
  }

  function setUnitSpectateVisual(unit, labelTag) {
    if (!unit || !unit.el) return;
    unit.el.classList.add('is-spectating');
    unit.el.classList.remove('walking', 'is-dashing', 'is-hurt');
    if (unit.nametagEl && labelTag) {
      unit.nametagEl.textContent = `${unit.name} [${labelTag}]`;
    }
  }

  function clearUnitSpectateVisual(unit) {
    if (!unit || !unit.el) return;
    unit.el.classList.remove('is-spectating', 'is-hurt');
    if (unit.nametagEl) {
      unit.nametagEl.textContent = unit.name;
    }
  }

  function renderUnitDom(unit, isMoving, nowPerf) {
    if (!unit || !unit.el) return;
    const nextLeft = unit.x.toFixed(2) + '%';
    const nextTop = unit.y.toFixed(2) + '%';
    const nextZ = String(20 + Math.round(unit.y * 0.2));
    if (unit._lastLeft !== nextLeft) {
      unit._lastLeft = nextLeft;
      unit.el.style.left = nextLeft;
    }
    if (unit._lastTop !== nextTop) {
      unit._lastTop = nextTop;
      unit.el.style.top = nextTop;
    }
    if (unit._lastZ !== nextZ) {
      unit._lastZ = nextZ;
      unit.el.style.zIndex = nextZ;
    }

    if (unit.bodyEl) {
      const flipX = (unit.facingDir === 'side' && unit.facingRight) ? -1 : 1;
      if (unit._lastFlip !== flipX) {
        unit._lastFlip = flipX;
        unit.bodyEl.style.transform = `scaleX(${flipX})`;
      }
    }

    const now = Date.now();
    let isSh = false;
    let isSp = false;
    let isGh = false;
    if (unit.roleClass === 'is-player') {
      isSh = shieldArmed && playerStatus === 'active';
      isSp = now < speedBoostUntil && playerStatus === 'active';
      isGh = now < ghostUntil && playerStatus === 'active';
    } else if (unit.el.classList.contains('is-remote')) {
      isSh = Boolean(unit.isShielded) && unit.status === 'active';
      isSp = Boolean(unit.isSpeed) && unit.status === 'active';
      isGh = Boolean(unit.isGhost) && unit.status === 'active';
    }
    if (unit._lastShield !== isSh) { unit._lastShield = isSh; unit.el.classList.toggle('is-shielded', isSh); }
    if (unit._lastSpeed !== isSp) { unit._lastSpeed = isSp; unit.el.classList.toggle('is-speed', isSp); }
    if (unit._lastGhost !== isGh) { unit._lastGhost = isGh; unit.el.classList.toggle('is-ghost', isGh); }

    const set = unit.spriteSet;
    if (set && unit.spriteEl) {
      if (isMoving) {
        if (unit._lastWalk !== true) { unit._lastWalk = true; unit.el.classList.add('walking'); }
        const frames = unit.facingDir === 'down'
          ? set.walkDown
          : (unit.facingDir === 'up' ? set.walkUp : set.walk);
        if (unit.lastAnimDir !== unit.facingDir) {
          unit.lastAnimDir = unit.facingDir;
          unit.walkIndex = 0;
          unit.walkTimer = nowPerf;
          if (unit._lastSrc !== frames[0]) { unit._lastSrc = frames[0]; unit.spriteEl.src = frames[0]; }
        } else if (nowPerf - unit.walkTimer >= 165) {
          unit.walkTimer = nowPerf;
          unit.walkIndex = (unit.walkIndex + 1) % frames.length;
          const nextSrc = frames[unit.walkIndex];
          if (unit._lastSrc !== nextSrc) { unit._lastSrc = nextSrc; unit.spriteEl.src = nextSrc; }
        }
        if (unit.roleClass === 'is-player' && nowPerf >= unit.nextDustAt && window.GalahAsinScene3) {
          const dirX = unit.facingDir === 'side' ? (unit.facingRight ? 1 : -1) : 0;
          const dirY = unit.facingDir === 'down' ? 1 : (unit.facingDir === 'up' ? -1 : 0);
          window.GalahAsinScene3.spawnDust(nowPerf, unit.x, unit.y, dirX, dirY, 0.72);
          unit.nextDustAt = nowPerf + 240;
        }
      } else {
        if (unit._lastWalk !== false) { unit._lastWalk = false; unit.el.classList.remove('walking'); }
        unit.lastAnimDir = '';
        unit.walkIndex = 0;
        const idleSrc = unit.facingDir === 'down'
          ? set.down
          : (unit.facingDir === 'up' ? set.up : set.neutral);
        if (unit._lastSrc !== idleSrc) {
          unit._lastSrc = idleSrc;
          unit.spriteEl.src = idleSrc;
        }
      }
    }

    if (unit.roleClass === 'is-player' && emoteAnchorEl && isMoving) {
      emoteAnchorEl.style.left = nextLeft;
      emoteAnchorEl.style.top = Math.max(8, unit.y - 16).toFixed(2) + '%';
      emoteAnchorEl.style.bottom = 'auto';
    }
  }

  function clearEntities() {
    if (entitiesLayer) entitiesLayer.innerHTML = '';
    if (floatLayer) floatLayer.innerHTML = '';
    guardLineEls.forEach((el) => el.classList.remove('is-danger'));
    playerUnit = null;
    guardUnits = [];
    attackerUnits = [];
    remoteUnits.clear();
  }

  function setupMultiplayerEntities(gs, room) {
    clearEntities();
    const myKey = typeof currentSelectedImg !== 'undefined' ? currentSelectedImg : ALL_CHAR_KEYS[0];
    const myName = (typeof playerName !== 'undefined' && playerName && playerName !== 'Player')
      ? `${playerName} (Anda)`
      : 'Anda';

    const teamAIds = Array.isArray(gs.teamAIds) ? gs.teamAIds : [];
    const teamBIds = Array.isArray(gs.teamBIds) ? gs.teamBIds : [];
    myTeam = teamBIds.includes(myPid) ? 'B' : 'A';
    const teamAAttacking = gs.teamAAttacking !== false;
    role = (myTeam === 'A' ? teamAAttacking : !teamAAttacking) ? 'penyerang' : 'penjaga';

    const playersMap = (room && room.players) || {};
    const attackingIds = teamAAttacking ? teamAIds : teamBIds;
    const defendingIds = teamAAttacking ? teamBIds : teamAIds;

    const myAttackSeat = Math.max(0, attackingIds.indexOf(myPid));
    const myDefendSeat = Math.max(0, defendingIds.indexOf(myPid));
    const attStartY = [34.0, 53.5, 70.0, 42.0, 63.0, 28.0, 77.0];

    const now = Date.now();
    clickTarget = null;
    defenderPath = [];
    graceUntil = now + SPAWN_GRACE_MS;
    sessionGraceIgnoreSpectateUntil = now + 2600;
    sessionEndAt = (Number(gs.sessionEndAt) > now + 3000) ? Number(gs.sessionEndAt) : (now + getSessionDurationMs());
    quizPausedAt = 0;
    nextSurvivalTickAt = now + SURVIVAL_TICK_MS;
    actionActiveUntil = 0;
    actionCooldownUntil = 0;
    playerStatus = 'active';
    attackerLeg = 'goingOut';

    // Buat unit pemain lokal
    if (role === 'penyerang') {
      playerUnit = createUnit({
        id: myPid,
        name: myName,
        spriteKey: myKey,
        roleClass: 'is-player',
        x: 21.0 + (myAttackSeat % 2) * 2.5,
        y: attStartY[myAttackSeat % attStartY.length],
        facingRight: true
      });
    } else {
      const startLineX = X_LINES[myDefendSeat % X_LINES.length];
      playerUnit = createUnit({
        id: myPid,
        name: `${myName} [Jaga]`,
        spriteKey: myKey,
        roleClass: 'is-player',
        x: startLineX,
        y: Y_MID,
        facingRight: false
      });
    }

    // Buat unit pemain ASLI lain di room (TANPA BOT!) — reset bersih status & posisi tiap sesi baru
    const allIds = [...attackingIds, ...defendingIds];
    allIds.forEach((pid) => {
      if (pid === myPid) return;
      const p = playersMap[pid];
      if (!p) return;
      const isAtt = attackingIds.includes(pid);
      const seatIdx = isAtt ? Math.max(0, attackingIds.indexOf(pid)) : Math.max(0, defendingIds.indexOf(pid));
      const startX = isAtt ? (21.0 + (seatIdx % 2) * 2.5) : X_LINES[seatIdx % X_LINES.length];
      const startY = isAtt ? attStartY[seatIdx % attStartY.length] : Y_MID;

      const u = createUnit({
        id: pid,
        name: p.name || 'Pemain',
        spriteKey: p.avatar || ALL_CHAR_KEYS[0],
        roleClass: (role === (isAtt ? 'penyerang' : 'penjaga')) ? 'is-ally' : 'is-guard',
        x: startX,
        y: startY,
        facingRight: isAtt
      });
      u.el.classList.add('is-remote');
      u.teamRole = isAtt ? 'penyerang' : 'penjaga';
      u.status = 'active';
      clearUnitSpectateVisual(u);
      u.isShielded = Boolean(p.galahShield);
      u.isGhost = Boolean(p.galahGhost);
      u.isSpeed = Boolean(p.galahSpeed);
      u.sergapUntil = Number(p.galahSergapUntil) || 0;
      remoteUnits.set(pid, u);
    });

    if (role === 'penyerang') {
      if (ownedSkill && ownedSkill.id === 'shield' && !shieldArmed) {
        shieldArmed = true;
        ownedSkill = null;
        showHudMsg(`Ronde ${Math.ceil(sessionNum / 2)} (Tim ${myTeam} Menyerang): 🛡️ Perisai aktif! Terobos lawan!`, 'gold');
      } else {
        showHudMsg(`Ronde ${Math.ceil(sessionNum / 2)} (Tim ${myTeam} Menyerang): Terobos ke Zona Balik kanan lalu ke Start!`, 'gold');
      }
    } else {
      showHudMsg(`Ronde ${Math.ceil(sessionNum / 2)} (Tim ${myTeam} Bertahan): Jaga garis & tangkap pemain Tim ${myTeam === 'A' ? 'B' : 'A'} dengan Spasi!`, 'warn');
    }

    syncPlayerProgressToRoom(false);
    updateHudUI(now);
  }

  function setupSessionEntities() {
    if (isMultiplayer && window.activeRoomData && window.activeRoomData.galahState) {
      setupMultiplayerEntities(window.activeRoomData.galahState, window.activeRoomData);
      return;
    }

    // Mode Simulasi Lokal (Offline AI)
    clearEntities();
    const myKey = typeof currentSelectedImg !== 'undefined' ? currentSelectedImg : ALL_CHAR_KEYS[0];
    const myName = (typeof playerName !== 'undefined' && playerName && playerName !== 'Player')
      ? `${playerName} (Anda)`
      : 'Anda';
    const others = getOtherCharacterKeys();

    const now = Date.now();
    clickTarget = null;
    defenderPath = [];
    graceUntil = now + SPAWN_GRACE_MS;
    sessionEndAt = now + getSessionDurationMs();
    quizPausedAt = 0;
    nextSurvivalTickAt = now + SURVIVAL_TICK_MS;
    actionActiveUntil = 0;
    actionCooldownUntil = 0;
    playerStatus = 'active';

    if (role === 'penyerang') {
      attackerLeg = 'goingOut';
      playerUnit = createUnit({
        id: 'player',
        name: myName,
        spriteKey: myKey,
        roleClass: 'is-player',
        x: 22.0,
        y: Y_MID,
        facingRight: true
      });

      const allyStarts = [
        { x: 20.5, y: 34.0, laneY: 36.0 },
        { x: 24.5, y: 69.0, laneY: 68.0 },
        { x: 19.5, y: 77.0, laneY: 75.0 }
      ];
      for (let i = 0; i < 3; i++) {
        const key = others[i % others.length];
        const ally = createUnit({
          id: `ally-${i}`,
          name: CHAR_DISPLAY_NAMES[key] || `Rekan ${i + 1}`,
          spriteKey: key,
          roleClass: 'is-ally',
          x: allyStarts[i].x,
          y: allyStarts[i].y,
          facingRight: true
        });
        ally.laneY = allyStarts[i].laneY;
        ally.leg = 'goingOut';
        ally.status = 'active';
        ally.nextSurvivalAt = now + SURVIVAL_TICK_MS;
        addAiIndividualScore(key, 0, 'Tim Penyerang');
        attackerUnits.push(ally);
      }

      const guardConfigs = [
        { lineType: 'vert', lineIndex: 0, x: X_LINES[0], y: 37.0, dir: 1 },
        { lineType: 'vert', lineIndex: 1, x: X_LINES[1], y: 69.0, dir: -1 },
        { lineType: 'vert', lineIndex: 2, x: X_LINES[2], y: 40.0, dir: 1 },
        { lineType: 'sodor', lineIndex: -1, x: 57.5, y: Y_MID, dir: 1 }
      ];
      guardConfigs.forEach((cfg, idx) => {
        const key = others[(idx + 3) % others.length];
        const guard = createUnit({
          id: `guard-${idx}`,
          name: cfg.lineType === 'sodor' ? 'Penjaga Sodor' : `Penjaga ${idx + 1}`,
          spriteKey: key,
          roleClass: 'is-guard',
          x: cfg.x,
          y: cfg.y,
          facingRight: false
        });
        guard.lineType = cfg.lineType;
        guard.lineIndex = cfg.lineIndex;
        guard.patrolDir = cfg.dir;
        addAiIndividualScore(key, 0, 'Tim Bertahan');
        guardUnits.push(guard);
      });

      if (ownedSkill && ownedSkill.id === 'shield' && !shieldArmed) {
        shieldArmed = true;
        ownedSkill = null;
        showHudMsg(`Sesi ${sessionNum}/${totalSessions} (Menyerang): 🛡️ Perisai aktif! Terobos Zona Balik lalu ke Start!`, 'gold');
      } else {
        showHudMsg(`Sesi ${sessionNum}/${totalSessions} (Menyerang): Terobos ke Zona Balik kanan lalu kembali ke Start!`, 'gold');
      }
    } else {
      playerUnit = createUnit({
        id: 'player',
        name: `${myName} [Jaga]`,
        spriteKey: myKey,
        roleClass: 'is-player',
        x: X_LINES[1],
        y: Y_MID,
        facingRight: false
      });

      const allyGuardLines = [
        { x: X_LINES[0], y: 36.0, dir: 1, lineIndex: 0 },
        { x: X_LINES[2], y: 68.0, dir: -1, lineIndex: 2 },
        { x: X_LINES[3], y: 45.0, dir: 1, lineIndex: 3 }
      ];
      allyGuardLines.forEach((cfg, idx) => {
        const key = others[(idx + 4) % others.length];
        const g = createUnit({
          id: `ally-guard-${idx}`,
          name: CHAR_DISPLAY_NAMES[key] || `Penjaga ${idx + 1}`,
          spriteKey: key,
          roleClass: 'is-guard',
          x: cfg.x,
          y: cfg.y,
          facingRight: false
        });
        g.lineType = 'vert';
        g.lineIndex = cfg.lineIndex;
        g.patrolDir = cfg.dir;
        addAiIndividualScore(key, 0, 'Tim Bertahan');
        guardUnits.push(g);
      });

      const enemyStartY = [32.0, 44.0, 64.0, 76.0];
      for (let i = 0; i < 4; i++) {
        const key = others[i % others.length];
        const att = createUnit({
          id: `enemy-att-${i}`,
          name: CHAR_DISPLAY_NAMES[key] || `Penyerang ${i + 1}`,
          spriteKey: key,
          roleClass: 'is-ally',
          x: 20.0 + (i % 2) * 3.5,
          y: enemyStartY[i],
          facingRight: true
        });
        att.laneY = enemyStartY[i];
        att.leg = 'goingOut';
        att.status = 'active';
        att.nextSurvivalAt = now + SURVIVAL_TICK_MS;
        addAiIndividualScore(key, 0, 'Tim Penyerang');
        attackerUnits.push(att);
      }

      showHudMsg(`Sesi ${sessionNum}/${totalSessions} (Tukar Peran - Bertahan): Tangkap seluruh penerobos dengan Spasi!`, 'warn');
    }

    updateHudUI(now);
  }

  function getMergedInputVector() {
    let dx = 0;
    let dy = 0;
    if (keyInput.left || mobileInput.left) dx -= 1;
    if (keyInput.right || mobileInput.right) dx += 1;
    if (keyInput.up || mobileInput.up) dy -= 1;
    if (keyInput.down || mobileInput.down) dy += 1;
    return { dx, dy };
  }

  function updateUnitFacing(unit, dx, dy) {
    if (Math.abs(dx) > 0.01 && Math.abs(dx) >= Math.abs(dy) * 0.5) {
      unit.facingRight = dx > 0;
      unit.facingDir = 'side';
    } else if (dy > 0.01) {
      unit.facingDir = 'down';
    } else if (dy < -0.01) {
      unit.facingDir = 'up';
    }
  }

  function movePlayerAttacker(dt, now, nowPerf) {
    if (!playerUnit) return;
    if (playerStatus !== 'active') {
      playerUnit.el.classList.remove('is-dashing');
      renderUnitDom(playerUnit, false, nowPerf);
      return;
    }

    const { dx, dy } = getMergedInputVector();
    let speed = now < speedBoostUntil ? PLAYER_BASE_SPEED * 1.5 : PLAYER_BASE_SPEED;
    if (now < actionActiveUntil) speed *= DASH_MULTIPLIER;

    playerUnit.el.classList.toggle('is-dashing', now < actionActiveUntil);

    let stepX = 0;
    let stepY = 0;
    if (dx !== 0 || dy !== 0) {
      clickTarget = null;
      const len = Math.hypot(dx, dy);
      stepX = (dx / len) * speed * dt;
      stepY = (dy / len) * speed * dt;
    } else if (clickTarget) {
      const distX = clickTarget.x - playerUnit.x;
      const distY = clickTarget.y - playerUnit.y;
      const dist = Math.hypot(distX, distY);
      if (dist > 0.65) {
        const move = Math.min(dist, speed * dt);
        stepX = (distX / dist) * move;
        stepY = (distY / dist) * move;
      } else {
        clickTarget = null;
      }
    }

    const prevX = playerUnit.x;
    const prevY = playerUnit.y;
    const nextX = clamp(prevX + stepX, 17.5, 92.2);
    let nextY = prevY + stepY;

    const insideCourtX = nextX >= 30.2 && nextX <= 84.8;
    const minY = insideCourtX ? COURT_Y_MIN : 20.0;
    const maxY = insideCourtX ? COURT_Y_MAX : 86.0;

    if (insideCourtX && (nextY < minY || nextY > maxY)) {
      if (now - lastSideWarnAt > 2200) {
        lastSideWarnAt = now;
        showHudMsg('Tetap di dalam garis samping lapangan!', 'warn');
      }
    }
    nextY = clamp(nextY, minY, maxY);

    playerUnit.x = nextX;
    playerUnit.y = nextY;
    const moved = Math.hypot(nextX - prevX, nextY - prevY) > 0.02;
    if (moved) updateUnitFacing(playerUnit, nextX - prevX, nextY - prevY);
    renderUnitDom(playerUnit, moved, nowPerf);
  }

  function findNearestXLineIndex(x) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < X_LINES.length; i++) {
      const d = Math.abs(x - X_LINES[i]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function findNearestXLine(x) {
    return X_LINES[findNearestXLineIndex(x)];
  }

  function projectToDefenderGrid(cx, cy) {
    const clampedY = clamp(cy, COURT_Y_MIN, COURT_Y_MAX);
    const clampedX = clamp(cx, X_LINES[0], X_LINES[3]);
    let best = {
      type: 'horiz',
      lineIdx: -1,
      x: clampedX,
      y: Y_MID,
      dist: Math.hypot(cx - clampedX, cy - Y_MID)
    };
    for (let i = 0; i < X_LINES.length; i++) {
      const lx = X_LINES[i];
      const d = Math.hypot(cx - lx, cy - clampedY);
      if (d < best.dist) {
        best = { type: 'vert', lineIdx: i, x: lx, y: clampedY, dist: d };
      }
    }
    return best;
  }

  function buildDefenderGridPath(fromX, fromY, dest) {
    if (!dest) return [];
    const nearHoriz = Math.abs(fromY - Y_MID) <= 0.6;
    const nearestIdx = findNearestXLineIndex(fromX);
    const nearestLineX = X_LINES[nearestIdx];
    const nearVert = Math.abs(fromX - nearestLineX) <= 0.6;

    // Jika sedang tepat di persimpangan, bisa langsung memilih cabang tujuan
    if (nearVert && nearHoriz) {
      if (dest.type === 'horiz') return [{ x: dest.x, y: Y_MID }];
      if (dest.lineIdx === nearestIdx) return [{ x: dest.x, y: dest.y }];
      return [{ x: dest.x, y: Y_MID }, { x: dest.x, y: dest.y }];
    }

    const startOnHoriz = nearHoriz && !nearVert;
    if (startOnHoriz) {
      if (dest.type === 'horiz') {
        return [{ x: dest.x, y: Y_MID }];
      }
      return [
        { x: dest.x, y: Y_MID },
        { x: dest.x, y: dest.y }
      ];
    }

    // Sedang di garis vertikal `nearestIdx`
    if (dest.type === 'vert' && dest.lineIdx === nearestIdx) {
      return [{ x: nearestLineX, y: dest.y }];
    }
    if (dest.type === 'horiz') {
      return [
        { x: nearestLineX, y: Y_MID },
        { x: dest.x, y: Y_MID }
      ];
    }
    return [
      { x: nearestLineX, y: Y_MID },
      { x: dest.x, y: Y_MID },
      { x: dest.x, y: dest.y }
    ];
  }

  function movePlayerDefender(dt, now, nowPerf) {
    if (!playerUnit) return;
    let { dx, dy } = getMergedInputVector();
    let speed = now < speedBoostUntil
      ? PLAYER_BASE_SPEED * DEFENDER_BASE_MULTIPLIER * 1.45
      : PLAYER_BASE_SPEED * DEFENDER_BASE_MULTIPLIER;
    if (now < actionActiveUntil) speed *= DASH_MULTIPLIER;
    playerUnit.el.classList.toggle('is-dashing', now < actionActiveUntil);

    const prevX = playerUnit.x;
    const prevY = playerUnit.y;

    if (dx !== 0 || dy !== 0) {
      clickTarget = null;
      defenderPath = [];

      if (dx !== 0 && dy === 0) {
        if (Math.abs(playerUnit.y - Y_MID) <= 3.6) {
          playerUnit.y = Y_MID;
          playerUnit.x = clamp(playerUnit.x + dx * speed * dt, X_LINES[0], X_LINES[3]);
        } else {
          playerUnit.x = findNearestXLine(playerUnit.x);
          const dirToMid = playerUnit.y < Y_MID ? 1 : -1;
          const step = Math.min(Math.abs(Y_MID - playerUnit.y), speed * dt);
          playerUnit.y += dirToMid * step;
        }
      } else if (dy !== 0 && dx === 0) {
        const nearestLine = findNearestXLine(playerUnit.x);
        if (Math.abs(playerUnit.x - nearestLine) <= 3.6) {
          playerUnit.x = nearestLine;
          playerUnit.y = clamp(playerUnit.y + dy * speed * dt, COURT_Y_MIN, COURT_Y_MAX);
        } else {
          playerUnit.y = Y_MID;
          const dirToLine = playerUnit.x < nearestLine ? 1 : -1;
          const step = Math.min(Math.abs(nearestLine - playerUnit.x), speed * dt);
          playerUnit.x += dirToLine * step;
        }
      } else {
        const nearMid = Math.abs(playerUnit.y - Y_MID) <= 3.6;
        const nearestLine = findNearestXLine(playerUnit.x);
        const nearVert = Math.abs(playerUnit.x - nearestLine) <= 3.6;
        if (nearMid && !nearVert) {
          playerUnit.y = Y_MID;
          playerUnit.x = clamp(playerUnit.x + dx * speed * dt, X_LINES[0], X_LINES[3]);
        } else {
          playerUnit.x = nearestLine;
          playerUnit.y = clamp(playerUnit.y + dy * speed * dt, COURT_Y_MIN, COURT_Y_MAX);
        }
      }
    } else if (defenderPath.length > 0) {
      let budget = speed * dt;
      while (defenderPath.length > 0 && budget > 0.001) {
        const wp = defenderPath[0];
        const diffX = wp.x - playerUnit.x;
        const diffY = wp.y - playerUnit.y;
        const dist = Math.hypot(diffX, diffY);
        if (dist <= 0.15) {
          playerUnit.x = wp.x;
          playerUnit.y = wp.y;
          defenderPath.shift();
          continue;
        }
        // Gerak ortogonal menyusuri garis tanpa memotong rumput
        if (Math.abs(diffX) >= Math.abs(diffY)) {
          const moveX = Math.min(Math.abs(diffX), budget);
          playerUnit.x += Math.sign(diffX) * moveX;
          playerUnit.y = wp.y;
          budget -= moveX;
        } else {
          const moveY = Math.min(Math.abs(diffY), budget);
          playerUnit.y += Math.sign(diffY) * moveY;
          playerUnit.x = wp.x;
          budget -= moveY;
        }
        if (Math.hypot(wp.x - playerUnit.x, wp.y - playerUnit.y) <= 0.15) {
          playerUnit.x = wp.x;
          playerUnit.y = wp.y;
          defenderPath.shift();
        }
        break;
      }
      if (defenderPath.length === 0) clickTarget = null;
    }

    const moved = Math.hypot(playerUnit.x - prevX, playerUnit.y - prevY) > 0.02;
    if (moved) updateUnitFacing(playerUnit, playerUnit.x - prevX, playerUnit.y - prevY);
    renderUnitDom(playerUnit, moved, nowPerf);
  }

  function stepGuardsAI(dt, now, nowPerf) {
    if (isMultiplayer) return;
    const speed = role === 'penyerang' ? 14.0 : 12.2;

    guardUnits.forEach((g) => {
      const prevX = g.x;
      const prevY = g.y;
      const targetUnit = findNearestActiveAttackerToLine(g, now);

      if (g.lineType === 'sodor') {
        let desiredX = null;
        if (targetUnit && Math.abs(targetUnit.y - Y_MID) < 17 && targetUnit.x >= 28 && targetUnit.x <= 86) {
          desiredX = clamp(targetUnit.x, X_LINES[0] + 1.2, X_LINES[3] - 1.2);
        }
        if (desiredX !== null && Math.abs(desiredX - g.x) > 1.0) {
          const dir = desiredX > g.x ? 1 : -1;
          g.x = clamp(g.x + dir * speed * dt, X_LINES[0] + 1.2, X_LINES[3] - 1.2);
          g.patrolDir = dir;
        } else {
          g.x += g.patrolDir * speed * 0.88 * dt;
          if (g.x >= X_LINES[3] - 2.0) { g.x = X_LINES[3] - 2.0; g.patrolDir = -1; }
          if (g.x <= X_LINES[0] + 2.0) { g.x = X_LINES[0] + 2.0; g.patrolDir = 1; }
        }
      } else {
        const lineX = X_LINES[g.lineIndex] || g.x;
        g.x = lineX;
        let desiredY = null;
        if (targetUnit && Math.abs(targetUnit.x - lineX) < 16.5) {
          desiredY = clamp(targetUnit.y, COURT_Y_MIN, COURT_Y_MAX);
        }
        if (desiredY !== null && Math.abs(desiredY - g.y) > 1.0) {
          const dir = desiredY > g.y ? 1 : -1;
          g.y = clamp(g.y + dir * speed * dt, COURT_Y_MIN, COURT_Y_MAX);
          g.patrolDir = dir;
        } else {
          g.y += g.patrolDir * speed * 0.85 * dt;
          if (g.y >= COURT_Y_MAX) { g.y = COURT_Y_MAX; g.patrolDir = -1; }
          if (g.y <= COURT_Y_MIN) { g.y = COURT_Y_MIN; g.patrolDir = 1; }
        }
      }

      const moved = Math.hypot(g.x - prevX, g.y - prevY) > 0.015;
      if (moved) updateUnitFacing(g, g.x - prevX, g.y - prevY);
      else {
        g.facingDir = 'side';
        g.facingRight = role === 'penyerang' ? (playerUnit ? playerUnit.x > g.x : false) : true;
      }
      renderUnitDom(g, moved, nowPerf);
    });
  }

  function findNearestActiveAttackerToLine(guard, now) {
    let best = null;
    let bestScore = Infinity;

    const consider = (unit) => {
      const d = guard.lineType === 'sodor'
        ? Math.abs(unit.y - Y_MID)
        : Math.abs(unit.x - (X_LINES[guard.lineIndex] || guard.x));
      if (d < bestScore) {
        bestScore = d;
        best = unit;
      }
    };

    if (role === 'penyerang' && playerUnit && playerStatus === 'active' && now >= ghostUntil) {
      consider(playerUnit);
    }

    for (let i = 0; i < attackerUnits.length; i++) {
      const att = attackerUnits[i];
      if (att.status !== 'active') continue;
      consider(att);
    }
    return best;
  }

  function stepAttackersAI(dt, now, nowPerf) {
    if (isMultiplayer) return;
    const speed = role === 'penjaga' ? 11.8 : 10.8;
    attackerUnits.forEach((att, idx) => {
      if (att.status !== 'active') {
        renderUnitDom(att, false, nowPerf);
        return;
      }

      if (now >= att.nextSurvivalAt) {
        att.nextSurvivalAt = now + SURVIVAL_TICK_MS;
        addAiIndividualScore(att.spriteKey, SURVIVAL_POINTS);
      }

      const prevX = att.x;
      const prevY = att.y;
      const goalX = att.leg === 'goingOut' ? 88.0 : 23.0;
      const wiggleY = att.laneY + Math.sin(nowPerf / 550 + idx * 1.9) * 8.0;
      const targetY = clamp(wiggleY, COURT_Y_MIN + 2, COURT_Y_MAX - 2);

      let dodgeY = 0;
      for (let j = 0; j < guardUnits.length; j++) {
        const g = guardUnits[j];
        if (Math.hypot(g.x - att.x, g.y - att.y) < 12) {
          dodgeY += att.y >= g.y ? 14 : -14;
        }
      }
      if (role === 'penjaga' && playerUnit && Math.hypot(playerUnit.x - att.x, playerUnit.y - att.y) < 13) {
        dodgeY += att.y >= playerUnit.y ? 16 : -16;
      }

      const finalTargetY = clamp(targetY + dodgeY, COURT_Y_MIN + 1, COURT_Y_MAX - 1);
      const dx = goalX - att.x;
      const dy = finalTargetY - att.y;
      const dist = Math.hypot(dx, dy) || 1;
      const step = Math.min(dist, speed * dt);

      att.x += (dx / dist) * step;
      att.y = clamp(att.y + (dy / dist) * step, COURT_Y_MIN, COURT_Y_MAX);

      const moved = Math.hypot(att.x - prevX, att.y - prevY) > 0.015;
      if (moved) updateUnitFacing(att, att.x - prevX, att.y - prevY);
      renderUnitDom(att, moved, nowPerf);

      if (att.leg === 'goingOut' && att.x >= BALIK_X_MIN) {
        att.leg = 'returning';
      } else if (att.leg === 'returning' && att.x <= START_X_MAX) {
        markAiAttackerFinished(att, idx);
      }
    });
  }

  function markAiAttackerCaught(att, catcherGuard, isPlayerCatch) {
    if (att.status !== 'active') return;
    att.status = 'caught';
    att.x = 18.5;
    att.y = clamp(att.laneY, 24.0, 82.0);
    att.facingDir = 'side';
    att.facingRight = true;
    setUnitSpectateVisual(att, 'SPECTATE');

    if (isPlayerCatch) {
      individualScore += 100;
      teamDefenderScore += 150;
      initAudio();
      if (typeof playTagHitSfx === 'function') playTagHitSfx();
      else playFanfare();
      if (typeof triggerScreenFlash === 'function') triggerScreenFlash('red');
      spawnShockwave(att.x + 8, att.y - 3, '#ff6b6b');
      burstParticles(att.x + 8, att.y - 3, ['#ff6b6b', '#ffd84d', '#ffffff']);
      showHudMsg(`TANGKAP! ${att.name} tertangkap! (+100 Poin Anda, +150 Tim Bertahan)`, 'ok');
    } else {
      if (catcherGuard) addAiIndividualScore(catcherGuard.spriteKey, 100);
      teamDefenderScore += role === 'penjaga' ? 75 : 100;
      initAudio();
      if (typeof playTagHitSfx === 'function') playTagHitSfx();
      else playTone(540, 'triangle', 0.06, 0.08);
      spawnShockwave(att.x + 6, att.y - 3, '#ff9f43');
      showHudMsg(`${att.name} tertangkap penjaga dan masuk Mode Spectate!`, role === 'penjaga' ? 'ok' : 'warn');
    }
    syncPlayerProgressToRoom(false);
    checkSessionEndTriggers(Date.now());
  }

  function markAiAttackerFinished(att, idx) {
    if (att.status !== 'active') return;
    att.status = 'finished';
    att.x = 20.5 + (idx % 2) * 2.5;
    att.y = clamp(att.laneY, 24.0, 82.0);
    att.facingDir = 'side';
    att.facingRight = true;
    setUnitSpectateVisual(att, 'FINISH');

    teamAttackerScore += 100;
    addAiIndividualScore(att.spriteKey, 150);
    initAudio();
    playSuccessChime();
    spawnShockwave(att.x, att.y - 3, '#52d669');
    burstParticles(att.x, att.y - 3, ['#52d669', '#ffd84d']);
    showHudMsg(`${att.name} masuk garis finish! Tim Penyerang +100 PTS (Mode Spectate)`, role === 'penyerang' ? 'ok' : 'warn');
    syncPlayerProgressToRoom(false);
    checkSessionEndTriggers(Date.now());
  }

  function stepSurvivalPoints(now) {
    if (role !== 'penyerang' || playerStatus !== 'active') return;
    if (now >= nextSurvivalTickAt) {
      nextSurvivalTickAt = now + SURVIVAL_TICK_MS;
      individualScore += SURVIVAL_POINTS;
      syncPlayerProgressToRoom(false);
      initAudio();
      playTone(740, 'sine', 0.05, 0.06);
      spawnGalahFloat(playerUnit ? playerUnit.x : 50, playerUnit ? playerUnit.y : 50, `+${SURVIVAL_POINTS} SURVIVAL`, '#52d669');
      showHudMsg(`Bertahan hidup! +${SURVIVAL_POINTS} Poin Individu (⭐ ${individualScore})`, 'ok');
    }
  }

  function checkCollisions(now) {
    if (phase !== 'playing' || !playerUnit) return;

    if (isMultiplayer) {
      if (role === 'penyerang' && playerStatus === 'active') {
        if (attackerLeg === 'goingOut' && playerUnit.x >= BALIK_X_MIN) {
          attackerLeg = 'returning';
          graceUntil = Math.max(graceUntil, now + 950);
          adjustMultiplayerTeamScore('penyerang', 100);
          syncPlayerProgressToRoom(false);
          initAudio();
          playSuccessChime();
          if (typeof triggerScreenFlash === 'function') triggerScreenFlash('gold');
          spawnShockwave(playerUnit.x, playerUnit.y - 3, '#ffd84d');
          spawnGalahFloat(playerUnit.x, playerUnit.y - 2, 'BALIK! +100 TIM', '#ffd84d');
          burstParticles(playerUnit.x, playerUnit.y - 3, ['#ffd84d', '#ffffff', '#52d669']);
          showHudMsg('GARIS BALIK TERCAPAI! Tim +100 PTS • Kembali ke Start!', 'ok');
          updateHudUI(now);
          return;
        }

        if (attackerLeg === 'returning' && playerUnit.x <= START_X_MAX) {
          onPlayerFinished();
          return;
        }

        if (now >= graceUntil && now >= ghostUntil) {
          for (const g of remoteUnits.values()) {
            if (g.teamRole !== 'penjaga') continue;
            const reach = (g.sergapUntil && now < g.sergapUntil) ? TAG_RADIUS_SERGAP : TAG_RADIUS_BASE;
            if (Math.hypot(playerUnit.x - g.x, playerUnit.y - g.y) < reach) {
              if (shieldArmed) {
                shieldArmed = false;
                graceUntil = now + 1800;
                initAudio();
                if (typeof playPowerUpSfx === 'function') playPowerUpSfx();
                else playSuccessChime();
                if (typeof triggerScreenFlash === 'function') triggerScreenFlash('gold');
                spawnShockwave(playerUnit.x, playerUnit.y - 3, '#52d669');
                spawnGalahFloat(playerUnit.x, playerUnit.y - 2, '🛡️ PERISAI MENAHAN!', '#52d669');
                burstParticles(playerUnit.x, playerUnit.y - 3, ['#52d669', '#ffffff', '#ffd84d']);
                showHudMsg('🛡️ Perisai Bambu menahan tangkapan!', 'ok');
                syncPlayerProgressToRoom(false);
                updateHudUI(now);
                return;
              }
              onPlayerTagged(g);
              return;
            }
          }
        }
      }
      checkSessionEndTriggers(now);
      return;
    }

    // Mode Offline AI
    if (role === 'penyerang') {
      if (playerStatus === 'active') {
        if (attackerLeg === 'goingOut' && playerUnit.x >= BALIK_X_MIN) {
          attackerLeg = 'returning';
          graceUntil = Math.max(graceUntil, now + 950);
          teamAttackerScore += 100;
          syncPlayerProgressToRoom(false);
          initAudio();
          playSuccessChime();
          if (typeof triggerScreenFlash === 'function') triggerScreenFlash('gold');
          spawnShockwave(playerUnit.x, playerUnit.y - 3, '#ffd84d');
          spawnGalahFloat(playerUnit.x, playerUnit.y - 2, 'BALIK! +100 TIM', '#ffd84d');
          burstParticles(playerUnit.x, playerUnit.y - 3, ['#ffd84d', '#ffffff', '#52d669']);
          showHudMsg('GARIS BALIK TERCAPAI! Tim Penyerang +100 PTS • Kembali ke Start!', 'ok');
          updateHudUI(now);
          return;
        }

        if (attackerLeg === 'returning' && playerUnit.x <= START_X_MAX) {
          onPlayerFinished();
          return;
        }
      }

      for (let i = 0; i < attackerUnits.length; i++) {
        const ally = attackerUnits[i];
        if (ally.status !== 'active') continue;
        for (let j = 0; j < guardUnits.length; j++) {
          const g = guardUnits[j];
          if (Math.hypot(ally.x - g.x, ally.y - g.y) < 3.6) {
            markAiAttackerCaught(ally, g, false);
            break;
          }
        }
      }

      if (playerStatus === 'active' && now >= graceUntil && now >= ghostUntil) {
        for (let j = 0; j < guardUnits.length; j++) {
          const g = guardUnits[j];
          if (Math.hypot(playerUnit.x - g.x, playerUnit.y - g.y) < TAG_RADIUS_BASE) {
            if (shieldArmed) {
              shieldArmed = false;
              graceUntil = now + 1600;
              initAudio();
              playSuccessChime();
              burstParticles(playerUnit.x, playerUnit.y - 3, ['#52d669', '#ffffff', '#ffd84d']);
              showHudMsg('🛡️ Perisai Bambu menahan tangkapan! Lanjutkan lari!', 'ok');
              updateHudUI(now);
              return;
            }
            onPlayerTagged(g);
            return;
          }
        }
      }
    } else {
      if (now >= graceUntil) {
        const reach = now < actionActiveUntil ? TAG_RADIUS_SERGAP : TAG_RADIUS_BASE + 0.5;
        for (let i = 0; i < attackerUnits.length; i++) {
          const att = attackerUnits[i];
          if (att.status !== 'active') continue;
          if (Math.hypot(playerUnit.x - att.x, playerUnit.y - att.y) < reach) {
            markAiAttackerCaught(att, playerUnit, true);
            break;
          }
        }
      }

      for (let i = 0; i < attackerUnits.length; i++) {
        const att = attackerUnits[i];
        if (att.status !== 'active') continue;
        for (let j = 0; j < guardUnits.length; j++) {
          const g = guardUnits[j];
          if (Math.hypot(att.x - g.x, att.y - g.y) < 3.4) {
            markAiAttackerCaught(att, g, false);
            break;
          }
        }
      }
    }

    checkSessionEndTriggers(now);
  }

  function tryCoordinatorAdvanceMultiplayerSession(reason) {
    if (!isMultiplayer || !window.firebaseClient || !window.activePlayerRoomPin || !window.activeRoomData || !window.activeRoomData.galahState) return;
    const gs = window.activeRoomData.galahState;
    const primaryLeader = (Array.isArray(gs.teamAIds) && gs.teamAIds[0]) || myPid;
    const backupLeader = (Array.isArray(gs.teamBIds) && gs.teamBIds[0]) || primaryLeader;
    const isTimedFallback = reason === 'timeout' && Date.now() >= sessionEndAt + 3500;
    if (myPid !== primaryLeader && !(isTimedFallback && myPid === backupLeader)) return;
    if (coordinatorSentSession >= sessionNum) return;
    coordinatorSentSession = sessionNum;

    const currentAttTeam = gs.teamAAttacking !== false ? 'A' : 'B';
    const currentDefTeam = currentAttTeam === 'A' ? 'B' : 'A';
    const sessionWinnerTeam = (reason === 'all_finished') ? currentAttTeam : currentDefTeam;

    if (sessionNum < totalSessions) {
      const nextSession = sessionNum + 1;
      const nextEndAt = Date.now() + 4000 + getSessionDurationMs();
      const playersMap = window.activeRoomData.players || {};
      const resetPromises = Object.keys(playersMap).map((pid) => {
        return window.firebaseClient.patchAnyPlayer(window.activePlayerRoomPin, pid, {
          galahStatus: 'active',
          galahLeg: 'goingOut',
          galahShield: false,
          galahGhost: false,
          galahSpeed: false,
          galahSergapUntil: 0
        }).catch(() => {});
      });
      Promise.all(resetPromises).finally(() => {
        if (!active || !window.firebaseClient || !window.activePlayerRoomPin) return;
        window.firebaseClient.patchGalahState(window.activePlayerRoomPin, {
          sessionNum: nextSession,
          teamAAttacking: !gs.teamAAttacking,
          sessionEndAt: nextEndAt,
          lastReason: reason,
          lastSessionWinner: sessionWinnerTeam
        }).catch(() => {});
      });
    } else {
      window.firebaseClient.patchGalahState(window.activePlayerRoomPin, {
        matchFinished: true,
        lastReason: reason,
        lastSessionWinner: sessionWinnerTeam
      }).catch(() => {});
      addTimer(() => {
        if (!window.firebaseClient || !window.activePlayerRoomPin) return;
        window.firebaseClient.patchRoom(window.activePlayerRoomPin, {
          status: 'finished',
          endedAt: Date.now()
        }).catch(() => {});
      }, 3900);
    }
  }

  function checkSessionEndTriggers(now) {
    if (phase !== 'playing') return;

    const remaining = countActiveAttackers();
    if (remaining === 0) {
      let allFinished = true;
      if (role === 'penyerang' && playerStatus !== 'finished') allFinished = false;
      if (isMultiplayer) {
        remoteUnits.forEach((u) => {
          if (u.teamRole === 'penyerang' && u.status !== 'finished') allFinished = false;
        });
      } else {
        for (let i = 0; i < attackerUnits.length; i++) {
          if (attackerUnits[i].status !== 'finished') allFinished = false;
        }
      }
      if (isMultiplayer) {
        tryCoordinatorAdvanceMultiplayerSession(allFinished ? 'all_finished' : 'all_caught');
      } else {
        endSession(allFinished ? 'all_finished' : 'all_caught');
      }
      return;
    }

    if (now >= sessionEndAt) {
      if (isMultiplayer) {
        tryCoordinatorAdvanceMultiplayerSession('timeout');
      } else {
        endSession('timeout');
      }
    }
  }

  function onPlayerFinished() {
    if (playerStatus !== 'active') return;
    playerStatus = 'finished';
    asinCount++;
    individualScore += 150;
    if (isMultiplayer) {
      adjustMultiplayerTeamScore('penyerang', 250);
    } else {
      teamAttackerScore += 250;
    }
    syncPlayerProgressToRoom(false);
    initAudio();
    if (typeof playVictoryFanfare === 'function') playVictoryFanfare();
    else playFanfare();
    if (typeof triggerScreenFlash === 'function') triggerScreenFlash('green');
    spawnShockwave(playerUnit.x, playerUnit.y - 4, '#2ecc71');
    spawnGalahFloat(playerUnit.x, playerUnit.y - 3, '🏁 FINISH! +150 PTS', '#2ecc71');
    burstParticles(playerUnit.x, playerUnit.y - 4, ['#2ecc71', '#ffd84d', '#ffffff', '#52d669']);

    playerUnit.x = 20.0;
    playerUnit.y = Y_MID;
    setUnitSpectateVisual(playerUnit, 'FINISH • SPECTATE');

    const remaining = countActiveAttackers();
    if (remaining > 0) {
      showHudMsg(`FINISH! +150 Poin Anda & +250 Tim! Mode Spectate (${remaining} rekan tersisa)`, 'ok');
      updateHudUI();
    } else {
      showHudMsg('SEMUA PENYERANG MASUK GARIS FINISH! (+150 Poin & +250 Tim)', 'ok');
      updateHudUI();
      checkSessionEndTriggers(Date.now());
    }
  }

  function onPlayerTagged(catcherUnit = null) {
    phase = 'transition';
    playerStatus = 'caught';
    if (isMultiplayer) {
      adjustMultiplayerTeamScore('penjaga', 100);
      if (catcherUnit && window.firebaseClient && window.activePlayerRoomPin && window.activeRoomData && window.activeRoomData.players && window.activeRoomData.players[catcherUnit.id]) {
        const prev = Number(window.activeRoomData.players[catcherUnit.id].score) || 0;
        window.firebaseClient.patchAnyPlayer(window.activePlayerRoomPin, catcherUnit.id, {
          score: prev + 100
        }).catch(() => {});
      }
    } else {
      teamDefenderScore += 100;
    }
    syncPlayerProgressToRoom(false);
    initAudio();
    if (typeof playTagHitSfx === 'function') playTagHitSfx();
    else playErrorBuzz();
    if (typeof triggerScreenFlash === 'function') triggerScreenFlash('red');
    if (playerUnit) {
      spawnShockwave(playerUnit.x, playerUnit.y - 3, '#ff4d4d');
      spawnGalahFloat(playerUnit.x, playerUnit.y - 2, '💥 TERTANGKAP!', '#ff6b6b');
    }
    if (typeof gameViewport !== 'undefined' && gameViewport) {
      gameViewport.classList.remove('is-engklek-shaking');
      void gameViewport.offsetWidth;
      gameViewport.classList.add('is-engklek-shaking');
      setTimeout(() => gameViewport.classList.remove('is-engklek-shaking'), 380);
    }
    if (playerUnit && playerUnit.el) {
      playerUnit.el.classList.add('is-hurt');
    }
    const catcherName = catcherUnit && catcherUnit.name ? ` oleh ${catcherUnit.name}` : '';
    showHudMsg(`TERTANGKAP${catcherName}! Jawab soal: Benar = Skill, Salah = -100 Poin!`, 'warn');
    updateHudUI();

    addTimer(() => {
      if (!active) return;
      triggerTaggedQuiz();
    }, 900);
  }

  function grantNextSkill() {
    const skill = POWERUP_SKILLS[skillGrantCursor % POWERUP_SKILLS.length];
    skillGrantCursor++;
    ownedSkill = { id: skill.id, label: skill.label, desc: skill.desc };
    return ownedSkill;
  }

  function triggerTaggedQuiz() {
    if (!active) return;
    phase = 'quiz';
    quizPausedAt = Date.now();
    const q = typeof pickRandomEngklekQuestion === 'function'
      ? pickRandomEngklekQuestion(usedQuestionIds)
      : null;

    if (!q) {
      grantNextSkill();
      enterSpectateAfterQuiz({ isCorrect: true, grantedSkill: ownedSkill });
      return;
    }

    usedQuestionIds.push(q.id);
    if (usedQuestionIds.length > 200) usedQuestionIds.shift();

    let resolvedResult = null;

    openQuestionScreen({
      questionData: q,
      tileLabel: `Tertangkap Penjaga • Sesi ${sessionNum}/${totalSessions}`,
      continueLabel: 'Kembali ke Arena ▸',
      hideCloseBtn: true,
      timeLimitMs: getBaseQuizTimeMs(),
      panicMs: PANIC_MS,
      autoCloseDelayMs: 1450,
      correctTitle: '✓ Jawaban Benar! Dapat Power-Up Skill!',
      wrongTitle: `✕ Jawaban Salah! Minus ${PENALTY_WRONG_ANSWER} Poin!`,
      timeoutTitle: `✕ Waktu Habis! Minus ${PENALTY_WRONG_ANSWER} Poin!`,
      onAnswer: (isCorrect, _chosen, _q, meta) => {
        answeredCount++;
        let grantedSkill = null;
        if (isCorrect) {
          correctCount++;
          grantedSkill = grantNextSkill();
        } else {
          if (isMultiplayer) {
            adjustMultiplayerTeamScore('penyerang', -PENALTY_WRONG_ANSWER);
          } else {
            teamAttackerScore -= PENALTY_WRONG_ANSWER;
          }
          individualScore -= PENALTY_WRONG_ANSWER;
        }
        syncPlayerProgressToRoom(false);
        resolvedResult = {
          isCorrect,
          timedOut: Boolean(meta && meta.timedOut),
          grantedSkill
        };
      },
      onContinue: () => {
        if (typeof closeQuestionScreen === 'function') closeQuestionScreen();
      },
      onClose: () => {
        if (!active || phase !== 'quiz') return;
        const res = resolvedResult || { isCorrect: false, grantedSkill: null };
        enterSpectateAfterQuiz(res);
      }
    });
  }

  function enterSpectateAfterQuiz(res) {
    if (!isMultiplayer && quizPausedAt > 0) {
      const pausedDur = Math.max(0, Date.now() - quizPausedAt);
      sessionEndAt += pausedDur;
      nextSurvivalTickAt += pausedDur;
    }
    quizPausedAt = 0;

    playerStatus = 'caught';
    if (playerUnit) {
      playerUnit.x = 18.5;
      playerUnit.y = Y_MID;
      playerUnit.facingDir = 'side';
      playerUnit.facingRight = true;
      playerUnit.el.classList.remove('is-hurt');
      setUnitSpectateVisual(playerUnit, 'SPECTATE');
      renderUnitDom(playerUnit, false, performance.now());
    }
    syncPlayerProgressToRoom(false);

    const remaining = countActiveAttackers();
    if (res.isCorrect && res.grantedSkill) {
      if (typeof showToast === 'function') {
        showToast(`Power-Up didapat: ${res.grantedSkill.label} — ${res.grantedSkill.desc}`, 'success');
      }
    } else if (typeof showToast === 'function') {
      showToast(`Salah menjawab! Tim & Poin Anda -${PENALTY_WRONG_ANSWER} PTS`, 'warning');
    }

    if (remaining > 0) {
      phase = 'playing';
      showHudMsg(
        res.isCorrect && res.grantedSkill
          ? `Mode Spectate (${remaining} rekan aktif) • Skill ${res.grantedSkill.label} tersimpan!`
          : `Mode Spectate (${remaining} rekan aktif) • Poin terkena minus -${PENALTY_WRONG_ANSWER}`,
        res.isCorrect ? 'ok' : 'warn'
      );
      updateHudUI();
    } else {
      phase = 'playing';
      if (isMultiplayer) {
        tryCoordinatorAdvanceMultiplayerSession('all_caught');
      } else {
        endSession('all_caught');
      }
    }
  }

  function endSession(reason) {
    if (!active || phase === 'transition') return;
    phase = 'transition';

    const reasonText = getReasonSubtitle(reason);
    const attackerWonSession = (reason === 'all_finished');
    const localWonSession = (role === 'penyerang') ? attackerWonSession : !attackerWonSession;
    const winnerLabel = attackerWonSession ? 'TIM PENYERANG MENANG!' : 'TIM BERTAHAN MENANG!';
    const curRound = Math.max(1, Math.ceil(sessionNum / 2));

    if (sessionNum < totalSessions) {
      const nextSess = sessionNum + 1;
      const nextRound = Math.max(1, Math.ceil(nextSess / 2));
      const nextRole = role === 'penyerang' ? 'penjaga' : 'penyerang';
      const nextRoleLabel = nextRole === 'penyerang' ? 'PENYERANG (Menerobos!)' : 'PENJAGA (Tangkap Lawan!)';
      showHudMsg(`${winnerLabel} Bersiap Sesi ${nextSess}: TUKAR TIM!`, 'gold');
      updateHudUI();
      showGalahCutscene({
        badge: `RONDE ${curRound} • SESI ${sessionNum}/${totalSessions} SELESAI`,
        title: localWonSession ? `KAMU MENANG! (${winnerLabel})` : `KALAH SESI INI (${winnerLabel})`,
        reason: reasonText,
        tone: localWonSession ? 'win' : 'lose',
        scoreALabel: 'TIM PENYERANG',
        scoreA: teamAttackerScore,
        scoreBLabel: 'TIM BERTAHAN',
        scoreB: teamDefenderScore,
        nextText: `Bersiap Ronde ${nextRound} (Sesi ${nextSess}/${totalSessions}) • Sekarang Kamu: ${nextRoleLabel}`,
        durationMs: 3900,
        isFinal: false,
        onDone: () => {
          sessionNum = nextSess;
          role = nextRole;
          phase = 'playing';
          setupSessionEntities();
        }
      });
    } else {
      const grandWinner = teamAttackerScore > teamDefenderScore
        ? 'TIM PENYERANG JUARA!'
        : (teamDefenderScore > teamAttackerScore ? 'TIM BERTAHAN JUARA!' : 'PERTANDINGAN SERI!');
      const tone = teamAttackerScore === teamDefenderScore
        ? 'draw'
        : ((role === 'penyerang' && teamAttackerScore > teamDefenderScore) || (role === 'penjaga' && teamDefenderScore > teamAttackerScore) ? 'win' : 'lose');
      showHudMsg(`${reasonText} Permainan Selesai! Menghitung MVP...`, 'ok');
      updateHudUI();
      showGalahCutscene({
        badge: `SEMUA RONDE SELESAI (${Math.ceil(totalSessions / 2)} RONDE)`,
        title: grandWinner,
        reason: reasonText,
        tone,
        scoreALabel: 'TIM PENYERANG',
        scoreA: teamAttackerScore,
        scoreBLabel: 'TIM BERTAHAN',
        scoreB: teamDefenderScore,
        nextText: 'Menghitung Skor Akhir & MVP menuju Podium...',
        durationMs: 3200,
        isFinal: true,
        onDone: () => finishToPodium()
      });
    }
  }

  // ---- REAL-TIME MULTIPLAYER SYNC FROM FIREBASE ----
  function onRoomUpdate(room) {
    if (!active || !isMultiplayer || !room || !room.galahState) return;
    const gs = room.galahState;

    teamAScore = Number(gs.teamAScore) || 0;
    teamBScore = Number(gs.teamBScore) || 0;
    totalSessions = Number(gs.totalSessions) || totalSessions;
    if (Number(gs.sessionEndAt) > 0 && phase === 'playing') sessionEndAt = Number(gs.sessionEndAt);

    const nowWall = Date.now();
    const playersMap = room.players || {};
    remoteUnits.forEach((u, pid) => {
      const rp = playersMap[pid];
      if (!rp) return;
      if (typeof rp.galahX === 'number') u.targetX = rp.galahX;
      if (typeof rp.galahY === 'number') u.targetY = rp.galahY;
      if (rp.galahFacingRight !== undefined) u.facingRight = Boolean(rp.galahFacingRight);
      if (rp.galahFacingDir) u.facingDir = rp.galahFacingDir;
      u.isShielded = Boolean(rp.galahShield);
      u.isGhost = Boolean(rp.galahGhost);
      u.isSpeed = Boolean(rp.galahSpeed);
      u.sergapUntil = Number(rp.galahSergapUntil) || 0;

      const incomingStatus = rp.galahStatus || 'active';
      const inGrace = nowWall < sessionGraceIgnoreSpectateUntil || phase === 'transition';
      const effectiveStatus = (inGrace && incomingStatus !== 'active') ? 'active' : incomingStatus;
      if (effectiveStatus === 'active') {
        u.status = 'active';
        clearUnitSpectateVisual(u);
      } else if (effectiveStatus !== u.status) {
        u.status = effectiveStatus;
        if (effectiveStatus === 'caught') {
          setUnitSpectateVisual(u, 'SPECTATE');
          spawnShockwave(u.x, u.y - 3, '#ff4d4d');
        } else if (effectiveStatus === 'finished') {
          setUnitSpectateVisual(u, 'FINISH');
          spawnShockwave(u.x, u.y - 3, '#52d669');
        }
      }
    });

    // Sinkronisasi tunggu semua pemain menyelesaikan/skip intro sebelum mulai bermain
    if (phase === 'waiting_intro') {
      if (gs.matchStarted) {
        hideGalahCutscene();
        showGalahCutscene({
          badge: 'SEMUA PEMAIN SIAP!',
          title: `TIM ${myTeam} • SIAP BERAKSI!`,
          reason: role === 'penyerang'
            ? 'Tugasmu: MENYERANG — Terobos ke Zona Balik lalu kembali ke Start!'
            : 'Tugasmu: MENJAGA — Jaga garis & tangkap lawan dengan Spasi!',
          tone: 'gold',
          scoreALabel: `TIM A${myTeam === 'A' ? ' (KAMU)' : ''}`,
          scoreA: teamAScore,
          scoreBLabel: `TIM B${myTeam === 'B' ? ' (KAMU)' : ''}`,
          scoreB: teamBScore,
          nextText: 'Permainan dimulai serentak untuk semua pemain!',
          durationMs: 2500,
          isFinal: false,
          onDone: () => {
            phase = 'playing';
            graceUntil = Date.now() + SPAWN_GRACE_MS;
            nextSurvivalTickAt = Date.now() + SURVIVAL_TICK_MS;
            setupSessionEntities();
          }
        });
      } else {
        renderWaitingIntroOverlay(room);
        tryStartSyncedGalahMatch(room);
      }
      updateHudUI(Date.now());
      return;
    }

    // Cutscene akhir pertandingan saat semua ronde selesai bersama
    if (gs.matchFinished && !matchCutsceneShown) {
      matchCutsceneShown = true;
      const grandWinner = teamAScore > teamBScore ? 'A' : (teamBScore > teamAScore ? 'B' : 'DRAW');
      const tone = grandWinner === 'DRAW' ? 'draw' : (grandWinner === myTeam ? 'win' : 'lose');
      const titleText = grandWinner === 'DRAW'
        ? 'PERTANDINGAN SERI!'
        : (grandWinner === myTeam ? `TIM ${grandWinner} JUARA! (KAMU MENANG!)` : `TIM ${grandWinner} JUARA!`);
      showGalahCutscene({
        badge: `HASIL AKHIR GALAH ASIN • ${Math.ceil(totalSessions / 2)} RONDE`,
        title: titleText,
        reason: getReasonSubtitle(gs.lastReason),
        tone,
        scoreALabel: `TIM A${myTeam === 'A' ? ' (KAMU)' : ''}`,
        scoreA: teamAScore,
        scoreBLabel: `TIM B${myTeam === 'B' ? ' (KAMU)' : ''}`,
        scoreB: teamBScore,
        nextText: 'Menyiapkan Podium Juara untuk Semua Pemain...',
        durationMs: 3000,
        isFinal: true,
        onDone: () => finishToPodium()
      });
      return;
    }

    // Pergantian sesi / tukar peran serentak antar semua pemain DENGAN CUTSCENE JEDA
    const remoteSess = Number(gs.sessionNum) || 1;
    if (remoteSess > sessionNum && phase !== 'transition') {
      const finishedSess = sessionNum;
      const finishedRound = Math.max(1, Math.ceil(finishedSess / 2));
      const nextRound = Math.max(1, Math.ceil(remoteSess / 2));
      const winnerTeam = gs.lastSessionWinner || (teamAScore >= teamBScore ? 'A' : 'B');
      const iWonSession = winnerTeam === myTeam;
      const teamAAttNext = gs.teamAAttacking !== false;
      const nextMyRole = (myTeam === 'A' ? teamAAttNext : !teamAAttNext) ? 'PENYERANG (Menerobos!)' : 'PENJAGA (Tangkap Lawan!)';

      showGalahCutscene({
        badge: `RONDE ${finishedRound} • SESI ${finishedSess}/${totalSessions} SELESAI`,
        title: iWonSession ? `TIM ${winnerTeam} MENANG! (KAMU MENANG!)` : `TIM ${winnerTeam} MENANG! (KALAH SESI INI)`,
        reason: getReasonSubtitle(gs.lastReason),
        tone: iWonSession ? 'win' : 'lose',
        scoreALabel: `TIM A${myTeam === 'A' ? ' (KAMU)' : ''}`,
        scoreA: teamAScore,
        scoreBLabel: `TIM B${myTeam === 'B' ? ' (KAMU)' : ''}`,
        scoreB: teamBScore,
        nextText: `Bersiap Ronde ${nextRound} • Tukar Peran! Sekarang Kamu: ${nextMyRole}`,
        durationMs: 3900,
        isFinal: false,
        onDone: () => {
          sessionNum = remoteSess;
          phase = 'playing';
          setupSessionEntities();
        }
      });
    }

    updateHudUI(Date.now());
  }

  function triggerAction() {
    if (!active || phase !== 'playing' || !playerUnit || isSpectating()) return;
    const now = Date.now();
    if (now < actionCooldownUntil) {
      const rem = Math.ceil((actionCooldownUntil - now) / 1000);
      showHudMsg(`Tunggu ${rem} detik sebelum memakai ${role === 'penyerang' ? 'Kecoh' : 'Sergap'}!`, 'warn');
      return;
    }

    initAudio();
    if (role === 'penyerang') {
      actionActiveUntil = now + DASH_DURATION_MS;
      actionCooldownUntil = now + DASH_COOLDOWN_MS;
      if (typeof playWhooshSfx === 'function') playWhooshSfx();
      else playTone(620, 'triangle', 0.08, 0.11);
      spawnShockwave(playerUnit.x, playerUnit.y - 2, '#ffd84d');
      burstParticles(playerUnit.x, playerUnit.y - 2, ['#ffd84d', '#ffffff']);
    } else {
      actionActiveUntil = now + SERGAP_DURATION_MS;
      actionCooldownUntil = now + SERGAP_COOLDOWN_MS;
      if (typeof playWhooshSfx === 'function') playWhooshSfx();
      else playTone(480, 'sawtooth', 0.07, 0.09);
      spawnShockwave(playerUnit.x, playerUnit.y - 2, '#48c9b0');
      burstParticles(playerUnit.x, playerUnit.y - 2, ['#48c9b0', '#ffd84d', '#ffffff']);
      playerUnit.el.classList.remove('is-sergap');
      void playerUnit.el.offsetWidth;
      playerUnit.el.classList.add('is-sergap');
    }
    syncPlayerProgressToRoom(false);
    updateHudUI(now);
  }

  function triggerSkill() {
    if (!active || phase !== 'playing' || !playerUnit || isSpectating()) return;
    if (!ownedSkill) return;

    const skill = ownedSkill;
    ownedSkill = null;
    const now = Date.now();
    initAudio();
    if (typeof playPowerUpSfx === 'function') playPowerUpSfx();
    else playSuccessChime();
    if (typeof triggerScreenFlash === 'function') triggerScreenFlash('gold');

    if (skill.id === 'shield') {
      shieldArmed = true;
      spawnShockwave(playerUnit.x, playerUnit.y - 3, '#52d669');
      spawnGalahFloat(playerUnit.x, playerUnit.y - 2, '🛡️ PERISAI BAMBU!', '#52d669');
      burstParticles(playerUnit.x, playerUnit.y - 3, ['#52d669', '#ffffff']);
      showHudMsg('🛡️ Perisai Bambu diaktifkan! Kebal 1x tangkapan penjaga!', 'ok');
    } else if (skill.id === 'speed') {
      speedBoostUntil = now + 7000;
      spawnShockwave(playerUnit.x, playerUnit.y - 3, '#48c9b0');
      spawnGalahFloat(playerUnit.x, playerUnit.y - 2, '⚡ LANGKAH KILAT!', '#48c9b0');
      burstParticles(playerUnit.x, playerUnit.y - 3, ['#48c9b0', '#ffd84d']);
      showHudMsg('⚡ Langkah Kilat aktif selama 7 detik! (+50% kecepatan)', 'ok');
    } else if (skill.id === 'ghost') {
      ghostUntil = now + 3500;
      spawnShockwave(playerUnit.x, playerUnit.y - 3, '#a29bfe');
      spawnGalahFloat(playerUnit.x, playerUnit.y - 2, '💨 JURUS HALIMUN!', '#a29bfe');
      burstParticles(playerUnit.x, playerUnit.y - 3, ['#a29bfe', '#ffffff']);
      showHudMsg('💨 Jurus Halimun aktif selama 3.5 detik! Tembus penjaga!', 'ok');
    }
    syncPlayerProgressToRoom(false);
    updateHudUI(now);
  }

  function hasSkillReady() {
    return Boolean(ownedSkill) && !isSpectating();
  }

  function getActionLabel() {
    return role === 'penyerang' ? 'KECOH!' : 'DASH SERGAP!';
  }

  function gameLoop(ts) {
    if (!active) return;
    const nowPerf = typeof ts === 'number' ? ts : performance.now();
    const dt = lastFrameTs === null ? (1 / 60) : Math.min(0.05, Math.max(0.001, (nowPerf - lastFrameTs) / 1000));
    lastFrameTs = nowPerf;

    if (phase === 'playing' && sceneGalahEl && sceneGalahEl.classList.contains('active') && scene3El && scene3El.classList.contains('is-active')) {
      const now = Date.now();
      if (role === 'penyerang') {
        movePlayerAttacker(dt, now, nowPerf);
        stepSurvivalPoints(now);
      } else {
        movePlayerDefender(dt, now, nowPerf);
      }

      // Smooth 60 FPS remote player interpolation + afterimage trail
      if (isMultiplayer) {
        const lerpAlpha = Math.min(1, dt * 13.5);
        remoteUnits.forEach((u) => {
          const tx = typeof u.targetX === 'number' ? u.targetX : u.x;
          const ty = typeof u.targetY === 'number' ? u.targetY : u.y;
          const dx = tx - u.x;
          const dy = ty - u.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.04) {
            u.x += dx * lerpAlpha;
            u.y += dy * lerpAlpha;
          } else {
            u.x = tx;
            u.y = ty;
          }
          renderUnitDom(u, dist > 0.09, nowPerf);
        });
      } else {
        stepGuardsAI(dt, now, nowPerf);
        stepAttackersAI(dt, now, nowPerf);
      }

      if (playerUnit && playerStatus === 'active' && (now < actionActiveUntil || now < speedBoostUntil)) {
        if (nowPerf - lastAfterimageAt >= 75) {
          lastAfterimageAt = nowPerf;
          spawnAfterimage(playerUnit);
        }
      }

      updateGuardDangerVfx(now);
      checkCollisions(now);

      if (now - lastHudUiAt >= 100) {
        lastHudUiAt = now;
        updateHudUI(now);
      }

      if (isMultiplayer && now - lastPosSyncAt > 120) {
        lastPosSyncAt = now;
        syncPlayerProgressToRoom(false);
      }
    }

    rafId = requestAnimationFrame(gameLoop);
  }

  async function finishToPodium() {
    clearAllTimers();
    hideGalahCutscene();
    if (typeof closeQuestionScreen === 'function') closeQuestionScreen();
    active = false;
    phase = 'idle';
    clearEntities();

    const elapsedMin = Math.max(1, Math.round((Date.now() - matchStartAt) / 60000));
    const localName = (typeof playerName !== 'undefined' && playerName && playerName !== 'Player') ? playerName : 'Prabu Sunda';
    const localAvatar = (typeof currentSelectedImg !== 'undefined' && currentSelectedImg) || 'assets/characters/char_male.png';
    const myFinalScore = Math.max(0, individualScore);

    let standings = null;
    if (window.firebaseClient && window.activePlayerRoomPin) {
      try {
        await window.firebaseClient.updatePlayerProgress(window.activePlayerRoomPin, {
          score: myFinalScore,
          individualScore,
          teamAttackerScore,
          teamDefenderScore,
          sawah: asinCount,
          asinCount,
          correctCount,
          answeredCount,
          finished: true
        });
        const freshRoom = await window.firebaseClient.fetchRoom(window.activePlayerRoomPin);
        if (freshRoom && freshRoom.players && typeof freshRoom.players === 'object') {
          const curPid = window.firebaseClient.getPlayerSessionId();
          standings = Object.values(freshRoom.players)
            .filter(Boolean)
            .map((p) => ({
              name: p.team ? `${p.name || 'Player'} (Tim ${p.team})` : (p.name || 'Player'),
              score: p.id === curPid ? myFinalScore : (Number(p.score) || 0),
              avatar: p.avatar || 'assets/characters/char_male.png',
              isMe: p.id === curPid
            }))
            .sort((a, b) => b.score - a.score);
        }
      } catch (_) {}
    }

    if (!standings || standings.length === 0) {
      const aiEntries = Object.values(aiRosterScores).map((a) => ({
        name: a.teamTag ? `${a.name} (${a.teamTag})` : a.name,
        score: Math.max(0, a.score),
        avatar: a.avatar,
        isMe: false
      }));
      standings = [
        { name: `${localName} (MVP Anda)`, score: myFinalScore, avatar: localAvatar, isMe: true },
        ...aiEntries
      ].sort((a, b) => b.score - a.score);
    }

    if (typeof openPodiumScreen === 'function') {
      const modeText = isMultiplayer
        ? `GALAH ASIN • Tim A ${teamAScore} vs Tim B ${teamBScore}`
        : `GALAH ASIN • Penyerang ${teamAttackerScore} vs Bertahan ${teamDefenderScore}`;
      openPodiumScreen({
        pin: window.activePlayerRoomPin || (typeof hostSetupState !== 'undefined' && hostSetupState.pin) || '482915',
        modeLabel: modeText,
        totalQuestions: Math.max(1, answeredCount),
        answeredCount: Math.max(1, answeredCount),
        correctCount,
        durationText: `${elapsedMin} MNT`,
        standings
      });
    }
  }

  function enter() {
    clearAllTimers();
    hideGalahCutscene();
    active = true;
    matchCutsceneShown = false;
    sessionGraceIgnoreSpectateUntil = 0;
    isMultiplayer = Boolean(window.firebaseClient && window.activePlayerRoomPin && window.activeRoomData && window.activeRoomData.galahState);
    myPid = (window.firebaseClient && window.activePlayerRoomPin)
      ? window.firebaseClient.getPlayerSessionId()
      : 'player';

    phase = 'playing';
    sessionNum = 1;
    totalSessions = getTotalSessions();
    role = 'penyerang';
    playerStatus = 'active';
    asinCount = 0;
    teamAttackerScore = 0;
    teamDefenderScore = 0;
    teamAScore = 0;
    teamBScore = 0;
    individualScore = 0;
    aiRosterScores = {};
    answeredCount = 0;
    correctCount = 0;
    ownedSkill = null;
    shieldArmed = false;
    speedBoostUntil = 0;
    ghostUntil = 0;
    skillGrantCursor = 0;
    coordinatorSentSession = 0;
    coordinatorSentStart = false;
    introWaitingEnteredAt = Date.now();
    usedQuestionIds = [];
    matchStartAt = Date.now();
    lastFrameTs = null;
    keyInput.up = keyInput.down = keyInput.left = keyInput.right = false;
    mobileInput.up = mobileInput.down = mobileInput.left = mobileInput.right = false;
    clickTarget = null;
    defenderPath = [];

    setupSessionEntities();
    if (isMultiplayer) {
      const gs = (window.activeRoomData && window.activeRoomData.galahState) || {};
      syncPlayerProgressToRoom(false, { galahIntroReady: true });
      if (!gs.matchStarted) {
        phase = 'waiting_intro';
        renderWaitingIntroOverlay(window.activeRoomData);
        tryStartSyncedGalahMatch(window.activeRoomData);
      }
    }
    if (typeof hintText !== 'undefined' && hintText) {
      const rounds = Math.ceil(totalSessions / 2);
      hintText.innerHTML = isMultiplayer
        ? `<strong>Galah Asin Multiplayer (${rounds} Ronde • 2 Tim):</strong> Main bersama pemain asli! <strong>Spasi</strong> Kecoh/Sergap, <strong>E</strong> Skill!`
        : `<strong>Galah Asin (${rounds} Ronde):</strong> Tukar peran tiap ronde! <strong>Spasi</strong> Kecoh/Sergap, <strong>E</strong> Skill!`;
    }
    if (typeof syncMobileGamepadVisibility === 'function') {
      syncMobileGamepadVisibility();
    }
    rafId = requestAnimationFrame(gameLoop);
  }

  function exit() {
    clearAllTimers();
    hideGalahCutscene();
    matchCutsceneShown = false;
    if (typeof stopQuestionTimers === 'function') stopQuestionTimers();
    active = false;
    isMultiplayer = false;
    phase = 'idle';
    ownedSkill = null;
    shieldArmed = false;
    speedBoostUntil = 0;
    ghostUntil = 0;
    keyInput.up = keyInput.down = keyInput.left = keyInput.right = false;
    mobileInput.up = mobileInput.down = mobileInput.left = mobileInput.right = false;
    clickTarget = null;
    defenderPath = [];
    coordinatorSentStart = false;
    clearEntities();
    if (emoteAnchorEl) {
      emoteAnchorEl.style.left = '';
      emoteAnchorEl.style.top = '';
      emoteAnchorEl.style.bottom = '';
    }
  }

  function setInputDirs(dirs) {
    mobileInput.up = Boolean(dirs && dirs.up);
    mobileInput.down = Boolean(dirs && dirs.down);
    mobileInput.left = Boolean(dirs && dirs.left);
    mobileInput.right = Boolean(dirs && dirs.right);
    if (mobileInput.up || mobileInput.down || mobileInput.left || mobileInput.right) {
      clickTarget = null;
      defenderPath = [];
    }
  }

  window.addEventListener('keydown', (e) => {
    if (!active || phase !== 'playing') return;
    if (!sceneGalahEl || !sceneGalahEl.classList.contains('active') || !scene3El || !scene3El.classList.contains('is-active')) return;
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || (document.activeElement && document.activeElement.isContentEditable)) return;

    if (e.code === 'Space' || e.key === ' ') {
      if (!e.repeat) {
        e.preventDefault();
        triggerAction();
      }
      return;
    }

    const k = e.key.toLowerCase();
    if (k === 'e') {
      if (!e.repeat) {
        e.preventDefault();
        triggerSkill();
      }
      return;
    }

    if (isSpectating()) return;

    let handled = false;
    if (k === 'a' || k === 'arrowleft')  { keyInput.left = true;  handled = true; }
    if (k === 'd' || k === 'arrowright') { keyInput.right = true; handled = true; }
    if (k === 'w' || k === 'arrowup')    { keyInput.up = true;    handled = true; }
    if (k === 's' || k === 'arrowdown')  { keyInput.down = true;  handled = true; }
    if (handled) {
      clickTarget = null;
      defenderPath = [];
      initAudio();
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'a' || k === 'arrowleft')  keyInput.left = false;
    if (k === 'd' || k === 'arrowright') keyInput.right = false;
    if (k === 'w' || k === 'arrowup')    keyInput.up = false;
    if (k === 's' || k === 'arrowdown')  keyInput.down = false;
  });

  window.addEventListener('blur', () => {
    keyInput.left = keyInput.right = keyInput.up = keyInput.down = false;
  });

  if (scene3El) {
    scene3El.addEventListener('click', (e) => {
      if (!active || phase !== 'playing' || isSpectating()) return;
      if (e.target.closest('#galahHudTop') || e.target.closest('.emoji-hud-wrap') || e.target.closest('.mobile-gamepad')) return;
      const rect = scene3El.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * 100;
      const cy = ((e.clientY - rect.top) / rect.height) * 100;
      initAudio();

      let rx = cx;
      let ry = cy;
      if (role === 'penjaga' && playerUnit) {
        const dest = projectToDefenderGrid(cx, cy);
        defenderPath = buildDefenderGridPath(playerUnit.x, playerUnit.y, dest);
        clickTarget = { x: dest.x, y: dest.y };
        rx = dest.x;
        ry = dest.y;
        spawnShockwave(rx, ry, '#48c9b0');
      } else {
        defenderPath = [];
        clickTarget = { x: cx, y: cy };
      }

      const ripple = document.createElement('div');
      ripple.className = 'ground-click-ripple';
      ripple.style.left = rx.toFixed(2) + '%';
      ripple.style.top = ry.toFixed(2) + '%';
      scene3El.appendChild(ripple);
      setTimeout(() => ripple.remove(), 550);
    });
  }

  if (actionBtn) {
    actionBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerAction();
    });
  }

  if (skillBtn) {
    skillBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerSkill();
    });
  }

  if (finishBtn) {
    finishBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      initAudio();
      playFanfare();
      finishToPodium();
    });
  }

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      initAudio();
      playTone(580, 'triangle', 0.06, 0.09);
      if (window.GalahAsinScene1 && typeof window.GalahAsinScene1.reset === 'function') {
        window.GalahAsinScene1.reset();
      }
      if (window.GalahAsinScene2 && typeof window.GalahAsinScene2.reset === 'function') {
        window.GalahAsinScene2.reset();
      }
      if (window.GalahAsinScene3 && typeof window.GalahAsinScene3.enter === 'function') {
        window.GalahAsinScene3.enter();
      }
    });
  }

  window.galahGame = {
    enter,
    exit,
    onRoomUpdate,
    isActive: () => active,
    getPhase: () => phase,
    getRole: () => role,
    getSession: () => sessionNum,
    isSpectating,
    getActionLabel,
    hasSkillReady,
    setInputDirs,
    triggerAction,
    triggerSkill,
    finishToPodium
  };
})();
