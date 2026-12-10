// Memotong volume MRI NIfTI (.nii / .nii.gz) menjadi irisan PNG grayscale berorientasi radiologis.
// Tanpa dependensi (hanya modul bawaan Node).
//
//   node tools/slice-nifti.mjs <file.nii.gz> <out.png> <axial|coronal|sagittal> <posisi 0–1> [lebar px] [crop x0,y0,x1,y1]
//   node tools/slice-nifti.mjs <file.nii.gz> <out.png> sheet-<axial|coronal|sagittal> [jumlah]
//
// Konvensi tampilan (sama seperti di workstation):
//   aksial & koronal: kanan pasien tampil di KIRI gambar; aksial: anterior di atas; koronal/sagital: superior di atas.
//   sagital: anterior di KIRI gambar.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { writePng, windowSlice, resize, crop } from './png-util.mjs';

const [, , file, out, view, posArg, widthArg, cropArg] = process.argv;
if (!file || !out || !view) { console.error('Lihat komentar di atas untuk cara pakai.'); process.exit(1); }

let buf = fs.readFileSync(file);
if (buf[0] === 0x1f && buf[1] === 0x8b) buf = zlib.gunzipSync(buf);
const le = buf.readInt32LE(0) === 348;
const i16 = o => le ? buf.readInt16LE(o) : buf.readInt16BE(o);
const f32 = o => le ? buf.readFloatLE(o) : buf.readFloatBE(o);
const dim = [...Array(8)].map((_, k) => i16(40 + k * 2));
const [nx, ny, nz] = [dim[1], dim[2], dim[3]];
const datatype = i16(70), pix = [...Array(8)].map((_, k) => f32(76 + k * 4));
const voxOff = Math.round(f32(108)); let slope = f32(112), inter = f32(116); if (!slope) { slope = 1; inter = 0; }
const sformCode = i16(254);
let A;
if (sformCode > 0) A = [0, 1, 2].map(r => [0, 1, 2, 3].map(c => f32(280 + r * 16 + c * 4)));
else { // qform (quaternion)
  const b = f32(256), c = f32(260), d = f32(264), a = Math.sqrt(Math.max(0, 1 - b * b - c * c - d * d)), qfac = pix[0] < 0 ? -1 : 1;
  const R = [[a * a + b * b - c * c - d * d, 2 * (b * c - a * d), 2 * (b * d + a * c)], [2 * (b * c + a * d), a * a + c * c - b * b - d * d, 2 * (c * d - a * b)], [2 * (b * d - a * c), 2 * (c * d + a * b), a * a + d * d - c * c - b * b]];
  A = R.map((row, r) => [row[0] * pix[1], row[1] * pix[2], row[2] * pix[3] * qfac, f32(268 + r * 4)]);
}
const reader = { 2: [1, (o) => buf.readUInt8(o)], 4: [2, (o) => i16(o)], 8: [4, (o) => le ? buf.readInt32LE(o) : buf.readInt32BE(o)], 16: [4, f32], 64: [8, (o) => le ? buf.readDoubleLE(o) : buf.readDoubleBE(o)], 512: [2, (o) => le ? buf.readUInt16LE(o) : buf.readUInt16BE(o)] }[datatype];
if (!reader) throw new Error('Tipe data NIfTI belum didukung: ' + datatype);
const [bpv, rd] = reader;
const vol = new Float32Array(nx * ny * nz);
for (let k = 0; k < vol.length; k++) vol[k] = rd(voxOff + k * bpv) * slope + inter;

// Petakan tiap sumbu voxel ke sumbu dunia RAS terdekat (R=0, A=1, S=2) beserta arahnya.
const axisOf = [0, 1, 2].map(j => { const col = [A[0][j], A[1][j], A[2][j]]; const w = col.map(Math.abs).indexOf(Math.max(...col.map(Math.abs))); return { w, sign: Math.sign(col[w]), mm: Math.hypot(...col) }; });
const n = [nx, ny, nz];
const wAxis = w => axisOf.findIndex(a => a.w === w);
// sampel pada koordinat (r, a, s) dalam indeks "RAS" (0 = paling kiri/posterior/inferior)
const size = [0, 1, 2].map(w => n[wAxis(w)]), mm = [0, 1, 2].map(w => axisOf[wAxis(w)].mm);
function at(r, a, s) {
  const idx = [0, 0, 0], ras = [r, a, s];
  for (let w = 0; w < 3; w++) { const j = wAxis(w); idx[j] = axisOf[j].sign > 0 ? ras[w] : n[j] - 1 - ras[w]; }
  return vol[idx[0] + nx * (idx[1] + ny * idx[2])];
}
function slice(v, t) {
  // kembalikan {w, h, data, sx, sy} dengan ukuran voxel (mm) per piksel
  if (v === 'axial') { const s = Math.round(t * (size[2] - 1)), W = size[0], H = size[1], d = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d[y * W + x] = at(W - 1 - x, H - 1 - y, s); return { w: W, h: H, data: d, sx: mm[0], sy: mm[1] }; }
  if (v === 'coronal') { const a = Math.round(t * (size[1] - 1)), W = size[0], H = size[2], d = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d[y * W + x] = at(W - 1 - x, a, H - 1 - y); return { w: W, h: H, data: d, sx: mm[0], sy: mm[2] }; }
  if (v === 'sagittal') { const r = Math.round(t * (size[0] - 1)), W = size[1], H = size[2], d = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d[y * W + x] = at(r, W - 1 - x, H - 1 - y); return { w: W, h: H, data: d, sx: mm[1], sy: mm[2] }; }
  throw new Error('view tidak dikenal: ' + v);
}
function render(v, t, width) {
  const s = slice(v, t);
  const [wl, wh] = (process.env.WIN || '0.5,99.7').split(',').map(Number); // persentil window, mis. WIN=5,99.95
  const g = windowSlice(s.data, wl, wh);
  const outW = width || 768, outH = Math.round(outW * (s.h * s.sy) / (s.w * s.sx));
  return { w: outW, h: outH, px: resize(g, s.w, s.h, outW, outH) };
}

if (view.startsWith('sheet-')) {
  const v = view.slice(6), count = +(posArg || 16), cols = 4, cw = 240;
  const tiles = [...Array(count)].map((_, k) => render(v, 0.15 + 0.7 * k / (count - 1), cw));
  const ch = tiles[0].h, rows = Math.ceil(count / cols), W = cw * cols, H = ch * rows, px = new Uint8Array(W * H);
  tiles.forEach((t, k) => { const ox = (k % cols) * cw, oy = Math.floor(k / cols) * ch; for (let y = 0; y < Math.min(ch, t.h); y++) px.set(t.px.subarray(y * t.w, y * t.w + cw), (oy + y) * W + ox); });
  writePng(out, W, H, px);
  console.log(`sheet ${v}: posisi`, tiles.map((_, k) => (0.15 + 0.7 * k / (count - 1)).toFixed(3)).join(' '));
} else {
  let r = render(view, +posArg, +widthArg || 768);
  if (cropArg) r = crop(r, cropArg.split(',').map(Number));
  writePng(out, r.w, r.h, r.px);
  console.log(`${out}: ${r.w}×${r.h}`);
}
