/* RADIOLOGY QUEST – The Imaging Detective
   Bagian dari APX XPLAIN. Vanilla JS, tanpa build step, jalan juga dari file://.
   Data dimuat lebih dulu oleh js/data/*.js ke window.RQ. */
(function () {
  'use strict';
  const RQ = window.RQ;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const IMG = Object.fromEntries(RQ.images.map(i => [i.id, i]));
  const DIFF = { 1: 'Mudah', 2: 'Sedang', 3: 'Sulit' };
  const MULT = { 1: 1, 2: 1.5, 3: 2 };
  const TIME = { 1: 60, 2: 45, 3: 35 };

  /* ───────────── Penyimpanan progres (localStorage) ───────────── */
  const KEY = 'apx.radiologyQuest.v1';
  const blank = () => ({ xp: 0, sessions: 0, modes: {}, stats: {}, wrong: [], seen: {}, read: {}, badges: {}, bestStreak: 0, history: [] });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = blank(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* mode privat */ } };

  /* ───────────── Level & rank ───────────── */
  const LEVELS = [
    [0, 'Observer'], [100, 'Trainee'], [300, 'Junior Detective'], [600, 'Image Analyst'], [1000, 'Case Investigator'],
    [1500, 'Senior Detective'], [2200, 'Chief Detective'], [3000, 'Radiology Master'], [4000, 'Legend of Imaging'],
  ];
  function levelInfo(xp = S.xp) {
    let i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++;
    const cur = LEVELS[i][0], nxt = LEVELS[i + 1]?.[0];
    return { level: i + 1, rank: LEVELS[i][1], pct: nxt ? (xp - cur) / (nxt - cur) : 1, toNext: nxt ? nxt - xp : 0 };
  }

  /* ───────────── Ikon ───────────── */
  const I = {
    logo: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/><path d="M11 7.5v7M7.5 11h7" stroke-width="1.6"/></svg>',
    hunter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/></svg>',
    detective: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="13" height="16" rx="2"/><path d="M6.5 8h6M6.5 12h4"/><circle cx="16" cy="16" r="4"/><path d="M19 19l3 3"/></svg>',
    modality: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M3 12h4.5M16.5 12H21"/></svg>',
    positioning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="4.5" r="2.2"/><path d="M12 7v7M8 10h8M12 14l-3 7M12 14l3 7"/><path d="M2 3v18M22 3v18" stroke-dasharray="2 2"/></svg>',
    safety: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z"/><circle cx="12" cy="11" r="1.6" fill="currentColor"/><path d="M12 11l-2.6-4.4M12 11l2.6-4.4M12 11v5" /></svg>',
    review: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>',
  };

  /* ───────────── Mode permainan ───────────── */
  const MODES = {
    hunter: {
      name: 'Anatomy Hunter', icon: I.hunter, tag: 'Anatomi',
      short: 'Temukan struktur anatomi langsung pada gambar radiologi asli.',
      rules: ['Setiap struktur ditunjuk panah bernomor. Klik bulatan nomor yang sesuai dengan nama yang diminta (atau tekan angka 1–9).', 'Dua kesempatan per struktur. Benar pada percobaan pertama = poin penuh.', 'Gunakan zoom (scroll/pinch) dan geser untuk melihat detail.', 'Setelah ronde selesai, semua label & penjelasan ditampilkan.'],
      build: d => buildHunt(d),
    },
    detective: {
      name: 'Image Detective', icon: I.detective, tag: 'Interpretasi',
      short: 'Amati kasus, kenali temuan radiologi, dan tegakkan kesan.',
      rules: ['Setiap kasus memakai gambar asli dengan atribusi sumber.', 'Pilih jawaban paling tepat. Waktu tersisa = bonus poin.', 'Pembahasan menjelaskan mengapa jawaban benar dan mengapa pilihan lain kurang tepat.'],
      build: d => buildMcq('detective', d, 8),
    },
    modality: {
      name: 'Modality Challenge', icon: I.modality, tag: 'Modalitas',
      short: 'Pilih pemeriksaan pencitraan yang paling tepat untuk tiap skenario.',
      rules: ['Baca skenario klinis edukatif.', 'Pilih modalitas awal yang paling sesuai (pertimbangkan akurasi, kecepatan, dan radiasi).', 'Mengacu pada prinsip umum ACR Appropriateness Criteria.'],
      build: d => buildMcq('modality', d, 8),
    },
    positioning: {
      name: 'Positioning Master', icon: I.positioning, tag: 'Positioning',
      short: 'Kuasai proyeksi & posisi: PA, AP, lateral, supine, erect, dan kriteria teknik.',
      rules: ['Kenali proyeksi dari gambar atau deskripsi.', 'Pahami alasan teknis tiap posisi.', 'Kriteria evaluasi gambar (rotasi, inspirasi, penetrasi) ikut diuji.'],
      build: d => buildMcq('positioning', d, 8),
    },
    safety: {
      name: 'Radiation Safety', icon: I.safety, tag: 'Proteksi Radiasi',
      short: 'Terapkan prinsip ALARA: waktu, jarak, perisai, justifikasi & optimisasi.',
      rules: ['Soal konsep dan hitungan sederhana (hukum kuadrat terbalik).', 'Nilai batas dosis mengacu pada rekomendasi ICRP 103 / IAEA GSR Part 3.', 'Dosis tipikal pemeriksaan adalah angka pendekatan untuk orang dewasa.'],
      build: d => buildMcq('safety', d, 8),
    },
  };
  const MODE_ORDER = ['hunter', 'detective', 'modality', 'positioning', 'safety'];

  function pickByDiff(pool, d, n) {
    const exact = shuffle(pool.filter(q => q.difficulty === d));
    if (exact.length >= n) return exact.slice(0, n);
    const near = shuffle(pool.filter(q => Math.abs(q.difficulty - d) === 1));
    return exact.concat(near).slice(0, n);
  }
  function buildMcq(kind, d, n) {
    return pickByDiff(RQ.questions[kind], d, n).map(q => ({ ...q, type: 'mcq', kind }));
  }
  function buildHunt(d) {
    const per = { 1: 2, 2: 3, 3: 4 }[d];
    const hunts = pickByDiff(RQ.hunts, d, 4);
    return hunts.map(h => {
      const ann = RQ.annotations[h.image] || [];
      const pool = ann.filter(a => !a.noHunt && (h.targets || ann.map(x => x.key)).includes(a.key));
      const sorted = shuffle(pool).sort((a, b) => Math.abs((a.level || 1) - d) - Math.abs((b.level || 1) - d));
      const chosen = sorted.filter(a => (a.level || 1) <= d).slice(0, per);
      const targets = shuffle(chosen.length ? chosen : sorted.slice(0, per));
      // Penanda bernomor = target + pengecoh (struktur lain pada gambar yang sama), maks. 9.
      const extra = { 1: 2, 2: 3, 3: 5 }[d];
      const decoys = shuffle(ann.filter(a => !a.noHunt && !targets.includes(a))).slice(0, Math.max(0, Math.min(extra, 9 - targets.length)));
      return { ...h, type: 'hunt', kind: 'hunter', targets, markers: shuffle(targets.concat(decoys)) };
    });
  }
  function buildReview() {
    const all = [...RQ.questions.detective, ...RQ.questions.modality, ...RQ.questions.positioning, ...RQ.questions.safety];
    const kindOf = id => ['detective', 'modality', 'positioning', 'safety'].find(k => RQ.questions[k].some(q => q.id === id));
    return shuffle(all.filter(q => S.wrong.includes(q.id))).slice(0, 10).map(q => ({ ...q, type: 'mcq', kind: kindOf(q.id) }));
  }

  /* ───────────── Badge ───────────── */
  const BADGES = [
    ['first', '🩻', 'Kasus Pertama', 'Selesaikan satu misi'],
    ['perfect', '🎯', 'Diagnosis Sempurna', 'Akurasi 100% dalam satu misi'],
    ['streak5', '⚡', 'Rentetan 5', '5 jawaban benar berturut-turut'],
    ['allmodes', '🧭', 'Detektif Serba Bisa', 'Mainkan kelima mode'],
    ['anatomist', '🦴', 'Ahli Anatomi', 'Anatomy Hunter Sulit ≥ 80%'],
    ['reader', '🔬', 'Pembaca Citra', 'Image Detective Sulit ≥ 80%'],
    ['safety', '🛡️', 'Petugas Proteksi', 'Radiation Safety Sulit ≥ 80%'],
    ['atlas', '🗂️', 'Penjelajah Atlas', 'Buka 25 gambar di Atlas'],
    ['learner', '📘', 'Pembelajar Tekun', 'Baca 5 materi'],
    ['master', '🏆', 'Imaging Master', 'Capai Level 7'],
  ];
  function award(id) {
    if (S.badges[id]) return false;
    S.badges[id] = Date.now(); save();
    const b = BADGES.find(x => x[0] === id);
    toast(`${b[1]} Badge baru: <b>${esc(b[2])}</b>`);
    return true;
  }
  function checkPassiveBadges() {
    if (Object.keys(S.seen).length >= 25) award('atlas');
    if (Object.keys(S.read).length >= 5) award('learner');
    if (levelInfo().level >= 7) award('master');
  }

  /* ───────────── UI shell ───────────── */
  const app = $('#app');
  function toast(html) {
    let wrap = $('.toast-wrap'); if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.append(wrap); }
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html; wrap.append(t);
    setTimeout(() => { t.style.transition = 'opacity .4s'; t.style.opacity = 0; setTimeout(() => t.remove(), 400); }, 3200);
  }
  function renderChip() {
    const L = levelInfo();
    $('#lvl').textContent = 'LV ' + L.level;
    $('#rank').textContent = `${L.rank} · ${S.xp} XP`;
    $('#xpfill').style.width = (L.pct * 100).toFixed(1) + '%';
  }
  function setNav(route) {
    $$('.nav a').forEach(a => a.classList.toggle('active', a.dataset.r === route));
    $('.nav').classList.remove('open');
  }
  $('.menu-btn').addEventListener('click', () => $('.nav').classList.toggle('open'));

  function imageCredit(img) {
    return `<a href="${esc(img.sourcePage)}" target="_blank" rel="noopener">${esc(img.title.replace(/^File:/, ''))}</a> · ${esc(img.author || 'Tidak disebutkan')} · ${img.licenseUrl ? `<a href="${esc(img.licenseUrl)}" target="_blank" rel="noopener">${esc(img.license)}</a>` : esc(img.license)} · via ${esc(img.source || 'Wikimedia Commons')}`;
  }

  /* ───────────── Viewer (gaya workstation) ───────────── */
  function createViewer(host, img, opts = {}) {
    S.seen[img.id] = true; save();
    host.innerHTML = `
      <div class="viewer">
        <div class="viewer-top"><span><b>${esc(img.modality)}</b> · ${esc(img.region)}</span><span>${esc(opts.caseId || img.id.toUpperCase())}</span></div>
        <div class="viewport ${opts.hunt ? 'hunt' : ''}">
          <div class="stage"><img alt="${esc(opts.alt || (img.modality + ' ' + img.region))}" draggable="false">
            <svg class="overlay" viewBox="0 0 1000 1000" preserveAspectRatio="none"></svg>
            <div class="tag-layer"></div>
          </div>
        </div>
        <div class="viewer-tools">
          <button class="tool" data-a="in" title="Perbesar">＋</button>
          <button class="tool" data-a="out" title="Perkecil">－</button>
          <button class="tool" data-a="reset" title="Reset tampilan">⟲ Reset</button>
          <button class="tool" data-a="invert" title="Inversi">◐ Invert</button>
          <label class="slider" title="Brightness">B <input type="range" min="50" max="160" value="100" data-f="b"></label>
          <label class="slider" title="Contrast">C <input type="range" min="50" max="200" value="100" data-f="c"></label>
        </div>
        <div class="credit-line">Sumber: ${imageCredit(img)}</div>
      </div>`;
    const vp = $('.viewport', host), stage = $('.stage', host), im = $('img', stage), svg = $('svg', stage), tags = $('.tag-layer', stage);
    let s = 1, tx = 0, ty = 0, baseW = 0, baseH = 0, inv = false, bri = 100, con = 100;
    const apply = () => {
      stage.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
      $$('.tag', tags).forEach(t => t.style.transform = `translate(-50%,-50%) scale(${1 / s})`);
      $$('.mk', tags).forEach(t => t.style.transform = `scale(${1 / s})`);
    };
    const filt = () => { im.style.filter = `brightness(${bri}%) contrast(${con}%)${inv ? ' invert(1)' : ''}`; };
    function fit() {
      const vw = vp.clientWidth, vh = vp.clientHeight, nw = im.naturalWidth || 1, nh = im.naturalHeight || 1;
      const k = Math.min(vw / nw, vh / nh);
      baseW = nw * k; baseH = nh * k;
      im.style.width = baseW + 'px'; im.style.height = baseH + 'px';
      stage.style.width = baseW + 'px'; stage.style.height = baseH + 'px';
      s = 1; tx = (vw - baseW) / 2; ty = (vh - baseH) / 2; apply();
    }
    function zoomAt(cx, cy, f) {
      const ns = clamp(s * f, 1, 8); if (ns === s) return;
      tx = cx - (cx - tx) * (ns / s); ty = cy - (cy - ty) * (ns / s); s = ns;
      if (s === 1) { tx = (vp.clientWidth - baseW) / 2; ty = (vp.clientHeight - baseH) / 2; }
      apply();
    }
    stage.style.position = 'absolute'; stage.style.left = '0'; stage.style.top = '0';
    const readyQ = [];
    im.addEventListener('load', () => { fit(); readyQ.splice(0).forEach(f => f()); });
    const whenReady = f => (im.complete && im.naturalWidth ? f() : readyQ.push(f));
    im.src = img.file;
    const ro = new ResizeObserver(() => im.naturalWidth && fit()); ro.observe(vp);
    vp.addEventListener('wheel', e => { e.preventDefault(); const r = vp.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    const pts = new Map(); let moved = false, start = null, pinch0 = null;
    vp.addEventListener('pointerdown', e => {
      try { vp.setPointerCapture(e.pointerId); } catch { /* event sintetis */ } pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { moved = false; start = { x: e.clientX, y: e.clientY, tx, ty }; }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), s }; moved = true; }
    });
    vp.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && pinch0) {
        const [a, b] = [...pts.values()]; const r = vp.getBoundingClientRect();
        const d = Math.hypot(a.x - b.x, a.y - b.y); zoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, (pinch0.s * d / pinch0.d) / s);
      } else if (pts.size === 1 && start) {
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.hypot(dx, dy) > 5) moved = true;
        if (moved && s > 1) { tx = start.tx + dx; ty = start.ty + dy; vp.classList.add('dragging'); apply(); }
      }
    });
    const end = e => {
      const was = pts.has(e.pointerId); pts.delete(e.pointerId); vp.classList.remove('dragging');
      if (pts.size < 2) pinch0 = null;
      if (was && !moved && pts.size === 0 && opts.onPoint && e.type === 'pointerup') {
        const r = im.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        if (x >= 0 && x <= 1 && y >= 0 && y <= 1) opts.onPoint(x, y);
      }
      if (pts.size === 0) start = null;
    };
    vp.addEventListener('pointerup', end); vp.addEventListener('pointercancel', end);
    $('.viewer-tools', host).addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'in') zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, 1.3);
      if (a === 'out') zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, 1 / 1.3);
      if (a === 'reset') { fit(); bri = con = 100; inv = false; $$('input', host).forEach(i => i.value = 100); $('[data-a=invert]', host).classList.remove('on'); filt(); }
      if (a === 'invert') { inv = !inv; e.target.classList.toggle('on', inv); filt(); }
    });
    $$('input[data-f]', host).forEach(inp => inp.addEventListener('input', () => { if (inp.dataset.f === 'b') bri = +inp.value; else con = +inp.value; filt(); }));

    const NS = 'http://www.w3.org/2000/svg';
    const placed = []; let arrowSvg = null;
    function placeMarkers(handles, onPick) {
      const ar = (im.naturalHeight || 1) / (im.naturalWidth || 1), W = 1000, H = 1000 * ar;
      if (!arrowSvg) {
        arrowSvg = document.createElementNS(NS, 'svg'); arrowSvg.setAttribute('class', 'arrows');
        arrowSvg.setAttribute('viewBox', `0 0 ${W} ${H}`); arrowSvg.setAttribute('preserveAspectRatio', 'none');
        stage.insertBefore(arrowSvg, tags);
      }
      const tipOf = a => ({ u: a.x * W, v: a.y * H });
      const tips = handles.map(h => tipOf(h.a)).concat(placed.map(p => p.tip));
      const M = 34; // jarak minimum bulatan dari tepi gambar
      const cross = (p1, p2, p3, p4) => {
        const d = (a, b, c) => (c.u - a.u) * (b.v - a.v) - (b.u - a.u) * (c.v - a.v);
        return d(p1, p2, p3) * d(p1, p2, p4) < 0 && d(p3, p4, p1) * d(p3, p4, p2) < 0;
      };
      handles.forEach(h => {
        const tip = tipOf(h.a); let best = null;
        for (const L of [120, 160, 90, 210]) for (let k = 0; k < 24; k++) {
          const ang = k * Math.PI / 12, b = { u: tip.u + Math.cos(ang) * L, v: tip.v + Math.sin(ang) * L };
          let sc = -(Math.max(0, M - b.u) + Math.max(0, b.u - (W - M)) + Math.max(0, M - b.v) + Math.max(0, b.v - (H - M))) * 40;
          placed.forEach(p => {
            const dd = Math.hypot(p.b.u - b.u, p.b.v - b.v); if (dd < 115) sc -= (115 - dd) * 25;
            if (cross(tip, b, p.tip, p.b)) sc -= 600;
          });
          tips.forEach(t => {
            if (t.u === tip.u && t.v === tip.v) return;
            const dd = Math.hypot(t.u - b.u, t.v - b.v); if (dd < 60) sc -= (60 - dd) * 12;
          });
          const ox = tip.u - W / 2, oy = tip.v - H / 2, on = Math.hypot(ox, oy) || 1;
          sc += ((b.u - tip.u) * ox + (b.v - tip.v) * oy) / (L * on) * 40; // condong menjauhi pusat gambar
          sc -= (L - 120) * 0.6;
          if (!best || sc > best.sc) best = { sc, b };
        }
        const b = best.b; placed.push({ tip, b });
        // Panah: garis gelap di bawah + garis berwarna di atas, kepala panah segitiga di titik struktur.
        const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'arrow');
        const dx = tip.u - b.u, dy = tip.v - b.v, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, hs = 18, hw = hs * .55;
        const base = { u: tip.u - ux * hs, v: tip.v - uy * hs };
        const line = cls => {
          const l = document.createElementNS(NS, 'line');
          l.setAttribute('x1', b.u); l.setAttribute('y1', b.v); l.setAttribute('x2', base.u); l.setAttribute('y2', base.v);
          l.setAttribute('class', cls); return l;
        };
        const head = document.createElementNS(NS, 'polygon');
        head.setAttribute('points', `${tip.u},${tip.v} ${base.u - uy * hw},${base.v + ux * hw} ${base.u + uy * hw},${base.v - ux * hw}`);
        head.setAttribute('class', 'a-head');
        g.append(line('a-shadow'), line('a-line'), head); arrowSvg.append(g);
        // Bulatan bernomor (bisa diklik) + label nama
        const mk = document.createElement('div'); mk.className = 'mk';
        mk.style.left = (b.u / W * 100) + '%'; mk.style.top = (b.v / H * 100) + '%'; mk.style.transform = `scale(${1 / s})`;
        const btn = document.createElement(h.num != null ? 'button' : 'span');
        btn.className = 'mk-num' + (h.num != null ? '' : ' dot');
        if (h.num != null) { btn.type = 'button'; btn.textContent = h.num; btn.setAttribute('aria-label', 'Pilih struktur nomor ' + h.num); }
        const lab = document.createElement('span'); lab.className = 'mk-label ' + (b.u < tip.u ? 'left' : 'right');
        mk.append(btn, lab); tags.append(mk);
        if (h.num != null && onPick) {
          btn.addEventListener('pointerdown', e => e.stopPropagation()); // jangan dianggap geser/klik viewer
          btn.addEventListener('pointerup', e => e.stopPropagation());
          btn.addEventListener('click', e => { e.stopPropagation(); onPick(h); });
        }
        const st = h._state, lb = h._label;
        h.el = mk;
        h.setState = cls => { mk.className = 'mk ' + (cls || ''); g.setAttribute('class', 'arrow ' + (cls || '')); if (btn.tagName === 'BUTTON') btn.disabled = /ok|miss|off/.test(cls || ''); };
        h.setLabel = text => {
          lab.textContent = text || ''; lab.classList.toggle('show', !!text); if (!text) return;
          // Pilih sisi label (kanan/kiri/bawah/atas) yang tidak terpotong tepi viewer
          // dan tidak menumpuk label lain atau bulatan lain.
          const vr = vp.getBoundingClientRect();
          const others = $$('.mk-label.show, .mk-num', tags).filter(x => x !== lab && x !== btn).map(x => x.getBoundingClientRect());
          const hit = (a, b) => a.left < b.right + 2 && a.right > b.left - 2 && a.top < b.bottom + 2 && a.bottom > b.top - 2;
          const sides = [lab.dataset.pref || (lab.classList.contains('left') ? 'left' : 'right')];
          lab.dataset.pref = sides[0];
          ['right', 'left', 'below', 'above'].forEach(x => sides.includes(x) || sides.push(x));
          let bestSide = sides[0], bestCost = Infinity;
          for (const side of sides) {
            lab.classList.remove('left', 'right', 'below', 'above'); lab.classList.add(side);
            const r = lab.getBoundingClientRect();
            const cost = (r.left < vr.left + 4 || r.right > vr.right - 4 || r.top < vr.top + 2 || r.bottom > vr.bottom - 2 ? 10 : 0) + others.filter(o => hit(r, o)).length;
            if (cost < bestCost) { bestCost = cost; bestSide = side; }
            if (cost === 0) break;
          }
          lab.classList.remove('left', 'right', 'below', 'above'); lab.classList.add(bestSide);
        };
        if (st) h.setState(st); if (lb) h.setLabel(lb);
      });
    }
    return {
      spot(a, cls = '') {
        const el = document.createElementNS(NS, 'ellipse');
        el.setAttribute('cx', a.x * 1000); el.setAttribute('cy', a.y * 1000); el.setAttribute('rx', a.rx * 1000); el.setAttribute('ry', a.ry * 1000);
        el.setAttribute('class', 'spot ' + cls); svg.append(el); requestAnimationFrame(() => el.classList.add('show')); return el;
      },
      tag(a, text, cls = '') {
        const t = document.createElement('div'); t.className = 'tag ' + cls; t.textContent = text;
        t.style.left = (a.x * 100) + '%'; t.style.top = (a.y * 100) + '%'; t.style.transform = `translate(-50%,-50%) scale(${1 / s})`;
        tags.append(t); return t;
      },
      ripple(x, y, cls = '') {
        const r = document.createElement('div'); r.className = 'ripple ' + cls; r.style.left = (x * 100) + '%'; r.style.top = (y * 100) + '%';
        r.style.transform = `scale(${1 / s})`; tags.append(r); setTimeout(() => r.remove(), 800);
      },
      /* Penanda panah + bulatan bernomor. items: [{ a: anotasi, num: angka | null }].
         Ujung panah tepat di titik pusat struktur (a.x, a.y); bulatan diletakkan otomatis
         agar tidak saling bertumpuk dan tidak menutupi titik struktur lain. */
      markers(items, onPick) {
        const handles = items.map(it => ({ ...it, setState(c) { this._state = c; }, setLabel(t) { this._label = t; } }));
        whenReady(() => placeMarkers(handles, onPick));
        return handles;
      },
      clear() { svg.innerHTML = ''; tags.innerHTML = ''; placed.length = 0; if (arrowSvg) arrowSvg.innerHTML = ''; },
      destroy() { ro.disconnect(); },
    };
  }

  /* ───────────── Views ───────────── */
  function modeProgress(id) {
    const m = S.modes[id] || {}; const best = m.best || {};
    return { best, played: m.played || 0, stars: [1, 2, 3].filter(d => (best[d] || 0) >= 60).length };
  }
  const unlocked = (id, d) => d === 1 || (modeProgress(id).best[d - 1] || 0) >= 60;

  function viewHome() {
    setNav('home');
    const L = levelInfo();
    const totalAcc = Object.values(S.stats).reduce((a, s) => [a[0] + s.c, a[1] + s.n], [0, 0]);
    app.innerHTML = `
    <section class="view">
      <div class="hero">
        <div style="position:relative;z-index:1">
          <div class="eyebrow">APX XPLAIN · Game Edukasi Radiologi</div>
          <h1>RADIOLOGY QUEST<br><span>The Imaging Detective</span></h1>
          <p>Pecahkan kasus dengan gambar X-Ray, CT, MRI, dan USG asli. Temukan anatomi, kenali temuan, pilih modalitas yang tepat, dan jaga keselamatan radiasi. Setiap jawaban disertai pembahasan.</p>
          <div class="hero-actions">
            <a class="btn" href="#/mode/hunter">▶ Mulai Misi</a>
            <a class="btn ghost" href="#/learn">📘 Pelajari Materi</a>
          </div>
          <div class="stats-row">
            <div class="stat"><b>${RQ.images.length}</b><span>Gambar asli</span></div>
            <div class="stat"><b>${Object.values(RQ.questions).reduce((a, q) => a + q.length, 0) + RQ.hunts.length}</b><span>Kasus & soal</span></div>
            <div class="stat"><b>LV ${L.level}</b><span>${esc(L.rank)}</span></div>
            <div class="stat"><b>${totalAcc[1] ? Math.round(totalAcc[0] / totalAcc[1] * 100) + '%' : '—'}</b><span>Akurasi</span></div>
          </div>
        </div>
        <div class="scanner" aria-hidden="true">
          <img src="${esc(IMG['cxr-01'].file)}" alt="">
          <div class="reticle"></div>
          <div class="hud"><span>SCAN ▸ PA CHEST</span><span>CASE ${String(S.sessions + 1).padStart(3, '0')}</span></div>
        </div>
      </div>

      <div class="section-head"><div><div class="eyebrow">Pilih misi</div><h2>Lima Mode Permainan</h2></div>
        ${S.wrong.length ? `<a class="btn ghost sm" href="#/review">${I.review.replace('<svg', '<svg width="16" height="16"')} Ulangi ${S.wrong.length} soal yang salah</a>` : ''}</div>
      <div class="grid modes">
        ${MODE_ORDER.map(id => { const m = MODES[id], p = modeProgress(id); return `
        <a class="mode-card" href="#/mode/${id}">
          <div class="mode-icon">${m.icon}</div>
          <h3>${m.name}</h3>
          <p>${m.short}</p>
          <div class="foot"><span class="pill">${m.tag}</span>
            <span class="stars" title="${p.stars}/3 tingkat dikuasai">${[1, 2, 3].map(d => `<i class="${(p.best[d] || 0) >= 60 ? 'on' : ''}"></i>`).join('')}</span></div>
        </a>`; }).join('')}
      </div>

      <div class="section-head"><div><div class="eyebrow">Jalur belajar</div><h2>Belajar → Bermain → Kuasai</h2></div></div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">
        <div class="card"><span class="pill">1 · Pelajari</span><h3 style="margin-top:10px">Materi singkat</h3><p class="muted small">Dasar X-Ray, CT, MRI, USG, positioning, dan proteksi radiasi, dengan contoh gambar dari atlas.</p><a href="#/learn">Buka materi →</a></div>
        <div class="card"><span class="pill">2 · Mainkan</span><h3 style="margin-top:10px">Misi bertingkat</h3><p class="muted small">Mudah → Sedang → Sulit. Tingkat berikutnya terbuka setelah skor ≥ 60%.</p><a href="#/mode/detective">Mulai Image Detective →</a></div>
        <div class="card"><span class="pill">3 · Kuasai</span><h3 style="margin-top:10px">Progres & ulangan</h3><p class="muted small">Pantau penguasaan tiap topik, kumpulkan badge, dan ulangi soal yang pernah salah.</p><a href="#/progress">Lihat progres →</a></div>
      </div>
    </section>`;
  }

  function viewBriefing(id) {
    const m = MODES[id]; if (!m) return go('#/');
    setNav('home');
    const p = modeProgress(id);
    const descs = { 1: 'Konsep inti & temuan yang jelas', 2: 'Detail lebih halus, waktu lebih singkat', 3: 'Kasus menantang, poin ×2' };
    app.innerHTML = `
    <section class="view">
      <a href="#/" class="small">← Kembali ke markas</a>
      <div class="briefing" style="margin-top:12px">
        <div class="card">
          <div style="display:flex;gap:14px;align-items:center"><div class="mode-icon">${m.icon}</div>
            <div><div class="eyebrow">Briefing misi</div><h1 style="font-size:32px;margin:0">${m.name}</h1></div></div>
          <p class="muted" style="font-size:17px">${m.short}</p>
          <h3>Aturan</h3><ul class="rules">${m.rules.map(r => `<li>${r}</li>`).join('')}</ul>
          <p class="small muted">Dimainkan ${p.played}× · Skor terbaik: ${[1, 2, 3].map(d => `${DIFF[d]} ${p.best[d] != null ? p.best[d] + '%' : '—'}`).join(' · ')}</p>
        </div>
        <div>
          <div class="eyebrow" style="margin-bottom:10px">Pilih tingkat kesulitan</div>
          <div class="diff-list">
            ${[1, 2, 3].map(d => { const ok = unlocked(id, d); return `
            <button class="diff d${d}" data-d="${d}" ${ok ? '' : 'disabled'}>
              <span class="lv">${ok ? d : '🔒'}</span>
              <span class="info"><b>${DIFF[d]}</b><span>${ok ? descs[d] + ` · ${TIME[d]} dtk/soal` : `Terbuka setelah skor ≥ 60% di ${DIFF[d - 1]}`}</span></span>
              ${p.best[d] != null ? `<span class="pill ${p.best[d] >= 60 ? 'ok' : ''}">${p.best[d]}%</span>` : ''}
            </button>`; }).join('')}
          </div>
        </div>
      </div>
    </section>`;
    $$('.diff', app).forEach(b => b.addEventListener('click', () => startSession(id, +b.dataset.d)));
  }

  /* ───────────── Sesi permainan ───────────── */
  let SES = null, timerId = null, viewer = null;
  function startSession(mode, d, rounds) {
    rounds = rounds || MODES[mode].build(d);
    if (!rounds.length) { toast('Belum ada soal untuk mode ini.'); return; }
    SES = { mode, d, rounds, i: 0, score: 0, streak: 0, bestStreak: 0, correct: 0, total: 0, log: [] };
    location.hash = '#/play';
  }
  function stopTimer() { clearInterval(timerId); timerId = null; }
  function startTimer(sec, onTick, onEnd) {
    stopTimer(); const t0 = Date.now();
    timerId = setInterval(() => {
      const left = Math.max(0, sec - (Date.now() - t0) / 1000); onTick(left);
      if (left <= 0) { stopTimer(); onEnd(); }
    }, 200);
  }
  function hudHtml() {
    const name = SES.mode === 'review' ? 'Latihan Ulang' : MODES[SES.mode].name;
    return `<div class="hud-bar">
      <span class="mode-name">${name}</span><span class="pill dark">${DIFF[SES.d] || 'Campuran'}</span>
      <span class="q-count">KASUS ${SES.i + 1}/${SES.rounds.length}</span>
      <div class="progress-dots">${SES.rounds.map((r, k) => `<i class="${k === SES.i ? 'cur' : (SES.log[k] ? (SES.log[k].ok ? 'ok' : 'bad') : '')}"></i>`).join('')}</div>
      <span class="hud-streak">${SES.streak >= 2 ? '⚡×' + SES.streak : ''}</span>
      <div class="timer" id="timer"><span>--</span></div>
      <span class="hud-score" id="score">${SES.score}</span>
      <button class="quit" id="quit">Keluar</button></div>`;
  }
  function setTimerUi(left, total) {
    const t = $('#timer'); if (!t) return;
    t.style.setProperty('--p', left / total); $('span', t).textContent = Math.ceil(left);
  }
  function bumpScore(pts) {
    SES.score += pts; const el = $('#score'); if (!el) return;
    el.textContent = SES.score; el.animate([{ transform: 'scale(1.35)', color: '#00B2FF' }, { transform: 'scale(1)' }], { duration: 400 });
  }
  function record(tag, ok, qid) {
    const st = S.stats[tag] || (S.stats[tag] = { c: 0, n: 0 }); st.n++; if (ok) st.c++;
    if (qid) { S.wrong = S.wrong.filter(x => x !== qid); if (!ok) S.wrong.push(qid); }
    SES.total++; if (ok) { SES.correct++; SES.streak++; SES.bestStreak = Math.max(SES.bestStreak, SES.streak); } else SES.streak = 0;
    if (SES.streak >= 5) award('streak5');
  }

  function viewPlay() {
    if (!SES) return go('#/');
    setNav('home');
    const r = SES.rounds[SES.i];
    const img = r.image ? IMG[r.image] : null;
    viewer?.destroy(); viewer = null;
    app.innerHTML = `<section class="view play ${img ? '' : 'no-image'}">${hudHtml()}${img ? '<div id="vhost"></div>' : ''}<div class="case-panel" id="panel"></div></section>`;
    $('#quit').addEventListener('click', () => { if (confirm('Keluar dari misi? Progres misi ini tidak disimpan.')) { stopTimer(); SES = null; go('#/'); } });
    if (r.type === 'hunt') return playHunt(r, img);
    return playMcq(r, img);
  }

  function playMcq(q, img) {
    const panel = $('#panel');
    const tag = q.tag || MODES[q.kind]?.tag || 'Umum';
    const order = shuffle(q.options.map((_, k) => k));
    if (img) viewer = createViewer($('#vhost'), img, { caseId: 'KASUS ' + q.id.toUpperCase() });
    panel.innerHTML = `
      <div class="card case-file">
        <div class="case-id">${esc(q.id.toUpperCase())} · ${esc(tag)}</div>
        <h2>${esc(q.q)}</h2>
        ${q.scenario ? `<p class="scenario">${esc(q.scenario)}</p>` : ''}
      </div>
      <div class="options">${order.map((k, n) => `<button class="opt" data-k="${k}"><span class="key">${'ABCDE'[n]}</span><span>${esc(q.options[k])}</span></button>`).join('')}</div>
      <div id="fb"></div>`;
    const total = TIME[SES.d] || 45; let done = false;
    const finish = (k, left) => {
      if (done) return; done = true; stopTimer();
      const ok = k === q.answer;
      $$('.opt', panel).forEach(b => {
        b.disabled = true; const bk = +b.dataset.k;
        if (bk === q.answer) b.classList.add('correct'); else if (bk === k) b.classList.add('wrong'); else b.classList.add('dim');
      });
      let pts = 0;
      if (ok) { const base = 100 * (MULT[SES.d] || 1); pts = Math.round((base + 50 * (left / total)) * (1 + Math.min(SES.streak, 5) * 0.1)); }
      record(tag, ok, q.id); if (pts) bumpScore(pts);
      SES.log[SES.i] = { ok, title: q.q, id: q.id };
      if (viewer && q.focus) (RQ.annotations[q.image] || []).filter(a => q.focus.includes(a.key)).forEach(a => { viewer.spot(a, 'pulse'); viewer.tag(a, a.label); });
      const why = q.why ? order.filter(x => x !== q.answer && q.why[x]).map(x => `<li><b>${esc(q.options[x])}</b>: ${esc(q.why[x])}</li>`).join('') : '';
      $('#fb').innerHTML = `
        <div class="feedback ${ok ? 'ok' : 'bad'}">
          <h3>${ok ? '✅ Tepat!' : (k == null ? '⏱️ Waktu habis' : '❌ Belum tepat')} ${pts ? `<span class="points-pop">+${pts}</span>` : ''}</h3>
          <p><b>Jawaban:</b> ${esc(q.options[q.answer])}</p>
          <p>${esc(q.explain)}</p>
          ${why ? `<ul class="why">${why}</ul>` : ''}
          ${q.ref ? `<div class="ref">Rujukan: ${esc(q.ref)}</div>` : ''}
        </div>
        <div style="margin-top:12px;text-align:right"><button class="btn" id="next">${SES.i + 1 < SES.rounds.length ? 'Kasus berikutnya →' : 'Lihat hasil →'}</button></div>`;
      $('#next').addEventListener('click', next); $('#next').focus({ preventScroll: true });
      $('#fb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    $$('.opt', panel).forEach(b => b.addEventListener('click', () => finish(+b.dataset.k, curLeft)));
    let curLeft = total;
    startTimer(total, l => { curLeft = l; setTimerUi(l, total); }, () => finish(null, 0));
    keyHandler = e => {
      if (done) { if (e.key === 'Enter') $('#next')?.click(); return; }
      const n = 'abcde'.indexOf(e.key.toLowerCase()); const n2 = '12345'.indexOf(e.key);
      const idx = n >= 0 ? n : n2; if (idx >= 0) $$('.opt', panel)[idx]?.click();
    };
  }

  function playHunt(r, img) {
    const panel = $('#panel'); const ann = RQ.annotations[r.image] || [];
    let ti = 0, tries = 0, done = false, firstTryAll = true;
    const total = (TIME[SES.d] || 45) + r.targets.length * 12;
    let curLeft = total;
    const results = [];
    viewer = createViewer($('#vhost'), img, { hunt: true, caseId: 'HUNT ' + r.id.toUpperCase() });
    // Tidak ada lagi area klik tak terlihat: setiap kandidat struktur ditunjuk panah + bulatan bernomor.
    const list = (r.markers && r.markers.length ? r.markers : r.targets);
    const handles = viewer.markers(list.map((a, k) => ({ a, num: k + 1 })), h => pick(h));
    const handleOf = a => handles.find(h => h.a.key === a.key);
    const answered = new Set(); let tried = new Set();
    function drawPanel(msg = '') {
      const t = r.targets[ti];
      panel.innerHTML = `
        <div class="card case-file">
          <div class="case-id">${esc(r.id.toUpperCase())} · ANATOMY HUNTER</div>
          <h2>${esc(r.title)}</h2>
          <p class="muted small" style="margin:0">${esc(img.modality)} · ${esc(img.projection || img.region)}${r.hint ? ' · ' + esc(r.hint) : ''}</p>
        </div>
        ${done ? '' : `<div class="target-box"><div class="t-icon">${I.hunter.replace('<svg', '<svg width="22" height="22"')}</div><div><small>Target ${ti + 1} dari ${r.targets.length}</small><b>${esc(t.label)}</b></div></div>
        <div class="num-pick"><small class="muted">Klik bulatan bernomor pada gambar, atau pilih nomornya di sini:</small>
          <div class="num-row">${handles.map(h => `<button class="num-btn ${answered.has(h.a.key) ? 'ok' : tried.has(h.a.key) ? 'bad' : ''}" data-n="${h.num}" ${answered.has(h.a.key) || tried.has(h.a.key) ? 'disabled' : ''}>${h.num}</button>`).join('')}</div></div>`}
        <div class="target-list">${r.targets.map((x, k) => `<span class="pill ${results[k] == null ? '' : (results[k] ? 'ok' : 'bad')}">${k < ti || done ? esc(x.label) : (k === ti ? '◎ ' + esc(x.label) : '•••')}</span>`).join('')}</div>
        <div id="fb">${msg}</div>`;
      $$('.num-btn', panel).forEach(b => b.addEventListener('click', () => pick(handles[+b.dataset.n - 1])));
    }
    function settle(ok) {
      const t = r.targets[ti]; results[ti] = ok;
      const h = handleOf(t); answered.add(t.key);
      if (h) { h.setState(ok ? 'ok' : 'miss'); h.setLabel(t.label); }
      tried.forEach(k => { const o = handles.find(x => x.a.key === k); if (o && !answered.has(k)) o.setState(''); }); tried = new Set();
      const pts = ok ? Math.round((tries === 0 ? 60 : 30) * (MULT[SES.d] || 1) * (1 + Math.min(SES.streak, 5) * 0.1)) : 0;
      if (!ok || tries > 0) firstTryAll = false;
      record('Anatomi', ok, null); if (pts) bumpScore(pts);
      ti++; tries = 0;
      if (ti >= r.targets.length) return finish();
      drawPanel(ok ? `<div class="feedback ok"><b>✅ Nomor ${h ? h.num : ''}: ${esc(t.label)}</b>${pts ? ` <span class="points-pop">+${pts}</span>` : ''}</div>` : `<div class="feedback bad"><b>${esc(t.label)}</b> adalah nomor <b>${h ? h.num : '?'}</b> (ditandai kuning pada gambar).</div>`);
    }
    function pick(h) {
      if (done || !h || answered.has(h.a.key) || tried.has(h.a.key)) return;
      const t = r.targets[ti];
      if (h.a.key === t.key) return settle(true);
      tries++; tried.add(h.a.key); h.setState('wrong');
      if (tries >= 2) return settle(false);
      // Nomor yang salah dipilih tidak diberi tahu namanya bila ia juga target berikutnya (agar tidak membocorkan jawaban).
      const isLaterTarget = r.targets.slice(ti + 1).some(x => x.key === h.a.key);
      drawPanel(`<div class="feedback bad"><b>Belum tepat.</b> ${isLaterTarget ? `Nomor ${h.num} bukan ${esc(t.label)}. ` : `Nomor ${h.num} adalah <b>${esc(h.a.label)}</b>. `}Coba sekali lagi.${t.hint ? ' Petunjuk: ' + esc(t.hint) : ''}</div>`);
    }
    function finish() {
      done = true; stopTimer();
      while (ti < r.targets.length) {
        const t = r.targets[ti]; results[ti] = false; record('Anatomi', false, null); answered.add(t.key);
        const h = handleOf(t); if (h) { h.setState('miss'); h.setLabel(t.label); }
        ti++; firstTryAll = false;
      }
      handles.forEach(h => { if (!answered.has(h.a.key)) h.setState('off'); });
      let bonus = 0; if (firstTryAll) { bonus = Math.round(40 * (curLeft / total) * (MULT[SES.d] || 1)); bumpScore(bonus); }
      const okN = results.filter(Boolean).length;
      SES.log[SES.i] = { ok: okN === results.length, title: `${r.title} (${okN}/${results.length})`, id: r.id };
      drawPanel(`
        <div class="feedback ${okN === results.length ? 'ok' : 'bad'}">
          <h3>${okN === results.length ? '🎯 Semua target ditemukan!' : `🔎 ${okN}/${results.length} target ditemukan`} ${bonus ? `<span class="points-pop">+${bonus} bonus waktu</span>` : ''}</h3>
          <ul class="why">${r.targets.map(t => `<li><b>${handleOf(t) ? handleOf(t).num + '. ' : ''}${esc(t.label)}</b>: ${esc(t.info || '')}</li>`).join('')}</ul>
          ${r.note ? `<p class="small">${esc(r.note)}</p>` : ''}
        </div>
        <div style="margin-top:12px;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
          <button class="btn ghost" id="all">Tampilkan semua label</button>
          <button class="btn" id="next">${SES.i + 1 < SES.rounds.length ? 'Gambar berikutnya →' : 'Lihat hasil →'}</button></div>`);
      $('#next').addEventListener('click', next);
      $('#all').addEventListener('click', e => {
        handles.forEach(h => { if (!answered.has(h.a.key)) { h.setState('off'); h.setLabel(h.a.label); } });
        const rest = ann.filter(a => !handles.some(h => h.a.key === a.key));
        viewer.markers(rest.map(a => ({ a, num: null }))).forEach(h => { h.setState('off'); h.setLabel(h.a.label); });
        e.target.disabled = true;
      });
    }
    drawPanel();
    startTimer(total, l => { curLeft = l; setTimerUi(l, total); }, () => { if (!done) finish(); });
    keyHandler = e => {
      if (done) { if (e.key === 'Enter') $('#next')?.click(); return; }
      const n = '123456789'.indexOf(e.key); if (n >= 0 && handles[n]) pick(handles[n]);
    };
  }

  function next() {
    stopTimer();
    SES.i++;
    if (SES.i >= SES.rounds.length) return go('#/result');
    viewPlay(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function viewResult() {
    if (!SES || SES.i < SES.rounds.length) return go('#/');
    stopTimer(); setNav('home');
    const acc = SES.total ? Math.round(SES.correct / SES.total * 100) : 0;
    const grade = acc >= 90 ? 'S' : acc >= 80 ? 'A' : acc >= 65 ? 'B' : acc >= 50 ? 'C' : 'D';
    const before = levelInfo();
    const xp = Math.max(5, Math.round(SES.score / 10));
    if (!SES.saved) {
      SES.saved = true; S.xp += xp; S.sessions++; S.bestStreak = Math.max(S.bestStreak, SES.bestStreak);
      if (SES.mode !== 'review') {
        const m = S.modes[SES.mode] || (S.modes[SES.mode] = { best: {}, played: 0 });
        m.played++; m.best[SES.d] = Math.max(m.best[SES.d] || 0, acc);
        if (SES.d === 3 && acc >= 80) award({ hunter: 'anatomist', detective: 'reader', safety: 'safety' }[SES.mode] || '_');
        if (MODE_ORDER.every(k => S.modes[k]?.played)) award('allmodes');
      }
      S.history.unshift({ t: Date.now(), mode: SES.mode, d: SES.d, acc, score: SES.score }); S.history = S.history.slice(0, 30);
      save(); award('first'); if (acc === 100) award('perfect'); checkPassiveBadges();
    }
    const after = levelInfo(); renderChip();
    const msg = { S: 'Luar biasa. Pembacaan citramu setajam radiolog senior!', A: 'Sangat baik. Sedikit lagi menuju sempurna.', B: 'Bagus. Pelajari pembahasan untuk menutup celah.', C: 'Cukup. Ulangi materi terkait, lalu coba lagi.', D: 'Jangan menyerah. Mulai dari materi dan tingkat Mudah.' }[grade];
    const nextUnlock = SES.mode !== 'review' && SES.d < 3 && acc >= 60 ? `<p class="pill ok" style="font-size:14px">🔓 Tingkat ${DIFF[SES.d + 1]} terbuka!</p>` : '';
    app.innerHTML = `
    <section class="view result">
      <div class="eyebrow">Laporan misi · ${SES.mode === 'review' ? 'Latihan Ulang' : MODES[SES.mode].name} · ${DIFF[SES.d] || 'Campuran'}</div>
      <div class="grade">${grade}</div>
      <h2>${msg}</h2>
      ${after.level > before.level ? `<div class="levelup">⬆ Naik ke Level ${after.level} · ${esc(after.rank)}</div>` : ''}
      ${nextUnlock}
      <div class="result-stats">
        <div class="card"><b data-count="${SES.score}">0</b><span>Skor</span></div>
        <div class="card"><b>${acc}%</b><span>Akurasi</span></div>
        <div class="card"><b>+${xp}</b><span>XP</span></div>
        <div class="card"><b>${SES.bestStreak}</b><span>Streak terbaik</span></div>
      </div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        ${SES.mode !== 'review' ? `<button class="btn" id="again">↻ Main lagi</button>` : ''}
        <a class="btn ghost" href="#/">Markas</a>
        <a class="btn ghost" href="#/progress">Progres</a>
      </div>
      <div class="review-list">
        <h3>Ringkasan kasus</h3>
        ${SES.log.map(l => `<div class="review-item"><span class="mark ${l.ok ? 'ok' : 'bad'}">${l.ok ? '✓' : '✗'}</span><div>${esc(l.title)}</div></div>`).join('')}
      </div>
    </section>`;
    const b = $('[data-count]'); const tgt = +b.dataset.count; const t0 = performance.now();
    (function tick(t) { const p = clamp((t - t0) / 900, 0, 1); b.textContent = Math.round(tgt * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); })(t0);
    $('#again')?.addEventListener('click', () => startSession(SES.mode, SES.d));
  }

  function viewReview() {
    const rounds = buildReview();
    if (!rounds.length) { toast('Tidak ada soal yang perlu diulang. Mantap!'); return go('#/'); }
    SES = { mode: 'review', d: 0, rounds, i: 0, score: 0, streak: 0, bestStreak: 0, correct: 0, total: 0, log: [] };
    viewPlay();
  }

  /* ───────────── Materi ───────────── */
  function viewLearn() {
    setNav('learn');
    app.innerHTML = `
    <section class="view">
      <div class="eyebrow">Perpustakaan</div><h1>Materi Radiologi</h1>
      <p class="muted" style="max-width:720px">Ringkasan dasar untuk mahasiswa radiologi dan masyarakat umum. Setiap materi terhubung dengan contoh gambar di Atlas dan mode permainan yang relevan.</p>
      <div class="grid lesson-grid" style="margin-top:18px">
        ${RQ.lessons.map(l => `<a class="card lesson-card" href="#/learn/${l.id}">
          <span class="pill chip">${esc(l.tag)}</span><h3>${esc(l.title)}</h3><p class="muted small" style="margin:0">${esc(l.summary)}</p>
          <span class="small">${S.read[l.id] ? '✓ Sudah dibaca' : `${l.minutes} menit baca`}</span></a>`).join('')}
      </div>
    </section>`;
  }
  function viewLesson(id) {
    const l = RQ.lessons.find(x => x.id === id); if (!l) return go('#/learn');
    setNav('learn');
    const body = l.body.replace(/\{\{img:([\w-]+)\|([^}]*)\}\}/g, (_, iid, cap) => {
      const im = IMG[iid]; if (!im) return '';
      return `<figure><a href="#/atlas/${iid}"><img src="${esc(im.file)}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)} · ${esc(im.author)} · ${esc(im.license)}</figcaption></figure>`;
    });
    app.innerHTML = `
    <section class="view lesson">
      <a href="#/learn" class="small">← Semua materi</a>
      <div class="eyebrow" style="margin-top:14px">${esc(l.tag)} · ${l.minutes} menit</div>
      <h1>${esc(l.title)}</h1>
      <article class="card">${body}
        ${l.refs ? `<h3>Rujukan</h3><ul class="small">${l.refs.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
      </article>
      <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
        ${l.mode ? `<a class="btn" href="#/mode/${l.mode}">Uji pemahaman: ${MODES[l.mode].name} →</a>` : ''}
        <a class="btn ghost" href="#/learn">Materi lain</a>
      </div>
    </section>`;
    if (!S.read[id]) { S.read[id] = Date.now(); save(); checkPassiveBadges(); }
  }

  /* ───────────── Atlas ───────────── */
  let atlasFilter = 'Semua';
  function viewAtlas() {
    setNav('atlas');
    const mods = ['Semua', 'X-Ray', 'CT', 'MRI', 'USG'];
    const list = RQ.images.filter(i => atlasFilter === 'Semua' || i.modality === atlasFilter);
    app.innerHTML = `
    <section class="view">
      <div class="eyebrow">Atlas kasus</div><h1>Galeri Gambar Radiologi</h1>
      <p class="muted" style="max-width:760px">${RQ.images.length} gambar asli berlisensi terbuka (CC0, Public Domain, CC BY, CC BY-SA) dari Wikimedia Commons, OpenNeuro, dan The Cancer Imaging Archive (TCIA). Klik gambar untuk melihat detail, temuan, dan atribusi lengkap. Gambar asli tidak dimodifikasi; anotasi disimpan terpisah.</p>
      <div class="filters" style="margin:16px 0">${mods.map(m => `<button class="filter ${m === atlasFilter ? 'on' : ''}" data-m="${m}">${m}</button>`).join('')}
        <span class="pill" style="margin-left:auto">Dilihat: ${Object.keys(S.seen).length}/${RQ.images.length}</span></div>
      <div class="grid atlas-grid">
        ${list.map(i => `<a class="thumb" href="#/atlas/${i.id}"><img src="${esc(i.file)}" alt="${esc(i.caseName)}" loading="lazy">
          ${S.seen[i.id] ? '<span class="seen" title="Sudah dilihat"></span>' : ''}
          <span class="cap"><small>${esc(i.id.toUpperCase())} · ${esc(i.modality)}</small>${esc(i.caseName)}</span></a>`).join('')}
      </div>
    </section>`;
    $$('.filter', app).forEach(b => b.addEventListener('click', () => { atlasFilter = b.dataset.m; viewAtlas(); }));
  }
  function viewAtlasItem(id) {
    const i = IMG[id]; if (!i) return go('#/atlas');
    setNav('atlas');
    const ann = RQ.annotations[id] || [];
    app.innerHTML = `
    <section class="view">
      <a href="#/atlas" class="small">← Atlas</a>
      <div class="atlas-detail" style="margin-top:12px">
        <div id="vhost"></div>
        <div class="card">
          <div class="eyebrow">${esc(i.id.toUpperCase())} · ${esc(i.modality)} · ${esc(i.region)}</div>
          <h2>${esc(i.caseName)}</h2>
          <p class="muted">${esc(i.finding)}</p>
          ${ann.length ? `<button class="btn sm" id="labels">Tampilkan label anatomi (${ann.length})</button>` : ''}
          <table class="meta-table" style="margin-top:14px">
            <tr><th>Modalitas</th><td>${esc(i.modality)}${i.projection ? ' · ' + esc(i.projection) : ''}</td></tr>
            <tr><th>Anatomi</th><td>${esc(i.anatomy)}</td></tr>
            <tr><th>Kategori</th><td><span class="pill ${i.category === 'Normal' ? 'ok' : 'bad'}">${esc(i.category)}</span></td></tr>
            <tr><th>Kesulitan</th><td>${DIFF[i.difficulty]}</td></tr>
            <tr><th>Deskripsi sumber</th><td class="small">${esc(i.description)}</td></tr>
            <tr><th>Kontributor</th><td>${esc(i.author)}</td></tr>
            <tr><th>Lisensi</th><td>${i.licenseUrl ? `<a href="${esc(i.licenseUrl)}" target="_blank" rel="noopener">${esc(i.license)}</a>` : esc(i.license)}</td></tr>
            <tr><th>Penggunaan ulang</th><td>${esc(i.reuse)}</td></tr>
            <tr><th>Modifikasi</th><td>${esc(i.modification)}</td></tr>
            <tr><th>Atribusi</th><td class="small">${esc(i.attribution)}</td></tr>
            <tr><th>Halaman sumber</th><td class="small"><a href="${esc(i.sourcePage)}" target="_blank" rel="noopener">${esc(i.sourcePage)}</a></td></tr>
            ${i.notes ? `<tr><th>Catatan</th><td class="small">${esc(i.notes)}</td></tr>` : ''}
          </table>
        </div>
      </div>
    </section>`;
    viewer = createViewer($('#vhost'), i);
    $('#labels')?.addEventListener('click', e => { ann.forEach(a => { viewer.spot(a); viewer.tag(a, a.label); }); e.target.disabled = true; });
    checkPassiveBadges();
  }

  /* ───────────── Progres ───────────── */
  function viewProgress() {
    setNav('progress');
    const L = levelInfo();
    const tags = ['Anatomi', 'X-Ray', 'CT', 'MRI', 'USG', 'Modalitas', 'Positioning', 'Proteksi Radiasi'];
    app.innerHTML = `
    <section class="view">
      <div class="eyebrow">Dosier detektif</div><h1>Progres Belajar</h1>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr));margin-top:16px">
        <div class="card">
          <div class="eyebrow">Peringkat</div>
          <h2 style="margin:4px 0">LV ${L.level} · ${esc(L.rank)}</h2>
          <div class="bar" style="margin:10px 0"><i style="width:${(L.pct * 100).toFixed(1)}%"></i></div>
          <p class="small muted">${S.xp} XP${L.toNext ? ` · ${L.toNext} XP lagi ke level berikutnya` : ' · Level maksimum'}</p>
          <p class="small muted">${S.sessions} misi selesai · streak terbaik ${S.bestStreak} · ${Object.keys(S.seen).length}/${RQ.images.length} gambar dilihat · ${Object.keys(S.read).length}/${RQ.lessons.length} materi dibaca</p>
          ${S.wrong.length ? `<a class="btn sm" href="#/review">Ulangi ${S.wrong.length} soal yang salah</a>` : '<span class="pill ok">Tidak ada soal tertunda</span>'}
        </div>
        <div class="card">
          <div class="eyebrow">Penguasaan topik</div>
          <div class="mastery" style="margin-top:10px">
            ${tags.map(t => { const s = S.stats[t]; const p = s && s.n ? Math.round(s.c / s.n * 100) : 0; return `<div class="mastery-row"><span>${t}</span><div class="bar"><i data-w="${p}"></i></div><span class="small">${s ? p + '%' : '—'}</span></div>`; }).join('')}
          </div>
        </div>
      </div>
      <div class="section-head"><div><div class="eyebrow">Penguasaan mode</div><h2>Misi</h2></div></div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
        ${MODE_ORDER.map(id => { const p = modeProgress(id); return `<a class="card" href="#/mode/${id}" style="color:inherit;text-decoration:none">
          <h3>${MODES[id].name}</h3>${[1, 2, 3].map(d => `<div class="mastery-row" style="grid-template-columns:70px 1fr 44px"><span class="small">${DIFF[d]}</span><div class="bar"><i data-w="${p.best[d] || 0}"></i></div><span class="small">${p.best[d] != null ? p.best[d] + '%' : (unlocked(id, d) ? '—' : '🔒')}</span></div>`).join('')}</a>`; }).join('')}
      </div>
      <div class="section-head"><div><div class="eyebrow">Pencapaian</div><h2>Badge</h2></div></div>
      <div class="grid badges">
        ${BADGES.map(b => `<div class="badge ${S.badges[b[0]] ? 'on' : ''}"><div class="b-ico">${b[1]}</div><b>${b[2]}</b><span>${b[3]}</span></div>`).join('')}
      </div>
      <div class="section-head"><div><div class="eyebrow">Riwayat</div><h2>Misi terakhir</h2><p class="muted small">Progres hanya tersimpan di browser ini. Ganti browser atau mode privat akan memulai dari awal.</p></div>
        <button class="btn ghost sm" id="reset">Hapus semua progres</button></div>
      ${S.history.length ? `<div class="review-list">${S.history.slice(0, 10).map(h => `<div class="review-item"><span class="mark ${h.acc >= 60 ? 'ok' : 'bad'}">${h.acc >= 60 ? '✓' : '✗'}</span>
        <div><b>${h.mode === 'review' ? 'Latihan Ulang' : MODES[h.mode].name}</b> · ${DIFF[h.d] || 'Campuran'} · ${h.acc}% · skor ${h.score}<br><span class="small muted">${new Date(h.t).toLocaleString('id-ID')}</span></div></div>`).join('')}</div>` : '<div class="empty">Belum ada misi. <a href="#/mode/hunter">Mulai sekarang →</a></div>'}
    </section>`;
    requestAnimationFrame(() => $$('[data-w]', app).forEach(i => i.style.width = i.dataset.w + '%'));
    $('#reset').addEventListener('click', () => { if (confirm('Hapus seluruh progres, XP, dan badge?')) { S = blank(); save(); renderChip(); viewProgress(); } });
  }

  /* ───────────── Kredit ───────────── */
  function viewCredits() {
    setNav('credits');
    app.innerHTML = `
    <section class="view">
      <div class="eyebrow">Atribusi & lisensi</div><h1>Kredit Gambar</h1>
      <p class="muted" style="max-width:820px">Gambar berasal dari <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a>, <a href="https://openneuro.org" target="_blank" rel="noopener">OpenNeuro</a> (CC0), dan <a href="https://www.cancerimagingarchive.net" target="_blank" rel="noopener">The Cancer Imaging Archive</a> (CC BY 3.0). Lisensi tiap file Commons diperiksa langsung dari metadata Commons, sedangkan lisensi OpenNeuro dan TCIA diperiksa lewat API resmi masing-masing, pada ${esc(RQ.images[0]?.checkedAt || '')}. Gambar Commons ditampilkan tanpa perubahan isi (hanya diperkecil ke lebar maksimum 1600 px untuk web); gambar OpenNeuro dan TCIA adalah irisan yang diekspor dari data volume (MRI 3D / DICOM CT) asli. Label, hotspot, dan penanda jawaban adalah lapisan terpisah (data/annotations.js), bukan bagian dari file gambar. Untuk file CC BY-SA, turunan yang dibuat dari gambar tersebut harus memakai lisensi yang sama.</p>
      <p class="small muted">Konten edukasi APX XPLAIN ini bersifat nonkomersial dan bukan pengganti penilaian klinis. Kasus di sini tidak boleh dipakai untuk diagnosis pasien.</p>
      <div class="table-wrap" style="margin-top:14px"><table class="credits-table">
        <thead><tr><th>ID</th><th>Kasus</th><th>Kontributor</th><th>Lisensi</th><th>Sumber</th></tr></thead>
        <tbody>${RQ.images.map(i => `<tr><td><a href="#/atlas/${i.id}">${esc(i.id)}</a></td><td>${esc(i.caseName)}</td><td>${esc(i.author)}</td>
          <td>${i.licenseUrl ? `<a href="${esc(i.licenseUrl)}" target="_blank" rel="noopener">${esc(i.license)}</a>` : esc(i.license)}</td>
          <td><a href="${esc(i.sourcePage)}" target="_blank" rel="noopener">${esc(i.title.replace(/^File:/, ''))}</a></td></tr>`).join('')}</tbody>
      </table></div>
    </section>`;
  }

  /* ───────────── Router ───────────── */
  let keyHandler = null;
  document.addEventListener('keydown', e => { if (keyHandler && !e.target.closest('input,textarea')) keyHandler(e); });
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function route() {
    stopTimer(); keyHandler = null; viewer?.destroy?.(); viewer = null;
    const h = location.hash.replace(/^#\/?/, '');
    const [a, b] = h.split('/');
    if (a !== 'play' && a !== 'result' && SES && SES.i < SES.rounds.length && a !== 'review') SES = null;
    ({
      '': viewHome, mode: () => viewBriefing(b), play: viewPlay, result: viewResult, review: viewReview,
      learn: () => (b ? viewLesson(b) : viewLearn()), atlas: () => (b ? viewAtlasItem(b) : viewAtlas()),
      progress: viewProgress, credits: viewCredits,
    }[a] || viewHome)();
    renderChip();
    if (a !== 'play') window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
