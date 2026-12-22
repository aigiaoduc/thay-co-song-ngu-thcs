"use strict";
/* Lộ trình dẫn dắt kiểu Duolingo (chỉ học cơ chế dẫn dắt, không sao chép
   thương hiệu/hình ảnh): vào app là biết học gì tiếp theo, một nút chính,
   buổi học ngắn 5 phút từng bước, ôn ngắt quãng tự chen vào.
   Dữ liệu lộ trình lưu riêng trên máy (tcsn-path-v1), không đụng tiến độ
   câu/QR/sổ minh chứng cũ. */
const PATH_KEY = "tcsn-path-v1";
let pathStore = (() => {
  try {
    return Object.assign(
      { dailyGoal: 10, xp: 0, days: [], review: {}, doneSessions: {}, current: null, pinned: [], recent: [], onboarded: false },
      JSON.parse(localStorage.getItem(PATH_KEY) || "{}"));
  } catch (e) {
    return { dailyGoal: 10, xp: 0, days: [], review: {}, doneSessions: {}, current: null, pinned: [], recent: [], onboarded: false };
  }
})();
function savePath() { try { localStorage.setItem(PATH_KEY, JSON.stringify(pathStore)); } catch (e) {} }
const todayKey = () => new Date().toISOString().slice(0, 10);
function streakDays() {
  const set = new Set(pathStore.days);
  let n = 0; const d = new Date();
  if (!set.has(todayKey())) d.setDate(d.getDate() - 1);
  while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function markToday() {
  if (!pathStore.days.includes(todayKey())) { pathStore.days.push(todayKey()); savePath(); }
}

/* ---------- Ôn ngắt quãng ---------- */
const REVIEW_STEPS = [1, 3, 7, 14, 30];
function scheduleReview(id, correct) {
  const r = pathStore.review[id] || { step: 0 };
  r.step = correct ? Math.min(r.step + 1, REVIEW_STEPS.length - 1) : 0;
  const d = new Date(); d.setDate(d.getDate() + REVIEW_STEPS[r.step]);
  r.due = d.toISOString().slice(0, 10);
  pathStore.review[id] = r; savePath();
}
window.PathQueueReview = function (ids) {
  (ids || []).forEach((id) => {
    if (!id) return;
    const d = new Date(); d.setDate(d.getDate() + 1);
    pathStore.review[id] = { step: 0, due: d.toISOString().slice(0, 10) };
  });
  savePath();
};
function itemIndex() {
  const map = {};
  if (!DATA) return map;
  DATA.lessons.forEach((l) => l.sentences.forEach((x) => { map[x.id] = { ...x, where: l.title, href: "#/bai-phan-" + l.partId }; }));
  allBranchLessons().forEach(({ branch, lesson }) =>
    [...lesson.terms, ...lesson.sentences].forEach((x) => {
      map[x.id] = { ...x, where: `${branch.name} khối ${lesson.grade} · ${lesson.topic}`, href: "#/" + lessonAnchor(branch, lesson) };
    }));
  return map;
}
function dueReviewItems(cap) {
  const idx = itemIndex(); const t = todayKey();
  return Object.keys(pathStore.review)
    .filter((id) => pathStore.review[id].due <= t && idx[id])
    .sort((a, b) => pathStore.review[a].due.localeCompare(pathStore.review[b].due))
    .slice(0, cap || 5).map((id) => idx[id]);
}

/* ---------- Sinh lộ trình cá nhân ---------- */
function chunk(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}
function lessonSessions(kind, lesson, branch) {
  const items = kind === "common" ? lesson.sentences : [...lesson.terms, ...lesson.sentences];
  const title = kind === "common" ? lesson.title : `${branch.name} khối ${lesson.grade} · ${lesson.topic}`;
  const href = kind === "common" ? "#/bai-phan-" + lesson.partId : "#/" + lessonAnchor(branch, lesson);
  return chunk(items, 5).map((part, i, all) => ({
    id: `${kind === "common" ? "c" + lesson.partId : lesson.id}-b${i + 1}`,
    kind, lessonId: kind === "common" ? "phan-" + lesson.partId : lesson.id,
    title, href, part: i + 1, parts: all.length,
    items: part, clusters: lesson.clusters || [], quiz: (lesson.worksheet && lesson.worksheet.quiz) || []
  }));
}
function buildPath() {
  if (!DATA) return { stages: [], nodes: [] };
  const branch = (DATA.branches || []).find((b) => b.slug === store.profile.subject);
  const grade = Number(store.profile.grade) || 0;
  const subjectLessons = branch
    ? branch.lessons.filter((l) => !grade || l.grade === grade)
    : [];
  const common = DATA.lessons.slice().sort((a, b) => a.partId - b.partId);
  const seg = (name, sessions) => ({ name, sessions });
  const stages = [];
  const subj = (from, to) => subjectLessons.slice(from, to)
    .flatMap((l) => lessonSessions("subject", l, branch));
  const com = (from, to) => common.slice(from, to).flatMap((l) => lessonSessions("common", l));
  stages.push(seg("Chặng 1 · Vào lớp tự tin", com(0, 3)));
  if (subjectLessons.length) stages.push(seg(`Chặng 2 · ${branch.name} khối ${grade || ""} — bài đầu tiên`, subj(0, 2)));
  stages.push(seg("Chặng 3 · Điều khiển hoạt động", com(3, 6)));
  if (subjectLessons.length > 2) stages.push(seg(`Chặng 4 · ${branch.name} — đi sâu vào bài dạy`, subj(2, 4)));
  stages.push(seg("Chặng 5 · Chốt bài và cứu nguy", com(6, 9)));
  if (subjectLessons.length > 4) stages.push(seg(`Chặng 6 · ${branch.name} — trọn khối ${grade || ""}`, subj(4)));
  const nodes = [];
  stages.forEach((st, si) => st.sessions.forEach((s) => { s.stage = si; s.stageName = st.name; nodes.push(s); }));
  return { stages, nodes, branch };
}
function nodeDone(node) {
  return !!pathStore.doneSessions[node.id] || node.items.every((x) => stateOf(x.id) >= 2);
}
function currentNode(nodes) { return nodes.find((n) => !nodeDone(n)) || null; }
window.PathSummary = function () {
  const { nodes, stages } = buildPath();
  const cur = currentNode(nodes);
  const doneCount = nodes.filter(nodeDone).length;
  const stageNodes = cur ? nodes.filter((n) => n.stage === cur.stage) : [];
  return {
    xp: pathStore.xp, streak: streakDays(), goal: pathStore.dailyGoal,
    due: dueReviewItems(99).length, doneCount, total: nodes.length,
    stageName: cur ? cur.stageName : "Đã đi hết lộ trình",
    stageDone: stageNodes.filter(nodeDone).length, stageTotal: stageNodes.length,
    current: cur, stages
  };
};
window.PathSetGoal = function (g) { pathStore.dailyGoal = Number(g) || 10; savePath(); };

/* ---------- Trang chủ lộ trình ---------- */
function renderPathHome() {
  const box = $("#pathHome");
  if (!box || !DATA) return;
  const { stages, nodes, branch } = buildPath();
  const cur = currentNode(nodes);
  const due = dueReviewItems(5);
  const name = (store.profile.name || "").trim();
  const isNew = nodes.every((n) => !nodeDone(n)) && !Object.keys(store.states).length;
  const stageNodes = cur ? nodes.filter((n) => n.stage === cur.stage) : [];
  const stageDone = stageNodes.filter(nodeDone).length;
  const pinned = pathStore.pinned.map((id) => findLessonById(id)).filter(Boolean);
  let nodeIdx = 0;
  const stageArt = ["chang-1-khoi-hanh", "chang-2-mon-hoc", "chang-3-hai-dang", "chang-2-mon-hoc", "chang-3-hai-dang", "chang-4-dich-den"];
  const pathHTML = stages.map((st, si) => `
    <section class="path-map" aria-label="${esc(st.name)}">
    <img class="path-map-art${si === 3 || si === 4 ? " is-flip" : ""}" src="assets/ban-do/lo-trinh/${stageArt[Math.min(si, stageArt.length - 1)]}.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">
    <div class="path-stage"><span>${esc(st.name)}</span></div>
    ${st.sessions.map((n) => {
      const i = nodeIdx++;
      const done = nodeDone(n);
      const isCur = cur && n.id === cur.id;
      const locked = !done && !isCur;
      const off = [0, 56, 84, 56, 0, -56, -84, -56][i % 8];
      return `<div class="path-node-wrap" style="--off:${off}px">
        <button type="button" class="path-node ${done ? "is-done" : isCur ? "is-current" : "is-locked"}"
          data-node="${n.id}" aria-label="${esc(n.title)} buổi ${n.part}/${n.parts}${done ? " đã xong" : isCur ? " đang tới" : " sắp tới"}">
          ${done ? "✓" : isCur ? "★" : n.part}
        </button>
        <div class="path-node-label ${isCur ? "is-current" : ""}" data-node-label="${n.id}" title="${locked ? "Bến sắp tới" : ""}">
          <strong>${esc(shortTitle(n))}</strong>
          <small>Buổi ${n.part}/${n.parts} · ${n.items.length} câu · 5 phút</small>
          ${isCur ? `<button type="button" class="btn btn-primary path-start" data-node="${n.id}">Học tiếp buổi này</button>` : ""}
        </div>
      </div>`;
    }).join("")}</section>`).join("");
  box.innerHTML = `
    <div class="path-hero">
      <div>
        <p class="eyebrow">LỘ TRÌNH CỦA THẦY CÔ · APP DẪN, THẦY CÔ CHỈ CẦN BẤM HỌC TIẾP</p>
        <h1>${name ? "Chào " + esc(name) + "," : "Chào thầy cô,"}<br>hôm nay mình học <span class="hl">${due.length ? "ôn " + due.length + " câu + " : ""}1 buổi 5 phút</span>.</h1>
        <p class="hero-lead">${cur
          ? `Buổi hôm nay: <strong>${esc(cur.title)}</strong> (buổi ${cur.part}/${cur.parts}) — ${cur.items.length} câu cốt lõi, nghe mẫu, nói thử, một tình huống lớp thật.`
          : "Thầy cô đã đi hết lộ trình này. Ôn lại bằng trò chơi hoặc tự chọn bài khác nhé."}</p>
        ${branch ? "" : `<p class="panel-note">Chọn môn/khối trong hồ sơ để lộ trình xen đúng bài thầy cô sắp dạy. <button type="button" class="chip-btn" id="pathPickSubject">Chọn môn của tôi</button></p>`}
        <div class="path-cta-row">
          ${cur ? `<button type="button" class="btn btn-primary btn-big" id="pathMainCta" data-node="${cur.id}">${isNew ? "Bắt đầu bài đầu tiên · 5 phút" : "Học tiếp · 5 phút"}</button>` : ""}
          <a class="chip-btn" href="#/tu-chon">Sắp vào tiết? Tìm bài gấp</a>
        </div>
        <ul class="path-stats">
          <li><strong>${streakDays()}</strong> ngày liên tiếp</li>
          <li><strong>${pathStore.xp}</strong> điểm kinh nghiệm</li>
          <li><strong>${pathStore.dailyGoal} phút</strong> mục tiêu mỗi ngày</li>
          <li>${cur ? `<strong>${esc(cur.stageName.split("·")[0].trim())}</strong> ${stageDone}/${stageNodes.length} buổi` : "Hoàn thành lộ trình"}</li>
        </ul>
        ${pinned.length ? `<div class="pinned-row"><span>Bài sắp dạy đã ghim:</span>${pinned.map((p) =>
          `<a class="chip-btn" href="${p.href}">${esc(p.label)}</a>`).join("")}</div>` : ""}
      </div>
      <img class="path-hero-img" src="assets/ban-do/hai-trinh-ngang.webp" alt="Bản đồ hải trình các đảo" loading="lazy">
    </div>
    <div class="path-track" id="pathTrack">${pathHTML}</div>
    <p class="panel-note path-note">Đi theo đường biển trên bản đồ: nút xanh đã xong, nút sáng là buổi hôm nay, nút mờ là sắp tới. Muốn học bài khác ngoài lộ trình, vào mục Tự chọn bài.</p>`;
  box.querySelectorAll("[data-node]").forEach((b) =>
    b.addEventListener("click", () => openSession(b.dataset.node)));
  box.querySelectorAll("[data-node-label]").forEach((el) =>
    el.addEventListener("click", (e) => { if (!e.target.closest("button")) openSession(el.dataset.nodeLabel); }));
  const pick = $("#pathPickSubject");
  if (pick) pick.addEventListener("click", openProfileModal);
  const curEl = box.querySelector(".path-node.is-current");
  if (curEl && nodes.filter(nodeDone).length >= 3 && (location.hash === "" || location.hash.startsWith("#/tong-quan"))) {
    setTimeout(() => curEl.scrollIntoView({ block: "center", behavior: "smooth" }), 450);
  }
}
function shortTitle(n) {
  return n.title.replace(/^Phần \d+ · /, "").replace(/^[^·]+· /, "");
}
function findLessonById(id) {
  if (!DATA) return null;
  const c = DATA.lessons.find((l) => "phan-" + l.partId === id);
  if (c) return { id, label: c.title, href: "#/bai-phan-" + c.partId };
  const f = allBranchLessons().find(({ lesson }) => lesson.id === id);
  if (f) return { id, label: `${f.branch.name} khối ${f.lesson.grade} · ${f.lesson.topic}`, href: "#/" + lessonAnchor(f.branch, f.lesson) };
  return null;
}

/* ---------- Tự chọn bài: tìm siêu tốc + ghim ---------- */
function renderSelfPick() {
  const box = $("#selfPickBox");
  if (!box || !DATA) return;
  if (!box.dataset.ready) {
    box.dataset.ready = "1";
    box.innerHTML = `
      <div class="panel selfpick-search">
        <label class="field">Tìm bài sắp dạy
          <input type="search" id="selfPickInput" placeholder="Gõ tên chủ đề, ví dụ: cầu lông, phân số, chào lớp…" autocomplete="off">
        </label>
        <p class="panel-note" id="selfPickCount"></p>
        <div id="selfPickResults"></div>
      </div>`;
    $("#selfPickInput").addEventListener("input", renderSelfPick);
  }
  const q = ($("#selfPickInput").value || "").trim().toLowerCase();
  const all = [
    ...DATA.lessons.map((l) => ({ id: "phan-" + l.partId, label: l.title, href: "#/bai-phan-" + l.partId, sub: "Hải trình chung" })),
    ...allBranchLessons().map(({ branch, lesson }) => ({
      id: lesson.id, label: `${branch.name} khối ${lesson.grade} · ${lesson.topic}`,
      href: "#/" + lessonAnchor(branch, lesson), sub: lesson.part || ""
    }))
  ];
  const mySlug = store.profile.subject;
  const list = (q
    ? all.filter((x) => x.label.toLowerCase().includes(q))
    : all.filter((x) => pathStore.pinned.includes(x.id) || pathStore.recent.includes(x.id) ||
        (mySlug && x.label.toLowerCase().includes((DATA.subjects.find((s) => s.slug === mySlug) || {}).name?.toLowerCase() || "￿"))).slice(0, 12));
  $("#selfPickCount").textContent = q
    ? `Tìm thấy ${list.length} bài khớp.`
    : "Bài đã ghim, bài vừa mở và bài môn của thầy cô. Gõ để tìm trong đủ 325 bài + 9 đảo chung.";
  $("#selfPickResults").innerHTML = list.slice(0, 30).map((x) => `
    <div class="selfpick-row">
      <a href="${x.href}"><strong>${esc(x.label)}</strong><small>${esc(x.sub)}</small></a>
      <button type="button" class="chip-btn ${pathStore.pinned.includes(x.id) ? "primary" : ""}" data-pin="${x.id}">
        ${pathStore.pinned.includes(x.id) ? "Đã ghim" : "Ghim bài sắp dạy"}</button>
    </div>`).join("") || `<p class="panel-note">Chưa thấy bài khớp, thầy cô gõ ngắn hơn nhé.</p>`;
  box.querySelectorAll("[data-pin]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.pin;
    pathStore.pinned = pathStore.pinned.includes(id)
      ? pathStore.pinned.filter((x) => x !== id) : [id, ...pathStore.pinned].slice(0, 4);
    savePath(); renderSelfPick(); renderPathHome();
  }));
  box.querySelectorAll(".selfpick-row a").forEach((a, i) => a.addEventListener("click", () => {
    const id = list[i] && list[i].id;
    if (id) { pathStore.recent = [id, ...pathStore.recent.filter((x) => x !== id)].slice(0, 6); savePath(); }
  }));
}


/* ---------- Thông báo giữa màn hình khi bấm bến chưa tới lượt ---------- */
let lockedNoticeReturnFocus = null;
function showLockedNotice(node, cur, nodes) {
  closeLockedNotice(true);
  const diff = Math.max(1, nodes.indexOf(node) - nodes.indexOf(cur));
  const remainText = diff === 1
    ? "Chỉ còn buổi hiện tại nữa là tới lượt bến này."
    : `Còn ${diff} buổi nữa là tới lượt bến này.`;
  const wrap = document.createElement("div");
  wrap.id = "lockedNotice";
  wrap.className = "modal locked-modal";
  wrap.setAttribute("role", "dialog");
  wrap.setAttribute("aria-modal", "true");
  wrap.setAttribute("aria-labelledby", "lockedNoticeTitle");
  wrap.innerHTML = `
    <div class="modal-card locked-card">
      <div class="locked-head">
        <span class="locked-icon"><img src="assets/icons-custom/lo-trinh.png" alt="" aria-hidden="true"></span>
        <p class="locked-eyebrow">HẢI TRÌNH SONG NGỮ</p>
        <h2 id="lockedNoticeTitle">Bến này chưa mở</h2>
      </div>
      <div class="locked-body">
        <p>Thầy cô vừa bấm <strong>${esc(node.title)} · Buổi ${node.part}/${node.parts}</strong>. ${remainText}</p>
        <div class="locked-current">
          <span>Buổi đang tới của thầy cô</span>
          <strong>${esc(cur.title)} · Buổi ${cur.part}/${cur.parts}</strong>
          <small>${cur.items.length} câu cốt lõi · nghe mẫu, nói thử, tình huống lớp thật</small>
        </div>
        <p class="locked-note">Đi từng bến một cho chắc nhé. Cần bài gấp cho tiết sau, thầy cô vào mục Tự chọn bài vẫn mở được ngay.</p>
        <button type="button" class="btn btn-primary modal-main locked-main" id="lockedGoBtn">Học buổi hiện tại · 5 phút</button>
        <div class="btn-row modal-alt locked-alt">
          <button type="button" class="chip-btn" id="lockedLaterBtn">Để sau</button>
        </div>
      </div>
    </div>`;
  lockedNoticeReturnFocus = document.activeElement;
  document.body.appendChild(wrap);
  document.body.classList.add("no-scroll");
  requestAnimationFrame(() => wrap.classList.add("is-open"));
  wrap.addEventListener("click", (e) => { if (e.target === wrap) closeLockedNotice(); });
  wrap.querySelector("#lockedLaterBtn").addEventListener("click", () => closeLockedNotice());
  wrap.querySelector("#lockedGoBtn").addEventListener("click", () => {
    closeLockedNotice(true);
    openSession(cur.id);
  });
  document.addEventListener("keydown", lockedNoticeEsc);
  wrap.querySelector("#lockedGoBtn").focus();
}
function lockedNoticeEsc(e) { if (e.key === "Escape") closeLockedNotice(); }
function closeLockedNotice(instant) {
  const wrap = document.getElementById("lockedNotice");
  document.removeEventListener("keydown", lockedNoticeEsc);
  if (!wrap) return;
  document.body.classList.remove("no-scroll");
  if (instant) { wrap.remove(); return; }
  wrap.classList.remove("is-open");
  wrap.classList.add("is-closing");
  setTimeout(() => wrap.remove(), 220);
  if (lockedNoticeReturnFocus && lockedNoticeReturnFocus.focus) lockedNoticeReturnFocus.focus();
  lockedNoticeReturnFocus = null;
}

/* ---------- Buổi học dẫn dắt từng bước ---------- */
let session = null;
function openSession(nodeId) {
  const { nodes } = buildPath();
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) return;
  const cur = currentNode(nodes);
  if (!nodeDone(node) && cur && node.id !== cur.id) {
    showLockedNotice(node, cur, nodes);
    return;
  }
  const due = dueReviewItems(5);
  const steps = [];
  due.forEach((x) => steps.push({ type: "review", item: x, node }));
  node.items.forEach((x) => steps.push({ type: "learn", item: x }));
  const cluster = node.clusters && node.clusters[(node.part - 1) % Math.max(1, node.clusters.length)];
  if (cluster) steps.push({ type: "situation", cluster, node });
  const quiz = (node.quiz || []).slice(0, 3);
  if (quiz.length) quiz.forEach((q) => steps.push({ type: "quiz", quiz: q, node }));
  else node.items.slice(0, 2).forEach((x) => steps.push({ type: "meaning", item: x, node }));
  steps.push({ type: "summary", node });
  let startAt = 0;
  if (pathStore.current && pathStore.current.nodeId === nodeId) {
    startAt = Math.min(pathStore.current.step || 0, steps.length - 1);
  }
  session = { node, steps, at: startAt, wrong: [], xpEarned: 0, requeued: new Set() };
  trackUsage("buoi-hoc-mo", "Mở buổi học lộ trình");
  location.hash = "#/buoi-hoc";
  renderSession();
}
function sessionSavePos() {
  if (session) { pathStore.current = { nodeId: session.node.id, step: session.at }; savePath(); }
}
function renderSession() {
  const box = $("#sessionBox");
  if (!box || !session) return;
  const { node, steps, at } = session;
  const step = steps[at];
  const pct = Math.round((at / Math.max(1, steps.length - 1)) * 100);
  let body = "";
  if (step.type === "review" || step.type === "meaning") body = meaningStep(step);
  else if (step.type === "learn") body = learnStep(step.item);
  else if (step.type === "situation") body = situationStep(step);
  else if (step.type === "quiz") body = quizStep(step);
  else if (step.type === "summary") body = summaryStep(node);
  box.innerHTML = `
    <div class="session-head">
      <a class="chip-btn" href="#/tong-quan" id="sessionExit">Thoát, học tiếp sau</a>
      <div class="session-progress"><span style="width:${pct}%"></span></div>
      <span class="pill pill-soft">${at + 1}/${steps.length}</span>
    </div>
    <p class="session-crumb">${esc(node.stageName)} · ${esc(node.title)} · Buổi ${node.part}/${node.parts}</p>
    <div class="session-card">${body}</div>`;
  bindSessionStep(step);
  sessionSavePos();
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}
function nextStep() {
  if (!session) return;
  session.at++;
  if (session.at >= session.steps.length) session.at = session.steps.length - 1;
  renderSession();
}
function learnStep(x) {
  return `
    ${x.img ? `<img class="session-img" src="${esc(x.img)}" alt="Minh họa: ${esc(x.vi)}">` : ""}
    <p class="session-tag">${x.kind === "term" || !x.speak && x.level === undefined ? "Thuật ngữ" : "Câu dùng trong lớp"}</p>
    <p class="learn-en session-en" lang="en">${esc(x.speak || x.en)}</p>
    <p class="learn-phonetic" data-phonetic>${esc(x.phonetic || "")}</p>
    <p class="learn-vi">${esc(x.vi)}</p>
    ${x.tip ? `<p class="learn-tip">${icon("meo")} ${esc(x.tip)}</p>` : ""}
    <div class="btn-row">
      <button type="button" class="chip-btn primary" id="ssListen">${icon("nghe-mau")} Nghe mẫu</button>
      <button type="button" class="chip-btn" id="ssSpeak">${icon("doc-theo")} Nói thử, máy chấm</button>
    </div>
    <div class="feedback" id="ssFeedback" aria-live="polite"></div>
    <div class="session-foot">
      <button type="button" class="chip-btn" id="ssSkip">Chưa nói được, để sau</button>
      <button type="button" class="btn btn-primary" id="ssNext">Tiếp</button>
    </div>`;
}
function meaningStep(step) {
  const x = step.item;
  const pool = step.node ? step.node.items : Object.values(itemIndex());
  const others = pool.filter((y) => y.id !== x.id && y.vi !== x.vi)
    .sort(() => Math.random() - 0.5).slice(0, 2);
  const opts = [x, ...others].sort(() => Math.random() - 0.5);
  step._opts = opts;
  return `
    <p class="session-tag">${step.type === "review" ? "Ôn lại câu đến hạn" : "Kiểm tra nhanh"}</p>
    <p class="learn-en session-en" lang="en">${esc(x.speak || x.en)}</p>
    <p class="learn-vi">Câu này nghĩa là gì, thầy cô?</p>
    <div class="quiz-opts">${opts.map((o, i) =>
      `<button type="button" class="quiz-opt" data-opt="${i}">${esc(o.vi)}</button>`).join("")}</div>
    <div class="feedback" id="ssFeedback" aria-live="polite"></div>
    <div class="session-foot"><span></span>
      <button type="button" class="btn btn-primary" id="ssNext" hidden>Tiếp</button></div>`;
}
function quizStep(step) {
  const q = step.quiz;
  const opts = q.options || q.choices || [];
  return `
    <p class="session-tag">Kiểm tra nhanh</p>
    <p class="learn-vi" style="color:var(--ink);font-size:19px">${esc(q.q || q.question || "")}</p>
    <div class="quiz-opts">${opts.map((o, i) =>
      `<button type="button" class="quiz-opt" data-opt="${i}">${esc(typeof o === "string" ? o : o.text || "")}</button>`).join("")}</div>
    <div class="feedback" id="ssFeedback" aria-live="polite"></div>
    <div class="session-foot"><span></span>
      <button type="button" class="btn btn-primary" id="ssNext" hidden>Tiếp</button></div>`;
}
function situationStep(step) {
  const t = step.cluster.situation;
  const byId = Object.fromEntries(step.node.items.map((x) => [x.id, x]));
  const joined = (step.cluster.sentenceIds || []).map((id) => {
    const x = byId[id] || itemIndex()[id];
    return x ? (x.speak || x.en) : "";
  }).filter(Boolean).join(" ");
  step._joined = joined;
  return `
    ${t.img ? `<img class="session-img" src="${esc(t.img)}" alt="Minh họa tình huống lớp">` : ""}
    <p class="session-tag">Tình huống lớp thật</p>
    <p class="learn-vi" style="color:var(--ink)">${esc(t.prompt)}</p>
    <p class="learn-tip">Thầy cô nói liền cả cụm: <strong lang="en">${esc(joined)}</strong></p>
    <div class="btn-row">
      <button type="button" class="chip-btn primary" id="ssListen">${icon("nghe-mau")} Nghe mẫu cả cụm</button>
      <button type="button" class="chip-btn" id="ssSpeak">${icon("doc-theo")} Nói cả cụm, máy chấm</button>
    </div>
    <div class="feedback" id="ssFeedback" aria-live="polite"></div>
    <p class="class-reply" id="ssReply" hidden>Cả lớp đáp: <span lang="en">“${esc(t.reply)}”</span></p>
    <div class="session-foot">
      <button type="button" class="chip-btn" id="ssSkip">Để sau</button>
      <button type="button" class="btn btn-primary" id="ssNext">Tiếp</button>
    </div>`;
}
function summaryStep(node) {
  return `
    <p class="session-tag">Xong buổi học</p>
    <h2 class="session-done">Buổi ${node.part}/${node.parts} hoàn thành</h2>
    <p class="learn-vi">${esc(node.title)} — thầy cô vừa học ${node.items.length} câu cốt lõi.
    ${session.wrong.length ? `Có ${session.wrong.length} câu sẽ quay lại ôn vào ngày mai.` : "Không sót câu nào."}</p>
    <ul class="reminder-list">${node.items.map((x) =>
      `<li><b lang="en">${esc(x.speak || x.en)}</b><span>${esc(x.vi)}</span></li>`).join("")}</ul>
    <div class="session-foot">
      <a class="chip-btn" href="${node.href}">Mở trọn bài học</a>
      <button type="button" class="btn btn-primary" id="ssFinish">Về lộ trình, học buổi tiếp</button>
    </div>`;
}
function bindSessionStep(step) {
  const fb = $("#ssFeedback");
  const nextBtn = $("#ssNext");
  if (nextBtn) nextBtn.addEventListener("click", nextStep);
  const skip = $("#ssSkip");
  if (skip) skip.addEventListener("click", nextStep);
  if (step.type === "learn" || step.type === "situation") {
    const target = step.type === "learn" ? (step.item.speak || step.item.en) : step._joined;
    const listen = $("#ssListen");
    if (listen) listen.addEventListener("click", () => {
      speak(target);
      if (step.type === "learn" && stateOf(step.item.id) === 0) setState(step.item.id, 1);
    });
    const speakBtn = $("#ssSpeak");
    if (speakBtn) speakBtn.addEventListener("click", () => {
      if (speakBtn.classList.contains("is-listening")) return;
      if (!Recognition) {
        fb.innerHTML = "<p>Máy này chưa hỗ trợ nhận diện giọng nói. Thầy cô nghe mẫu rồi nói to như đang đứng lớp, rồi bấm Tiếp nhé.</p>";
        if (step.type === "learn") setState(step.item.id, Math.max(stateOf(step.item.id), 1));
        return;
      }
      listenSession(speakBtn, icon("doc-theo") + " Nói thử, máy chấm", (heard) => {
        const { pct, html } = feedbackHTML(target, heard);
        fb.innerHTML = html + (pct >= 70
          ? "<p><strong>Tốt lắm, học sinh nghe hiểu được câu này.</strong></p>"
          : "<p>Chưa sao, nghe mẫu một lần nữa rồi nói chậm lại nhé.</p>");
        if (step.type === "learn") {
          setState(step.item.id, pct >= 70 ? 2 : Math.max(stateOf(step.item.id), 1));
          scheduleReview(step.item.id, pct >= 70);
          if (pct < 70) queueWrong(step.item);
        }
        const reply = $("#ssReply"); if (reply) reply.hidden = false;
      }, (err) => {
        fb.innerHTML = err === "cancelled"
          ? "<p>Đã dừng nghe. Thầy cô bấm lại khi sẵn sàng nhé.</p>"
          : "<p>Máy chưa nghe rõ. Thầy cô nói gần hơn, chậm và rõ từng từ nhé.</p>";
      });
    });
  }
  if (step.type === "review" || step.type === "meaning" || step.type === "quiz") {
    document.querySelectorAll(".quiz-opt").forEach((btn) => btn.addEventListener("click", () => {
      if (btn.disabled) return;
      let correct = false, explain = "";
      if (step.type === "quiz") {
        const q = step.quiz;
        const ans = q.answer !== undefined ? q.answer : q.correct;
        correct = Number(btn.dataset.opt) === Number(ans);
        const opts = q.options || q.choices || [];
        explain = q.explain || q.explanation || ("Đáp án đúng: " + (typeof opts[ans] === "string" ? opts[ans] : (opts[ans] || {}).text || ""));
      } else {
        correct = step._opts[Number(btn.dataset.opt)].id === step.item.id;
        explain = `“${step.item.speak || step.item.en}” nghĩa là: ${step.item.vi}`;
        scheduleReview(step.item.id, correct);
        if (correct) setState(step.item.id, Math.max(stateOf(step.item.id), 2));
        else queueWrong(step.item);
      }
      document.querySelectorAll(".quiz-opt").forEach((b) => { b.disabled = true; });
      btn.classList.add(correct ? "is-right" : "is-wrong");
      if (correct) session.xpEarned += 2;
      fb.innerHTML = correct
        ? `<p><strong>Đúng rồi.</strong> ${esc(explain)}</p>`
        : `<p><strong>Chưa đúng, không sao.</strong> ${esc(explain)} Câu này sẽ quay lại cuối buổi và vào lịch ôn ngày mai.</p>`;
      if (nextBtn) { nextBtn.hidden = false; nextBtn.focus(); }
    }));
  }
  if (step.type === "summary") {
    const fin = $("#ssFinish");
    if (fin) fin.addEventListener("click", finishSession);
  }
}
function queueWrong(item) {
  if (!session || session.requeued.has(item.id)) return;
  session.requeued.add(item.id);
  session.wrong.push(item);
  session.steps.splice(session.steps.length - 1, 0, { type: "meaning", item, node: session.node });
}
function finishSession() {
  const node = session.node;
  if (!pathStore.doneSessions[node.id]) {
    pathStore.doneSessions[node.id] = todayKey();
    pathStore.xp += 10 + session.xpEarned;
  }
  node.items.forEach((x) => {
    if (stateOf(x.id) < 2) setState(x.id, Math.max(stateOf(x.id), 1));
    if (!pathStore.review[x.id]) scheduleReview(x.id, true);
  });
  pathStore.current = null;
  markToday(); savePath();
  trackUsage("buoi-hoc-xong", "Hoàn thành buổi học lộ trình");
  session = null;
  location.hash = "#/tong-quan";
  renderPathHome(); renderRoadmap();
}

/* ---------- Onboarding: thắng nhanh nói thử 1 câu ---------- */
window.PathOnboarded = function () {
  if (pathStore.onboarded || Object.keys(store.states).length) { renderPathHome(); return; }
  pathStore.onboarded = true; savePath();
  const x = DATA && DATA.lessons[0] && DATA.lessons[0].sentences[0];
  if (!x) { renderPathHome(); return; }
  const modal = $("#importModal"), body = $("#importModalBody");
  if (!modal || !body) { renderPathHome(); return; }
  body.innerHTML = `
    <h2>Thắng nhanh 30 giây đầu tiên</h2>
    <p>Trước khi vào lộ trình, thầy cô thử nói một câu chào lớp. Nghe mẫu rồi nói theo, máy chấm ngay.</p>
    <p class="learn-en session-en" lang="en">${esc(x.speak || x.en)}</p>
    <p class="learn-phonetic">${esc(x.phonetic)}</p>
    <p class="learn-vi">${esc(x.vi)}</p>
    <div class="btn-row">
      <button type="button" class="chip-btn primary" id="obListen">${icon("nghe-mau")} Nghe mẫu</button>
      <button type="button" class="chip-btn" id="obSpeak">${icon("doc-theo")} Nói thử, máy chấm</button>
    </div>
    <div class="feedback" id="obFeedback" aria-live="polite"></div>
    <div class="session-foot"><span></span>
      <button type="button" class="btn btn-primary" id="obDone">Vào lộ trình của tôi</button></div>`;
  modal.hidden = false;
  $("#obListen").addEventListener("click", () => speak(x.speak || x.en));
  $("#obSpeak").addEventListener("click", (e) => {
    const btn = e.currentTarget;
    if (btn.classList.contains("is-listening")) return;
    if (!Recognition) {
      $("#obFeedback").innerHTML = "<p>Máy này chưa hỗ trợ chấm nói. Thầy cô nghe mẫu, nói to một lần rồi vào lộ trình nhé.</p>";
      return;
    }
    listenSession(btn, icon("doc-theo") + " Nói thử, máy chấm", (heard) => {
      const { pct, html } = feedbackHTML(x.speak || x.en, heard);
      $("#obFeedback").innerHTML = html + (pct >= 60
        ? "<p><strong>Đó, thầy cô nói được rồi.</strong> Lộ trình sẽ dẫn từng buổi 5 phút như vậy.</p>"
        : "<p>Gần được rồi, nghe mẫu và thử lại một lần nữa nhé.</p>");
      if (pct >= 60) { setState(x.id, 2); scheduleReview(x.id, true); markToday(); }
    }, () => { $("#obFeedback").innerHTML = "<p>Máy chưa nghe rõ, thầy cô thử lại nhé.</p>"; });
  });
  $("#obDone").addEventListener("click", () => {
    modal.hidden = true;
    location.hash = "#/tong-quan";
    renderPathHome();
  });
};
