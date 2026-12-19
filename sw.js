/* Thầy Cô Song Ngữ — THCS · service worker bản hoàn thiện
   Lần đầu chỉ tải khung app + tranh bản đồ + icon (nhẹ, mở nhanh).
   Ảnh bài học tải âm thầm khi thầy cô mở quần đảo/bài đó rồi cache trên máy,
   lần sau mở gần như tức thì và học được khi mất mạng phần đã tải.
   Tiến độ + sổ minh chứng KHÔNG nằm trong cache (localStorage riêng)
   nên cập nhật nội dung không bao giờ xóa tiến độ. */
const VERSION = "v1.1.1-doi-ten";
const CACHE = "thay-co-song-ngu-" + VERSION;
const PRECACHE = [
  "./",
  "index.html",
  "css/style.css",
  "js/app.js",
  "js/progress-codec.js",
  "js/qrcode.min.js",
  "js/jsqr.min.js",
  "data/content.json",
  "manifest.webmanifest",
  "assets/hero/hero-thay-co-song-ngu.webp",
  "assets/ban-do/hai-trinh-ngang.webp",
  "assets/ban-do/hai-trinh-doc.webp",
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
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const isAsset = /\.(webp|png|jpg|jpeg|svg|woff2?)$/i.test(url.pathname);
  if (isAsset) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    })));
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => {
    const net = fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
