# Laporan RADIOLOGY QUEST: The Imaging Detective

Proyek: APX XPLAIN · Tanggal: 10 Desember 2026 · Status: tahap 1 (audit dan sumber gambar) dan tahap 2 (game) selesai

---

## A. Analisis proyek APX XPLAIN

- Sebelum game ini dibuat, APX XPLAIN hanya berisi **proyek render video** untuk kanal YouTube: skrip Node.js (`.mjs`) dengan `@napi-rs/canvas`, `ffmpeg-static`, dan `msedge-tts`. Ada satu folder per episode (`sejarah-radiologi`, `fisika-sinar-x`, `dasar-ct`, `dasar-mri`, `dasar-usg`, `massa-cpa`, `lesi-ring-enhancing`, `perdarahan-intrakranial`) dan pustaka bersama di `_shared/`.
- **Tidak ada** aplikasi web, routing, UI, basis data, atau sistem login. Tidak ada git repository.
- Karena itu game dibuat sebagai **folder baru yang berdiri sendiri** (`radiology-quest/`). Tidak ada satu pun file episode atau `_shared/` yang diubah, dan tidak ada duplikasi proyek.

## B. Teknologi

| Aspek | Pilihan | Alasan |
|---|---|---|
| Platform | HTML + CSS + JavaScript murni (tanpa framework, tanpa build step) | Dipilih pengguna. Bisa dibuka dengan klik dua kali, mudah di-hosting gratis (GitHub Pages/Netlify), tanpa dependensi |
| Data | File `.js` yang mengisi `window.RQ` (plus salinan JSON di `data/`) | `fetch()` JSON diblokir browser saat dibuka dari `file://` |
| Penyimpanan | `localStorage` (`apx.radiologyQuest.v1`) | Tanpa server dan tanpa akun, privasi terjaga |
| Viewer | CSS transform (zoom/pan/pinch), CSS filter (brightness/contrast/invert), overlay SVG | Ringan, responsif, dan anotasi terpisah dari gambar |
| Tool | `tools/build-images.mjs` (Node) | Menyatukan lisensi dan metadata kasus, lalu membuat `images.js/json` dan `CREDITS.md` |

## C. Rekomendasi integrasi

1. **Sekarang:** `radiology-quest/` dibiarkan sebagai modul mandiri di dalam APX XPLAIN dan di-hosting sebagai situs statis. Tautannya bisa dicantumkan di deskripsi video YouTube, misalnya episode *dasar-ct* → mode Modality Challenge, atau *perdarahan-intrakranial* → Image Detective.
2. **Menengah:** jika APX XPLAIN nanti punya situs web, folder ini bisa diletakkan apa adanya sebagai sub-path (`/radiology-quest/`), karena semua path bersifat relatif.
3. **Jangka panjang (opsional):** jika butuh akun, leaderboard, atau sinkronisasi antarperangkat, mesin game di `js/app.js` bisa dipindah ke framework (React/Vue/Svelte) dengan backend ringan. Format data (`images`, `annotations`, `questions`, `lessons`) sudah dipisah sehingga bisa dipakai ulang langsung.

## D. 50 gambar beserta status lisensi

### Metode dan keterbatasan (penting)

- **Google Search tidak dipakai**, karena sesi ini tidak memiliki akses mesin pencari umum. Pencarian dan verifikasi dilakukan lewat **API resmi Wikimedia Commons** (`action=query`, `prop=imageinfo`, `extmetadata`). Lisensi, penulis, dan URL setiap gambar diambil langsung dari metadata file tersebut, bukan dari dugaan.
- **Radiopaedia tidak bisa diverifikasi.** Halaman lisensi/syaratnya menolak akses otomatis (HTTP 406/402). Sesuai instruksi, proteksi itu tidak dilewati. Radiopaedia **hanya dijadikan rujukan bacaan**, dan **tidak ada gambar Radiopaedia** yang diunduh atau dipakai. Perlu dicatat juga bahwa kasus Radiopaedia umumnya berlisensi CC BY-NC-SA dengan ketentuan tambahan, sehingga lisensinya harus dicek per kasus secara manual sebelum dipakai.
- Lisensi diperiksa **sebelum** pengunduhan. Gambar diunduh dari server Wikimedia dalam resolusi web (lebar maks. 1600 px) tanpa mengubah isinya.
- Semua gambar diperiksa secara visual: **tidak ditemukan nama, nomor rekam medis, atau identitas pasien**. Beberapa gambar memuat panah atau label dari kontributor aslinya, dan hal ini dicatat di kolom `notes` metadata.

### Ringkasan lisensi

| Lisensi | Jumlah | Penggunaan ulang | Modifikasi |
|---|---|---|---|
| CC0 | 20 | Bebas | Bebas |
| Public Domain | 3 | Bebas | Bebas |
| CC BY 2.5 / 3.0 / 4.0 | 1 / 3 / 2 | Ya, wajib atribusi | Ya, sebutkan perubahan |
| CC BY-SA 3.0 / 4.0 | 13 / 8 | Ya, wajib atribusi | Ya, hasil turunan wajib berlisensi sama (share-alike) |

Semua lisensi di atas **mengizinkan penggunaan nonkomersial maupun komersial**, jadi aman untuk proyek gratis ini. Anotasi game tidak digambar ke dalam file gambar; anotasi disimpan terpisah di `js/data/annotations.js`.

### Daftar gambar

Kolom lengkap (URL asli, halaman sumber, teks atribusi, deskripsi, ukuran asli, tanggal cek) ada di `data/images.json` dan [CREDITS.md](../CREDITS.md).

| ID | Kasus | Modalitas | Kategori | Kesulitan | Kontributor | Lisensi | Sumber |
|---|---|---|---|---|---|---|---|
| cxr-01 | Foto toraks PA normal | X-Ray | Normal | 1 | Mikael Häggström | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Normal_posteroanterior_(PA)_chest_radiograph_(X-ray).jpg) |
| cxr-02 | Foto toraks lateral normal | X-Ray | Normal | 1 | Mikael Häggström | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Normal_lateral_chest_radiograph_(X-ray).jpg) |
| cxr-03 | Foto toraks lateral normal (2) | X-Ray | Normal | 1 | James Heilman, MD | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Normal_lateral_chest_x-ray.jpg) |
| cxr-04 | Foto toraks neonatus normal | X-Ray | Normal | 3 | Cerevisae | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Normal_neonatal_chest_x-ray.jpg) |
| cxr-05 | Foto toraks normal: rotasi & inspirasi kurang | X-Ray | Normal | 2 | Cerevisae | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Normal_chest_radiograph_which_is_under-inspired_and_is_rotated.jpg) |
| cxr-06 | Pneumotoraks apikal kiri yang samar | X-Ray | Abnormal | 3 | Mikael Häggström | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:X-ray_subtle_pneumothorax_in_inspiration.jpg) |
| cxr-07 | Efusi pleura kiri besar | X-Ray | Abnormal | 1 | James Heilman, MD | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Effusionhalf.PNG) |
| cxr-08 | Pneumonia lobus bawah kanan | X-Ray | Abnormal | 1 | James Heilman, MD | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:RLL_pneumoniaM.jpg) |
| cxr-09 | Gagal jantung: Kerley B lines | X-Ray | Abnormal | 2 | Mikael Häggström | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Chest_radiograph_of_a_lung_with_Kerley_B_lines.jpg) |
| cxr-10 | Kavitas paru dengan air-fluid level | X-Ray | Abnormal | 2 | Cerevisae | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Chest_X-ray_of_right_upper_to_mid_zone_lung_cavity_with_air_fluid_level.jpg) |
| ul-01 | Tangan normal (PA) | X-Ray | Normal | 1 | Mikael Häggström, M.D. | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_hand_by_dorsoplantar_projection.jpg) |
| ul-02 | Pergelangan tangan normal (PA) | X-Ray | Normal | 2 | Mikael Häggström, M.D. | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_wrist_by_dorsoplantar_projection_(crop).jpg) |
| ul-03 | Siku normal (lateral) | X-Ray | Normal | 1 | Mikael Häggström, M.D. | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_elbow_by_lateral_projection.jpg) |
| ul-04 | Bahu normal (Grashey view) | X-Ray | Normal | 2 | Mikael Häggström | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Anteroposterior_glenoid_(Grashey_view)_X-ray_of_a_normal_shoulder.jpg) |
| ul-05 | Fraktur radius distal | X-Ray | Abnormal | 1 | Curtishand | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Displaced_distal_radius_fracture.jpg) |
| ll-01 | Lutut normal (AP) | X-Ray | Normal | 1 | Mikael Häggström, M.D. | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:X-ray_of_a_normal_knee_by_anteroposterior_projection.jpg) |
| ll-02 | Lutut normal (lateral) | X-Ray | Normal | 1 | Mikael Häggström, M.D. | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:X-ray_of_a_normal_knee_by_lateral_projection.jpg) |
| ll-03 | Kaki normal (DP) | X-Ray | Normal | 1 | Mikael Häggström, M.D. | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_right_foot_by_dorsoplantar_projection.jpg) |
| ll-04 | Fraktur spiral tibia | X-Ray | Abnormal | 1 | James Heilman, MD | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Spiral_fracture_of_the_tibia.PNG) |
| ll-05 | Nekrosis avaskular kaput femur | X-Ray | Abnormal | 3 | Mikael Häggström, M.D. | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:X-ray_of_idiopathic_avascular_necrosis_of_the_femoral_head_-_Anteroposterior.jpg) |
| ctb-01 | CT kepala normal | CT | Normal | 1 | Mikael Häggström, M.D. | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:CT_of_a_normal_brain,_axial_21.png) |
| ctb-02 | Perdarahan subdural traumatik | CT | Abnormal | 1 | Glitzy queen00 at English Wikipedia | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Trauma_subdural.jpg) |
| ctb-03 | Hematoma epidural akut | CT | Abnormal | 2 | Jpogi | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Traumatic_acute_epidual_hematoma.jpg) |
| ctb-04 | Perdarahan intraserebral & intraventrikular | CT | Abnormal | 2 | Glitzy queen00 at English Wikipedia | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Intracerebral_hemorrage_(CT_scan).jpg) |
| ctb-05 | Infark wilayah MCA & PCA kanan | CT | Abnormal | 3 | Cerevisae | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Right_MCA_and_PCA_territories_infarct.jpg) |
| cta-01 | CT abdomen atas normal (setinggi hepar) | CT | Normal | 1 | Mikael Häggström, M.D. | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:CT_of_a_normal_abdomen_and_pelvis,_axial_plane_42.png) |
| cta-02 | CT abdomen atas normal (irisan lebih kaudal) | CT | Normal | 1 | Mikael Häggström, M.D. | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:CT_of_a_normal_abdomen_and_pelvis,_axial_plane_50.png) |
| cta-03 | Batu ginjal bilateral multipel | CT | Abnormal | 1 | Kristie Guite, Louis Hinshaw and Fred Lee | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Non-contrast_CT_of_multiple_bilateral_renal_calculi.jpg) |
| cta-04 | Apendisitis subhepatik (CT low-dose) | CT | Abnormal | 3 | Hellerhoff | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Subhepatische_Appendicitis_45M_-_CT_coronar_-_001.jpg) |
| cta-05 | Metastasis hepar multipel | CT | Abnormal | 2 | James Heilman, MD | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:MultipleLiverMets2008.jpg) |
| mrb-01 | MRI otak T2 koronal | MRI | Anatomi | 2 | 511KeV | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:MRI_Brain_T2_Cor_(7).jpg) |
| mrb-02 | Multiple sclerosis (T2) | MRI | Abnormal | 2 | James Heilman, MD | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:MSMRI.png) |
| mrb-03 | Glioblastoma (T1 + kontras) | MRI | Abnormal | 2 | Hellerhoff | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Glioblastoma_multiforme_-_MRT_T1KM_ax.jpg) |
| mrb-04 | Glioblastoma (T2) | MRI | Abnormal | 2 | Hellerhoff | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Glioblastoma_multiforme_-_MRT_T2_ax.jpg) |
| mrb-05 | Meningioma falks (T1 + kontras) | MRI | Abnormal | 2 | Hellerhoff | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Falxmeningeom_MRT_T1_mit_Kontrastmittel.jpg) |
| mrs-01 | MRI lumbal T2: degenerasi ringan | MRI | Abnormal | 2 | Stillwaterising | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Lumbar_MRI_t2-tse-rst-sagittal_07.jpg) |
| mrs-02 | Hernia diskus L4–L5 | MRI | Abnormal | 1 | Miguel Tremblay | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Hernie_discale_L4_L5.png) |
| mrs-03 | MRI lumbal T2: degenerasi | MRI | Abnormal | 2 | Ptrump16 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:SAGITTAL-FRFSE-T2_MRI.jpg) |
| mrs-04 | MRI servikal: degenerasi C4–C5 | MRI | Abnormal | 3 | Stillwaterising | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Cervical_Spine_MRI_showing_disc_herniation.jpg) |
| mrs-05 | MRI servikal: degenerasi C5–C6 | MRI | Abnormal | 3 | Stillwaterising | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Cervical_Spine_MRI_showing_degenerative_changes.jpg) |
| usa-01 | USG hepar normal | USG | Normal | 1 | Mikael Häggström | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Ultrasonography_of_a_normal_liver.jpg) |
| usa-02 | USG ginjal dewasa normal | USG | Normal | 1 | Kristoffer Lindskov Hansen, Michael Bachmann Nielsen and Caroline Ewertsen | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Normal_adult_kidney.jpg) |
| usa-03 | Batu kandung empedu & kolesistitis | USG | Abnormal | 1 | James Heilman, MD | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Gallstones.PNG) |
| usa-04 | Hidronefrosis dengan atrofi korteks | USG | Abnormal | 2 | Kristoffer Lindskov Hansen, Michael Bachmann Nielsen and Caroline Ewertsen | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ultrasonography_of_hydronephrosis_with_dilated_anechoic_pelvis_and_calyces,_along_with_cortical_atrophy.jpg) |
| usa-05 | Aneurisma aorta abdominal | USG | Abnormal | 2 | Mikael Häggström, M.D. | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Ultrasonography_of_abdominal_aortic_aneurysm_in_axial_plane.jpg) |
| uso-01 | Nodul tiroid | USG | Abnormal | 2 | Nevit Dilmen | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Thyroid_ultrasound_110302081524_0819480.jpg) |
| uso-02 | Ekokardiografi apical four-chamber | USG | Normal | 1 | Patrick J. Lynch and C. Carl Jaffe | CC BY 2.5 | [Commons](https://commons.wikimedia.org/wiki/File:Apical_4_chamber_view.png) |
| uso-03 | Diameter biparietal (BPD) janin | USG | Normal | 2 | Mikael Häggström | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Biparietal_diameter.jpg) |
| uso-04 | Seminoma testis kiri | USG | Abnormal | 3 | Jmarchn | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Left_testicular_seminoma,_hipoecoic_nodule,_ultrasound_image.jpg) |
| uso-05 | Kista testis & hidrokel | USG | Abnormal | 2 | Jmarchn | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ultrasound_of_testicular_cysts.png) |

### Kandidat yang ditolak

| Kandidat (Wikimedia Commons) | Alasan ditolak |
|---|---|
| Echocardiogram 4chambers | Sumber asli tidak jelas |
| Echoapicalfourchamber | Skema/ilustrasi, bukan gambar USG nyata |
| Komposit *free air* | Gambar gabungan berlabel, tidak cocok untuk kuis |
| StoneCT | Isi gambar membingungkan untuk tingkat pemula; diganti kasus batu ginjal bilateral |
| Gambar segmentasi MRI tulang belakang (NIH) | Hasil segmentasi, bukan citra diagnostik asli |
| CT abdomen normal, *plane* 10/23/30/34/38 | Setelah dicek visual, irisan masih setinggi toraks; diganti *plane* 42 dan 50 |
| "X-ray of a normal hip" | Deskripsinya tersalin dari kasus AVN, sehingga status normal/abnormal tidak dapat dipastikan |
| Komposit kavitas paru berlabel | Diganti foto tunggal dengan *air-fluid level* |
| Semua gambar Radiopaedia | Lisensi tidak dapat diverifikasi (lihat atas) |

## E. Struktur aset

```
assets/radiology/
├── xray/chest/        cxr-01 … cxr-10
├── xray/upper-limb/   ul-01 … ul-05
├── xray/lower-limb/   ll-01 … ll-05
├── ct/brain/          ctb-01 … ctb-05
├── ct/abdomen/        cta-01 … cta-05
├── mri/brain/         mrb-01 … mrb-05
├── mri/spine/         mrs-01 … mrs-05
├── ultrasound/abdomen usa-01 … usa-05
└── ultrasound/other   uso-01 … uso-05
```

Metadata per gambar: `id, caseName, modality, region, anatomy, projection, category (Normal/Abnormal/Anatomi), difficulty (1–3), finding, file, source, title, sourcePage, originalUrl, originalSize, author, license, licenseUrl, reuse, modification, attribution, description, notes, checkedAt`.

## F. Desain 5 mode

Aturan umum:
- 3 tingkat kesulitan (Dasar, Menengah, Lanjut), dengan pengali skor ×1 / ×1,5 / ×2 dan waktu per soal 60 / 45 / 35 detik. Tingkat berikutnya terbuka bila skor terbaik di tingkat sebelumnya ≥ 60%.
- Pilihan ganda: 100 × pengali, ditambah bonus waktu (maks. 50), ditambah bonus *streak* (maks. +50%).
- Setiap soal menampilkan penjelasan, alasan per pilihan yang salah, dan referensi.
- Nilai akhir S/A/B/C/D, XP, 9 level rank (*Observer* sampai *Legend of Imaging*), dan 10 badge. Soal yang salah bisa diulang di mode *Review*.

| Mode | Isi | Jumlah konten (Dasar/Menengah/Lanjut) |
|---|---|---|
| **Anatomy Hunter** | Klik struktur yang diminta pada gambar asli. 2 kesempatan per target (60/30 poin), jawaban benar ditandai setelahnya | 10 ronde (4/4/2) dari 10 gambar beranotasi: toraks PA, tangan, pergelangan, lutut AP/lateral, kaki, CT kepala, CT abdomen, MRI lumbal |
| **Image Detective** | Lihat gambar, tentukan temuan utama atau normal/abnormal. Ada viewer zoom/kontras/invert | 38 soal (15/16/7) |
| **Modality Challenge** | Kenali modalitas/sekuens dari gambar dan prinsip fisikanya | 18 soal (8/6/4) |
| **Positioning Master** | Proyeksi, posisi, CR, kriteria kualitas foto | 19 soal (7/8/4) |
| **Radiation Safety** | ALARA, dosis efektif, kehamilan, proteksi pekerja, kontras/MRI safety | 22 soal (7/10/5) |

Ke-50 gambar terpakai di dalam game. Pendukungnya: **7 materi belajar** (X-Ray, CT, MRI, USG, Positioning, Proteksi Radiasi, Fraktur), **Atlas** (semua gambar dengan metadata, lisensi, dan label anatomi yang bisa ditampilkan atau disembunyikan), **Progres** (akurasi per topik, riwayat, badge), dan **Kredit**.

Referensi utama untuk soal: Bontrager's Textbook of Radiographic Positioning, ACR Appropriateness Criteria, ICRP 103 & 118, IAEA GSR Part 3, UNSCEAR, RadiologyInfo (RSNA/ACR), ACR TI-RADS, ACR Manual on Contrast Media, McDonald dkk. 2017 (deposisi gadolinium), serta deskripsi kasus pada halaman sumber gambar.

## G. Rekomendasi UI/UX (sudah diterapkan)

- Palet medtech: putih, biru muda, navy, dan *electric blue*. Viewer gelap ala *workstation* PACS supaya kontras gambar terjaga.
- Hero dengan animasi *scanner*, kartu mode berwarna, layar *briefing* sebelum bermain, HUD (skor, *streak*, timer, progres).
- Viewer: zoom dengan scroll/pinch, geser, kecerahan/kontras/invert, reset. Label anatomi tetap terbaca saat di-zoom.
- Umpan balik langsung (hijau/merah), penjelasan bisa dibuka, pintasan keyboard (A–D / 1–4, Enter).
- Responsif untuk desktop, tablet, dan HP (sudah diuji pada lebar 390 px tanpa *overflow* horizontal).
- Bahasa Indonesia; nama tanda dan artefak tetap dalam bahasa Inggris (*silhouette sign*, *acoustic shadowing*, dan sebagainya) sesuai konvensi APX XPLAIN.
- Gambar memakai konvensi tampilan radiologis: sisi kanan pasien tampil di kiri gambar. Hal ini dijelaskan di materi.

## H. Tahapan pengembangan

| Tahap | Isi | Status |
|---|---|---|
| 1 | Audit proyek, pencarian dan verifikasi lisensi 50 gambar, struktur aset | Selesai |
| 2 | Mesin game, 5 mode, viewer, skor/level/badge, materi, atlas, kredit | Selesai |
| 3 | Uji end-to-end headless (semua mode, kunci level, review, localStorage), validasi data (0 error), cek visual desktop dan mobile | Selesai |
| 4 | **Tinjauan konten oleh dokter spesialis radiologi** | Belum: perlu orang |
| 5 | Hosting statis dan penautan dari kanal YouTube | Belum: menunggu keputusan |
| 6 | Penambahan konten (lebih banyak hotspot, kasus, mode tantangan harian) | Opsional |

## I. Risiko teknis dan solusi

| Risiko | Dampak | Solusi |
|---|---|---|
| Lisensi berubah atau file dihapus di Commons | Atribusi jadi usang | Metadata lisensi beserta tanggal cek disimpan di `data/licenses.json`; salinan lokal tetap sah selama lisensi saat diunduh dipatuhi. Cek ulang berkala |
| Kesalahan konten medis | Pembelajaran keliru | Jawaban disusun dari deskripsi sumber dan referensi, bukan asumsi. Tetap perlu tinjauan radiolog (tahap 4) |
| Hotspot kurang presisi | Klik yang sebenarnya benar dianggap salah | Semua anotasi sudah dicek dengan render overlay. Elips diberi toleransi, dan pemain mendapat 2 kesempatan |
| Progres `localStorage` hilang (ganti browser atau mode privat) | Progres hilang | Disebutkan di UI. Ke depan bisa ditambah ekspor/impor progres |
| `fetch()` diblokir di `file://` | Game tidak jalan | Data dimuat lewat `<script>`, bukan `fetch` |
| Ukuran gambar besar | Lambat di HP | Gambar sudah dalam resolusi web (≤ 1600 px). Jika perlu bisa dikonversi ke WebP |
| Kewajiban share-alike (CC BY-SA) | Turunan wajib berlisensi sama | Gambar tidak dimodifikasi dan anotasi disimpan terpisah. Jika kelak membuat gambar turunan, beri lisensi CC BY-SA |
| Radiopaedia tidak terverifikasi | Tidak bisa memakai kasus Radiopaedia | Hanya dijadikan rujukan. Jika ingin memakai, periksa lisensi per kasus secara manual atau minta izin |
