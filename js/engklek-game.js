// =========================================================================
// MEKANIK GAME ENGKLEK (TERHUBUNG KE #sceneTopDownEngklek, #sceneQuizQuestion, #scenePodium)
// Adaptasi mekanik: Lempar Gacuk -> Kuis Berbatas Waktu (+ Debuff Sawah Lawan & Panic Vignette)
// -> Lompat Maju/Mundur Melewati Gacuk -> Cooldown -> Puncak -> Klaim Sawah -> Ronde Baru / Podium
// =========================================================================
(function () {
  const QUIZ_TIME_DEFAULT_MS = 10000;
  const COOLDOWN_TIME_MS = 15000;
  const DEBUFF_MIN = 0.15;
  const DEBUFF_MAX = 0.50;
  const ENEMY_COUNT = 3;
  const PANIC_MS = 3000;

  // Koordinat presisi 10 petak papan Engklek pada assets/backgrounds/bg_engklek_topdown_v2.png (1024x570)
  const TILES = [
    { x: 31.2, y: 40.5, w: 9.2, h: 18.4, cx: 35.80, cy: 52.5 }, // 1
    { x: 40.4, y: 32.3, w: 8.5, h: 17.5, cx: 44.65, cy: 43.5 }, // 2 (sayap atas)
    { x: 40.4, y: 49.8, w: 8.5, h: 17.5, cx: 44.65, cy: 61.0 }, // 3 (sayap bawah)
    { x: 48.9, y: 40.5, w: 8.2, h: 18.4, cx: 53.00, cy: 52.5 }, // 4
    { x: 57.1, y: 32.3, w: 8.1, h: 17.5, cx: 61.15, cy: 43.5 }, // 5 (sayap atas)
    { x: 57.1, y: 49.8, w: 8.1, h: 17.5, cx: 61.15, cy: 61.0 }, // 6 (sayap bawah)
    { x: 65.2, y: 40.5, w: 8.7, h: 18.4, cx: 69.55, cy: 52.5 }, // 7
    { x: 73.9, y: 32.3, w: 8.6, h: 17.5, cx: 78.20, cy: 43.5 }, // 8 (sayap atas)
    { x: 73.9, y: 49.8, w: 8.6, h: 17.5, cx: 78.20, cy: 61.0 }, // 9 (sayap bawah)
    { x: 82.5, y: 32.3, w: 8.5, h: 35.1, cx: 86.20, cy: 52.5, isPuncak: true } // 10 (Puncak)
  ];
  const LAST_INDEX = TILES.length - 1;

  const tilesWrap = document.getElementById('engklekTilesWrap');
  const gacukStoneEl = document.getElementById('engklekGacukStone');
  const burstLayerEl = document.getElementById('engklekBurstLayer');
  const hudStatsEl = document.getElementById('engklekHudStats');
  const hudMsgEl = document.getElementById('engklekHudMsg');
  const claimBtn = document.getElementById('engklekClaimBtn');
  const skipCooldownBtn = document.getElementById('engklekSkipCooldownBtn');
  const finishBtn = document.getElementById('engklekFinishBtn');

  let tileEls = [];
  let isActive = false;
  let phase = 'idle'; // idle | gacuk | throwing | quiz | moving | cooldown | puncak | claim
  let currentIndex = 0;
  let claimed = new Set();
  let enemy = new Set();
  let gacukIndex = -1;
  let cooldownEnd = 0;
  let cooldownRafId = null;
  let animRafId = null;
  let pendingTimers = [];
  let usedQuestionIds = [];

  let matchStartAt = 0;
  let answeredCount = 0;
  let correctCount = 0;
  let streakCount = 0;
  let score = 0;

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
    if (cooldownRafId !== null) {
      cancelAnimationFrame(cooldownRafId);
      cooldownRafId = null;
    }
    if (animRafId !== null) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }
  }

  function buildBoardDom() {
    if (!tilesWrap) return;
    tilesWrap.innerHTML = '';
    tileEls = TILES.map((rect, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'engklek-tile' + (rect.isPuncak ? ' is-puncak' : '');
      btn.dataset.tileIdx = String(idx);
      btn.style.left = rect.x + '%';
      btn.style.top = rect.y + '%';
      btn.style.width = rect.w + '%';
      btn.style.height = rect.h + '%';
      btn.setAttribute('aria-label', rect.isPuncak ? 'Petak 10 Puncak' : `Petak ${idx + 1}`);

      const badge = document.createElement('span');
      badge.className = 'engklek-tile-badge';
      badge.style.display = 'none';
      btn.appendChild(badge);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onTileClick(idx);
      });

      tilesWrap.appendChild(btn);
      return { btn, badge };
    });
  }

  function getBaseQuizTimeMs() {
    const setupCfg = (window.activeRoomData && window.activeRoomData.setup) || (typeof hostSetupState !== 'undefined' ? hostSetupState : null);
    if (window.hasActiveHostSession && setupCfg && setupCfg.timeLimit !== 'SOAL') {
      const sec = Number(setupCfg.timeLimit);
      if (sec > 0) return sec * 1000;
    }
    return QUIZ_TIME_DEFAULT_MS;
  }

  function syncPlayerProgressToRoom(finished = false) {
    if (!window.firebaseClient || !window.activePlayerRoomPin) return;
    window.firebaseClient.updatePlayerProgress(window.activePlayerRoomPin, {
      score,
      sawah: claimed.size,
      correctCount,
      answeredCount,
      finished
    }).catch(() => {});
  }

  function showHudMsg(text, tone = '') {
    if (!hudMsgEl) return;
    hudMsgEl.textContent = text;
    hudMsgEl.className = 'engklek-hud-msg' + (tone ? ' is-' + tone : '');
  }

  function updateHudStats() {
    if (hudStatsEl) {
      hudStatsEl.textContent = `Petak: ${currentIndex + 1}/${LAST_INDEX + 1} • Sawah: ${claimed.size} • Skor: ${score}`;
    }
    if (claimBtn) {
      claimBtn.style.display = phase === 'puncak' ? 'inline-flex' : 'none';
    }
    if (skipCooldownBtn) {
      skipCooldownBtn.style.display = phase === 'cooldown' ? 'inline-flex' : 'none';
    }
    if (finishBtn) {
      finishBtn.style.display = (claimed.size > 0 && phase !== 'quiz' && phase !== 'moving' && phase !== 'throwing') ? 'inline-flex' : 'none';
    }
  }

  function syncBoardVisuals() {
    tileEls.forEach(({ btn, badge }, idx) => {
      const isEnemyTile = enemy.has(idx);
      const isSawahTile = claimed.has(idx);
      const isGacukTile = idx === gacukIndex;
      const isCurrentTile = isBoardLocked() && idx === currentIndex;
      const canThrowHere = phase === 'gacuk' && idx >= 1 && idx <= LAST_INDEX - 1;
      const canClaimHere = phase === 'claim' && idx < LAST_INDEX && !isSawahTile && !isEnemyTile && !isGacukTile;

      btn.classList.toggle('is-enemy', isEnemyTile);
      btn.classList.toggle('is-sawah', isSawahTile);
      btn.classList.toggle('is-gacuk', isGacukTile);
      btn.classList.toggle('is-current', isCurrentTile);
      btn.classList.toggle('is-selectable', canThrowHere || canClaimHere);

      if (isEnemyTile) {
        badge.textContent = 'LAWAN';
        badge.style.display = 'inline-block';
      } else if (isSawahTile) {
        badge.textContent = 'SAWAH';
        badge.style.display = 'inline-block';
      } else if (idx === LAST_INDEX) {
        badge.textContent = 'PUNCAK';
        badge.style.display = 'inline-block';
      } else {
        badge.style.display = 'none';
      }
    });
    updateHudStats();
  }

  function isBoardLocked() {
    return isActive && phase !== 'idle' && phase !== 'gacuk';
  }

  function positionPlayerOnTile(idx, facingRight = true) {
    const t = TILES[idx];
    if (!t || !topdownPlayerStage) return;
    topDownPos.x = t.cx;
    topDownPos.y = t.cy;
    topDownTargetPos = null;
    topDownPathQueue = [];
    topDownSaungDoorGoal = false;
    topDownFacingRight = facingRight;
    topDownFacingDir = 'side';
    topdownPlayerStage.classList.remove('walking');
    topdownPlayerStage.style.left = t.cx.toFixed(2) + '%';
    topdownPlayerStage.style.top = t.cy.toFixed(2) + '%';
    if (topdownPlayerBody) {
      topdownPlayerBody.style.transform = 'scaleX(' + (facingRight ? -1 : 1) + ')';
    }
    if (topdownPlayerSprite) {
      topdownPlayerSprite.src = getActiveSpriteSet().neutral;
    }
  }

  function burstParticles(xPct, yPct) {
    if (!burstLayerEl) return;
    const colors = ['#2ecc71', '#f1c40f', '#ffffff', '#ffd84d'];
    for (let i = 0; i < 22; i++) {
      const dot = document.createElement('span');
      dot.className = 'engklek-particle';
      const angle = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.25;
      const dist = 24 + Math.random() * 54;
      dot.style.left = xPct + '%';
      dot.style.top = yPct + '%';
      dot.style.setProperty('--p-tx', (Math.cos(angle) * dist).toFixed(1) + 'px');
      dot.style.setProperty('--p-ty', (Math.sin(angle) * dist).toFixed(1) + 'px');
      dot.style.setProperty('--p-size', (5 + Math.random() * 5).toFixed(1) + 'px');
      dot.style.setProperty('--p-color', colors[i % colors.length]);
      dot.style.setProperty('--p-dur', (0.45 + Math.random() * 0.35).toFixed(2) + 's');
      burstLayerEl.appendChild(dot);
      setTimeout(() => dot.remove(), 850);
    }
  }

  function celebratePlayer(onDone) {
    const t = TILES[currentIndex] || TILES[0];
    burstParticles(t.cx, t.cy - 4);
    if (!topdownPlayerStage) {
      if (onDone) onDone();
      return;
    }
    const start = performance.now();
    const dur = 360;
    const stepBounce = (now) => {
      if (!isActive) return;
      const p = Math.min(1, (now - start) / dur);
      const lift = Math.sin(p * Math.PI * 2) * 8;
      const scale = 1 + Math.abs(Math.sin(p * Math.PI * 2)) * 0.16;
      topdownPlayerStage.style.transform = `translate(-50%, calc(-90.5% - ${Math.max(0, lift).toFixed(1)}px)) scale(${scale.toFixed(3)})`;
      if (p < 1) {
        animRafId = requestAnimationFrame(stepBounce);
      } else {
        animRafId = null;
        topdownPlayerStage.style.transform = '';
        if (onDone) onDone();
      }
    };
    animRafId = requestAnimationFrame(stepBounce);
  }

  function punishPlayer(onDone) {
    if (gameViewport) {
      gameViewport.classList.remove('is-engklek-shaking');
      void gameViewport.offsetWidth;
      gameViewport.classList.add('is-engklek-shaking');
      setTimeout(() => gameViewport.classList.remove('is-engklek-shaking'), 380);
    }
    let count = 0;
    const flash = () => {
      if (!isActive) return;
      if (topdownPlayerStage) {
        topdownPlayerStage.classList.toggle('is-hurt', count % 2 === 0);
      }
      count++;
      if (count < 6) {
        addTimer(flash, 90);
      } else {
        if (topdownPlayerStage) topdownPlayerStage.classList.remove('is-hurt');
        if (onDone) onDone();
      }
    };
    flash();
  }

  function pickEnemyTiles() {
    enemy.clear();
    const candidates = [];
    for (let i = 1; i <= LAST_INDEX - 1; i++) candidates.push(i);
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    candidates.slice(0, ENEMY_COUNT).forEach((idx) => enemy.add(idx));
  }

  function clearGacuk() {
    gacukIndex = -1;
    if (gacukStoneEl) {
      gacukStoneEl.classList.remove('active');
    }
    syncBoardVisuals();
  }

  function startRound() {
    clearAllTimers();
    clearGacuk();
    currentIndex = 0;
    phase = 'gacuk';
    syncBoardVisuals();
    showHudMsg(`Lempar Gacuk! Klik salah satu petak (2 - ${LAST_INDEX}) di papan.`, 'gold');
    if (hintText) {
      hintText.innerHTML = `<strong>Engklek:</strong> Klik petak <strong>2–${LAST_INDEX}</strong> untuk melempar Gacuk, atau jalan bebas di sekitar Saung.`;
    }
  }

  function throwGacuk(tileIdx) {
    phase = 'throwing';
    positionPlayerOnTile(0, true);
    syncBoardVisuals();
    initAudio();
    playTone(420, 'triangle', 0.08, 0.1);

    const from = { x: TILES[0].cx, y: TILES[0].cy - 5 };
    const to = { x: TILES[tileIdx].cx, y: TILES[tileIdx].cy - 3.5 };

    if (!gacukStoneEl) {
      gacukIndex = tileIdx;
      syncBoardVisuals();
      addTimer(() => startQuiz(), 900);
      return;
    }

    gacukStoneEl.classList.add('active');
    const startTs = performance.now();
    const dur = 500;
    const stepThrow = (now) => {
      if (!isActive) return;
      const raw = Math.min(1, (now - startTs) / dur);
      const ease = Math.sin((raw * Math.PI) / 2);
      const x = from.x + (to.x - from.x) * ease;
      const y = from.y + (to.y - from.y) * ease - Math.sin(Math.PI * raw) * 14;
      gacukStoneEl.style.left = x.toFixed(2) + '%';
      gacukStoneEl.style.top = y.toFixed(2) + '%';
      if (raw < 1) {
        animRafId = requestAnimationFrame(stepThrow);
      } else {
        animRafId = null;
        gacukStoneEl.style.left = to.x.toFixed(2) + '%';
        gacukStoneEl.style.top = to.y.toFixed(2) + '%';
        gacukIndex = tileIdx;
        playTone(260, 'sine', 0.06, 0.1);
        syncBoardVisuals();
        showHudMsg(`Gacuk mendarat di petak ${tileIdx + 1}. Petak itu tidak boleh diinjak!`, 'gold');
        addTimer(() => startQuiz(), 1200);
      }
    };
    animRafId = requestAnimationFrame(stepThrow);
  }

  function nextForward() {
    let n = currentIndex + 1;
    if (n === gacukIndex) n += 1;
    return Math.min(LAST_INDEX, n);
  }

  function nextBackward() {
    let p = currentIndex - 1;
    if (p === gacukIndex) p -= 1;
    return p >= 0 ? p : null;
  }

  function hopPlayerToTile(nextIdx, onDone) {
    const from = TILES[currentIndex];
    const to = TILES[nextIdx];
    const overGacuk = Math.abs(nextIdx - currentIndex) > 1;
    const facingRight = nextIdx >= currentIndex;
    const activeSet = getActiveSpriteSet();

    topDownFacingRight = facingRight;
    if (topdownPlayerBody) {
      topdownPlayerBody.style.transform = 'scaleX(' + (facingRight ? -1 : 1) + ')';
    }
    if (topdownPlayerStage) {
      topdownPlayerStage.classList.add('jumping');
    }
    if (topdownPlayerSprite) {
      topdownPlayerSprite.src = activeSet.jumpSide || activeSet.neutral;
    }
    initAudio();
    playTone(overGacuk ? 560 : 440, 'triangle', 0.07, 0.09);

    const startTs = performance.now();
    const dur = overGacuk ? 620 : 440;
    const arcHeight = overGacuk ? 13 : 7.5;

    const stepHop = (now) => {
      if (!isActive) return;
      const raw = Math.min(1, (now - startTs) / dur);
      const ease = -(Math.cos(Math.PI * raw) - 1) / 2;
      const x = from.cx + (to.cx - from.cx) * ease;
      const y = from.cy + (to.cy - from.cy) * ease - Math.sin(Math.PI * raw) * arcHeight;
      if (topdownPlayerStage) {
        topdownPlayerStage.style.left = x.toFixed(2) + '%';
        topdownPlayerStage.style.top = y.toFixed(2) + '%';
      }
      if (raw < 1) {
        animRafId = requestAnimationFrame(stepHop);
      } else {
        animRafId = null;
        if (topdownPlayerStage) topdownPlayerStage.classList.remove('jumping');
        currentIndex = nextIdx;
        positionPlayerOnTile(nextIdx, true);
        playTone(190, 'sine', 0.04, 0.06);
        syncBoardVisuals();
        if (onDone) onDone();
      }
    };
    animRafId = requestAnimationFrame(stepHop);
  }

  function afterMove() {
    if (currentIndex === LAST_INDEX) {
      phase = 'puncak';
      syncBoardVisuals();
      playFanfare();
      showHudMsg('Sampai puncak! Tekan S atau klik "Klaim Sawah (S)"', 'gold');
      return;
    }
    beginCooldown();
  }

  function beginCooldown() {
    phase = 'cooldown';
    cooldownEnd = Date.now() + COOLDOWN_TIME_MS;
    syncBoardVisuals();

    const onEnemy = enemy.has(currentIndex);
    const stepCooldown = () => {
      if (!isActive || phase !== 'cooldown') {
        cooldownRafId = null;
        return;
      }
      const remaining = cooldownEnd - Date.now();
      if (remaining <= 0) {
        cooldownRafId = null;
        startQuiz();
        return;
      }
      const secs = Math.ceil(remaining / 1000);
      if (onEnemy) {
        showHudMsg(`Sawah Lawan! Timer kuis dipotong ${Math.round(DEBUFF_MIN * 100)}–${Math.round(DEBUFF_MAX * 100)}% • Lanjut ${secs}d`, 'warn');
      } else {
        showHudMsg(`Jeda... Kuis berikutnya dalam ${secs} detik`);
      }
      cooldownRafId = requestAnimationFrame(stepCooldown);
    };
    cooldownRafId = requestAnimationFrame(stepCooldown);
  }

  function startQuiz() {
    if (!isActive) return;
    if (cooldownRafId !== null) {
      cancelAnimationFrame(cooldownRafId);
      cooldownRafId = null;
    }
    phase = 'quiz';
    syncBoardVisuals();

    const baseTime = getBaseQuizTimeMs();
    let totalMs = baseTime;
    let debuffPct = 0;

    if (enemy.has(currentIndex)) {
      const cut = DEBUFF_MIN + Math.random() * (DEBUFF_MAX - DEBUFF_MIN);
      debuffPct = Math.round(cut * 100);
      totalMs = Math.max(3000, Math.round(baseTime * (1 - cut)));
      showHudMsg(`Sawah Lawan! Timer dipotong ${debuffPct}% (${(totalMs / 1000).toFixed(1)}s)`, 'warn');
    } else {
      showHudMsg('Jawab kuis untuk melompat ke petak berikutnya!');
    }

    const q = pickRandomEngklekQuestion(usedQuestionIds);
    usedQuestionIds.push(q.id);
    if (usedQuestionIds.length > 20) usedQuestionIds.shift();

    let resolvedResult = null;

    openQuestionScreen({
      questionData: q,
      tileLabel: `Petak ${currentIndex + 1}/${LAST_INDEX + 1}` + (debuffPct ? ` • Lawan -${debuffPct}%` : ''),
      continueLabel: 'Lanjut ke Papan ▸',
      hideCloseBtn: true,
      timeLimitMs: totalMs,
      debuffPct,
      panicMs: PANIC_MS,
      autoCloseDelayMs: 1350,
      onAnswer: (isCorrect, _chosen, _q, meta) => {
        answeredCount++;
        if (isCorrect) {
          correctCount++;
          streakCount++;
          const useStreak = typeof hostSetupState !== 'undefined' ? hostSetupState.streak : true;
          score += 100 + (useStreak ? Math.min(streakCount - 1, 4) * 25 : 0);
        } else {
          streakCount = 0;
        }
        syncPlayerProgressToRoom(false);
        resolvedResult = { isCorrect, timedOut: Boolean(meta && meta.timedOut) };
      },
      onContinue: () => {
        if (typeof closeQuestionScreen === 'function') closeQuestionScreen();
      },
      onClose: () => {
        if (!isActive || phase !== 'quiz') return;
        const res = resolvedResult || { isCorrect: false, timedOut: false };
        phase = 'moving';
        syncBoardVisuals();
        if (res.isCorrect) {
          showHudMsg('Benar! Maju 1 petak', 'ok');
          celebratePlayer(() => hopPlayerToTile(nextForward(), afterMove));
        } else {
          showHudMsg(res.timedOut ? 'Waktu habis! Mundur 1 petak' : 'Salah! Mundur 1 petak', 'warn');
          punishPlayer(() => {
            const back = nextBackward();
            if (back === null) afterMove();
            else hopPlayerToTile(back, afterMove);
          });
        }
      }
    });
  }

  function startClaim() {
    if (!isActive || phase !== 'puncak') return;
    phase = 'claim';
    syncBoardVisuals();
    initAudio();
    playTone(620, 'triangle', 0.06, 0.08);
    showHudMsg('Klik salah satu petak (1–9) yang ingin dijadikan Sawah!', 'gold');
  }

  function countClaimableTilesLeft() {
    let left = 0;
    for (let i = 0; i < LAST_INDEX; i++) {
      if (!claimed.has(i) && !enemy.has(i)) left++;
    }
    return left;
  }

  function claimTile(idx) {
    if (idx === LAST_INDEX) {
      playErrorBuzz();
      showHudMsg('Petak Puncak tidak bisa diklaim, pilih petak 1–9.', 'warn');
      return;
    }
    if (claimed.has(idx)) {
      playErrorBuzz();
      showHudMsg('Petak itu sudah jadi Sawah, pilih yang lain.', 'warn');
      return;
    }
    if (enemy.has(idx)) {
      playErrorBuzz();
      showHudMsg('Petak itu milik Sawah Lawan, pilih yang lain.', 'warn');
      return;
    }
    if (idx === gacukIndex) {
      playErrorBuzz();
      showHudMsg('Petak Gacuk tidak bisa diklaim, pilih yang lain.', 'warn');
      return;
    }

    phase = 'moving';
    claimed.add(idx);
    score += 200;
    syncPlayerProgressToRoom(false);
    syncBoardVisuals();

    const tileObj = tileEls[idx];
    if (tileObj && tileObj.btn) {
      tileObj.btn.classList.remove('is-pop');
      void tileObj.btn.offsetWidth;
      tileObj.btn.classList.add('is-pop');
    }
    burstParticles(TILES[idx].cx, TILES[idx].cy - 4);
    initAudio();
    playSuccessChime();

    const remaining = countClaimableTilesLeft();
    if (remaining <= 0) {
      showHudMsg(`Petak ${idx + 1} jadi Sawah! Semua sawah dikuasai! Menuju Podium...`, 'ok');
      addTimer(() => finishToPodium(), 1600);
    } else {
      showHudMsg(`Petak ${idx + 1} jadi Sawah! Ronde baru...`, 'ok');
      addTimer(() => startRound(), 1500);
    }
  }

  function onTileClick(idx) {
    if (!isActive) return;
    if (phase === 'gacuk') {
      if (idx < 1 || idx > LAST_INDEX - 1) {
        initAudio();
        playErrorBuzz();
        showHudMsg(`Gacuk harus di petak 2 - ${LAST_INDEX}.`, 'warn');
        return;
      }
      throwGacuk(idx);
    } else if (phase === 'claim') {
      claimTile(idx);
    }
  }

  async function finishToPodium() {
    clearAllTimers();
    if (typeof closeQuestionScreen === 'function') closeQuestionScreen();
    isActive = false;
    phase = 'idle';

    const elapsedMin = Math.max(1, Math.round((Date.now() - matchStartAt) / 60000));
    const localName = (typeof playerName !== 'undefined' && playerName && playerName !== 'Player') ? playerName : 'Prabu Sunda';
    const localAvatar = (typeof currentSelectedImg !== 'undefined' && currentSelectedImg) || 'assets/characters/char_male.png';

    let standings = null;
    if (window.firebaseClient && window.activePlayerRoomPin) {
      try {
        await window.firebaseClient.updatePlayerProgress(window.activePlayerRoomPin, {
          score,
          sawah: claimed.size,
          correctCount,
          answeredCount,
          finished: true
        });
        const freshRoom = await window.firebaseClient.fetchRoom(window.activePlayerRoomPin);
        if (freshRoom && freshRoom.players && typeof freshRoom.players === 'object') {
          const myPid = window.firebaseClient.getPlayerSessionId();
          standings = Object.values(freshRoom.players)
            .filter(Boolean)
            .map((p) => ({
              name: p.name || 'Player',
              score: Number(p.score) || 0,
              avatar: p.avatar || 'assets/characters/char_male.png',
              isMe: p.id === myPid
            }))
            .sort((a, b) => b.score - a.score);
        }
      } catch (_) {}
    }

    if (!standings || standings.length === 0) {
      standings = [
        { name: localName, score, avatar: localAvatar, isMe: true }
      ];
    }

    if (typeof openPodiumScreen === 'function') {
      openPodiumScreen({
        pin: window.activePlayerRoomPin || (typeof hostSetupState !== 'undefined' && hostSetupState.pin) || '4028-SE',
        modeLabel: (window.activeRoomData && window.activeRoomData.mode) || 'ENGKLEK',
        totalQuestions: Math.max(1, answeredCount),
        answeredCount: Math.max(1, answeredCount),
        correctCount,
        durationText: `${elapsedMin} MNT`,
        standings
      });
    }
  }

  function enter() {
    buildBoardDom();
    clearAllTimers();
    isActive = true;
    claimed.clear();
    usedQuestionIds = [];
    matchStartAt = Date.now();
    answeredCount = 0;
    correctCount = 0;
    streakCount = 0;
    score = 0;
    pickEnemyTiles();
    startRound();
  }

  function exit() {
    clearAllTimers();
    if (typeof stopQuestionTimers === 'function') stopQuestionTimers();
    isActive = false;
    phase = 'idle';
    if (topdownPlayerStage) {
      topdownPlayerStage.classList.remove('jumping', 'is-hurt');
      topdownPlayerStage.style.transform = '';
    }
    clearGacuk();
  }

  if (claimBtn) {
    claimBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      startClaim();
    });
  }

  if (skipCooldownBtn) {
    skipCooldownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isActive && phase === 'cooldown') {
        initAudio();
        playTone(620, 'triangle', 0.05, 0.08);
        startQuiz();
      }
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

  window.addEventListener('keydown', (e) => {
    if (!isActive || !sceneTopDownEngklek || !sceneTopDownEngklek.classList.contains('active')) return;
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || (document.activeElement && document.activeElement.isContentEditable)) return;

    if (e.key.toLowerCase() === 's' && phase === 'puncak') {
      e.preventDefault();
      startClaim();
    }
  });

  window.engklekGame = {
    enter,
    exit,
    startRound,
    startClaim,
    finishToPodium,
    isBoardLocked,
    getPhase: () => phase
  };
})();
