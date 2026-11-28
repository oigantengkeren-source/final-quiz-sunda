// =========================================================================
// MEKANIK GAME ENGKLEK ARENA V2 — SEQUENTIAL TURNS + SYNCHRONIZED START & FINISH
// Terhubung ke #sceneTopDownEngklek, #sceneQuizQuestion, #scenePodium & Firebase RTDB
// =========================================================================
(function () {
  const DEFAULT_SETTINGS = {
    gameMinutes: 2,
    quizSec: 10,
    cooldownSec: 5
  };

  const RULES = {
    basePoints: 100,
    speedBonusMax: 50,
    wrongPenalty: 30,
    puncakBonus: 150,
    streakForFire: 3,
    fireBonus: 0.25,
    sawahSteal: 40,
    sawahCutMin: 0.15,
    sawahCutMax: 0.50,
    sabotageCut: 0.30,
    minQuizMs: 2500,
    feverMs: 30000,
    panicMs: 3000,
    mysteryCount: 2
  };

  const POWERUPS = {
    double:   { key: '1', label: 'Poin x2',  color: '#f1c40f' },
    shield:   { key: '2', label: 'Perisai',  color: '#5dade2' },
    sabotage: { key: '3', label: 'Sabotase', color: '#e74c3c' }
  };
  const POWERUP_KEYS = Object.keys(POWERUPS);

  const BOT_DEFS = [
    { id: 'bot1', name: 'BUDI', accuracy: 0.78, speedMin: 0.20, speedMax: 0.60, color: '#00e5ff', sawahFill: 'rgba(0, 131, 143, 0.50)', sawahBorder: '#4dd0e1', gacukRing: '#00e5ff', slot: { dx: -2.2, dy: -2.8 } },
    { id: 'bot2', name: 'SARI', accuracy: 0.65, speedMin: 0.30, speedMax: 0.75, color: '#ff69b4', sawahFill: 'rgba(173, 20, 87, 0.50)', sawahBorder: '#f48fb1', gacukRing: '#ff69b4', slot: { dx:  2.2, dy:  2.2 } }
  ];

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

  // DOM References
  const tilesWrap = document.getElementById('engklekTilesWrap');
  const gacukStoneEl = document.getElementById('engklekGacukStone');
  const botGacukLayerEl = document.getElementById('engklekBotGacukLayer');
  const burstLayerEl = document.getElementById('engklekBurstLayer');
  const racersLayerEl = document.getElementById('engklekRacersLayer');
  const floatLayerEl = document.getElementById('engklekFloatLayer');
  const feverGlowEl = document.getElementById('engklekFeverGlow');
  const feverBannerEl = document.getElementById('engklekFeverBanner');
  const countdownOverlayEl = document.getElementById('engklekCountdownOverlay');
  const countdownTextEl = document.getElementById('engklekCountdownText');
  const timerValEl = document.getElementById('engklekTimerVal');
  const statusStripEl = document.getElementById('engklekStatusStrip');
  const miniLbEl = document.getElementById('engklekMiniLb');
  const eventFeedEl = document.getElementById('engklekEventFeed');
  const hudStatsEl = document.getElementById('engklekHudStats');
  const hudMsgEl = document.getElementById('engklekHudMsg');
  const finishBtn = document.getElementById('engklekFinishBtn');
  const puDoubleBtn = document.getElementById('engklekPuDoubleBtn');
  const puShieldBtn = document.getElementById('engklekPuShieldBtn');
  const puSabotageBtn = document.getElementById('engklekPuSabotageBtn');
  const puDoubleCountEl = document.getElementById('engklekPuDoubleCount');
  const puShieldCountEl = document.getElementById('engklekPuShieldCount');
  const puSabotageCountEl = document.getElementById('engklekPuSabotageCount');

  let tileEls = [];
  let isActive = false;
  let phase = 'idle'; // idle | gacuk | throwing | countdown | racing | claim | over
  let loopRafId = null;
  let throwRafId = null;
  let pendingTimers = [];
  let usedQuestionIds = [];

  let matchStartAt = 0;
  let matchEndAt = 0;
  let gameMs = DEFAULT_SETTINGS.gameMinutes * 60000;
  let feverActive = false;
  let currentLeaderId = null;
  let lastHudSyncAt = 0;
  let waitingForHostPodium = false;

  let answeredCount = 0;
  let correctCount = 0;

  let mysteryTiles = new Set();
  let sawahOwner = new Map(); // tileIdx -> racerId
  let eventFeed = []; // { text, color, expiresAt }

  let player = null;
  let bots = [];
  let racers = [];

  // Strict sequential turn order: 0 -> 1 -> 2 -> 0 ...
  let turnOrder = [];
  let turnIndex = 0;
  let activeTurnRacer = null;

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
    if (loopRafId !== null) {
      cancelAnimationFrame(loopRafId);
      loopRafId = null;
    }
    if (throwRafId !== null) {
      cancelAnimationFrame(throwRafId);
      throwRafId = null;
    }
  }

  function getSpriteSetFor(imgPath) {
    if (typeof charSpriteSets !== 'undefined' && charSpriteSets[imgPath]) {
      return charSpriteSets[imgPath];
    }
    if (typeof getActiveSpriteSet === 'function') return getActiveSpriteSet();
    return { neutral: imgPath, jumpSide: imgPath };
  }

  function pickDistinctBotSprites() {
    const chosen = typeof currentSelectedImg !== 'undefined' ? currentSelectedImg : 'assets/characters/char_male.png';
    const malePool = [
      'assets/characters/char_kang_raka.png',
      'assets/characters/char_kang_bagja.png',
      'assets/characters/char_ki_purnama.png',
      'assets/characters/char_male.png'
    ];
    const femalePool = [
      'assets/characters/char_neng_sekar.png',
      'assets/characters/char_nyi_galuh.png',
      'assets/characters/char_neng_mayang.png',
      'assets/characters/char_female.png'
    ];
    const budiImg = malePool.find((p) => p !== chosen) || 'assets/characters/char_kang_raka.png';
    const sariImg = femalePool.find((p) => p !== chosen && p !== budiImg) || 'assets/characters/char_neng_sekar.png';
    return { bot1: budiImg, bot2: sariImg };
  }

  function getBaseQuizTimeMs() {
    const setupCfg = (window.activeRoomData && window.activeRoomData.setup) || (typeof hostSetupState !== 'undefined' ? hostSetupState : null);
    if (window.hasActiveHostSession && setupCfg && setupCfg.timeLimit !== 'SOAL') {
      const sec = Number(setupCfg.timeLimit);
      if (sec > 0) return sec * 1000;
    }
    return DEFAULT_SETTINGS.quizSec * 1000;
  }

  function getGameDurationMs() {
    const setupCfg = (window.activeRoomData && window.activeRoomData.setup) || (typeof hostSetupState !== 'undefined' ? hostSetupState : null);
    if (setupCfg && Number(setupCfg.gameMinutes) > 0) {
      return Number(setupCfg.gameMinutes) * 60000;
    }
    return DEFAULT_SETTINGS.gameMinutes * 60000;
  }

  function getSharedMatchRemainingMs() {
    if (window.activePlayerRoomPin && window.activeRoomData && Number(window.activeRoomData.matchEndAt) > 0) {
      const rawLeft = Number(window.activeRoomData.matchEndAt) - Date.now();
      const maxReasonable = gameMs + 25000;
      if (rawLeft >= 5000 && rawLeft <= maxReasonable) {
        return rawLeft;
      }
    }
    return gameMs;
  }

  function getRacerById(id) {
    return racers.find((r) => r.id === id) || null;
  }

  function effectiveLastIndex(r) {
    return r && r.gacukIndex === LAST_INDEX ? LAST_INDEX - 1 : LAST_INDEX;
  }

  function fmtTime(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function findTileAtPoint(xPct, yPct) {
    for (let i = 0; i < TILES.length; i++) {
      const t = TILES[i];
      if (xPct >= t.x && xPct <= (t.x + t.w) && yPct >= t.y && yPct <= (t.y + t.h)) {
        return i;
      }
    }
    return -1;
  }

  function applyRacerSpriteClasses(stageEl, imgPath) {
    if (!stageEl) return;
    stageEl.classList.toggle('is-male', imgPath === 'assets/characters/char_male.png');
    stageEl.classList.toggle('is-female', imgPath === 'assets/characters/char_female.png');
    stageEl.classList.toggle('is-neng-mayang', imgPath === 'assets/characters/char_neng_mayang.png');
    stageEl.classList.toggle('is-kang-bagja', imgPath === 'assets/characters/char_kang_bagja.png');
    stageEl.classList.toggle('is-neng-sekar', imgPath === 'assets/characters/char_neng_sekar.png');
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
        if (phase === 'gacuk') return;
        e.stopPropagation();
        onTileClick(idx);
      });

      tilesWrap.appendChild(btn);
      return { btn, badge };
    });
  }

  function createBotStageDom(botDef, imgPath) {
    const spriteSet = getSpriteSetFor(imgPath);
    const stage = document.createElement('div');
    stage.className = 'living-player-stage topdown-player engklek-bot-racer';
    stage.style.setProperty('--racer-color', botDef.color);
    applyRacerSpriteClasses(stage, imgPath);

    stage.innerHTML = `
      <div class="engklek-crown-slot" aria-hidden="true">
        <svg viewBox="0 0 28 20" fill="none">
          <path d="M2 16L4 5L9.5 10.5L14 3L18.5 10.5L24 5L26 16H2Z" fill="#ffd700" stroke="#4a2a06" stroke-width="2" stroke-linejoin="round"/>
          <rect x="2" y="15.5" width="24" height="3.2" rx="1" fill="#e6a817" stroke="#4a2a06" stroke-width="1.6"/>
        </svg>
      </div>
      <div class="living-nametag"></div>
      <div class="engklek-shield-aura" aria-hidden="true">
        <span class="engklek-shield-badge">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M12 2.5L4.5 5.6V11.6C4.5 16.4 7.7 20.6 12 22C16.3 20.6 19.5 16.4 19.5 11.6V5.6L12 2.5Z" fill="#5dade2" stroke="#0c243c" stroke-width="2"/>
          </svg>
        </span>
      </div>
      <div class="engklek-fire-aura" aria-hidden="true"></div>
      <div class="living-player-body">
        <img src="${spriteSet.neutral}" alt="${botDef.name}" class="living-player-sprite">
        <div class="living-player-shadow"></div>
      </div>
    `;

    const nametag = stage.querySelector('.living-nametag');
    const bodyEl = stage.querySelector('.living-player-body');
    const spriteEl = stage.querySelector('.living-player-sprite');
    if (nametag) nametag.textContent = botDef.name;
    if (bodyEl) bodyEl.style.transform = 'scaleX(-1)';

    return { stageEl: stage, nametagEl: nametag, bodyEl, spriteEl, spriteSet };
  }

  function createBotGacukDom(botDef) {
    if (!botGacukLayerEl) return null;
    const stone = document.createElement('div');
    stone.className = 'engklek-gacuk-stone is-bot';
    stone.style.setProperty('--gacuk-ring', botDef.gacukRing);
    stone.style.display = 'none';
    botGacukLayerEl.appendChild(stone);
    return stone;
  }

  function initRacers() {
    if (racersLayerEl) racersLayerEl.innerHTML = '';
    if (botGacukLayerEl) botGacukLayerEl.innerHTML = '';

    const localName = (typeof playerName !== 'undefined' && playerName && playerName.trim()) ? playerName.trim() : 'KAMU';
    const localImg = (typeof currentSelectedImg !== 'undefined' && currentSelectedImg) || 'assets/characters/char_male.png';
    const playerSpriteSet = getSpriteSetFor(localImg);
    const botSprites = pickDistinctBotSprites();

    player = {
      id: 'player',
      isBot: false,
      name: localName,
      color: '#2ecc71',
      sawahFill: 'rgba(34, 197, 94, 0.44)',
      sawahBorder: '#6ef29b',
      gacukRing: '#ffd84d',
      slot: { dx: 0, dy: 0 },
      score: 0,
      streak: 0,
      onFire: false,
      shield: false,
      doubleNext: false,
      inventory: { double: 0, shield: 0, sabotage: 0 },
      timeCuts: [],
      index: 0,
      gacukIndex: -1,
      state: 'idle',
      opacity: 1,
      isAnimatingHop: false,
      imgPath: localImg,
      spriteSet: playerSpriteSet,
      stageEl: typeof topdownPlayerStage !== 'undefined' ? topdownPlayerStage : document.getElementById('topdownPlayerStage'),
      nametagEl: typeof topdownPlayerNametag !== 'undefined' ? topdownPlayerNametag : document.getElementById('topdownPlayerNametag'),
      bodyEl: typeof topdownPlayerBody !== 'undefined' ? topdownPlayerBody : document.getElementById('topdownPlayerBody'),
      spriteEl: typeof topdownPlayerSprite !== 'undefined' ? topdownPlayerSprite : document.getElementById('topdownPlayerSprite'),
      gacukEl: gacukStoneEl
    };

    bots = BOT_DEFS.map((def) => {
      const imgPath = botSprites[def.id];
      const dom = createBotStageDom(def, imgPath);
      if (racersLayerEl && dom.stageEl) racersLayerEl.appendChild(dom.stageEl);
      const gacukEl = createBotGacukDom(def);
      return {
        ...def,
        isBot: true,
        score: 0,
        streak: 0,
        onFire: false,
        shield: false,
        doubleNext: false,
        timeCuts: [],
        index: 0,
        gacukIndex: -1,
        state: 'idle',
        opacity: 1,
        isAnimatingHop: false,
        imgPath,
        spriteSet: dom.spriteSet,
        stageEl: dom.stageEl,
        nametagEl: dom.nametagEl,
        bodyEl: dom.bodyEl,
        spriteEl: dom.spriteEl,
        gacukEl
      };
    });

    racers = [player, ...bots];
    turnOrder = racers.slice();
    turnIndex = 0;
    activeTurnRacer = null;
    racers.forEach((r) => positionRacerOnTile(r, 0, true));
  }

  function getTileSlotPos(idx, racer) {
    const t = TILES[Math.max(0, Math.min(LAST_INDEX, idx))] || TILES[0];
    const slot = (racer && racer.slot) || { dx: 0, dy: 0 };
    return { x: t.cx + slot.dx, y: t.cy + slot.dy };
  }

  function positionRacerOnTile(r, idx, facingRight = true) {
    if (!r) return;
    r.index = idx;
    const pos = getTileSlotPos(idx, r);
    if (!r.isBot) {
      if (typeof topDownPos !== 'undefined') {
        topDownPos.x = pos.x;
        topDownPos.y = pos.y;
        topDownTargetPos = null;
        topDownPathQueue = [];
        topDownSaungDoorGoal = false;
        topDownFacingRight = facingRight;
        topDownFacingDir = 'side';
      }
    }
    if (r.stageEl) {
      r.stageEl.classList.remove('walking', 'jumping');
      r.stageEl.style.left = pos.x.toFixed(2) + '%';
      r.stageEl.style.top = pos.y.toFixed(2) + '%';
      r.stageEl.style.opacity = String(r.opacity ?? 1);
      r.stageEl.style.zIndex = r.isBot ? '14' : '16';
    }
    if (r.bodyEl) {
      r.bodyEl.style.transform = 'scaleX(' + (facingRight ? -1 : 1) + ')';
    }
    if (r.spriteEl && r.spriteSet) {
      r.spriteEl.src = r.spriteSet.neutral;
    }
  }

  function animateRacerHop(r, nextIdx, onDone) {
    if (!r || !r.stageEl) {
      if (r) r.index = nextIdx;
      if (onDone) onDone();
      return;
    }
    const fromIdx = r.index;
    const from = getTileSlotPos(fromIdx, r);
    const to = getTileSlotPos(nextIdx, r);
    const overGacuk = Math.abs(nextIdx - fromIdx) > 1;
    const facingRight = nextIdx >= fromIdx;

    if (!r.isBot) {
      if (typeof topDownFacingRight !== 'undefined') topDownFacingRight = facingRight;
      initAudio();
      playTone(overGacuk ? 560 : 440, 'triangle', 0.07, 0.09);
    }

    r.isAnimatingHop = true;
    r.stageEl.classList.add('jumping');
    if (r.bodyEl) r.bodyEl.style.transform = 'scaleX(' + (facingRight ? -1 : 1) + ')';
    if (r.spriteEl && r.spriteSet) r.spriteEl.src = r.spriteSet.jumpSide || r.spriteSet.neutral;

    const startTs = performance.now();
    const dur = overGacuk ? 540 : 390;
    const arcHeight = overGacuk ? 12 : 7;

    const stepHop = (now) => {
      if (!isActive || !r.isAnimatingHop) return;
      const raw = Math.min(1, (now - startTs) / dur);
      const ease = -(Math.cos(Math.PI * raw) - 1) / 2;
      const x = from.x + (to.x - from.x) * ease;
      const y = from.y + (to.y - from.y) * ease - Math.sin(Math.PI * raw) * arcHeight;
      r.stageEl.style.left = x.toFixed(2) + '%';
      r.stageEl.style.top = y.toFixed(2) + '%';
      if (raw < 1) {
        requestAnimationFrame(stepHop);
      } else {
        r.isAnimatingHop = false;
        positionRacerOnTile(r, nextIdx, true);
        if (!r.isBot) playTone(190, 'sine', 0.04, 0.06);
        syncBoardVisuals();
        if (onDone) onDone();
      }
    };
    requestAnimationFrame(stepHop);
  }

  function syncRacerVfx(r) {
    if (!r) return;
    if (r.stageEl) {
      r.stageEl.classList.toggle('has-shield', !!r.shield);
      r.stageEl.classList.toggle('is-on-fire', !!r.onFire);
      r.stageEl.classList.toggle('is-rank1', r.id === currentLeaderId);
      r.stageEl.classList.toggle('is-active-turn', Boolean(activeTurnRacer && activeTurnRacer.id === r.id && phase !== 'over'));
    }
    if (r.nametagEl) {
      let label = r.name;
      if (r.doubleNext) label += ' [x2]';
      r.nametagEl.textContent = label;
    }
  }

  function burstParticles(xPct, yPct, customColors) {
    if (!burstLayerEl) return;
    const colors = customColors || ['#2ecc71', '#f1c40f', '#ffffff', '#ffd84d'];
    for (let i = 0; i < 20; i++) {
      const dot = document.createElement('span');
      dot.className = 'engklek-particle';
      const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.25;
      const dist = 22 + Math.random() * 48;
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

  function spawnFloat(rOrPoint, text, color = '#ffffff') {
    if (!floatLayerEl) return;
    let x = 50;
    let y = 45;
    if (rOrPoint && typeof rOrPoint.index === 'number') {
      const pos = getTileSlotPos(rOrPoint.index, rOrPoint);
      x = pos.x;
      y = pos.y - 12;
    } else if (rOrPoint && typeof rOrPoint.x === 'number') {
      x = rOrPoint.x;
      y = rOrPoint.y;
    }
    const el = document.createElement('div');
    el.className = 'engklek-float-text';
    el.textContent = text;
    el.style.left = x.toFixed(2) + '%';
    el.style.top = y.toFixed(2) + '%';
    el.style.color = color;
    floatLayerEl.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }

  function pushFeed(text, color = '#ffffff') {
    eventFeed.unshift({ text, color, expiresAt: performance.now() + 9000 });
    if (eventFeed.length > 4) eventFeed.length = 4;
    renderEventFeed(performance.now());
  }

  function triggerCameraShake() {
    if (!gameViewport) return;
    gameViewport.classList.remove('is-engklek-shaking');
    void gameViewport.offsetWidth;
    gameViewport.classList.add('is-engklek-shaking');
    setTimeout(() => gameViewport.classList.remove('is-engklek-shaking'), 380);
  }

  function punishPlayerFlash(onDone) {
    triggerCameraShake();
    let count = 0;
    const flash = () => {
      if (!isActive || !player || !player.stageEl) {
        if (onDone) onDone();
        return;
      }
      player.stageEl.classList.toggle('is-hurt', count % 2 === 0);
      count++;
      if (count < 6) {
        addTimer(flash, 85);
      } else {
        player.stageEl.classList.remove('is-hurt');
        if (onDone) onDone();
      }
    };
    flash();
  }

  function celebratePlayerBounce(onDone) {
    if (!player) {
      if (onDone) onDone();
      return;
    }
    const t = TILES[player.index] || TILES[0];
    burstParticles(t.cx, t.cy - 4);
    if (!player.stageEl) {
      if (onDone) onDone();
      return;
    }
    const start = performance.now();
    const dur = 320;
    const stepBounce = (now) => {
      if (!isActive) return;
      const p = Math.min(1, (now - start) / dur);
      const lift = Math.sin(p * Math.PI * 2) * 7;
      const scale = 1 + Math.abs(Math.sin(p * Math.PI * 2)) * 0.14;
      player.stageEl.style.transform = `translate(-50%, calc(-90.5% - ${Math.max(0, lift).toFixed(1)}px)) scale(${scale.toFixed(3)})`;
      if (p < 1) {
        requestAnimationFrame(stepBounce);
      } else {
        player.stageEl.style.transform = '';
        if (onDone) onDone();
      }
    };
    requestAnimationFrame(stepBounce);
  }

  function showHudMsg(text, tone = '') {
    if (!hudMsgEl) return;
    hudMsgEl.textContent = text;
    hudMsgEl.className = 'engklek-hud-msg' + (tone ? ' is-' + tone : '');
  }

  function pickMysteryTiles() {
    mysteryTiles.clear();
    const pool = [];
    for (let i = 2; i <= LAST_INDEX - 2; i++) pool.push(i);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    pool.slice(0, RULES.mysteryCount).forEach((idx) => mysteryTiles.add(idx));
  }

  function isTileClaimableBy(r, idx) {
    if (idx < 1 || idx >= LAST_INDEX) return false;
    if (sawahOwner.has(idx) || mysteryTiles.has(idx)) return false;
    if (r && idx === r.gacukIndex) return false;
    return true;
  }

  function getClaimableTiles(r) {
    const out = [];
    for (let i = 1; i < LAST_INDEX; i++) {
      if (isTileClaimableBy(r, i)) out.push(i);
    }
    return out;
  }

  function syncPlayerProgressToRoom(finished = false) {
    if (!window.firebaseClient || !window.activePlayerRoomPin || !player) return;
    let mySawah = 0;
    sawahOwner.forEach((ownerId) => {
      if (ownerId === player.id) mySawah++;
    });
    window.firebaseClient.updatePlayerProgress(window.activePlayerRoomPin, {
      score: player.score,
      sawah: mySawah,
      correctCount,
      answeredCount,
      finished
    }).catch(() => {});
  }

  function syncBoardVisuals() {
    if (typeof sceneTopDownEngklek !== 'undefined' && sceneTopDownEngklek) {
      sceneTopDownEngklek.classList.toggle('is-gacuk-aiming', isActive && phase === 'gacuk');
    }

    const playerClaiming = phase === 'claim' && player && player.state === 'claim';

    tileEls.forEach(({ btn, badge }, idx) => {
      const ownerId = sawahOwner.get(idx);
      const owner = ownerId ? getRacerById(ownerId) : null;
      const isMystery = mysteryTiles.has(idx);
      const isSawah = !!owner;
      const isGacuk = player && idx === player.gacukIndex;
      const isCurrent = isBoardLocked() && player && idx === player.index;
      const canThrowHere = phase === 'gacuk' && idx >= 1;
      const canClaimHere = playerClaiming && isTileClaimableBy(player, idx);

      btn.classList.toggle('is-mystery', isMystery);
      btn.classList.toggle('is-sawah', isSawah);
      btn.classList.toggle('is-gacuk', isGacuk);
      btn.classList.toggle('is-current', isCurrent);
      btn.classList.toggle('is-selectable', canThrowHere || canClaimHere);

      if (owner) {
        btn.style.setProperty('--sawah-fill', owner.sawahFill);
        btn.style.setProperty('--sawah-border', owner.sawahBorder);
        badge.textContent = `SAWAH ${owner.name}`;
        badge.style.display = 'inline-block';
      } else {
        btn.style.removeProperty('--sawah-fill');
        btn.style.removeProperty('--sawah-border');
        if (isMystery) {
          badge.textContent = '?';
          badge.style.display = 'inline-block';
        } else if (idx === LAST_INDEX) {
          badge.textContent = 'PUNCAK';
          badge.style.display = 'inline-block';
        } else {
          badge.style.display = 'none';
        }
      }
    });

    bots.forEach((b) => {
      if (!b.gacukEl) return;
      if (b.gacukIndex >= 0 && TILES[b.gacukIndex]) {
        const t = TILES[b.gacukIndex];
        b.gacukEl.style.display = 'block';
        b.gacukEl.style.left = (t.cx + b.slot.dx * 0.9).toFixed(2) + '%';
        b.gacukEl.style.top = (t.cy + b.slot.dy * 0.9 + 2).toFixed(2) + '%';
      } else {
        b.gacukEl.style.display = 'none';
      }
    });

    racers.forEach(syncRacerVfx);
    updatePowerUpBar();
    updateStatusStrip();
    updateHudStats();
  }

  function updateHudStats() {
    if (!player) return;
    let mySawah = 0;
    sawahOwner.forEach((oid) => { if (oid === player.id) mySawah++; });
    const turnLabel = activeTurnRacer ? ` • Giliran: ${activeTurnRacer.name}` : '';
    if (hudStatsEl) {
      hudStatsEl.textContent = `Petak: ${player.index + 1}/${LAST_INDEX + 1} • Sawah: ${mySawah} • Skor: ${player.score}${turnLabel}`;
    }
    // Jangan pernah tampilkan tombol Podium premature selama pertandingan berlangsung
    if (finishBtn) {
      finishBtn.style.display = 'none';
    }
  }

  function updateStatusStrip() {
    if (!statusStripEl || !player) return;
    const pills = [];
    if (player.streak > 0) {
      pills.push(`<span class="engklek-status-pill${player.onFire ? ' is-fire' : ''}">Streak ${player.streak}${player.onFire ? ' • ON FIRE +25%' : ''}</span>`);
    }
    if (player.doubleNext) {
      pills.push('<span class="engklek-status-pill is-double">Poin x2 Aktif</span>');
    }
    if (player.shield) {
      pills.push('<span class="engklek-status-pill is-shield">Perisai Aktif</span>');
    }
    statusStripEl.innerHTML = pills.join('');
  }

  function updatePowerUpBar() {
    if (!player) return;
    const syncBtn = (btn, countEl, key, activeFlag) => {
      if (!btn || !countEl) return;
      const cnt = player.inventory[key] || 0;
      countEl.textContent = String(cnt);
      btn.classList.toggle('is-empty', cnt <= 0);
      btn.classList.toggle('is-available', cnt > 0 && (phase === 'racing' || phase === 'claim'));
      btn.classList.toggle('is-active', !!activeFlag);
    };
    syncBtn(puDoubleBtn, puDoubleCountEl, 'double', player.doubleNext);
    syncBtn(puShieldBtn, puShieldCountEl, 'shield', player.shield);
    syncBtn(puSabotageBtn, puSabotageCountEl, 'sabotage', false);
  }

  function renderMiniLeaderboard() {
    if (!miniLbEl || racers.length === 0) return;
    const sorted = [...racers].sort((a, b) => b.score - a.score);
    miniLbEl.innerHTML = sorted.map((r, i) => {
      const isTurn = Boolean(activeTurnRacer && activeTurnRacer.id === r.id && phase !== 'over');
      return `
        <div class="engklek-lb-row${r.isBot ? '' : ' is-me'}${isTurn ? ' is-turn' : ''}">
          <span class="engklek-lb-rank">${i + 1}</span>
          <span class="engklek-lb-dot" style="background:${r.color};"></span>
          <span class="engklek-lb-name"></span>
          <span class="engklek-lb-score">${r.score}</span>
        </div>
      `;
    }).join('');
    const rows = miniLbEl.querySelectorAll('.engklek-lb-name');
    sorted.forEach((r, idx) => {
      const isTurn = Boolean(activeTurnRacer && activeTurnRacer.id === r.id && phase !== 'over');
      if (rows[idx]) {
        rows[idx].textContent = (isTurn ? '▶ ' : '') + r.name + (r.onFire ? ' *' : '');
      }
    });
  }

  function renderEventFeed(now) {
    if (!eventFeedEl) return;
    eventFeed = eventFeed.filter((item) => item.expiresAt > now);
    eventFeedEl.innerHTML = '';
    eventFeed.forEach((item) => {
      const div = document.createElement('div');
      div.className = 'engklek-feed-item';
      div.style.setProperty('--feed-color', item.color || '#ffd84d');
      const ageLeft = item.expiresAt - now;
      if (ageLeft < 1500) div.style.opacity = Math.max(0.15, ageLeft / 1500).toFixed(2);
      div.textContent = item.text;
      eventFeedEl.appendChild(div);
    });
  }

  function updateRank1Crown() {
    if (racers.length === 0) return;
    const sorted = [...racers].sort((a, b) => b.score - a.score);
    const top = sorted[0];
    const nextLeader = top && top.score > 0 ? top.id : null;
    if (nextLeader && nextLeader !== currentLeaderId) {
      if (currentLeaderId !== null) {
        pushFeed(`${top.name} merebut Rank 1!`, top.color);
      }
      currentLeaderId = nextLeader;
      racers.forEach(syncRacerVfx);
    }
  }

  function isBoardLocked() {
    return isActive && phase !== 'idle' && phase !== 'gacuk';
  }

  // ---- POWER-UPS ----
  function grantPowerUp(r, forcedType = null, source = '') {
    if (!r) return;
    const type = forcedType || POWERUP_KEYS[Math.floor(Math.random() * POWERUP_KEYS.length)];
    const pu = POWERUPS[type];
    if (!pu) return;

    if (r.isBot) {
      pushFeed(`${r.name} dapat ${pu.label} (${source})`, pu.color);
      usePowerUp(r, type, true);
    } else {
      r.inventory[type] = (r.inventory[type] || 0) + 1;
      initAudio();
      playTone(720, 'triangle', 0.07, 0.1);
      spawnFloat(r, `+${pu.label}`, pu.color);
      pushFeed(`${r.name} dapat ${pu.label} (${source})`, pu.color);
      syncBoardVisuals();
    }
  }

  function usePowerUp(r, type, bypassInventory = false) {
    if (!r || !isActive || phase === 'over') return false;
    if (phase !== 'racing' && phase !== 'claim' && !bypassInventory) return false;
    if (!bypassInventory) {
      if (!r.inventory || (r.inventory[type] || 0) <= 0) return false;
      if (type === 'double' && r.doubleNext) {
        showToast('Poin x2 sudah aktif untuk pertanyaan berikutnya.');
        return false;
      }
      if (type === 'shield' && r.shield) {
        showToast('Perisai sudah aktif melindungi karaktermu.');
        return false;
      }
      r.inventory[type]--;
    }

    if (type === 'double') {
      r.doubleNext = true;
      spawnFloat(r, 'POIN x2!', POWERUPS.double.color);
      pushFeed(`${r.name} mengaktifkan Poin x2!`, POWERUPS.double.color);
    } else if (type === 'shield') {
      r.shield = true;
      spawnFloat(r, 'PERISAI AKTIF!', POWERUPS.shield.color);
      pushFeed(`${r.name} mengaktifkan Perisai!`, POWERUPS.shield.color);
    } else if (type === 'sabotage') {
      const sorted = [...racers].sort((a, b) => b.score - a.score);
      let target = sorted.find((x) => x.id !== r.id);
      if (sorted[0] && sorted[0].id === r.id) {
        const others = racers.filter((x) => x.id !== r.id);
        target = others[Math.floor(Math.random() * others.length)];
      }
      if (target) {
        target.timeCuts.push(RULES.sabotageCut);
        spawnFloat(target, 'SABOTASE! -30%', POWERUPS.sabotage.color);
        pushFeed(`${r.name} sabotase ${target.name} (-30% timer)!`, POWERUPS.sabotage.color);
        if (!target.isBot) {
          triggerCameraShake();
          showToast(`${r.name} mengirim SABOTASE (-30% timer)!`, 'warning');
        }
      }
    }

    if (!r.isBot) {
      initAudio();
      playSuccessChime();
    }
    syncBoardVisuals();
    return true;
  }

  // ---- MOVEMENT & SEQUENTIAL TURN HELPERS ----
  function nextForward(r) {
    let n = r.index + 1;
    if (n === r.gacukIndex) n += 1;
    return Math.min(effectiveLastIndex(r), n);
  }

  function nextBackward(r) {
    let p = r.index - 1;
    if (p === r.gacukIndex) p -= 1;
    return Math.max(0, p);
  }

  function pickBotGacuk(b) {
    const candidates = [];
    for (let i = 1; i <= LAST_INDEX - 1; i++) {
      if (i !== b.index) candidates.push(i);
    }
    return candidates[Math.floor(Math.random() * candidates.length)] || 1;
  }

  function advanceTurn() {
    if (!isActive || phase === 'over') return;
    addTimer(() => {
      if (!isActive || phase === 'over') return;
      startTurn(turnIndex + 1);
    }, feverActive ? 260 : 420);
  }

  function finishLap(r, onComplete) {
    if (!r || !isActive) return;
    r.state = 'resetting';
    r.opacity = 0.25;
    if (r.stageEl) r.stageEl.style.opacity = '0.25';

    addTimer(() => {
      if (!isActive || phase === 'over') return;
      r.opacity = 1;
      positionRacerOnTile(r, 0, true);
      if (r.isBot) {
        r.gacukIndex = pickBotGacuk(r);
      } else {
        const candidates = [];
        for (let i = 1; i <= LAST_INDEX - 1; i++) candidates.push(i);
        const autoIdx = candidates[Math.floor(Math.random() * candidates.length)] || 2;
        r.gacukIndex = autoIdx;
        if (gacukStoneEl && TILES[autoIdx]) {
          gacukStoneEl.classList.add('active');
          gacukStoneEl.style.left = TILES[autoIdx].cx.toFixed(2) + '%';
          gacukStoneEl.style.top = (TILES[autoIdx].cy + 2).toFixed(2) + '%';
        }
        phase = 'racing';
      }
      r.state = 'idle';
      syncBoardVisuals();
      if (typeof onComplete === 'function') onComplete();
    }, 340);
  }

  function hitEnemySawah(r, owner) {
    if (!r || !owner) return;
    if (r.shield) {
      r.shield = false;
      spawnFloat(r, 'PERISAI!', '#5dade2');
      pushFeed(`${r.name}: Perisai blokir Sawah ${owner.name}!`, '#5dade2');
      if (!r.isBot) showHudMsg(`Perisai menyelamatkanmu dari Sawah ${owner.name}!`, 'ok');
      syncBoardVisuals();
      return;
    }

    const amt = Math.min(r.score, RULES.sawahSteal);
    r.score -= amt;
    owner.score += amt;
    const cut = RULES.sawahCutMin + Math.random() * (RULES.sawahCutMax - RULES.sawahCutMin);
    r.timeCuts.push(cut);
    const cutPct = Math.round(cut * 100);

    spawnFloat(r, `-${amt} SAWAH!`, owner.color);
    spawnFloat(owner, `+${amt}`, owner.color);
    pushFeed(`${r.name} injak Sawah ${owner.name} (-${amt}, -${cutPct}% timer)`, owner.color);

    if (!r.isBot) {
      initAudio();
      playErrorBuzz();
      triggerCameraShake();
      showHudMsg(`Injak Sawah ${owner.name}! -${amt} poin & timer kuis -${cutPct}%`, 'warn');
    }
    updateRank1Crown();
  }

  function afterMove(r) {
    if (!r || !isActive || phase === 'over') return;

    if (mysteryTiles.has(r.index)) {
      const t = TILES[r.index];
      if (t) burstParticles(t.cx, t.cy - 4, ['#ffd700', '#fff4b8', '#ff9f43']);
      grantPowerUp(r, null, 'Mystery Tile');
    }

    const ownerId = sawahOwner.get(r.index);
    if (ownerId && ownerId !== r.id) {
      const owner = getRacerById(ownerId);
      if (owner) hitEnemySawah(r, owner);
    }

    if (r.index >= effectiveLastIndex(r)) {
      const pBonus = RULES.puncakBonus * (feverActive ? 2 : 1);
      r.score += pBonus;
      spawnFloat(r, `PUNCAK +${pBonus}!`, '#ffd84d');
      pushFeed(`${r.name} sampai Puncak (+${pBonus})!`, r.color);
      grantPowerUp(r, null, 'Puncak');
      updateRank1Crown();

      const claimable = getClaimableTiles(r);
      if (claimable.length === 0) {
        finishLap(r, advanceTurn);
        return;
      }

      if (r.isBot) {
        r.state = 'botClaim';
        addTimer(() => {
          if (!isActive || phase === 'over') return;
          const freshClaimable = getClaimableTiles(r);
          if (freshClaimable.length > 0) {
            const pick = freshClaimable[Math.floor(Math.random() * freshClaimable.length)];
            claimTileFor(r, pick);
          } else {
            finishLap(r, advanceTurn);
          }
        }, feverActive ? 350 : 600);
      } else {
        r.state = 'claim';
        phase = 'claim';
        initAudio();
        playFanfare();
        showHudMsg(`PUNCAK +${pBonus}! Klik 1 petak (2–9) untuk dijadikan Sawahmu!`, 'gold');
        syncBoardVisuals();
      }
      return;
    }

    r.state = 'idle';
    syncBoardVisuals();
    advanceTurn();
  }

  function claimTileFor(r, idx) {
    if (!r || !isTileClaimableBy(r, idx)) return false;
    sawahOwner.set(idx, r.id);
    const tileObj = tileEls[idx];
    if (tileObj && tileObj.btn) {
      tileObj.btn.classList.remove('is-pop');
      void tileObj.btn.offsetWidth;
      tileObj.btn.classList.add('is-pop');
    }
    const t = TILES[idx];
    if (t) burstParticles(t.cx, t.cy - 4, [r.color, '#ffd84d', '#ffffff']);
    pushFeed(`${r.name} klaim Sawah Petak ${idx + 1}!`, r.color);
    if (!r.isBot) {
      initAudio();
      playSuccessChime();
      syncPlayerProgressToRoom(false);
    }
    syncBoardVisuals();
    finishLap(r, advanceTurn);
    return true;
  }

  function onTileClick(idx) {
    if (!isActive || !player) return;
    if (phase === 'claim' && player.state === 'claim') {
      if (!isTileClaimableBy(player, idx)) {
        initAudio();
        playErrorBuzz();
        showHudMsg('Petak itu tidak bisa dijadikan Sawah. Pilih petak lain yang menyala!', 'warn');
        return;
      }
      claimTileFor(player, idx);
    }
  }

  function computeEffectiveQuizTime(r) {
    const baseMs = getBaseQuizTimeMs();
    if (!r.timeCuts || r.timeCuts.length === 0) {
      return { totalMs: baseMs, debuffPct: 0 };
    }
    let mult = 1;
    r.timeCuts.forEach((c) => {
      mult *= Math.max(0.1, 1 - c);
    });
    const totalMs = Math.max(RULES.minQuizMs, Math.round(baseMs * mult));
    const debuffPct = Math.max(0, Math.round((1 - mult) * 100));
    r.timeCuts = [];
    return { totalMs, debuffPct };
  }

  // ---- QUIZ FLOW (GILIRAN PEMAIN) ----
  function openPlayerQuiz() {
    if (!isActive || !player || phase === 'over') return;
    player.state = 'quiz';
    const { totalMs, debuffPct } = computeEffectiveQuizTime(player);

    const q = pickRandomEngklekQuestion(usedQuestionIds);
    usedQuestionIds.push(q.id);
    if (usedQuestionIds.length > 20) usedQuestionIds.shift();

    let resolvedResult = null;
    if (debuffPct > 0) {
      showHudMsg(`Kena debuff -${debuffPct}% timer! Jawab cepat (${(totalMs / 1000).toFixed(1)}s)!`, 'warn');
    } else {
      showHudMsg('Giliranmu! Jawab kuis secepat mungkin untuk bonus poin!');
    }

    openQuestionScreen({
      questionData: q,
      tileLabel: `Giliranmu • Petak ${player.index + 1}/${LAST_INDEX + 1}` + (debuffPct ? ` • Debuff -${debuffPct}%` : ''),
      continueLabel: 'Lanjut ke Papan ▸',
      hideCloseBtn: true,
      timeLimitMs: totalMs,
      debuffPct,
      panicMs: RULES.panicMs,
      autoCloseDelayMs: 1200,
      onAnswer: (isCorrect, _chosen, _q, meta) => {
        answeredCount++;
        const ratio = (meta && typeof meta.remainingRatio === 'number') ? meta.remainingRatio : 0;
        const timedOut = Boolean(meta && meta.timedOut);

        if (isCorrect) {
          correctCount++;
          player.streak++;
          const newlyOnFire = player.streak >= RULES.streakForFire && !player.onFire;
          player.onFire = player.streak >= RULES.streakForFire;

          let pts = RULES.basePoints + Math.round(RULES.speedBonusMax * Math.max(0, Math.min(1, ratio)));
          if (player.onFire) pts = Math.round(pts * (1 + RULES.fireBonus));
          if (player.doubleNext) {
            pts *= 2;
            player.doubleNext = false;
          }
          if (feverActive) pts *= 2;
          player.score += pts;

          if (newlyOnFire) pushFeed(`${player.name} ON FIRE! (+25% poin)`, '#ff6d00');
          resolvedResult = { isCorrect: true, pts, newlyOnFire, timedOut: false, shielded: false };
        } else {
          player.streak = 0;
          player.onFire = false;
          if (player.shield) {
            player.shield = false;
            pushFeed(`${player.name}: Perisai menahan penalti kuis!`, '#5dade2');
            resolvedResult = { isCorrect: false, pts: 0, timedOut, shielded: true };
          } else {
            player.score = Math.max(0, player.score - RULES.wrongPenalty);
            resolvedResult = { isCorrect: false, pts: -RULES.wrongPenalty, timedOut, shielded: false };
          }
        }
        updateRank1Crown();
        syncPlayerProgressToRoom(false);
      },
      onContinue: () => {
        if (typeof closeQuestionScreen === 'function') closeQuestionScreen();
      },
      onClose: () => {
        if (!isActive || !player || phase === 'over') return;
        const res = resolvedResult || { isCorrect: false, pts: -RULES.wrongPenalty, timedOut: false, shielded: false };
        player.state = 'moving';

        if (res.isCorrect) {
          const msg = res.newlyOnFire ? `BENAR +${res.pts} (ON FIRE!)` : `BENAR! +${res.pts} poin`;
          showHudMsg(msg, 'ok');
          spawnFloat(player, res.newlyOnFire ? `+${res.pts} ON FIRE!` : `+${res.pts}`, '#2ecc71');
          celebratePlayerBounce(() => {
            animateRacerHop(player, nextForward(player), () => afterMove(player));
          });
        } else if (res.shielded) {
          showHudMsg('Salah, tapi Perisai melindungi poin dan posisimu!', 'ok');
          spawnFloat(player, 'PERISAI!', '#5dade2');
          player.state = 'idle';
          syncBoardVisuals();
          advanceTurn();
        } else {
          showHudMsg(res.timedOut ? `Waktu habis! -${RULES.wrongPenalty} poin` : `Salah! -${RULES.wrongPenalty} poin`, 'warn');
          spawnFloat(player, `-${RULES.wrongPenalty}`, '#ff6b6b');
          punishPlayerFlash(() => {
            const back = nextBackward(player);
            if (back === player.index) {
              afterMove(player);
            } else {
              animateRacerHop(player, back, () => afterMove(player));
            }
          });
        }
      }
    });
  }

  // ---- GILIRAN BOT SECARA BERURUTAN ----
  function runBotTurn(b) {
    if (!b || !isActive || phase === 'over') return;
    b.state = 'quiz';
    const { debuffPct } = computeEffectiveQuizTime(b);
    const thinkMs = Math.round((1050 + Math.random() * 500) * (feverActive ? 0.55 : 1));

    addTimer(() => {
      if (!isActive || phase === 'over') return;
      const effAcc = Math.max(0.25, b.accuracy - debuffPct * 0.0025);
      const ok = Math.random() < effAcc;

      if (ok) {
        b.streak++;
        const newlyOnFire = b.streak >= RULES.streakForFire && !b.onFire;
        b.onFire = b.streak >= RULES.streakForFire;
        const speedRatio = debuffPct > 0 ? 0.2 : (1 - (b.speedMin + Math.random() * (b.speedMax - b.speedMin)));
        let pts = RULES.basePoints + Math.round(RULES.speedBonusMax * Math.max(0, Math.min(1, speedRatio)));
        if (b.onFire) pts = Math.round(pts * (1 + RULES.fireBonus));
        if (b.doubleNext) { pts *= 2; b.doubleNext = false; }
        if (feverActive) pts *= 2;
        b.score += pts;

        spawnFloat(b, newlyOnFire ? `+${pts} ON FIRE!` : `+${pts}`, b.color);
        if (newlyOnFire) pushFeed(`${b.name} ON FIRE! (+25% poin)`, '#ff6d00');
        updateRank1Crown();
        renderMiniLeaderboard();

        b.state = 'moving';
        animateRacerHop(b, nextForward(b), () => afterMove(b));
      } else {
        b.streak = 0;
        b.onFire = false;
        if (b.shield) {
          b.shield = false;
          spawnFloat(b, 'PERISAI!', '#5dade2');
          pushFeed(`${b.name}: Perisai menahan penalti!`, '#5dade2');
          b.state = 'idle';
          syncBoardVisuals();
          renderMiniLeaderboard();
          advanceTurn();
        } else {
          b.score = Math.max(0, b.score - RULES.wrongPenalty);
          spawnFloat(b, `-${RULES.wrongPenalty}`, '#ff6b6b');
          updateRank1Crown();
          renderMiniLeaderboard();
          const back = nextBackward(b);
          if (back === b.index) {
            afterMove(b);
          } else {
            b.state = 'moving';
            animateRacerHop(b, back, () => afterMove(b));
          }
        }
      }
    }, thinkMs);
  }

  function startTurn(idx) {
    if (!isActive || phase === 'over' || turnOrder.length === 0) return;
    turnIndex = idx % turnOrder.length;
    activeTurnRacer = turnOrder[turnIndex];
    phase = 'racing';

    turnOrder.forEach((r) => {
      r.state = r === activeTurnRacer ? 'turn-prep' : 'waiting';
    });
    syncBoardVisuals();
    renderMiniLeaderboard();

    if (!activeTurnRacer.isBot) {
      showHudMsg(`Giliran KAMU! Bersiap menjawab kuis...`, 'gold');
      addTimer(() => {
        if (isActive && phase === 'racing' && activeTurnRacer === player) {
          openPlayerQuiz();
        }
      }, feverActive ? 360 : 620);
    } else {
      showHudMsg(`Giliran ${activeTurnRacer.name} sedang menjawab kuis...`);
      runBotTurn(activeTurnRacer);
    }
  }

  // ---- GACUK THROW + SYNCHRONIZED COUNTDOWN ----
  function throwGacukAt(targetX, targetY) {
    if (!isActive || phase !== 'gacuk' || !player) return;
    phase = 'throwing';
    const clampedX = Math.max(8, Math.min(95, targetX));
    const clampedY = Math.max(22, Math.min(92, targetY));

    positionRacerOnTile(player, 0, true);
    syncBoardVisuals();
    initAudio();
    playTone(420, 'triangle', 0.08, 0.1);

    const from = { x: TILES[0].cx, y: TILES[0].cy - 4 };
    const to = { x: clampedX, y: clampedY };

    const onLanded = () => {
      if (!isActive || phase === 'over') return;
      const hitIdx = findTileAtPoint(clampedX, clampedY);
      if (hitIdx < 1) {
        initAudio();
        playErrorBuzz();
        if (gacukStoneEl) gacukStoneEl.classList.remove('active');
        spawnFloat({ x: clampedX, y: clampedY - 5 }, 'Meleset!', '#ff7675');
        phase = 'gacuk';
        syncBoardVisuals();
        showHudMsg('Gacuk meleset! Klik salah satu petak 2–10 di papan untuk melempar.', 'warn');
        return;
      }

      player.gacukIndex = hitIdx;
      playTone(260, 'sine', 0.06, 0.1);
      if (gacukStoneEl) {
        gacukStoneEl.style.left = clampedX.toFixed(2) + '%';
        gacukStoneEl.style.top = clampedY.toFixed(2) + '%';
      }

      bots.forEach((b) => {
        b.gacukIndex = pickBotGacuk(b);
      });
      syncBoardVisuals();
      showHudMsg(`Gacuk di Petak ${hitIdx + 1}! Semua bersiap mulai bareng...`, 'gold');

      addTimer(() => {
        if (isActive && phase !== 'over') runCountdown();
      }, 900);
    };

    if (!gacukStoneEl) {
      onLanded();
      return;
    }

    gacukStoneEl.classList.add('active');
    const startTs = performance.now();
    const dur = 440;
    const stepThrow = (now) => {
      if (!isActive) return;
      const raw = Math.min(1, (now - startTs) / dur);
      const ease = Math.sin((raw * Math.PI) / 2);
      const x = from.x + (to.x - from.x) * ease;
      const y = from.y + (to.y - from.y) * ease - Math.sin(Math.PI * raw) * 14;
      gacukStoneEl.style.left = x.toFixed(2) + '%';
      gacukStoneEl.style.top = y.toFixed(2) + '%';
      if (raw < 1) {
        throwRafId = requestAnimationFrame(stepThrow);
      } else {
        throwRafId = null;
        onLanded();
      }
    };
    throwRafId = requestAnimationFrame(stepThrow);
  }

  function handleArenaThrowClick(clickX, clickY) {
    if (!isActive || phase !== 'gacuk') return false;
    throwGacukAt(clickX, clickY);
    return true;
  }

  function showCountdownStep(text, isOver = false) {
    if (!countdownOverlayEl || !countdownTextEl) return;
    countdownTextEl.textContent = text;
    countdownTextEl.classList.toggle('is-over', isOver);
    countdownOverlayEl.classList.add('active');
    countdownTextEl.style.animation = 'none';
    void countdownTextEl.offsetWidth;
    countdownTextEl.style.animation = '';
  }

  function hideCountdown() {
    if (countdownOverlayEl) countdownOverlayEl.classList.remove('active');
  }

  function runCountdown() {
    if (!isActive || phase === 'over') return;
    phase = 'countdown';
    syncBoardVisuals();
    const steps = ['3', '2', '1', 'GO!'];
    let i = 0;

    const next = () => {
      if (!isActive || phase === 'over') return;
      if (i >= steps.length) {
        hideCountdown();
        startRace();
        return;
      }
      const txt = steps[i++];
      showCountdownStep(txt, false);
      initAudio();
      playTone(txt === 'GO!' ? 784 : 523, 'triangle', 0.08, 0.12);
      addTimer(next, txt === 'GO!' ? 450 : 650);
    };
    next();
  }

  function startRace() {
    if (!isActive || !player || phase === 'over') return;
    phase = 'racing';
    const now = performance.now();
    gameMs = getGameDurationMs();
    const remainingStartMs = getSharedMatchRemainingMs();
    matchStartAt = Date.now();
    matchEndAt = now + remainingStartMs;
    feverActive = false;
    currentLeaderId = null;

    pushFeed(`Mulai bareng! Giliran: ${turnOrder.map((r) => r.name).join(' → ')}`, '#ffd84d');
    syncBoardVisuals();
    renderMiniLeaderboard();

    if (loopRafId === null) {
      loopRafId = requestAnimationFrame(tick);
    }

    startTurn(0);
  }

  function tick(now) {
    if (!isActive) {
      loopRafId = null;
      return;
    }

    if (phase === 'racing' || phase === 'claim') {
      const remaining = Math.max(0, matchEndAt - now);
      if (timerValEl) {
        timerValEl.textContent = fmtTime(remaining);
        timerValEl.classList.toggle('is-fever', feverActive);
      }

      if (!feverActive && gameMs > RULES.feverMs && remaining <= RULES.feverMs && remaining > 0) {
        feverActive = true;
        if (feverGlowEl) feverGlowEl.classList.add('active');
        if (feverBannerEl) feverBannerEl.style.display = 'inline-flex';
        spawnFloat({ x: 50, y: 36 }, 'FEVER TIME! POIN x2!', '#ff9800');
        pushFeed('FEVER TIME! Poin x2 • Giliran lebih cepat!', '#ff9800');
        initAudio();
        playFanfare();
      }

      if (now - lastHudSyncAt > 180) {
        lastHudSyncAt = now;
        updateRank1Crown();
        renderMiniLeaderboard();
        renderEventFeed(now);
      }

      if (remaining <= 0) {
        endGame();
        return;
      }
    }

    loopRafId = requestAnimationFrame(tick);
  }

  function endGame() {
    if (!isActive || phase === 'over') return;
    phase = 'over';
    activeTurnRacer = null;
    clearAllTimers();
    if (typeof closeQuestionScreen === 'function') closeQuestionScreen();

    if (timerValEl) timerValEl.textContent = '0:00';
    showCountdownStep('WAKTU HABIS!', true);
    initAudio();
    playFanfare();
    syncBoardVisuals();
    renderMiniLeaderboard();
    syncPlayerProgressToRoom(true);

    if (window.activePlayerRoomPin) {
      waitingForHostPodium = true;
      showHudMsg('WAKTU HABIS! Menunggu semua pemain ke Podium bersama...', 'gold');
      // Fallback 5.5s kalau Host tidak aktif / koneksi lambat agar pemain tetap masuk Podium
      addTimer(() => {
        if (waitingForHostPodium) {
          finishToPodium();
        }
      }, 5500);
    } else {
      showHudMsg('WAKTU HABIS! Menuju Podium Juara...', 'gold');
      addTimer(() => {
        finishToPodium();
      }, 1800);
    }
  }

  async function finishToPodium(overrideRoom = null) {
    waitingForHostPodium = false;
    clearAllTimers();
    hideCountdown();
    if (typeof closeQuestionScreen === 'function') closeQuestionScreen();
    isActive = false;
    phase = 'idle';
    activeTurnRacer = null;

    const elapsedMin = Math.max(1, Math.round(gameMs / 60000));
    const localStandings = racers.map((r) => ({
      name: r.name,
      score: r.score,
      avatar: r.imgPath,
      isMe: !r.isBot
    }));

    let finalStandings = localStandings;
    if (window.firebaseClient && window.activePlayerRoomPin && player) {
      try {
        let mySawah = 0;
        sawahOwner.forEach((oid) => { if (oid === player.id) mySawah++; });
        await window.firebaseClient.updatePlayerProgress(window.activePlayerRoomPin, {
          score: player.score,
          sawah: mySawah,
          correctCount,
          answeredCount,
          finished: true
        });
        const freshRoom = overrideRoom || await window.firebaseClient.fetchRoom(window.activePlayerRoomPin);
        if (freshRoom && freshRoom.players && typeof freshRoom.players === 'object') {
          const myPid = window.firebaseClient.getPlayerSessionId();
          const remotePlayers = Object.values(freshRoom.players)
            .filter(Boolean)
            .map((p) => ({
              name: p.name || 'Player',
              score: p.id === myPid ? player.score : (Number(p.score) || 0),
              avatar: p.avatar || player.imgPath,
              isMe: p.id === myPid
            }));
          if (remotePlayers.length > 0) {
            finalStandings = remotePlayers;
          }
        }
      } catch (_) {}
    }

    finalStandings.sort((a, b) => b.score - a.score);

    if (typeof openPodiumScreen === 'function') {
      openPodiumScreen({
        pin: window.activePlayerRoomPin || (typeof hostSetupState !== 'undefined' && hostSetupState.pin) || '4028-SE',
        modeLabel: (window.activeRoomData && window.activeRoomData.mode) || 'ENGKLEK ARENA',
        totalQuestions: Math.max(1, answeredCount),
        answeredCount: Math.max(1, answeredCount),
        correctCount,
        durationText: `${elapsedMin} MNT`,
        standings: finalStandings
      });
    }
  }

  function forceFinishToPodiumFromHost(roomData = null) {
    if (!isActive && phase !== 'over' && !waitingForHostPodium) return false;
    finishToPodium(roomData);
    return true;
  }

  function enter() {
    clearAllTimers();
    hideCountdown();
    if (feverGlowEl) feverGlowEl.classList.remove('active');
    if (feverBannerEl) feverBannerEl.style.display = 'none';
    if (gacukStoneEl) gacukStoneEl.classList.remove('active');

    isActive = true;
    waitingForHostPodium = false;
    phase = 'gacuk';
    feverActive = false;
    currentLeaderId = null;
    usedQuestionIds = [];
    sawahOwner.clear();
    eventFeed = [];
    answeredCount = 0;
    correctCount = 0;
    gameMs = getGameDurationMs();

    const initRem = getSharedMatchRemainingMs();
    if (timerValEl) {
      timerValEl.textContent = fmtTime(initRem);
      timerValEl.classList.remove('is-fever');
    }

    buildBoardDom();
    pickMysteryTiles();
    initRacers();
    renderMiniLeaderboard();
    renderEventFeed(performance.now());
    syncBoardVisuals();

    showHudMsg('Lempar Gacuk! Klik di mana saja pada papan Engklek (Petak 2–10).', 'gold');
    if (typeof hintText !== 'undefined' && hintText) {
      hintText.innerHTML = '<strong>Engklek Arena:</strong> Lempar Gacuk lalu mainkan giliran secara berurutan (<strong>[1][2][3]</strong> Power-Up)!';
    }

    // Dalam mode multiplayer Host, otomatis lempar gacuk ke Petak 3 setelah 10 detik agar semua pemain mulai balap bersamaan
    if (window.activePlayerRoomPin) {
      addTimer(() => {
        if (isActive && phase === 'gacuk') {
          const targetTile = TILES[2] || TILES[1];
          throwGacukAt(targetTile.cx, targetTile.cy);
        }
      }, 10000);
    }
  }

  function exit() {
    waitingForHostPodium = false;
    clearAllTimers();
    hideCountdown();
    if (typeof stopQuestionTimers === 'function') stopQuestionTimers();
    isActive = false;
    phase = 'idle';
    feverActive = false;
    activeTurnRacer = null;
    if (feverGlowEl) feverGlowEl.classList.remove('active');
    if (feverBannerEl) feverBannerEl.style.display = 'none';
    if (typeof sceneTopDownEngklek !== 'undefined' && sceneTopDownEngklek) {
      sceneTopDownEngklek.classList.remove('is-gacuk-aiming');
    }
    if (player && player.stageEl) {
      player.stageEl.classList.remove('jumping', 'is-hurt', 'has-shield', 'is-on-fire', 'is-rank1', 'is-active-turn');
      player.stageEl.style.transform = '';
      player.stageEl.style.opacity = '1';
      if (player.nametagEl) player.nametagEl.textContent = player.name;
    }
    if (racersLayerEl) racersLayerEl.innerHTML = '';
    if (botGacukLayerEl) botGacukLayerEl.innerHTML = '';
    if (gacukStoneEl) gacukStoneEl.classList.remove('active');
    if (statusStripEl) statusStripEl.innerHTML = '';
    if (miniLbEl) miniLbEl.innerHTML = '';
    if (eventFeedEl) eventFeedEl.innerHTML = '';
  }

  // ---- POWER-UP CLICK & HOTKEY HANDLERS ----
  [
    [puDoubleBtn, 'double'],
    [puShieldBtn, 'shield'],
    [puSabotageBtn, 'sabotage']
  ].forEach(([btn, type]) => {
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isActive || !player) return;
      usePowerUp(player, type, false);
    });
  });

  if (finishBtn) {
    finishBtn.style.display = 'none';
  }

  window.addEventListener('keydown', (e) => {
    if (!isActive || !player) return;
    if (!sceneTopDownEngklek || !sceneTopDownEngklek.classList.contains('active')) return;
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || (document.activeElement && document.activeElement.isContentEditable)) return;

    if (e.key === '1') {
      e.preventDefault();
      usePowerUp(player, 'double', false);
    } else if (e.key === '2') {
      e.preventDefault();
      usePowerUp(player, 'shield', false);
    } else if (e.key === '3') {
      e.preventDefault();
      usePowerUp(player, 'sabotage', false);
    }
  });

  window.engklekGame = {
    enter,
    exit,
    finishToPodium,
    forceFinishToPodiumFromHost,
    handleArenaThrowClick,
    usePowerUp: (type) => player && usePowerUp(player, type, false),
    isBoardLocked,
    getPhase: () => phase
  };
})();
