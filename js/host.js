// =========================================================================
// ALUR HOST: KUIS SAYA -> STUDIO KUIS -> HOST GAME SETUP -> LOBI #sceneHost
// =========================================================================
const HOST_QUIZ_STORAGE_KEY = 'sunda_empire_quizzes_v1';
const HOST_PRESET_COVERS = [
  { id: 'kuliner', src: 'assets/covers/cover_kuliner.png', label: 'Kuliner Priangan' },
  { id: 'dongeng', src: 'assets/covers/cover_dongeng.png', label: 'Dongeng & Sasakala' },
  { id: 'arsitektur', src: 'assets/covers/cover_arsitektur.png', label: 'Kampung Adat' },
  { id: 'musik', src: 'assets/covers/cover_musik.png', label: 'Angklung & Karawitan' },
  { id: 'sejarah', src: 'assets/covers/cover_sejarah.png', label: 'Sejarah & Prasasti' },
  { id: 'umum', src: 'assets/covers/cover_umum.png', label: 'Naskah & Umum' }
];

function makeDefaultQuizzes() {
  return [
    {
      id: 'quiz-kuliner-1',
      title: 'Kuliner Legendaris Priangan Timur',
      desc: 'Dari racikan rempah dapur lembur hingga jajanan pasar pusaka Parahyangan.',
      cover: 'assets/covers/cover_kuliner.png',
      isDraft: false,
      updatedAt: Date.now() - 3600000,
      questions: [
        { id: 'q1', type: 'mc', prompt: 'Sayuran segar khas Sunda yang disiram bumbu kacang kencur mentah disebut apa?', options: ['Lotek', 'Karedok', 'Gado-gado', 'Pecel'], correctIndex: 1, time: 20, note: 'Karedok memakai sayuran mentah seperti terong bulat, kacang panjang, dan kol dengan aroma cikur (kencur).' },
        { id: 'q2', type: 'mc', prompt: 'Jajanan manis khas Garut yang kenyal terbuat dari beras ketan dan gula merah adalah...', options: ['Dodol Garut', 'Wajit Cililin', 'Peuyeum Bandung', 'Combro'], correctIndex: 0, note: 'Dodol Garut sudah menjadi ikon oleh-oleh Priangan sejak abad ke-20.', time: 20 },
        { id: 'q3', type: 'tf', prompt: 'Nasi Liwet Sunda umumnya dimasak bersama santan, daun salam, sereh, dan ikan teri.', options: ['Benar', 'Salah'], correctIndex: 0, time: 15, note: 'Berbeda dengan liwet Solo, liwet Sunda khas dengan teri, bawang merah utuh, dan cabai rawit.' },
        { id: 'q4', type: 'mc', prompt: 'Makanan olahan singkong yang digoreng dan berisi oncom pedas di dalamnya bernama...', options: ['Misro', 'Combro', 'Cireng', 'Colenak'], correctIndex: 1, note: 'Combro berasal dari singkatan "oncom di jero" (oncom di dalam).', time: 20 },
        { id: 'q5', type: 'mc', prompt: 'Pelengkap wajib hidangan Sunda berupa sayur lalap mentah dan sambal pedas biasanya memakai terasi...', options: ['Sambal Matah', 'Sambal Dadak', 'Sambal Roa', 'Sambal Ijo'], correctIndex: 1, time: 20, note: 'Sambal dadak diulek langsung segar saat akan disantap.' }
      ]
    },
    {
      id: 'quiz-dongeng-2',
      title: 'Dongeng & Sasakala Jawa Barat',
      desc: 'Kisah Sangkuriang, legenda Lutung Kasarung, Maung Bodas, dan Situ Bagendit.',
      cover: 'assets/covers/cover_dongeng.png',
      isDraft: true,
      updatedAt: Date.now() - 86400000 * 2,
      questions: [
        { id: 'd1', type: 'mc', prompt: 'Dalam legenda Tangkuban Perahu, siapa nama ibu kandung Sangkuriang?', options: ['Nyi Roro Kidul', 'Dayang Sumbi', 'Purbasari', 'Nyi Endit'], correctIndex: 1, time: 20, note: 'Dayang Sumbi meminta perahu besar dan danau dibuat dalam semalam.' },
        { id: 'd2', type: 'mc', prompt: 'Sosok harimau putih gaib penjaga wilayah Pajajaran dalam cerita rakyat Sunda dikenal sebagai...', options: ['Maung Bodas', 'Gatotkaca', 'Prabu Siliwangi', 'Ciung Wanara'], correctIndex: 0, time: 20, note: 'Maung Bodas sering dikisahkan sebagai pendamping setia Prabu Siliwangi.' },
        { id: 'd3', type: 'tf', prompt: 'Lutung Kasarung sebenarnya adalah seorang pangeran kahyangan bernama Guru Minda.', options: ['Benar', 'Salah'], correctIndex: 0, time: 15, note: 'Guru Minda turun ke bumi menyamar sebagai lutung untuk menolong Purbasari.' }
      ]
    },
    {
      id: 'quiz-arsitektur-3',
      title: 'Arsitektur Rumah Tradisional & Kampung Adat',
      desc: 'Eksplorasi kearifan Kampung Naga, Baduy Kanekes, dan Ciptagelar.',
      cover: 'assets/covers/cover_arsitektur.png',
      isDraft: true,
      updatedAt: Date.now() - 86400000 * 4,
      questions: [
        { id: 'a1', type: 'mc', prompt: 'Bentuk atap rumah adat Sunda yang menyerupai paruh atau jambul julang disebut...', options: ['Julang Ngapak', 'Joglo', 'Limasan', 'Gadang'], correctIndex: 0, time: 20, note: 'Julang Ngapak berarti burung elang yang sedang mengepakkan sayap.' },
        { id: 'a2', type: 'mc', prompt: 'Lumbung padi tradisional khas masyarakat Sunda untuk menyimpan gabah panen disebut...', options: ['Saung', 'Leuit', 'Pendopo', 'Bale'], correctIndex: 1, time: 20, note: 'Leuit menjaga ketahanan pangan kampung adat seperti di Ciptagelar dan Baduy.' }
      ]
    },
    {
      id: 'quiz-musik-4',
      title: 'Harmoni Angklung & Karawitan Sunda',
      desc: 'Mengenal tangga nada pentatonis, gamelan degung, kecapi suling, dan alat musik bambu.',
      cover: 'assets/covers/cover_musik.png',
      isDraft: false,
      updatedAt: Date.now() - 7200000,
      questions: [
        { id: 'm1', type: 'mc', prompt: 'Angklung tradisional Jawa Barat umumnya dibuat dari jenis bambu...', options: ['Bambu Betung', 'Bambu Hitam (Awi Hideung)', 'Bambu Kuning', 'Bambu Tamiang'], correctIndex: 1, time: 20, note: 'Awi wulung/hideung menghasilkan resonansi suara yang nyaring dan awet.' },
        { id: 'm2', type: 'tf', prompt: 'Angklung sudah diakui UNESCO sebagai Warisan Budaya Takbenda sejak tahun 2010.', options: ['Benar', 'Salah'], correctIndex: 0, time: 15, note: 'Pengakuan resmi UNESCO ditetapkan pada November 2010.' },
        { id: 'm3', type: 'mc', prompt: 'Alat musik petik khas Sunda yang sering dipadukan dengan suling bambu adalah...', options: ['Sasando', 'Kacapi', 'Gambus', 'Siter'], correctIndex: 1, time: 20, note: 'Tembang Sunda Cianjuran identik dengan alunan kacapi indung, kacapi rincik, dan suling.' },
        { id: 'm4', type: 'mc', prompt: 'Tangga nada tradisional Sunda yang bernuansa sedih atau khidmat disebut laras...', options: ['Pelog', 'Madenda / Sorog', 'Diatonis', 'Mayor'], correctIndex: 1, time: 20, note: 'Tiga laras utama Sunda adalah Pelog, Salendro, dan Sorog (Madenda).' }
      ]
    },
    {
      id: 'quiz-sejarah-5',
      title: 'Jejak Prasasti & Kerajaan Tarumanagara',
      desc: 'Menelusuri peninggalan prasasti batu era Pajajaran, Galuh, hingga Tarumanagara.',
      cover: 'assets/covers/cover_sejarah.png',
      isDraft: false,
      updatedAt: Date.now() - 10800000,
      questions: [
        { id: 's1', type: 'mc', prompt: 'Siapakah raja termasyhur Kerajaan Tarumanagara yang jejak telapak kakinya dipahat pada Prasasti Ciaruteun?', options: ['Purnawarman', 'Mulawarman', 'Jayabaya', 'Hayam Wuruk'], correctIndex: 0, time: 20, note: 'Prasasti Ciaruteun di Bogor menampilkan pahatan dua telapak kaki Raja Purnawarman.' },
        { id: 's2', type: 'mc', prompt: 'Pusat pemerintahan Kerajaan Sunda Pajajaran pada masa Sri Baduga Maharaja berada di...', options: ['Pakuan Pajajaran', 'Trowulan', 'Kutai', 'Palembang'], correctIndex: 0, time: 20, note: 'Pakuan Pajajaran berlokasi di wilayah Kota Bogor saat ini.' },
        { id: 's3', type: 'tf', prompt: 'Prasasti Kawali ditemukan di wilayah Ciamis, Jawa Barat sebagai peninggalan Kerajaan Galuh.', options: ['Benar', 'Salah'], correctIndex: 0, time: 15, note: 'Prasasti Kawali ditulis dalam aksara dan bahasa Sunda Kuno.' }
      ]
    },
    {
      id: 'quiz-umum-6',
      title: 'Kosakata & Tata Krama Basa Sunda',
      desc: 'Uji ketepatan undak-usuk basa, salam ramah lembur, serta pepatah luhur Pasundan.',
      cover: 'assets/covers/cover_umum.png',
      isDraft: false,
      updatedAt: Date.now() - 18000000,
      questions: [
        { id: 'u1', type: 'mc', prompt: 'Ucapan terima kasih yang halus dan santun dalam bahasa Sunda adalah...', options: ['Hatur nuhun', 'Wilujeng sumping', 'Punten', 'Mangga'], correctIndex: 0, time: 20, note: 'Hatur nuhun pisan berarti terima kasih banyak.' },
        { id: 'u2', type: 'mc', prompt: 'Sapaan permisi saat lewat di depan orang yang lebih tua dalam budaya Sunda yaitu...', options: ['Kulan', 'Punten', 'Pileuleuyan', 'Rampes'], correctIndex: 1, time: 15, note: 'Biasanya dijawab dengan ramah oleh lawan bicara menggunakan kata "Mangga".' },
        { id: 'u3', type: 'tf', prompt: 'Semboyan "Silih Asah, Silih Asih, Silih Asuh" bermakna saling mencerdaskan, menyayangi, dan membimbing.', options: ['Benar', 'Salah'], correctIndex: 0, time: 20, note: 'Filosofi ini menjadi pegangan harmoni sosial masyarakat Pasundan.' }
      ]
    }
  ];
}

function normalizeQuizCoverPath(cover) {
  if (typeof cover !== 'string' || !cover) return 'assets/covers/cover_umum.png';
  if (/^cover_[a-z0-9_]+\.(png|jpg|jpeg|webp)$/i.test(cover)) return 'assets/covers/' + cover;
  return cover;
}

function loadQuizLibrary() {
  try {
    const raw = localStorage.getItem(HOST_QUIZ_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        parsed.forEach(q => { if (q && typeof q === 'object') q.cover = normalizeQuizCoverPath(q.cover); });
        return parsed;
      }
    }
  } catch (err) {}
  return makeDefaultQuizzes();
}

function saveQuizLibrary() {
  try {
    localStorage.setItem(HOST_QUIZ_STORAGE_KEY, JSON.stringify(quizLibrary));
  } catch (err) {}
}

let quizLibrary = loadQuizLibrary();
let kuisFilterState = 'all';
let kuisSearchQuery = '';
let studioQuizId = quizLibrary[0].id;
let studioQuestionIndex = 0;
let studioSnapshotQ = null;
let hostSetupState = {
  quizId: quizLibrary[0].id,
  mode: 'Engklek',
  timeLimit: 'SOAL',
  galahSessionTime: 60,
  galahRounds: 2,
  streak: true,
  shuffleQ: false,
  shuffleOpts: true,
  leaderboard: 'AKHIR',
  lobbyMusic: true,
  lobbyMusicTrack: 'degung',
  pin: '482915'
};

const LOBBY_MUSIC_TRACKS = {
  degung: {
    label: 'Gamelan Degung',
    stepMs: 420,
    wave: 'triangle',
    gain: 0.048,
    decay: 0.48,
    notes: [392.00, 440.00, 523.25, 440.00, 329.63, 392.00, 293.66, 329.63]
  },
  angklung: {
    label: 'Bambu Angklung',
    stepMs: 240,
    wave: 'sine',
    gain: 0.052,
    decay: 0.22,
    notes: [523.25, 523.25, 659.25, 587.33, 523.25, 783.99, 659.25, 587.33]
  },
  kecapi: {
    label: 'Kecapi Suling',
    stepMs: 360,
    wave: 'sine',
    gain: 0.044,
    decay: 0.42,
    notes: [440.00, 523.25, 659.25, 587.33, 523.25, 440.00, 392.00, 329.63]
  },
  ceria: {
    label: 'Lobi Ceria (8-Bit)',
    stepMs: 210,
    wave: 'square',
    gain: 0.032,
    decay: 0.17,
    notes: [523.25, 659.25, 783.99, 659.25, 880.00, 783.99, 659.25, 587.33]
  }
};

let lobbyBgmTimer = null;
let lobbyBgmPreviewTimeout = null;
let lobbyBgmStep = 0;
let lobbyBgmPreviewing = false;

function stopLobbyBgm() {
  if (lobbyBgmTimer) {
    clearInterval(lobbyBgmTimer);
    lobbyBgmTimer = null;
  }
  if (lobbyBgmPreviewTimeout) {
    clearTimeout(lobbyBgmPreviewTimeout);
    lobbyBgmPreviewTimeout = null;
  }
  lobbyBgmPreviewing = false;
  const previewBtn = document.getElementById('setupLobbyMusicPreviewBtn');
  if (previewBtn) {
    previewBtn.classList.remove('playing');
    previewBtn.textContent = '▶';
  }
}

function startLobbyBgm(trackId = hostSetupState.lobbyMusicTrack, previewOnly = false) {
  stopLobbyBgm();
  if (!soundEnabled || hostSetupState.lobbyMusic === false) return;
  const track = LOBBY_MUSIC_TRACKS[trackId] || LOBBY_MUSIC_TRACKS.degung;
  try {
    initAudio();
  } catch (e) {
    return;
  }
  lobbyBgmStep = 0;
  const playStep = () => {
    if (!soundEnabled || hostSetupState.lobbyMusic === false) {
      stopLobbyBgm();
      return;
    }
    const freq = track.notes[lobbyBgmStep % track.notes.length];
    lobbyBgmStep++;
    playTone(freq, track.wave, track.decay, track.gain);
  };
  playStep();
  lobbyBgmTimer = setInterval(playStep, track.stepMs);
  if (previewOnly) {
    lobbyBgmPreviewing = true;
    const previewBtn = document.getElementById('setupLobbyMusicPreviewBtn');
    if (previewBtn) {
      previewBtn.classList.add('playing');
      previewBtn.textContent = '■';
    }
    lobbyBgmPreviewTimeout = setTimeout(() => {
      stopLobbyBgm();
    }, 3600);
  }
}

const sceneHost = document.getElementById('sceneHost');
const sceneKuisSaya = document.getElementById('sceneKuisSaya');
const sceneQuizStudio = document.getElementById('sceneQuizStudio');
const sceneHostSetup = document.getElementById('sceneHostSetup');
const s1HostBtn = document.getElementById('s1HostBtn');
const gameViewportEl = document.getElementById('gameViewport');

function updateHostCanvasScale() {
  if (!gameViewportEl) return;
  const w = gameViewportEl.clientWidth || 1024;
  const h = gameViewportEl.clientHeight || 576;
  gameViewportEl.style.setProperty('--hs-scale', (w / 1280).toFixed(5));
  gameViewportEl.style.setProperty('--vp-uh', (h / 100).toFixed(4) + 'px');
  gameViewportEl.style.setProperty('--vp-uw', (w / 100).toFixed(4) + 'px');
}

if (window.ResizeObserver && gameViewportEl) {
  new ResizeObserver(updateHostCanvasScale).observe(gameViewportEl);
}
window.addEventListener('resize', updateHostCanvasScale);

function syncHostSoundButtons() {
  document.querySelectorAll('.host-sound-sync').forEach((btn) => {
    if (btn.classList.contains('hs-asset-btn') || btn.classList.contains('hs-hitbox-sound')) {
      btn.classList.toggle('hs-sound-muted', !soundEnabled);
    } else if (btn.querySelector('svg') || btn.querySelector('img')) {
      btn.style.opacity = soundEnabled ? '1' : '0.52';
    } else {
      btn.textContent = soundEnabled ? '🔊' : '🔇';
    }
  });
}

document.querySelectorAll('.host-sound-sync').forEach((btn) => {
  btn.addEventListener('click', () => {
    soundToggle.click();
    syncHostSoundButtons();
  });
});

function closeAllHostPopovers() {
  const ksMenu = document.getElementById('ksSettingsMenu');
  const setupMenu = document.getElementById('setupSettingsMenu');
  if (ksMenu) ksMenu.classList.remove('open');
  if (setupMenu) setupMenu.classList.remove('open');
  document.querySelectorAll('.ks-card-menu.open').forEach((m) => m.classList.remove('open'));
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('#ksSettingsToggleBtn, #ksSettingsMenu, #setupSettingsToggleBtn, #setupSettingsMenu, .ks-btn-sprite-more, .ks-card-menu')) {
    closeAllHostPopovers();
  }
});

function showHostSuiteScene(targetScene, hintHtml) {
  closeAllHostPopovers();
  if (targetScene !== sceneHost) {
    stopLobbyBgm();
    if (typeof stopHostHeartbeat === 'function') stopHostHeartbeat();
    if (window.firebaseClient) window.firebaseClient.stopListening();
  }
  if (typeof resetGalahAsinScenes === 'function') resetGalahAsinScenes();
  [scene1, sceneKuisSaya, sceneQuizStudio, sceneHostSetup, sceneHost].forEach((sc) => {
    if (sc) sc.classList.toggle('active', sc === targetScene);
  });
  const isHostWorkspace = [sceneKuisSaya, sceneQuizStudio, sceneHostSetup].includes(targetScene);
  if (gameViewportEl) {
    gameViewportEl.classList.toggle('is-host-workspace', isHostWorkspace);
  }
  updateHostCanvasScale();
  requestAnimationFrame(updateHostCanvasScale);
  if (hintHtml) hintText.innerHTML = hintHtml;
  syncHostSoundButtons();
}

function getQuizById(id) {
  return quizLibrary.find((q) => q.id === id) || quizLibrary[0];
}

function isQuestionValid(q) {
  if (!q || !String(q.prompt || '').trim()) return false;
  const opts = Array.isArray(q.options) ? q.options : [];
  const nonEmpty = opts.filter((o) => String(o || '').trim().length > 0);
  return nonEmpty.length >= 2 && typeof q.correctIndex === 'number' && String(opts[q.correctIndex] || '').trim().length > 0;
}

function isQuizReady(quiz) {
  return quiz && !quiz.isDraft && Array.isArray(quiz.questions) && quiz.questions.some(isQuestionValid);
}

function formatMinutesEstimate(questions) {
  const totalSecs = (questions || []).reduce((sum, q) => sum + (Number(q.time) || 20) + 5, 0);
  return Math.max(1, Math.round(totalSecs / 60));
}

// --- 1. RENDER & AKSI KUIS SAYA ---
const kuisGrid = document.getElementById('kuisGrid');
const kuisSearchInput = document.getElementById('kuisSearchInput');
const kuisFilterGroup = document.getElementById('kuisFilterGroup');
const kuisViewSwitch = document.getElementById('kuisViewSwitch');
const kuisSortSelect = document.getElementById('kuisSortSelect');
const ksStatTotal = document.getElementById('ksStatTotal');
const ksStatReady = document.getElementById('ksStatReady');
const ksStatDraft = document.getElementById('ksStatDraft');
const ksStatPlayed = document.getElementById('ksStatPlayed');
const ksProfileNameEl = document.getElementById('ksProfileName');
const ksSettingsToggleBtn = document.getElementById('ksSettingsToggleBtn');
const ksSettingsMenu = document.getElementById('ksSettingsMenu');
const kuisImportFileInput = document.getElementById('kuisImportFileInput');
let kuisViewMode = 'grid';
let kuisSortMode = 'recent';

const KS_ICON_BOOK = '<svg class="ks-px-ico" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="1" y="2" width="4" height="8"/><rect x="7" y="2" width="4" height="8"/><rect x="5" y="3" width="2" height="7"/></svg>';
const KS_ICON_CLOCK = '<svg class="ks-px-ico" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="5.5" y="3.2" width="1.2" height="3"/><rect x="5.5" y="5.6" width="2.5" height="1.2"/></svg>';

function getQuizPlaysCount(quiz, idx) {
  if (typeof quiz.plays === 'number' && quiz.plays >= 0) return quiz.plays;
  if (isQuizReady(quiz)) return idx === 0 ? 52 : Math.max(8, 28 - idx * 4);
  return 0;
}

function renderKuisSaya() {
  if (!kuisGrid) return;
  if (ksProfileNameEl) ksProfileNameEl.textContent = playerName || 'Prabu Quizmaster';

  const readyCount = quizLibrary.filter(isQuizReady).length;
  const draftCount = quizLibrary.length - readyCount;
  const totalPlays = quizLibrary.reduce((sum, q, i) => sum + getQuizPlaysCount(q, i), 0);

  if (ksStatTotal) ksStatTotal.textContent = `Total: ${quizLibrary.length} Paket`;
  if (ksStatReady) ksStatReady.textContent = `${readyCount} Siap Main`;
  if (ksStatDraft) ksStatDraft.textContent = `${draftCount} Draf`;
  if (ksStatPlayed) ksStatPlayed.textContent = `${totalPlays.toLocaleString('id-ID')} Dimainkan`;

  if (kuisFilterGroup) {
    kuisFilterGroup.querySelectorAll('.ks-filter-pill').forEach((pill) => {
      const f = pill.dataset.filter;
      pill.classList.toggle('active', f === kuisFilterState);
      if (f === 'all') pill.textContent = `Semua Kuis (${quizLibrary.length})`;
      if (f === 'ready') pill.textContent = `Siap Main (${readyCount})`;
      if (f === 'draft') pill.textContent = `Draf (${draftCount})`;
    });
  }

  kuisGrid.classList.toggle('is-list-view', kuisViewMode === 'list');
  if (kuisViewSwitch) {
    kuisViewSwitch.querySelectorAll('.ks-view-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === kuisViewMode));
  }

  const qLower = kuisSearchQuery.trim().toLowerCase();
  const filtered = quizLibrary.filter((quiz) => {
    const ready = isQuizReady(quiz);
    if (kuisFilterState === 'ready' && !ready) return false;
    if (kuisFilterState === 'draft' && ready) return false;
    if (qLower) {
      const hay = `${quiz.title} ${quiz.desc || ''}`.toLowerCase();
      if (!hay.includes(qLower)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (kuisSortMode === 'title') return (a.title || '').localeCompare(b.title || '', 'id');
    if (kuisSortMode === 'questions') return (b.questions?.length || 0) - (a.questions?.length || 0);
    if (kuisSortMode === 'played') return getQuizPlaysCount(b, 1) - getQuizPlaysCount(a, 1);
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  });

  kuisGrid.innerHTML = '';
  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'ks-empty';
    empty.textContent = 'Belum ada kuis yang cocok. Klik "+ Buat Kuis Baru" untuk membuat kuis!';
    kuisGrid.appendChild(empty);
    return;
  }

  filtered.forEach((quiz, idx) => {
    const ready = isQuizReady(quiz);
    const card = document.createElement('article');
    card.className = 'ks-card';

    const qCount = quiz.questions.length;
    const validQ = quiz.questions.filter(isQuestionValid).length;
    const pct = qCount > 0 ? Math.min(100, Math.round((validQ / Math.max(qCount, 5)) * 100)) : 0;

    card.innerHTML = `
      <div class="ks-card-thumb-wrap">
        <img src="${quiz.cover || 'assets/covers/cover_umum.png'}" alt="Sampul kuis" class="ks-card-thumb">
        <span class="ks-ribbon-badge ${ready ? 'is-ready' : 'is-draft'}">
          <span class="ks-stat-dot ${ready ? 'green' : 'amber'}"></span>
          <span>${ready ? 'SIAP DIMAINKAN' : 'DRAF PENULISAN'}</span>
        </span>
        ${ready ? '' : `<span class="ks-progress-chip">${pct}% Selesai</span>`}
      </div>
      <div class="ks-card-body">
        <div class="ks-card-title"></div>
        <div class="ks-card-desc"></div>
        <div class="ks-card-meta">
          <span class="ks-meta-chip">${KS_ICON_BOOK}<span>${qCount} Pertanyaan</span></span>
        </div>
        ${ready ? '' : `<div class="ks-card-subrow"><span>Masih disunting</span><span>Target: ${Math.max(5, qCount)} Soal</span></div>`}
      </div>
      <div class="ks-card-actions"></div>
    `;
    card.querySelector('.ks-card-title').textContent = quiz.title || 'Kuis Tanpa Judul';
    card.querySelector('.ks-card-desc').textContent = quiz.desc || 'Paket kuis budaya Sunda siap dimainkan.';
    const actions = card.querySelector('.ks-card-actions');

    if (ready) {
      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'ks-btn-sprite-play';
      playBtn.title = 'Mainkan Kuis';
      playBtn.innerHTML = `<svg class="ks-px-ico" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><polygon points="3,2 10,6 3,10"/></svg><span>Mainkan</span>`;
      playBtn.addEventListener('click', () => openHostSetupForQuiz(quiz.id));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'ks-btn-sprite-edit';
      editBtn.title = 'Ubah Soal Kuis';
      editBtn.innerHTML = `<svg class="ks-px-ico" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 10h2.2l5.6-5.6-2.2-2.2L2 7.8V10z"/></svg><span>Ubah</span>`;
      editBtn.addEventListener('click', () => openQuizStudio(quiz.id));

      actions.appendChild(playBtn);
      actions.appendChild(editBtn);
    } else {
      const contBtn = document.createElement('button');
      contBtn.type = 'button';
      contBtn.className = 'ks-btn-sprite-draft';
      contBtn.title = 'Lanjutkan Menyunting di Studio';
      contBtn.innerHTML = `<svg class="ks-px-ico" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 10h2.2l5.6-5.6-2.2-2.2L2 7.8V10z"/></svg><span>Lanjutkan Sunting</span>`;
      contBtn.addEventListener('click', () => openQuizStudio(quiz.id));
      actions.appendChild(contBtn);
    }

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'ks-btn-sprite-more';
    moreBtn.title = 'Opsi Lainnya';
    moreBtn.textContent = '⋮';

    const cardMenu = document.createElement('div');
    cardMenu.className = 'ks-card-menu';
    cardMenu.innerHTML = `
      <button type="button" data-action="rename">✎ Ubah Nama</button>
      <button type="button" data-action="dup">⎘ Duplikat Kuis</button>
      <button type="button" data-action="export">⬇ Ekspor JSON</button>
      <button type="button" class="is-danger" data-action="del">🗑 Hapus Kuis</button>
    `;

    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const wasOpen = cardMenu.classList.contains('open');
      closeAllHostPopovers();
      if (!wasOpen) cardMenu.classList.add('open');
    });

    cardMenu.addEventListener('click', (e) => {
      const actBtn = e.target.closest('button[data-action]');
      if (!actBtn) return;
      e.stopPropagation();
      cardMenu.classList.remove('open');
      const act = actBtn.dataset.action;
      initAudio();
      if (act === 'rename') {
        openRenameQuizModal(quiz);
      } else if (act === 'dup') {
        const copy = JSON.parse(JSON.stringify(quiz));
        copy.id = 'quiz-' + Date.now();
        copy.title = `${quiz.title} (Salinan)`;
        copy.updatedAt = Date.now();
        copy.plays = 0;
        quizLibrary.unshift(copy);
        saveQuizLibrary();
        playTone(620, 'triangle', 0.05, 0.08);
        renderKuisSaya();
        showToast('Paket kuis berhasil diduplikasi!');
      } else if (act === 'export') {
        openExportQuizModal(quiz);
      } else if (act === 'del') {
        if (quizLibrary.length <= 1) {
          showToast('Minimal harus tersisa 1 paket kuis.', 'warning');
          return;
        }
        quizLibrary = quizLibrary.filter((item) => item.id !== quiz.id);
        saveQuizLibrary();
        playTone(300, 'triangle', 0.06, 0.08);
        showToast(`Kuis "${quiz.title}" dihapus.`);
        renderKuisSaya();
      }
    });

    actions.appendChild(moreBtn);
    actions.appendChild(cardMenu);
    kuisGrid.appendChild(card);
  });
}

if (ksSettingsToggleBtn && ksSettingsMenu) {
  ksSettingsToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    initAudio();
    playTone(500, 'triangle', 0.04, 0.06);
    const wasOpen = ksSettingsMenu.classList.contains('open');
    closeAllHostPopovers();
    if (!wasOpen) ksSettingsMenu.classList.add('open');
  });
}

function promptChangeHostName() {
  const next = window.prompt('Masukkan nama Host baru:', playerName || 'Prabu Quizmaster');
  if (next && next.trim()) {
    playerName = next.trim().slice(0, 24);
    if (typeof syncAllPlayerSprites === 'function') syncAllPlayerSprites();
    renderKuisSaya();
    showToast(`Nama Host diperbarui menjadi "${playerName}".`);
  }
}

const ksChangeNameBtn = document.getElementById('kuisChangeNameBtn');
const ksProfileBtn = document.getElementById('ksProfileBtn');
if (ksChangeNameBtn) ksChangeNameBtn.addEventListener('click', () => { closeAllHostPopovers(); promptChangeHostName(); });
if (ksProfileBtn) ksProfileBtn.addEventListener('click', promptChangeHostName);

const kuisResetDefaultsBtn = document.getElementById('kuisResetDefaultsBtn');
if (kuisResetDefaultsBtn) {
  kuisResetDefaultsBtn.addEventListener('click', () => {
    closeAllHostPopovers();
    initAudio();
    quizLibrary = makeDefaultQuizzes();
    saveQuizLibrary();
    playTone(580, 'triangle', 0.05, 0.08);
    renderKuisSaya();
    showToast('Daftar paket kuis bawaan dimuat ulang.');
  });
}

const exportQuizModal = document.getElementById('exportQuizModal');
const exportModalCloseBtn = document.getElementById('exportModalCloseBtn');
const exportFilenameInput = document.getElementById('exportFilenameInput');
const exportConfirmBtn = document.getElementById('exportConfirmBtn');
let pendingExportQuiz = null;

function openExportQuizModal(quiz) {
  pendingExportQuiz = quiz;
  const defaultSlug = (quiz && quiz.title ? quiz.title : 'kuis_sunda').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'kuis_sunda';
  if (exportFilenameInput) exportFilenameInput.value = `${defaultSlug}.json`;
  if (exportQuizModal) exportQuizModal.classList.add('open');
  if (exportFilenameInput) setTimeout(() => { exportFilenameInput.focus(); exportFilenameInput.select(); }, 30);
}

function executeQuizExport() {
  if (!pendingExportQuiz) return;
  let rawName = (exportFilenameInput ? exportFilenameInput.value : '').trim();
  if (!rawName) rawName = 'kuis_sunda';
  rawName = rawName.replace(/[\\/:*?"<>|]+/g, '_');
  if (!rawName.toLowerCase().endsWith('.json')) rawName += '.json';
  const blob = new Blob([JSON.stringify(pendingExportQuiz, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = rawName;
  a.click();
  URL.revokeObjectURL(url);
  if (exportQuizModal) exportQuizModal.classList.remove('open');
  pendingExportQuiz = null;
  playTone(680, 'triangle', 0.05, 0.08);
  showToast(`File "${rawName}" berhasil diekspor.`);
}

if (exportModalCloseBtn) exportModalCloseBtn.addEventListener('click', () => { if (exportQuizModal) exportQuizModal.classList.remove('open'); pendingExportQuiz = null; });
if (exportQuizModal) exportQuizModal.addEventListener('click', (e) => { if (e.target === exportQuizModal) { exportQuizModal.classList.remove('open'); pendingExportQuiz = null; } });
if (exportConfirmBtn) exportConfirmBtn.addEventListener('click', executeQuizExport);
if (exportFilenameInput) exportFilenameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') executeQuizExport(); });

const renameQuizModal = document.getElementById('renameQuizModal');
const renameModalCloseBtn = document.getElementById('renameModalCloseBtn');
const renameQuizInput = document.getElementById('renameQuizInput');
const renameConfirmBtn = document.getElementById('renameConfirmBtn');
let pendingRenameQuiz = null;

function openRenameQuizModal(quiz) {
  pendingRenameQuiz = quiz;
  if (renameQuizInput) renameQuizInput.value = (quiz && quiz.title) ? quiz.title : '';
  if (renameQuizModal) renameQuizModal.classList.add('open');
  if (renameQuizInput) setTimeout(() => { renameQuizInput.focus(); renameQuizInput.select(); }, 30);
}

function executeQuizRename() {
  if (!pendingRenameQuiz) return;
  const nextTitle = (renameQuizInput ? renameQuizInput.value : '').trim();
  if (!nextTitle) {
    showToast('Nama kuis tidak boleh kosong.', 'warning');
    return;
  }
  pendingRenameQuiz.title = nextTitle;
  pendingRenameQuiz.updatedAt = Date.now();
  saveQuizLibrary();
  if (renameQuizModal) renameQuizModal.classList.remove('open');
  pendingRenameQuiz = null;
  playTone(680, 'triangle', 0.05, 0.08);
  renderKuisSaya();
  showToast(`Nama kuis diubah menjadi "${nextTitle}".`);
}

if (renameModalCloseBtn) renameModalCloseBtn.addEventListener('click', () => { if (renameQuizModal) renameQuizModal.classList.remove('open'); pendingRenameQuiz = null; });
if (renameQuizModal) renameQuizModal.addEventListener('click', (e) => { if (e.target === renameQuizModal) { renameQuizModal.classList.remove('open'); pendingRenameQuiz = null; } });
if (renameConfirmBtn) renameConfirmBtn.addEventListener('click', executeQuizRename);
if (renameQuizInput) renameQuizInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') executeQuizRename(); });

const studioTitleEditBtn = document.getElementById('studioTitleEditBtn');
if (studioTitleEditBtn) {
  studioTitleEditBtn.addEventListener('click', () => {
    const titleEl = document.getElementById('studioTitleInput');
    if (!titleEl) return;
    initAudio();
    playTone(600, 'triangle', 0.04, 0.06);
    titleEl.focus();
    titleEl.select();
  });
}

const kuisImportBtn = document.getElementById('kuisImportBtn');
const importQuizModal = document.getElementById('importQuizModal');
const importModalCloseBtn = document.getElementById('importModalCloseBtn');
const importChooseFileBtn = document.getElementById('importChooseFileBtn');
const importDownloadTemplateBtn = document.getElementById('importDownloadTemplateBtn');

if (kuisImportBtn && importQuizModal) {
  kuisImportBtn.addEventListener('click', () => {
    initAudio();
    playTone(580, 'triangle', 0.04, 0.07);
    importQuizModal.classList.add('open');
  });
}
if (importModalCloseBtn && importQuizModal) {
  importModalCloseBtn.addEventListener('click', () => importQuizModal.classList.remove('open'));
  importQuizModal.addEventListener('click', (e) => {
    if (e.target === importQuizModal) importQuizModal.classList.remove('open');
  });
}
if (importChooseFileBtn && kuisImportFileInput) {
  importChooseFileBtn.addEventListener('click', () => {
    initAudio();
    playTone(580, 'triangle', 0.04, 0.07);
    kuisImportFileInput.value = '';
    kuisImportFileInput.click();
  });
}
if (importDownloadTemplateBtn) {
  importDownloadTemplateBtn.addEventListener('click', () => {
    initAudio();
    playTone(640, 'triangle', 0.05, 0.07);
    const sample = {
      title: 'Contoh Kuis Budaya Sunda',
      desc: 'Paket contoh siap diisi dan diimpor ke Kuis Saya.',
      questions: [
        {
          type: 'mc',
          prompt: 'Alat musik bambu khas Jawa Barat yang dimainkan dengan cara digoyangkan adalah...',
          options: ['Angklung', 'Calung', 'Suling', 'Kecapi'],
          correctIndex: 0,
          time: 20,
          note: 'Angklung telah diakui UNESCO sebagai Warisan Budaya Takbenda.'
        },
        {
          type: 'tf',
          prompt: 'Sisingaan adalah kesenian tradisional khas Subang.',
          options: ['Benar', 'Salah'],
          correctIndex: 0,
          time: 15,
          note: 'Sisingaan menggunakan tandu berbentuk singa yang diusung empat orang.'
        }
      ]
    };
    const blob = new Blob([JSON.stringify(sample, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'contoh_format_kuis.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Contoh file contoh_format_kuis.json diunduh.');
  });
}

if (kuisImportFileInput) {
  kuisImportFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const items = Array.isArray(parsed) ? parsed : [parsed];
        let importedCount = 0;
        items.forEach((raw) => {
          if (!raw || !Array.isArray(raw.questions) || !raw.questions.length) return;
          const normalized = {
            id: 'quiz-imp-' + Date.now() + '-' + Math.floor(Math.random() * 999),
            title: String(raw.title || file.name.replace(/\.json$/i, '') || 'Kuis Impor'),
            desc: String(raw.desc || 'Paket kuis hasil impor JSON.'),
            cover: normalizeQuizCoverPath(raw.cover),
            isDraft: Boolean(raw.isDraft),
            plays: Number(raw.plays) || 0,
            updatedAt: Date.now(),
            questions: raw.questions.map((q, qi) => ({
              id: String(q.id || `qi-${Date.now()}-${qi}`),
              type: q.type === 'tf' ? 'tf' : 'mc',
              prompt: String(q.prompt || ''),
              options: Array.isArray(q.options) && q.options.length ? q.options.map((o) => String(o || '')) : ['', '', '', ''],
              correctIndex: Number.isInteger(q.correctIndex) ? q.correctIndex : 0,
              time: Number(q.time) || 20,
              note: String(q.note || '')
            }))
          };
          quizLibrary.unshift(normalized);
          importedCount++;
        });
        if (!importedCount) {
          showToast('Format JSON kuis tidak valid (butuh "questions").', 'warning');
          return;
        }
        saveQuizLibrary();
        if (importQuizModal) importQuizModal.classList.remove('open');
        playSuccessChime();
        renderKuisSaya();
        showToast(`${importedCount} paket kuis berhasil diimpor!`);
      } catch (err) {
        showToast('Gagal membaca file JSON kuis.', 'warning');
      }
    };
    reader.readAsText(file);
  });
}

if (kuisSortSelect) {
  kuisSortSelect.addEventListener('change', (e) => {
    initAudio();
    playTone(500, 'triangle', 0.04, 0.06);
    kuisSortMode = e.target.value || 'recent';
    renderKuisSaya();
  });
}

if (kuisViewSwitch) {
  kuisViewSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.ks-view-btn');
    if (!btn) return;
    initAudio();
    playTone(520, 'triangle', 0.04, 0.06);
    kuisViewMode = btn.dataset.view;
    renderKuisSaya();
  });
}

const kuisHelpBtn = document.getElementById('kuisHelpBtn');
if (kuisHelpBtn) {
  kuisHelpBtn.addEventListener('click', () => {
    initAudio();
    playTone(620, 'triangle', 0.04, 0.07);
    showToast('Klik "Mainkan" untuk mengatur sesi lobi, "Ubah" untuk mengedit soal, atau "Impor Kuis" (.json).');
  });
}

function openKuisSaya() {
  initAudio();
  playTone(540, 'triangle', 0.05, 0.08);
  renderKuisSaya();
  showHostSuiteScene(sceneKuisSaya, '<strong>Kuis Saya:</strong> Pilih paket kuis untuk dihost atau kelola soal di Studio Kuis.');
}

const ksBackHomeQuickBtn = document.getElementById('ksBackHomeQuickBtn');
if (ksBackHomeQuickBtn) {
  ksBackHomeQuickBtn.addEventListener('click', () => {
    initAudio();
    playTone(440, 'triangle', 0.05, 0.08);
    showHostSuiteScene(scene1, 'Masukkan kode lalu klik <strong>Join</strong>');
  });
}

document.getElementById('kuisBackHomeBtn').addEventListener('click', () => {
  initAudio();
  playTone(440, 'triangle', 0.05, 0.08);
  showHostSuiteScene(scene1, 'Masukkan kode lalu klik <strong>Join</strong>');
});

document.getElementById('kuisCreateNewBtn').addEventListener('click', () => {
  initAudio();
  playTone(660, 'triangle', 0.06, 0.1);
  const newQuiz = {
    id: 'quiz-' + Date.now(),
    title: 'Kuis Baru Sunda Empire',
    desc: 'Paket kuis baru siap disusun di Studio.',
    cover: 'assets/covers/cover_umum.png',
    isDraft: true,
    plays: 0,
    updatedAt: Date.now(),
    questions: [
      { id: 'q-' + Date.now(), type: 'mc', prompt: '', options: ['', '', '', ''], correctIndex: 0, time: 20, note: '' }
    ]
  };
  quizLibrary.unshift(newQuiz);
  saveQuizLibrary();
  openQuizStudio(newQuiz.id);
});

kuisSearchInput.addEventListener('input', (e) => {
  kuisSearchQuery = e.target.value;
  renderKuisSaya();
});

kuisFilterGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.ks-filter-pill');
  if (!btn) return;
  initAudio();
  playTone(520, 'triangle', 0.04, 0.06);
  kuisFilterState = btn.dataset.filter;
  renderKuisSaya();
});

// --- 2. STUDIO KUIS EDITOR ---
const studioTitleInput = document.getElementById('studioTitleInput');
const studioMetaInfo = document.getElementById('studioMetaInfo');
const studioStatusPill = document.getElementById('studioStatusPill');
const studioRackTitle = document.getElementById('studioRackTitle');
const studioQuestionList = document.getElementById('studioQuestionList');
const studioQBadge = document.getElementById('studioQBadge');
const studioTimeChips = document.getElementById('studioTimeChips');
const studioPromptInput = document.getElementById('studioPromptInput');
const studioCoverThumb = document.getElementById('studioCoverThumb');
const studioCoverName = document.getElementById('studioCoverName');
const studioOptionsGrid = document.getElementById('studioOptionsGrid');
const studioNoteInput = document.getElementById('studioNoteInput');
const studioNoteToggleBtn = document.getElementById('studioNoteToggleBtn');
const studioNotePopover = document.getElementById('studioNotePopover');
const studioNoteCloseBtn = document.getElementById('studioNoteCloseBtn');
const presetPickerModal = document.getElementById('presetPickerModal');
const presetPickerGrid = document.getElementById('presetPickerGrid');

function getActiveStudioQuiz() {
  return getQuizById(studioQuizId);
}

function getActiveStudioQuestion() {
  const quiz = getActiveStudioQuiz();
  if (!quiz.questions.length) {
    quiz.questions.push({ id: 'q-' + Date.now(), type: 'mc', prompt: '', options: ['', '', '', ''], correctIndex: 0, time: 20, note: '' });
  }
  studioQuestionIndex = Math.max(0, Math.min(studioQuestionIndex, quiz.questions.length - 1));
  return quiz.questions[studioQuestionIndex];
}

function syncStudioCoverSlot() {
  const quiz = getActiveStudioQuiz();
  if (studioMetaInfo) {
    studioMetaInfo.textContent = `${quiz.questions.length} Soal`;
  }
  const coverSrc = quiz.cover || 'assets/covers/cover_umum.png';
  if (studioCoverThumb) {
    studioCoverThumb.src = coverSrc;
  }
  if (studioCoverName) {
    const matched = HOST_PRESET_COVERS.find((p) => p.src === coverSrc);
    if (matched) {
      studioCoverName.textContent = matched.label;
    } else if (typeof coverSrc === 'string' && coverSrc.startsWith('data:image/')) {
      studioCoverName.textContent = 'Sampul Custom (Upload)';
    } else {
      studioCoverName.textContent = 'Sampul Default';
    }
  }
}

function updateStudioStatusBadge() {
  const quiz = getActiveStudioQuiz();
  const validCount = quiz.questions.filter(isQuestionValid).length;
  quiz.isDraft = (validCount === 0);
  if (!studioStatusPill) return;
  if (validCount > 0) {
    studioStatusPill.textContent = '● SIAP MAIN';
    studioStatusPill.title = `Siap main (${validCount} soal valid)`;
    studioStatusPill.style.color = '#1b5810';
  } else {
    studioStatusPill.textContent = '● DRAFT TERSIMPAN';
    studioStatusPill.title = 'Draft — isi minimal 1 pertanyaan beserta pilihannya';
    studioStatusPill.style.color = '#804207';
  }
}

function renderStudioQuestionList() {
  const quiz = getActiveStudioQuiz();
  if (studioRackTitle) {
    studioRackTitle.textContent = `SOAL (${quiz.questions.length})`;
  }
  studioQuestionList.innerHTML = '';
  quiz.questions.forEach((q, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'studio-q-item' + (idx === studioQuestionIndex ? ' active' : '');
    const labelType = q.type === 'tf' ? 'B/S' : 'PG';
    const validMark = isQuestionValid(q) ? '✓' : '•';
    btn.innerHTML = `
      <div class="studio-q-item-head"><span>Soal #${idx + 1} (${labelType})</span><span>${validMark} ${q.time || 20}s</span></div>
      <div class="studio-q-item-text"></div>
    `;
    btn.querySelector('.studio-q-item-text').textContent = (q.prompt || '').trim() || '(Belum ada teks pertanyaan)';
    btn.addEventListener('click', () => {
      initAudio();
      playTone(500, 'triangle', 0.04, 0.06);
      studioQuestionIndex = idx;
      loadQuestionIntoStudioEditor();
    });
    studioQuestionList.appendChild(btn);
  });
}

function renderStudioOptions() {
  const q = getActiveStudioQuestion();
  const isTf = (q.type === 'tf');
  const count = isTf ? 2 : 4;
  while (q.options.length < count) q.options.push('');
  if (isTf) {
    if (!q.options[0]) q.options[0] = 'Benar';
    if (!q.options[1]) q.options[1] = 'Salah';
    if (q.correctIndex > 1) q.correctIndex = 0;
  }

  studioOptionsGrid.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D'];
  for (let i = 0; i < count; i++) {
    const row = document.createElement('div');
    row.className = 'studio-opt-row' + (q.correctIndex === i ? ' is-correct' : '');

    const letter = document.createElement('span');
    letter.className = 'studio-opt-letter';
    letter.textContent = letters[i];

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'studio-opt-input';
    input.maxLength = 80;
    input.value = q.options[i] || '';
    input.placeholder = isTf ? (i === 0 ? 'Benar' : 'Salah') : `Pilihan ${letters[i]}...`;
    input.addEventListener('input', (e) => {
      q.options[i] = e.target.value;
      updateStudioStatusBadge();
      saveQuizLibrary();
      renderStudioQuestionList();
    });

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'studio-opt-check';
    checkBtn.title = 'Jadikan jawaban benar';
    checkBtn.textContent = '✓';
    checkBtn.addEventListener('click', () => {
      initAudio();
      playTone(720, 'triangle', 0.05, 0.08);
      q.correctIndex = i;
      renderStudioOptions();
      saveQuizLibrary();
    });

    row.appendChild(letter);
    row.appendChild(input);
    row.appendChild(checkBtn);
    studioOptionsGrid.appendChild(row);
  }
}

function loadQuestionIntoStudioEditor() {
  const quiz = getActiveStudioQuiz();
  const q = getActiveStudioQuestion();
  studioSnapshotQ = JSON.parse(JSON.stringify(q));
  studioTitleInput.value = quiz.title || '';
  studioPromptInput.value = q.prompt || '';
  studioNoteInput.value = q.note || '';
  studioQBadge.textContent = `SOAL NO. ${studioQuestionIndex + 1} • ${q.type === 'tf' ? 'BENAR / SALAH' : 'PILIHAN GANDA'}`;
  if (studioNotePopover) studioNotePopover.classList.remove('open');

  document.querySelectorAll('.studio-tab-btn').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.qtype === (q.type || 'mc'));
  });
  studioTimeChips.querySelectorAll('.studio-time-chip').forEach((chip) => {
    chip.classList.toggle('active', Number(chip.dataset.time) === Number(q.time || 20));
  });
  syncStudioCoverSlot();
  renderStudioQuestionList();
  renderStudioOptions();
  updateStudioStatusBadge();
}

if (studioNoteToggleBtn && studioNotePopover) {
  studioNoteToggleBtn.addEventListener('click', () => {
    initAudio();
    playTone(520, 'triangle', 0.04, 0.06);
    studioNotePopover.classList.toggle('open');
  });
}
if (studioNoteCloseBtn && studioNotePopover) {
  studioNoteCloseBtn.addEventListener('click', () => {
    studioNotePopover.classList.remove('open');
  });
}

function openQuizStudio(quizId) {
  studioQuizId = quizId;
  studioQuestionIndex = 0;
  loadQuestionIntoStudioEditor();
  showHostSuiteScene(sceneQuizStudio, '<strong>Studio Kuis Editor:</strong> Susun pertanyaan, tandai jawaban benar (✓), lalu klik <strong>Host Kuis</strong>.');
}

studioTitleInput.addEventListener('input', (e) => {
  const quiz = getActiveStudioQuiz();
  quiz.title = e.target.value;
  quiz.updatedAt = Date.now();
  saveQuizLibrary();
});

studioPromptInput.addEventListener('input', (e) => {
  const quiz = getActiveStudioQuiz();
  const q = getActiveStudioQuestion();
  q.prompt = e.target.value;
  quiz.updatedAt = Date.now();
  updateStudioStatusBadge();
  renderStudioQuestionList();
  saveQuizLibrary();
});

studioNoteInput.addEventListener('input', (e) => {
  const q = getActiveStudioQuestion();
  q.note = e.target.value;
  saveQuizLibrary();
});

document.querySelectorAll('.studio-tab-btn').forEach((tab) => {
  tab.addEventListener('click', () => {
    initAudio();
    playTone(540, 'triangle', 0.04, 0.07);
    const q = getActiveStudioQuestion();
    q.type = tab.dataset.qtype;
    loadQuestionIntoStudioEditor();
    saveQuizLibrary();
  });
});

studioTimeChips.addEventListener('click', (e) => {
  const chip = e.target.closest('.studio-time-chip');
  if (!chip) return;
  initAudio();
  playTone(560, 'triangle', 0.04, 0.06);
  const q = getActiveStudioQuestion();
  q.time = Number(chip.dataset.time);
  loadQuestionIntoStudioEditor();
  saveQuizLibrary();
});

document.getElementById('studioAddQBtn').addEventListener('click', () => {
  initAudio();
  playTone(660, 'triangle', 0.05, 0.08);
  const quiz = getActiveStudioQuiz();
  quiz.questions.push({ id: 'q-' + Date.now(), type: 'mc', prompt: '', options: ['', '', '', ''], correctIndex: 0, time: 20, note: '' });
  studioQuestionIndex = quiz.questions.length - 1;
  saveQuizLibrary();
  loadQuestionIntoStudioEditor();
});

document.getElementById('studioShuffleQBtn').addEventListener('click', () => {
  const quiz = getActiveStudioQuiz();
  if (quiz.questions.length < 2) {
    showToast('Minimal 2 soal untuk mengacak urutan.');
    return;
  }
  initAudio();
  playTone(620, 'triangle', 0.05, 0.08);
  for (let i = quiz.questions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [quiz.questions[i], quiz.questions[j]] = [quiz.questions[j], quiz.questions[i]];
  }
  studioQuestionIndex = 0;
  saveQuizLibrary();
  loadQuestionIntoStudioEditor();
  showToast('Urutan soal berhasil diacak.');
});

document.getElementById('studioDeleteQBtn').addEventListener('click', () => {
  initAudio();
  const quiz = getActiveStudioQuiz();
  if (quiz.questions.length <= 1) {
    showToast('Minimal harus ada 1 soal di dalam kuis.', 'warning');
    return;
  }
  quiz.questions.splice(studioQuestionIndex, 1);
  studioQuestionIndex = Math.max(0, studioQuestionIndex - 1);
  playTone(300, 'triangle', 0.05, 0.08);
  saveQuizLibrary();
  loadQuestionIntoStudioEditor();
  showToast('Soal dihapus.');
});

document.getElementById('studioResetQBtn').addEventListener('click', () => {
  initAudio();
  playTone(380, 'triangle', 0.05, 0.07);
  if (studioSnapshotQ) {
    const quiz = getActiveStudioQuiz();
    quiz.questions[studioQuestionIndex] = JSON.parse(JSON.stringify(studioSnapshotQ));
    saveQuizLibrary();
    loadQuestionIntoStudioEditor();
    showToast('Perubahan soal dikembalikan.');
  }
});

document.getElementById('studioDuplicateQBtn').addEventListener('click', () => {
  initAudio();
  playTone(640, 'triangle', 0.05, 0.08);
  const quiz = getActiveStudioQuiz();
  const copy = JSON.parse(JSON.stringify(getActiveStudioQuestion()));
  copy.id = 'q-' + Date.now();
  quiz.questions.splice(studioQuestionIndex + 1, 0, copy);
  studioQuestionIndex++;
  saveQuizLibrary();
  loadQuestionIntoStudioEditor();
  showToast('Soal diduplikasi.');
});

function finalizeStudioQuiz(quiz) {
  if (!quiz) return false;
  while (quiz.questions.length > 1) {
    const last = quiz.questions[quiz.questions.length - 1];
    const hasPrompt = Boolean((last.prompt || '').trim());
    const hasOption = Array.isArray(last.options) && last.options.some((o) => Boolean((o || '').trim()));
    if (!hasPrompt && !hasOption) {
      quiz.questions.pop();
    } else {
      break;
    }
  }
  if (studioQuestionIndex >= quiz.questions.length) {
    studioQuestionIndex = Math.max(0, quiz.questions.length - 1);
  }
  const hasValid = quiz.questions.some(isQuestionValid);
  quiz.updatedAt = Date.now();
  quiz.isDraft = !hasValid;
  saveQuizLibrary();
  return hasValid;
}

document.getElementById('studioSaveQuizBtn').addEventListener('click', () => {
  initAudio();
  const quiz = getActiveStudioQuiz();
  const hasValid = finalizeStudioQuiz(quiz);
  playSuccessChime();
  loadQuestionIntoStudioEditor();
  showToast(hasValid ? 'Soal & kuis tersimpan! Klik "Host Kuis" untuk lanjut Setup.' : 'Draf kuis tersimpan!', 'success');
});

document.getElementById('studioBackBtn').addEventListener('click', () => {
  const quiz = getActiveStudioQuiz();
  finalizeStudioQuiz(quiz);
  openKuisSaya();
});

document.getElementById('studioHostBtn').addEventListener('click', () => {
  initAudio();
  const quiz = getActiveStudioQuiz();
  if (!finalizeStudioQuiz(quiz)) {
    showToast('Isi minimal 1 pertanyaan beserta pilihannya dulu.', 'warning');
    return;
  }
  openHostSetupForQuiz(quiz.id);
});

// Preset Cover Picker Modal (+ Upload Gambar Sendiri)
const presetCoverUploadInput = document.getElementById('presetCoverUploadInput');
const presetCustomPreviewWrap = document.getElementById('presetCustomPreviewWrap');
const presetCustomPreviewImg = document.getElementById('presetCustomPreviewImg');

function compressCoverImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const targetW = 480;
        const targetH = 270;
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        // Center-crop cover fit to 16:9
        const srcRatio = img.width / img.height;
        const dstRatio = targetW / targetH;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (srcRatio > dstRatio) {
          sw = img.height * dstRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / dstRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderPresetPicker() {
  const quiz = getActiveStudioQuiz();
  const isCustom = typeof quiz.cover === 'string' && quiz.cover.startsWith('data:image/');
  if (presetCustomPreviewWrap && presetCustomPreviewImg) {
    presetCustomPreviewWrap.style.display = isCustom ? 'flex' : 'none';
    if (isCustom) presetCustomPreviewImg.src = quiz.cover;
  }

  presetPickerGrid.innerHTML = '';
  HOST_PRESET_COVERS.forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-choice-btn' + (quiz.cover === preset.src ? ' active' : '');
    btn.innerHTML = `<img src="${preset.src}" alt="${preset.label}"><span>${preset.label}</span>`;
    btn.addEventListener('click', () => {
      initAudio();
      playTone(620, 'triangle', 0.05, 0.08);
      quiz.cover = preset.src;
      quiz.updatedAt = Date.now();
      saveQuizLibrary();
      syncStudioCoverSlot();
      presetPickerModal.classList.remove('open');
      showToast(`Sampul diubah ke "${preset.label}".`);
    });
    presetPickerGrid.appendChild(btn);
  });
}

document.getElementById('studioPresetCoverBtn').addEventListener('click', () => {
  initAudio();
  renderPresetPicker();
  presetPickerModal.classList.add('open');
});
document.getElementById('presetUploadCoverBtn').addEventListener('click', () => {
  initAudio();
  playTone(580, 'triangle', 0.04, 0.07);
  presetCoverUploadInput.value = '';
  presetCoverUploadInput.click();
});
presetCoverUploadInput.addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  if (!file.type || !file.type.startsWith('image/')) {
    showToast('Pilih file gambar (PNG, JPG, WebP).', 'warning');
    return;
  }
  try {
    const dataUrl = await compressCoverImageToDataUrl(file);
    const quiz = getActiveStudioQuiz();
    quiz.cover = dataUrl;
    quiz.updatedAt = Date.now();
    saveQuizLibrary();
    syncStudioCoverSlot();
    playSuccessChime();
    presetPickerModal.classList.remove('open');
    showToast('Gambar sampul berhasil diunggah!');
  } catch (err) {
    showToast(err && err.message ? err.message : 'Gagal memproses gambar.', 'warning');
  }
});
document.getElementById('presetPickerCloseBtn').addEventListener('click', () => presetPickerModal.classList.remove('open'));
presetPickerModal.addEventListener('click', (e) => {
  if (e.target === presetPickerModal) presetPickerModal.classList.remove('open');
});

// --- 3. HOST GAME SETUP ---
function renderHostSetup() {
  const quiz = getQuizById(hostSetupState.quizId);
  document.getElementById('setupQuizThumb').src = quiz.cover || 'assets/covers/cover_umum.png';
  document.getElementById('setupQuizTitle').textContent = (quiz.title || 'Kuis Sunda Empire').toUpperCase();
  const validCount = quiz.questions.filter(isQuestionValid).length || quiz.questions.length;
  const hostLabel = (playerName || 'Prabu Quizmaster').toUpperCase();
  document.getElementById('setupQuizMeta').textContent = `◷ ${validCount} SOAL   |   👤 HOST : ${hostLabel}`;

  const timeReadout = document.getElementById('setupTimeReadout');
  if (timeReadout) {
    timeReadout.textContent = hostSetupState.timeLimit === 'SOAL' ? 'SESUAI SOAL' : `${hostSetupState.timeLimit}DTK`;
  }

  document.querySelectorAll('.setup-mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === hostSetupState.mode);
  });
  document.querySelectorAll('#setupTimePills .setup-opt-pill').forEach((pill) => {
    pill.classList.toggle('active', String(pill.dataset.time) === String(hostSetupState.timeLimit));
  });
  const galahSec = Number(hostSetupState.galahSessionTime) || 60;
  const galahSectionEl = document.getElementById('setupGalahSessionSection');
  if (galahSectionEl) {
    galahSectionEl.style.display = hostSetupState.mode === 'Galah Asin' ? '' : 'none';
  }
  const galahReadoutEl = document.getElementById('setupGalahSessionReadout');
  if (galahReadoutEl) {
    galahReadoutEl.textContent = `${galahSec}DTK`;
  }
  document.querySelectorAll('#setupGalahSessionPills .setup-opt-pill').forEach((pill) => {
    pill.classList.toggle('active', Number(pill.dataset.session) === galahSec);
  });
  const galahRounds = Number(hostSetupState.galahRounds) || 2;
  const galahRoundsReadoutEl = document.getElementById('setupGalahRoundsReadout');
  if (galahRoundsReadoutEl) {
    galahRoundsReadoutEl.textContent = `${galahRounds} RONDE (${galahRounds * 2} SESI)`;
  }
  document.querySelectorAll('#setupGalahRoundsPills .setup-opt-pill').forEach((pill) => {
    pill.classList.toggle('active', Number(pill.dataset.rounds) === galahRounds);
  });
  const streakBtn = document.getElementById('setupStreakToggle');
  streakBtn.classList.toggle('on', hostSetupState.streak);
  streakBtn.setAttribute('aria-pressed', String(hostSetupState.streak));

  const shuffleQBtn = document.getElementById('setupShuffleQToggle');
  shuffleQBtn.classList.toggle('on', hostSetupState.shuffleQ);
  shuffleQBtn.setAttribute('aria-pressed', String(hostSetupState.shuffleQ));

  const shuffleOptBtn = document.getElementById('setupShuffleOptToggle');
  shuffleOptBtn.classList.toggle('on', hostSetupState.shuffleOpts);
  shuffleOptBtn.setAttribute('aria-pressed', String(hostSetupState.shuffleOpts));

  const musicBtn = document.getElementById('setupLobbyMusicToggle');
  const musicOn = hostSetupState.lobbyMusic !== false;
  if (musicBtn) {
    musicBtn.classList.toggle('on', musicOn);
    musicBtn.setAttribute('aria-pressed', String(musicOn));
  }
  const musicSelect = document.getElementById('setupLobbyMusicSelect');
  if (musicSelect) {
    musicSelect.value = hostSetupState.lobbyMusicTrack || 'degung';
    musicSelect.disabled = !musicOn;
  }
  const musicPreviewBtn = document.getElementById('setupLobbyMusicPreviewBtn');
  if (musicPreviewBtn) {
    musicPreviewBtn.disabled = !musicOn;
  }
}

function openHostSetupForQuiz(quizId) {
  initAudio();
  playTone(580, 'triangle', 0.05, 0.08);
  hostSetupState.quizId = quizId;
  renderHostSetup();
  showHostSuiteScene(sceneHostSetup, '<strong>Host Game Setup:</strong> Pilih mode permainan dan atur aturan ruang sebelum meluncurkan lobi.');
}

document.getElementById('setupGoKuisBtn').addEventListener('click', openKuisSaya);
document.getElementById('setupBackBtn').addEventListener('click', openKuisSaya);
document.getElementById('setupEditQuizBtn').addEventListener('click', () => openQuizStudio(hostSetupState.quizId));
const setupSettingsToggleBtn = document.getElementById('setupSettingsToggleBtn');
const setupSettingsMenu = document.getElementById('setupSettingsMenu');
const setupQuickEditBtn = document.getElementById('setupQuickEditBtn');
if (setupSettingsToggleBtn && setupSettingsMenu) {
  setupSettingsToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    initAudio();
    playTone(500, 'triangle', 0.04, 0.06);
    const wasOpen = setupSettingsMenu.classList.contains('open');
    closeAllHostPopovers();
    if (!wasOpen) setupSettingsMenu.classList.add('open');
  });
}
if (setupQuickEditBtn) {
  setupQuickEditBtn.addEventListener('click', () => {
    closeAllHostPopovers();
    openQuizStudio(hostSetupState.quizId);
  });
}
const setupHelpBtn = document.getElementById('setupHelpBtn');
if (setupHelpBtn) {
  setupHelpBtn.addEventListener('click', () => {
    initAudio();
    playTone(620, 'triangle', 0.04, 0.06);
    showToast('Langkah 1: Pilih mode Engklek/Galah Asin. Langkah 2: Atur waktu & aturan ruang, lalu klik Luncurkan Lobi!');
  });
}

document.getElementById('setupResetRulesBtn').addEventListener('click', () => {
  closeAllHostPopovers();
  initAudio();
  playTone(460, 'triangle', 0.05, 0.08);
  hostSetupState.mode = 'Engklek';
  hostSetupState.timeLimit = 'SOAL';
  hostSetupState.galahSessionTime = 60;
  hostSetupState.galahRounds = 2;
  hostSetupState.streak = true;
  hostSetupState.shuffleQ = false;
  hostSetupState.shuffleOpts = true;
  hostSetupState.leaderboard = 'AKHIR';
  hostSetupState.lobbyMusic = true;
  hostSetupState.lobbyMusicTrack = 'degung';
  stopLobbyBgm();
  renderHostSetup();
  showToast('Aturan ruang dikembalikan ke bawaan.');
});

document.querySelectorAll('.setup-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    initAudio();
    playTone(620, 'triangle', 0.05, 0.08);
    hostSetupState.mode = btn.dataset.mode;
    renderHostSetup();
  });
});

document.getElementById('setupTimePills').addEventListener('click', (e) => {
  const pill = e.target.closest('.setup-opt-pill');
  if (!pill) return;
  initAudio();
  playTone(540, 'triangle', 0.04, 0.06);
  hostSetupState.timeLimit = pill.dataset.time === 'SOAL' ? 'SOAL' : Number(pill.dataset.time);
  renderHostSetup();
});

const setupGalahSessionPills = document.getElementById('setupGalahSessionPills');
if (setupGalahSessionPills) {
  setupGalahSessionPills.addEventListener('click', (e) => {
    const pill = e.target.closest('.setup-opt-pill');
    if (!pill) return;
    initAudio();
    playTone(540, 'triangle', 0.04, 0.06);
    hostSetupState.galahSessionTime = Number(pill.dataset.session) || 60;
    renderHostSetup();
  });
}

const setupGalahRoundsPills = document.getElementById('setupGalahRoundsPills');
if (setupGalahRoundsPills) {
  setupGalahRoundsPills.addEventListener('click', (e) => {
    const pill = e.target.closest('.setup-opt-pill');
    if (!pill) return;
    initAudio();
    playTone(540, 'triangle', 0.04, 0.06);
    hostSetupState.galahRounds = Number(pill.dataset.rounds) || 2;
    renderHostSetup();
  });
}

[
  ['setupStreakToggle', 'streak'],
  ['setupShuffleQToggle', 'shuffleQ'],
  ['setupShuffleOptToggle', 'shuffleOpts'],
  ['setupLobbyMusicToggle', 'lobbyMusic']
].forEach(([id, key]) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('click', () => {
    initAudio();
    playTone(580, 'triangle', 0.04, 0.06);
    hostSetupState[key] = !hostSetupState[key];
    if (key === 'lobbyMusic' && !hostSetupState.lobbyMusic) stopLobbyBgm();
    renderHostSetup();
  });
});

const setupLobbyMusicSelect = document.getElementById('setupLobbyMusicSelect');
if (setupLobbyMusicSelect) {
  setupLobbyMusicSelect.addEventListener('change', (e) => {
    hostSetupState.lobbyMusicTrack = e.target.value;
    renderHostSetup();
    if (hostSetupState.lobbyMusic !== false && soundEnabled) {
      startLobbyBgm(hostSetupState.lobbyMusicTrack, true);
    }
    const trackLabel = (LOBBY_MUSIC_TRACKS[hostSetupState.lobbyMusicTrack] || {}).label || hostSetupState.lobbyMusicTrack;
    showToast(`Musik ruang tunggu dipilih: ${trackLabel}`);
  });
}

const setupLobbyMusicPreviewBtn = document.getElementById('setupLobbyMusicPreviewBtn');
if (setupLobbyMusicPreviewBtn) {
  setupLobbyMusicPreviewBtn.addEventListener('click', () => {
    if (hostSetupState.lobbyMusic === false) return;
    if (lobbyBgmPreviewing) {
      stopLobbyBgm();
      return;
    }
    if (!soundEnabled) {
      showToast('Aktifkan Suara terlebih dahulu untuk pratinjau musik.', 'warning');
      return;
    }
    startLobbyBgm(hostSetupState.lobbyMusicTrack, true);
  });
}

// --- 4. HUBUNGKAN KE #sceneHost (HALAMAN MULAI PERMAINAN) ---
function syncHostLobbyFromSetup(newPin = true) {
  const quiz = getQuizById(hostSetupState.quizId);
  if (newPin) {
    hostSetupState.pin = String(Math.floor(100000 + Math.random() * 900000));
  }
  const qTotal = quiz.questions.filter(isQuestionValid).length || quiz.questions.length;
  document.getElementById('hostPinBtn').textContent = `PIN: ${hostSetupState.pin}`;
  document.getElementById('hostModeBtn').textContent = `MODE: ${hostSetupState.mode}`;
  document.getElementById('hostBoardQuizTitle').textContent = `(${quiz.title})`;
  document.getElementById('hostStatQuestions').textContent = String(qTotal);
  document.getElementById('hostStatTime').textContent = hostSetupState.timeLimit === 'SOAL' ? 'Sesuai Soal' : `${hostSetupState.timeLimit}s`;
  document.getElementById('hostStatStreak').textContent = hostSetupState.streak ? 'ON' : 'OFF';
  document.getElementById('hostStatLeaderboard').textContent = hostSetupState.leaderboard;
}

let activeHostLobbyPlayers = [];
let activeHostRoomStatus = 'waiting';
let hostHeartbeatTimer = null;
let hostMatchTimer = null;
let hostMatchStartedAt = 0;
let hostMatchEndAt = 0;
let isAutoFinishingHostMatch = false;
let hostKickModeEnabled = false;
let latestHostRoomData = null;
let hostAutoStartRacingSent = false;
let hostCountdownTimers = [];
let hostSpectatorOpen = false;

const HOST_ENGKLEK_TILES = [
  { x: 31.2, y: 40.5, w: 9.2, h: 18.4, cx: 35.80, cy: 52.5 },
  { x: 40.4, y: 32.3, w: 8.5, h: 17.5, cx: 44.65, cy: 43.5 },
  { x: 40.4, y: 49.8, w: 8.5, h: 17.5, cx: 44.65, cy: 61.0 },
  { x: 48.9, y: 40.5, w: 8.2, h: 18.4, cx: 53.00, cy: 52.5 },
  { x: 57.1, y: 32.3, w: 8.1, h: 17.5, cx: 61.15, cy: 43.5 },
  { x: 57.1, y: 49.8, w: 8.1, h: 17.5, cx: 61.15, cy: 61.0 },
  { x: 65.2, y: 40.5, w: 8.7, h: 18.4, cx: 69.55, cy: 52.5 },
  { x: 73.9, y: 32.3, w: 8.6, h: 17.5, cx: 78.20, cy: 43.5 },
  { x: 73.9, y: 49.8, w: 8.6, h: 17.5, cx: 78.20, cy: 61.0 },
  { x: 82.5, y: 32.3, w: 8.5, h: 35.1, cx: 86.20, cy: 52.5 }
];

function clearHostCountdownTimers() {
  hostCountdownTimers.forEach((id) => clearTimeout(id));
  hostCountdownTimers = [];
}

function closeHostSpectatorView() {
  hostSpectatorOpen = false;
  clearHostCountdownTimers();
  const cdEl = document.getElementById('hostCountdownOverlay');
  const specEl = document.getElementById('hostSpectatorView');
  if (cdEl) cdEl.style.display = 'none';
  if (specEl) specEl.style.display = 'none';
}

function openHostSpectatorView() {
  const cdEl = document.getElementById('hostCountdownOverlay');
  const specEl = document.getElementById('hostSpectatorView');
  if (cdEl) cdEl.style.display = 'none';
  if (specEl) specEl.style.display = 'flex';
  hostSpectatorOpen = true;
  renderHostSpectatorView(latestHostRoomData || {
    pin: hostSetupState.pin,
    mode: hostSetupState.mode,
    status: activeHostRoomStatus,
    players: {}
  });
}

function runHostStartCountdownAndSpectate(modeName) {
  clearHostCountdownTimers();
  const cdEl = document.getElementById('hostCountdownOverlay');
  const badgeEl = document.getElementById('hostCountdownModeBadge');
  const numEl = document.getElementById('hostCountdownNum');
  const subEl = document.getElementById('hostCountdownSub');
  if (!cdEl || !numEl) {
    openHostSpectatorView();
    return;
  }
  if (badgeEl) badgeEl.textContent = `MEMULAI ${String(modeName || 'PERMAINAN').toUpperCase()}`;
  if (subEl) subEl.textContent = 'Bersiap memantau pemain di arena secara langsung...';
  cdEl.style.display = 'flex';

  const steps = ['3', '2', '1', 'MULAI!'];
  steps.forEach((txt, idx) => {
    const tid = setTimeout(() => {
      if (!sceneHost || !sceneHost.classList.contains('active')) return;
      numEl.textContent = txt;
      numEl.classList.remove('is-pulse');
      void numEl.offsetWidth;
      numEl.classList.add('is-pulse');
      initAudio();
      if (typeof playCountdownBeep === 'function') playCountdownBeep(txt === 'MULAI!');
      else playTone(txt === 'MULAI!' ? 784 : 523, 'triangle', 0.1, 0.13);
    }, idx * 720);
    hostCountdownTimers.push(tid);
  });

  const doneTid = setTimeout(() => {
    if (!sceneHost || !sceneHost.classList.contains('active')) return;
    openHostSpectatorView();
  }, steps.length * 720 + 250);
  hostCountdownTimers.push(doneTid);
}

function renderHostSpectatorView(room) {
  if (!hostSpectatorOpen) return;
  const specEl = document.getElementById('hostSpectatorView');
  if (!specEl || specEl.style.display === 'none') return;

  const pinEl = document.getElementById('hostSpecPin');
  const modeEl = document.getElementById('hostSpecMode');
  const clockEl = document.getElementById('hostSpecClock');
  const bannerEl = document.getElementById('hostSpecTurnBanner');
  const bgEl = document.getElementById('hostSpecBg');
  const tilesEl = document.getElementById('hostSpecTilesLayer');
  const entitiesEl = document.getElementById('hostSpecEntitiesLayer');
  const centerMsgEl = document.getElementById('hostSpecCenterMsg');
  const miniLbEl = document.getElementById('hostSpecMiniLb');

  const modeStr = String((room && room.mode) || hostSetupState.mode || 'Engklek');
  const isGalah = modeStr.toLowerCase().includes('galah');
  if (pinEl) pinEl.textContent = `PIN: ${(room && room.pin) || hostSetupState.pin}`;
  if (modeEl) modeEl.textContent = isGalah ? 'GALAH ASIN' : 'ENGKLEK';

  if (clockEl) {
    if (hostMatchEndAt > 0) {
      const remSecs = Math.max(0, Math.ceil((hostMatchEndAt - Date.now()) / 1000));
      clockEl.textContent = `${String(Math.floor(remSecs / 60)).padStart(2, '0')}:${String(remSecs % 60).padStart(2, '0')}`;
    } else {
      clockEl.textContent = 'LIVE';
    }
  }

  const playersMap = (room && room.players && typeof room.players === 'object') ? room.players : {};
  const list = Object.values(playersMap).filter(Boolean);
  const sorted = list.slice().sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0));

  if (isGalah) {
    const targetBg = 'assets/halaman3/lapangan-atas.png';
    if (bgEl && bgEl.getAttribute('src') !== targetBg) bgEl.src = targetBg;
    if (tilesEl) tilesEl.innerHTML = '';

    const gs = (room && room.galahState) || {};
    const sess = Number(gs.sessionNum) || 1;
    const totSess = Number(gs.totalSessions) || 4;
    const roundNum = Math.ceil(sess / 2);
    const totRounds = Math.ceil(totSess / 2);
    const sA = Number(gs.teamAScore) || 0;
    const sB = Number(gs.teamBScore) || 0;
    const attTeam = gs.teamAAttacking !== false ? 'TIM A' : 'TIM B';

    if (bannerEl) {
      bannerEl.textContent = gs.matchStarted
        ? `Ronde ${roundNum}/${totRounds} (Sesi ${sess}/${totSess}) • Penyerang: ${attTeam} • TIM A ${sA} vs ${sB} TIM B`
        : `Persiapan Galah Asin • Menunggu pemain menyelesaikan intro...`;
    }

    if (centerMsgEl) {
      if (!gs.matchStarted && list.length > 0) {
        const readyCnt = list.filter((p) => Boolean(p.galahIntroReady)).length;
        centerMsgEl.style.display = 'block';
        centerMsgEl.textContent = `MENUNGGU PEMAIN LAIN (${readyCnt}/${list.length} SIAP DI ARENA)`;
      } else {
        centerMsgEl.style.display = 'none';
      }
    }

    if (entitiesEl) {
      const teamAIds = Array.isArray(gs.teamAIds) ? gs.teamAIds : [];
      entitiesEl.innerHTML = '';
      list.forEach((p, idx) => {
        const isTeamA = teamAIds.length > 0 ? teamAIds.includes(p.id) : (p.team !== 'B');
        const px = typeof p.galahX === 'number' ? p.galahX : (isTeamA ? 21 : 48.34);
        const py = typeof p.galahY === 'number' ? p.galahY : (32 + (idx % 4) * 12);
        const unit = document.createElement('div');
        unit.className = 'host-spec-unit' + ((p.galahStatus === 'caught' || p.galahStatus === 'finished') ? ' is-spectating' : '');
        unit.style.left = px.toFixed(2) + '%';
        unit.style.top = py.toFixed(2) + '%';
        unit.style.zIndex = String(10 + Math.round(py));

        const tag = document.createElement('span');
        tag.className = 'host-spec-unit-tag ' + (isTeamA ? 'is-team-a' : 'is-team-b');
        const stTag = p.galahStatus === 'finished' ? ' [FINISH]' : (p.galahStatus === 'caught' ? ' [SPECTATE]' : '');
        tag.textContent = `${p.name || 'Pemain'} (${isTeamA ? 'A' : 'B'})${stTag}`;

        const img = document.createElement('img');
        img.className = 'host-spec-unit-img';
        img.src = p.avatar || 'assets/characters/char_male.png';
        img.alt = p.name || 'Pemain';

        unit.appendChild(tag);
        unit.appendChild(img);
        entitiesEl.appendChild(unit);
      });
    }
  } else {
    const targetBg = 'assets/backgrounds/bg_engklek_topdown_v2.png';
    if (bgEl && bgEl.getAttribute('src') !== targetBg) bgEl.src = targetBg;

    const gs = (room && room.gameState) || {};
    const order = Array.isArray(gs.turnOrder) ? gs.turnOrder : [];
    const activeTurnPid = (gs.phase === 'racing' && order.length > 0)
      ? order[(Number(gs.turnIndex) || 0) % order.length]
      : null;
    const activePlayer = activeTurnPid ? playersMap[activeTurnPid] : null;

    if (bannerEl) {
      bannerEl.textContent = gs.phase === 'gacuk'
        ? 'FASE LEMPAR GACUK BERSAMA!'
        : (activePlayer ? `⚡ GILIRAN SEKARANG: ${activePlayer.name || 'Pemain'}` : 'Menunggu giliran...');
    }
    if (centerMsgEl) {
      centerMsgEl.style.display = 'none';
    }

    if (tilesEl) {
      const mystery = Array.isArray(gs.mysteryTiles) ? gs.mysteryTiles : [];
      const sawahMap = gs.sawahOwner || {};
      tilesEl.innerHTML = '';
      HOST_ENGKLEK_TILES.forEach((t, idx) => {
        const div = document.createElement('div');
        div.className = 'host-spec-tile' + (mystery.includes(idx) ? ' is-mystery' : '');
        div.style.left = t.x + '%';
        div.style.top = t.y + '%';
        div.style.width = t.w + '%';
        div.style.height = t.h + '%';
        const ownerId = sawahMap[idx];
        const ownerName = ownerId && playersMap[ownerId] ? ` • ${playersMap[ownerId].name}` : '';
        if (ownerId) {
          div.style.background = 'rgba(46, 204, 113, 0.34)';
          div.style.borderColor = '#52d669';
        }
        div.textContent = `${idx + 1}${mystery.includes(idx) ? ' ?' : ''}${ownerName}`;
        tilesEl.appendChild(div);
      });
    }

    if (entitiesEl) {
      entitiesEl.innerHTML = '';
      const slotOffsets = [
        { dx: 0, dy: 0 }, { dx: -2.2, dy: -2.4 }, { dx: 2.2, dy: 2.0 }, { dx: -2.2, dy: 2.0 },
        { dx: 2.2, dy: -2.4 }, { dx: 0, dy: -3.0 }, { dx: 0, dy: 2.6 }, { dx: -2.8, dy: 0 }
      ];
      list.forEach((p, idx) => {
        const tileIdx = Math.max(0, Math.min(HOST_ENGKLEK_TILES.length - 1, Number(p.index) || 0));
        const tile = HOST_ENGKLEK_TILES[tileIdx];
        const off = slotOffsets[idx % slotOffsets.length];
        const isTurn = activeTurnPid && p.id === activeTurnPid;
        const unit = document.createElement('div');
        unit.className = 'host-spec-unit' + (isTurn ? ' is-active-turn' : '');
        unit.style.left = (tile.cx + off.dx).toFixed(2) + '%';
        unit.style.top = (tile.cy + off.dy).toFixed(2) + '%';
        unit.style.zIndex = String(10 + tileIdx + (isTurn ? 20 : 0));

        const tag = document.createElement('span');
        tag.className = 'host-spec-unit-tag';
        tag.textContent = `${isTurn ? '▶ ' : ''}${p.name || 'Pemain'} (${Number(p.score) || 0})`;

        const img = document.createElement('img');
        img.className = 'host-spec-unit-img';
        img.src = p.avatar || 'assets/characters/char_male.png';
        img.alt = p.name || 'Pemain';

        unit.appendChild(tag);
        unit.appendChild(img);
        entitiesEl.appendChild(unit);
      });
    }
  }

  if (miniLbEl) {
    const activeId = (!isGalah && room && room.gameState && room.gameState.turnOrder)
      ? room.gameState.turnOrder[(Number(room.gameState.turnIndex) || 0) % Math.max(1, room.gameState.turnOrder.length)]
      : null;
    miniLbEl.innerHTML = sorted.slice(0, 6).map((p, i) => {
      const isTurn = !isGalah && activeId && p.id === activeId;
      return `<div class="host-spec-lb-row${isTurn ? ' is-turn' : ''}"><span>#${i + 1} ${isTurn ? '▶ ' : ''}${String(p.name || 'Pemain').replace(/[<>&]/g, '')}</span><strong>${Number(p.score) || 0}</strong></div>`;
    }).join('') || '<div class="host-spec-lb-row"><span>Menunggu skor...</span></div>';
  }
}

function stopHostHeartbeat() {
  if (hostHeartbeatTimer) {
    clearInterval(hostHeartbeatTimer);
    hostHeartbeatTimer = null;
  }
  if (hostMatchTimer) {
    clearInterval(hostMatchTimer);
    hostMatchTimer = null;
  }
}

function setHostFirebaseAlert(show) {
  const alertEl = document.getElementById('hostFirebaseAlert');
  const dotEl = document.getElementById('hostWaitDot');
  if (alertEl) alertEl.style.display = show ? 'flex' : 'none';
  if (dotEl) {
    dotEl.classList.toggle('is-error', Boolean(show));
    dotEl.classList.toggle('is-live', !show);
  }
}

function syncHostMatchClockUI() {
  const waitLabelEl = document.getElementById('hostWaitLabel');
  if (!waitLabelEl) return;
  if (activeHostRoomStatus === 'started' && hostMatchEndAt > 0) {
    const remMs = Math.max(0, hostMatchEndAt - Date.now());
    const secs = Math.ceil(remMs / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    waitLabelEl.innerHTML = `SEDANG BERMAIN<br>SISA • ${mm}:${ss}`;
    if (hostSpectatorOpen) {
      renderHostSpectatorView(latestHostRoomData);
    }

    // Pastikan jika ada pemain yang telat melempar Gacuk (>16 detik), Host memulai fase racing bersama-sama
    if (!hostAutoStartRacingSent && latestHostRoomData && latestHostRoomData.gameState && latestHostRoomData.gameState.phase === 'gacuk') {
      const gs = latestHostRoomData.gameState;
      const order = Array.isArray(gs.turnOrder) ? gs.turnOrder : [];
      const playersMap = latestHostRoomData.players || {};
      const allReady = order.length > 0 && order.every((pid) => playersMap[pid] && Number(playersMap[pid].gacukIndex) >= 1);
      const timedOut = hostMatchStartedAt > 0 && (Date.now() - hostMatchStartedAt > 16000);
      if (allReady || timedOut) {
        hostAutoStartRacingSent = true;
        order.forEach((pid) => {
          if (playersMap[pid] && !(Number(playersMap[pid].gacukIndex) >= 1)) {
            window.firebaseClient.patchAnyPlayer(hostSetupState.pin, pid, { gacukIndex: 2 }).catch(() => {});
          }
        });
        window.firebaseClient.patchGameState(hostSetupState.pin, {
          phase: 'racing',
          turnIndex: 0,
          turnSeq: (Number(gs.turnSeq) || 1) + 1,
          turnStartedAt: Date.now()
        }).catch(() => {});
      }
    }

    if (remMs <= 0 && !isAutoFinishingHostMatch) {
      isAutoFinishingHostMatch = true;
      if (typeof window.__finishHostMatchToPodium === 'function') {
        window.__finishHostMatchToPodium();
      }
    }
  } else if (activeHostRoomStatus === 'started' && hostMatchStartedAt) {
    const secs = Math.max(0, Math.floor((Date.now() - hostMatchStartedAt) / 1000));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    waitLabelEl.innerHTML = `SEDANG BERMAIN<br>LIVE • ${mm}:${ss}`;
  } else {
    waitLabelEl.innerHTML = 'Menunggu<br>pemain...';
  }
}

function syncHostLiveControls() {
  const startBtn = document.getElementById('hostStartBtn');
  const boardTitleEl = document.getElementById('hostBoardTitle');
  const minNoteEl = document.getElementById('hostMinNote');
  const isStarted = activeHostRoomStatus === 'started';

  if (startBtn) {
    startBtn.classList.toggle('is-live', isStarted);
    startBtn.textContent = isStarted ? 'AKHIRI & PODIUM' : 'MULAI';
    startBtn.title = isStarted ? 'Akhiri permainan dan tampilkan Podium semua pemain' : 'Mulai Permainan';
  }
  if (boardTitleEl) {
    boardTitleEl.textContent = isStarted ? 'KLASEMEN LIVE PEMAIN' : 'DAFTAR PEMAIN';
  }
  if (minNoteEl) {
    minNoteEl.textContent = hostKickModeEnabled
      ? 'MODE KICK AKTIF • Klik tombol "Kick" merah pada kartu pemain'
      : (isStarted ? 'Skor pemain diperbarui otomatis' : 'Min. 1 pemain • Pemain bebas masuk sebelum MULAI');
  }
  const openSpecBtn = document.getElementById('hostOpenSpectateBtn');
  if (openSpecBtn) {
    openSpecBtn.style.display = isStarted ? 'inline-flex' : 'none';
  }
  syncHostMatchClockUI();
}

function renderHostLobbyPlayers(playersObj) {
  const isStarted = activeHostRoomStatus === 'started';
  const list = playersObj && typeof playersObj === 'object'
    ? Object.values(playersObj).filter(Boolean).sort((a, b) => {
        if (isStarted) return (Number(b.score) || 0) - (Number(a.score) || 0);
        return (a.joinedAt || 0) - (b.joinedAt || 0);
      })
    : [];
  activeHostLobbyPlayers = list;

  const waitEl = document.getElementById('hostWaitCount');
  const connEl = document.getElementById('hostConnectedBtn');
  const hintEl = document.getElementById('hostStartHint');
  if (waitEl) waitEl.textContent = `${list.length}/30`;
  if (connEl) connEl.textContent = `TERHUBUNG: ${list.length}`;
  if (hintEl) {
    const isGalahMode = String(hostSetupState.mode || '').toLowerCase().includes('galah');
    if (isStarted) {
      const doneCount = list.filter((p) => p.finished).length;
      hintEl.textContent = list.length > 0 && doneCount === list.length
        ? 'Semua pemain selesai! Klik AKHIRI & PODIUM'
        : `${doneCount}/${list.length} pemain selesai • Live leaderboard aktif`;
    } else if (isGalahMode) {
      const rounds = Number(hostSetupState.galahRounds) || 2;
      if (list.length < 2) {
        hintEl.textContent = 'Galah Asin butuh minimal 2 pemain (jumlah GENAP)';
      } else if (list.length % 2 !== 0) {
        hintEl.textContent = `${list.length} pemain (Ganjil!) • Tambah 1 pemain lagi agar genap (2 tim)`;
      } else {
        hintEl.textContent = `${list.length} pemain genap! Siap ${list.length / 2} vs ${list.length / 2} (${rounds} Ronde) • Klik MULAI!`;
      }
    } else {
      hintEl.textContent = list.length > 0
        ? `${list.length} pemain siap • Klik MULAI untuk memulai!`
        : 'Menunggu pemain bergabung dengan PIN...';
    }
  }

  const slots = Array.from(document.querySelectorAll('#hostPlayerGrid .host-player-slot'));
  slots.forEach((slot, idx) => {
    const p = list[idx];
    slot.innerHTML = '';
    slot.dataset.playerId = '';
    slot.dataset.playerName = '';
    if (!p) {
      slot.classList.remove('is-occupied');
      slot.title = `Slot Pemain ${idx + 1}`;
      return;
    }
    slot.classList.add('is-occupied');
    slot.dataset.playerId = p.id || '';
    slot.dataset.playerName = p.name || 'Player';
    slot.title = isStarted
      ? `#${idx + 1} ${p.name} • ${p.score || 0} PTS`
      : `${p.name} (Klik untuk keluarkan dari lobi)`;

    if (isStarted) {
      const rankSpan = document.createElement('span');
      rankSpan.className = 'host-slot-rank';
      rankSpan.textContent = `#${idx + 1}`;
      slot.appendChild(rankSpan);
    }

    const img = document.createElement('img');
    img.className = 'host-slot-avatar';
    img.src = p.avatar || 'assets/characters/char_male.png';
    img.alt = p.name || 'Pemain';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'host-slot-name';
    nameSpan.textContent = p.name || 'Player';

    slot.appendChild(img);
    slot.appendChild(nameSpan);

    if (isStarted || (p.score || 0) > 0) {
      const scSpan = document.createElement('span');
      scSpan.className = 'host-slot-score';
      scSpan.textContent = `${p.score || 0}${p.finished ? ' ✓' : ''}`;
      slot.appendChild(scSpan);
    }

    const kickBadge = document.createElement('span');
    kickBadge.className = 'host-slot-kick-btn';
    kickBadge.textContent = 'Kick';
    kickBadge.title = `Keluarkan ${p.name || 'Pemain'} dari ruang`;
    slot.appendChild(kickBadge);
  });
}

async function publishHostRoomToFirebase(preserveExistingRoom = false) {
  if (!window.firebaseClient) return false;
  stopHostHeartbeat();
  if (!preserveExistingRoom) {
    closeHostSpectatorView();
    activeHostRoomStatus = 'waiting';
    hostMatchStartedAt = 0;
    hostMatchEndAt = 0;
  }
  isAutoFinishingHostMatch = false;
  hostAutoStartRacingSent = false;
  latestHostRoomData = null;
  hostKickModeEnabled = false;
  const kickModeBtnEl = document.getElementById('hostKickModeBtn');
  const gridEl = document.getElementById('hostPlayerGrid');
  if (kickModeBtnEl) {
    kickModeBtnEl.classList.remove('is-active');
    kickModeBtnEl.textContent = 'Kelola / Kick: OFF';
    kickModeBtnEl.setAttribute('aria-pressed', 'false');
  }
  if (gridEl) gridEl.classList.remove('is-kick-mode');
  syncHostLiveControls();

  const joinUrlEl = document.getElementById('hostJoinUrl');
  if (joinUrlEl) {
    joinUrlEl.textContent = window.location.host || 'SundaEmpire.com';
  }

  const quiz = getQuizById(hostSetupState.quizId);
  const hostName = (typeof playerName !== 'undefined' && playerName && playerName !== 'Player')
    ? playerName
    : 'Prabu Quizmaster';

  const payload = {
    pin: hostSetupState.pin,
    hostName,
    status: 'waiting',
    mode: hostSetupState.mode,
    quizTitle: quiz ? quiz.title : 'Kuis Sunda Empire',
    quizSnapshot: quiz ? JSON.parse(JSON.stringify(quiz)) : null,
    setup: {
      timeLimit: hostSetupState.timeLimit,
      galahSessionTime: Number(hostSetupState.galahSessionTime) || 60,
      galahRounds: Number(hostSetupState.galahRounds) || 2,
      streak: hostSetupState.streak,
      shuffleQ: hostSetupState.shuffleQ,
      shuffleOpts: hostSetupState.shuffleOpts,
      leaderboard: hostSetupState.leaderboard
    },
    createdAt: Date.now(),
    lastHeartbeatAt: Date.now(),
    players: {}
  };

  try {
    if (!preserveExistingRoom) {
      renderHostLobbyPlayers({});
      await window.firebaseClient.createOrUpdateHostRoom(payload);
    } else {
      await window.firebaseClient.patchRoom(hostSetupState.pin, { lastHeartbeatAt: Date.now() });
    }
    setHostFirebaseAlert(false);
    if (typeof window.firebaseClient.saveActiveSession === 'function') {
      window.firebaseClient.saveActiveSession({
        role: 'host',
        pin: hostSetupState.pin,
        setup: { ...hostSetupState }
      });
    }

    hostHeartbeatTimer = setInterval(() => {
      if (!sceneHost || !sceneHost.classList.contains('active')) return;
      window.firebaseClient.patchRoom(hostSetupState.pin, { lastHeartbeatAt: Date.now() }).catch(() => {});
    }, 15000);

    window.firebaseClient.subscribeRoom(
      hostSetupState.pin,
      (room) => {
        if (!room || !sceneHost || !sceneHost.classList.contains('active')) return;
        latestHostRoomData = room;
        setHostFirebaseAlert(false);
        if (room.status) activeHostRoomStatus = room.status;
        if (room.startedAt) hostMatchStartedAt = room.startedAt;
        if (room.matchEndAt) hostMatchEndAt = Number(room.matchEndAt);
        if (activeHostRoomStatus === 'started' && !hostMatchTimer) {
          hostMatchTimer = setInterval(syncHostMatchClockUI, 1000);
        }
        syncHostLiveControls();
        renderHostLobbyPlayers(room.players || {});
        if (hostSpectatorOpen) renderHostSpectatorView(room);
      },
      (err) => {
        if (err && err.isPermissionDenied) {
          setHostFirebaseAlert(true);
          showToast('Firebase Rules menolak akses! Ubah Rules RTDB di Firebase Console.', 'warning');
        }
      }
    );
    return true;
  } catch (err) {
    if (err && err.isPermissionDenied) {
      setHostFirebaseAlert(true);
      showToast('Firebase Rules masih terkunci (Permission denied). Buka Rules RTDB!', 'warning');
    } else {
      showToast('Gagal terhubung ke Firebase untuk membuka lobi.', 'warning');
    }
    return false;
  }
}

document.getElementById('setupLaunchLobbyBtn').addEventListener('click', async () => {
  initAudio();
  playFanfare();
  window.hasActiveHostSession = true;
  const quiz = getQuizById(hostSetupState.quizId);
  if (quiz) {
    quiz.plays = getQuizPlaysCount(quiz, 0) + 1;
    quiz.updatedAt = Date.now();
    saveQuizLibrary();
  }
  syncHostLobbyFromSetup(true);
  showHostSuiteScene(sceneHost, `<strong>Lobi Host Aktif:</strong> Bagikan PIN <strong>${hostSetupState.pin}</strong> ke pemain untuk join.`);
  if (hostSetupState.lobbyMusic !== false) {
    startLobbyBgm(hostSetupState.lobbyMusicTrack, false);
  }
  const ok = await publishHostRoomToFirebase();
  if (ok) {
    showToast(`Lobi LIVE siap! Bagikan PIN: ${hostSetupState.pin}`, 'success');
  }
});

if (s1HostBtn && sceneKuisSaya) {
  s1HostBtn.addEventListener('click', () => {
    if (isSceneTransitioning) return;
    openKuisSaya();
  });
}

if (sceneHost) {
  sceneHost.querySelectorAll('.host-clickable').forEach((btn) => {
    btn.addEventListener('click', () => {
      initAudio();
      playTone(580, 'square', 0.04, 0.08);
    });
  });

  const hostShareModal = document.getElementById('hostShareModal');
  const hostSharePinText = document.getElementById('hostSharePinText');
  const hostShareUrlInput = document.getElementById('hostShareUrlInput');
  const hostShareCloseBtn = document.getElementById('hostShareCloseBtn');
  const hostShareCopyPinBtn = document.getElementById('hostShareCopyPinBtn');
  const hostShareCopyLinkBtn = document.getElementById('hostShareCopyLinkBtn');
  const hostCopyRulesBtn = document.getElementById('hostCopyRulesBtn');

  if (hostCopyRulesBtn) {
    hostCopyRulesBtn.addEventListener('click', () => {
      const rulesJson = JSON.stringify({
        rules: {
          rooms: {
            $pin: {
              '.read': true,
              '.write': true
            }
          }
        }
      }, null, 2);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(rulesJson).catch(() => {});
      }
      showToast('Rules JSON disalin! Paste ke Firebase Console → Realtime Database → Rules.');
    });
  }

  document.getElementById('hostPinBtn').addEventListener('click', () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(hostSetupState.pin).catch(() => {});
    }
    showToast(`PIN sesi ${hostSetupState.pin} disalin!`);
  });

  const endActiveHostRoom = async (statusName = 'ended') => {
    closeHostSpectatorView();
    stopHostHeartbeat();
    if (window.firebaseClient && typeof window.firebaseClient.clearActiveSession === 'function') {
      window.firebaseClient.clearActiveSession();
    }
    if (window.firebaseClient && hostSetupState.pin) {
      window.firebaseClient.stopListening();
      try {
        await window.firebaseClient.patchRoom(hostSetupState.pin, { status: statusName, endedAt: Date.now() });
      } catch (_) {}
    }
  };

  // Pulihkan sesi Host bila halaman di-refresh saat room masih aktif (waiting / started)
  (async function restoreHostSessionIfAny() {
    if (!window.firebaseClient || typeof window.firebaseClient.loadActiveSession !== 'function') return;
    const saved = window.firebaseClient.loadActiveSession();
    if (!saved || saved.role !== 'host' || !saved.pin) return;
    try {
      const room = await window.firebaseClient.fetchRoom(saved.pin);
      if (!room || (room.status !== 'waiting' && room.status !== 'started')) {
        window.firebaseClient.clearActiveSession();
        return;
      }
      if (saved.setup && typeof saved.setup === 'object') {
        Object.assign(hostSetupState, saved.setup);
      }
      hostSetupState.pin = saved.pin;
      window.hasActiveHostSession = true;
      latestHostRoomData = room;
      activeHostRoomStatus = room.status;
      hostMatchStartedAt = room.startedAt || 0;
      hostMatchEndAt = Number(room.matchEndAt) || 0;
      syncHostLobbyFromSetup(false);
      showHostSuiteScene(sceneHost, `<strong>Sesi Host Dipulihkan:</strong> PIN <strong>${hostSetupState.pin}</strong> aktif.`);
      await publishHostRoomToFirebase(true);
      renderHostLobbyPlayers(room.players || {});
      showToast(`Sesi Host PIN ${hostSetupState.pin} dipulihkan!`, 'success');
    } catch (_) {}
  })();

  const hostExitConfirmModal = document.getElementById('hostExitConfirmModal');
  const hostExitConfirmTitle = document.getElementById('hostExitConfirmTitle');
  const hostExitConfirmDesc = document.getElementById('hostExitConfirmDesc');
  const hostExitConfirmBtn = document.getElementById('hostExitConfirmBtn');
  const hostExitCancelBtn = document.getElementById('hostExitCancelBtn');
  const hostExitCancelXBtn = document.getElementById('hostExitCancelXBtn');
  let pendingHostExitDestination = 'setup'; // 'setup' | 'kuis'

  const openHostExitConfirm = (dest) => {
    pendingHostExitDestination = dest;
    const count = activeHostLobbyPlayers.length;
    if (dest === 'finish') {
      if (hostExitConfirmTitle) hostExitConfirmTitle.textContent = 'Akhiri permainan sebelum waktu habis?';
      if (hostExitConfirmDesc) {
        hostExitConfirmDesc.textContent = `Masih ada waktu tersisa. Jika kamu akhiri sekarang, semua ${count} pemain akan langsung masuk ke halaman Podium bersama.`;
      }
      if (hostExitConfirmBtn) hostExitConfirmBtn.textContent = 'Ya, Akhiri & Buka Podium';
    } else {
      if (hostExitConfirmTitle) {
        hostExitConfirmTitle.textContent = dest === 'kuis'
          ? 'Yakin ingin mengakhiri sesi room?'
          : 'Yakin ingin keluar dari room?';
      }
      if (hostExitConfirmDesc) {
        hostExitConfirmDesc.textContent = count > 0
          ? `Saat ini ada ${count} pemain terhubung di PIN ${hostSetupState.pin}. Jika kamu keluar, room akan ditutup dan seluruh pemain akan terputus.`
          : `Room PIN ${hostSetupState.pin} akan ditutup dan kode PIN ini tidak bisa dipakai join lagi.`;
      }
      if (hostExitConfirmBtn) hostExitConfirmBtn.textContent = 'Ya, Keluar & Tutup Room';
    }
    if (hostExitConfirmModal) hostExitConfirmModal.classList.add('open');
  };

  const closeHostExitConfirm = () => {
    if (hostExitConfirmModal) hostExitConfirmModal.classList.remove('open');
  };

  if (hostExitCancelBtn) hostExitCancelBtn.addEventListener('click', closeHostExitConfirm);
  if (hostExitCancelXBtn) hostExitCancelXBtn.addEventListener('click', closeHostExitConfirm);
  if (hostExitConfirmModal) {
    hostExitConfirmModal.addEventListener('click', (e) => {
      if (e.target === hostExitConfirmModal) closeHostExitConfirm();
    });
  }
  if (hostExitConfirmBtn) {
    hostExitConfirmBtn.addEventListener('click', () => {
      closeHostExitConfirm();
      if (pendingHostExitDestination === 'finish') {
        if (typeof window.__finishHostMatchToPodium === 'function') {
          window.__finishHostMatchToPodium();
        }
        return;
      }
      endActiveHostRoom('ended');
      if (pendingHostExitDestination === 'kuis') {
        openKuisSaya();
        showToast('Sesi lobi diakhiri.');
      } else {
        openHostSetupForQuiz(hostSetupState.quizId);
      }
    });
  }

  document.getElementById('hostExitBtn').addEventListener('click', () => {
    openHostExitConfirm('setup');
  });

  document.getElementById('hostEndBtn').addEventListener('click', () => {
    openHostExitConfirm('kuis');
  });

  // In-Lobby Settings Modal (Pengaturan tanpa keluar dari lobby)
  const hostLobbySettingsModal = document.getElementById('hostLobbySettingsModal');
  const hostLobbySettingsCloseBtn = document.getElementById('hostLobbySettingsCloseBtn');
  const hostLobbySettingsSaveBtn = document.getElementById('hostLobbySettingsSaveBtn');
  const hlsModePills = document.getElementById('hlsModePills');
  const hlsTimePills = document.getElementById('hlsTimePills');
  const hlsGalahSessionGroup = document.getElementById('hlsGalahSessionGroup');
  const hlsGalahSessionPills = document.getElementById('hlsGalahSessionPills');
  const hlsGalahRoundsPills = document.getElementById('hlsGalahRoundsPills');
  const hlsStreakToggle = document.getElementById('hlsStreakToggle');
  const hlsShuffleOptsToggle = document.getElementById('hlsShuffleOptsToggle');
  const hlsMusicToggle = document.getElementById('hlsMusicToggle');
  const hlsMusicSelect = document.getElementById('hlsMusicSelect');

  let hlsDraft = null;

  const renderHlsModal = () => {
    if (!hlsDraft) return;
    const isStarted = activeHostRoomStatus === 'started';
    if (hlsModePills) {
      hlsModePills.querySelectorAll('.setup-opt-pill').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.mode === hlsDraft.mode);
        btn.disabled = isStarted;
      });
    }
    if (hlsTimePills) {
      hlsTimePills.querySelectorAll('.setup-opt-pill').forEach((btn) => {
        btn.classList.toggle('active', String(btn.dataset.time) === String(hlsDraft.timeLimit));
      });
    }
    if (hlsGalahSessionGroup) {
      hlsGalahSessionGroup.style.display = hlsDraft.mode === 'Galah Asin' ? '' : 'none';
    }
    if (hlsGalahSessionPills) {
      hlsGalahSessionPills.querySelectorAll('.setup-opt-pill').forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.session) === (Number(hlsDraft.galahSessionTime) || 60));
        btn.disabled = isStarted;
      });
    }
    if (hlsGalahRoundsPills) {
      hlsGalahRoundsPills.querySelectorAll('.setup-opt-pill').forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.rounds) === (Number(hlsDraft.galahRounds) || 2));
        btn.disabled = isStarted;
      });
    }
    if (hlsStreakToggle) {
      hlsStreakToggle.classList.toggle('on', hlsDraft.streak);
      hlsStreakToggle.setAttribute('aria-pressed', String(hlsDraft.streak));
    }
    if (hlsShuffleOptsToggle) {
      hlsShuffleOptsToggle.classList.toggle('on', hlsDraft.shuffleOpts);
      hlsShuffleOptsToggle.setAttribute('aria-pressed', String(hlsDraft.shuffleOpts));
    }
    if (hlsMusicToggle) {
      hlsMusicToggle.classList.toggle('on', hlsDraft.lobbyMusic);
      hlsMusicToggle.setAttribute('aria-pressed', String(hlsDraft.lobbyMusic));
    }
    if (hlsMusicSelect) {
      hlsMusicSelect.value = hlsDraft.lobbyMusicTrack || 'degung';
      hlsMusicSelect.disabled = !hlsDraft.lobbyMusic;
    }
  };

  const openHostLobbySettings = () => {
    hlsDraft = {
      mode: hostSetupState.mode,
      timeLimit: hostSetupState.timeLimit,
      galahSessionTime: Number(hostSetupState.galahSessionTime) || 60,
      galahRounds: Number(hostSetupState.galahRounds) || 2,
      streak: hostSetupState.streak,
      shuffleOpts: hostSetupState.shuffleOpts,
      lobbyMusic: hostSetupState.lobbyMusic !== false,
      lobbyMusicTrack: hostSetupState.lobbyMusicTrack || 'degung'
    };
    renderHlsModal();
    if (hostLobbySettingsModal) hostLobbySettingsModal.classList.add('open');
  };

  if (hlsModePills) {
    hlsModePills.addEventListener('click', (e) => {
      const btn = e.target.closest('.setup-opt-pill');
      if (!btn || btn.disabled || !hlsDraft) return;
      hlsDraft.mode = btn.dataset.mode;
      renderHlsModal();
    });
  }
  if (hlsTimePills) {
    hlsTimePills.addEventListener('click', (e) => {
      const btn = e.target.closest('.setup-opt-pill');
      if (!btn || !hlsDraft) return;
      hlsDraft.timeLimit = btn.dataset.time === 'SOAL' ? 'SOAL' : Number(btn.dataset.time);
      renderHlsModal();
    });
  }
  if (hlsGalahSessionPills) {
    hlsGalahSessionPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.setup-opt-pill');
      if (!btn || btn.disabled || !hlsDraft) return;
      hlsDraft.galahSessionTime = Number(btn.dataset.session) || 60;
      renderHlsModal();
    });
  }
  if (hlsGalahRoundsPills) {
    hlsGalahRoundsPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.setup-opt-pill');
      if (!btn || btn.disabled || !hlsDraft) return;
      hlsDraft.galahRounds = Number(btn.dataset.rounds) || 2;
      renderHlsModal();
    });
  }
  [
    [hlsStreakToggle, 'streak'],
    [hlsShuffleOptsToggle, 'shuffleOpts'],
    [hlsMusicToggle, 'lobbyMusic']
  ].forEach(([el, key]) => {
    if (!el) return;
    el.addEventListener('click', () => {
      if (!hlsDraft) return;
      hlsDraft[key] = !hlsDraft[key];
      renderHlsModal();
    });
  });
  if (hlsMusicSelect) {
    hlsMusicSelect.addEventListener('change', (e) => {
      if (!hlsDraft) return;
      hlsDraft.lobbyMusicTrack = e.target.value;
    });
  }
  if (hostLobbySettingsCloseBtn && hostLobbySettingsModal) {
    hostLobbySettingsCloseBtn.addEventListener('click', () => hostLobbySettingsModal.classList.remove('open'));
    hostLobbySettingsModal.addEventListener('click', (e) => {
      if (e.target === hostLobbySettingsModal) hostLobbySettingsModal.classList.remove('open');
    });
  }
  if (hostLobbySettingsSaveBtn) {
    hostLobbySettingsSaveBtn.addEventListener('click', async () => {
      if (!hlsDraft) return;
      hostSetupState.mode = hlsDraft.mode;
      hostSetupState.timeLimit = hlsDraft.timeLimit;
      hostSetupState.galahSessionTime = Number(hlsDraft.galahSessionTime) || 60;
      hostSetupState.galahRounds = Number(hlsDraft.galahRounds) || 2;
      hostSetupState.streak = hlsDraft.streak;
      hostSetupState.shuffleOpts = hlsDraft.shuffleOpts;
      hostSetupState.lobbyMusic = hlsDraft.lobbyMusic;
      hostSetupState.lobbyMusicTrack = hlsDraft.lobbyMusicTrack;

      syncHostLobbyFromSetup(false);
      if (hostSetupState.lobbyMusic && soundEnabled) {
        startLobbyBgm(hostSetupState.lobbyMusicTrack, false);
      } else {
        stopLobbyBgm();
      }
      if (hostLobbySettingsModal) hostLobbySettingsModal.classList.remove('open');

      if (window.firebaseClient && hostSetupState.pin) {
        try {
          await window.firebaseClient.patchRoom(hostSetupState.pin, {
            mode: hostSetupState.mode,
            setup: {
              timeLimit: hostSetupState.timeLimit,
              galahSessionTime: Number(hostSetupState.galahSessionTime) || 60,
              galahRounds: Number(hostSetupState.galahRounds) || 2,
              streak: hostSetupState.streak,
              shuffleQ: hostSetupState.shuffleQ,
              shuffleOpts: hostSetupState.shuffleOpts,
              leaderboard: hostSetupState.leaderboard
            }
          });
        } catch (_) {}
      }
      playSuccessChime();
      showToast('Pengaturan room diperbarui tanpa keluar dari lobby!', 'success');
    });
  }

  document.getElementById('hostSettingsBtn').addEventListener('click', openHostLobbySettings);
  const hostModeTopBtn = document.getElementById('hostModeBtn');
  if (hostModeTopBtn) hostModeTopBtn.addEventListener('click', openHostLobbySettings);

  document.getElementById('hostQrBtn').addEventListener('click', () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?pin=${encodeURIComponent(hostSetupState.pin)}`;
    if (hostSharePinText) hostSharePinText.textContent = hostSetupState.pin;
    if (hostShareUrlInput) hostShareUrlInput.value = shareUrl;
    if (hostShareModal) hostShareModal.classList.add('open');
  });

  if (hostShareCloseBtn && hostShareModal) {
    hostShareCloseBtn.addEventListener('click', () => hostShareModal.classList.remove('open'));
    hostShareModal.addEventListener('click', (e) => {
      if (e.target === hostShareModal) hostShareModal.classList.remove('open');
    });
  }
  if (hostShareCopyPinBtn) {
    hostShareCopyPinBtn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(hostSetupState.pin).catch(() => {});
      }
      showToast(`PIN ${hostSetupState.pin} disalin!`);
    });
  }
  if (hostShareCopyLinkBtn && hostShareUrlInput) {
    hostShareCopyLinkBtn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(hostShareUrlInput.value).catch(() => {});
      }
      showToast('Link join langsung disalin!');
    });
  }

  // Kick Confirmation Modal & Shared Match Finish
  const hostKickConfirmModal = document.getElementById('hostKickConfirmModal');
  const hostKickAvatar = document.getElementById('hostKickAvatar');
  const hostKickName = document.getElementById('hostKickName');
  const hostKickCancelBtn = document.getElementById('hostKickCancelBtn');
  const hostKickCloseXBtn = document.getElementById('hostKickCloseXBtn');
  const hostKickConfirmBtn = document.getElementById('hostKickConfirmBtn');
  let pendingKickPlayerId = '';
  let pendingKickPlayerName = '';

  const closeHostKickModal = () => {
    if (hostKickConfirmModal) hostKickConfirmModal.classList.remove('open');
    pendingKickPlayerId = '';
    pendingKickPlayerName = '';
  };

  if (hostKickCancelBtn) hostKickCancelBtn.addEventListener('click', closeHostKickModal);
  if (hostKickCloseXBtn) hostKickCloseXBtn.addEventListener('click', closeHostKickModal);
  if (hostKickConfirmModal) {
    hostKickConfirmModal.addEventListener('click', (e) => {
      if (e.target === hostKickConfirmModal) closeHostKickModal();
    });
  }
  if (hostKickConfirmBtn) {
    hostKickConfirmBtn.addEventListener('click', async () => {
      const pid = pendingKickPlayerId;
      const pname = pendingKickPlayerName || 'Pemain';
      closeHostKickModal();
      if (!pid || !window.firebaseClient || !hostSetupState.pin) return;
      try {
        await window.firebaseClient.kickPlayer(hostSetupState.pin, pid);
        showToast(`"${pname}" dikeluarkan dari lobi.`, 'warning');
      } catch (_) {}
    });
  }

  const hostKickModeBtn = document.getElementById('hostKickModeBtn');
  const hostPlayerGridEl = document.getElementById('hostPlayerGrid');
  if (hostKickModeBtn && hostPlayerGridEl) {
    hostKickModeBtn.addEventListener('click', () => {
      hostKickModeEnabled = !hostKickModeEnabled;
      hostKickModeBtn.classList.toggle('is-active', hostKickModeEnabled);
      hostKickModeBtn.textContent = hostKickModeEnabled ? 'Kelola / Kick: ON' : 'Kelola / Kick: OFF';
      hostKickModeBtn.setAttribute('aria-pressed', String(hostKickModeEnabled));
      hostPlayerGridEl.classList.toggle('is-kick-mode', hostKickModeEnabled);
      syncHostLiveControls();
      showToast(hostKickModeEnabled ? 'Mode Kick aktif: klik tombol Kick merah di kartu pemain.' : 'Mode Kick dimatikan (aman dari salah klik).');
    });
  }

  hostPlayerGridEl.addEventListener('click', (e) => {
    if (!hostKickModeEnabled) return;
    const kickBtn = e.target.closest('.host-slot-kick-btn');
    if (!kickBtn) return;
    const slot = kickBtn.closest('.host-player-slot.is-occupied');
    if (!slot) return;
    const pid = slot.dataset.playerId;
    const pname = slot.dataset.playerName || 'Pemain';
    if (!pid) return;
    const playerObj = activeHostLobbyPlayers.find((p) => p.id === pid);
    pendingKickPlayerId = pid;
    pendingKickPlayerName = pname;
    if (hostKickAvatar) hostKickAvatar.src = (playerObj && playerObj.avatar) || 'assets/characters/char_male.png';
    if (hostKickName) hostKickName.textContent = pname;
    if (hostKickConfirmModal) hostKickConfirmModal.classList.add('open');
  });

  const finishHostMatchToPodium = async () => {
    closeHostSpectatorView();
    const quiz = getQuizById(hostSetupState.quizId);
    await endActiveHostRoom('finished');
    const standings = activeHostLobbyPlayers
      .slice()
      .sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0))
      .map((p) => ({
        name: p.name || 'Player',
        score: Number(p.score) || 0,
        avatar: p.avatar || 'assets/characters/char_male.png',
        isMe: false
      }));
    if (typeof openPodiumScreen === 'function') {
      const qCount = quiz ? quiz.questions.length : 10;
      openPodiumScreen({
        pin: hostSetupState.pin,
        modeLabel: hostSetupState.mode,
        totalQuestions: qCount,
        answeredCount: qCount,
        correctCount: qCount,
        durationText: `${Math.max(1, Math.round((Date.now() - (hostMatchStartedAt || Date.now())) / 60000))} MNT`,
        standings
      });
    }
  };
  window.__finishHostMatchToPodium = finishHostMatchToPodium;

  const hostOpenSpectateBtn = document.getElementById('hostOpenSpectateBtn');
  const hostSpecBackLobbyBtn = document.getElementById('hostSpecBackLobbyBtn');
  const hostSpecFinishBtn = document.getElementById('hostSpecFinishBtn');
  if (hostOpenSpectateBtn) {
    hostOpenSpectateBtn.addEventListener('click', () => openHostSpectatorView());
  }
  if (hostSpecBackLobbyBtn) {
    hostSpecBackLobbyBtn.addEventListener('click', () => closeHostSpectatorView());
  }
  if (hostSpecFinishBtn) {
    hostSpecFinishBtn.addEventListener('click', () => {
      if (hostMatchEndAt > 0 && Date.now() < hostMatchEndAt) {
        openHostExitConfirm('finish');
      } else {
        finishHostMatchToPodium();
      }
    });
  }

  document.getElementById('hostResetBtn').addEventListener('click', async () => {
    renderHostLobbyPlayers({});
    if (window.firebaseClient && hostSetupState.pin) {
      try {
        await window.firebaseClient.clearRoomPlayers(hostSetupState.pin);
      } catch (_) {}
    }
    showToast('Daftar pemain lobi direset.');
  });

  document.getElementById('hostStartBtn').addEventListener('click', async () => {
    const quiz = getQuizById(hostSetupState.quizId);
    if (activeHostRoomStatus === 'started') {
      if (hostMatchEndAt > 0 && Date.now() < hostMatchEndAt) {
        openHostExitConfirm('finish');
        return;
      }
      await finishHostMatchToPodium();
      return;
    }

    if (activeHostLobbyPlayers.length === 0) {
      playErrorBuzz();
      showToast(`Belum ada pemain yang masuk! Bagikan PIN ${hostSetupState.pin} dulu.`, 'warning');
      return;
    }

    const isGalahModeCheck = String(hostSetupState.mode || '').toLowerCase().includes('galah');
    if (isGalahModeCheck && (activeHostLobbyPlayers.length < 2 || activeHostLobbyPlayers.length % 2 !== 0)) {
      playErrorBuzz();
      showToast('Mode Galah Asin hanya bisa dimulai jika jumlah pemain GENAP (min. 2 pemain) agar bisa dibagi 2 tim!', 'warning');
      return;
    }

    if (window.firebaseClient && hostSetupState.pin) {
      try {
        activeHostRoomStatus = 'started';
        isAutoFinishingHostMatch = false;
        hostAutoStartRacingSent = false;
        hostMatchStartedAt = Date.now();
        const isGalahMode = String(hostSetupState.mode || '').toLowerCase().includes('galah');
        const galahSessionSec = Number(hostSetupState.galahSessionTime) || 60;
        const galahRounds = Number(hostSetupState.galahRounds) || 2;
        const galahTotalSessions = galahRounds * 2;
        const matchDurationMs = isGalahMode
          ? (galahSessionSec * galahTotalSessions + 55) * 1000
          : (Number(hostSetupState.gameMinutes) || 2) * 60000;
        const startBufferMs = 9000;
        hostMatchEndAt = hostMatchStartedAt + matchDurationMs + startBufferMs;

        const orderedPlayers = activeHostLobbyPlayers
          .slice()
          .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));

        // Bagi rata 2 tim untuk Galah Asin
        const shuffledForTeams = orderedPlayers.slice();
        for (let i = shuffledForTeams.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffledForTeams[i], shuffledForTeams[j]] = [shuffledForTeams[j], shuffledForTeams[i]];
        }
        const half = Math.floor(shuffledForTeams.length / 2);
        const teamAIds = shuffledForTeams.slice(0, half).map((p) => p.id);
        const teamBIds = shuffledForTeams.slice(half).map((p) => p.id);

        const turnOrder = orderedPlayers.map((p) => p.id);
        const mysteryPool = [2, 3, 4, 5, 6, 7];
        for (let i = mysteryPool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [mysteryPool[i], mysteryPool[j]] = [mysteryPool[j], mysteryPool[i]];
        }
        const mysteryTiles = mysteryPool.slice(0, 2);

        const resetPlayersPatch = {};
        orderedPlayers.forEach((p) => {
          const assignedTeam = teamAIds.includes(p.id) ? 'A' : 'B';
          resetPlayersPatch[p.id] = {
            ...p,
            index: 0,
            gacukIndex: -1,
            score: 0,
            sawah: 0,
            streak: 0,
            onFire: false,
            shield: false,
            doubleNext: false,
            timeCuts: [],
            correctCount: 0,
            answeredCount: 0,
            team: assignedTeam,
            galahIntroReady: false,
            galahStatus: 'active',
            galahLeg: 'goingOut',
            finished: false
          };
        });

        await window.firebaseClient.patchRoom(hostSetupState.pin, {
          status: 'started',
          mode: hostSetupState.mode,
          startedAt: hostMatchStartedAt,
          matchDurationMs,
          matchEndAt: hostMatchEndAt,
          lastHeartbeatAt: hostMatchStartedAt,
          players: resetPlayersPatch,
          galahState: isGalahMode ? {
            matchStarted: false,
            sessionNum: 1,
            totalSessions: galahTotalSessions,
            teamAIds,
            teamBIds,
            teamAAttacking: true,
            teamAScore: 0,
            teamBScore: 0,
            sessionEndAt: hostMatchStartedAt + 14000 + galahSessionSec * 1000
          } : null,
          gameState: {
            phase: 'gacuk',
            turnOrder,
            turnIndex: 0,
            turnSeq: 1,
            turnStartedAt: hostMatchStartedAt,
            mysteryTiles,
            sawahOwner: {},
            lastEvent: {
              id: hostMatchStartedAt,
              text: `Semua ${orderedPlayers.length} pemain masuk Arena! Lempar Gacuk bersama!`,
              color: '#ffd84d'
            }
          }
        });
        syncHostLiveControls();
        if (hostMatchTimer) clearInterval(hostMatchTimer);
        hostMatchTimer = setInterval(syncHostMatchClockUI, 1000);
        playSuccessChime();
        showToast(`Permainan "${quiz.title}" (${hostSetupState.mode}) dimulai serentak untuk ${activeHostLobbyPlayers.length} pemain!`, 'success');
        runHostStartCountdownAndSpectate(hostSetupState.mode);
      } catch (err) {
        activeHostRoomStatus = 'waiting';
        hostMatchEndAt = 0;
        showToast('Gagal memulai sesi di Firebase.', 'warning');
      }
    }
  });
}

