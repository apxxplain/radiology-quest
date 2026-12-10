# RADIOLOGY QUEST: The Imaging Detective

Game edukasi radiologi berbahasa Indonesia, bagian dari APX XPLAIN. Isinya 50 gambar radiologi nyata berlisensi terbuka (X-Ray, CT, MRI, USG), 5 mode permainan, 7 materi belajar, atlas gambar, serta progres dan level yang disimpan di browser.

## Cara membuka

- **Paling mudah:** klik dua kali `index.html`. Game berjalan langsung dari file (`file://`) tanpa server dan tanpa internet.
- **Lewat server statis** (opsional, misalnya untuk HP di jaringan yang sama):
  ```
  npx serve .
  ```
  atau `python -m http.server 8000` dari folder ini.

Progres (XP, skor terbaik, badge, soal yang salah) disimpan di `localStorage` browser dengan kunci `apx.radiologyQuest.v1`. Tombol "Hapus semua progres" ada di halaman Progres.

## Mode permainan

| Mode | Isi | Mekanik |
|---|---|---|
| Anatomy Hunter | Cari struktur anatomi pada gambar | Pilih bulatan bernomor yang ditunjuk panah (klik atau tombol angka), 2 kesempatan per target |
| Image Detective | Interpretasi dasar: normal/abnormal, temuan utama | Pilihan ganda dengan gambar, zoom/kontras/invert |
| Modality Challenge | Kenali modalitas, sekuens, dan prinsip fisika | Pilihan ganda |
| Positioning Master | Proyeksi, posisi pasien, kriteria kualitas foto | Pilihan ganda berbasis skenario |
| Radiation Safety | ALARA, dosis, proteksi pasien, pekerja, dan kehamilan | Pilihan ganda berbasis skenario |

Setiap mode punya 3 tingkat kesulitan. Tingkat berikutnya terbuka bila skor terbaik di tingkat sebelumnya ≥ 60%. Setiap jawaban, benar maupun salah, diberi penjelasan, alasan per pilihan, dan referensi.

## Struktur folder

```
radiology-quest/
├── index.html
├── css/style.css
├── js/
│   ├── app.js                 # mesin game: router, viewer, skor, progres
│   └── data/
│       ├── images.js          # metadata 55 gambar (dibuat oleh tools/build-images.mjs)
│       ├── annotations.js     # hotspot/label anatomi, TERPISAH dari gambar
│       ├── questions.js       # soal 4 mode pilihan ganda + daftar ronde Anatomy Hunter
│       └── lessons.js         # 7 materi belajar
├── data/
│   ├── licenses.json          # metadata lisensi mentah dari API Wikimedia Commons
│   └── images.json            # salinan JSON dari images.js
├── assets/radiology/          # gambar asli, isinya tidak diubah
│   ├── xray/{chest,upper-limb,lower-limb}
│   ├── ct/{brain,abdomen}
│   ├── mri/{brain,spine}
│   └── ultrasound/{abdomen,other}
├── tools/build-images.mjs     # gabung lisensi + metadata kasus, lalu buat images.js/json dan CREDITS.md
├── tools/slice-nifti.mjs      # irisan MRI NIfTI → PNG (OpenNeuro)
├── tools/slice-dicom.mjs      # irisan CT DICOM → PNG (TCIA)
├── tools/png-util.mjs         # windowing, resize, penulis PNG
├── CREDITS.md                 # tabel sumber, kontributor, dan lisensi (dibuat otomatis)
└── docs/LAPORAN-TAHAP-1.md    # laporan audit, sumber gambar, dan desain
```

Data disimpan sebagai file `.js` (`window.RQ.*`), bukan `fetch()` JSON, supaya game tetap jalan saat dibuka langsung dari file.

## Menambah konten

**Gambar baru**
1. Periksa lisensinya dulu di halaman file sumber. Hanya gunakan CC0, Public Domain, atau CC BY / CC BY-SA. Jangan gunakan gambar yang ada identitas pasiennya atau yang sumbernya tidak jelas.
2. Tambahkan entri lisensi ke `data/licenses.json` (judul file Commons, penulis, lisensi, URL).
3. Tambahkan metadata kasus ke map `C` di `tools/build-images.mjs`.
4. Simpan file di subfolder `assets/radiology/...` yang sesuai.
5. Jalankan `node tools/build-images.mjs` dari folder ini. Perintah ini memperbarui `images.js`, `images.json`, dan `CREDITS.md`.

**Gambar dari OpenNeuro (MRI, CC0) atau TCIA (CT/MRI, cek lisensi per koleksi)**
1. Cek lisensi lewat API resmi:
   - OpenNeuro: GraphQL `https://openneuro.org/crn/graphql` (field `description.License`).
   - TCIA: `https://services.cancerimagingarchive.net/nbia-api/services/v1/getSeries?Collection=...` (field `LicenseName`). Pakai hanya koleksi berlisensi CC BY, bukan NC atau yang terbatas.
2. Unduh datanya ke folder di luar proyek. Pada OpenNeuro, pilih data yang sudah di-deface.
3. Ekspor irisan menjadi PNG dengan alat tanpa dependensi:
   - MRI NIfTI: `node tools/slice-nifti.mjs <file.nii.gz> <out.png> <axial|coronal|sagittal> <posisi 0–1> [lebar] [crop]`. Gunakan `sheet-axial` dan sejenisnya untuk melihat lembar kontak irisan. Atur window dengan variabel lingkungan `WIN=1,99.95`.
   - CT DICOM: `node tools/slice-dicom.mjs <folder dcm> <out.png> axial <posisi 0–1> [abdomen|lung|bone] [lebar] [crop]`. Gunakan `sheet` untuk lembar kontak.
4. Tambahkan dataset dan gambarnya ke `data/extra-sources.json` (kutipan, lisensi, proses), lalu jalankan `node tools/build-images.mjs`.
5. Ukur koordinat anotasi dengan overlay grid di atas gambar. Jangan menebak koordinat.

**Hotspot anatomi:** tambahkan ke `js/data/annotations.js` dengan koordinat ternormalisasi 0–1 (`x`, `y` = titik yang ditunjuk ujung panah, jadi letakkan tepat di tengah struktur; `rx`, `ry` = jari-jari elips, hanya dipakai di Atlas). Opsi `noHunt: true` membuat label hanya tampil di atlas dan tidak dijadikan target. Setelah itu tambahkan ronde di `window.RQ.hunts` (`js/data/questions.js`).

**Soal:** ikuti format di `js/data/questions.js`: `options` dengan `answer` (indeks), `explain`, `why[]` (alasan per pilihan, `null` di indeks jawaban), dan `ref` (referensi yang dapat diverifikasi).

## Catatan penting

- Konten medis disusun dari deskripsi kasus pada sumber gambar dan referensi standar (Bontrager, ACR Appropriateness Criteria, ICRP 103/118, IAEA GSR Part 3, RadiologyInfo, dan lain-lain). **Sebelum dipakai luas, sebaiknya ditinjau oleh dokter spesialis radiologi.**
- Game ini untuk edukasi, bukan alat diagnosis.
- Semua gambar berasal dari Wikimedia Commons dengan lisensi terbuka. Atribusi lengkap ada di [CREDITS.md](CREDITS.md) dan di halaman Kredit dalam game.
