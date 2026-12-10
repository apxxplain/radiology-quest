// Menggabungkan metadata lisensi (hasil API Wikimedia Commons, data/licenses.json)
// dengan kurasi edukasi (di bawah) → data/images.json + js/data/images.js (isi identik).
// Jalankan dari folder radiology-quest:  node tools/build-images.mjs
import fs from 'node:fs';

const lic = JSON.parse(fs.readFileSync('data/licenses.json', 'utf8'));

// id: [nama kasus, modalitas, region, anatomi, proyeksi/sekuens, kategori, kesulitan, temuan (ID), catatan]
const C = {
  'cxr-01': ['Foto toraks PA normal', 'X-Ray', 'Toraks', 'Paru, jantung, mediastinum, diafragma', 'PA erect', 'Normal', 1, 'Foto toraks posteroanterior wanita 21 tahun pasca benturan saat bermain sepak bola. Tidak tampak tanda cedera; paru, jantung, mediastinum, dan diafragma normal. "Dx" = kanan, "Sin" = kiri.'],
  'cxr-02': ['Foto toraks lateral normal', 'X-Ray', 'Toraks', 'Paru, jantung, mediastinum, vertebra torakal', 'Lateral', 'Normal', 1, 'Proyeksi lateral dari pasien yang sama dengan cxr-01. Toraks normal tanpa tanda cedera.'],
  'cxr-03': ['Foto toraks lateral normal (2)', 'X-Ray', 'Toraks', 'Paru, jantung, ruang retrosternal & retrokardiak', 'Lateral', 'Normal', 1, 'Foto toraks lateral normal menurut kontributor.'],
  'cxr-04': ['Foto toraks neonatus normal', 'X-Ray', 'Toraks', 'Paru, timus, klavikula (neonatus)', 'AP supine (portable)', 'Normal', 3, 'Foto toraks neonatus usia 6 hari: normal. Tidak ada sail sign, wave sign, atau notch sign yang mengarah ke pembesaran timus. Klavikula dan skapula kiri tampak lebih tinggi karena bahu kiri terangkat, bukan dislokasi klavikula.'],
  'cxr-05': ['Foto toraks normal: rotasi & inspirasi kurang', 'X-Ray', 'Toraks', 'Paru, jantung, klavikula, iga anterior', 'PA erect', 'Normal', 2, 'Pria 80 tahun, skrining. Toraks normal tetapi secara teknis rotasi (prosesus spinosus tidak berjarak sama ke ujung medial kedua klavikula) dan kurang inspirasi (iga anterior ke-5, bukan ke-7, yang memotong diafragma kanan). Kesan kardiomegali dan aortic knuckle menonjol dapat disebabkan faktor teknis ini.', 'Gambar sudah dianotasi oleh kontributor (label & garis) dan berwarna biru.'],
  'cxr-06': ['Pneumotoraks apikal kiri yang samar', 'X-Ray', 'Toraks', 'Apeks paru kiri, pleura', 'AP, inspirasi', 'Abnormal', 3, 'Wanita 31 tahun dengan port kemoterapi (pasca mastektomi bilateral). Saat inspirasi hanya tampak pneumotoraks samar di apeks hemitoraks kiri, dikenali terutama dari hilangnya corakan vaskular di segmen paling apikal. Pada ekspirasi pneumotoraks mengisi ±50% rongga.'],
  'cxr-07': ['Efusi pleura kiri besar', 'X-Ray', 'Toraks', 'Pleura kiri, sudut kostofrenikus', 'PA erect', 'Abnormal', 1, 'Efusi pleura kiri besar pada foto toraks tegak (upright).', 'Lingkaran pada gambar dibuat oleh kontributor.'],
  'cxr-08': ['Pneumonia lobus bawah kanan', 'X-Ray', 'Toraks', 'Lobus bawah paru kanan', 'AP', 'Abnormal', 1, 'Foto toraks AP: pneumonia lobus bawah kanan.', 'Lingkaran pada gambar dibuat oleh kontributor. Terdapat tanggal pemeriksaan, tanpa identitas pasien.'],
  'cxr-09': ['Gagal jantung: Kerley B lines', 'X-Ray', 'Toraks', 'Interstisium paru, jantung, pleura', 'PA', 'Abnormal', 2, 'Pria 83 tahun pasca CABG dan PCI berulang, sesak napas. Tampak Kerley B lines yang jelas, pembesaran jantung, pembuluh darah paru agak melebar, dan efusi pleura minor (mis. di fisura horizontal kanan).'],
  'cxr-10': ['Kavitas paru dengan air-fluid level', 'X-Ray', 'Toraks', 'Paru kanan zona atas–tengah', 'PA', 'Abnormal', 2, 'Kavitas paru kanan zona atas–tengah dengan air-fluid level, opasitas air-space dan nodular di kedua lapang paru, serta batas jantung kanan yang terhapus. Penyebab yang mungkin: pneumonia (nekrotikans/abses) atau tuberkulosis paru.', 'Label (Air, Fluid, dst.) dibuat oleh kontributor.'],
  'ul-01': ['Tangan normal (PA)', 'X-Ray', 'Ekstremitas atas', 'Falang, metakarpal, karpal, radius & ulna distal', 'PA (dorsopalmar)', 'Normal', 1, 'Tangan kiri pria 31 tahun, anatomi normal tanpa cedera.'],
  'ul-02': ['Pergelangan tangan normal (PA)', 'X-Ray', 'Ekstremitas atas', 'Tulang karpal, radius & ulna distal', 'PA (dorsopalmar), crop', 'Normal', 2, 'Pergelangan tangan kiri pria 31 tahun, anatomi normal tanpa cedera.'],
  'ul-03': ['Siku normal (lateral)', 'X-Ray', 'Ekstremitas atas', 'Humerus distal, olekranon, kaput radius', 'Lateral (fleksi 90°)', 'Normal', 1, 'Siku kiri pria 31 tahun, anatomi normal tanpa cedera.'],
  'ul-04': ['Bahu normal (Grashey view)', 'X-Ray', 'Ekstremitas atas', 'Sendi glenohumeral, kaput humerus, glenoid, akromion', 'AP glenoid (Grashey)', 'Normal', 2, 'Bahu kanan pria 31 tahun dengan dislokasi bahu berulang. Tidak tampak kelainan tulang maupun jaringan lunak (gangguan rotator cuff tidak terlihat di foto polos).'],
  'ul-05': ['Fraktur radius distal', 'X-Ray', 'Ekstremitas atas', 'Radius distal, sendi radiokarpal', 'PA', 'Abnormal', 1, 'Fraktur radius distal intraartikular yang bergeser (displaced). Menurut kontributor, kasus ini kemudian ditangani dengan fiksator eksternal.'],
  'll-01': ['Lutut normal (AP)', 'X-Ray', 'Ekstremitas bawah', 'Femur distal, tibia & fibula proksimal, patela', 'AP', 'Normal', 1, 'Lutut kanan pria 31 tahun, anatomi normal tanpa cedera.'],
  'll-02': ['Lutut normal (lateral)', 'X-Ray', 'Ekstremitas bawah', 'Patela, kondilus femur, tibia proksimal', 'Lateral', 'Normal', 1, 'Lutut kanan pria 31 tahun tanpa cedera. Ada osteofit minimal di tepi superior sendi patelofemoral; selebihnya anatomi normal.'],
  'll-03': ['Kaki normal (DP)', 'X-Ray', 'Ekstremitas bawah', 'Falang, metatarsal, tarsal', 'Dorsoplantar (AP)', 'Normal', 1, 'Kaki kanan pria 31 tahun, normal.'],
  'll-04': ['Fraktur spiral tibia', 'X-Ray', 'Ekstremitas bawah', 'Diafisis tibia', 'AP/oblik', 'Abnormal', 1, 'Fraktur spiral pada tibia.'],
  'll-05': ['Nekrosis avaskular kaput femur', 'X-Ray', 'Ekstremitas bawah', 'Sendi panggul kiri, kaput femur', 'AP', 'Abnormal', 3, 'Wanita 51 tahun dengan nekrosis avaskular idiopatik kaput femur kiri (gambar praoperasi).'],
  'ctb-01': ['CT kepala normal', 'CT', 'Kepala', 'Otak, ventrikel, kalvaria, sinus frontal', 'Aksial, non-kontras', 'Normal', 1, 'CT kepala tanpa kontras, aksial 4 mm, pria 18 tahun pasca trauma kepala (motocross). Anatomi normal tanpa cedera. Panel kecil di kanan adalah localizer sagital yang menunjukkan level irisan.'],
  'ctb-02': ['Perdarahan subdural traumatik', 'CT', 'Kepala', 'Ruang subdural, hemisfer serebri', 'Aksial, non-kontras', 'Abnormal', 1, 'CT kepala: contoh perdarahan (hematoma) subdural akibat trauma.'],
  'ctb-03': ['Hematoma epidural akut', 'CT', 'Kepala', 'Ruang epidural frontotemporal kanan', 'Aksial, non-kontras', 'Abnormal', 2, 'CT tanpa kontras: hematoma epidural akut di frontotemporal kanan akibat trauma.'],
  'ctb-04': ['Perdarahan intraserebral & intraventrikular', 'CT', 'Kepala', 'Parenkim otak, sistem ventrikel', 'Aksial, non-kontras', 'Abnormal', 2, 'Perdarahan intraserebral dan intraventrikular pada wanita muda satu minggu pascapersalinan, tanpa riwayat trauma.'],
  'ctb-05': ['Infark wilayah MCA & PCA kanan', 'CT', 'Kepala', 'Hemisfer serebri kanan', 'Aksial, non-kontras', 'Abnormal', 3, 'Infark di wilayah arteri serebri media (MCA) dan arteri serebri posterior (PCA) kanan.'],
  'cta-01': ['CT abdomen atas normal (setinggi hepar)', 'CT', 'Abdomen', 'Hepar, lambung, aorta, vertebra, basal paru', 'Aksial, kontras', 'Normal', 1, 'CT abdomen-pelvis dengan kontras, aksial 3 mm, pria 21 tahun pasca trauma tumpul abdomen atas (motocross). Anatomi normal tanpa cedera. Panel kecil adalah localizer koronal.'],
  'cta-02': ['CT abdomen atas normal (irisan lebih kaudal)', 'CT', 'Abdomen', 'Hepar, lambung, aorta, vertebra', 'Aksial, kontras', 'Normal', 1, 'Seri yang sama dengan cta-01: anatomi normal tanpa cedera.'],
  'cta-03': ['Batu ginjal bilateral multipel', 'CT', 'Abdomen', 'Ginjal kanan & kiri', 'Aksial & koronal, non-kontras', 'Abnormal', 1, 'CT non-kontras: batu ginjal (kalkulus renal) multipel bilateral (panah).', 'Panah dibuat oleh penulis artikel sumber.'],
  'cta-04': ['Apendisitis subhepatik (CT low-dose)', 'CT', 'Abdomen', 'Apendiks (letak subhepatik), kolon kanan', 'Koronal, non-kontras low-dose', 'Abnormal', 3, 'Apendisitis subhepatik pada CT low-dose non-kontras. CT awalnya dilakukan karena dicurigai urolitiasis kanan; apendisitis dikonfirmasi saat operasi. Pria 45 tahun.'],
  'cta-05': ['Metastasis hepar multipel', 'CT', 'Abdomen', 'Hepar', 'Aksial, kontras', 'Abnormal', 2, 'Metastasis hepar multipel.'],
  'mrb-01': ['MRI otak T2 koronal', 'MRI', 'Kepala', 'Lobus frontal, orbita, sinus paranasal', 'T2 koronal', 'Anatomi', 2, 'MRI otak T2 potongan koronal (irisan anterior). Sumber tidak menyebut adanya kelainan; digunakan untuk belajar anatomi dan karakter sinyal T2.'],
  'mrb-02': ['Multiple sclerosis (T2)', 'MRI', 'Kepala', 'Substansia alba periventrikular', 'T2 aksial', 'Abnormal', 2, 'Multiple sclerosis pada MRI: lesi hiperintens T2 di substansia alba.'],
  'mrb-03': ['Glioblastoma (T1 + kontras)', 'MRI', 'Kepala', 'Parenkim otak (intraaksial)', 'T1 aksial + kontras', 'Abnormal', 2, 'Glioblastoma multiforme, MRI T1 aksial dengan kontras. Histologi dikonfirmasi melalui biopsi.'],
  'mrb-04': ['Glioblastoma (T2)', 'MRI', 'Kepala', 'Parenkim otak (intraaksial)', 'T2 aksial', 'Abnormal', 2, 'Glioblastoma multiforme, MRI T2 aksial (pasien yang sama dengan mrb-03). Histologi dikonfirmasi melalui biopsi.'],
  'mrb-05': ['Meningioma falks (T1 + kontras)', 'MRI', 'Kepala', 'Falks serebri (ekstraaksial)', 'T1 aksial + kontras', 'Abnormal', 2, 'Meningioma falks yang menyangat kontras pada MRI T1 dengan kontras.', 'Panah merah dibuat oleh kontributor.'],
  'mrs-01': ['MRI lumbal T2: degenerasi ringan', 'MRI', 'Tulang belakang', 'Vertebra lumbal, diskus, kanal spinal', 'T2 sagital', 'Abnormal', 2, 'Laporan radiolog (dari halaman sumber): alignment baik, tinggi korpus vertebra terjaga, konus normal. L4–5 dan L5–S1 menunjukkan degenerasi ringan yang stabil berupa desikasi diskus dan osteofit, bulging diskus ringan, penyempitan resesus lateral kiri ringan, dan annular tear minimal di L4–5.'],
  'mrs-02': ['Hernia diskus L4–L5', 'MRI', 'Tulang belakang', 'Diskus L4–L5 & L5–S1', 'T2 sagital', 'Abnormal', 1, 'Laporan (dari halaman sumber): hernia diskus paramedian kiri di L4–L5 yang berkonflik dengan selubung dural akar saraf L5 kiri; overhang diskus global di L5–S1 tanpa jepitan akar yang jelas. Konus berakhir normal di T12–L1.', 'Lingkaran merah dibuat oleh kontributor.'],
  'mrs-03': ['MRI lumbal T2: degenerasi', 'MRI', 'Tulang belakang', 'Vertebra lumbal, diskus, kantong tekal, sakrum', 'T2 sagital (FRFSE)', 'Abnormal', 2, 'MRI lumbal dengan degenerasi, sebelum hemilaminektomi L4–5 (T2 FRFSE sagital, GE 1,5 T).'],
  'mrs-04': ['MRI servikal: degenerasi C4–C5', 'MRI', 'Tulang belakang', 'Vertebra & diskus servikal', 'T1 sagital', 'Abnormal', 3, 'MRI servikal T1 sagital: penyakit degeneratif diskus, osteofit, dan osteoartritis C4–C5.'],
  'mrs-05': ['MRI servikal: degenerasi C5–C6', 'MRI', 'Tulang belakang', 'Vertebra & diskus servikal', 'T1 sagital', 'Abnormal', 3, 'MRI servikal T1 sagital: penyakit degeneratif diskus, osteofit, dan osteoartritis C5–C6. Hilangnya sinyal di jalan napas kemungkinan akibat phased-array coil.'],
  'usa-01': ['USG hepar normal', 'USG', 'Abdomen', 'Hepar, pembuluh darah intrahepatik', 'Sagital, garis midklavikula', 'Normal', 1, 'USG abdomen hepar normal pria 31 tahun, bidang sagital di garis midklavikula.'],
  'usa-02': ['USG ginjal dewasa normal', 'USG', 'Abdomen', 'Ginjal: korteks, piramid, sinus, kolumna Bertin', 'Longitudinal', 'Normal', 1, 'Ginjal dewasa normal. Panjang ginjal diukur dengan tanda "+" dan garis putus. * kolumna Bertin; ** piramid; *** korteks; **** sinus renal.', 'Tanda * dan pengukuran dibuat oleh penulis artikel sumber.'],
  'usa-03': ['Batu kandung empedu & kolesistitis', 'USG', 'Abdomen', 'Kandung empedu', 'Longitudinal', 'Abnormal', 1, 'Batu empedu 1,9 cm terjepit di leher kandung empedu dan menyebabkan kolesistitis, dengan penebalan dinding kandung empedu 4 mm.', 'Panah dibuat oleh kontributor.'],
  'usa-04': ['Hidronefrosis dengan atrofi korteks', 'USG', 'Abdomen', 'Ginjal: pelvis & kaliks, korteks', 'Longitudinal', 'Abnormal', 2, 'Hidronefrosis: pelvis dan kaliks melebar dan anekoik, disertai atrofi korteks. Lebar kaliks diukur dengan tanda "+".'],
  'usa-05': ['Aneurisma aorta abdominal', 'USG', 'Abdomen', 'Aorta abdominal', 'Aksial (transversal)', 'Abnormal', 2, 'USG abdomen wanita 78 tahun pada bidang aksial: aneurisma aorta abdominal.'],
  'uso-01': ['Nodul tiroid', 'USG', 'Leher', 'Kelenjar tiroid', 'Transversal/longitudinal', 'Abnormal', 2, 'USG: nodul tiroid (diukur dengan kursor; tabel ukuran pada layar).'],
  'uso-02': ['Ekokardiografi apical four-chamber', 'USG', 'Jantung', 'Ventrikel & atrium kanan-kiri, katup', 'Apical 4-chamber', 'Normal', 1, 'Ekokardiografi transtorakal apical four-chamber view (kiri) dan ilustrasi anatomi yang sesuai (kanan), dari Yale echo atlas.', 'Gambar gabungan: citra ekokardiografi berlabel + ilustrasi medis.'],
  'uso-03': ['Diameter biparietal (BPD) janin', 'USG', 'Obstetri', 'Kepala janin', 'Aksial kepala janin', 'Normal', 2, 'BPD diukur pada bidang horizontal kepala janin: 13,9 mm, sesuai usia kehamilan 10 minggu 2 hari.'],
  'uso-04': ['Seminoma testis kiri', 'USG', 'Skrotum', 'Testis kiri', 'Longitudinal', 'Abnormal', 3, 'Seminoma testis kiri: nodul hipoekoik intratestikular.'],
  'uso-05': ['Kista testis & hidrokel', 'USG', 'Skrotum', 'Testis kanan, tunika vaginalis', 'Longitudinal', 'Abnormal', 2, 'Dua kista testis (6 mm dan 4 mm) di testis kanan pria 52 tahun, disertai hidrokel.'],
};

const clean = a => (a || '').replace(/\s*Author info.*$/i, '').replace(/\s*When using this image.*$/i, '').replace(/\s*\(talk\)\s*$/i, '').replace(/Häggström\.$/, 'Häggström').trim();
const out = lic.filter(l => C[l.id]).map(l => {
  const [caseName, modality, region, anatomy, projection, category, difficulty, finding, notes] = C[l.id];
  const free = /CC0|Public domain/i.test(l.license);
  const sa = /BY-SA/.test(l.license);
  const author = clean(l.author) || 'Tidak disebutkan di metadata';
  const title = l.title.replace(/^File:/, '');
  return {
    id: l.id, caseName, modality, region, anatomy, projection, category, difficulty, finding,
    file: l.file, source: 'Wikimedia Commons', title: l.title, sourcePage: l.sourcePage, originalUrl: l.originalUrl,
    originalSize: l.originalSize, author, license: l.license, licenseUrl: l.licenseUrl,
    reuse: free ? 'Ya, tanpa syarat (atribusi tetap dicantumkan sebagai etika akademik)' : sa ? 'Ya, dengan atribusi' : 'Ya, dengan atribusi',
    modification: free ? 'Diizinkan' : sa ? 'Diizinkan; hasil turunan wajib berlisensi sama (ShareAlike)' : 'Diizinkan; sebutkan jika ada perubahan',
    attribution: `"${title}" oleh ${author}, ${l.license}${l.licenseUrl ? ' (' + l.licenseUrl + ')' : ''}, via Wikimedia Commons: ${l.sourcePage}`,
    description: l.description, notes: [notes, l.originalSize[0] > 1600 ? `Ditampilkan dalam resolusi web (lebar 1600 px) dari file asli ${l.originalSize.join('×')} px; isi tidak diubah.` : ''].filter(Boolean).join(' '),
    checkedAt: l.checkedAt,
  };
}).sort((a, b) => Object.keys(C).indexOf(a.id) - Object.keys(C).indexOf(b.id));

// Sumber selain Wikimedia Commons (OpenNeuro, TCIA): data/extra-sources.json
const EX = JSON.parse(fs.readFileSync('data/extra-sources.json', 'utf8'));
for (const im of EX.images) {
  const ds = EX.datasets[im.dataset]; const free = /CC0|Public domain/i.test(ds.license);
  out.push({
    id: im.id, caseName: im.caseName, modality: im.modality, region: im.region, anatomy: im.anatomy, projection: im.projection, category: im.category, difficulty: im.difficulty, finding: im.finding,
    file: im.file, source: ds.source, title: ds.title, sourcePage: ds.sourcePage, originalUrl: ds.originalUrl, originalSize: im.originalSize,
    author: ds.author, license: ds.license, licenseUrl: ds.licenseUrl,
    reuse: free ? 'Ya, tanpa syarat (atribusi tetap dicantumkan sebagai etika akademik)' : 'Ya, dengan atribusi',
    modification: free ? 'Diizinkan' : 'Diizinkan; sebutkan jika ada perubahan',
    attribution: `${ds.citation}. Lisensi ${ds.license} (${ds.licenseUrl}). Diolah: ${ds.process}`,
    description: ds.description, notes: ds.process, checkedAt: '2026-12-10',
  });
}
const missing = Object.keys(C).filter(id => !out.find(o => o.id === id));
if (missing.length) console.warn('Tanpa lisensi/terunduh:', missing.join(', '));
fs.writeFileSync('data/images.json', JSON.stringify(out, null, 2));
fs.writeFileSync('js/data/images.js', '/* AUTO-GENERATED oleh tools/build-images.mjs dari data/images.json. Jangan edit manual. */\nwindow.RQ = window.RQ || {};\nwindow.RQ.images = ' + JSON.stringify(out, null, 1) + ';\n');
const md = ['# Kredit & Lisensi Gambar: RADIOLOGY QUEST', '',
  `Dibuat otomatis oleh \`tools/build-images.mjs\`. Lisensi tiap file Wikimedia Commons diambil langsung dari metadata Commons (API \`extmetadata\`) pada ${out[0]?.checkedAt}. Gambar OpenNeuro (CC0) dan TCIA (CC BY 3.0) diperiksa lewat API resmi masing-masing; detail di \`data/extra-sources.json\`.`,
  'Gambar Commons tidak diubah isinya; file berukuran besar disajikan dalam resolusi web (lebar maks. 1600 px). Gambar OpenNeuro/TCIA adalah irisan yang diekspor dari data volume asli (lihat kolom atribusi). Anotasi game disimpan terpisah di `js/data/annotations.js`.', '',
  '| ID | Kasus | Modalitas | Kategori | Kontributor | Lisensi | Penggunaan ulang | Modifikasi | Sumber |', '|---|---|---|---|---|---|---|---|---|',
  ...out.map(i => `| ${i.id} | ${i.caseName} | ${i.modality} | ${i.category} | ${i.author.replace(/\|/g, '/')} | ${i.licenseUrl ? `[${i.license}](${i.licenseUrl})` : i.license} | ${i.reuse} | ${i.modification} | [${i.title.replace(/^File:/, '').replace(/\|/g, '/')}](${i.sourcePage}) |`),
  '', '## Teks atribusi lengkap', '', ...out.map(i => `- **${i.id}**: ${i.attribution}`), ''].join('\n');
fs.writeFileSync('CREDITS.md', md);
console.log('images:', out.length);
