"use strict";
/* Thầy Cô Song Ngữ — THCS · Bản hoàn thiện (hải trình chung 9 đảo + 11 quần đảo môn học + sổ minh chứng)
   - Hải trình chung 9 đảo + quần đảo môn học (chuyển Bản đồ/Danh sách)
   - Hải trình chung, đảo 1-9: mỗi phần 12 câu, cụm linh hoạt 1-3 câu -> tình huống dùng ngay
   - Giọng đọc + chấm nói bằng API miễn phí của trình duyệt
   - Tiến độ lưu trên máy người dùng (localStorage), chuyển máy bằng 1 mã QR
     (mỗi câu 2 bit, xem progress-codec.js) hoặc file JSON. Không Firebase. */

const $ = (s) => document.querySelector(s);
const STORE_KEY = "tcsn-progress-v1";
/* Thứ tự câu cố định cho mã QR: chỉ thêm vào cuối, không đổi thứ tự cũ. */
const SENTENCE_ORDER = ["p1s1", "p1s2", "p1s3", "p1s4", "p1s5", "p1s6", "p1s7", "p1s8", "p1s9", "p1s10", "p1s11", "p1s12", "p2s1", "p2s2", "p2s3", "p2s4", "p2s5", "p2s6", "p2s7", "p2s8", "p2s9", "p2s10", "p2s11", "p2s12", "p3s1", "p3s2", "p3s3", "p3s4", "p3s5", "p3s6", "p3s7", "p3s8", "p3s9", "p3s10", "p3s11", "p3s12", "p4s1", "p4s2", "p4s3", "p4s4", "p4s5", "p4s6", "p4s7", "p4s8", "p4s9", "p4s10", "p4s11", "p4s12", "p5s1", "p5s2", "p5s3", "p5s4", "p5s5", "p5s6", "p5s7", "p5s8", "p5s9", "p5s10", "p5s11", "p5s12", "p6s1", "p6s2", "p6s3", "p6s4", "p6s5", "p6s6", "p6s7", "p6s8", "p6s9", "p6s10", "p6s11", "p6s12", "p7s1", "p7s2", "p7s3", "p7s4", "p7s5", "p7s6", "p7s7", "p7s8", "p7s9", "p7s10", "p7s11", "p7s12", "p8s1", "p8s2", "p8s3", "p8s4", "p8s5", "p8s6", "p8s7", "p8s8", "p8s9", "p8s10", "p8s11", "p8s12", "p9s1", "p9s2", "p9s3", "p9s4", "p9s5", "p9s6", "p9s7", "p9s8", "p9s9", "p9s10", "p9s11", "p9s12", "g6t1", "g6t2", "g6t3", "g6t4", "g6t5", "g6t6", "g6t7", "g6t8", "g6t9", "g6t10", "g6s1", "g6s2", "g6s3", "g6s4", "g6s5", "g6s6", "g6s7", "g6s8", "g6s9", "g6s10", "g7t1", "g7t2", "g7t3", "g7t4", "g7t5", "g7t6", "g7t7", "g7t8", "g7t9", "g7t10", "g7s1", "g7s2", "g7s3", "g7s4", "g7s5", "g7s6", "g7s7", "g7s8", "g7s9", "g7s10", "g8t1", "g8t2", "g8t3", "g8t4", "g8t5", "g8t6", "g8t7", "g8t8", "g8t9", "g8t10", "g8s1", "g8s2", "g8s3", "g8s4", "g8s5", "g8s6", "g8s7", "g8s8", "g8s9", "g8s10", "g9t1", "g9t2", "g9t3", "g9t4", "g9t5", "g9t6", "g9t7", "g9t8", "g9t9", "g9t10", "g9s1", "g9s2", "g9s3", "g9s4", "g9s5", "g9s6", "g9s7", "g9s8", "g9s9", "g9s10", "to6t1", "to6t2", "to6t3", "to6t4", "to6t5", "to6t6", "to6t7", "to6t8", "to6t9", "to6s1", "to6s2", "to6s3", "to6s4", "to6s5", "to6s6", "to6s7", "to6s8", "to6s9", "to8t1", "to8t2", "to8t3", "to8t4", "to8t5", "to8t6", "to8t7", "to8t8", "to8t9", "to8s1", "to8s2", "to8s3", "to8s4", "to8s5", "to8s6", "to8s7", "to8s8", "to8s9", "kh6t1", "kh6t2", "kh6t3", "kh6t4", "kh6t5", "kh6t6", "kh6t7", "kh6t8", "kh6t9", "kh6s1", "kh6s2", "kh6s3", "kh6s4", "kh6s5", "kh6s6", "kh6s7", "kh6s8", "kh6s9", "kh8t1", "kh8t2", "kh8t3", "kh8t4", "kh8t5", "kh8t6", "kh8t7", "kh8t8", "kh8t9", "kh8s1", "kh8s2", "kh8s3", "kh8s4", "kh8s5", "kh8s6", "kh8s7", "kh8s8", "kh8s9", "ls6t1", "ls6t2", "ls6t3", "ls6t4", "ls6t5", "ls6t6", "ls6t7", "ls6t8", "ls6t9", "ls6s1", "ls6s2", "ls6s3", "ls6s4", "ls6s5", "ls6s6", "ls6s7", "ls6s8", "ls6s9", "ls8t1", "ls8t2", "ls8t3", "ls8t4", "ls8t5", "ls8t6", "ls8t7", "ls8t8", "ls8t9", "ls8s1", "ls8s2", "ls8s3", "ls8s4", "ls8s5", "ls8s6", "ls8s7", "ls8s8", "ls8s9", "nv6t1", "nv6t2", "nv6t3", "nv6t4", "nv6t5", "nv6t6", "nv6t7", "nv6t8", "nv6t9", "nv6s1", "nv6s2", "nv6s3", "nv6s4", "nv6s5", "nv6s6", "nv6s7", "nv6s8", "nv6s9", "nv8t1", "nv8t2", "nv8t3", "nv8t4", "nv8t5", "nv8t6", "nv8t7", "nv8t8", "nv8t9", "nv8s1", "nv8s2", "nv8s3", "nv8s4", "nv8s5", "nv8s6", "nv8s7", "nv8s8", "nv8s9", "cd6t1", "cd6t2", "cd6t3", "cd6t4", "cd6t5", "cd6t6", "cd6t7", "cd6t8", "cd6t9", "cd6s1", "cd6s2", "cd6s3", "cd6s4", "cd6s5", "cd6s6", "cd6s7", "cd6s8", "cd6s9", "cd8t1", "cd8t2", "cd8t3", "cd8t4", "cd8t5", "cd8t6", "cd8t7", "cd8t8", "cd8t9", "cd8s1", "cd8s2", "cd8s3", "cd8s4", "cd8s5", "cd8s6", "cd8s7", "cd8s8", "cd8s9", "th6t1", "th6t2", "th6t3", "th6t4", "th6t5", "th6t6", "th6t7", "th6t8", "th6t9", "th6s1", "th6s2", "th6s3", "th6s4", "th6s5", "th6s6", "th6s7", "th6s8", "th6s9", "th8t1", "th8t2", "th8t3", "th8t4", "th8t5", "th8t6", "th8t7", "th8t8", "th8t9", "th8s1", "th8s2", "th8s3", "th8s4", "th8s5", "th8s6", "th8s7", "th8s8", "th8s9", "cn6t1", "cn6t2", "cn6t3", "cn6t4", "cn6t5", "cn6t6", "cn6t7", "cn6t8", "cn6t9", "cn6s1", "cn6s2", "cn6s3", "cn6s4", "cn6s5", "cn6s6", "cn6s7", "cn6s8", "cn6s9", "cn8t1", "cn8t2", "cn8t3", "cn8t4", "cn8t5", "cn8t6", "cn8t7", "cn8t8", "cn8t9", "cn8s1", "cn8s2", "cn8s3", "cn8s4", "cn8s5", "cn8s6", "cn8s7", "cn8s8", "cn8s9", "nt6t1", "nt6t2", "nt6t3", "nt6t4", "nt6t5", "nt6t6", "nt6t7", "nt6t8", "nt6t9", "nt6s1", "nt6s2", "nt6s3", "nt6s4", "nt6s5", "nt6s6", "nt6s7", "nt6s8", "nt6s9", "nt8t1", "nt8t2", "nt8t3", "nt8t4", "nt8t5", "nt8t6", "nt8t7", "nt8t8", "nt8t9", "nt8s1", "nt8s2", "nt8s3", "nt8s4", "nt8s5", "nt8s6", "nt8s7", "nt8s8", "nt8s9", "hd6t1", "hd6t2", "hd6t3", "hd6t4", "hd6t5", "hd6t6", "hd6t7", "hd6t8", "hd6t9", "hd6s1", "hd6s2", "hd6s3", "hd6s4", "hd6s5", "hd6s6", "hd6s7", "hd6s8", "hd6s9", "hd9t1", "hd9t2", "hd9t3", "hd9t4", "hd9t5", "hd9t6", "hd9t7", "hd9t8", "hd9t9", "hd9s1", "hd9s2", "hd9s3", "hd9s4", "hd9s5", "hd9s6", "hd9s7", "hd9s8", "hd9s9", "dp6t1", "dp6t2", "dp6t3", "dp6t4", "dp6t5", "dp6t6", "dp6t7", "dp6t8", "dp6t9", "dp6s1", "dp6s2", "dp6s3", "dp6s4", "dp6s5", "dp6s6", "dp6s7", "dp6s8", "dp6s9", "dp8t1", "dp8t2", "dp8t3", "dp8t4", "dp8t5", "dp8t6", "dp8t7", "dp8t8", "dp8t9", "dp8s1", "dp8s2", "dp8s3", "dp8s4", "dp8s5", "dp8s6", "dp8s7", "dp8s8", "dp8s9"];
const STATE_LABEL = ["Chưa học", "Đang học", "Đã thuộc", "Đã dùng thật trong lớp"];

let DATA = null;
let store = loadStore();

function loadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    return {
      profile: Object.assign({ name: "", subject: "", grade: "" }, raw.profile || {}),
      profileSkipped: !!raw.profileSkipped,
      states: raw.states || {},
      evidence: Array.isArray(raw.evidence) ? raw.evidence : [],
      lastBackupAt: raw.lastBackupAt || null,
      backupSnoozeUntil: raw.backupSnoozeUntil || null,
      settings: Object.assign({ voice: "auto", rate: 0.85, phonetic: true, repeat: 1, backupRemind: true }, raw.settings || {})
    };
  } catch (e) {
    return { profile: { name: "", subject: "", grade: "" }, profileSkipped: false, states: {}, evidence: [], lastBackupAt: null, backupSnoozeUntil: null, settings: { voice: "auto", rate: 0.85, phonetic: true, repeat: 1, backupRemind: true } };
  }
}
function saveStore() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
  refreshProgressUI();
  renderQR();
}
function stateOf(id) { return store.states[id] || 0; }
function setState(id, st) {
  if (st > stateOf(id) || st === 0) store.states[id] = st;
  saveStore();
  document.querySelectorAll(`[data-state-badge="${id}"]`).forEach((el) => {
    el.className = "state-badge s" + stateOf(id);
    el.textContent = STATE_LABEL[stateOf(id)];
  });
  renderMapStates();
  if (typeof renderLibrary === "function" && DATA) renderLibrary();
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

/* Bộ icon riêng hải trình chung (assets/icons-custom/, vẽ bằng model tạo ảnh) */
const icon = (name, cls = "ico") => `<img class="${cls}" src="assets/icons-custom/${name}.png" alt="" aria-hidden="true" loading="lazy">`;

/* ---------- Đếm lượt dùng ẩn danh (GoatCounter) ----------
   Chỉ gửi tên sự kiện chung (mở app, vào môn, mở bài...) để biết nội dung
   nào được dùng nhiều. Không gửi tên, tiến độ, giọng nói hay dữ liệu cá nhân.
   Script bị chặn/mất mạng thì bỏ qua lặng lẽ, app chạy bình thường. */
const gcQueue = [];
let gcTimer = null;
function trackUsage(path, title) {
  try {
    const payload = { path, title: title || path, event: true };
    if (window.goatcounter && typeof window.goatcounter.count === "function") {
      window.goatcounter.count(payload);
      return;
    }
    gcQueue.push(payload);
    if (gcQueue.length > 20) gcQueue.shift();
    if (!gcTimer) {
      let tries = 0;
      gcTimer = setInterval(() => {
        tries++;
        if (window.goatcounter && typeof window.goatcounter.count === "function") {
          clearInterval(gcTimer); gcTimer = null;
          while (gcQueue.length) {
            try { window.goatcounter.count(gcQueue.shift()); } catch (e) { gcQueue.length = 0; }
          }
        } else if (tries >= 40) { /* ~10 giây không tải được: bỏ hàng đợi */ 
          clearInterval(gcTimer); gcTimer = null; gcQueue.length = 0;
        }
      }, 250);
    }
  } catch (e) { /* thống kê không bao giờ được làm gián đoạn việc học */ }
}
function initUsageLinks() {
  document.addEventListener("click", (e) => {
    const tagged = e.target.closest("[data-analytics]");
    if (tagged) trackUsage(tagged.dataset.analytics, tagged.dataset.analyticsTitle || tagged.dataset.analytics);
    const a = e.target.closest('a[href^="#/quan-dao-"], a[href^="#/bai-phan-"], a[href^="#quan-dao-"], a[href^="#bai-phan-"]');
    if (!a) return;
    const hash = a.getAttribute("href").replace(/^#\//, "");
    if (hash.startsWith("quan-dao-")) {
      const slug = hash.slice("quan-dao-".length);
      trackUsage("vao-mon-" + slug, "Vào môn " + slug);
    } else {
      const n = hash.slice("bai-phan-".length);
      trackUsage("mo-bai-phan-" + n, "Mở bài hải trình chung " + n);
    }
  });
}

/* ---------- Giọng đọc mẫu (API miễn phí của trình duyệt) ---------- */
const FEMALE_HINTS = ["female", "zira", "samantha", "aria", "jenny", "emma", "joanna", "amy", "catherine", "susan", "linda", "heera", "veena", "karen", "moira", "tessa", "fiona", "google uk english female"];
const MALE_HINTS = ["male", "david", "daniel", "alex", "fred", "george", "ryan", "brian", "matthew", "justin", "christopher", "eric", "guy", "google uk english male"];

function pickVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));
  if (!voices.length) return null;
  const want = store.settings.voice;
  if (want === "female" || want === "male") {
    const hints = want === "female" ? FEMALE_HINTS : MALE_HINTS;
    const hit = voices.find((v) => hints.some((h) => v.name.toLowerCase().includes(h)));
    if (hit) return hit;
  }
  return voices.find((v) => /en[-_]US/i.test(v.lang)) || voices[0];
}
function speak(text) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = Number(store.settings.rate) || 0.85;
  const v = pickVoice();
  if (v) u.voice = v;
  speechSynthesis.cancel();
  const times = Math.max(1, Math.min(3, Number(store.settings.repeat) || 1));
  for (let i = 0; i < times; i++) {
    const uu = i === 0 ? u : new SpeechSynthesisUtterance(text);
    if (i > 0) { uu.lang = "en-US"; uu.rate = u.rate; if (v) uu.voice = v; }
    speechSynthesis.speak(uu);
  }
}

/* ---------- Chấm nói: mức máy nghe hiểu (nhận diện giọng nói trình duyệt) ---------- */
function normWords(s) {
  return String(s).toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean)
    .map((w) => w.replace(/^'+|'+$/g, ""));
}
/* So khớp theo dãy con chung dài nhất để tô từ đúng/thiếu. */
function scoreSpeech(target, heard) {
  const t = normWords(target), h = normWords(heard);
  const dp = Array.from({ length: t.length + 1 }, () => new Array(h.length + 1).fill(0));
  for (let i = t.length - 1; i >= 0; i--)
    for (let j = h.length - 1; j >= 0; j--)
      dp[i][j] = t[i] === h[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const matched = new Array(t.length).fill(false);
  let i = 0, j = 0;
  while (i < t.length && j < h.length) {
    if (t[i] === h[j]) { matched[i] = true; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  const pct = t.length ? Math.round((matched.filter(Boolean).length / t.length) * 100) : 0;
  return { pct, matched, targetWords: t };
}
function feedbackHTML(target, heard) {
  const { pct, matched, targetWords } = scoreSpeech(target, heard);
  const words = targetWords.map((w, i) =>
    `<span class="${matched[i] ? "w-ok" : "w-bad"}">${esc(w)}</span>`).join(" ");
  const msg = pct >= 90 ? "Máy nghe rõ gần như trọn câu. Thầy cô nói rất tốt!"
    : pct >= 70 ? "Máy nghe hiểu phần lớn. Đọc lại chậm hơn ở từ gạch chân nhé."
    : pct >= 40 ? "Máy nghe được một phần. Nghe mẫu một lần rồi đọc theo từng cụm ngắn."
    : "Máy chưa nghe rõ. Thầy cô nghe mẫu, đọc chậm và gần micro hơn nhé.";
  return { pct, html: `<p>${msg} <strong>(máy nghe hiểu ${pct}%)</strong></p><p>${words}</p><p class="heard">Máy nghe được: “${esc(heard)}”</p>` };
}
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
/* Phiên nghe chấm nói: nút biến thành "Dừng nghe" bấm là dừng ngay và chấm
   phần đã nghe; tự dừng sau 12 giây hoặc 5 giây không có tiếng nào nhận được,
   tránh kẹt khi âm thanh ngoài ồn kéo dài. Trạng thái nút luôn trở về cũ. */
function listenSession(btn, idleHTML, onResult, onError) {
  if (!Recognition) { onError("unsupported"); return; }
  const rec = new Recognition();
  rec.lang = "en-US";
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  let heard = "", finished = false, userStopped = false;
  const restore = () => { btn.disabled = false; btn.classList.remove("is-listening"); btn.innerHTML = idleHTML; btn.onclick = null; };
  const finish = (fn, arg) => {
    if (finished) return; finished = true;
    clearTimeout(hardTimer); clearTimeout(quietTimer);
    restore(); fn(arg);
  };
  const hardTimer = setTimeout(() => { try { rec.stop(); } catch (e) {} }, 12000);
  let quietTimer = setTimeout(() => { try { rec.stop(); } catch (e) {} }, 6000);
  btn.disabled = false;
  btn.classList.add("is-listening");
  btn.innerHTML = icon("doc-theo") + " Đang nghe… bấm để dừng";
  btn.onclick = () => { userStopped = true; try { rec.stop(); } catch (e) { finish(onError, "cancelled"); } };
  rec.onresult = (e) => {
    heard = Array.from(e.results).map((r) => r[0].transcript).join(" ").trim();
    clearTimeout(quietTimer);
    quietTimer = setTimeout(() => { try { rec.stop(); } catch (err) {} }, 2500);
    if (e.results[e.results.length - 1].isFinal && heard) finish(onResult, heard);
  };
  rec.onerror = (e) => {
    if (heard) finish(onResult, heard);
    else finish(onError, userStopped ? "cancelled" : (e.error || "error"));
  };
  rec.onend = () => {
    if (heard) finish(onResult, heard);
    else finish(onError, userStopped ? "cancelled" : "no-speech");
  };
  try { rec.start(); } catch (e) { finish(onError, "error"); }
}

/* Ghi âm nghe lại tự so sánh (phương án khi máy không nhận diện được). */
async function recordOnce(btn, audioEl) {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream);
    const chunks = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      audioEl.src = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
      audioEl.hidden = false;
      btn.innerHTML = icon("ghi-am") + " Ghi âm lại";
      btn.disabled = false;
    };
    btn.innerHTML = icon("ghi-am") + " Đang ghi… bấm để dừng";
    rec.start();
    btn.onclick = () => { if (rec.state === "recording") rec.stop(); };
  } catch (e) {
    btn.innerHTML = icon("ghi-am") + " Ghi âm nghe lại";
    alert("Trình duyệt chưa cho phép dùng micro. Thầy cô kiểm tra quyền micro rồi thử lại nhé.");
  }
}

/* ---------- Hải trình chung — 9 đảo ---------- */
function partState(partId) {
  const lesson = DATA && (DATA.lessons || []).find((l) => l.partId === partId);
  if (!lesson) return 0;
  const sts = lesson.sentences.map((x) => stateOf(x.id));
  if (sts.every((s) => s >= 2)) return 2;
  if (sts.some((s) => s > 0)) return 1;
  return 0;
}
function renderMap(parts, subjects) {
  const stateText = ["Chưa học", "Đang học", "Hoàn thành"];
  /* Vị trí % của 9 đảo trong tranh bản đồ AI (ngang / dọc) */
  const pos = [[15,19,28,10],[44,17,72,17],[74,18,28,27],[84,43,72,37],[49,47,28,47],[14,47,72,57],[17,76,28,68],[50,84,73,79],[83,76,28,90]];
  /* Tên ngắn trên bản đồ để nhãn không che tranh đảo; tên đầy đủ vẫn ở aria-label + dạng danh sách */
  const shortTitle = ["Chào & mở đầu","Ổn định lớp","Giới thiệu bài","Ra lệnh hoạt động","Hỏi & gọi học sinh","Khen & nhận xét","Chuyển hoạt động","Chốt bài","Câu cứu nguy"];
  $("#seaMap").innerHTML =
    `<picture class="sea-painting">
       <source media="(max-width:760px)" srcset="assets/ban-do/hai-trinh-doc.webp">
       <img src="assets/ban-do/hai-trinh-ngang.webp" alt="Tranh hải trình chung 9 đảo nối tuyến đường biển" loading="lazy">
     </picture>` +
    parts.map((p, i) => {
      const st = partState(p.id);
      const href = `#bai-phan-${p.id}`;
      const [x, y, mx, my] = pos[i];
      return `<a class="island-node ${st === 2 ? "is-done" : st === 1 ? "is-current" : ""}" data-island="${p.id}" href="${href}"
        style="--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%" aria-label="Đảo ${p.id}: ${esc(p.title)} — ${stateText[st]}">
        <span class="island-num">${st === 2 ? icon("hoan-thanh", "ico island-check") : p.id}</span>
        <span class="island-label"><strong>${esc(shortTitle[i] || p.title)}</strong><span class="island-state" data-island-state="${p.id}">${stateText[st]}</span></span></a>`;
    }).join("");
  $("#archipelago").innerHTML = subjects.map((s) => `
    <article class="arch-island">
      <img src="${esc(s.img)}" alt="Quần đảo môn ${esc(s.name)}" loading="lazy">
      <h4>${esc(s.name)}</h4><p>${esc(s.en)}</p>
      <p><a class="chip-btn primary" href="#/quan-dao-${s.slug}">${icon("hoat-dong")} Học ngay</a></p>
    </article>`).join("");
}
function renderMapStates() {
  const stateText = ["Chưa học", "Đang học", "Hoàn thành"];
  document.querySelectorAll("[data-island]").forEach((el) => {
    const st = partState(Number(el.dataset.island));
    el.classList.toggle("is-done", st === 2);
    el.classList.toggle("is-current", st === 1);
    const label = el.querySelector("[data-island-state]");
    if (label) label.textContent = stateText[st];
    const num = el.querySelector(".island-num");
    if (num) num.innerHTML = st === 2 ? icon("hoan-thanh", "ico island-check") : el.dataset.island;
  });
}
function initViewToggle() {
  const mapBtn = $("#viewMapBtn"), listBtn = $("#viewListBtn");
  const set = (map) => {
    mapBtn.classList.toggle("is-on", map);
    listBtn.classList.toggle("is-on", !map);
    $("#seaMap").hidden = !map;
    $("#phan-chung").hidden = map;
    try { localStorage.setItem("tcsn-view", map ? "map" : "list"); } catch (e) {}
  };
  mapBtn.addEventListener("click", () => set(true));
  listBtn.addEventListener("click", () => set(false));
  set(localStorage.getItem("tcsn-view") !== "list");
}

/* ---------- Danh sách đảo/môn/thẻ mẫu ---------- */
function renderParts(parts) {
  $("#partsGrid").innerHTML = parts.map((p) => `
    <article class="card">
      <div class="card-img"><img src="${esc(p.img)}" alt="Minh họa: ${esc(p.title)}" loading="lazy">
      <span class="card-badge">Phần ${p.id}</span></div>
      <div class="card-body"><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
      <p style="margin-top:10px"><a class="chip-btn primary" href="#/bai-phan-${p.id}">${icon("bai-hoc")} Học phần này</a></p></div>
    </article>`).join("");
}
function subjectProgress(slug) {
  const b = DATA && (DATA.branches || []).find((x) => x.slug === slug);
  if (!b) return { done: 0, total: 0, next: null };
  const items = b.lessons.flatMap((l) => [...l.terms, ...l.sentences]);
  const done = items.filter((x) => stateOf(x.id) >= 2).length;
  const next = b.lessons.find((l) => branchLessonState(l) < 2) || b.lessons[0];
  return { done, total: items.length, next, branch: b };
}
function renderSubjects(subjects) {
  const mySlug = store.profile && store.profile.subject;
  const ordered = [...subjects].sort((a, b) => (b.slug === mySlug) - (a.slug === mySlug));
  $("#subjectsGrid").innerHTML = ordered.map((s) => {
    const pr = subjectProgress(s.slug);
    const pct = pr.total ? Math.round((pr.done / pr.total) * 100) : 0;
    return `
    <article class="card ${s.slug === mySlug ? "flagship" : ""}">
      <div class="card-img"><img src="${esc(s.img)}" alt="Minh họa môn ${esc(s.name)}" loading="lazy">
      <span class="card-badge">${s.slug === mySlug ? "Môn của thầy cô" : "2 bài mẫu trọn"}</span></div>
      <div class="card-body"><p class="card-en">${esc(s.en)}</p><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p>
      <div class="mini-progress" aria-hidden="true"><span style="width:${pct}%"></span></div>
      <p class="subject-meta">Đã thuộc ${pr.done}/${pr.total} câu & thuật ngữ${pr.next ? ` · Tiếp theo: khối ${pr.next.grade} · ${esc(pr.next.topic)}` : ""}</p>
      <p style="margin-top:10px"><a class="chip-btn primary" href="#/quan-dao-${s.slug}">${icon("hoat-dong")} Chọn đảo khối ${esc(s.name)}</a></p></div>
    </article>`;
  }).join("");
}
function renderSamples(samples) {
  $("#samplesGrid").innerHTML = samples.map((s, i) => `
    <article class="card sample">
      <div class="card-img"><img src="${esc(s.img)}" alt="Minh họa tình huống: ${esc(s.vi)}" loading="lazy">
      <span class="card-badge">${esc(s.tag)}</span></div>
      <div class="card-body">
        <p class="sample-en" lang="en">${esc(s.en)}</p>
        <p class="sample-phonetic" data-phonetic>${esc(s.phonetic)}</p>
        <p class="sample-vi">${esc(s.vi)}</p>
        <div class="sample-actions"><button class="chip-btn primary" data-speak-sample="${i}" type="button">${icon("nghe-mau")} Nghe mẫu</button></div>
      </div>
    </article>`).join("");
  document.querySelectorAll("[data-speak-sample]").forEach((btn) =>
    btn.addEventListener("click", () => speak(samples[Number(btn.dataset.speakSample)].en)));
}

/* ---------- Bài mẫu Phần 1: rải đều tình huống ---------- */
function sentenceCard(s, idx, total) {
  const st = stateOf(s.id);
  return `<article class="learn-card" data-sentence="${s.id}">
    <div class="card-img"><img src="${esc(s.img)}" alt="Minh họa câu: ${esc(s.vi)}" loading="lazy">
    <span class="card-badge">${s.kind === "term" ? "Thuật ngữ" : "Câu"} ${idx + 1} / ${total} · ${s.level === "extra" ? "Mở rộng" : "Sống còn"}</span></div>
    <div class="learn-body">
      <span class="state-badge s${st}" data-state-badge="${s.id}">${STATE_LABEL[st]}</span>
      <p class="learn-en" lang="en" data-en>${esc(s.en)}</p>
      <p class="learn-phonetic" data-phonetic>${esc(s.phonetic)}</p>
      <p class="learn-vi">${esc(s.vi)}</p>
      ${s.speak ? `<p class="learn-example">Ví dụ nói trọn câu: <strong lang="en">${esc(s.speak)}</strong></p>` : ""}
      <p class="learn-tip">${icon("meo")} ${esc(s.tip)}</p>
      <div class="btn-row">
        <button class="chip-btn primary" type="button" data-act="listen">${icon("nghe-mau")} Nghe mẫu</button>
        <button class="chip-btn" type="button" data-act="speak">${icon("doc-theo")} Đọc theo, máy chấm</button>
        <button class="chip-btn" type="button" data-act="record">${icon("ghi-am")} Ghi âm nghe lại</button>
        <button class="chip-btn" type="button" data-act="hide">${icon("an-chu")} Ẩn chữ, nói thử</button>
      </div>
      <audio controls hidden data-audio></audio>
      <div class="feedback" data-feedback aria-live="polite"></div>
      <label class="used-check"><input type="checkbox" data-used ${st >= 3 ? "checked" : ""}> Đã nói câu này thật trước lớp</label>
    </div>
  </article>`;
}
function situationCard(t, byId, targetIds) {
  const targets = targetIds.map((id) => byId[id]);
  const joined = targets.map((s) => s.speak || s.en).join(" ");
  return `<article class="situation-card" data-situation="${t.id}">
    <div class="card-img"><img src="${esc(t.img)}" alt="Minh họa: ${esc(t.title)}" loading="lazy"></div>
    <div class="learn-body">
      <span class="situation-tag">${icon("tinh-huong")} ${esc(t.title)}</span>
      <p class="learn-vi" style="color:var(--ink)">${esc(t.prompt)}</p>
      <p class="learn-tip">Nói liền cả cụm: <strong lang="en">${esc(joined)}</strong></p>
      <div class="btn-row">
        <button class="chip-btn primary" type="button" data-act="sit-listen">${icon("nghe-mau")} Nghe mẫu cả cụm</button>
        <button class="chip-btn" type="button" data-act="sit-speak">${icon("doc-theo")} Thầy cô nói, máy chấm</button>
        <button class="chip-btn" type="button" data-act="sit-reply">${icon("bai-hoc")} Xem cả lớp đáp</button>
      </div>
      <div class="feedback" data-feedback aria-live="polite"></div>
      <p class="class-reply" data-reply hidden>Cả lớp đáp: <span lang="en">“${esc(t.reply)}”</span></p>
    </div>
  </article>`;
}
const renderedCommon = new Set();
function renderLessons(lessons) {
  /* Chỉ dựng khung trang, nội dung bài render khi thầy cô bấm vào trang đó
     để lần mở app đầu tiên nhẹ và nhanh. */
  $("#lessonsContainer").innerHTML = lessons.map((lesson) => `
    <section class="section lesson-section" id="bai-phan-${lesson.partId}" aria-label="${esc(lesson.title)}">
      <p><a class="chip-btn" href="#/phan-chung">${icon("ban-do")} Quay lại hải trình chung — 9 đảo</a></p>
      <div class="section-head">
        <div><h2>${esc(lesson.title)}</h2><p>${esc(lesson.goal)}</p></div>
        <span class="pill pill-soft">${lesson.sentences.length} câu · ${lesson.clusters.length} tình huống lồng ghép</span>
      </div>
      <div data-lesson-body><p class="panel-note">Đang chuẩn bị bài học…</p></div>
    </section>`).join("");
}
function openCommonLesson(partId) {
  const lesson = DATA && DATA.lessons.find((l) => l.partId === Number(partId));
  if (!lesson || renderedCommon.has(lesson.partId)) return;
  renderedCommon.add(lesson.partId);
  trackUsage("mo-bai-phan-" + lesson.partId, "Mở bài hải trình chung " + lesson.partId);
  const root = document.getElementById("bai-phan-" + lesson.partId);
  const byId = Object.fromEntries(lesson.sentences.map((x) => [x.id, x]));
  let flow = "", idx = 0;
  lesson.clusters.forEach((cluster) => {
    flow += `<div class="cluster-head"><h3>${esc(cluster.title)}</h3><p>${esc(cluster.note)}</p></div>`;
    cluster.sentenceIds.forEach((id) => { flow += sentenceCard(byId[id], idx++, lesson.sentences.length); });
    flow += situationCard(cluster.situation, byId, cluster.sentenceIds);
  });
  root.querySelector("[data-lesson-body]").innerHTML = `
    <p class="presenter-note">Nhịp học linh hoạt theo cụm câu tự nhiên: cụm đi cùng nhau thì học chung rồi dùng cả cụm trong tình huống, câu đứng riêng thì dùng ngay sau 1 câu.</p>
    <div class="lesson-flow">${flow}</div>
    <article class="reminder-card">
      <h3>${icon("the-nhac")} Thẻ nhắc mang vào lớp · ${esc(lesson.title)}</h3>
      <p>In trang này hoặc mở trên điện thoại trước giờ dạy. Sau tiết học, quay lại đánh dấu câu đã nói thật.</p>
      <ul class="reminder-list">${lesson.sentences.map((x) =>
        `<li><b lang="en">${esc(x.speak || x.en)}</b><span>${esc(x.vi)}</span></li>`).join("")}</ul>
      <div class="btn-row" style="margin-top:16px"><button class="chip-btn primary" type="button" data-analytics="in-the-nhac" data-analytics-title="In thẻ nhắc" onclick="window.print()">${icon("in-the")} In thẻ nhắc</button></div>
    </article>`;
  bindLesson(lesson, byId, root);
  applyPhoneticSetting();
}
function bindLesson(lesson, byId, root) {
  root.querySelectorAll("[data-sentence]").forEach((card) => {
    const s = byId[card.dataset.sentence];
    const fb = card.querySelector("[data-feedback]");
    card.querySelector('[data-act="listen"]').addEventListener("click", () => {
      speak(s.speak || s.en); if (stateOf(s.id) === 0) setState(s.id, 1);
    });
    card.querySelector('[data-act="hide"]').addEventListener("click", (e) => {
      const en = card.querySelector("[data-en]");
      const hidden = en.classList.toggle("hidden-text");
      e.currentTarget.innerHTML = hidden ? icon("hien-chu") + " Hiện chữ lại" : icon("an-chu") + " Ẩn chữ, nói thử";
    });
    card.querySelector('[data-act="record"]').addEventListener("click", (e) =>
      recordOnce(e.currentTarget, card.querySelector("[data-audio]")));
    card.querySelector('[data-act="speak"]').addEventListener("click", (e) => {
      const btn = e.currentTarget;
      if (btn.classList.contains("is-listening")) return; /* cú bấm này là Dừng nghe */
      if (!Recognition) {
        fb.innerHTML = "<p>Máy này chưa hỗ trợ nhận diện giọng nói. Thầy cô bấm “Ghi âm nghe lại” rồi so với giọng mẫu nhé.</p>";
        return;
      }
      listenSession(btn, icon("doc-theo") + " Đọc theo, máy chấm", (heard) => {
        const { pct, html } = feedbackHTML(s.speak || s.en, heard);
        fb.innerHTML = html;
        setState(s.id, pct >= 80 ? 2 : Math.max(stateOf(s.id), 1));
      }, (err) => {
        fb.innerHTML = err === "cancelled"
          ? "<p>Đã dừng nghe. Thầy cô bấm lại khi sẵn sàng nhé.</p>"
          : "<p>Máy chưa nghe rõ (có thể do tiếng ồn xung quanh). Thầy cô kiểm tra quyền micro, đọc gần hơn rồi thử lại nhé.</p>";
      });
    });
    card.querySelector("[data-used]").addEventListener("change", (e) => {
      store.states[s.id] = e.target.checked ? 3 : Math.min(stateOf(s.id), 2);
      saveStore();
      const badge = card.querySelector("[data-state-badge]");
      badge.className = "state-badge s" + stateOf(s.id);
      badge.textContent = STATE_LABEL[stateOf(s.id)];
      renderMapStates();
    });
  });
  root.querySelectorAll("[data-situation]").forEach((card) => {
    const cluster = lesson.clusters.find((c) => c.situation.id === card.dataset.situation);
    const t = cluster.situation;
    const joined = cluster.sentenceIds.map((id) => byId[id].speak || byId[id].en).join(" ");
    const fb = card.querySelector("[data-feedback]");
    card.querySelector('[data-act="sit-listen"]').addEventListener("click", () => speak(joined));
    card.querySelector('[data-act="sit-reply"]').addEventListener("click", () => {
      card.querySelector("[data-reply]").hidden = false;
      speak(t.reply);
    });
    card.querySelector('[data-act="sit-speak"]').addEventListener("click", (e) => {
      const btn = e.currentTarget;
      if (btn.classList.contains("is-listening")) return;
      if (!Recognition) {
        fb.innerHTML = "<p>Máy này chưa hỗ trợ nhận diện giọng nói. Thầy cô nghe mẫu rồi tự nói to như đang đứng lớp nhé.</p>";
        card.querySelector("[data-reply]").hidden = false;
        return;
      }
      listenSession(btn, icon("doc-theo") + " Thầy cô nói, máy chấm", (heard) => {
        const { pct, html } = feedbackHTML(joined, heard);
        fb.innerHTML = html;
        card.querySelector("[data-reply]").hidden = false;
        if (pct >= 70) cluster.sentenceIds.forEach((id) => setState(id, Math.max(stateOf(id), 2)));
      }, (err) => {
        fb.innerHTML = err === "cancelled"
          ? "<p>Đã dừng nghe. Thầy cô bấm lại khi sẵn sàng nhé.</p>"
          : "<p>Máy chưa nghe rõ (có thể do tiếng ồn xung quanh). Thầy cô thử lại, nói chậm và rõ từng câu nhé.</p>";
      });
    });
  });
}


/* ---------- Quần đảo môn học: 11 môn, bài học render khi mở ---------- */
const renderedLessons = new Set();
function branchLessonState(lesson) {
  const sts = [...lesson.terms, ...lesson.sentences].map((x) => stateOf(x.id));
  if (sts.every((x) => x >= 2)) return 2;
  if (sts.some((x) => x > 0)) return 1;
  return 0;
}
function allBranchLessons() {
  return (DATA.branches || []).flatMap((b) => b.lessons.map((l) => ({ branch: b, lesson: l })));
}
function lessonAnchor(branch, lesson) { return `bai-${branch.slug}-${lesson.grade}`; }
function renderBranches(branches) {
  /* Khung trang cho từng quần đảo + bài; nội dung dựng khi bấm tới trang đó. */
  $("#branchesContainer").innerHTML = branches.map((b) =>
    `<section class="section branch-section" id="quan-dao-${b.slug}" aria-label="Quần đảo ${esc(b.name)}">
       <div data-branch-body="${b.slug}"><p class="panel-note">Đang chuẩn bị quần đảo ${esc(b.name)}…</p></div>
     </section>` +
    b.lessons.map((lesson) =>
      `<section class="section lesson-section lesson-lazy" id="${lessonAnchor(b, lesson)}" data-lazy-lesson="${lesson.id}" aria-label="${esc(lesson.title)}">
         <p><a class="chip-btn" href="#/quan-dao-${b.slug}">${icon("ban-do")} Quay lại quần đảo ${esc(b.name)}</a></p>
         <div class="section-head"><div><h2>${esc(lesson.title)}</h2><p>${esc(lesson.goal)}</p></div>
         <span class="pill pill-soft">${lesson.terms.length} thuật ngữ · ${lesson.sentences.length} câu dạy</span></div>
         <div data-branch-lesson-body><p class="panel-note">Đang chuẩn bị bài học…</p></div>
       </section>`).join("")
  ).join("");
}
const renderedBranches = new Set();
function renderBranch(slug) {
  const b = DATA && (DATA.branches || []).find((x) => x.slug === slug);
  if (!b) return;
  trackUsage("vao-mon-" + slug, "Vào môn " + b.name);
  const stateText = ["Chưa học", "Đang học", "Hoàn thành"];
  const pos = b.mapPos || [[18,30,30,14],[42,62,70,38],[66,32,30,62],[86,64,70,86]];
  const islands = b.grades.map((gr, i) => {
    const lesson = b.lessons.find((l) => l.grade === gr.grade);
    const st = lesson ? branchLessonState(lesson) : 0;
    const [x, y, mx, my] = pos[i] || pos[0];
    const href = lesson ? "#/" + lessonAnchor(b, lesson) : "#/quan-dao-" + b.slug;
    return `<a class="island-node ${st === 2 ? "is-done" : st === 1 ? "is-current" : ""}" data-branch-island="${b.slug}-${gr.grade}" href="${href}"
      style="--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%" aria-label="Đảo khối ${gr.grade} môn ${esc(b.name)}${lesson ? ": bài mẫu " + esc(lesson.topic) : ""} — ${stateText[st]}">
      <span class="island-num">${st === 2 ? icon("hoan-thanh", "ico island-check") : gr.grade}</span>
      <span class="island-label"><strong>Khối ${gr.grade}</strong><span class="island-state">${lesson ? stateText[st] : "Sắp mở bài mẫu"}</span></span></a>`;
  }).join("");
  const next = b.lessons.find((l) => branchLessonState(l) < 2);
  const grades = b.grades.map((gr) => {
    const lesson = b.lessons.find((l) => l.grade === gr.grade);
    const items = lesson ? [...lesson.terms, ...lesson.sentences] : [];
    const done = items.filter((x) => stateOf(x.id) >= 2).length;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;
    return `<article class="gdtc-grade">
      <h3>${icon("hoat-dong")} Đảo khối ${gr.grade}</h3>
      <div class="mini-progress" aria-hidden="true"><span style="width:${pct}%"></span></div>
      <p class="gdtc-note">${lesson ? `Bài mẫu đã thuộc ${done}/${items.length} câu & thuật ngữ. Bến chủ đề theo khung Kết nối tri thức, học theo thứ tự từ trên xuống.` : "Bài mẫu khối này sắp mở, thầy cô học bài mẫu ở khối khác trước nhé."}</p>
      <ul class="topic-list">${gr.topics.map((t) => `
        <li class="${lesson && t.title === lesson.topic ? "is-sample" : ""}">
          <span class="topic-part">${esc(t.part)}</span><span>${esc(t.title)}</span>
          ${lesson && t.title === lesson.topic ? `<a class="chip-btn primary" href="#/${lessonAnchor(b, lesson)}">${icon("bai-hoc")} Học bài mẫu</a>` : `<span class="topic-soon">Sắp mở</span>`}
        </li>`).join("")}</ul>
    </article>`;
  }).join("");
  const body = document.querySelector(`[data-branch-body="${slug}"]`);
  if (!body) return;
  body.innerHTML = `
    <p><a class="chip-btn" href="#/phan-mon">${icon("phan-mon")} Quay lại quần đảo môn học</a></p>
    <div class="section-head">
      <div><h2>Quần đảo ${esc(b.name)}</h2><p>Bước 2: chọn đảo khối của thầy cô. Bước 3: học bến bài theo lộ trình, bài mẫu trọn đã mở ở khối ${b.lessons.map((l) => l.grade).join(" và ")}.</p></div>
      <span class="pill pill-soft">${esc(b.en)}</span>
    </div>
    ${next ? `<p class="next-lesson"><a class="btn btn-primary" href="#/${lessonAnchor(b, next)}">${icon("lo-trinh")} Bài gợi ý tiếp theo: khối ${next.grade} · ${esc(next.topic)}</a></p>` : ""}
    <div class="sea-map branch-map" aria-label="Tranh quần đảo ${esc(b.name)} bốn đảo khối">
      <picture class="sea-painting">
        <source media="(max-width:760px)" srcset="assets/ban-do/quan-dao-${b.slug}-doc.webp">
        <img src="assets/ban-do/quan-dao-${b.slug}-ngang.webp" alt="Tranh quần đảo ${esc(b.name)} bốn đảo khối 6 đến 9" loading="lazy">
      </picture>${islands}
    </div>
    <div class="gdtc-grades">${grades}</div>`;
  renderedBranches.add(slug);
}
function openBranchLesson(lessonId, scroll) {
  const found = allBranchLessons().find(({ lesson }) => lesson.id === lessonId);
  if (!found) return;
  trackUsage("mo-bai-" + lessonId, "Mở bài " + found.lesson.title);
  if (renderedLessons.has(lessonId)) return;
  const { branch: b, lesson } = found;
  const root = document.getElementById(lessonAnchor(b, lesson));
  if (!root) return;
  renderedLessons.add(lessonId);
  const byId = Object.fromEntries(lesson.sentences.map((x) => [x.id, x]));
  let flow = "", idx = 0;
  lesson.clusters.forEach((cluster) => {
    flow += `<div class="cluster-head"><h3>${esc(cluster.title)}</h3><p>${esc(cluster.note)}</p></div>`;
    cluster.sentenceIds.forEach((id) => { flow += sentenceCard(byId[id], idx++, lesson.sentences.length); });
    flow += situationCard(cluster.situation, byId, cluster.sentenceIds);
  });
  const act = lesson.activity, ws = lesson.worksheet;
  const reminderName = b.slug === "gdtc" ? "Thẻ nhắc mang ra sân" : "Thẻ nhắc mang vào lớp";
  root.classList.remove("lesson-lazy");
  const lessonBody = root.querySelector("[data-branch-lesson-body]") || root;
  lessonBody.innerHTML = `
      <div class="section-head">
        <div><h2>${esc(lesson.title)}</h2><p>${esc(lesson.goal)}</p></div>
        <span class="pill pill-soft">${lesson.terms.length} thuật ngữ · ${lesson.sentences.length} câu dạy · ${lesson.clusters.length} tình huống</span>
      </div>
      <p class="presenter-note">${esc(lesson.presenterNote || "")}</p>
      <div class="btn-row gdtc-actions">
        <button class="chip-btn primary" type="button" data-present="${lesson.id}">${icon("chieu-lop")} Chiếu lớp 16:9</button>
        <a class="chip-btn" href="#/${lessonAnchor(b, lesson)}?den=phieu-${b.slug}-${lesson.grade}">${icon("phieu")} Phiếu học tập & kiểm tra</a>
        <a class="chip-btn" href="#/${lessonAnchor(b, lesson)}?den=the-${b.slug}-${lesson.grade}">${icon("the-nhac")} ${reminderName}</a>
        <a class="chip-btn" href="#/so-minh-chung">${icon("kiem-tra")} Ghi sổ minh chứng</a>
      </div>
      <div class="cluster-head"><h3>Thuật ngữ của bài</h3><p>Nghe mẫu, đọc theo máy chấm, ẩn chữ nói thử. Thuật ngữ khó phát âm có mẹo riêng từng thẻ.</p></div>
      <div class="lesson-flow">${lesson.terms.map((t, i) => sentenceCard(Object.assign({ kind: "term" }, t), i, lesson.terms.length)).join("")}</div>
      <div class="cluster-head"><h3>Câu dạy, học theo cụm</h3><p>Cụm đi cùng nhau trong lớp thì học chung rồi vào tình huống nói cả cụm, câu đứng riêng thì dùng ngay.</p></div>
      <div class="lesson-flow">${flow}</div>
      <article class="activity-card">
        <h3>${icon("hoat-dong")} Hoạt động song ngữ dùng ngay · ${esc(act.title || "")} (${esc(act.minutes)})</h3>
        <ol>${act.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
        ${act.teacherLines ? `<p class="learn-tip">${icon("meo")} Câu thầy cô nói trong hoạt động: ${act.teacherLines.map((l) => `<strong lang="en">${esc(l)}</strong>`).join(" · ")}</p>` : ""}
      </article>
      <article class="worksheet-card print-area" id="phieu-${b.slug}-${lesson.grade}">
        <h3>${icon("phieu")} ${esc(ws.title || "Phiếu học tập song ngữ")}</h3>
        <p>${esc(ws.intro)}</p>
        <p class="ws-name">Họ tên: …………………………… Lớp: ……… Ngày: …/…/……</p>
        <ol class="ws-items">${ws.items.map((it) => `<li><p>${esc(it.q)}</p><p class="ws-hint">${esc(it.hint || "")}</p><p class="ws-line">……………………………………………………………………………………</p></li>`).join("")}</ol>
        <h4>${icon("kiem-tra")} Kiểm tra nhanh (có phần tiếng Anh)</h4>
        ${ws.quiz.map((q, qi) => `<div class="quiz-item" data-quiz="${lesson.id}-${qi}">
          <p><strong>Câu ${qi + 1}.</strong> ${esc(q.q)}</p>
          <div class="btn-row">${q.options.map((o, oi) => `<button class="chip-btn" type="button" data-quiz-opt="${oi}">${"ABCD"[oi]}. ${esc(o)}</button>`).join("")}</div>
          <p class="quiz-explain" hidden></p></div>`).join("")}
        <div class="btn-row no-print"><button class="chip-btn primary" type="button" data-print="phieu-${b.slug}-${lesson.grade}">${icon("in-the")} In phiếu này</button></div>
      </article>
      <article class="reminder-card print-area" id="the-${b.slug}-${lesson.grade}">
        <h3>${icon("the-nhac")} ${reminderName} · ${esc(lesson.title)}</h3>
        <p>In một trang cầm theo hoặc mở trên điện thoại trước giờ dạy. Sau tiết học, quay lại đánh dấu câu đã nói thật và ghi sổ minh chứng.</p>
        <ul class="reminder-list">${[...lesson.terms, ...lesson.sentences].map((x) =>
          `<li><b lang="en">${esc(x.speak || x.en)}</b><span>${esc(x.vi)}</span></li>`).join("")}</ul>
        <div class="btn-row no-print" style="margin-top:16px"><button class="chip-btn primary" type="button" data-print="the-${b.slug}-${lesson.grade}">${icon("in-the")} In thẻ nhắc</button></div>
      </article>`;
  const byAll = Object.fromEntries([...lesson.terms, ...lesson.sentences].map((x) => [x.id, x]));
  bindLesson(lesson, byAll, root);
  root.querySelectorAll(".quiz-item").forEach((item, qi) => {
    const q = lesson.worksheet.quiz[qi];
    item.querySelectorAll("[data-quiz-opt]").forEach((btn) => btn.addEventListener("click", () => {
      const ok = Number(btn.dataset.quizOpt) === q.answer;
      item.querySelectorAll("[data-quiz-opt]").forEach((bb) =>
        bb.classList.toggle("quiz-right", Number(bb.dataset.quizOpt) === q.answer));
      btn.classList.toggle("quiz-wrong", !ok);
      const ex = item.querySelector(".quiz-explain");
      ex.hidden = false;
      ex.textContent = (ok ? "Đúng rồi! " : "Chưa đúng, đáp án đúng đã tô xanh. ") + q.explain;
    }));
  });
  root.querySelector("[data-present]").addEventListener("click", () => openPresenter(lesson));
  prefetchImages([...lesson.terms, ...lesson.sentences].map((x) => x.img)
    .concat(lesson.clusters.map((c) => c.situation.img)));
  applyPhoneticSetting();
}
function bindPrintButtons() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-print]");
    if (!btn) return;
    document.querySelectorAll(".print-only-one").forEach((el) => el.classList.remove("print-only-one"));
    const target = document.getElementById(btn.dataset.print);
    if (target) target.classList.add("print-only-one");
    if (btn.dataset.print.startsWith("phieu-")) trackUsage("in-phieu", "In phiếu học tập");
    else if (btn.dataset.print.startsWith("the-")) trackUsage("in-the-nhac", "In thẻ nhắc");
    window.print();
  });
}

/* ---------- Chế độ chiếu lớp 16:9 ---------- */
let presenterState = null;
function openPresenter(lesson) {
  trackUsage("chieu-lop", "Chiếu lớp " + lesson.title);
  const slides = [
    ...lesson.terms.map((t) => Object.assign({ kind: "Thuật ngữ" }, t)),
    ...lesson.sentences.map((s) => Object.assign({ kind: "Câu dạy" }, s))
  ];
  presenterState = { lesson, slides, i: 0 };
  const box = $("#presenter");
  box.hidden = false;
  document.body.classList.add("presenting");
  renderSlide();
  if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
}
function renderSlide() {
  if (!presenterState) return;
  const { lesson, slides, i } = presenterState;
  const s = slides[i];
  $("#presenter").innerHTML = `
    <div class="presenter-stage">
      <img class="presenter-img" src="${esc(s.img)}" alt="Minh họa: ${esc(s.vi)}">
      <div class="presenter-text">
        <p class="presenter-kind">${esc(lesson.title)} · ${esc(s.kind)} ${i + 1} / ${slides.length}</p>
        <p class="presenter-en" lang="en">${esc(s.speak || s.en)}</p>
        <p class="presenter-phonetic" data-phonetic>${esc(s.phonetic)}</p>
        <p class="presenter-vi">${esc(s.vi)}</p>
        <div class="btn-row presenter-btns">
          <button class="chip-btn" type="button" data-pres="prev" ${i === 0 ? "disabled" : ""}>Thẻ trước</button>
          <button class="chip-btn primary" type="button" data-pres="listen">${icon("nghe-mau")} Nghe mẫu</button>
          <button class="chip-btn" type="button" data-pres="next" ${i === slides.length - 1 ? "disabled" : ""}>Thẻ tiếp</button>
          <button class="chip-btn" type="button" data-pres="close">Thoát chiếu</button>
        </div>
      </div>
    </div>`;
  applyPhoneticSetting();
  $("#presenter").querySelectorAll("[data-pres]").forEach((btn) => btn.addEventListener("click", () => {
    const act = btn.dataset.pres;
    if (act === "listen") speak(s.speak || s.en);
    if (act === "prev" && presenterState.i > 0) { presenterState.i--; renderSlide(); }
    if (act === "next" && presenterState.i < slides.length - 1) { presenterState.i++; renderSlide(); }
    if (act === "close") closePresenter();
  }));
}
function closePresenter() {
  presenterState = null;
  const box = $("#presenter");
  box.hidden = true; box.innerHTML = "";
  document.body.classList.remove("presenting");
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
document.addEventListener("keydown", (e) => {
  if (!presenterState) return;
  if (e.key === "Escape") closePresenter();
  if (e.key === "ArrowRight" && presenterState.i < presenterState.slides.length - 1) { presenterState.i++; renderSlide(); }
  if (e.key === "ArrowLeft" && presenterState.i > 0) { presenterState.i--; renderSlide(); }
  if (e.key === " ") { e.preventDefault(); const s = presenterState.slides[presenterState.i]; speak(s.speak || s.en); }
});

function updateNextLesson() {
  const link = $("#nextLessonLink");
  if (!link || !DATA) return;
  const next = DATA.lessons.find((l) => partState(l.partId) < 2) || DATA.lessons[DATA.lessons.length - 1];
  link.href = "#/bai-phan-" + next.partId;
  link.innerHTML = icon("lo-trinh") + " Bài sắp dạy của tôi: " + esc(next.title);
}

/* ---------- Cài đặt chung ---------- */
function settingsByte() {
  const v = { auto: 0, female: 1, male: 2 }[store.settings.voice] || 0;
  const r = store.settings.rate <= 0.75 ? 0 : store.settings.rate <= 0.92 ? 1 : 2;
  return v | (r << 2) | (store.settings.phonetic ? 16 : 0);
}
function applySettingsByte(b) {
  store.settings.voice = ["auto", "female", "male"][b & 3] || "auto";
  store.settings.rate = [0.7, 0.85, 1][(b >> 2) & 3] || 0.85;
  store.settings.phonetic = !!(b & 16);
}
function applyPhoneticSetting() {
  document.querySelectorAll("[data-phonetic]").forEach((el) =>
    el.style.display = store.settings.phonetic ? "" : "none");
}
function initSettings() {
  const voice = $("#setVoice"), rate = $("#setRate"), phon = $("#setPhonetic");
  const repeat = $("#setRepeat"), remind = $("#setBackupRemind");
  const syncUI = () => {
    voice.value = store.settings.voice;
    rate.value = String(store.settings.rate);
    phon.checked = !!store.settings.phonetic;
    if (repeat) repeat.value = String(store.settings.repeat || 1);
    if (remind) remind.checked = store.settings.backupRemind !== false;
    applyPhoneticSetting();
  };
  syncUI();
  voice.addEventListener("change", () => { store.settings.voice = voice.value; saveStore(); });
  rate.addEventListener("change", () => { store.settings.rate = Number(rate.value); saveStore(); });
  phon.addEventListener("change", () => { store.settings.phonetic = phon.checked; saveStore(); applyPhoneticSetting(); });
  if (repeat) repeat.addEventListener("change", () => { store.settings.repeat = Number(repeat.value); saveStore(); });
  if (remind) remind.addEventListener("change", () => { store.settings.backupRemind = remind.checked; saveStore(); renderBackupReminder(); });
  $("#testVoiceBtn").addEventListener("click", () => speak("Good morning, class! Let's start our lesson."));
  if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => {};
  else $("#voiceNote").textContent = "Trình duyệt này chưa hỗ trợ giọng đọc. Thầy cô thử Chrome hoặc Edge nhé.";
  return syncUI;
}
let syncSettingsUI = () => {};

/* ---------- Chuyển máy: 1 mã QR + JSON ---------- */
function currentCode() {
  return ProgressCodec.encode(SENTENCE_ORDER.map(stateOf), settingsByte(), store.profile);
}
function renderQR() {
  const canvas = $("#qrCanvas");
  if (!canvas || typeof qrcode === "undefined") return;
  const code = currentCode();
  try {
    const qr = qrcode(0, "M");
    qr.addData(code);
    qr.make();
    const n = qr.getModuleCount(), size = canvas.width, cell = size / (n + 8);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#07332a";
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++)
        if (qr.isDark(r, c)) ctx.fillRect((c + 4) * cell, (r + 4) * cell, Math.ceil(cell), Math.ceil(cell));
    $("#qrNote").textContent =
      `Một mã QR duy nhất chứa toàn bộ tiến trình (mã dài ${code.length} ký tự). ` +
      "Máy mới mở app, bấm “Quét mã QR” hoặc dán mã ở dưới. Tiến độ chỉ lưu trên máy của thầy cô.";
  } catch (e) { /* giữ nguyên mã cũ */ }
}
function previewImport(states, applySettings, profile) {
  const counts = [0, 0, 0, 0];
  states.forEach((s) => counts[s]++);
  const box = $("#importPreview");
  box.hidden = false;
  box.innerHTML = `<p>${profile && profile.name ? `Tiến trình của <strong>${esc(profile.name)}</strong>. ` : ""}Mã này có: ${counts[2] + counts[3]} câu đã thuộc, ${counts[3]} câu đã dùng thật, ${counts[1]} câu đang học.</p>
    <div class="btn-row">
      <button class="chip-btn primary" type="button" id="mergeBtn">Gộp với tiến độ máy này</button>
      <button class="chip-btn" type="button" id="replaceBtn">Thay thế toàn bộ</button>
      <button class="chip-btn" type="button" id="cancelImportBtn">Hủy</button>
    </div>`;
  const apply = (merge) => {
    SENTENCE_ORDER.forEach((id, i) => {
      const incoming = states[i] || 0;
      store.states[id] = merge ? Math.max(stateOf(id), incoming) : incoming;
    });
    if (applySettings) { applySettings(); syncSettingsUI(); }
    if (profile && profile.name && (!merge || !store.profile.name)) {
      store.profile = { name: profile.name, subject: profile.subject || "", grade: profile.grade || "" };
      store.profileSkipped = false;
    }
    saveStore();
    renderProfile(); renderRoadmap(); if (DATA) renderSubjects(DATA.subjects);
    box.innerHTML = "<p>Đã nhận tiến độ. Thầy cô xem lại hải trình chung nhé!</p>";
    document.querySelectorAll("[data-sentence]").forEach((card) => {
      const id = card.dataset.sentence;
      const badge = card.querySelector("[data-state-badge]");
      badge.className = "state-badge s" + stateOf(id);
      badge.textContent = STATE_LABEL[stateOf(id)];
      card.querySelector("[data-used]").checked = stateOf(id) >= 3;
    });
    renderMapStates();
    renderLibrary();
    const cur = parseRoute();
    if (cur.page.startsWith("quan-dao-")) renderBranch(cur.page.slice("quan-dao-".length));
  };
  $("#mergeBtn").addEventListener("click", () => apply(true));
  $("#replaceBtn").addEventListener("click", () => apply(false));
  $("#cancelImportBtn").addEventListener("click", () => { box.hidden = true; });
}
function importFromCode(code) {
  try {
    const { states, settingsByte: sb, profile } = ProgressCodec.decode(code);
    previewImport(states, () => applySettingsByte(sb), profile);
  } catch (e) { alert(e.message); }
}
function initTransfer() {
  renderQR();
  $("#importCodeBtn").addEventListener("click", () => importFromCode($("#importCode").value));
  $("#exportJsonBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({
      app: "thay-co-song-ngu-thcs", version: 1, exportedAt: new Date().toISOString(),
      profile: store.profile, states: store.states, settings: store.settings, evidence: store.evidence, code: currentCode()
    }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "tien-do-thay-co-song-ngu.json";
    a.click();
    URL.revokeObjectURL(a.href);
    store.lastBackupAt = new Date().toISOString();
    saveStore(); renderBackupReminder();
  });
  $("#importJsonFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const mergeEvidence = () => {
        if (Array.isArray(data.evidence)) {
          const seen = new Set(store.evidence.map((e) => e.id));
          data.evidence.forEach((e) => { if (e && e.id && !seen.has(e.id)) store.evidence.push(e); });
          store.evidence.sort((a, b) => String(a.date).localeCompare(String(b.date)));
          renderEvidence();
        }
        if (data.settings) store.settings = Object.assign(store.settings, data.settings);
      };
      if (data.code) {
        try {
          const { states, settingsByte: sb, profile } = ProgressCodec.decode(data.code);
          return previewImport(states, () => { applySettingsByte(sb); mergeEvidence(); }, profile || data.profile);
        } catch (e) { alert(e.message); return; }
      }
      const states = SENTENCE_ORDER.map((id) => (data.states || {})[id] || 0);
      previewImport(states, mergeEvidence, data.profile);
    } catch (err) { alert("File không đúng định dạng tiến độ. Thầy cô chọn lại file JSON đã tải từ app nhé."); }
  });
  const dlQr = $("#downloadQrBtn");
  if (dlQr) dlQr.addEventListener("click", () => {
    renderQR();
    const canvas = $("#qrCanvas");
    const out = document.createElement("canvas");
    out.width = 720; out.height = 720;
    const ctx = out.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 720, 720);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(canvas, 36, 36, 648, 648);
    out.toBlob((blob) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "ma-qr-tien-do-thay-co-song-ngu.png";
      a.click(); URL.revokeObjectURL(a.href);
      store.lastBackupAt = new Date().toISOString(); saveStore(); renderBackupReminder();
    }, "image/png");
  });
  const qrImageInput = $("#importQrImage");
  if (qrImageInput) qrImageInput.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    trackUsage("quet-qr-chuyen-may", "Tải ảnh QR lên");
    try {
      const code = await decodeQrImage(file);
      if (!code) throw new Error("empty");
      importFromCode(code);
    } catch (err) {
      alert("App chưa đọc được mã trong ảnh này. Thầy cô chọn ảnh QR rõ nét, không bị cắt góc, rồi thử lại nhé.");
    }
  });
  $("#scanBtn").addEventListener("click", async () => {
    trackUsage("quet-qr-chuyen-may", "Quét QR chuyển máy");
    const video = $("#scanVideo");
    if (!("BarcodeDetector" in window) || !navigator.mediaDevices) {
      alert("Trình duyệt này chưa quét QR bằng camera được. Thầy cô bấm “Tải ảnh QR lên” để app tự đọc mã, hoặc dán mã/file JSON nhé.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      video.srcObject = stream; video.hidden = false; await video.play();
      const detector = new BarcodeDetector({ formats: ["qr_code"] });
      const tick = async () => {
        if (video.hidden) return;
        const codes = await detector.detect(video).catch(() => []);
        if (codes.length) {
          stream.getTracks().forEach((t) => t.stop());
          video.hidden = true;
          importFromCode(codes[0].rawValue);
          return;
        }
        requestAnimationFrame(tick);
      };
      tick();
    } catch (e) { alert("Chưa mở được camera. Thầy cô kiểm tra quyền camera rồi thử lại nhé."); }
  });
}

/* Đọc mã QR từ ảnh tải lên ngay trên máy (laptop không cần camera).
   Ưu tiên BarcodeDetector của trình duyệt, dự phòng thư viện jsQR tự chứa;
   ảnh không gửi đi đâu cả. */
let jsQrPromise = null;
function loadJsQr() {
  if (window.jsQR) return Promise.resolve(window.jsQR);
  if (!jsQrPromise) jsQrPromise = new Promise((resolve, reject) => {
    const sc = document.createElement("script");
    sc.src = "js/jsqr.min.js";
    sc.onload = () => resolve(window.jsQR);
    sc.onerror = reject;
    document.head.appendChild(sc);
  });
  return jsQrPromise;
}
async function decodeQrImage(file) {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (bitmap && "BarcodeDetector" in window) {
    try {
      const detector = new BarcodeDetector({ formats: ["qr_code"] });
      const codes = await detector.detect(bitmap);
      if (codes.length) return codes[0].rawValue;
    } catch (e) { /* rơi xuống jsQR */ }
  }
  const jsQR = await loadJsQr();
  const img = bitmap || await new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im); im.onerror = reject;
    im.src = URL.createObjectURL(file);
  });
  const maxSide = 1600;
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const found = jsQR(data.data, canvas.width, canvas.height, { inversionAttempts: "attemptBoth" });
  return found ? found.data : null;
}

/* ---------- Tiến độ tổng quan + menu ---------- */
function refreshProgressUI() {
  const done = SENTENCE_ORDER.filter((id) => stateOf(id) >= 2).length;
  const pill = $("#progressPill"), bar = $("#progressBar");
  if (pill) pill.textContent = `${done} / ${SENTENCE_ORDER.length} câu & thuật ngữ đã thuộc`;
  if (bar) bar.style.width = Math.max(4, (done / SENTENCE_ORDER.length) * 100) + "%";
}
function initMenu() {
  const btn = $("#menuBtn"), sidebar = $("#sidebar"), scrim = $("#scrim");
  const close = () => { sidebar.classList.remove("open"); scrim.hidden = true; btn.setAttribute("aria-expanded", "false"); };
  btn.addEventListener("click", () => {
    const open = sidebar.classList.toggle("open");
    scrim.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
  });
  scrim.addEventListener("click", close);
  sidebar.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
  document.querySelectorAll(".nav-item").forEach((a) => a.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((x) => x.classList.remove("is-active"));
    a.classList.add("is-active");
  }));
}
function prefetchImages(urls) {
  const run = () => urls.forEach((u) => { const i = new Image(); i.src = u; });
  if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 4000 });
  else setTimeout(run, 1500);
}


/* ---------- Phần 6: sổ minh chứng + thư viện + nhắc sao lưu ---------- */
function lessonOptionsHTML() {
  if (!DATA) return "";
  const common = DATA.lessons.map((l) =>
    `<option value="${esc(l.title)}">Hải trình chung · ${esc(l.title)}</option>`).join("");
  const branch = allBranchLessons().map(({ branch, lesson }) =>
    `<option value="${esc(lesson.title)}">${esc(branch.name)} · ${esc(lesson.title)}</option>`).join("");
  return common + branch + `<option value="Bài khác">Bài khác (ghi rõ ở ghi chú)</option>`;
}
function renderEvidence() {
  const list = $("#evidenceList"), stats = $("#evidenceStats");
  if (!list) return;
  const ev = [...store.evidence].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const classes = new Set(ev.map((e) => e.className).filter(Boolean));
  const sentences = ev.reduce((n, e) => n + (Number(e.sentenceCount) || 0), 0);
  if (stats) stats.innerHTML =
    `<span class="pill">${ev.length} tiết đã nhúng tiếng Anh</span>` +
    `<span class="pill pill-soft">${classes.size} lớp</span>` +
    `<span class="pill pill-soft">${sentences} lượt câu đã dùng</span>`;
  list.innerHTML = ev.length ? ev.map((e) => `
    <article class="evidence-item">
      <div><strong>${esc(e.date)} · Lớp ${esc(e.className || "—")}</strong>
      <p>${esc(e.lesson || "")}</p>
      ${e.sentences ? `<p class="evidence-sentences" lang="en">${esc(e.sentences)}</p>` : ""}
      ${e.note ? `<p class="panel-note">${esc(e.note)}</p>` : ""}</div>
      <button class="chip-btn" type="button" data-evidence-delete="${esc(e.id)}">Xóa</button>
    </article>`).join("")
    : `<p class="panel-note">Chưa có tiết nào trong sổ. Dạy xong một tiết có chêm tiếng Anh, thầy cô ghi lại ở biểu mẫu bên trên nhé.</p>`;
  list.querySelectorAll("[data-evidence-delete]").forEach((btn) =>
    btn.addEventListener("click", () => {
      store.evidence = store.evidence.filter((e) => e.id !== btn.dataset.evidenceDelete);
      saveStore(); renderEvidence();
    }));
}
function initEvidence() {
  const form = $("#evidenceForm");
  if (!form) return;
  const dateInput = $("#evDate");
  if (dateInput && !dateInput.value) dateInput.value = new Date().toISOString().slice(0, 10);
  const sel = $("#evLesson");
  if (sel) sel.innerHTML = lessonOptionsHTML();
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const sentences = $("#evSentences").value.trim();
    store.evidence.push({
      id: "ev-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      date: dateInput.value || new Date().toISOString().slice(0, 10),
      className: $("#evClass").value.trim(),
      lesson: sel.value,
      sentences,
      sentenceCount: sentences ? sentences.split(/[\n;]+/).map((x) => x.trim()).filter(Boolean).length : 0,
      note: $("#evNote").value.trim()
    });
    saveStore(); renderEvidence();
    trackUsage("ghi-so-minh-chung", "Ghi sổ minh chứng");
    $("#evSentences").value = ""; $("#evNote").value = "";
    $("#evidenceMsg").textContent = "Đã ghi vào sổ minh chứng trên máy của thầy cô.";
  });
  const csvBtn = $("#exportEvidenceBtn");
  if (csvBtn) csvBtn.addEventListener("click", () => {
    const rows = [["Ngày", "Lớp", "Bài", "Câu tiếng Anh đã dùng", "Số câu", "Ghi chú"]];
    store.evidence.forEach((e) => rows.push([e.date, e.className, e.lesson, e.sentences, e.sentenceCount, e.note]));
    const csv = "\ufeff" + rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "so-minh-chung-song-ngu.csv";
    a.click(); URL.revokeObjectURL(a.href);
  });
  const printBtn = $("#printEvidenceBtn");
  if (printBtn) printBtn.addEventListener("click", () => {
    document.querySelectorAll(".print-only-one").forEach((el) => el.classList.remove("print-only-one"));
    $("#evidencePrint").classList.add("print-only-one");
    window.print();
  });
  renderEvidence();
}
function renderLibrary() {
  const box = $("#libraryList");
  if (!box || !DATA) return;
  const items = [];
  DATA.lessons.forEach((l) => l.sentences.forEach((x) => items.push({ ...x, where: l.title })));
  allBranchLessons().forEach(({ branch, lesson }) =>
    [...lesson.terms, ...lesson.sentences].forEach((x) => items.push({ ...x, where: lesson.title })));
  const learned = items.filter((x) => stateOf(x.id) >= 2);
  const used = items.filter((x) => stateOf(x.id) >= 3);
  const show = [...used, ...learned.filter((x) => stateOf(x.id) === 2)].slice(0, 24);
  const reviewing = items.filter((x) => stateOf(x.id) === 1).slice(0, 12);
  box.innerHTML = `<p class="panel-note">Thầy cô đã thuộc <strong>${learned.length}</strong> câu và thuật ngữ, trong đó <strong>${used.length}</strong> câu đã nói thật trước lớp.</p>` +
    (reviewing.length ? `<h3 class="lib-sub">Câu đang học, ôn lại cho thuộc</h3><ul class="reminder-list library-list">${reviewing.map((x) =>
      `<li><b lang="en">${esc(x.speak || x.en)}</b><span>${esc(x.vi)} · ${esc(x.where)}</span><button class="chip-btn" type="button" data-review-speak="${esc(x.speak || x.en)}">${icon("nghe-mau")} Nghe mẫu</button></li>`).join("")}</ul>` : "") +
    (show.length ? `<ul class="reminder-list library-list">${show.map((x) =>
      `<li><b lang="en">${esc(x.speak || x.en)}</b><span>${esc(x.vi)} · ${esc(x.where)} · ${STATE_LABEL[stateOf(x.id)]}</span></li>`).join("")}</ul>`
      : `<p class="panel-note">Học xong câu đầu tiên, thư viện của thầy cô sẽ hiện ở đây.</p>`);
  box.querySelectorAll("[data-review-speak]").forEach((btn) =>
    btn.addEventListener("click", () => speak(btn.dataset.reviewSpeak)));
}
function renderBackupReminder() {
  const box = $("#backupReminder");
  if (!box) return;
  const hasProgress = SENTENCE_ORDER.some((id) => stateOf(id) > 0) || store.evidence.length > 0;
  const last = store.lastBackupAt ? new Date(store.lastBackupAt).getTime() : 0;
  const snooze = store.backupSnoozeUntil ? new Date(store.backupSnoozeUntil).getTime() : 0;
  const due = store.settings.backupRemind !== false && hasProgress &&
    Date.now() > snooze && (!last || Date.now() - last > 30 * 24 * 3600 * 1000);
  box.hidden = !due;
  if (!due) return;
  box.innerHTML = `<p><strong>Nhắc sao lưu nhẹ nhàng:</strong> tiến độ và sổ minh chứng chỉ nằm trên máy này. Thầy cô tải file JSON hoặc chụp mã QR cất đi, đổi máy là khôi phục được ngay.</p>
    <div class="btn-row"><a class="chip-btn primary" href="#/cai-dat">Sao lưu ngay</a>
    <button class="chip-btn" type="button" id="snoozeBackupBtn">Nhắc lại sau 7 ngày</button></div>`;
  $("#snoozeBackupBtn").addEventListener("click", () => {
    store.backupSnoozeUntil = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
    saveStore(); renderBackupReminder();
  });
}

/* ---------- Đăng nhập kiểu riêng: tên người học lưu trên máy ---------- */
function profileSubjectName() {
  const s = DATA && DATA.subjects.find((x) => x.slug === store.profile.subject);
  return s ? s.name : "";
}
function renderProfile() {
  const name = (store.profile.name || "").trim();
  const label = name || "Đăng nhập";
  const t = $("#loginBtnText"); if (t) t.textContent = label;
  const top = $("#loginBtnTop"); if (top) top.textContent = label;
  const greet = $("#heroGreet");
  if (greet) {
    greet.hidden = !name;
    greet.textContent = name ? `Chào ${name}${profileSubjectName() ? " · " + profileSubjectName() : ""}${store.profile.grade ? " khối " + store.profile.grade : ""}, hôm nay mình học tiếp nhé!` : "";
  }
}
function openProfileModal() {
  const modal = $("#profileModal");
  if (!modal) return;
  $("#profileName").value = store.profile.name || "";
  const sel = $("#profileSubject");
  if (DATA && sel.options.length <= 1) {
    DATA.subjects.forEach((s) => {
      const o = document.createElement("option");
      o.value = s.slug; o.textContent = s.name; sel.appendChild(o);
    });
  }
  sel.value = store.profile.subject || "";
  $("#profileGrade").value = store.profile.grade || "";
  $("#profileTitle").textContent = store.profile.name ? "Hồ sơ của " + store.profile.name : "Chào thầy cô!";
  modal.hidden = false;
  setTimeout(() => $("#profileName").focus(), 60);
}
function closeProfileModal() { const m = $("#profileModal"); if (m) m.hidden = true; }
function initProfile() {
  renderProfile();
  ["#loginBtn", "#loginBtnTop"].forEach((sel) => {
    const b = $(sel); if (b) b.addEventListener("click", openProfileModal);
  });
  $("#profileSkip").addEventListener("click", () => {
    store.profileSkipped = true; saveStore(); closeProfileModal();
  });
  $("#profileTransferLink").addEventListener("click", closeProfileModal);
  $("#profileModal").addEventListener("click", (e) => { if (e.target.id === "profileModal") closeProfileModal(); });
  $("#profileForm").addEventListener("submit", (e) => {
    e.preventDefault();
    store.profile = {
      name: $("#profileName").value.trim().slice(0, 60),
      subject: $("#profileSubject").value,
      grade: $("#profileGrade").value
    };
    store.profileSkipped = false;
    saveStore(); renderProfile(); renderRoadmap();
    if (DATA) renderSubjects(DATA.subjects);
    closeProfileModal();
  });
}

/* ---------- Lộ trình của tôi (trang thật) ---------- */
function nextSuggestion() {
  if (!DATA) return null;
  const myBranch = (DATA.branches || []).find((b) => b.slug === store.profile.subject);
  if (myBranch) {
    const lesson = myBranch.lessons.find((l) => branchLessonState(l) < 2);
    if (lesson) return { href: "#/" + lessonAnchor(myBranch, lesson), label: `${myBranch.name} khối ${lesson.grade} · ${lesson.topic}` };
  }
  const part = DATA.lessons.find((l) => partState(l.partId) < 2);
  if (part) return { href: "#/bai-phan-" + part.partId, label: part.title };
  return { href: "#/phan-mon", label: "Vào quần đảo môn học để học tiếp" };
}
function renderRoadmap() {
  const box = $("#roadmapBox");
  if (!box || !DATA) return;
  const done = SENTENCE_ORDER.filter((id) => stateOf(id) >= 2).length;
  const used = SENTENCE_ORDER.filter((id) => stateOf(id) >= 3).length;
  const learning = SENTENCE_ORDER.filter((id) => stateOf(id) === 1).length;
  const pct = Math.round((done / SENTENCE_ORDER.length) * 100);
  const currentPart = DATA.lessons.find((l) => partState(l.partId) === 1) ||
    DATA.lessons.find((l) => partState(l.partId) < 2);
  const openedSubjects = (DATA.branches || []).filter((b) =>
    b.lessons.some((l) => [...l.terms, ...l.sentences].some((x) => stateOf(x.id) > 0)));
  const reviewItems = [];
  DATA.lessons.forEach((l) => l.sentences.forEach((x) => { if (stateOf(x.id) === 1) reviewItems.push({ ...x, where: l.title }); }));
  allBranchLessons().forEach(({ lesson }) => [...lesson.terms, ...lesson.sentences]
    .forEach((x) => { if (stateOf(x.id) === 1) reviewItems.push({ ...x, where: lesson.title }); }));
  const next = nextSuggestion();
  const name = (store.profile.name || "").trim();
  const started = done + learning + used > 0;
  box.innerHTML = `
    <div class="roadmap-grid">
      <article class="panel roadmap-main">
        <h3>${icon("lo-trinh")} ${name ? "Lộ trình của " + esc(name) : "Lộ trình của thầy cô"}</h3>
        ${started ? `
        <p class="roadmap-big">${pct}% <span>đã thuộc (${done}/${SENTENCE_ORDER.length} câu & thuật ngữ)</span></p>
        <ul class="roadmap-facts">
          <li>Đang học dở: <strong>${learning} câu</strong></li>
          <li>Đã nói thật trước lớp: <strong>${used} câu</strong></li>
          <li>Đảo hải trình chung đang tới: <strong>${currentPart ? esc(currentPart.title) : "Đã qua hết 9 đảo"}</strong></li>
          <li>Môn đã mở: <strong>${openedSubjects.length ? openedSubjects.map((b) => esc(b.name)).join(", ") : "chưa mở môn nào"}</strong></li>
          <li>Sổ minh chứng: <strong>${store.evidence.length} tiết</strong> đã ghi</li>
        </ul>` : `
        <p>Thầy cô chưa học câu nào. Bắt đầu rất nhẹ: học Phần 1 chào lớp trong 15 phút, mai vào lớp nói được ngay 6 câu đầu tiên.</p>
        <ol class="roadmap-start">
          <li>Bấm <strong>Học tiếp</strong> ở dưới để vào bài gợi ý.</li>
          <li>Nghe mẫu, đọc theo cho máy chấm, gặp tình huống thì nói cả cụm.</li>
          <li>Sau tiết dạy thật, quay lại đánh dấu câu đã nói và ghi sổ minh chứng.</li>
        </ol>`}
        <div class="btn-row">
          <a class="btn btn-primary" href="${next.href}">${icon("bai-hoc")} Học tiếp: ${esc(next.label)}</a>
          <a class="chip-btn" href="#/phan-chung">${icon("ban-do")} Xem hải trình chung — 9 đảo</a>
          <a class="chip-btn" href="#/phan-mon">${icon("phan-mon")} Vào quần đảo môn học</a>
        </div>
      </article>
      <article class="panel">
        <h3>${icon("doc-theo")} Câu chưa thuộc, ôn lại</h3>
        ${reviewItems.length ? `<ul class="reminder-list library-list">${reviewItems.slice(0, 8).map((x) =>
          `<li><b lang="en">${esc(x.speak || x.en)}</b><span>${esc(x.vi)} · ${esc(x.where)}</span></li>`).join("")}</ul>
          <p><a class="chip-btn" href="#/luyen-noi">${icon("nghe-mau")} Vào luyện nói & thư viện</a></p>`
        : `<p class="panel-note">Chưa có câu nào đang học dở. Học bài mới, câu chưa thuộc sẽ nằm ở đây để ôn.</p>`}
      </article>
    </div>`;
}

/* ---------- Trang Phiếu & kiểm tra ---------- */
function renderWorksheets() {
  const box = $("#worksheetList");
  if (!box || !DATA) return;
  box.innerHTML = `<div class="grid grid-subjects">${allBranchLessons().map(({ branch, lesson }) => `
    <article class="card"><div class="card-body">
      <p class="card-en">${esc(branch.name)} · Khối ${lesson.grade}</p>
      <h3>${esc(lesson.topic)}</h3>
      <p>Phiếu song ngữ ${lesson.worksheet.items.length} mục + kiểm tra nhanh ${lesson.worksheet.quiz.length} câu có tiếng Anh.</p>
      <p style="margin-top:10px"><a class="chip-btn primary" href="#/${lessonAnchor(branch, lesson)}?den=phieu-${branch.slug}-${lesson.grade}">${icon("phieu")} Mở phiếu của bài</a></p>
    </div></article>`).join("")}</div>`;
}


/* ---------- Định tuyến: mỗi tính năng một trang riêng ---------- */
const PAGE_OF = {
  "tong-quan": "tong-quan", "lo-trinh": "lo-trinh", "phan-chung": "phan-chung",
  "hai-trinh": "phan-chung", "phan-mon": "phan-mon", "luyen-noi": "luyen-noi",
  "thu-vien": "luyen-noi", "phieu-kiem-tra": "phieu-kiem-tra",
  "so-minh-chung": "so-minh-chung", "cai-dat": "cai-dat", "dong-bo": "cai-dat"
};
function parseRoute() {
  let hash = decodeURIComponent(location.hash || "").replace(/^#\/?/, "");
  const [pagePart, query] = hash.split("?");
  const params = new URLSearchParams(query || "");
  let page = pagePart || "tong-quan";
  if (page === "the-mau") page = "tong-quan";
  return { page, den: params.get("den") || "" };
}
function tagPages() {
  const tag = (el, page) => { if (el) { el.classList.add("page"); el.dataset.page = page; } };
  tag($(".hero"), "tong-quan"); tag($("#the-mau"), "tong-quan"); tag($("#dong-bo"), "tong-quan");
  tag($("#lo-trinh"), "lo-trinh");
  tag($("#phan-chung"), "phan-chung"); tag($("#hai-trinh"), "phan-chung");
  tag($("#phan-mon"), "phan-mon");
  tag($("#phieu-kiem-tra"), "phieu-kiem-tra");
  tag($("#thu-vien"), "luyen-noi");
  tag($("#so-minh-chung"), "so-minh-chung");
  tag($("#cai-dat"), "cai-dat");
  document.querySelectorAll("#lessonsContainer > section").forEach((el) => tag(el, el.id));
  document.querySelectorAll("#branchesContainer > section").forEach((el) => tag(el, el.id));
}
function navKeyFor(page) {
  if (page.startsWith("bai-phan-")) return "phan-chung";
  if (page.startsWith("quan-dao-") || page.startsWith("bai-")) return "phan-mon";
  return PAGE_OF[page] || page;
}
let currentPage = "";
function applyRoute() {
  const { page, den } = parseRoute();
  let target = page;
  if (DATA) {
    if (page.startsWith("bai-phan-")) openCommonLesson(page.slice("bai-phan-".length));
    else if (page.startsWith("quan-dao-")) renderBranch(page.slice("quan-dao-".length));
    else if (page.startsWith("bai-")) {
      const found = allBranchLessons().find(({ branch, lesson }) => lessonAnchor(branch, lesson) === page);
      if (found) openBranchLesson(found.lesson.id, false);
    }
    if (page === "lo-trinh") renderRoadmap();
    if (page === "luyen-noi") renderLibrary();
    if (page === "phieu-kiem-tra") renderWorksheets();
    if (page === "phan-mon") renderSubjects(DATA.subjects);
  }
  tagPages();
  const pages = document.querySelectorAll(".page");
  const known = Array.from(pages).some((el) => el.dataset.page === target);
  if (!known) target = "tong-quan";
  pages.forEach((el) => el.classList.toggle("is-active", el.dataset.page === target));
  const navKey = navKeyFor(target);
  document.querySelectorAll(".nav-item").forEach((a) => {
    const href = (a.getAttribute("href") || "").replace(/^#\//, "");
    a.classList.toggle("is-active", href === navKey || (navKey === "phan-chung" && href === "phan-chung"));
  });
  const PAGE_TITLES = {
    "tong-quan": "Tổng quan", "lo-trinh": "Lộ trình của tôi",
    "phan-chung": "Hải trình chung — 9 đảo", "phan-mon": "Quần đảo môn học",
    "luyen-noi": "Luyện nói & thư viện", "phieu-kiem-tra": "Phiếu & kiểm tra",
    "so-minh-chung": "Sổ minh chứng", "cai-dat": "Cài đặt & chuyển máy"
  };
  const titleKey = target.startsWith("bai-phan-") ? "phan-chung"
    : (target.startsWith("quan-dao-") || target.startsWith("bai-")) ? "phan-mon" : target;
  document.title = (PAGE_TITLES[titleKey] ? PAGE_TITLES[titleKey] + " · " : "") + "Thầy Cô Song Ngữ — THCS";
  const changed = target !== currentPage;
  currentPage = target;
  if (den) {
    const el = document.getElementById(den);
    if (el) setTimeout(() => el.scrollIntoView({ block: "start" }), 60);
  } else if (changed) {
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }
  const sidebar = $("#sidebar"), scrim = $("#scrim");
  if (sidebar) sidebar.classList.remove("open");
  if (scrim) scrim.hidden = true;
}
window.addEventListener("hashchange", applyRoute);

/* ---------- Đồng bộ nội dung nền + thanh tiến trình góc menu ----------
   Vào app ngay với khung + dữ liệu lõi; tài nguyên còn lại tải nền vào cache,
   thanh nhỏ ở menu hiện % thật, đủ thì "Đã đồng bộ 100%". Mất mạng thì giữ
   nguyên phần đã có, không hiện lỗi kỹ thuật. */
const SYNC_ASSETS = [
  "index.html", "css/style.css", "js/app.js", "js/progress-codec.js", "js/qrcode.min.js",
  "js/jsqr.min.js", "data/content.json", "manifest.webmanifest",
  "assets/hero/hero-thay-co-song-ngu.webp",
  "assets/ban-do/hai-trinh-ngang.webp", "assets/ban-do/hai-trinh-doc.webp",
  ...["an-chu","bai-hoc","ban-do","brand","cai-dat","chieu-lop","doc-theo","ghi-am","hien-chu",
      "hoan-thanh","hoat-dong","in-the","kiem-tra","lo-trinh","menu","meo","nghe-mau","nhap-len",
      "phan-chung","phan-mon","phieu","quet-qr","tai-xuong","the-nhac","thu-vien","tinh-huong","tong-quan"]
      .map((n) => `assets/icons-custom/${n}.png`),
  "assets/icons/icon-192.png", "assets/icons/icon-512.png",
  ...["cong-nghe","giao-duc-cong-dan","giao-duc-dia-phuong","giao-duc-the-chat","hoat-dong-trai-nghiem",
      "khoa-hoc-tu-nhien","lich-su-dia-li","nghe-thuat","ngu-van","thu-vien","tin-hoc","toan"]
      .map((n) => `assets/mon-hoc/${n}.webp`),
  ...["phan-1-chao-mo-dau","phan-2-on-dinh-lop","phan-3-gioi-thieu-bai","phan-4-ra-lenh-hoat-dong",
      "phan-5-dat-cau-hoi","phan-6-khen-nhan-xet","phan-7-chuyen-hoat-dong","phan-8-chot-bai","phan-9-cau-cuu-nguy"]
      .map((n) => `assets/phan-chung/${n}.webp`),
  ...["congnghe","gdcd","gddp","gdtc","hdtn","khtn","lsdl","nghethuat","nguvan","tinhoc","toan"]
      .flatMap((n) => [`assets/ban-do/quan-dao-${n}-ngang.webp`, `assets/ban-do/quan-dao-${n}-doc.webp`])
];
function setSyncUI(pct) {
  const done = pct >= 100;
  const label = $("#syncLabel"), pctEl = $("#syncPct"), fill = $("#syncFill"), mini = $("#syncMini");
  if (label) label.textContent = done ? "Đã đồng bộ nội dung" : "Đang đồng bộ nội dung…";
  if (pctEl) pctEl.textContent = pct + "%";
  if (fill) fill.style.width = pct + "%";
  if (mini) mini.textContent = done ? "Đã đồng bộ 100%" : `Đang đồng bộ ${pct}%`;
}
async function syncContent() {
  if (!("caches" in window)) { setSyncUI(100); return; }
  try {
    const cache = await caches.open("thay-co-song-ngu-v1.1.1-doi-ten");
    const total = SYNC_ASSETS.length;
    let have = 0;
    const missing = [];
    for (const url of SYNC_ASSETS) {
      if (await cache.match(url)) have++;
      else missing.push(url);
    }
    setSyncUI(Math.round((have / total) * 100));
    if (!missing.length) return;
    let idx = 0;
    const worker = async () => {
      while (idx < missing.length) {
        const url = missing[idx++];
        try {
          const res = await fetch(url);
          if (res.ok) { await cache.put(url, res.clone()); have++; }
        } catch (e) { /* mất mạng: giữ phần đã có, lần sau đồng bộ tiếp */ }
        setSyncUI(Math.round((have / total) * 100));
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    setSyncUI(Math.round((have / total) * 100));
  } catch (e) { /* không hiện lỗi kỹ thuật */ }
}


async function init() {
  trackUsage("mo-app", "Mở app");
  initUsageLinks();
  initMenu();
  initProfile();
  syncSettingsUI = initSettings();
  tagPages();
  applyRoute(); /* khung trang hiện ngay, không chờ tải hết */
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  syncContent();
  try {
    const res = await fetch("data/content.json");
    DATA = await res.json();
    renderMap(DATA.parts, DATA.subjects);
    renderParts(DATA.parts);
    renderSubjects(DATA.subjects);
    renderSamples(DATA.samples);
    renderLessons(DATA.lessons);
    if (DATA.branches) renderBranches(DATA.branches);
    updateNextLesson();
    initEvidence();
    renderLibrary();
    renderRoadmap();
    renderWorksheets();
    renderProfile();
    bindPrintButtons();
    applyRoute();
  } catch (e) { /* giữ khung trang, không hiện lỗi kỹ thuật */ }
  initViewToggle();
  initTransfer();
  renderBackupReminder();
  refreshProgressUI();
  /* Máy mới vào thẳng trang chuyển máy thì để thầy cô quét/tải QR trước,
     không bật hộp nhập tên che mất nút nhận tiến độ. */
  if (!store.profile.name && !store.profileSkipped && parseRoute().page !== "cai-dat") {
    setTimeout(openProfileModal, 700);
  }
}
document.addEventListener("DOMContentLoaded", init);
