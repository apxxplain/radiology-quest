/* MATERI PEMBELAJARAN RADIOLOGY QUEST
   body = HTML sederhana. {{img:ID|keterangan}} disisipkan otomatis dari Atlas (dengan atribusi).
   Nama sign/artefak sengaja dipertahankan dalam bahasa Inggris (mis. silhouette sign, acoustic shadowing). */
window.RQ = window.RQ || {};
window.RQ.lessons = [
  {
    id: 'xray', tag: 'X-Ray', title: 'Dasar Membaca Foto Polos (X-Ray)', minutes: 6, mode: 'detective',
    summary: 'Lima densitas dasar, konvensi tampilan, sistematika membaca foto toraks, dan silhouette sign.',
    refs: ['Herring W. Learning Radiology: Recognizing the Basics, 4th ed.', 'Radiopaedia.org: Chest radiograph (systematic review), diakses sebagai referensi bacaan.'],
    body: `
<p>Sinar-X dilemahkan (diatenuasi) secara berbeda oleh tiap jaringan. Semakin banyak sinar yang diserap, semakin <b>putih (radiopak)</b> gambarnya. Semakin banyak sinar yang tembus, semakin <b>hitam (radiolusen)</b>.</p>
<h2>Lima densitas dasar</h2>
<table><tr><th>Densitas</th><th>Tampilan</th><th>Contoh</th></tr>
<tr><td>Udara</td><td>Paling hitam</td><td>Paru, gelembung lambung</td></tr>
<tr><td>Lemak</td><td>Abu-abu gelap</td><td>Jaringan subkutan</td></tr>
<tr><td>Jaringan lunak / cairan</td><td>Abu-abu</td><td>Jantung, otot, efusi</td></tr>
<tr><td>Tulang / kalsium</td><td>Putih</td><td>Iga, vertebra</td></tr>
<tr><td>Logam</td><td>Paling putih</td><td>Implan, port, kateter</td></tr></table>
<h2>Konvensi tampilan</h2>
<p>Foto PA/AP ditampilkan seolah-olah pasien berdiri <b>menghadap kita</b>: sisi <b>kanan pasien berada di kiri gambar</b>. Selalu periksa marker R/L.</p>
{{img:cxr-01|Foto toraks PA normal. "Dx" = kanan pasien.}}
<h2>Sistematika foto toraks</h2>
<ol><li><b>Identitas & teknik:</b> proyeksi (PA/AP), rotasi, inspirasi, penetrasi.</li>
<li><b>A</b>irway: trakea di tengah?</li><li><b>B</b>reathing: paru, pleura, sudut kostofrenikus.</li>
<li><b>C</b>ardiac: ukuran (CTR &lt; 0,5 pada PA) dan kontur jantung–mediastinum.</li>
<li><b>D</b>iaphragm: kontur, udara bebas di bawahnya.</li><li><b>E</b>verything else: tulang, jaringan lunak, alat medis.</li></ol>
<div class="callout"><b>Silhouette sign:</b> dua struktur berdensitas jaringan lunak yang bersentuhan akan kehilangan batasnya. Contohnya, konsolidasi lobus tengah kanan menghapus batas jantung kanan. Tanda ini membantu melokalisasi lesi.</div>
{{img:cxr-07|Efusi pleura kiri besar: sudut kostofrenikus tertutup, ada meniscus sign.}}
<p>Untuk melatih mata, mainkan <b>Anatomy Hunter</b> (struktur normal), lalu <b>Image Detective</b> (temuan abnormal).</p>` },
  {
    id: 'ct', tag: 'CT', title: 'Dasar CT: Hounsfield Unit & Windowing', minutes: 7, mode: 'detective',
    summary: 'Skala HU, cara kerja window, dan membedakan perdarahan intrakranial.',
    refs: ['Bushberg JT et al. The Essential Physics of Medical Imaging, 4th ed.', 'Osborn AG. Osborn\'s Brain, 2nd ed.'],
    body: `
<p>CT mengukur atenuasi sinar-X dari banyak sudut lalu merekonstruksi irisan. Nilai atenuasi dinyatakan dalam <b>Hounsfield Unit (HU)</b>, dengan air = 0 HU.</p>
<table><tr><th>Jaringan</th><th>HU (perkiraan)</th></tr>
<tr><td>Udara</td><td>−1000</td></tr><tr><td>Lemak</td><td>−100 s/d −50</td></tr><tr><td>Air / CSF</td><td>0 s/d 15</td></tr>
<tr><td>Substansia putih / abu-abu</td><td>±25 / ±35–40</td></tr><tr><td>Darah akut</td><td>±50–80</td></tr><tr><td>Tulang kortikal</td><td>&gt; 700</td></tr></table>
<h2>Windowing</h2>
<p>Monitor hanya mampu menampilkan sekitar 256 tingkat abu-abu, sedangkan rentang HU sangat lebar. <b>Window width (WW)</b> menentukan rentang yang ditampilkan, dan <b>window level (WL)</b> menentukan titik tengahnya. Contoh: brain window WL 40 / WW 80, subdural WL 75 / WW 215, bone WL 600 / WW 2800, lung WL −600 / WW 1500.</p>
<div class="callout">Di Atlas dan saat bermain, slider <b>B</b> (brightness) dan <b>C</b> (contrast) meniru prinsip ini secara sederhana pada gambar JPEG/PNG. Gambar web tidak menyimpan data HU asli.</div>
<h2>Perdarahan intrakranial</h2>
<table><tr><th>Jenis</th><th>Bentuk khas</th><th>Catatan</th></tr>
<tr><td>Epidural (EDH)</td><td>Bikonveks / lentiformis</td><td>Tidak melewati sutura; sering ada fraktur; arteri meningea media</td></tr>
<tr><td>Subdural (SDH)</td><td>Bulan sabit</td><td>Dapat melewati sutura, tidak melewati falks; bridging veins</td></tr>
<tr><td>Subaraknoid (SAH)</td><td>Mengisi sulkus & sisterna</td><td>Aneurisma atau trauma</td></tr>
<tr><td>Intraserebral (ICH)</td><td>Di dalam parenkim</td><td>Hipertensi, angiopati amiloid, dll.</td></tr></table>
{{img:ctb-03|Hematoma epidural akut frontotemporal kanan (bikonveks).}}
{{img:ctb-02|Hematoma subdural traumatik (bulan sabit) dengan efek massa.}}` },
  {
    id: 'mri', tag: 'MRI', title: 'Dasar MRI: T1, T2, FLAIR & Keselamatan', minutes: 7, mode: 'detective',
    summary: 'Mengenali sekuens dari sinyal cairan dan lemak, peran kontras gadolinium, serta zona keamanan MRI.',
    refs: ['McRobbie DW et al. MRI from Picture to Proton, 3rd ed.', 'ACR Manual on MR Safety (2020).'],
    body: `
<p>MRI memanfaatkan proton (inti hidrogen) dalam medan magnet kuat dan pulsa radiofrekuensi. Kontras gambar diatur oleh parameter waktu seperti <b>TR</b> dan <b>TE</b>, bukan oleh densitas.</p>
<table><tr><th>Sekuens</th><th>CSF / cairan</th><th>Lemak</th><th>Kegunaan</th></tr>
<tr><td>T1</td><td>Gelap</td><td>Terang</td><td>Anatomi; dengan gadolinium menilai sawar darah-otak</td></tr>
<tr><td>T2</td><td>Terang</td><td>Terang (FSE)</td><td>Patologi (edema, cairan)</td></tr>
<tr><td>FLAIR</td><td>Gelap (ditekan)</td><td>—</td><td>Lesi dekat ventrikel/korteks (mis. MS)</td></tr>
<tr><td>DWI/ADC</td><td>—</td><td>—</td><td>Infark akut (restriksi difusi), abses</td></tr></table>
{{img:mrb-04|T2 aksial: CSF di ventrikel tampak terang. Tampak pula massa (glioblastoma).}}
{{img:mrb-03|T1 dengan kontras: penyangatan tepi iregular pada glioblastoma.}}
<h2>Keselamatan MRI</h2>
<ul><li>Magnet <b>selalu aktif</b>. Benda feromagnetik dapat menjadi proyektil.</li>
<li>Implan diberi label <b>MR Safe</b>, <b>MR Conditional</b>, atau <b>MR Unsafe</b>.</li>
<li>Zona akses I–IV dan skrining berlapis untuk pasien dan petugas.</li>
<li>Gadolinium: pertimbangkan fungsi ginjal; hindari pada kehamilan kecuali benar-benar perlu.</li></ul>
{{img:mrs-02|T2 sagital lumbal: hernia diskus L4–L5 (lingkaran atas).}}` },
  {
    id: 'usg', tag: 'USG', title: 'Dasar USG: Ekogenisitas & Artefak', minutes: 6, mode: 'detective',
    summary: 'Istilah anekoik–hipoekoik–hiperekoik, acoustic shadowing, posterior acoustic enhancement, dan transduser.',
    refs: ['Rumack CM, Levine D. Diagnostic Ultrasound, 5th ed.', 'Hansen KL, Nielsen MB, Ewertsen C. Ultrasonography of the Kidney: A Pictorial Review. Diagnostics 2016;6(1):2.'],
    body: `
<p>USG mengirimkan gelombang suara frekuensi tinggi (umumnya 2–18 MHz) lalu menangkap pantulannya (echo). USG tidak memakai radiasi pengion, bersifat real-time, dan portabel, tetapi kualitasnya sangat bergantung pada operator.</p>
<table><tr><th>Istilah</th><th>Arti</th><th>Contoh</th></tr>
<tr><td>Anekoik</td><td>Hitam, tanpa echo</td><td>Cairan: kandung empedu, kista, vesika urinaria</td></tr>
<tr><td>Hipoekoik</td><td>Lebih gelap dari sekitarnya</td><td>Piramid ginjal, banyak tumor padat</td></tr>
<tr><td>Isoekoik</td><td>Sama dengan sekitarnya</td><td>—</td></tr>
<tr><td>Hiperekoik</td><td>Lebih terang</td><td>Batu, lemak sinus renal, diafragma</td></tr></table>
<h2>Artefak yang membantu diagnosis</h2>
<ul><li><b>Acoustic shadowing</b>: bayangan gelap di belakang struktur yang memantulkan atau menyerap kuat (batu, tulang).</li>
<li><b>Posterior acoustic enhancement</b>: area lebih terang di belakang struktur berisi cairan (kista).</li>
<li><b>Reverberation / comet-tail</b>: pantulan berulang, mis. pada udara atau adenomiomatosis.</li></ul>
{{img:usa-03|Batu empedu dengan acoustic shadowing; dinding menebal (kolesistitis).}}
{{img:usa-02|Ginjal normal: * kolumna Bertin, ** piramid, *** korteks, **** sinus.}}
<h2>Transduser</h2>
<p><b>Linear</b> (frekuensi tinggi): struktur superfisial seperti tiroid, vaskular, dan muskuloskeletal. <b>Curvilinear/konveks</b> (frekuensi rendah): abdomen dan obstetri. <b>Phased array</b>: jantung (ekokardiografi). Frekuensi tinggi memberi resolusi lebih baik tetapi penetrasinya lebih dangkal.</p>` },
  {
    id: 'positioning', tag: 'Positioning', title: 'Proyeksi & Posisi Pemeriksaan', minutes: 6, mode: 'positioning',
    summary: 'PA vs AP, lateral, oblik, dekubitus, supine vs erect, serta kriteria evaluasi foto toraks.',
    refs: ['Lampignano JP, Kendrick LE. Bontrager\'s Textbook of Radiographic Positioning and Related Anatomy, 10th ed.'],
    body: `
<p>Nama proyeksi mengikuti <b>arah sinar</b>: masuk dari mana, keluar ke mana. Posisi menjelaskan <b>sikap tubuh</b> pasien.</p>
<table><tr><th>Istilah</th><th>Arti</th><th>Catatan</th></tr>
<tr><td>PA</td><td>Sinar masuk dari posterior</td><td>Standar foto toraks; jantung dekat detektor sehingga magnifikasi minimal</td></tr>
<tr><td>AP</td><td>Sinar masuk dari anterior</td><td>Pasien sakit berat/portabel; jantung tampak lebih besar</td></tr>
<tr><td>Lateral</td><td>Sinar dari samping</td><td>Lateral kiri standar untuk toraks</td></tr>
<tr><td>Oblik</td><td>Tubuh dirotasi</td><td>Mis. tangan dan kaki untuk fraktur tersamar</td></tr>
<tr><td>Dekubitus</td><td>Berbaring miring, sinar horizontal</td><td>Efusi: sisi sakit di bawah; pneumotoraks: sisi sakit di atas</td></tr>
<tr><td>Erect / supine</td><td>Tegak / telentang</td><td>Erect untuk air-fluid level dan udara bebas</td></tr></table>
<h2>Evaluasi kualitas foto toraks</h2>
<ul><li><b>Rotasi:</b> prosesus spinosus berjarak sama ke ujung medial kedua klavikula.</li>
<li><b>Inspirasi:</b> ±6 iga anterior atau 9–10 iga posterior di atas hemidiafragma kanan.</li>
<li><b>Penetrasi:</b> vertebra torakal samar terlihat di balik jantung.</li>
<li><b>Cakupan:</b> apeks sampai sudut kostofrenikus masuk lapangan.</li></ul>
{{img:cxr-05|Foto toraks dengan rotasi dan inspirasi kurang (dianotasi oleh kontributor).}}
{{img:ul-04|Grashey view: celah sendi glenohumeral terbuka.}}` },
  {
    id: 'safety', tag: 'Proteksi Radiasi', title: 'Proteksi Radiasi & Prinsip ALARA', minutes: 7, mode: 'safety',
    summary: 'Justifikasi, optimisasi, limitasi; waktu–jarak–perisai; batas dosis; dan dosis tipikal pemeriksaan.',
    refs: ['ICRP Publication 103 (2007); ICRP Publication 118 (2012).', 'IAEA Safety Standards GSR Part 3 (2014).', 'RadiologyInfo.org (ACR–RSNA): Radiation Dose.', 'UNSCEAR 2008 Report.'],
    body: `
<h2>Tiga prinsip ICRP</h2>
<ol><li><b>Justifikasi:</b> manfaat harus lebih besar daripada risiko. Jangan memeriksa tanpa indikasi.</li>
<li><b>Optimisasi (ALARA):</b> dosis serendah yang dapat dicapai secara wajar dengan kualitas diagnostik yang tetap memadai.</li>
<li><b>Limitasi dosis:</b> berlaku untuk pekerja dan publik, <i>tidak</i> untuk pasien.</li></ol>
<h2>Waktu, jarak, perisai</h2>
<p>Hukum kuadrat terbalik: <b>I₂ = I₁ × (d₁/d₂)²</b>. Menggandakan jarak membuat dosis tinggal ¼. Perisai yang umum: apron 0,25–0,5 mm Pb, kacamata Pb, tabir, dan dinding ruangan.</p>
<h2>Batas dosis (ICRP 103 / IAEA GSR Part 3)</h2>
<table><tr><th></th><th>Pekerja</th><th>Publik</th></tr>
<tr><td>Dosis efektif</td><td>20 mSv/th (rata-rata 5 th; maks. 50 mSv dalam 1 th)</td><td>1 mSv/th</td></tr>
<tr><td>Lensa mata</td><td>20 mSv/th (rata-rata 5 th; maks. 50 mSv)</td><td>15 mSv/th</td></tr>
<tr><td>Kulit / tangan / kaki</td><td>500 mSv/th</td><td>50 mSv/th (kulit)</td></tr></table>
<p class="small">Di Indonesia, pengawasan dilakukan oleh BAPETEN. Ikuti peraturan BAPETEN yang berlaku di fasilitas Anda.</p>
<h2>Dosis efektif tipikal (dewasa, perkiraan)</h2>
<table><tr><th>Pemeriksaan</th><th>mSv</th><th>Setara radiasi latar</th></tr>
<tr><td>Foto ekstremitas</td><td>0,001</td><td>&lt; 1 hari</td></tr>
<tr><td>Foto toraks</td><td>0,1</td><td>±10 hari</td></tr>
<tr><td>CT kepala</td><td>2</td><td>±8 bulan</td></tr>
<tr><td>CT abdomen-pelvis</td><td>10</td><td>±3 tahun</td></tr>
<tr><td>USG / MRI</td><td>0</td><td>Tanpa radiasi pengion</td></tr></table>
<div class="callout">Efek <b>stokastik</b> (kanker) diasumsikan tanpa ambang: dosis memengaruhi <i>probabilitas</i>. Efek <b>deterministik</b> (eritema, katarak) memiliki ambang: dosis memengaruhi <i>keparahan</i>.</div>` },
  {
    id: 'fracture', tag: 'Muskuloskeletal', title: 'Mendeskripsikan Fraktur pada Foto Polos', minutes: 5, mode: 'detective',
    summary: 'Lokasi, pola garis, pergeseran, angulasi, dan prinsip "one view is no view".',
    refs: ['Herring W. Learning Radiology, 4th ed.', 'Rogers LF. Radiology of Skeletal Trauma.'],
    body: `
<p>Deskripsi fraktur yang baik memudahkan komunikasi dengan dokter ortopedi:</p>
<ol><li><b>Tulang & lokasi:</b> epifisis, metafisis, diafisis (proksimal/tengah/distal); intra- atau ekstraartikular.</li>
<li><b>Pola garis:</b> transversal, oblik, <b>spiral</b> (gaya puntir), kominutif, segmental, avulsi, greenstick/buckle (anak).</li>
<li><b>Pergeseran (displacement):</b> arah fragmen distal relatif terhadap proksimal, dalam % lebar tulang.</li>
<li><b>Angulasi & rotasi.</b></li><li><b>Terbuka/tertutup</b> (klinis), serta keterlibatan lempeng pertumbuhan (Salter–Harris).</li></ol>
{{img:ll-04|Fraktur spiral tibia: akibat gaya torsi.}}
{{img:ul-05|Fraktur radius distal intraartikular yang bergeser.}}
<div class="callout"><b>One view is no view:</b> minimal dua proyeksi yang saling tegak lurus. Sebagian fraktur dan dislokasi hanya tampak pada satu proyeksi.</div>` },
];
