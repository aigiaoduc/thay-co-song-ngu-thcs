/* Thầy Cô Song Ngữ — THCS · service worker bản hoàn thiện
   Lần đầu chỉ tải khung app + tranh bản đồ + icon (nhẹ, mở nhanh).
   Ảnh bài học tải âm thầm khi thầy cô mở quần đảo/bài đó rồi cache trên máy,
   lần sau mở gần như tức thì và học được khi mất mạng phần đã tải.
   Tiến độ + sổ minh chứng KHÔNG nằm trong cache (localStorage riêng)
   nên cập nhật nội dung không bao giờ xóa tiến độ. */
const VERSION = "v2.4.3-thong-bao-chua-mo";
const CACHE = "thay-co-song-ngu-" + VERSION;
const PRECACHE = [
  "./",
  "index.html",
  "css/style.css",
  "assets/fonts/be-vietnam-pro-400-italic-latin-ext.woff2",
  "assets/fonts/be-vietnam-pro-400-italic-latin.woff2",
  "assets/fonts/be-vietnam-pro-400-italic-vietnamese.woff2",
  "assets/fonts/be-vietnam-pro-400-latin-ext.woff2",
  "assets/fonts/be-vietnam-pro-400-latin.woff2",
  "assets/fonts/be-vietnam-pro-400-vietnamese.woff2",
  "assets/fonts/be-vietnam-pro-500-latin-ext.woff2",
  "assets/fonts/be-vietnam-pro-500-latin.woff2",
  "assets/fonts/be-vietnam-pro-500-vietnamese.woff2",
  "assets/fonts/be-vietnam-pro-600-latin-ext.woff2",
  "assets/fonts/be-vietnam-pro-600-latin.woff2",
  "assets/fonts/be-vietnam-pro-600-vietnamese.woff2",
  "assets/fonts/be-vietnam-pro-700-latin-ext.woff2",
  "assets/fonts/be-vietnam-pro-700-latin.woff2",
  "assets/fonts/be-vietnam-pro-700-vietnamese.woff2",
  "assets/fonts/be-vietnam-pro-800-latin-ext.woff2",
  "assets/fonts/be-vietnam-pro-800-latin.woff2",
  "assets/fonts/be-vietnam-pro-800-vietnamese.woff2",
  "assets/fonts/be-vietnam-pro-900-latin-ext.woff2",
  "assets/fonts/be-vietnam-pro-900-latin.woff2",
  "assets/fonts/be-vietnam-pro-900-vietnamese.woff2",
  "js/app.js",
  "js/path.js", "js/game.js",
  "js/progress-codec.js",
  "js/qrcode.min.js",
  "js/jsqr.min.js",
  "data/content.json",
  "version.json",
  "manifest.webmanifest",
  "assets/hero/hero-thay-co-song-ngu.webp",
  "assets/ban-do/hai-trinh-ngang.webp",
  "assets/ban-do/hai-trinh-doc.webp",
  "assets/ban-do/lo-trinh/chang-1-khoi-hanh.webp",
  "assets/ban-do/lo-trinh/chang-2-mon-hoc.webp",
  "assets/ban-do/lo-trinh/chang-3-hai-dang.webp",
  "assets/ban-do/lo-trinh/chang-4-dich-den.webp",
  "assets/icons-custom/an-chu.png",
  "assets/icons-custom/bai-hoc.png",
  "assets/icons-custom/ban-do.png",
  "assets/icons-custom/brand.png",
  "assets/icons-custom/cai-dat.png",
  "assets/icons-custom/chieu-lop.png",
  "assets/icons-custom/doc-theo.png",
  "assets/icons-custom/ghi-am.png",
  "assets/icons-custom/hien-chu.png",
  "assets/icons-custom/hoan-thanh.png",
  "assets/icons-custom/hoat-dong.png",
  "assets/icons-custom/in-the.png",
  "assets/icons-custom/kiem-tra.png",
  "assets/icons-custom/lo-trinh.png",
  "assets/icons-custom/menu.png",
  "assets/icons-custom/meo.png",
  "assets/icons-custom/nghe-mau.png",
  "assets/icons-custom/nhap-len.png",
  "assets/icons-custom/phan-chung.png",
  "assets/icons-custom/phan-mon.png",
  "assets/icons-custom/phieu.png",
  "assets/icons-custom/quet-qr.png",
  "assets/icons-custom/tai-xuong.png",
  "assets/icons-custom/the-nhac.png",
  "assets/icons-custom/thu-vien.png",
  "assets/icons-custom/tinh-huong.png",
  "assets/icons-custom/tong-quan.png",
  "assets/icons-custom/tro-choi.png",
  "assets/tro-choi/nen-bien.webp",
  "assets/tro-choi/bia-tro-choi.webp",
  "assets/tro-choi/tho-lan.webp",
  "assets/tro-choi/ca-map.webp",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/mon-hoc/cong-nghe.webp",
  "assets/mon-hoc/giao-duc-cong-dan.webp",
  "assets/mon-hoc/giao-duc-dia-phuong.webp",
  "assets/mon-hoc/giao-duc-the-chat.webp",
  "assets/mon-hoc/hoat-dong-trai-nghiem.webp",
  "assets/mon-hoc/khoa-hoc-tu-nhien.webp",
  "assets/mon-hoc/lich-su-dia-li.webp",
  "assets/mon-hoc/nghe-thuat.webp",
  "assets/mon-hoc/ngu-van.webp",
  "assets/mon-hoc/thu-vien.webp",
  "assets/mon-hoc/tin-hoc.webp",
  "assets/mon-hoc/toan.webp",
  "assets/phan-chung/phan-1-chao-mo-dau.webp",
  "assets/phan-chung/phan-2-on-dinh-lop.webp",
  "assets/phan-chung/phan-3-gioi-thieu-bai.webp",
  "assets/phan-chung/phan-4-ra-lenh-hoat-dong.webp",
  "assets/phan-chung/phan-5-dat-cau-hoi.webp",
  "assets/phan-chung/phan-6-khen-nhan-xet.webp",
  "assets/phan-chung/phan-7-chuyen-hoat-dong.webp",
  "assets/phan-chung/phan-8-chot-bai.webp",
  "assets/phan-chung/phan-9-cau-cuu-nguy.webp",
  "assets/ban-do/quan-dao-congnghe-ngang.webp",
  "assets/ban-do/quan-dao-gdcd-ngang.webp",
  "assets/ban-do/quan-dao-gddp-ngang.webp",
  "assets/ban-do/quan-dao-gdtc-ngang.webp",
  "assets/ban-do/quan-dao-hdtn-ngang.webp",
  "assets/ban-do/quan-dao-khtn-ngang.webp",
  "assets/ban-do/quan-dao-lsdl-ngang.webp",
  "assets/ban-do/quan-dao-nghethuat-ngang.webp",
  "assets/ban-do/quan-dao-nguvan-ngang.webp",
  "assets/ban-do/quan-dao-tinhoc-ngang.webp",
  "assets/ban-do/quan-dao-toan-ngang.webp"
];
/* Tự cập nhật: code + dữ liệu luôn hỏi mạng trước (timeout thì dùng cache,
   bản mới vẫn âm thầm ghi vào cache cho lần mở sau); ảnh/font cache-first
   cho nhanh. Cache đặt tên theo VERSION, bản mới kích hoạt là xóa cache cũ.
   Tiến độ/tên/sổ minh chứng ở localStorage, không đụng tới. */
const NETWORK_TIMEOUT_MS = 3500;
const CONTENT_TIMEOUT_MS = 6000;

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    /* cache:'reload' để không lấy phải file cũ trong HTTP cache của trình duyệt */
    await Promise.all(PRECACHE.map(async (url) => {
      const res = await fetch(new Request(url, { cache: "reload" }));
      if (!res.ok) throw new Error("precache " + url);
      await cache.put(url, res);
    }));
    /* Lần cài đầu tiên: kích hoạt ngay. Bản cập nhật: chờ thầy cô bấm
       "Cập nhật ngay" hoặc tự kích hoạt khi mở lại app lần sau. */
    if (!self.registration.active) await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
  if (e.data && e.data.type === "GET_VERSION" && e.ports[0]) e.ports[0].postMessage({ version: VERSION });
  if (e.data && e.data.type === "CLEAN_OLD_CACHES") {
    e.waitUntil(caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  }
});

function isActiveWorker() { return self.registration.active === self; }
async function putIfActive(cache, request, response) {
  if (isActiveWorker()) await cache.put(request, response);
}
async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) await putIfActive(cache, request, res.clone());
  return res;
}

async function networkFirst(request, timeoutMs) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  /* Luôn hỏi mạng và ghi bản mới vào cache, kể cả khi đã trả cache vì timeout */
  const network = fetch(new Request(request, { cache: "no-cache" })).then(async (res) => {
    if (res.ok) await putIfActive(cache, request, res.clone());
    return res;
  });
  if (!cached) {
    try { return await network; }
    catch (err) {
      if (request.mode === "navigate") {
        const shell = await cache.match("index.html");
        if (shell) return shell;
      }
      throw err;
    }
  }
  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), timeoutMs));
  try {
    const fresh = await Promise.race([network, timeout]);
    return fresh && fresh.ok ? fresh : cached;
  } catch (err) {
    return cached; /* mất mạng: dùng bản đã cache, không hiện lỗi */
  }
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const isAsset = /\.(webp|png|jpg|jpeg|gif|svg|ico|woff2?|ttf)$/i.test(url.pathname);
  if (isAsset) { e.respondWith(cacheFirst(e.request)); return; }
  const isContent = url.pathname.endsWith("/data/content.json");
  e.respondWith(networkFirst(e.request, isContent ? CONTENT_TIMEOUT_MS : NETWORK_TIMEOUT_MS));
});
