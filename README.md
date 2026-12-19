# Thầy Cô Song Ngữ — THCS

Ứng dụng web miễn phí giúp giáo viên bộ môn THCS tự học tiếng Anh vừa sức để
nhúng vào bài dạy. Học 15 phút, dùng được 5 phút trong lớp.

- Hải trình chung — 9 đảo theo trình tự tiết học (108 câu, 46 tình huống lồng ghép): câu nói dùng trong mọi tiết học, môn nào cũng học.
- Quần đảo môn học: 11 môn, đảo khối 6–9, bến chủ đề theo khung Kết nối tri thức; thuật ngữ và câu lệnh riêng của môn thầy cô dạy;
  đủ 325 bài trọn ở 11 môn, khối 6–9 (mỗi bến chủ đề một bài): thuật ngữ,
  câu dạy theo cụm, tình huống nói + máy chấm mức nghe hiểu, hoạt động song
  ngữ, phiếu in, thẻ nhắc, chiếu lớp 16:9.
- Tiến độ + sổ minh chứng lưu trên máy người dùng (localStorage), không tài
  khoản, không máy chủ. Chuyển máy bằng một mã QR hoặc file JSON.
- Giọng đọc/chấm nói bằng API miễn phí của trình duyệt.
- Trò chơi "Bắn cá mập · Đánh từ dưới biển" (cải biên game của thầy Trần Hồng Quân):
  bộ câu cài sẵn sinh tự động từ `data/content.json` — bài sắp dạy theo hồ sơ,
  hải trình chung 9 đảo, thuật ngữ/câu dạy theo môn+khối, ôn câu chưa thuộc;
  điểm cao nhất lưu trên máy, chơi game không tự đổi trạng thái đã thuộc.

## Cấu trúc
- `index.html`, `css/style.css`, `js/app.js`, `js/game.js` — giao diện, logic và trò chơi
- `js/progress-codec.js` — mã hóa tiến độ vào một mã QR (2 bit/câu)
- `data/content.json` — toàn bộ nội dung (sửa nội dung ở đây)
- `assets/` — tranh bản đồ, ảnh thẻ học, bộ icon riêng (model tạo ảnh)
- `sw.js` — service worker: precache khung app, ảnh bài học cache khi mở bài

## Cập nhật nội dung
Thêm câu mới chỉ thêm ID vào CUỐI `SENTENCE_ORDER` trong `js/app.js` (không đổi
thứ tự cũ để mã QR cũ vẫn đọc được). Mỗi lần phát hành bản mới, tăng số phiên
bản đồng bộ ở cả ba nơi: `VERSION` trong `sw.js`, `APP_VERSION` trong
`js/app.js` và `version` trong `version.json`. App tự kiểm tra bản mới khi mở,
quay lại tab, có mạng lại và mỗi 30 phút; thầy cô bấm "Cập nhật ngay" hoặc mở
lại app lần sau là dùng bản mới, không cần xóa cache. Tiến độ và sổ minh
chứng lưu riêng nên cập nhật không xóa dữ liệu thầy cô.

## Đưa lên GitHub Pages
Chép toàn bộ thư mục này vào repo `thay-co-song-ngu-thcs`, push bằng GitHub
Desktop, bật Settings → Pages (main, thư mục gốc). Mọi đường dẫn đều tương đối.

## Chạy thử
`python3 -m http.server 8000` rồi mở http://localhost:8000 (không mở file trực tiếp).
