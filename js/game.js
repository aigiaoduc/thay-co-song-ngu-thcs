"use strict";
/* Trò chơi Bắn cá mập — cải biên "Tập Đánh Từ Tiếng Anh Dưới Biển" của thầy Trần Hồng Quân.
   Bộ câu cài sẵn sinh tự động từ data/content.json (DATA) nên luôn khớp nội dung app:
   hải trình chung 9 đảo, thuật ngữ/câu dạy theo môn+khối, bài sắp dạy theo hồ sơ,
   ôn câu chưa thuộc theo tiến độ. Chơi game KHÔNG tự đổi trạng thái đã thuộc. */

const GAME_KEY = "tcsn-game-v1";
const GAME_ROUND = 12; /* số cá mỗi lượt */
const DIFFS = {
  easy:   { label: "Dễ",     max: 1, speed: 30, hearts: 5, gap: 2600 },
  normal: { label: "Thường", max: 2, speed: 44, hearts: 3, gap: 1900 },
  hard:   { label: "Khó",    max: 3, speed: 60, hearts: 3, gap: 1300 }
};
let gameStore = (() => {
  try { return Object.assign({ best: {}, plays: 0, sound: true, custom: "", diff: "normal" },
    JSON.parse(localStorage.getItem(GAME_KEY) || "{}")); }
  catch (e) { return { best: {}, plays: 0, sound: true, custom: "", diff: "normal" }; }
})();
function saveGameStore() { try { localStorage.setItem(GAME_KEY, JSON.stringify(gameStore)); } catch (e) {} }

/* ---------- Sinh bộ câu từ nội dung app ---------- */
function gameNorm(s) {
  return String(s || "").toLowerCase().replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
}
/* Câu dài rút thành cụm khóa vừa sức gõ: cắt ở mệnh đề phụ, tối đa 8 từ */
function keyPhrase(en) {
  let t = String(en || "").replace(/\s+/g, " ").trim();
  const words = t.split(" ");
  if (words.length <= 8) return t.replace(/[.!?]+$/, "");
  const cut = t.search(/,| which | that | when | because | with the | with a /i);
  if (cut > 12) t = t.slice(0, cut);
  const w = t.split(" ");
  if (w.length > 8) t = w.slice(0, 8).join(" ");
  return t.replace(/[,.!?]+$/, "");
}
function mkItem(x, kind, where, href) {
  const full = x.speak || x.en;
  return { id: x.id, en: full, type: keyPhrase(full), vi: x.vi || "", kind, where, href };
}
function branchItems(slug, grade, kind) {
  const b = (DATA.branches || []).find((x) => x.slug === slug);
  if (!b) return [];
  const out = [];
  b.lessons.filter((l) => !grade || l.grade === Number(grade)).forEach((l) => {
    const list = kind === "term" ? l.terms : l.sentences;
    list.forEach((x) => out.push(mkItem(x, kind, `${b.name} khối ${l.grade} · ${l.topic}`, "#/" + lessonAnchor(b, l))));
  });
  return out;
}
function commonItems(partId) {
  const out = [];
  DATA.lessons.filter((l) => !partId || l.partId === Number(partId)).forEach((l) =>
    l.sentences.forEach((x) => out.push(mkItem(x, "sentence", l.title, "#/bai-phan-" + l.partId))));
  return out;
}
function reviewItems() {
  const out = [];
  DATA.lessons.forEach((l) => l.sentences.forEach((x) => {
    if (stateOf(x.id) === 1) out.push(mkItem(x, "sentence", l.title, "#/bai-phan-" + l.partId));
  }));
  (DATA.branches || []).forEach((b) => b.lessons.forEach((l) => {
    [...l.terms.map((x) => [x, "term"]), ...l.sentences.map((x) => [x, "sentence"])].forEach(([x, kind]) => {
      if (stateOf(x.id) === 1) out.push(mkItem(x, kind, `${b.name} khối ${l.grade} · ${l.topic}`, "#/" + lessonAnchor(b, l)));
    });
  }));
  return out;
}
function dedupeItems(items) {
  const seen = new Set(), out = [];
  items.forEach((it) => {
    const k = gameNorm(it.type);
    if (k.length >= 2 && !seen.has(k)) { seen.add(k); out.push(it); }
  });
  return out;
}
/* Bộ đang chọn -> {key,label,items,href} */
function currentSet() {
  const type = gameUI.type;
  if (type === "hai-trinh") {
    const part = gameUI.part;
    const label = part ? `Hải trình chung · Đảo ${part}` : "Hải trình chung · Cả 9 đảo";
    return { key: "hai-trinh-" + (part || "all"), label, items: dedupeItems(commonItems(part)),
      href: part ? "#/bai-phan-" + part : "#/phan-chung" };
  }
  if (type === "thuat-ngu" || type === "cau-day") {
    const kind = type === "thuat-ngu" ? "term" : "sentence";
    const b = (DATA.branches || []).find((x) => x.slug === gameUI.subject);
    const label = `${kind === "term" ? "Thuật ngữ" : "Câu dạy"} ${b ? b.name : ""} khối ${gameUI.grade}`;
    return { key: `${type}-${gameUI.subject}-${gameUI.grade}`, label,
      items: dedupeItems(branchItems(gameUI.subject, gameUI.grade, kind)), href: "#/quan-dao-" + gameUI.subject };
  }
  if (type === "bai-sap-day") {
    const slug = store.profile.subject, grade = store.profile.grade;
    const b = (DATA.branches || []).find((x) => x.slug === slug);
    if (!b) return { key: "bai-sap-day", label: "Bài sắp dạy của tôi", items: [], href: "#/lo-trinh",
      empty: "Thầy cô chưa chọn môn đang dạy trong hồ sơ. Bấm Đăng nhập ở menu để chọn môn và khối, bộ này sẽ tự lấy đúng bài sắp dạy." };
    const items = dedupeItems([...branchItems(slug, grade, "term"), ...branchItems(slug, grade, "sentence")]);
    return { key: `bai-sap-day-${slug}-${grade}`, label: `Bài sắp dạy · ${b.name}${grade ? " khối " + grade : ""}`,
      items, href: "#/quan-dao-" + slug };
  }
  if (type === "on-chua-thuoc") {
    return { key: "on-chua-thuoc", label: "Ôn câu chưa thuộc", items: dedupeItems(reviewItems()), href: "#/lo-trinh",
      empty: "Chưa có câu nào đang học dở. Thầy cô học một bài trước, câu chưa thuộc sẽ vào bộ này để ôn bằng trò chơi." };
  }
  /* bộ tự nhập (phụ) */
  const items = gameStore.custom.split("\n").map((line) => line.trim()).filter(Boolean).map((line, i) => {
    const [en, vi] = line.split("|").map((s) => (s || "").trim());
    return { id: "custom-" + i, en, type: keyPhrase(en), vi: vi || "", kind: "custom", where: "Bộ tự nhập", href: "#/tro-choi" };
  });
  return { key: "tu-nhap", label: "Bộ tự nhập của thầy cô", items: dedupeItems(items), href: "#/tro-choi",
    empty: "Thầy cô dán mỗi dòng một từ hoặc câu tiếng Anh (thêm | nghĩa tiếng Việt nếu muốn) rồi bấm Lưu bộ." };
}

/* ---------- Giao diện chọn bộ ---------- */
const gameUI = { type: "bai-sap-day", part: "", subject: "", grade: 6, ready: false, tracked: false };
function initGamePage() {
  if (!DATA) return;
  /* Nạp sẵn font tự host cho chữ vẽ trên canvas (bảng từ, nhãn Mục tiêu) đúng dấu tiếng Việt */
  if (document.fonts && document.fonts.load) {
    document.fonts.load("800 34px 'Be Vietnam Pro'", "Mục tiêu ệ ộ");
    document.fonts.load("900 40px 'Be Vietnam Pro'", "Đúng rồi ệ");
  }
  if (!gameUI.tracked) { trackUsage("mo-tro-choi", "Mở trò chơi bắn cá mập"); gameUI.tracked = true; }
  const box = $("#gameBox");
  if (!box) return;
  if (!gameUI.subject) gameUI.subject = store.profile.subject || (DATA.branches[0] && DATA.branches[0].slug) || "";
  if (store.profile.grade) gameUI.grade = Number(store.profile.grade);
  if (!store.profile.subject) gameUI.type = "hai-trinh";
  if (!gameUI.ready) { buildGameUI(box); gameUI.ready = true; }
  refreshSetInfo();
}
function buildGameUI(box) {
  const subjects = DATA.branches.map((b) =>
    `<option value="${b.slug}">${esc(b.name)}</option>`).join("");
  box.innerHTML = `
  <div class="game-pick panel">
    <div class="game-cover"><img src="assets/tro-choi/bia-tro-choi.webp" alt="Thợ lặn bắn bong bóng cá mập mang bảng chữ tiếng Anh">
      <div class="game-cover-text"><h3>Bắn cá mập · Đánh từ dưới biển</h3>
      <p>Cá mập bơi tới mang bảng chữ. Gõ đúng từ hoặc cụm câu để thợ lặn bắn bong bóng hạ cá, đừng để cá cắn mất tim!</p></div>
    </div>
    <p class="game-step"><strong>Bước 1 · Chọn bộ câu cài sẵn</strong> <span>(sinh từ đúng nội dung app, thầy cô không phải tự cài)</span></p>
    <div class="game-set-grid" role="group" aria-label="Chọn bộ câu">
      ${[["bai-sap-day", "Bài sắp dạy của tôi", "Theo môn + khối trong hồ sơ"],
         ["hai-trinh", "Hải trình chung", "Câu dùng trong mọi tiết học"],
         ["thuat-ngu", "Thuật ngữ theo môn", "Từ khóa của môn + khối"],
         ["cau-day", "Câu dạy theo môn", "Cụm câu lệnh trên lớp"],
         ["on-chua-thuoc", "Ôn câu chưa thuộc", "Từ tiến độ học của thầy cô"],
         ["tu-nhap", "Bộ tự nhập", "Tùy chọn phụ, tự dán từ"]].map(([v, t, d]) =>
        `<button type="button" class="game-set" data-set="${v}"><strong>${t}</strong><small>${d}</small></button>`).join("")}
    </div>
    <div class="game-opts">
      <label id="gamePartWrap" hidden>Đảo <select id="gamePart">
        <option value="">Cả 9 đảo</option>
        ${DATA.parts.map((p) => `<option value="${p.id}">Đảo ${p.id} · ${esc(p.title)}</option>`).join("")}
      </select></label>
      <label id="gameSubjectWrap" hidden>Môn <select id="gameSubject">${subjects}</select></label>
      <label id="gameGradeWrap" hidden>Khối <select id="gameGrade">
        ${[6, 7, 8, 9].map((g) => `<option value="${g}">Khối ${g}</option>`).join("")}
      </select></label>
    </div>
    <div id="gameCustomWrap" hidden>
      <label class="field">Mỗi dòng một từ/câu, thêm | nghĩa nếu muốn
        <textarea id="gameCustom" rows="4" placeholder="fraction | phân số&#10;Open your books | Mở sách ra"></textarea></label>
      <button type="button" class="chip-btn" id="gameCustomSave">Lưu bộ tự nhập</button>
    </div>
    <p class="game-set-info" id="gameSetInfo" aria-live="polite"></p>
    <p class="game-step"><strong>Bước 2 · Chọn độ khó</strong></p>
    <div class="game-diff" role="group" aria-label="Độ khó">
      ${Object.entries(DIFFS).map(([v, d]) =>
        `<button type="button" class="game-diff-btn" data-diff="${v}">${d.label}<small>${d.max} cá · ${d.hearts} tim</small></button>`).join("")}
    </div>
    <div class="btn-row game-start-row">
      <button type="button" class="btn btn-primary" id="gameStart">Bắt đầu chơi</button>
      <button type="button" class="chip-btn" id="gameSound">${gameStore.sound ? "Âm thanh: Bật" : "Âm thanh: Tắt"}</button>
      <span class="panel-note" id="gameBest"></span>
    </div>
    <p class="panel-note">Mỗi lượt ${GAME_ROUND} cá. Gõ đúng từng ký tự, sai nhẹ không phạt nặng. Chơi xong có màn ôn nghĩa tiếng Việt. Điểm cao nhất lưu trên máy này; chơi game không tự đánh dấu đã thuộc, cá chưa kịp sẽ tự vào hàng đợi ôn của lộ trình ngày mai.</p>
  </div>
  <div class="game-stage-wrap" id="gameStageWrap" hidden>
    <div class="game-hud">
      <span id="gameHudSet"></span>
      <span>Điểm <strong id="gameScore">0</strong></span>
      <span>Chuỗi đúng <strong id="gameStreak">0</strong></span>
      <span id="gameHearts" aria-label="Số tim còn lại"></span>
      <span id="gameLeft"></span>
      <button type="button" class="chip-btn" id="gamePause">Tạm dừng</button>
      <button type="button" class="chip-btn" id="gameQuit">Thoát lượt</button>
    </div>
    <div class="game-stage"><canvas id="gameCanvas" width="1280" height="720"></canvas>
      <div class="game-overlay" id="gameOverlay" hidden></div>
    </div>
    <label class="game-type-label" for="gameInput">Gõ chữ trên bảng của cá mục tiêu</label>
    <input id="gameInput" class="game-input" type="text" autocomplete="off" autocapitalize="none"
      autocorrect="off" spellcheck="false" placeholder="Gõ tại đây…" aria-label="Ô gõ từ tiếng Anh">
    <p class="game-feedback" id="gameFeedback" aria-live="polite"></p>
  </div>
  <div id="gameResult"></div>`;

  box.querySelectorAll(".game-set").forEach((btn) => btn.addEventListener("click", () => {
    gameUI.type = btn.dataset.set; refreshSetInfo();
  }));
  $("#gamePart").addEventListener("change", (e) => { gameUI.part = e.target.value; refreshSetInfo(); });
  $("#gameSubject").addEventListener("change", (e) => { gameUI.subject = e.target.value; refreshSetInfo(); });
  $("#gameGrade").addEventListener("change", (e) => { gameUI.grade = Number(e.target.value); refreshSetInfo(); });
  $("#gameCustom").value = gameStore.custom || "";
  $("#gameCustomSave").addEventListener("click", () => {
    gameStore.custom = $("#gameCustom").value; saveGameStore(); refreshSetInfo();
  });
  box.querySelectorAll(".game-diff-btn").forEach((btn) => btn.addEventListener("click", () => {
    gameStore.diff = btn.dataset.diff; saveGameStore(); refreshSetInfo();
  }));
  $("#gameSound").addEventListener("click", (e) => {
    gameStore.sound = !gameStore.sound; saveGameStore();
    e.target.textContent = gameStore.sound ? "Âm thanh: Bật" : "Âm thanh: Tắt";
  });
  $("#gameStart").addEventListener("click", () => startGame());
  $("#gamePause").addEventListener("click", togglePause);
  $("#gameQuit").addEventListener("click", () => endGame(true));
  $("#gameInput").addEventListener("input", onType);
  $("#gameInput").addEventListener("keydown", (e) => {
    if (e.key === "Escape") togglePause();
  });
}
function refreshSetInfo() {
  if (!gameUI.ready) return;
  document.querySelectorAll(".game-set").forEach((b) =>
    b.classList.toggle("is-on", b.dataset.set === gameUI.type));
  document.querySelectorAll(".game-diff-btn").forEach((b) =>
    b.classList.toggle("is-on", b.dataset.diff === gameStore.diff));
  $("#gamePartWrap").hidden = gameUI.type !== "hai-trinh";
  const needSubject = gameUI.type === "thuat-ngu" || gameUI.type === "cau-day";
  $("#gameSubjectWrap").hidden = !needSubject;
  $("#gameGradeWrap").hidden = !needSubject;
  $("#gameCustomWrap").hidden = gameUI.type !== "tu-nhap";
  if (needSubject) { $("#gameSubject").value = gameUI.subject; $("#gameGrade").value = String(gameUI.grade); }
  const set = currentSet();
  const info = $("#gameSetInfo");
  info.textContent = set.items.length
    ? `Bộ “${set.label}” có ${set.items.length} từ/câu cài sẵn. Mỗi lượt chơi ${Math.min(GAME_ROUND, set.items.length)} cá, xáo trộn ngẫu nhiên.`
    : (set.empty || "Bộ này chưa có từ/câu nào.");
  $("#gameStart").disabled = !set.items.length;
  const best = gameStore.best[set.key];
  $("#gameBest").textContent = best ? `Điểm cao nhất của bộ này: ${best}` : "";
}

/* ---------- Âm thanh tổng hợp ---------- */
let audioCtx = null;
function beep(freq, dur, type, vol, slideTo) {
  if (!gameStore.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.12, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}
const sfx = {
  type: () => beep(660, 0.05, "sine", 0.05),
  wrong: () => beep(180, 0.12, "triangle", 0.08, 140),
  shoot: () => beep(420, 0.18, "sine", 0.1, 980),
  hit: () => { beep(880, 0.14, "sine", 0.12, 1320); setTimeout(() => beep(1174, 0.16, "sine", 0.1), 70); },
  bite: () => beep(220, 0.3, "sawtooth", 0.09, 90),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.22, "sine", 0.11), i * 120)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => beep(f, 0.25, "triangle", 0.1), i * 150))
};

/* ---------- Engine ---------- */
const G = { running: false, paused: false, raf: 0, last: 0, sharks: [], bubbles: [], floats: [],
  queue: [], set: null, diff: null, score: 0, streak: 0, bestStreak: 0, hearts: 3,
  hit: [], missed: [], mistakes: 0, spawnAt: 0, diverY: 360, diverFrame: 0, diverT: 0,
  shootT: 0, hurtT: 0, typed: "", imgs: {}, loaded: false, ended: false };
function loadGameImages(cb) {
  if (G.loaded) return cb();
  const names = { bg: "assets/tro-choi/nen-bien.webp", diver: "assets/tro-choi/tho-lan.webp", shark: "assets/tro-choi/ca-map.webp" };
  let left = Object.keys(names).length;
  Object.entries(names).forEach(([k, src]) => {
    const im = new Image();
    im.onload = im.onerror = () => { G.imgs[k] = im; if (--left === 0) { G.loaded = true; cb(); } };
    im.src = src;
  });
}
function shuffle(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function startGame(itemsOverride, setOverride) {
  const set = setOverride || currentSet();
  const items = itemsOverride && itemsOverride.length ? itemsOverride : set.items;
  if (!items.length) return;
  trackUsage("choi-tro-choi", "Chơi trò bắn cá mập");
  loadGameImages(() => {
    G.set = set; G.diff = DIFFS[gameStore.diff] || DIFFS.normal;
    G.queue = shuffle(items).slice(0, GAME_ROUND);
    G.sharks = []; G.bubbles = []; G.floats = []; G.hit = []; G.missed = [];
    G.score = 0; G.streak = 0; G.bestStreak = 0; G.mistakes = 0;
    G.hearts = G.diff.hearts; G.typed = ""; G.paused = false; G.ended = false;
    G.diverY = 360; G.spawnAt = 0; G.running = true;
    $("#gameStageWrap").hidden = false;
    $("#gameResult").innerHTML = "";
    $("#gameOverlay").hidden = true;
    $("#gamePause").textContent = "Tạm dừng";
    const input = $("#gameInput"); input.value = ""; input.disabled = false;
    $("#gameHudSet").textContent = set.label;
    updateHud();
    $("#gameStageWrap").scrollIntoView({ block: "start", behavior: "smooth" });
    setTimeout(() => input.focus({ preventScroll: true }), 250);
    cancelAnimationFrame(G.raf); G.last = performance.now();
    G.raf = requestAnimationFrame(gameLoop);
  });
}
function spawnShark(now) {
  const item = G.queue.shift();
  if (!item) return;
  const lanes = [150, 255, 360, 465, 560];
  const used = G.sharks.filter((s) => s.state === "swim").map((s) => s.lane);
  const free = lanes.filter((y) => !used.includes(y));
  const lane = free.length ? free[Math.floor(Math.random() * free.length)] : lanes[Math.floor(Math.random() * lanes.length)];
  const longFactor = Math.max(0.55, 1 - (item.type.length - 10) * 0.02);
  G.sharks.push({ item, x: 1290, y: lane, lane, w: 300, h: 200,
    speed: G.diff.speed * longFactor * (0.9 + Math.random() * 0.25),
    state: "swim", t: Math.random() * 1000, alpha: 1 });
  G.spawnAt = now + G.diff.gap;
}
function targetShark() {
  const cands = G.sharks.filter((s) => s.state === "swim" && revealed(s));
  return cands.sort((a, b) => a.x - b.x)[0] || null;
}
function revealed(s) { return s.x + s.w * 0.5 < 1280; } /* bảng chữ hiện khi cá vào khoảng nửa thân */
function onType(e) {
  if (!G.running || G.paused) return;
  const input = e.target;
  const target = targetShark();
  if (!target) { input.value = ""; return; }
  const want = gameNorm(target.item.type);
  const got = gameNorm(input.value);
  if (want.startsWith(got)) {
    if (got.length > G.typed.length) sfx.type();
    G.typed = got;
    $("#gameFeedback").textContent = "";
    if (got === want) shoot(target);
  } else {
    input.value = G.typed;
    G.mistakes++; G.streak = 0; updateHud(); sfx.wrong();
    const fb = $("#gameFeedback");
    fb.textContent = "Chưa đúng ký tự đó, thầy cô gõ lại nhé — không sao cả.";
    input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake");
  }
}
function shoot(shark) {
  shark.state = "shot"; G.shootT = 380; sfx.shoot();
  G.bubbles.push({ x: 255, y: G.diverY + 6, tx: shark.x + 70, ty: shark.y, shark, t: 0 });
  G.typed = ""; $("#gameInput").value = "";
}
function hitShark(shark) {
  shark.state = "dizzy"; shark.t = 0; sfx.hit();
  G.streak++; G.bestStreak = Math.max(G.bestStreak, G.streak);
  const pts = 10 * Math.max(1, shark.item.type.split(" ").length) + Math.min(30, G.streak * 2);
  G.score += pts; G.hit.push(shark.item);
  G.floats.push({ x: shark.x + 120, y: shark.y - 90, text: "+" + pts, t: 0, color: "#ffe082" });
  if (shark.item.vi) G.floats.push({ x: shark.x + 120, y: shark.y - 58, text: shark.item.vi, t: 0, color: "#ffffff", small: true });
  updateHud();
}
function biteShark(shark) {
  shark.state = "bite"; shark.t = 0; G.hurtT = 700; sfx.bite();
  G.hearts--; G.streak = 0; G.missed.push(shark.item);
  if (typeof window.PathQueueReview === "function" && shark.item.id) window.PathQueueReview([shark.item.id]);
  if (targetShark() === shark || G.typed) { G.typed = ""; $("#gameInput").value = ""; }
  $("#gameFeedback").textContent = `Cá cắn mất một tim! “${shark.item.en}” nghĩa là ${shark.item.vi || "…"}.`;
  updateHud();
}
function updateHud() {
  $("#gameScore").textContent = G.score;
  $("#gameStreak").textContent = G.streak;
  $("#gameHearts").textContent = "♥".repeat(Math.max(0, G.hearts)) + "♡".repeat(Math.max(0, (G.diff ? G.diff.hearts : 3) - G.hearts));
  const left = G.queue.length + G.sharks.filter((s) => s.state === "swim" || s.state === "shot").length;
  $("#gameLeft").textContent = `Còn ${left} cá`;
}
function togglePause() {
  if (!G.running) return;
  G.paused = !G.paused;
  $("#gamePause").textContent = G.paused ? "Chơi tiếp" : "Tạm dừng";
  const ov = $("#gameOverlay");
  ov.hidden = !G.paused;
  if (G.paused) ov.innerHTML = `<div class="game-overlay-card"><h3>Tạm dừng</h3>
    <p>Điểm ${G.score} · Chuỗi đúng ${G.streak} · Còn ${G.hearts} tim</p>
    <button type="button" class="btn btn-primary" id="gameResume">Chơi tiếp</button></div>`;
  const resume = $("#gameResume");
  if (resume) resume.addEventListener("click", () => { togglePause(); $("#gameInput").focus({ preventScroll: true }); });
  if (!G.paused) { G.last = performance.now(); $("#gameInput").focus({ preventScroll: true }); }
}
window.GameStop = function () { if (G.running && !G.paused) togglePause(); };
document.addEventListener("visibilitychange", () => {
  if (document.hidden && G.running && !G.paused) togglePause();
});

function gameLoop(now) {
  if (!G.running) return;
  const dt = Math.min(50, now - G.last); G.last = now;
  if (!G.paused) stepGame(dt, now);
  drawGame(now);
  if (G.running) G.raf = requestAnimationFrame(gameLoop);
}
function stepGame(dt, now) {
  const active = G.sharks.filter((s) => s.state === "swim").length;
  if (G.queue.length && active < G.diff.max && now >= G.spawnAt &&
      !G.sharks.some((s) => s.state === "swim" && s.x > 1020)) spawnShark(now);
  const target = targetShark();
  const goalY = target ? target.y : 360;
  G.diverY += Math.max(-dt * 0.28, Math.min(dt * 0.28, goalY - G.diverY));
  G.diverT += dt; G.shootT = Math.max(0, G.shootT - dt); G.hurtT = Math.max(0, G.hurtT - dt);
  G.sharks.forEach((s) => {
    s.t += dt;
    if (s.state === "swim" || s.state === "shot") {
      s.x -= s.speed * dt / 1000;
      s.y = s.lane + Math.sin(s.t / 420) * 12;
      if (s.state === "swim" && s.x < 215) biteShark(s);
    } else if (s.state === "dizzy") {
      s.y += dt * 0.045; s.alpha = Math.max(0, 1 - s.t / 1100);
    } else if (s.state === "bite") {
      s.x -= dt * 0.22; s.alpha = Math.max(0, 1 - s.t / 700);
    }
  });
  G.sharks = G.sharks.filter((s) => s.alpha > 0 && s.x > -340);
  G.bubbles.forEach((b) => {
    b.t += dt / 340;
    b.x += (b.tx - b.x) * Math.min(1, dt / 90);
    b.y += (b.ty - b.y) * Math.min(1, dt / 90);
    if (b.t >= 1 && b.shark.state === "shot") hitShark(b.shark);
  });
  G.bubbles = G.bubbles.filter((b) => b.t < 1);
  G.floats.forEach((f) => { f.t += dt; f.y -= dt * 0.035; });
  G.floats = G.floats.filter((f) => f.t < 1700);
  const busy = G.queue.length || G.sharks.some((s) => s.state === "swim" || s.state === "shot") || G.bubbles.length;
  if (G.hearts <= 0 || !busy) endGame(false);
}
function drawSprite(ctx, img, frame, x, y, w, h, alpha, glow) {
  if (!img || !img.width) return;
  const cw = img.width / 3, ch = img.height / 2;
  const sx = (frame % 3) * cw, sy = Math.floor(frame / 3) * ch;
  ctx.save();
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  if (glow) { ctx.shadowColor = "rgba(255,213,79,.95)"; ctx.shadowBlur = 34; }
  ctx.drawImage(img, sx, sy, cw, ch, x, y, w, h);
  if (glow) ctx.drawImage(img, sx, sy, cw, ch, x, y, w, h);
  ctx.restore();
}
function drawGame(now) {
  const cv = $("#gameCanvas"); if (!cv) return;
  const ctx = cv.getContext("2d");
  if (G.imgs.bg && G.imgs.bg.width) ctx.drawImage(G.imgs.bg, 0, 0, 1280, 720);
  else { ctx.fillStyle = "#0b5e7a"; ctx.fillRect(0, 0, 1280, 720); }
  /* bong bóng nền trôi nhẹ */
  ctx.save(); ctx.fillStyle = "rgba(255,255,255,.35)";
  for (let i = 0; i < 26; i++) {
    const bx = (i * 173) % 1280, by = 720 - ((now / 28 + i * 97) % 760);
    ctx.beginPath(); ctx.arc(bx, by, 3 + (i % 4) * 2, 0, 7); ctx.fill();
  }
  ctx.restore();
  const target = targetShark();
  /* thợ lặn */
  const dFrame = G.hurtT > 0 ? 3 : G.shootT > 0 ? 2 : (Math.floor(G.diverT / 380) % 2);
  drawSprite(ctx, G.imgs.diver, dFrame, 18, G.diverY - 105, 250, 210, 1, false);
  /* cá mập */
  G.sharks.forEach((s) => {
    const isTarget = s === target;
    const frame = s.state === "dizzy" ? 4 : s.state === "bite" ? 3 : Math.floor(s.t / 300) % 3;
    drawSprite(ctx, G.imgs.shark, frame, s.x, s.y - s.h / 2, s.w, s.h,
      s.alpha * (isTarget || s.state !== "swim" ? 1 : 0.78), isTarget);
    if (s.state === "swim" && revealed(s)) drawPlaque(ctx, s, isTarget);
    if (isTarget) {
      ctx.save();
      ctx.font = "800 21px 'Be Vietnam Pro',sans-serif";
      const label = "Mục tiêu";
      const w = ctx.measureText(label).width + 30;
      ctx.fillStyle = "#ffd54f";
      const lx = Math.min(1268 - w, Math.max(12, s.x + s.w / 2 - w / 2));
      roundRect(ctx, lx, s.y - s.h / 2 - 44, w, 34, 17); ctx.fill();
      ctx.fillStyle = "#5d4037"; ctx.textAlign = "center";
      ctx.fillText(label, lx + w / 2, s.y - s.h / 2 - 20);
      ctx.restore();
    }
  });
  /* đạn bong bóng */
  G.bubbles.forEach((b) => {
    ctx.save();
    const r = 17 + Math.sin(b.t * 20) * 3;
    const grad = ctx.createRadialGradient(b.x - 6, b.y - 6, 2, b.x, b.y, r);
    grad.addColorStop(0, "rgba(255,255,255,.95)");
    grad.addColorStop(0.55, "rgba(178,235,242,.55)");
    grad.addColorStop(1, "rgba(79,195,247,.25)");
    ctx.fillStyle = grad; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  });
  /* chữ bay điểm + nghĩa */
  G.floats.forEach((f) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1700);
    ctx.font = `900 ${f.small ? 27 : 40}px 'Be Vietnam Pro',sans-serif`;
    ctx.textAlign = "center";
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(4,47,62,.75)";
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  });
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawPlaque(ctx, s, isTarget) {
  const text = s.item.type;
  ctx.save();
  let size = 34;
  ctx.font = `800 ${size}px 'Be Vietnam Pro',sans-serif`;
  while (ctx.measureText(text).width > 330 && size > 19) {
    size -= 2; ctx.font = `800 ${size}px 'Be Vietnam Pro',sans-serif`;
  }
  const tw = ctx.measureText(text).width;
  const w = tw + 38, h = size + 30;
  const x = Math.min(1268 - w, Math.max(268, s.x + s.w / 2 - w / 2));
  const y = s.y + s.h / 2 - 16;
  ctx.shadowColor = "rgba(0,0,0,.28)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  ctx.fillStyle = isTarget ? "#fffde7" : "rgba(255,255,255,.92)";
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = isTarget ? "#f9a825" : "#90a4ae"; ctx.lineWidth = isTarget ? 4 : 2;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  /* phần đã gõ đúng tô xanh */
  const typedLen = isTarget ? Math.min(G.typed.length, text.length) : 0;
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  const tx = x + 19, ty = y + h / 2 + 1;
  if (typedLen > 0) {
    ctx.fillStyle = "#2e7d32";
    ctx.fillText(text.slice(0, typedLen), tx, ty);
    const doneW = ctx.measureText(text.slice(0, typedLen)).width;
    ctx.fillStyle = "#37474f";
    ctx.fillText(text.slice(typedLen), tx + doneW, ty);
  } else {
    ctx.fillStyle = "#263238"; ctx.fillText(text, tx, ty);
  }
  ctx.restore();
}
function endGame(quit) {
  if (!G.running || G.ended) return;
  G.ended = true; G.running = false;
  cancelAnimationFrame(G.raf);
  $("#gameInput").disabled = true;
  const total = G.hit.length + G.missed.length;
  const win = !quit && G.hearts > 0 && G.missed.length === 0 && total > 0;
  if (quit) { $("#gameStageWrap").hidden = true; refreshSetInfo(); return; }
  gameStore.plays++;
  const prevBest = gameStore.best[G.set.key] || 0;
  const newBest = G.score > prevBest;
  if (newBest) gameStore.best[G.set.key] = G.score;
  saveGameStore();
  if (win) sfx.win(); else if (G.hearts <= 0) sfx.lose();
  const row = (it, ok) => `<li><span class="${ok ? "game-ok" : "game-miss"}">${ok ? "Đã hạ" : "Chưa kịp"}</span>
    <b lang="en">${esc(it.en)}</b><span>${esc(it.vi)} · ${esc(it.where)}</span></li>`;
  $("#gameResult").innerHTML = `
  <article class="panel game-result">
    <h3>${win ? "Thầy cô hạ hết cá, quá giỏi!" : G.hearts <= 0 ? "Hết tim rồi, ôn lại rồi chơi tiếp nhé!" : "Hoàn thành lượt chơi!"}</h3>
    <p class="game-result-score">Điểm <strong>${G.score}</strong>${newBest ? " · Kỷ lục mới của bộ này!" : ` · Kỷ lục bộ này: ${Math.max(prevBest, G.score)}`}
      · Hạ ${G.hit.length}/${total} cá · Chuỗi đúng dài nhất ${G.bestStreak} · Gõ sai ${G.mistakes} ký tự</p>
    <p class="panel-note">Bộ: ${esc(G.set.label)}. Chơi game không tự đánh dấu đã thuộc — thầy cô nói thật trước lớp rồi quay lại bài học đánh dấu nhé.</p>
    <div class="game-result-cols">
      <div><h4>Đã hạ được</h4><ul class="reminder-list library-list">${G.hit.map((it) => row(it, true)).join("") || "<li>Chưa hạ được cá nào.</li>"}</ul></div>
      <div><h4>Chưa kịp — ôn các từ này</h4><ul class="reminder-list library-list">${G.missed.map((it) => row(it, false)).join("") || "<li>Không sót cá nào!</li>"}</ul></div>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="gameAgain">${G.missed.length ? "Ôn lại cá chưa kịp" : "Chơi lại bộ này"}</button>
      <button type="button" class="chip-btn" id="gameChangeSet">Đổi bộ câu</button>
      <a class="chip-btn" href="${G.set.href}">Quay về bài học liên quan</a>
      <a class="chip-btn" href="#/lo-trinh">Về Lộ trình của tôi</a>
    </div>
  </article>`;
  $("#gameAgain").addEventListener("click", () => {
    const items = G.missed.length ? G.missed.slice() : null;
    startGame(items, G.set);
  });
  $("#gameChangeSet").addEventListener("click", () => {
    $("#gameStageWrap").hidden = true; $("#gameResult").innerHTML = ""; refreshSetInfo();
    document.querySelector(".game-pick").scrollIntoView({ block: "start", behavior: "smooth" });
  });
  refreshSetInfo();
  $("#gameResult").scrollIntoView({ block: "start", behavior: "smooth" });
}
