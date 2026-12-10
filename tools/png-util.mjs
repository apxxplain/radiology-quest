// Utilitas kecil tanpa dependensi: windowing intensitas, resize bilinear, crop, dan penulis PNG grayscale 8-bit.
import fs from 'node:fs';
import zlib from 'node:zlib';

// Ubah data float menjadi 0–255 memakai persentil (abaikan latar 0) atau window tetap {center, width}.
export function windowSlice(data, pLo = 0.5, pHi = 99.7, fixed = null) {
  let lo, hi;
  if (fixed) { lo = fixed.center - fixed.width / 2; hi = fixed.center + fixed.width / 2; }
  else {
    const v = Array.from(data).filter(x => x > 0).sort((a, b) => a - b);
    lo = v.length ? v[Math.floor(v.length * pLo / 100)] : 0; hi = v.length ? v[Math.min(v.length - 1, Math.floor(v.length * pHi / 100))] : 1;
    lo = Math.min(lo, 0);
  }
  const out = new Uint8Array(data.length), k = 255 / ((hi - lo) || 1);
  for (let i = 0; i < data.length; i++) out[i] = Math.max(0, Math.min(255, Math.round((data[i] - lo) * k)));
  return out;
}

export function resize(src, w, h, W, H) {
  const out = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const fy = Math.min(h - 1, Math.max(0, (y + 0.5) * h / H - 0.5)), y0 = Math.floor(fy), y1 = Math.min(h - 1, y0 + 1), dy = fy - y0;
    for (let x = 0; x < W; x++) {
      const fx = Math.min(w - 1, Math.max(0, (x + 0.5) * w / W - 0.5)), x0 = Math.floor(fx), x1 = Math.min(w - 1, x0 + 1), dx = fx - x0;
      const a = src[y0 * w + x0], b = src[y0 * w + x1], c = src[y1 * w + x0], d = src[y1 * w + x1];
      out[y * W + x] = Math.round(a * (1 - dx) * (1 - dy) + b * dx * (1 - dy) + c * (1 - dx) * dy + d * dx * dy);
    }
  }
  return out;
}

// crop dengan koordinat ternormalisasi [x0, y0, x1, y1]
export function crop(img, [x0, y0, x1, y1]) {
  const X0 = Math.round(x0 * img.w), Y0 = Math.round(y0 * img.h), W = Math.round((x1 - x0) * img.w), H = Math.round((y1 - y0) * img.h), px = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) px.set(img.px.subarray((Y0 + y) * img.w + X0, (Y0 + y) * img.w + X0 + W), y * W);
  return { w: W, h: H, px };
}

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
export function writePng(file, w, h, gray) {
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; Buffer.from(gray.buffer, gray.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1); }
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
