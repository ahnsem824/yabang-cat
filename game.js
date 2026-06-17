// 야방캣 (Yabang Cat) — 게임 로직
// 단일 파일, vanilla JS. 모듈 분리는 함수 단위.
(() => {
  "use strict";

  // ============ Constants ============
  const IMG = {
    butt:  "assets/img/butt.svg",
    glare: "assets/img/glare.svg",
    bite:  "assets/img/bite.svg",
    happy: "assets/img/happy.svg",
  };
  const CAPTION = {
    idle:   "엉덩이를 노려보세요...",
    threat: "⚠️ 가만히! 클릭하지 마세요!",
    fever:  "✨ 행복해요! 보너스!",
    bite:   "🦷 으아악!",
  };
  const STORAGE_KEYS = {
    player: "yabang_cat_player",
    ranking: "yabang_cat_ranking",
  };
  const RANKING_MAX = 10;
  const FEVER_BONUS = 10;
  const THREAT_MS = 1200;
  const FEVER_MS = 1000;
  const BITE_GAMEOVER_DELAY = 700; // 확대 애니메이션 후 게임오버 패널

  // ============ State ============
  const state = {
    screen: "start",        // "start" | "game" | "gameover"
    playerName: "",
    score: 0,
    currentImage: "butt",   // butt | glare | bite | happy
    threatActive: false,    // 노려봄 상태에서 클릭 받을 수 있는지
    tickTimer: null,
    threatTimer: null,
    feverTimer: null,
    difficultyLevel: 0,     // 0~3
  };

  // ============ DOM cache ============
  const $ = (id) => document.getElementById(id);
  const dom = {
    screens: {
      start: $("start-screen"),
      game: $("game-screen"),
      gameover: $("gameover-screen"),
    },
    profileForm: $("profile-form"),
    nameInput: $("player-name"),
    startBtn: $("start-btn"),
    showRankingFromStart: $("show-ranking-from-start"),
    hudName: $("hud-name"),
    hudScore: $("hud-score"),
    stage: $("stage"),
    catImg: $("cat-img"),
    hitzone: $("hitzone"),
    feverToast: $("fever-toast"),
    caption: $("state-caption"),
    finalScore: $("final-score"),
    newRecordLabel: $("new-record-label"),
    retryBtn: $("retry-btn"),
    backToStartBtn: $("back-to-start-btn"),
    showRankingFromGameover: $("show-ranking-from-gameover"),
    rankingModal: $("ranking-modal"),
    rankingList: $("ranking-list"),
    rankingEmpty: $("ranking-empty"),
    closeRankingBtn: $("close-ranking-btn"),
  };

  // ============ Storage (with in-memory fallback) ============
  let memoryStore = {};
  const storage = {
    get(key) {
      try {
        const v = localStorage.getItem(key);
        return v ? JSON.parse(v) : null;
      } catch {
        return memoryStore[key] ?? null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        memoryStore[key] = value;
      }
    },
  };

  // ============ Screen routing ============
  function showScreen(name) {
    state.screen = name;
    Object.entries(dom.screens).forEach(([key, el]) => {
      el.classList.toggle("active", key === name);
    });
  }

  // ============ Image / stage transitions ============
  function setImage(kind) {
    state.currentImage = kind;
    dom.catImg.src = IMG[kind];
    dom.stage.dataset.state =
      kind === "butt"  ? "idle"   :
      kind === "glare" ? "threat" :
      kind === "happy" ? "fever"  :
      kind === "bite"  ? "bite"   : "idle";
    dom.caption.textContent =
      kind === "butt"  ? CAPTION.idle   :
      kind === "glare" ? CAPTION.threat :
      kind === "happy" ? CAPTION.fever  :
      kind === "bite"  ? CAPTION.bite   : "";
  }

  // ============ Score ============
  function addScore(n) {
    state.score += n;
    dom.hudScore.textContent = state.score;
    dom.hudScore.classList.remove("pop");
    // reflow → restart animation
    void dom.hudScore.offsetWidth;
    dom.hudScore.classList.add("pop");

    // 난이도 조정
    const lvl =
      state.score >= 100 ? 3 :
      state.score >= 60  ? 2 :
      state.score >= 30  ? 1 : 0;
    if (lvl !== state.difficultyLevel) {
      state.difficultyLevel = lvl;
    }
  }

  function pulseCat() {
    dom.catImg.classList.remove("pulse");
    void dom.catImg.offsetWidth;
    dom.catImg.classList.add("pulse");
  }

  // ============ Tick loop (랜덤 상태 전환) ============
  function tickInterval() {
    // 난이도가 높아질수록 주기 짧아짐. 1500~3000ms 기본 → 최저 700~1500ms
    const base = [
      [1500, 3000], // lvl 0
      [1200, 2400], // lvl 1
      [1000, 2000], // lvl 2
      [700, 1500],  // lvl 3
    ][state.difficultyLevel];
    return base[0] + Math.random() * (base[1] - base[0]);
  }

  function scheduleNextTick() {
    clearTimeout(state.tickTimer);
    state.tickTimer = setTimeout(handleTick, tickInterval());
  }

  function handleTick() {
    if (state.screen !== "game") return;
    // 위협이나 피버 중에는 새 이벤트 트리거 X
    if (state.currentImage !== "butt") {
      scheduleNextTick();
      return;
    }
    const r = Math.random();
    if (r < 0.20) triggerThreat();
    else if (r < 0.30) triggerFever();
    else scheduleNextTick(); // 유지
  }

  function triggerThreat() {
    setImage("glare");
    state.threatActive = true;
    clearTimeout(state.threatTimer);
    state.threatTimer = setTimeout(() => {
      // 클릭 없이 지나가면 안전
      state.threatActive = false;
      setImage("butt");
      scheduleNextTick();
    }, THREAT_MS);
  }

  function triggerFever() {
    setImage("happy");
    addScore(FEVER_BONUS);
    showFeverToast(`+${FEVER_BONUS} FEVER!`);
    dom.catImg.classList.remove("fever-glow");
    void dom.catImg.offsetWidth;
    dom.catImg.classList.add("fever-glow");
    clearTimeout(state.feverTimer);
    state.feverTimer = setTimeout(() => {
      setImage("butt");
      scheduleNextTick();
    }, FEVER_MS);
  }

  function showFeverToast(text) {
    dom.feverToast.textContent = text;
    dom.feverToast.classList.remove("show");
    void dom.feverToast.offsetWidth;
    dom.feverToast.classList.add("show");
  }

  // ============ Click handling ============
  function onHitzoneClick(e) {
    e.preventDefault();
    if (state.screen !== "game") return;

    if (state.currentImage === "butt") {
      // 정상 클릭: 점수 +1
      addScore(1);
      pulseCat();
      return;
    }
    if (state.currentImage === "glare" && state.threatActive) {
      // 위협 상태에서 클릭 = 게임 오버
      gameOver();
      return;
    }
    // 피버/물기 중에는 hit-zone CSS로 차단됨
  }

  // ============ Game over ============
  function gameOver() {
    // 모든 타이머 정지
    state.threatActive = false;
    clearTimeout(state.tickTimer);
    clearTimeout(state.threatTimer);
    clearTimeout(state.feverTimer);

    setImage("bite");
    dom.catImg.classList.add("bite-zoom");

    setTimeout(() => {
      dom.catImg.classList.remove("bite-zoom");

      // 점수 저장 + 신기록 판정
      const isNewRecord = saveScore(state.playerName, state.score);
      dom.finalScore.textContent = state.score;
      dom.newRecordLabel.classList.toggle("hidden", !isNewRecord);

      showScreen("gameover");
    }, BITE_GAMEOVER_DELAY);
  }

  // ============ Ranking ============
  function loadRanking() {
    const list = storage.get(STORAGE_KEYS.ranking);
    return Array.isArray(list) ? list : [];
  }

  function saveScore(name, score) {
    if (!name || score <= 0) return false;
    const list = loadRanking();
    const prevTop = list.length > 0 ? list[0].score : 0;
    const newEntry = {
      name,
      score,
      date: new Date().toISOString().slice(0, 10),
    };
    list.push(newEntry);
    list.sort((a, b) => b.score - a.score);
    const trimmed = list.slice(0, RANKING_MAX);
    storage.set(STORAGE_KEYS.ranking, trimmed);
    // 신기록 = 직전 1위 점수를 초과
    return score > prevTop;
  }

  function renderRanking() {
    const list = loadRanking();
    dom.rankingList.innerHTML = "";
    if (list.length === 0) {
      dom.rankingEmpty.classList.remove("hidden");
      return;
    }
    dom.rankingEmpty.classList.add("hidden");
    list.forEach((entry) => {
      const li = document.createElement("li");
      const nameEl = document.createElement("span");
      nameEl.className = "rank-name";
      nameEl.textContent = entry.name;
      const scoreEl = document.createElement("span");
      scoreEl.className = "rank-score";
      scoreEl.textContent = entry.score;
      li.appendChild(nameEl);
      li.appendChild(scoreEl);
      dom.rankingList.appendChild(li);
    });
  }

  function openRanking() {
    renderRanking();
    dom.rankingModal.hidden = false;
  }
  function closeRanking() {
    dom.rankingModal.hidden = true;
  }

  // ============ Game lifecycle ============
  function startGame() {
    state.score = 0;
    state.currentImage = "butt";
    state.threatActive = false;
    state.difficultyLevel = 0;
    dom.hudName.textContent = state.playerName;
    dom.hudScore.textContent = "0";
    setImage("butt");
    showScreen("game");
    scheduleNextTick();
  }

  function resetGame() {
    clearTimeout(state.tickTimer);
    clearTimeout(state.threatTimer);
    clearTimeout(state.feverTimer);
  }

  // ============ Event wiring ============
  function init() {
    // 저장된 이름 자동 채움
    const savedProfile = storage.get(STORAGE_KEYS.player);
    if (savedProfile?.name) {
      dom.nameInput.value = savedProfile.name;
      dom.startBtn.disabled = false;
    }

    // 이름 입력 → 시작 버튼 활성
    dom.nameInput.addEventListener("input", () => {
      const trimmed = dom.nameInput.value.trim();
      dom.startBtn.disabled = trimmed.length === 0;
    });

    // 시작 버튼
    dom.profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = dom.nameInput.value.trim();
      if (!name) return;
      state.playerName = name;
      storage.set(STORAGE_KEYS.player, { name });
      startGame();
    });

    // hit-zone 클릭 (pointerdown = 터치+마우스 통합)
    dom.hitzone.addEventListener("pointerdown", onHitzoneClick);

    // 다시하기
    dom.retryBtn.addEventListener("click", () => {
      resetGame();
      startGame();
    });

    // 시작 화면으로
    dom.backToStartBtn.addEventListener("click", () => {
      resetGame();
      showScreen("start");
    });

    // 랭킹 보기 (시작화면)
    dom.showRankingFromStart.addEventListener("click", openRanking);
    // 랭킹 보기 (게임오버)
    dom.showRankingFromGameover.addEventListener("click", openRanking);
    // 랭킹 닫기
    dom.closeRankingBtn.addEventListener("click", closeRanking);
    // 모달 바깥 클릭 시 닫기
    dom.rankingModal.addEventListener("click", (e) => {
      if (e.target === dom.rankingModal) closeRanking();
    });

    // 초기 화면
    showScreen("start");
  }

  // ============ Boot ============
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
