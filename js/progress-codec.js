"use strict";
/* Mã hóa tiến độ vào MỘT mã QR.
   Mỗi câu 2 bit trạng thái (0 chưa học, 1 đang học, 2 thuộc, 3 đã dùng thật)
   theo thứ tự cố định SENTENCE_ORDER (chỉ thêm câu vào cuối, không đổi thứ tự).
   Tự chọn cách nhỏ hơn giữa đóng gói dày (dense) và thưa (sparse: chỉ ghi câu
   đã học), kèm phiên bản + mã kiểm tra. 3.000 câu đóng gói dày chỉ ~750 byte. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ProgressCodec = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const PREFIX = "TCSN1.";

  function varint(n, out) {
    do { let b = n & 0x7f; n >>>= 7; if (n) b |= 0x80; out.push(b); } while (n);
  }
  function readVarint(bytes, pos) {
    let n = 0, shift = 0;
    while (pos.i < bytes.length) {
      const b = bytes[pos.i++];
      n |= (b & 0x7f) << shift;
      if (!(b & 0x80)) return n >>> 0;
      shift += 7;
    }
    throw new Error("Mã tiến độ bị cắt ngắn");
  }
  function checksum(bytes) {
    let h = 0x811c9dc5;
    for (const b of bytes) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; }
    return h & 0xffff;
  }
  function toB64url(bytes) {
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    const b64 = typeof btoa !== "undefined" ? btoa(bin)
      : Buffer.from(bytes).toString("base64");
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function fromB64url(s) {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    const bin = typeof atob !== "undefined" ? atob(s)
      : Buffer.from(s, "base64").toString("binary");
    return Uint8Array.from(bin, (c) => c.charCodeAt(0));
  }

  function utf8(str) {
    return typeof TextEncoder !== "undefined" ? Array.from(new TextEncoder().encode(str || ""))
      : Array.from(Buffer.from(str || "", "utf8"));
  }
  function fromUtf8(bytes) {
    return typeof TextDecoder !== "undefined" ? new TextDecoder().decode(Uint8Array.from(bytes))
      : Buffer.from(bytes).toString("utf8");
  }
  /* states: mảng số 0..3 theo thứ tự cố định. settingsByte: cài đặt gói 1 byte.
     profile (tùy chọn): {name, subject, grade} — bản v2 mang theo tên người học,
     mã v1 cũ vẫn đọc được (profile = null). */
  function encode(states, settingsByte, profile) {
    const count = states.length;
    // Dày: 2 bit/câu
    const dense = [];
    for (let i = 0; i < count; i += 4) {
      let b = 0;
      for (let j = 0; j < 4; j++) b |= ((states[i + j] || 0) & 3) << (j * 2);
      dense.push(b);
    }
    // Thưa: khoảng cách tới câu đã học tiếp theo + trạng thái
    const sparse = [];
    let prev = -1;
    states.forEach((st, i) => {
      if (st > 0) { varint(i - prev - 1, sparse); sparse.push(st & 3); prev = i; }
    });
    const useSparse = sparse.length < dense.length;
    const hasProfile = !!(profile && (profile.name || profile.subject || profile.grade));
    const body = [hasProfile ? 2 : 1, useSparse ? 1 : 0]; // phiên bản, cờ thưa
    varint(count, body);
    body.push(settingsByte & 0xff);
    if (hasProfile) {
      const nameB = utf8(String(profile.name || "").slice(0, 60));
      const subjB = utf8(String(profile.subject || "").slice(0, 40));
      body.push(nameB.length, ...nameB, subjB.length, ...subjB,
        Math.max(0, Math.min(12, Number(profile.grade) || 0)));
    }
    body.push(...(useSparse ? sparse : dense));
    const cs = checksum(body);
    body.push(cs & 0xff, (cs >> 8) & 0xff);
    return PREFIX + toB64url(Uint8Array.from(body));
  }

  function decode(code) {
    code = String(code || "").trim();
    if (!code.startsWith(PREFIX)) throw new Error("Không phải mã tiến độ của Thầy Cô Song Ngữ");
    const bytes = fromB64url(code.slice(PREFIX.length));
    if (bytes.length < 6) throw new Error("Mã tiến độ quá ngắn");
    const body = bytes.slice(0, -2);
    const cs = bytes[bytes.length - 2] | (bytes[bytes.length - 1] << 8);
    if (checksum(body) !== cs) throw new Error("Mã tiến độ bị hỏng, thầy cô quét/nhập lại giúp em");
    const pos = { i: 0 };
    const version = body[pos.i++];
    if (version !== 1 && version !== 2) throw new Error("Mã tiến độ phiên bản chưa hỗ trợ");
    const sparse = body[pos.i++] === 1;
    const count = readVarint(body, pos);
    const settingsByte = body[pos.i++];
    let profile = null;
    if (version === 2) {
      const nameLen = body[pos.i++];
      const name = fromUtf8(body.slice(pos.i, pos.i + nameLen)); pos.i += nameLen;
      const subjLen = body[pos.i++];
      const subject = fromUtf8(body.slice(pos.i, pos.i + subjLen)); pos.i += subjLen;
      const grade = body[pos.i++] || "";
      profile = { name, subject, grade: grade ? String(grade) : "" };
    }
    const states = new Array(count).fill(0);
    if (sparse) {
      let idx = -1;
      while (pos.i < body.length) {
        idx += readVarint(body, pos) + 1;
        if (idx >= count) throw new Error("Mã tiến độ không hợp lệ");
        states[idx] = body[pos.i++] & 3;
      }
    } else {
      for (let i = 0; i < count; i++) {
        const b = body[pos.i + (i >> 2)] || 0;
        states[i] = (b >> ((i & 3) * 2)) & 3;
      }
    }
    return { states, settingsByte, count, profile };
  }

  return { encode, decode, PREFIX };
});
