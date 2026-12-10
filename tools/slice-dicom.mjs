// Mengubah seri CT DICOM (satu folder berisi .dcm tak terkompresi) menjadi irisan PNG dengan window CT.
// Tanpa dependensi (hanya modul bawaan Node). Mendukung Explicit/Implicit VR Little Endian.
//
//   node tools/slice-dicom.mjs <folder dcm> <out.png> axial <posisi 0–1 dari kranial> [window] [lebar px] [crop x0,y0,x1,y1]
//   node tools/slice-dicom.mjs <folder dcm> <out.png> coronal <posisi 0–1 dari anterior> [window] [lebar px] [crop]
//   node tools/slice-dicom.mjs <folder dcm> <out.png> sheet [window]
//   window: abdomen (L40 W400, default) | lung (L-600 W1500) | bone (L400 W1800) | "L,W"
//
// Konvensi tampilan: aksial dilihat dari kaki pasien (kanan pasien di KIRI gambar, anterior di atas).
// Tag identitas pasien TIDAK dibaca/ditulis; PNG hanya berisi piksel gambar.
import fs from 'node:fs';
import path from 'node:path';
import { writePng, windowSlice, resize, crop } from './png-util.mjs';

const [, , dir, out, view, a1, a2, a3, a4] = process.argv;
const WIN = { abdomen: { center: 40, width: 400 }, lung: { center: -600, width: 1500 }, bone: { center: 400, width: 1800 } };

function parse(file) {
  const b = fs.readFileSync(file);
  if (b.toString('ascii', 128, 132) !== 'DICM') return null;
  let o = 132, explicit = true; const tags = {};
  const IMPLICIT_TS = '1.2.840.10008.1.2';
  while (o < b.length - 8) {
    const g = b.readUInt16LE(o), e = b.readUInt16LE(o + 2), tag = (g << 16 | e) >>> 0;
    let vr = null, len, hl;
    const exp = g === 0x0002 ? true : explicit;
    if (exp) {
      vr = b.toString('ascii', o + 4, o + 6);
      if (['OB', 'OW', 'OF', 'SQ', 'UT', 'UN', 'OD', 'OL', 'UC', 'UR', 'OV', 'SV', 'UV'].includes(vr)) { len = b.readUInt32LE(o + 8); hl = 12; } else { len = b.readUInt16LE(o + 6); hl = 8; }
    } else { len = b.readUInt32LE(o + 4); hl = 8; }
    const v = o + hl;
    if (tag === 0x7fe00010) { tags.pixel = { off: v, len }; break; }
    if (len === 0xffffffff) { // panjang tak terdefinisi (sequence): lompati sampai Sequence Delimitation Item
      let p = v; while (p < b.length - 8 && !(b.readUInt16LE(p) === 0xfffe && b.readUInt16LE(p + 2) === 0xe0dd)) p += 2; o = p + 8; continue;
    }
    const str = () => b.toString('ascii', v, v + len).replace(/\0/g, '').trim();
    switch (tag) {
      case 0x00020010: explicit = str() !== IMPLICIT_TS; break;
      case 0x00280010: tags.rows = b.readUInt16LE(v); break;
      case 0x00280011: tags.cols = b.readUInt16LE(v); break;
      case 0x00280100: tags.bits = b.readUInt16LE(v); break;
      case 0x00280103: tags.signed = b.readUInt16LE(v) === 1; break;
      case 0x00280030: tags.spacing = str().split('\\').map(Number); break;
      case 0x00200032: tags.pos = str().split('\\').map(Number); break;
      case 0x00200037: tags.orient = str().split('\\').map(Number); break;
      case 0x00281052: tags.intercept = +str(); break;
      case 0x00281053: tags.slope = +str(); break;
    }
    o = v + len;
  }
  if (!tags.pixel) return null;
  const n = tags.rows * tags.cols, px = new Float32Array(n), slope = tags.slope ?? 1, inter = tags.intercept ?? 0;
  for (let i = 0; i < n; i++) { const raw = tags.bits === 8 ? b[tags.pixel.off + i] : (tags.signed ? b.readInt16LE(tags.pixel.off + i * 2) : b.readUInt16LE(tags.pixel.off + i * 2)); px[i] = raw * slope + inter; }
  return { ...tags, px };
}

const files = fs.readdirSync(dir).filter(f => /\.dcm$/i.test(f)).map(f => parse(path.join(dir, f))).filter(Boolean);
if (!files.length) throw new Error('Tidak ada DICOM yang terbaca di ' + dir);
// Urutkan kranial → kaudal (z besar = superior pada sistem pasien LPS)
files.sort((p, q) => q.pos[2] - p.pos[2]);
const { rows, cols, spacing } = files[0];
const dz = Math.abs(files[0].pos[2] - files[files.length - 1].pos[2]) / (files.length - 1);
// Orientasi LPS standar: kolom → kiri pasien (+x), baris → posterior (+y). Itu sudah tampilan radiologis.
const o = files[0].orient || [1, 0, 0, 0, 1, 0];
const flipX = o[0] < 0, flipY = o[4] < 0;
const win = w => WIN[w] || (w && w.includes(',') ? { center: +w.split(',')[0], width: +w.split(',')[1] } : WIN.abdomen);

function axial(t) {
  const s = files[Math.round(t * (files.length - 1))], d = new Float32Array(rows * cols);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) d[y * cols + x] = s.px[(flipY ? rows - 1 - y : y) * cols + (flipX ? cols - 1 - x : x)];
  return { w: cols, h: rows, data: d, sx: spacing[1], sy: spacing[0] };
}
function coronal(t) {
  const yy = Math.round(t * (rows - 1)), H = files.length, d = new Float32Array(cols * H);
  for (let z = 0; z < H; z++) for (let x = 0; x < cols; x++) d[z * cols + x] = files[z].px[(flipY ? rows - 1 - yy : yy) * cols + (flipX ? cols - 1 - x : x)];
  return { w: cols, h: H, data: d, sx: spacing[1], sy: dz };
}
function render(s, w, width) {
  const g = windowSlice(s.data, 0, 0, win(w));
  const W = width || 768, H = Math.round(W * (s.h * s.sy) / (s.w * s.sx));
  return { w: W, h: H, px: resize(g, s.w, s.h, W, H) };
}

if (view === 'sheet') {
  const count = 16, cols4 = 4, cw = 240, tiles = [...Array(count)].map((_, k) => render(axial(k / (count - 1)), a1, cw));
  const ch = tiles[0].h, W = cw * cols4, H = ch * Math.ceil(count / cols4), px = new Uint8Array(W * H);
  tiles.forEach((t, k) => { const ox = (k % cols4) * cw, oy = Math.floor(k / cols4) * ch; for (let y = 0; y < ch; y++) px.set(t.px.subarray(y * t.w, y * t.w + cw), (oy + y) * W + ox); });
  writePng(out, W, H, px); console.log('sheet aksial', files.length, 'irisan; posisi', tiles.map((_, k) => (k / (count - 1)).toFixed(3)).join(' '));
} else {
  let r = render(view === 'coronal' ? coronal(+a1) : axial(+a1), a2, +a3 || 768);
  if (a4) r = crop(r, a4.split(',').map(Number));
  writePng(out, r.w, r.h, r.px); console.log(`${out}: ${r.w}×${r.h} (${files.length} irisan, spasi ${spacing.join('×')} mm, z ${dz.toFixed(2)} mm)`);
}
