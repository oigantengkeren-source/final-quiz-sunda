// =========================================================================
// MEKANIK GAME ENGKLEK ARENA V2 — 100% REAL MULTIPLAYER (TANPA BOT)
// Mencakup: Free-Roam Waiting Lobby di Arena, Same-Tile Opacity Dimming,
// Pop-Up Power-Up, Guide Alur Game, Refresh Recovery, & Sinkronisasi Firebase RTDB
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
    double: {
      key: '1',
      label: 'Poin x2',
      color: '#f1c40f',
      desc: 'Menggandakan poin jawaban benar berikutnya menjadi 2x lipat!',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2L14.9 8.2L21.6 9.1L16.7 13.8L17.9 20.5L12 17.3L6.1 20.5L7.3 13.8L2.4 9.1L9.1 8.2L12 2Z" fill="#ffd84d" stroke="#2f1a07" stroke-width="1.8" stroke-linejoin="round"/><text x="12" y="14.5" text-anchor="middle" font-size="7.5" font-weight="900" fill="#2f1a07" font-family="sans-serif">2x</text></svg>'
    },
    shield: {
      key: '2',
      label: 'Perisai',
      color: '#5dade2',
      desc: 'Melindungi dari 1 penalti jawaban salah atau serangan Sawah lawan!',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.5L4.5 5.6V11.6C4.5 16.4 7.7 20.6 12 22C16.3 20.6 19.5 16.4 19.5 11.6V5.6L12 2.5Z" fill="#5dade2" stroke="#102a43" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 5.2V19.2C14.9 18.1 17 15 17 11.6V7.2L12 5.2Z" fill="#85c1e9"/></svg>'
    },
    sabotage: {
      key: '3',
      label: 'Sabotase',
      color: '#e74c3c',
      desc: 'Memotong timer kuis pemain Rank 1 sebesar -30% pada gilirannya!',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M13.5 2L5 13.5H11.5L10.2 22L19 10.5H12.5L13.5 2Z" fill="#ff6b6b" stroke="#2d0a0a" stroke-width="1.8" stroke-linejoin="round"/></svg>'
    }
  };
  const POWERUP_KEYS = Object.keys(POWERUPS);

  const PLAYER_PALETTE = [
    { color: '#2ecc71', sawahFill: 'rgba(34, 197, 94, 0.44)',  sawahBorder: '#6ef29b', gacukRing: '#ffd84d' },
    { color: '#00e5ff', sawahFill: 'rgba(0, 131, 143, 0.50)',  sawahBorder: '#4dd0e1', gacukRing: '#00e5ff' },
    { color: '#ff69b4', sawahFill: 'rgba(173, 20, 87, 0.50)',  sawahBorder: '#f48fb1', gacukRing: '#ff69b4' },
    { color: '#ffd84d', sawahFill: 'rgba(180, 130, 12, 0.48)', sawahBorder: '#ffe082', gacukRing: '#ffd84d' },
    { color: '#b388ff', sawahFill: 'rgba(94, 53, 177, 0.50)',  sawahBorder: '#d1c4e9', gacukRing: '#b388ff' },
    { color: '#ff8a65', sawahFill: 'rgba(216, 67, 21, 0.48)',  sawahBorder: '#ffab91', gacukRing: '#ff8a65' },
    { color: '#4db6ac', sawahFill: 'rgba(0, 105, 92, 0.50)',   sawahBorder: '#80cbc4', gacukRing: '#4db6ac' },
    { color: '#f06292', sawahFill: 'rgba(136, 14, 79, 0.50)',  sawahBorder: '#f8bbd0', gacukRing: '#f06292' }
  ];

  const MULTI_SLOTS = [
    { dx:  0.0, dy:  0.0 },
    { dx: -2.4, dy: -2.6 },
    { dx:  2.4, dy:  2.2 },
    { dx: -2.4, dy:  2.2 },
    { dx:  2.4, dy: -2.6 },
    { dx:  0.0, dy: -3.2 },
    { dx:  0.0, dy:  2.8 },
    { dx: -3.0, dy:  0.0 }
  ];

  const LOBBY_DEFAULT_SPOTS = [
    { x: 26, y: 31 },
    { x: 34, y: 27 },
    { x: 52, y: 26 },
    { x: 68, y: 27 },
    { x: 26, y: 76 },
    { x: 48, y: 80 },
    { x: 66, y: 78 },
    { x: 84, y: 31 }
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
  const hudTopEl = document.getElementById('engklekHudTop');
  const leftPanelEl = document.getElementById('engklekLeftPanel');
  const powerUpBarEl = document.getElementById('engklekPowerUpBar');
  const hudStatsEl = document.getElementById('engklekHudStats');
  const hudMsgEl = document.getElementById('engklekHudMsg');
  const finishBtn = document.getElementById('engklekFinishBtn');
  const puDoubleBtn = document.getElementById('engklekPuDoubleBtn');
  const puShieldBtn = document.getElementById('engklekPuShieldBtn');
  const puSabotageBtn = document.getElementById('engklekPuSabotageBtn');
  const puDoubleCountEl = document.getElementById('engklekPuDoubleCount');
  const puShieldCountEl = document.getElementById('engklekPuShieldCount');
  const puSabotageCountEl = document.getElementById('engklekPuSabotageCount');
  const turnBannerEl = document.getElementById('engklekTurnBanner');
  const turnAvatarEl = document.getElementById('engklekTurnAvatar');
  const turnEyebrowEl = document.getElementById('engklekTurnEyebrow');
  const turnNameEl = document.getElementById('engklekTurnName');
  const turnBadgeEl = document.getElementById('engklekTurnBadge');

  // Lobby & Guide & Power-Up Pop-up DOM
  const lobbyTopBarEl = document.getElementById('engklekLobbyTopBar');
  const lobbyStatusTextEl = document.getElementById('engklekLobbyStatusText');
  const lobbyCharBtn = document.getElementById('engklekLobbyCharBtn');
  const guideBtn = document.getElementById('engklekGuideBtn');
  const guideModalEl = document.getElementById('engklekGuideModal');
  const guideCloseBtn = document.getElementById('engklekGuideCloseBtn');
  const guideOkBtn = document.getElementById('engklekGuideOkBtn');
  const puPopupEl = document.getElementById('engklekPowerUpPopup');
  const puPopupIconEl = document.getElementById('engklekPuPopupIcon');
  const puPopupBadgeEl = document.getElementById('engklekPuPopupBadge');
  const puPopupTitleEl = document.getElementById('engklekPuPopupTitle');
  const puPopupDescEl = document.getElementById('engklekPuPopupDesc');
  const puPopupActionsEl = document.getElementById('engklekPuPopupActions');
  const puPopupUseBtn = document.getElementById('engklekPuPopupUseBtn');
  const puPopupCloseBtn = document.getElementById('engklekPuPopupCloseBtn');

  let tileEls = [];
  let isActive = false;
  let isMultiplayer = false;
  let myPid = 'player';
  let phase = 'idle'; // idle | lobby | gacuk | throwing | countdown | racing | claim | over
  let loopRafId = null;
  let throwRafId = null;
  let lobbyPosSyncInterval = null;
  let lastLobbySyncX = -1;
  let lastLobbySyncY = -1;
  let puPopupTimer = null;
  let pendingPopupPuType = null;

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
  let sawahOwner = new Map(); // tileIdx -> playerId
  let eventFeed = []; // { text, color, expiresAt }

  let player = null;
  let racers = [];
  let remoteRacers = [];
  let lobbyPeerEls = new Map(); // pid -> { stageEl, nametagEl, bodyEl, spriteEl, avatar, name }

  let turnOrder = [];
  let turnIndex = 0;
  let currentTurnSeq = 0;
  let lastHandledTurnSeq = 0;
  let lastTurnBannerKey = '';
  let lastRemoteEventId = 0;
  let turnStartedAtWall = 0;
  let raceStartedStarted = false;
  let gacukPromoteSent = false;
  let afkRecoverySentSeq = -1;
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
    if (lobbyPosSyncInterval !== null) {
      clearInterval(lobbyPosSyncInterval);
      lobbyPosSyncInterval = null;
    }
    if (puPopupTimer !== null) {
      clearTimeout(puPopupTimer);
      puPopupTimer = null;
    }
  }

  function getSpriteSetFor(imgPath) {
    if (typeof charSpriteSets !== 'undefined' && charSpriteSets[imgPath]) {
      return charSpriteSets[imgPath];
    }
    if (typeof getActiveSpriteSet === 'function') return getActiveSpriteSet();
    return { neutral: imgPath, jumpSide: imgPath };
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
    if (isMultiplayer && window.activeRoomData && Number(window.activeRoomData.matchEndAt) > 0) {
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

  function setChromeMode(mode) {
    const isLobbyMode = mode === 'lobby';
    if (lobbyTopBarEl) lobbyTopBarEl.style.display = isLobbyMode ? 'flex' : 'none';
    if (hudTopEl) hudTopEl.style.display = isLobbyMode ? 'none' : 'flex';
    if (leftPanelEl) leftPanelEl.style.display = isLobbyMode ? 'none' : 'flex';
    if (powerUpBarEl) powerUpBarEl.style.display = isLobbyMode ? 'none' : 'flex';
    if (typeof backToLivingSaungBtn !== 'undefined' && backToLivingSaungBtn) {
      backToLivingSaungBtn.style.display = window.activePlayerRoomPin ? 'none' : 'inline-flex';
    }
    if (guideBtn) {
      guideBtn.style.display = 'inline-flex';
      guideBtn.classList.toggle('is-match-offset', !isLobbyMode && !window.activePlayerRoomPin);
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
        if (phase === 'gacuk' || phase === 'lobby') return;
        e.stopPropagation();
        onTileClick(idx);
      });

      tilesWrap.appendChild(btn);
      return { btn, badge };
    });
  }

  function createRemoteStageDom(playerNameStr, imgPath, palette, isLobbyRoam = false) {
    const spriteSet = getSpriteSetFor(imgPath);
    const stage = document.createElement('div');
    stage.className = 'living-player-stage topdown-player engklek-bot-racer' + (isLobbyRoam ? ' is-lobby-roam' : '');
    if (palette) stage.style.setProperty('--racer-color', palette.color);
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
        <img src="${spriteSet.neutral}" alt="${playerNameStr}" class="living-player-sprite">
        <div class="living-player-shadow"></div>
      </div>
    `;

    const nametag = stage.querySelector('.living-nametag');
    const bodyEl = stage.querySelector('.living-player-body');
    const spriteEl = stage.querySelector('.living-player-sprite');
    if (nametag) nametag.textContent = playerNameStr;
    if (bodyEl) bodyEl.style.transform = 'scaleX(-1)';

    return { stageEl: stage, nametagEl: nametag, bodyEl, spriteEl, spriteSet };
  }

  function createRemoteGacukDom(palette) {
    if (!botGacukLayerEl) return null;
    const stone = document.createElement('div');
    stone.className = 'engklek-gacuk-stone is-bot';
    stone.style.setProperty('--gacuk-ring', palette.gacukRing);
    stone.style.display = 'none';
    botGacukLayerEl.appendChild(stone);
    return stone;
  }

  // ---- FREE-ROAM WAITING ROOM (BERKUMPUL & JALAN BARENG DI ENGKLEK) ----
  function syncLobbyPeersFromRoom(room) {
    if (!isActive || phase !== 'lobby' || !room || !racersLayerEl) return;
    const playersMap = room.players || {};
    const list = Object.values(playersMap).filter(Boolean).sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));

    if (lobbyStatusTextEl) {
      lobbyStatusTextEl.textContent = `PIN ${window.activePlayerRoomPin || room.pin || '482915'} • ${list.length} Pemain di Arena • Menunggu Host...`;
    }

    const activePeerIds = new Set();
    list.forEach((p, idx) => {
      if (p.id === myPid) return;
      activePeerIds.add(p.id);
      const palette = PLAYER_PALETTE[idx % PLAYER_PALETTE.length];
      const fallback = LOBBY_DEFAULT_SPOTS[idx % LOBBY_DEFAULT_SPOTS.length];
      const lx = (typeof p.lobbyX === 'number') ? p.lobbyX : fallback.x;
      const ly = (typeof p.lobbyY === 'number') ? p.lobbyY : fallback.y;
      const faceRight = p.lobbyFacingRight !== false;
      const avatar = p.avatar || 'assets/characters/char_male.png';
      const spriteSet = getSpriteSetFor(avatar);

      let entry = lobbyPeerEls.get(p.id);
      if (!entry) {
        const dom = createRemoteStageDom(p.name || 'Pemain', avatar, palette, true);
        racersLayerEl.appendChild(dom.stageEl);
        entry = { ...dom, avatar, name: p.name || 'Pemain' };
        lobbyPeerEls.set(p.id, entry);
      } else {
        if (entry.avatar !== avatar) {
          entry.avatar = avatar;
          entry.spriteSet = spriteSet;
          applyRacerSpriteClasses(entry.stageEl, avatar);
          if (entry.spriteEl) entry.spriteEl.src = spriteSet.neutral;
        }
        if (entry.name !== (p.name || 'Pemain')) {
          entry.name = p.name || 'Pemain';
          if (entry.nametagEl) entry.nametagEl.textContent = entry.name;
        }
      }

      if (entry.stageEl) {
        entry.stageEl.style.left = lx.toFixed(2) + '%';
        entry.stageEl.style.top = ly.toFixed(2) + '%';
        entry.stageEl.style.zIndex = String(13 + Math.round(ly / 20));
      }
      if (entry.bodyEl) {
        entry.bodyEl.style.transform = 'scaleX(' + (faceRight ? -1 : 1) + ')';
      }
    });

    for (const [pid, entry] of lobbyPeerEls.entries()) {
      if (!activePeerIds.has(pid)) {
        if (entry.stageEl) entry.stageEl.remove();
        lobbyPeerEls.delete(pid);
      }
    }
  }

  function enterLobby() {
    clearAllTimers();
    hideCountdown();
    hidePowerUpPopup();
    if (feverGlowEl) feverGlowEl.classList.remove('active');
    if (feverBannerEl) feverBannerEl.style.display = 'none';
    if (gacukStoneEl) gacukStoneEl.classList.remove('active');
    if (racersLayerEl) racersLayerEl.innerHTML = '';
    if (botGacukLayerEl) botGacukLayerEl.innerHTML = '';
    lobbyPeerEls.clear();

    isActive = true;
    isMultiplayer = Boolean(window.firebaseClient && window.activePlayerRoomPin && window.activeRoomData);
    myPid = (window.firebaseClient && window.activePlayerRoomPin)
      ? window.firebaseClient.getPlayerSessionId()
      : 'player';
    phase = 'lobby';
    activeTurnRacer = null;
    waitingForHostPodium = false;

    setChromeMode('lobby');
    buildBoardDom();

    // Posisikan karakter lokal di area halaman terbuka sebelah kanan Saung
    if (typeof topDownPos !== 'undefined' && typeof topdownPlayerStage !== 'undefined' && topdownPlayerStage) {
      topDownPos.x = 28.5;
      topDownPos.y = 33.5;
      topDownTargetPos = null;
      topDownPathQueue = [];
      topDownSaungDoorGoal = false;
      topDownFacingRight = true;
      topdownPlayerStage.classList.remove('jumping', 'is-hurt', 'has-shield', 'is-on-fire', 'is-rank1', 'is-active-turn', 'walking');
      topdownPlayerStage.style.opacity = '1';
      topdownPlayerStage.style.left = topDownPos.x.toFixed(2) + '%';
      topdownPlayerStage.style.top = topDownPos.y.toFixed(2) + '%';
      if (typeof syncAllPlayerSprites === 'function') syncAllPlayerSprites();
    }

    if (typeof syncMobileGamepadVisibility === 'function') syncMobileGamepadVisibility();
    if (window.activeRoomData) syncLobbyPeersFromRoom(window.activeRoomData);

    // Sinkronkan posisi jalan-jalan pemain ke Firebase agar teman seroom bisa melihat pergerakan kita
    lastLobbySyncX = -1;
    lastLobbySyncY = -1;
    lobbyPosSyncInterval = setInterval(() => {
      if (!isActive || phase !== 'lobby' || !window.firebaseClient || !window.activePlayerRoomPin) return;
      if (typeof topDownPos === 'undefined') return;
      if (Math.hypot(topDownPos.x - lastLobbySyncX, topDownPos.y - lastLobbySyncY) > 0.65) {
        lastLobbySyncX = topDownPos.x;
        lastLobbySyncY = topDownPos.y;
        window.firebaseClient.updatePlayerProgress(window.activePlayerRoomPin, {
          lobbyX: Number(topDownPos.x.toFixed(2)),
          lobbyY: Number(topDownPos.y.toFixed(2)),
          lobbyFacingRight: typeof topDownFacingRight === 'boolean' ? topDownFacingRight : true
        }).catch(() => {});
      }
    }, 240);

    if (typeof hintText !== 'undefined' && hintText) {
      hintText.innerHTML = '<strong>Ruang Tunggu Engklek:</strong> Jalan-jalan (WASD/Panah/Klik Tanah), pamer skin, atau klik <strong>? Cara Main</strong> sambil menunggu Host!';
    }
  }

  function refreshLocalLobbyAppearance() {
    if (!isActive || phase !== 'lobby') return;
    if (window.activeRoomData) syncLobbyPeersFromRoom(window.activeRoomData);
  }

  function initRacersFromRoom() {
    if (racersLayerEl) racersLayerEl.innerHTML = '';
    if (botGacukLayerEl) botGacukLayerEl.innerHTML = '';
    lobbyPeerEls.clear();

    isMultiplayer = Boolean(window.firebaseClient && window.activePlayerRoomPin && window.activeRoomData);
    myPid = (window.firebaseClient && window.activePlayerRoomPin)
      ? window.firebaseClient.getPlayerSessionId()
      : 'player';

    const localName = (typeof playerName !== 'undefined' && playerName && playerName.trim()) ? playerName.trim() : 'KAMU';
    const localImg = (typeof currentSelectedImg !== 'undefined' && currentSelectedImg) || 'assets/characters/char_male.png';

    let orderedEntries = [];
    if (isMultiplayer) {
      const playersMap = (window.activeRoomData && window.activeRoomData.players) || {};
      const gsOrder = (window.activeRoomData.gameState && Array.isArray(window.activeRoomData.gameState.turnOrder))
        ? window.activeRoomData.gameState.turnOrder
        : Object.values(playersMap).filter(Boolean).sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0)).map((p) => p.id);

      orderedEntries = gsOrder.map((pid) => playersMap[pid]).filter(Boolean);
      if (!orderedEntries.some((p) => p.id === myPid)) {
        orderedEntries.unshift({ id: myPid, name: localName, avatar: localImg, score: 0, index: 0, gacukIndex: -1 });
      }
    } else {
      orderedEntries = [{ id: myPid, name: localName, avatar: localImg, score: 0, index: 0, gacukIndex: -1 }];
    }

    racers = [];
    remoteRacers = [];
    turnOrder = [];

    orderedEntries.forEach((p, seatIdx) => {
      const isMe = p.id === myPid;
      const palette = PLAYER_PALETTE[seatIdx % PLAYER_PALETTE.length];
      const slot = MULTI_SLOTS[seatIdx % MULTI_SLOTS.length];
      const imgPath = isMe ? localImg : (p.avatar || 'assets/characters/char_male.png');
      const spriteSet = getSpriteSetFor(imgPath);
      const rName = isMe ? localName : (p.name || `Pemain ${seatIdx + 1}`);

      if (isMe) {
        player = {
          id: myPid,
          isRemote: false,
          name: rName,
          color: palette.color,
          sawahFill: palette.sawahFill,
          sawahBorder: palette.sawahBorder,
          gacukRing: palette.gacukRing,
          slot,
          score: Number(p.score) || 0,
          streak: Number(p.streak) || 0,
          onFire: Boolean(p.onFire),
          shield: Boolean(p.shield),
          doubleNext: Boolean(p.doubleNext),
          inventory: { double: 0, shield: 0, sabotage: 0 },
          timeCuts: Array.isArray(p.timeCuts) ? p.timeCuts.slice() : [],
          index: Number(p.index) || 0,
          gacukIndex: (typeof p.gacukIndex === 'number') ? p.gacukIndex : -1,
          state: 'idle',
          opacity: 1,
          isAnimatingHop: false,
          imgPath,
          spriteSet,
          stageEl: typeof topdownPlayerStage !== 'undefined' ? topdownPlayerStage : document.getElementById('topdownPlayerStage'),
          nametagEl: typeof topdownPlayerNametag !== 'undefined' ? topdownPlayerNametag : document.getElementById('topdownPlayerNametag'),
          bodyEl: typeof topdownPlayerBody !== 'undefined' ? topdownPlayerBody : document.getElementById('topdownPlayerBody'),
          spriteEl: typeof topdownPlayerSprite !== 'undefined' ? topdownPlayerSprite : document.getElementById('topdownPlayerSprite'),
          gacukEl: gacukStoneEl
        };
        racers.push(player);
      } else {
        const dom = createRemoteStageDom(rName, imgPath, palette, false);
        if (racersLayerEl && dom.stageEl) racersLayerEl.appendChild(dom.stageEl);
        const gacukEl = createRemoteGacukDom(palette);
        const remote = {
          id: p.id,
          isRemote: true,
          name: rName,
          color: palette.color,
          sawahFill: palette.sawahFill,
          sawahBorder: palette.sawahBorder,
          gacukRing: palette.gacukRing,
          slot,
          score: Number(p.score) || 0,
          streak: Number(p.streak) || 0,
          onFire: Boolean(p.onFire),
          shield: Boolean(p.shield),
          doubleNext: Boolean(p.doubleNext),
          timeCuts: Array.isArray(p.timeCuts) ? p.timeCuts.slice() : [],
          index: Number(p.index) || 0,
          gacukIndex: (typeof p.gacukIndex === 'number') ? p.gacukIndex : -1,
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
        racers.push(remote);
        remoteRacers.push(remote);
      }
      turnOrder.push(p.id);
    });

    turnIndex = 0;
    activeTurnRacer = null;
    racers.forEach((r) => positionRacerOnTile(r, r.index || 0, true));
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
    if (!r.isRemote && typeof topDownPos !== 'undefined') {
      topDownPos.x = pos.x;
      topDownPos.y = pos.y;
      topDownTargetPos = null;
      topDownPathQueue = [];
      topDownSaungDoorGoal = false;
      topDownFacingRight = facingRight;
      topDownFacingDir = 'side';
    }
    if (r.stageEl) {
      r.stageEl.classList.remove('walking', 'jumping');
      r.stageEl.style.left = pos.x.toFixed(2) + '%';
      r.stageEl.style.top = pos.y.toFixed(2) + '%';
      r.stageEl.style.opacity = String(r.opacity ?? 1);
      r.stageEl.style.zIndex = r.isRemote ? '14' : '16';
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

    if (!r.isRemote) {
      if (typeof topDownFacingRight !== 'undefined') topDownFacingRight = facingRight;
      initAudio();
      playTone(overGacuk ? 560 : 440, 'triangle', 0.07, 0.09);
    }

    r.isAnimatingHop = true;
    r.stageEl.classList.add('jumping');
    if (r.bodyEl) r.bodyEl.style.transform = 'scaleX(' + (facingRight ? -1 : 1) + ')';
    if (r.spriteEl && r.spriteSet) r.spriteEl.src = r.spriteSet.jumpSide || r.spriteSet.neutral;

    const startTs = performance.now();
    const dur = overGacuk ? 680 : 490;
    const arcHeight = overGacuk ? 12.5 : 7.5;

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
        spawnTileRipple(to.x, to.y + 1, r.onFire ? '#ff9f43' : r.color);
        if (!r.isRemote) playTone(190, 'sine', 0.04, 0.06);
        syncBoardVisuals();
        if (onDone) onDone();
      }
    };
    requestAnimationFrame(stepHop);
  }

  function spawnTileRipple(xPct, yPct, color = '#ffd84d') {
    if (!burstLayerEl) return;
    const rip = document.createElement('span');
    rip.className = 'engklek-tile-ripple';
    rip.style.left = xPct + '%';
    rip.style.top = yPct + '%';
    rip.style.setProperty('--r-color', color);
    burstLayerEl.appendChild(rip);
    setTimeout(() => rip.remove(), 580);
  }

  function syncRacerVfx(r) {
    if (!r) return;
    if (r.stageEl) {
      r.stageEl.classList.toggle('has-shield', !!r.shield);
      r.stageEl.classList.toggle('is-on-fire', !!r.onFire);
      r.stageEl.classList.toggle('is-rank1', r.id === currentLeaderId);
      r.stageEl.classList.toggle('is-active-turn', Boolean(activeTurnRacer && activeTurnRacer.id === r.id && phase !== 'over' && phase !== 'lobby'));
      // Turunkan opasitas pemain lain yang berada di petak yang sama agar karaktermu tetap jelas!
      const sameTile = Boolean(phase !== 'lobby' && phase !== 'idle' && r.isRemote && player && r.index === player.index);
      r.stageEl.classList.toggle('is-same-tile-dim', sameTile);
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
    if (!text) return;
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

  function pickLocalMysteryTiles() {
    mysteryTiles.clear();
    const pool = [2, 3, 4, 5, 6, 7];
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

  function getMySawahCount() {
    if (!player) return 0;
    let cnt = 0;
    sawahOwner.forEach((oid) => { if (oid === player.id) cnt++; });
    return cnt;
  }

  function syncPlayerToFirebase(finished = false) {
    if (!isMultiplayer || !window.firebaseClient || !window.activePlayerRoomPin || !player) return;
    window.firebaseClient.updatePlayerProgress(window.activePlayerRoomPin, {
      index: player.index,
      gacukIndex: player.gacukIndex,
      score: player.score,
      sawah: getMySawahCount(),
      streak: player.streak,
      onFire: player.onFire,
      shield: player.shield,
      doubleNext: player.doubleNext,
      timeCuts: player.timeCuts,
      correctCount,
      answeredCount,
      finished
    }).catch(() => {});
  }

  function broadcastEventFeed(text, color = '#ffd84d') {
    pushFeed(text, color);
    if (isMultiplayer && window.firebaseClient && window.activePlayerRoomPin) {
      window.firebaseClient.patchGameState(window.activePlayerRoomPin, {
        lastEvent: { id: Date.now() + Math.random(), text, color }
      }).catch(() => {});
    }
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
      const isGacuk = phase !== 'lobby' && player && idx === player.gacukIndex;
      const isCurrent = isBoardLocked() && player && idx === player.index;
      const canThrowHere = phase === 'gacuk' && idx >= 1;
      const canClaimHere = playerClaiming && isTileClaimableBy(player, idx);

      btn.classList.toggle('is-mystery', phase !== 'lobby' && isMystery);
      btn.classList.toggle('is-sawah', phase !== 'lobby' && isSawah);
      btn.classList.toggle('is-gacuk', isGacuk);
      btn.classList.toggle('is-current', isCurrent);
      btn.classList.toggle('is-selectable', canThrowHere || canClaimHere);

      if (phase === 'lobby') {
        btn.style.removeProperty('--sawah-fill');
        btn.style.removeProperty('--sawah-border');
        badge.style.display = 'none';
      } else if (owner) {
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

    remoteRacers.forEach((r) => {
      if (!r.gacukEl) return;
      if (phase !== 'lobby' && r.gacukIndex >= 0 && TILES[r.gacukIndex]) {
        const t = TILES[r.gacukIndex];
        r.gacukEl.style.display = 'block';
        r.gacukEl.style.left = (t.cx + r.slot.dx * 0.9).toFixed(2) + '%';
        r.gacukEl.style.top = (t.cy + r.slot.dy * 0.9 + 2).toFixed(2) + '%';
      } else {
        r.gacukEl.style.display = 'none';
      }
    });

    racers.forEach(syncRacerVfx);
    updatePowerUpBar();
    updateStatusStrip();
    updateHudStats();
    updateTurnBanner();
  }

  function updateTurnBanner() {
    if (!turnBannerEl) return;
    if (!isActive || phase === 'idle' || phase === 'lobby' || phase === 'over') {
      turnBannerEl.style.display = 'none';
      lastTurnBannerKey = '';
      return;
    }

    if (phase === 'gacuk' || phase === 'throwing') {
      turnBannerEl.style.display = 'inline-flex';
      turnBannerEl.classList.remove('is-my-turn', 'is-other-turn');
      turnBannerEl.classList.add('is-my-turn');
      if (turnAvatarEl && player && player.spriteSet) {
        turnAvatarEl.src = player.spriteSet.down || player.spriteSet.neutral;
      }
      if (turnEyebrowEl) turnEyebrowEl.textContent = 'PERSIAPAN ARENA';
      if (turnNameEl) turnNameEl.textContent = 'LEMPAR GACUK!';
      if (turnBadgeEl) turnBadgeEl.textContent = '🎯 PETAK 2–10';
      const k = 'gacuk';
      if (lastTurnBannerKey !== k) {
        lastTurnBannerKey = k;
        turnBannerEl.classList.remove('is-pop');
        void turnBannerEl.offsetWidth;
        turnBannerEl.classList.add('is-pop');
      }
      return;
    }

    if (!activeTurnRacer) {
      turnBannerEl.style.display = 'none';
      return;
    }

    const isMine = !activeTurnRacer.isRemote;
    turnBannerEl.style.display = 'inline-flex';
    turnBannerEl.classList.toggle('is-my-turn', isMine);
    turnBannerEl.classList.toggle('is-other-turn', !isMine);

    if (turnAvatarEl) {
      const avSrc = (activeTurnRacer.spriteSet && (activeTurnRacer.spriteSet.down || activeTurnRacer.spriteSet.neutral))
        || activeTurnRacer.avatar
        || 'assets/characters/char_male.png';
      if (turnAvatarEl.getAttribute('src') !== avSrc) {
        turnAvatarEl.src = avSrc;
      }
    }
    if (turnEyebrowEl) {
      turnEyebrowEl.textContent = isMine ? 'WAKTUNYA BERAKSI!' : 'GILIRAN PEMAIN';
    }
    if (turnNameEl) {
      turnNameEl.textContent = isMine ? `GILIRAN KAMU! (${activeTurnRacer.name})` : `GILIRAN: ${activeTurnRacer.name}`;
    }
    if (turnBadgeEl) {
      turnBadgeEl.textContent = activeTurnRacer.state === 'claim'
        ? '🏡 PILIH SAWAH'
        : (isMine ? '⚡ JAWAB SOAL' : '⏳ MENUNGGU');
    }

    const key = `${activeTurnRacer.id}:${activeTurnRacer.state}:${currentTurnSeq}`;
    if (lastTurnBannerKey !== key) {
      lastTurnBannerKey = key;
      turnBannerEl.classList.remove('is-pop');
      void turnBannerEl.offsetWidth;
      turnBannerEl.classList.add('is-pop');
    }
  }

  function updateHudStats() {
    if (!player) return;
    const mySawah = getMySawahCount();
    const turnLabel = activeTurnRacer ? ` • Giliran: ${activeTurnRacer.name}` : '';
    if (hudStatsEl) {
      hudStatsEl.textContent = `Petak: ${player.index + 1}/${LAST_INDEX + 1} • Sawah: ${mySawah} • Skor: ${player.score}${turnLabel}`;
    }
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
        <div class="engklek-lb-row${!r.isRemote ? ' is-me' : ''}${isTurn ? ' is-turn' : ''}">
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
    return isActive && phase !== 'idle' && phase !== 'lobby' && phase !== 'gacuk';
  }

  // ---- POWER-UP POP-UP & ACTIVATION ----
  function hidePowerUpPopup() {
    pendingPopupPuType = null;
    if (puPopupTimer !== null) {
      clearTimeout(puPopupTimer);
      puPopupTimer = null;
    }
    if (puPopupEl) puPopupEl.classList.remove('active');
  }

  function showPowerUpPopup(type, badgeText, allowUseBtn = false, durationMs = 4500) {
    if (!puPopupEl || !POWERUPS[type]) return;
    const pu = POWERUPS[type];
    if (puPopupTimer !== null) {
      clearTimeout(puPopupTimer);
      puPopupTimer = null;
    }
    pendingPopupPuType = allowUseBtn ? type : null;
    if (puPopupIconEl) puPopupIconEl.innerHTML = pu.svg;
    if (puPopupBadgeEl) puPopupBadgeEl.textContent = badgeText || 'POWER-UP!';
    if (puPopupTitleEl) puPopupTitleEl.textContent = `[${pu.key}] ${pu.label}`;
    if (puPopupDescEl) puPopupDescEl.textContent = pu.desc;
    if (puPopupActionsEl) puPopupActionsEl.style.display = allowUseBtn ? 'flex' : 'none';

    puPopupEl.classList.remove('active');
    void puPopupEl.offsetWidth;
    puPopupEl.classList.add('active');

    puPopupTimer = setTimeout(() => {
      hidePowerUpPopup();
    }, durationMs);
  }

  function grantPowerUp(r, forcedType = null, source = '') {
    if (!r || r.isRemote) return;
    const type = forcedType || POWERUP_KEYS[Math.floor(Math.random() * POWERUP_KEYS.length)];
    const pu = POWERUPS[type];
    if (!pu) return;

    r.inventory[type] = (r.inventory[type] || 0) + 1;
    initAudio();
    if (typeof playPowerUpSfx === 'function') playPowerUpSfx();
    else playTone(720, 'triangle', 0.07, 0.1);
    if (typeof triggerScreenFlash === 'function') triggerScreenFlash('gold');
    spawnFloat(r, `+${pu.label}`, pu.color);
    broadcastEventFeed(`${r.name} dapat ${pu.label} (${source})`, pu.color);
    showPowerUpPopup(type, `DAPAT DARI ${String(source || 'ARENA').toUpperCase()}!`, true, 4800);
    syncBoardVisuals();
  }

  function usePowerUp(r, type) {
    if (!r || !isActive || phase === 'over') return false;
    if (phase !== 'racing' && phase !== 'claim') return false;
    if (!r.inventory || (r.inventory[type] || 0) <= 0) return false;

    if (type === 'double' && r.doubleNext) {
      showToast('Poin x2 sudah aktif untuk pertanyaan berikutnya.');
      return false;
    }
    if (type === 'shield' && r.shield) {
      showToast('Perisai sudah aktif melindungi karaktermu.');
      return false;
    }

    if (type === 'sabotage') {
      const others = racers.filter((x) => x.id !== r.id);
      if (others.length === 0) {
        showToast('Belum ada lawan lain untuk disabotase.', 'warning');
        return false;
      }
      const sortedOthers = [...others].sort((a, b) => b.score - a.score);
      const topOther = sortedOthers[0];
      r.inventory[type]--;
      topOther.timeCuts = Array.isArray(topOther.timeCuts) ? topOther.timeCuts : [];
      topOther.timeCuts.push(RULES.sabotageCut);

      spawnFloat(topOther, 'SABOTASE! -30%', POWERUPS.sabotage.color);
      broadcastEventFeed(`${r.name} mengirim Sabotase ke ${topOther.name} (-30% timer)!`, POWERUPS.sabotage.color);
      if (typeof playTagHitSfx === 'function') playTagHitSfx();
      if (typeof triggerScreenFlash === 'function') triggerScreenFlash('red');
      if (isMultiplayer && window.firebaseClient && window.activePlayerRoomPin) {
        window.firebaseClient.patchAnyPlayer(window.activePlayerRoomPin, topOther.id, {
          timeCuts: topOther.timeCuts
        }).catch(() => {});
      }
    } else if (type === 'double') {
      r.inventory[type]--;
      r.doubleNext = true;
      spawnFloat(r, 'POIN x2!', POWERUPS.double.color);
      broadcastEventFeed(`${r.name} mengaktifkan Poin x2!`, POWERUPS.double.color);
      syncPlayerToFirebase(false);
    } else if (type === 'shield') {
      r.inventory[type]--;
      r.shield = true;
      spawnFloat(r, 'PERISAI AKTIF!', POWERUPS.shield.color);
      broadcastEventFeed(`${r.name} mengaktifkan Perisai!`, POWERUPS.shield.color);
      syncPlayerToFirebase(false);
    }

    initAudio();
    if (type !== 'sabotage') {
      if (typeof playPowerUpSfx === 'function') playPowerUpSfx();
      else playSuccessChime();
      if (typeof triggerScreenFlash === 'function') triggerScreenFlash('gold');
    }
    showPowerUpPopup(type, 'POWER-UP DIAKTIFKAN!', false, 2000);
    syncBoardVisuals();
    return true;
  }

  // ---- MOVEMENT & TURN COMPLETION ----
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

  function completeLocalTurn(eventText = '', eventColor = '#ffd84d') {
    if (!isActive || !player || phase === 'over') return;
    player.state = 'idle';
    syncPlayerToFirebase(false);
    syncBoardVisuals();
    renderMiniLeaderboard();

    if (isMultiplayer && window.firebaseClient && window.activePlayerRoomPin) {
      const nextIdx = turnOrder.length > 0 ? (turnIndex + 1) % turnOrder.length : 0;
      const nextSeq = Math.max(currentTurnSeq, lastHandledTurnSeq) + 1;
      const payload = {
        phase: 'racing',
        turnIndex: nextIdx,
        turnSeq: nextSeq,
        turnStartedAt: Date.now()
      };
      if (eventText) {
        payload.lastEvent = { id: Date.now() + Math.random(), text: eventText, color: eventColor };
      }
      window.firebaseClient.patchGameState(window.activePlayerRoomPin, payload).catch(() => {});
    } else {
      addTimer(() => {
        if (isActive && phase !== 'over') {
          startLocalSoloTurn();
        }
      }, feverActive ? 260 : 420);
    }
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
      broadcastEventFeed(`${r.name}: Perisai blokir Sawah ${owner.name}!`, '#5dade2');
      showHudMsg(`Perisai menyelamatkanmu dari Sawah ${owner.name}!`, 'ok');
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
    broadcastEventFeed(`${r.name} injak Sawah ${owner.name} (-${amt} poin, -${cutPct}% timer)`, owner.color);

    if (isMultiplayer && window.firebaseClient && window.activePlayerRoomPin && owner.isRemote) {
      window.firebaseClient.patchAnyPlayer(window.activePlayerRoomPin, owner.id, {
        score: owner.score
      }).catch(() => {});
    }

    initAudio();
    playErrorBuzz();
    triggerCameraShake();
    showHudMsg(`Injak Sawah ${owner.name}! -${amt} poin & timer kuis -${cutPct}%`, 'warn');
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
      broadcastEventFeed(`${r.name} sampai Puncak (+${pBonus})!`, r.color);
      grantPowerUp(r, null, 'Puncak');
      updateRank1Crown();

      const claimable = getClaimableTiles(r);
      if (claimable.length === 0) {
        finishLap(r, () => completeLocalTurn());
        return;
      }

      r.state = 'claim';
      phase = 'claim';
      initAudio();
      if (typeof playVictoryFanfare === 'function') playVictoryFanfare();
      else playFanfare();
      if (typeof triggerScreenFlash === 'function') triggerScreenFlash('gold');
      showHudMsg(`PUNCAK +${pBonus}! Klik 1 petak (2–9) untuk dijadikan Sawahmu!`, 'gold');
      syncBoardVisuals();
      return;
    }

    completeLocalTurn();
  }

  function claimTileFor(r, idx) {
    if (!r || !isTileClaimableBy(r, idx)) return false;
    sawahOwner.set(idx, r.id);
    if (isMultiplayer && window.firebaseClient && window.activePlayerRoomPin) {
      window.firebaseClient.setSawahOwner(window.activePlayerRoomPin, idx, r.id).catch(() => {});
    }

    const tileObj = tileEls[idx];
    if (tileObj && tileObj.btn) {
      tileObj.btn.classList.remove('is-pop');
      void tileObj.btn.offsetWidth;
      tileObj.btn.classList.add('is-pop');
    }
    const t = TILES[idx];
    if (t) {
      spawnTileRipple(t.cx, t.cy + 1, r.color);
      burstParticles(t.cx, t.cy - 4, [r.color, '#ffd84d', '#ffffff']);
      spawnFloat({ x: t.cx, y: t.cy - 6 }, '+SAWAH!', r.color);
    }
    broadcastEventFeed(`${r.name} mengklaim Sawah Petak ${idx + 1}!`, r.color);
    initAudio();
    playSuccessChime();
    syncBoardVisuals();
    finishLap(r, () => completeLocalTurn());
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
    if (!isActive || !player || phase === 'over' || player.state === 'quiz') return;
    player.state = 'quiz';
    const { totalMs, debuffPct } = computeEffectiveQuizTime(player);
    if (isMultiplayer && debuffPct > 0) {
      syncPlayerToFirebase(false);
    }

    const q = pickRandomEngklekQuestion(usedQuestionIds);
    usedQuestionIds.push(q.id);
    if (usedQuestionIds.length > 200) usedQuestionIds.shift();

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

          if (newlyOnFire) broadcastEventFeed(`${player.name} ON FIRE! (+25% poin)`, '#ff6d00');
          resolvedResult = { isCorrect: true, pts, newlyOnFire, timedOut: false, shielded: false };
        } else {
          player.streak = 0;
          player.onFire = false;
          if (player.shield) {
            player.shield = false;
            broadcastEventFeed(`${player.name}: Perisai menahan penalti kuis!`, '#5dade2');
            resolvedResult = { isCorrect: false, pts: 0, timedOut, shielded: true };
          } else {
            player.score = Math.max(0, player.score - RULES.wrongPenalty);
            resolvedResult = { isCorrect: false, pts: -RULES.wrongPenalty, timedOut, shielded: false };
          }
        }
        updateRank1Crown();
        syncPlayerToFirebase(false);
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
          completeLocalTurn();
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

  function startLocalSoloTurn() {
    if (!isActive || !player || phase === 'over') return;
    activeTurnRacer = player;
    phase = 'racing';
    syncBoardVisuals();
    renderMiniLeaderboard();
    showHudMsg('Giliran KAMU! Bersiap menjawab kuis...', 'gold');
    addTimer(() => {
      if (isActive && phase === 'racing') openPlayerQuiz();
    }, 520);
  }

  function applyTurnFromGameState(gs) {
    if (!isActive || !gs || phase === 'over') return;
    const seq = Number(gs.turnSeq) || 0;
    if (seq <= lastHandledTurnSeq) return;
    lastHandledTurnSeq = seq;
    currentTurnSeq = seq;

    if (Array.isArray(gs.turnOrder) && gs.turnOrder.length > 0) {
      turnOrder = gs.turnOrder.slice();
    }
    turnIndex = Number(gs.turnIndex) || 0;
    turnStartedAtWall = Number(gs.turnStartedAt) || Date.now();
    const targetPid = turnOrder[turnIndex % Math.max(1, turnOrder.length)] || myPid;
    activeTurnRacer = getRacerById(targetPid) || player;
    phase = 'racing';

    syncBoardVisuals();
    renderMiniLeaderboard();

    if (activeTurnRacer && activeTurnRacer.id === myPid) {
      showHudMsg('Giliran KAMU! Bersiap menjawab kuis...', 'gold');
      addTimer(() => {
        if (isActive && phase === 'racing' && activeTurnRacer && activeTurnRacer.id === myPid) {
          openPlayerQuiz();
        }
      }, feverActive ? 350 : 580);
    } else if (activeTurnRacer) {
      showHudMsg(`Giliran ${activeTurnRacer.name} sedang menjawab kuis...`);
    }
  }

  // ---- REAL-TIME ROOM SYNC FROM FIREBASE ----
  function onRoomUpdate(room) {
    if (!isActive || !room) return;
    if (phase === 'lobby') {
      syncLobbyPeersFromRoom(room);
      return;
    }
    if (!isMultiplayer) return;

    const gs = room.gameState || {};
    if (Array.isArray(gs.mysteryTiles)) {
      mysteryTiles = new Set(gs.mysteryTiles.map(Number));
    }
    if (gs.sawahOwner && typeof gs.sawahOwner === 'object') {
      sawahOwner.clear();
      Object.entries(gs.sawahOwner).forEach(([k, ownerId]) => {
        if (ownerId) sawahOwner.set(Number(k), ownerId);
      });
    }
    if (gs.lastEvent && gs.lastEvent.id && gs.lastEvent.id !== lastRemoteEventId) {
      lastRemoteEventId = gs.lastEvent.id;
      pushFeed(gs.lastEvent.text, gs.lastEvent.color || '#ffd84d');
    }

    const playersMap = room.players || {};
    remoteRacers.forEach((r) => {
      const rp = playersMap[r.id];
      if (!rp) return;
      const oldScore = r.score;
      const oldIndex = r.index;
      const newScore = Number(rp.score) || 0;
      const newIndex = Number(rp.index) || 0;

      r.gacukIndex = (typeof rp.gacukIndex === 'number') ? rp.gacukIndex : -1;
      r.streak = Number(rp.streak) || 0;
      r.onFire = Boolean(rp.onFire);
      r.shield = Boolean(rp.shield);
      r.doubleNext = Boolean(rp.doubleNext);
      r.timeCuts = Array.isArray(rp.timeCuts) ? rp.timeCuts.slice() : [];

      if (newScore !== oldScore) {
        const diff = newScore - oldScore;
        r.score = newScore;
        spawnFloat(r, (diff > 0 ? `+${diff}` : String(diff)), diff > 0 ? r.color : '#ff6b6b');
      }
      if (newIndex !== oldIndex && !r.isAnimatingHop) {
        if (newIndex === 0 && oldIndex >= LAST_INDEX - 1) {
          positionRacerOnTile(r, 0, true);
        } else {
          animateRacerHop(r, newIndex);
        }
      }
    });

    if (player && playersMap[myPid] && Array.isArray(playersMap[myPid].timeCuts)) {
      if (playersMap[myPid].timeCuts.length > player.timeCuts.length) {
        const added = playersMap[myPid].timeCuts.slice(player.timeCuts.length);
        player.timeCuts.push(...added);
        triggerCameraShake();
        if (typeof playTagHitSfx === 'function') playTagHitSfx();
        if (typeof triggerScreenFlash === 'function') triggerScreenFlash('red');
        showToast('Kamu terkena SABOTASE lawan (-30% timer)!', 'warning');
      }
    }

    if ((phase === 'gacuk' || phase === 'throwing') && gs.phase === 'gacuk' && !gacukPromoteSent) {
      const allReady = racers.length > 0 && racers.every((r) => r.gacukIndex >= 1);
      if (allReady && turnOrder[0] === myPid) {
        gacukPromoteSent = true;
        window.firebaseClient.patchGameState(window.activePlayerRoomPin, {
          phase: 'racing',
          turnIndex: 0,
          turnSeq: Math.max(2, (Number(gs.turnSeq) || 1) + 1),
          turnStartedAt: Date.now()
        }).catch(() => {});
      }
    }

    if (gs.phase === 'racing' && !raceStartedStarted && phase !== 'over') {
      raceStartedStarted = true;
      runCountdown(() => {
        startRaceClock();
        applyTurnFromGameState(gs);
      });
    } else if (gs.phase === 'racing' && raceStartedStarted && phase !== 'countdown' && phase !== 'over') {
      applyTurnFromGameState(gs);
    }

    updateRank1Crown();
    syncBoardVisuals();
    renderMiniLeaderboard();
  }

  // ---- GACUK THROW + COUNTDOWN ----
  function throwGacukAt(targetX, targetY) {
    if (!isActive || phase !== 'gacuk' || !player) return;
    phase = 'throwing';
    const clampedX = Math.max(8, Math.min(95, targetX));
    const clampedY = Math.max(22, Math.min(92, targetY));

    positionRacerOnTile(player, 0, true);
    syncBoardVisuals();
    initAudio();
    if (typeof playWhooshSfx === 'function') playWhooshSfx();
    else playTone(420, 'triangle', 0.08, 0.1);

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
      spawnTileRipple(clampedX, clampedY + 1, '#ffd84d');
      burstParticles(clampedX, clampedY, ['#ffd84d', '#ffffff', '#ff9f43']);
      if (gacukStoneEl) {
        gacukStoneEl.style.left = clampedX.toFixed(2) + '%';
        gacukStoneEl.style.top = clampedY.toFixed(2) + '%';
      }
      syncBoardVisuals();

      if (isMultiplayer) {
        syncPlayerToFirebase(false);
        const waitCount = racers.filter((r) => r.gacukIndex < 1).length;
        showHudMsg(
          waitCount > 0
            ? `Gacukmu di Petak ${hitIdx + 1}! Menunggu ${waitCount} pemain lain melempar Gacuk...`
            : `Semua Gacuk siap! Memulai permainan bersama...`,
          'gold'
        );
        if (window.activeRoomData) onRoomUpdate(window.activeRoomData);
      } else {
        showHudMsg(`Gacuk di Petak ${hitIdx + 1}! Bersiap mulai...`, 'gold');
        addTimer(() => {
          if (isActive && phase !== 'over') {
            raceStartedStarted = true;
            runCountdown(() => {
              startRaceClock();
              startLocalSoloTurn();
            });
          }
        }, 700);
      }
    };

    if (!gacukStoneEl) {
      onLanded();
      return;
    }

    gacukStoneEl.classList.add('active');
    const startTs = performance.now();
    const dur = 560;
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

  function runCountdown(onDone) {
    if (!isActive || phase === 'over') return;
    phase = 'countdown';
    syncBoardVisuals();
    const steps = ['3', '2', '1', 'GO!'];
    let i = 0;

    const next = () => {
      if (!isActive || phase === 'over') return;
      if (i >= steps.length) {
        hideCountdown();
        if (typeof onDone === 'function') onDone();
        return;
      }
      const txt = steps[i++];
      showCountdownStep(txt, false);
      initAudio();
      if (typeof playCountdownBeep === 'function') playCountdownBeep(txt === 'GO!');
      else playTone(txt === 'GO!' ? 784 : 523, 'triangle', 0.08, 0.12);
      addTimer(next, txt === 'GO!' ? 520 : 780);
    };
    next();
  }

  function startRaceClock() {
    if (!isActive || !player || phase === 'over') return;
    phase = 'racing';
    const now = performance.now();
    gameMs = getGameDurationMs();
    const remainingStartMs = getSharedMatchRemainingMs();
    matchStartAt = Date.now();
    matchEndAt = now + remainingStartMs;
    feverActive = false;
    currentLeaderId = null;

    if (racers.length > 1) {
      pushFeed(`Mulai bareng (${racers.length} pemain)! Giliran berurutan aktif!`, '#ffd84d');
    } else {
      pushFeed('Mulai berlatih Engklek! Kejar Sawah & Mystery Tile!', '#ffd84d');
    }

    syncBoardVisuals();
    renderMiniLeaderboard();

    if (loopRafId === null) {
      loopRafId = requestAnimationFrame(tick);
    }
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
        pushFeed('FEVER TIME! Semua poin menjadi 2x lipat!', '#ff9800');
        initAudio();
        if (typeof playVictoryFanfare === 'function') playVictoryFanfare();
        else playFanfare();
        if (typeof triggerScreenFlash === 'function') triggerScreenFlash('gold');
      }

      if (isMultiplayer && activeTurnRacer && activeTurnRacer.id !== myPid && turnStartedAtWall > 0) {
        const stallLimitMs = getBaseQuizTimeMs() + 18000;
        if (Date.now() - turnStartedAtWall > stallLimitMs && afkRecoverySentSeq !== currentTurnSeq) {
          const nextIdx = (turnIndex + 1) % Math.max(1, turnOrder.length);
          if (turnOrder[nextIdx] === myPid) {
            afkRecoverySentSeq = currentTurnSeq;
            window.firebaseClient.patchGameState(window.activePlayerRoomPin, {
              turnIndex: nextIdx,
              turnSeq: currentTurnSeq + 1,
              turnStartedAt: Date.now(),
              lastEvent: { id: Date.now(), text: `Giliran ${activeTurnRacer.name} dilewati (waktu tunggu habis).`, color: '#ff9f43' }
            }).catch(() => {});
          }
        }
      }

      if (now - lastHudSyncAt > 200) {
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
    hidePowerUpPopup();
    if (typeof closeQuestionScreen === 'function') closeQuestionScreen();

    if (timerValEl) timerValEl.textContent = '0:00';
    showCountdownStep('WAKTU HABIS!', true);
    initAudio();
    playFanfare();
    syncBoardVisuals();
    renderMiniLeaderboard();
    syncPlayerToFirebase(true);

    if (isMultiplayer) {
      waitingForHostPodium = true;
      showHudMsg('WAKTU HABIS! Menunggu semua pemain ke Podium bersama...', 'gold');
      addTimer(() => {
        if (waitingForHostPodium) finishToPodium();
      }, 5500);
    } else {
      showHudMsg('WAKTU HABIS! Menuju Podium Juara...', 'gold');
      addTimer(() => finishToPodium(), 1800);
    }
  }

  async function finishToPodium(overrideRoom = null) {
    waitingForHostPodium = false;
    clearAllTimers();
    hideCountdown();
    hidePowerUpPopup();
    if (typeof closeQuestionScreen === 'function') closeQuestionScreen();
    isActive = false;
    phase = 'idle';
    activeTurnRacer = null;

    const elapsedMin = Math.max(1, Math.round(gameMs / 60000));
    const localStandings = racers.map((r) => ({
      name: r.name,
      score: r.score,
      avatar: r.imgPath,
      isMe: !r.isRemote
    }));

    let finalStandings = localStandings;
    if (isMultiplayer && window.firebaseClient && window.activePlayerRoomPin && player) {
      try {
        await window.firebaseClient.updatePlayerProgress(window.activePlayerRoomPin, {
          score: player.score,
          sawah: getMySawahCount(),
          correctCount,
          answeredCount,
          finished: true
        });
        const freshRoom = overrideRoom || await window.firebaseClient.fetchRoom(window.activePlayerRoomPin);
        if (freshRoom && freshRoom.players && typeof freshRoom.players === 'object') {
          const remoteList = Object.values(freshRoom.players)
            .filter(Boolean)
            .map((p) => ({
              name: p.name || 'Player',
              score: p.id === myPid ? player.score : (Number(p.score) || 0),
              avatar: p.avatar || player.imgPath,
              isMe: p.id === myPid
            }));
          if (remoteList.length > 0) {
            finalStandings = remoteList;
          }
        }
      } catch (_) {}
    }

    finalStandings.sort((a, b) => b.score - a.score);

    if (typeof openPodiumScreen === 'function') {
      openPodiumScreen({
        pin: window.activePlayerRoomPin || (typeof hostSetupState !== 'undefined' && hostSetupState.pin) || '482915',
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
    hidePowerUpPopup();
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
    lastHandledTurnSeq = 0;
    currentTurnSeq = 0;
    lastRemoteEventId = 0;
    raceStartedStarted = false;
    gacukPromoteSent = false;
    afkRecoverySentSeq = -1;
    gameMs = getGameDurationMs();

    setChromeMode('match');
    buildBoardDom();
    initRacersFromRoom();

    if (typeof syncMobileGamepadVisibility === 'function') syncMobileGamepadVisibility();

    const gs = (isMultiplayer && window.activeRoomData && window.activeRoomData.gameState) || null;
    if (gs && Array.isArray(gs.mysteryTiles)) {
      mysteryTiles = new Set(gs.mysteryTiles.map(Number));
    } else {
      pickLocalMysteryTiles();
    }
    if (gs && gs.sawahOwner && typeof gs.sawahOwner === 'object') {
      Object.entries(gs.sawahOwner).forEach(([k, oid]) => {
        if (oid) sawahOwner.set(Number(k), oid);
      });
    }

    const initRem = getSharedMatchRemainingMs();
    if (timerValEl) {
      timerValEl.textContent = fmtTime(initRem);
      timerValEl.classList.remove('is-fever');
    }

    // Pemulihan refresh di tengah pertandingan (jika gameState.phase sudah 'racing')
    if (isMultiplayer && gs && gs.phase === 'racing') {
      raceStartedStarted = true;
      if (player && player.gacukIndex >= 1 && gacukStoneEl && TILES[player.gacukIndex]) {
        gacukStoneEl.classList.add('active');
        gacukStoneEl.style.left = TILES[player.gacukIndex].cx.toFixed(2) + '%';
        gacukStoneEl.style.top = (TILES[player.gacukIndex].cy + 2).toFixed(2) + '%';
      }
      startRaceClock();
      applyTurnFromGameState(gs);
      syncBoardVisuals();
      return;
    }

    renderMiniLeaderboard();
    renderEventFeed(performance.now());
    syncBoardVisuals();

    showHudMsg('Lempar Gacuk! Klik di mana saja pada papan Engklek (Petak 2–10).', 'gold');
    if (typeof hintText !== 'undefined' && hintText) {
      hintText.innerHTML = isMultiplayer
        ? `<strong>Engklek Multiplayer (${racers.length} Pemain):</strong> Lempar Gacuk bersama lalu mainkan giliran berurutan!`
        : '<strong>Engklek Latihan:</strong> Lempar Gacuk lalu kumpulkan poin &amp; Sawah!';
    }

    if (isMultiplayer) {
      addTimer(() => {
        if (isActive && phase === 'gacuk') {
          const targetTile = TILES[2] || TILES[1];
          throwGacukAt(targetTile.cx, targetTile.cy);
        }
      }, 10000);
      if (window.activeRoomData) {
        onRoomUpdate(window.activeRoomData);
      }
    }
  }

  function exit() {
    waitingForHostPodium = false;
    clearAllTimers();
    hideCountdown();
    hidePowerUpPopup();
    if (guideModalEl) guideModalEl.classList.remove('open');
    if (typeof stopQuestionTimers === 'function') stopQuestionTimers();
    isActive = false;
    phase = 'idle';
    feverActive = false;
    activeTurnRacer = null;
    lastTurnBannerKey = '';
    if (turnBannerEl) turnBannerEl.style.display = 'none';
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
    lobbyPeerEls.clear();
    if (gacukStoneEl) gacukStoneEl.classList.remove('active');
    if (statusStripEl) statusStripEl.innerHTML = '';
    if (miniLbEl) miniLbEl.innerHTML = '';
    if (eventFeedEl) eventFeedEl.innerHTML = '';
  }

  // ---- POWER-UP, GUIDE MODAL, & LOBBY EVENT HANDLERS ----
  [
    [puDoubleBtn, 'double'],
    [puShieldBtn, 'shield'],
    [puSabotageBtn, 'sabotage']
  ].forEach(([btn, type]) => {
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isActive || !player) return;
      usePowerUp(player, type);
    });
  });

  if (puPopupUseBtn) {
    puPopupUseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isActive || !player || !pendingPopupPuType) return;
      const type = pendingPopupPuType;
      hidePowerUpPopup();
      usePowerUp(player, type);
    });
  }

  if (puPopupCloseBtn) {
    puPopupCloseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      hidePowerUpPopup();
    });
  }

  if (lobbyCharBtn) {
    lobbyCharBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      initAudio();
      playTone(540, 'triangle', 0.05, 0.08);
      if (typeof openCharModalAnimated === 'function') openCharModalAnimated();
    });
  }

  const closeGuideModal = () => {
    if (guideModalEl) guideModalEl.classList.remove('open');
  };

  if (guideBtn && guideModalEl) {
    guideBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      initAudio();
      playTone(580, 'triangle', 0.05, 0.08);
      guideModalEl.classList.add('open');
    });
  }
  if (guideCloseBtn) guideCloseBtn.addEventListener('click', (e) => { e.stopPropagation(); closeGuideModal(); });
  if (guideOkBtn) guideOkBtn.addEventListener('click', (e) => { e.stopPropagation(); closeGuideModal(); });
  if (guideModalEl) {
    guideModalEl.addEventListener('click', (e) => {
      if (e.target === guideModalEl) closeGuideModal();
    });
  }

  if (finishBtn) {
    finishBtn.style.display = 'none';
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && guideModalEl && guideModalEl.classList.contains('open')) {
      closeGuideModal();
      return;
    }
    if (!isActive || !player || phase === 'lobby') return;
    if (!sceneTopDownEngklek || !sceneTopDownEngklek.classList.contains('active')) return;
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || (document.activeElement && document.activeElement.isContentEditable)) return;

    if (e.key === '1') {
      e.preventDefault();
      usePowerUp(player, 'double');
    } else if (e.key === '2') {
      e.preventDefault();
      usePowerUp(player, 'shield');
    } else if (e.key === '3') {
      e.preventDefault();
      usePowerUp(player, 'sabotage');
    }
  });

  window.engklekGame = {
    enterLobby,
    refreshLocalLobbyAppearance,
    enter,
    exit,
    onRoomUpdate,
    finishToPodium,
    forceFinishToPodiumFromHost,
    handleArenaThrowClick,
    usePowerUp: (type) => player && usePowerUp(player, type),
    isBoardLocked,
    getPhase: () => phase
  };
})();
