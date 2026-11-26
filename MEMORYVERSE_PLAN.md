# MemoryVerse — Master Plan Produk, UX, Bisnis & Teknologi

> **Tagline:** *"Abadikan setiap babak hidupmu di dunia kecil yang hangat, hidup, dan tak lekang oleh waktu."*  
> **Kategori Produk:** Cozy 3D Interactive Memory & Digital Gifting Platform (Web-based, No-App Install)  
> **Target Visual:** Cozy, Cute, Hand-Crafted Pastel Diorama (inspirasi visual *Animal Crossing*, *Unpacking*, dan *Miniature Pop-Up Storybook*)

> [!CAUTION]
> **ATURAN MUTLAK PROYEK: DILARANG KERAS "AI SLOP" PADA DESAIN UI MAUPUN 3D.**  
> Seluruh antarmuka 2D, tipografi, ilustrasi, pencahayaan, dan objek diorama 3D **wajib terlihat seperti karya studio desain kreatif manusia yang dikurasi dengan sengaja** (*intentional, tactile, & crafted*) — **bukan** tampilan template SaaS generik buatan AI dan **bukan** tumpukan geometri 3D polosan atau hasil generator 3D mentah yang meleleh. Lihat detail rambu-rambunya pada [Bagian 1.B](#b-aturan-mutlak-desain-zero-ai-slop-ui--3d).

---

## Daftar Isi

1. [Visi Produk, Konsep Visual & Aturan Anti-AI-Slop](#1-visi-produk--konsep-visual)
2. [Rekomendasi Model Bisnis Paling Cocok](#2-rekomendasi-model-bisnis-paling-cocok)
3. [Fitur Utama & Fitur Menjual Tambahan (Killer Features)](#3-fitur-utama--fitur-menjual-tambahan-killer-features)
4. [Desain UX "Anti-Bingung" untuk Orang Awam](#4-desain-ux-anti-bingung-untuk-orang-awam)
5. [Rincian Struktur Landing Page (High-Converting & Hand-Crafted)](#5-rincian-struktur-landing-page-high-converting--hand-crafted)
6. [Strategi Bisnis & Marketing (Go-To-Market)](#6-strategi-bisnis--marketing-go-to-market)
7. [Arsitektur Teknologi & Optimasi Performa](#7-arsitektur-teknologi--optimasi-performa)
8. [Skema Data Inti & Keamanan Privasi](#8-skema-data-inti--keamanan-privasi)
9. [Roadmap Eksekusi Proyek (MVP hingga Scale)](#9-roadmap-eksekusi-proyek-mvp-hingga-scale)

---

## 1. Visi Produk & Konsep Visual

Galeri foto di ponsel menyimpan ribuan gambar, tetapi **kehilangan konteks, suasana, dan rasa hangatnya**. Foto-foto penting tertimbun di antara tangkapan layar struk belanja dan chat sehari-hari.

**MemoryVerse** mengubah album foto datar menjadi **pulau-pulau diorama 3D mungil yang hangat (*cozy*) dan menggemaskan (*cute*)** langsung di browser web. Setiap orang dapat membangun rangkaian dunia untuk setiap fase hidup mereka, mengisinya dengan foto, rekaman suara, surat, hingga kapsul waktu, lalu membagikannya hanya dengan satu tautan (*link*).

### A. Arah Estetika (Cozy & Cute Art Direction)
- **Bentuk Geometri:** *Low-to-mid poly* buatan terkurasi dengan sudut membulat (*rounded/beveled edges*), proporsi *chibi/toy-like* seperti mainan kayu dan tanah liat miniatur di atas meja.
- **Palet Warna Terkurasi:** Berakar pada warna kertas album foto, kayu hangat, dan cat gouache lembut — bukan warna neon digital (*Warm Archival Paper `#FAF6F0`*, *Pressed Apricot `#F4B393`*, *Garden Sage `#A8CEB8`*, *Dusk Periwinkle `#C8C2E0`*, serta tinta utama *Espresso Ink `#3E3232`* agar kontras bacaan tajam dan hangat).
- **Pencahayaan:** *Baked Global Illumination* lembut dengan *warm-cool shadow tinting* (bayangan bernuansa cokelat teh atau ungu senja lembut, bukan abu-abu hitam kusam).
- **Suasana Audio:** Musik latar akustik/piano/kotak musik lembut dengan efek suara taktil (*tactile foley SFX*) — gesekan amplop kertas, klik tombol kaset pita, dan ketukan kayu halus.

### B. Aturan Mutlak Desain: ZERO AI SLOP (UI & 3D)

MemoryVerse menjual **kehangatan emosional dan keintiman kenangan manusia**. Begitu pengguna mencium bau visual buatan AI yang dingin, generik, atau asal jadi, nilai emosional produk langsung hancur. Berikut adalah standar mutlak yang **wajib dipatuhi** pada setiap baris kode UI dan aset 3D:

#### 1. Larangan & Standar Mutlak pada Desain UI (2D Interface)
| DILARANG KERAS (Ciri UI AI Slop) | WAJIB DILAKUKAN (Standar Studio MemoryVerse) |
| :--- | :--- |
| **Gradien SaaS AI generik** (ungu-biru-magenta neon, *glowing blobs* kabur di latar belakang, atau tema gelap futuristik). | **Materialitas *Tactile Stationery***: latar bertekstur halus kertas surat arsip, bingkai foto polaroid bertepi tebal, prangko tanggal, pita pembatas buku, dan permukaan hangat seperti meja kerajinan tangan. |
| **Emoji sistem bawaan OS** (`✨`, `🚀`, `🔒`, `📷`, `🎉`) ditempel di tombol, judul, atau balon *hotspot*. | **Ikon vektor custom satu garis gaya (*custom rounded SVG icons*)** dengan ketebalan garis seragam dan sudut membulat lembut yang selaras dengan bentuk diorama 3D. |
| **SaaS-Card Kit & Bento Grid klise**: semua konten dipotong jadi kotak bundar identik dengan bayangan abu-abu seragam (`rgba(0,0,0,0.1)`). | **Tata letak berirama editorial buku cerita (*Storybook & Scrapbook Layout*)**: pembedaan hierarki lewat proporsi bingkai, tumpukan kartu foto sedikit miring alami pada tempat yang tepat, dan ruang kosong (*whitespace*) yang lega. |
| **Tipografi template & klise AI**: font *default* tanpa karakter (`Inter`/`Arial`), label *eyebrow* `HURUF KAPITAL SEMUA` di atas tiap judul, mewarnai/memiringkan satu kata di tengah judul, atau panah `→` di tiap tombol. | **Pasangan tipografi berjiwa hangat**: misal serif humanis lembut (*Fraunces* / *Newsreader*) untuk judul cerita dipadukan sans bulat bersih (*Plus Jakarta Sans*) untuk antarmuka, memakai *Sentence case* yang bersahabat. |
| **Animasi kosong massal**: semua *section* melakukan *fade-in + slide-up* saat di-*scroll* dan semua kartu membesar saat *hover*. | **Gerakan taktil berbasis aksi**: satu momen pembuka yang berkesan di awal, selebihnya animasi hadir murni menjawab sentuhan pengguna (lipatan amplop terbuka, kaset berputar, pita kado terurai). |
| **Foto placeholder stok palsu / wajah AI aneh** yang merusak keaslian contoh pulau. | **Ilustrasi kurasi atau fotografi dokumenter hangat yang autentik** dengan narasi cerita bahasa Indonesia yang wajar seperti tulisan tangan manusia asli, bukan kalimat promosi kaku. |

#### 2. Larangan & Standar Mutlak pada Dunia & Aset 3D (Three.js)
| DILARANG KERAS (Ciri 3D AI Slop) | WAJIB DILAKUKAN (Standar 3D MemoryVerse) |
| :--- | :--- |
| **Primitive Slop (Tumpukan Geometri Polosan)**: membuat pohon cuma dari `<coneGeometry>` tajam di atas `<cylinderGeometry>` atau kursi dari kotak `BoxGeometry` bersudut 90° tajam dengan material plastik mengkilap. | **Siluet Miniatur yang Didesain (*Crafted Stylized Geometry*)**: setiap objek wajib memiliki *bevel/chamfer* lembut, proporsi tebal-mungil yang konsisten (seperti mainan kayu/clay *collectible*), dan detail bentuk yang disengaja. |
| **Raw Image-to-3D / Text-to-3D Mesh Mentah**: model hasil AI 3D generator dengan topologi "meleleh" (*melted mesh*), permukaan bergelombang cacat, atau tekstur kotor tak beraturan. | **Clean Hand-Crafted Low-to-Mid Poly Topology**: jaring poligon bersih, tepian rapi, UV map teratur, dan warna permukaan bersih layaknya aset game indie kelas atas (*Unpacking* / *Animal Crossing*). |
| **Kitbashing Tabrak Gaya**: mencampur kursi *photorealistic* mengkilap di sebelah pohon *voxel* kotak-kotak dan dekorasi kartun bergaris tepi hitam. | **Satu *Art Bible* Terpadu**: seluruh pulau mematuhi ketebalan sudut (*bevel*), skala proporsi objek, resolusi tekstur, dan palet warna pastel yang sama. |
| **Pencahayaan WebGL Mentah**: `ambientLight` putih + `directionalLight` standar yang menghasilkan bayangan abu-abu kotor (*muddy grey shadows*) dan pantulan plastik (`roughness: 0.5` default). | **Art-Directed Lighting & Shading**: gunakan *baked lightmaps / ambient occlusion* dari Blender, *hemisphere fill* hangat-sejuk, *custom soft toon/matcap/stylized roughness*, sehingga warna tetap cerah dan bersih. |
| **Efek Partikel & Bloom Berlebihan (*Post-Processing Slop*)**: layar berkabut silau *bloom* berlebihan untuk menutupi kualitas model yang buruk. | **Fokus Visual Terarah**: pencahayaan fokus mengarahkan mata ke bingkai kenangan dan *Memory Portal*; partikel debu cahaya atau kelopak bunga muncul tipis, pelan, dan hemat performa. |

### C. Katalog Map Berdasarkan Babak Kehidupan (Life Period Maps)
| Nama Map / Pulau | Momen Kehidupan | Elemen Khas Diorama 3D |
| :--- | :--- | :--- |
| **Playground Nest** | Masa Kecil & Keluarga | Rumah pohon, ayunan kayu, sepeda roda tiga, kotak mainan, album gambar krayon |
| **Classroom Breeze** | Masa Sekolah (SD/SMP/SMA) | Bangku kelas dekat jendela, papan tulis kapur, loker stiker, lapangan basket mini |
| **Campus Corner** | Masa Kuliah & Merantau | Kamar kos hangat, meja belajar penuh buku, kedai kopi sudut jalan, toga wisuda |
| **First Desk Studio** | Pekerjaan & Karier | Meja kerja impian, plakat pencapaian pertama, mesin kopi, jendela gedung kota senja |
| **Sweetheart Garden** | Pasangan / Pacaran / LDR | Bangku taman bunga sakura, jembatan kayu kecil, lampu gantung taman, gembok cinta |
| **Eternal Chapel / Lawn** | Lamaran & Pernikahan | Altar bunga putih-pastel, kue pengantin 3D, lorong foto perjalanan cinta, meja buku tamu |
| **Birthday Bakery** | Ulang Tahun & Perayaan | Ruangan pesta balon pastel, kue ulang tahun dengan lilin tiup interaktif, tumpukan kado |
| **Starlight Meadow** | Memorial / Mengenang | Padang rumput tenang berbintang, pohon lentera kenangan, kursi kayu menghadap danau |

---

## 2. Rekomendasi Model Bisnis Paling Cocok

### Mengapa Model Langganan Murni (Pure SaaS Subscription) Kurang Tepat di Awal?
Untuk produk **penyimpanan kenangan**, orang awam cenderung ragu berlangganan bulanan sejak hari pertama karena dua alasan psikologis:
1. Mereka tidak mengedit album kenangan setiap hari (penggunaan bersifat **episodik / berbasis momen**).
2. Ketakutan emosional: *"Kalau suatu bulan saya lupa bayar, apakah dunia kenangan saya akan dihapus?"*

Sebaliknya, pada **momen emosional puncak** (ulang tahun pasangan, wisuda sahabat, *anniversary*, pernikahan, kelahiran anak), kemauan membayar (**Willingness to Pay**) untuk **pembelian sekali bayar (One-Time Purchase / Digital Gift)** sangat tinggi!

### Model Bisnis Terbaik: **Hybrid Freemium + Pay-Per-Milestone (Event Pass) + Vault Plus + B2B2C**

```mermaid
flowchart LR
    A["User Baru (Gratis)"] -->|"Buat Pulau Pertama & Share Link"| B["Viral Loop (Penerima Lihat Link)"]
    B -->|"Tertarik Buat Juga"| A
    A -->|"Momen Spesial (Ultah/Wisuda/Anniv)"| C["One-Time Event Pass (Mesin Uang Utama)"]
    A -->|"Momen Besar (Nikah/Buku Tahunan)"| D["Premium World & B2B2C Vendor"]
    C -->|"Butuh Kapasitas Video/Keluarga Rutin"| E["MemoryVerse Plus (Recurring Revenue)"]
    C -->|"Ingin Bentuk Fisik"| F["Kartu NFC / Frame QR Fisik (Upsell)"]
```

#### Pilar 1: Freemium ("Starter Island" — Akuisisi & Viralitas)
- **Harga:** **Rp 0 (Gratis Selamanya)**
- **Isi:** 1 Map Dasar (*Cozy Mini Room*), maksimal 15 slot foto, 2 catatan suara pendek, 1 *Time Capsule* aktif, dan akses *Memory Portal* untuk melihat penghubung dasar.
- **Janji Utama:** *Kenangan yang sudah masuk batas gratis tidak akan dihapus.* Setiap dunia gratis menampilkan lencana kecil elegan di pojok: *"Dibuat di MemoryVerse — Buat Duniamu Gratis"*.

#### Pilar 2: Pay-Per-Milestone / Digital Gift Pass (Sumber Pendapatan Utama & Cepat Balik Modal)
Sekali bayar per pulau/acara spesial (aktif permanen / jaminan hosting jangka panjang tanpa biaya bulanan):
1. **Gift & Celebration Pass (Rp 49.000 – Rp 99.000 / \$4.99 – \$8.99 per pulau)**
   - Cocok untuk: **Kado Ulang Tahun, Wisuda, Valentine, Anniversary, Perpisahan Kantor**.
   - Termasuk: Pilihan map spesial, fitur **Bungkus Kado 3D (*Gift Wrap Mode*)**, tiup lilin interaktif, hingga 50 foto + 10 *voice note*, tanpa watermark iklan.
   - *Posisi Pasar:* Lebih murah dan jauh lebih awet daripada buket bunga atau kue, namun efek harunya luar biasa!
2. **Wedding & Eternal Love World (Rp 249.000 – Rp 499.000 / \$19 – \$39 per acara)**
   - Cocok untuk: **Undangan Pernikahan 3D Interaktif + Museum Perjalanan Cinta**.
   - Termasuk: Rangkaian **Memory Portal** (Pertama Kenal → Pacaran → Lamaran → Hari H), RSVP kehadiran tamu, **3D Wishing Lanterns** (buku tamu lentera terbang), amplop digital (QRIS/Rekening), dan musik romantis custom.

#### Pilar 3: MemoryVerse Plus / Family Vault (Pendapatan Berulang / MRR)
- **Harga:** **Rp 29.000 / bulan** atau **Rp 249.000 / tahun** (\$2.99/bln atau \$24/thn).
- **Target:** Pasangan yang rajin mendokumentasikan hubungan, orang tua baru (*Baby Growth World* dari lahir hingga besar), dan kolektor jurnal harian.
- **Keuntungan:** Unlimited Pulau & *Memory Portals*, penyimpanan foto HD & klip video pendek, *Shared World* hingga 10 anggota keluarga, dekorasi bulanan eksklusif, serta *Export Backup* penuh kapan saja.

#### Pilar 4: Cozy Asset Microtransactions & Physical Keepsake (Upsell Margin Tinggi)
- **Toko Dekorasi Eceran (Rp 10.000 – Rp 25.000):** Hewan peliharaan 3D (kucing oranye tidur, anjing corgi), efek cuaca (hujan salju, kelopak sakura gugur), gramofon lagu khusus.
- **Physical Keepsake Add-on (Rp 59.000 – Rp 129.000):** Cetak **Gantungan Kunci Akrilik Miniatur / Kartu Pos Kayu ber-chip NFC & QR Code**. Saat ditempelkan ke HP penerima kado, dunia 3D langsung terbuka otomatis!

#### Pilar 5: B2B2C Partnership (Skala Besar)
- **Sekolah & Kampus (3D Yearbook / Buku Tahunan Angkatan):** Satu angkatan SMA mempunyai pulau sekolah bersama berisi lorong kelas, foto tiap siswa, dan *Time Capsule* angkatan yang baru terbuka 5 tahun setelah lulus. Dijual lewat panitia buku tahunan / EO sekolah.
- **Vendor Wedding Organizer (WO) & Studio Foto:** Paket *bundling* dengan fotografer *pre-wedding* atau *self-photo studio* dengan sistem komisi afiliasi 20–30%.

---

## 3. Fitur Utama & Fitur Menjual Tambahan (Killer Features)

### A. Tiga Fitur Inti (Core Pillars)

#### 1. Memory Portal (Gerbang Antar-Babak Kehidupan)
- **Cara Kerja:** Di tepi setiap pulau terdapat gerbang tematik (pintu kayu berlumut bunga, halte kereta mungil ala dongeng, atau cermin cahaya). Saat pengguna menyentuh/memasuki portal, kamera meluncur lembut melewati terowongan awan pastel singkat menuju periode kehidupan berikutnya (misal: dari *Masa Kuliah* langsung menembus ke *Pulau Pernikahan*).
- **Nilai Jual:** Menciptakan **Alur Hidup Utuh (*Life Timeline*)**, bukan sekadar potongan halaman yang terpisah-pisah.

#### 2. Time Capsule (Kapsul Waktu Rahasia)
- **Cara Kerja:** Objek 3D khusus di pulau (peti kayu bergembok emas, botol surat di tepi pantai, atau kotak pos bintang) tempat menyimpan foto, video pesan masa depan, rekaman suara, dan surat tertutup.
- **Mekanisme Kunci:**
  - Kreator menentukan **Tanggal & Jam Pembukaan** (misal: *Ulang Tahun ke-30*, *Anniversary ke-5*, atau *Hari Kelulusan*).
  - Selama belum waktunya, objek menampilkan gembok berkilau dengan **Hitung Mundur Real-Time** (Hari : Jam : Menit) dan bergetar pelan jika diketuk (*"Sstt... rahasia ini baru terbuka dalam 142 hari lagi!"*).
  - Saat waktu tiba, sistem otomatis mengirim **Email / Notifikasi WhatsApp** ke pengirim & penerima untuk membuka peti bersama dengan animasi selebrasi konfeti/cahaya hangat.

#### 3. Shared World (Dunia Bersama Kolaboratif)
- **Cara Kerja:** Dua orang atau lebih (pasangan, geng sahabat, keluarga inti) mengelola satu pulau yang sama.
- **Mode Kolaborasi:**
  - **Asinkron Mudah:** Setiap anggota memiliki kuota menaruh bingkai foto, menempelkan catatan warna-warni, atau menanam bunga kenangan baru. Setiap item menampilkan avatar kecil pembuatnya (*"Ditambahkan oleh Dinda — 14 Feb"*).
  - **Live Cozy Presence (Real-time Ringan):** Jika dua orang membuka pulau di waktu bersamaan, mereka bisa melihat karakter imut (*chibi spirit/avatar*) pasangannya sedang berada di dekat foto yang mana, serta mengirim reaksi cepat (hati melayang, lambaian tangan, senyum).

---

### B. Fitur Menjual Tambahan (High-Converting Differentiators)

#### 4. Guided Cinematic Story Mode ("Putar Cerita Otomatis" — Satu Klik!)
Banyak orang ingin menikmati kenangan sambil bersantai tanpa harus menggerakkan kamera. Dengan satu klik tombol **▶ Putar Cerita**, kamera 3D bergerak otomatis secara sinematik mengunjungi foto demi foto secara berurutan, menampilkan teks cerita seperti *subtitle* film hangat, diiringi alunan musik latar.

#### 5. Voice-Attached Memories (Suara di Balik Kenangan)
Pengguna bisa merekam suara langsung dari mikrofon HP selama 15–60 detik dan menempelkannya pada foto polaroid, boneka, atau kaset pita 3D di meja. Mendengar suara tawa atau pesan tulus orang tersayang saat mengklik benda 3D memberikan dampak emosional **10x lebih kuat** dibanding teks saja.

#### 6. Gift Wrap & Interactive Ceremony (Mode Kejutan Kado)
- Saat pulau dikirim sebagai hadiah, penerima pertama kali melihat **Kotak Kado 3D Berpita** yang bergoyang lucu di layar.
- Penerima mengetuk pita → kotak terbuka mekar menjadi pulau diorama (*pop-up book animation*)!
- Untuk map Ulang Tahun: ada **Kue dengan Lilin Menyala** — penerima bisa mengetuk (atau meniup lewat sensor mikrofon HP opsional) untuk mematikan api lilin sebelum membaca ucapan selamat!

#### 7. 3D Guestbook: Wishing Lanterns & Sticky Notes (Buku Tamu Hidup)
Tamu yang datang lewat link undangan (tanpa perlu buat akun rumit) bisa meninggalkan pesan yang berubah menjadi objek 3D nyata di pulau pemilik: **Lentera Terbang di langit malam**, **Surat di Kotak Pos**, atau **Bunga yang Tumbuh di Taman**.

#### 8. 1-Click TikTok / IG Reels Video Exporter
Tombol **"Jadikan Video Story"** yang merekam pergerakan kamera sinematik pulau pengguna selama 15 detik lengkap dengan bingkai estetik dan nama pulau, siap diunduh dan diunggah ke Instagram Story / Reels / TikTok. Fitur ini mengubah setiap pengguna menjadi pemasar gratis!

#### 9. Smart Auto-Decorator (AI Penata Otomatis)
Untuk pengguna yang sibuk atau tidak percaya diri menata dekorasi: cukup unggah 5–15 foto sekaligus, beri judul acara, dan sistem otomatis menaruh seluruh foto ke bingkai-bingkai terbaik di pulau secara proporsional dalam 3 detik!

---

## 4. Desain UX "Anti-Bingung" untuk Orang Awam

> [!IMPORTANT]
> **Prinsip Emas UX MemoryVerse:** *"Jika seorang Ibu berusia 55 tahun yang baru menerima link di WhatsApp bisa menikmati seluruh isi dunia dalam 10 detik tanpa bertanya 'ini pencet apa?', maka desain kita berhasil."*

Kesalahan terbesar website 3D pada umumnya adalah memaksa orang awam menggunakan kontrol game PC (`WASD` + rotasi kamera bebas 360°) dan editor koordinat `X/Y/Z`. Di MemoryVerse, semua kerumitan 3D disembunyikan di balik interaksi sekelas aplikasi foto biasa.

### 1. Pengalaman Penonton / Penerima Link (Zero-Friction Viewing)
- **Tanpa Login & Cepat Terbuka:** Klik link di WhatsApp → muncul halaman sampul bergaya kartu undangan kertas hangat dengan tombol jelas: **`Buka Dunia Kenangan`** (sekaligus mengaktifkan izin pemutaran audio browser secara alami).
- **Navigasi Utama Pakai Tombol `Sebelumnya` & `Selanjutnya` (Slide-Style 3D):**
  - Bagian bawah layar selalu menampilkan bilah pemutar cerita yang bersih: **`[ Sebelumnya ]`** — **`[ Putar Cerita ]`** — **`[ Selanjutnya ]`** beserta penanda halaman `Kenangan 3 dari 12`.
  - Orang awam tidak perlu memutar kamera manual sama sekali jika tidak mau! Cukup tekan **Selanjutnya**, kamera otomatis terbang halus ke bingkai foto berikutnya.
- **Interaksi Sentuh Satu Jari (Bagi yang Ingin Eksplorasi):**
  - Geser 1 jari = memutar sudut pandang diorama dengan batas sudut aman (kamera **dikunci agar tidak pernah tembus tembok, tidak bisa masuk ke bawah tanah, dan tidak bikin pusing**).
  - Setiap benda yang menyimpan foto/surat memiliki **pendar cahaya hangat halus dan pin penanda SVG custom bergaya ilustrasi buku cerita** (ikon bingkai foto, amplop surat, kaset suara, atau gembok kapsul waktu — *tanpa memakai emoji sistem OS*) sehingga orang langsung tahu mana yang bisa diketuk.
- **Kartu Baca 2D yang Jelas (3D-to-2D Tactile Paper Overlay):**
  - Saat foto di dinding 3D diketuk, layar menampilkan **Kartu Cerita 2D** bertekstur kertas album bersih, huruf besar nyaman dibaca, foto tajam bisa diperbesar, dan pemutar suara bergaya pemutar kaset minimalis. Tidak ada teks penting yang dipaksa dibaca miring di dalam objek 3D!

### 2. Pengalaman Pembuat Dunia (No-Gizmo, "Slot & Sticker" Builder)
Tidak ada sumbu panah merah-hijau-biru ala software 3D! Membangun dunia dibuat semudah mengisi album tempel dalam **3 Langkah Wizard (< 3 Menit)**:

```mermaid
flowchart TD
    S1["Langkah 1: Pilih Tema Pulau\n(Sekolah / Ultah / Pasangan / Nikah)"] --> S2["Langkah 2: Upload Foto & Tulis Cerita\n(Otomatis Masuk ke Bingkai Cantik di Pulau!)"]
    S2 --> S3["Langkah 3: Tambah Sentuhan Spesial\n(Pilih Musik, Kunci Time Capsule, atau Bungkus Kado)"]
    S3 --> S4["Selesai! Salin Link / Bagikan ke WhatsApp"]
```

- **Sistem Hotspot / Slot Bercahaya:** Saat mode edit aktif, bingkai kosong di dinding dan meja menyala lembut dengan tanda **`[ + Tambah Foto ]`**. Klik tanda `+` → pilih foto dari galeri HP → ketik cerita singkat → selesai!
- **Kustomisasi Dekorasi "Klik & Ganti" (Swap Preset, Bukan Geser Bebas Rumit):**
  - Mau ganti warna kamar atau bentuk pohon? Klik pohonnya → muncul pilihan 4 gaya pohon lucu di bawah layar → tap untuk mengganti instan.
  - Mau menaruh dekorasi tambahan (kucing, balon, kue)? Pilih dari laci stiker 3D, lalu ketuk titik lantai/meja yang sudah disediakan (*Snap-to-Spot*), sehingga pulau **mustahil terlihat berantakan atau objek melayang aneh**.

---

## 5. Rincian Struktur Landing Page (High-Converting & Hand-Crafted)

Landing page dirancang seperti membuka **buku cerita pop-up miniatur yang hangat, taktil, dan punya identitas visual sendiri** — jauh dari tampilan landing page startup AI generik.

### Wireframe & Urutan Section Landing Page

#### Section 1: Minimalist Warm Header
- **Kiri:** Wordmark & simbol custom **MemoryVerse** (ilustrasi garis pulau kecil di atas buku terbuka).
- **Tengah:** Navigasi bersih tanpa pemisah simbol klise: `Contoh Dunia`   `Fitur`   `Untuk Acara`   `Harga`
- **Kanan:** `Masuk` serta tombol utama beraksen taktil hangat: **`Buat Dunia Gratis`**

#### Section 2: Hero Section (5-Second Interactive "Aha Moment")
- **Layout:** Komposisi asimetris seimbang — teks rata kiri dengan ruang baca lega (maksimal 60–70 karakter per baris), bersanding langsung dengan **Panggung Diorama 3D Interaktif Live** di atas alas menyerupai meja kayu/kertas buku terbuka (di layar HP, diorama berada tepat di paruh atas agar langsung bisa disentuh).
- **Headline (Tanpa trik satu kata beda warna/miring):** *"Rumah kecil tiga dimensi untuk setiap kenangan yang tak ingin kamu lupakan."*
- **Subheadline:** *"Pilih pulau sesuai babak hidupmu, tempelkan foto, rekaman suara, dan kapsul waktu dalam tiga menit. Bagikan ke orang tersayang lewat satu tautan tanpa aplikasi tambahan."*
- **Dual CTA:**
  - Primary: **`Bangun Pulau Pertamamu`** (tombol *tactile* hangat dengan efek tekan fisik lembut).
  - Secondary: **`Putar Contoh Cerita`**
- **Elemen 3D Interaktif di Hero:**
  - Satu diorama taman/kamar miniatur buatan tangan yang hidup dan langsung bisa diketuk pengunjung pada **3 titik pin ilustrasi custom**:
    1. **Pin Bingkai Polaroid** → membuka lembaran cerita singkat yang terasa ditulis manusia sungguhan.
    2. **Pin Kaset Pita di Meja** → memutar contoh rekaman suara tulus berdurasi 5 detik.
    3. **Pin Peti Kapsul Waktu** → memperlihatkan segel tanggal pembukaan dan hitung mundur waktu.
  - *Tujuan:* Pengunjung awam langsung mengerti cara pakai tanpa membaca penjelasan panjang, sekaligus membuktikan kualitas visual 3D yang rapi dan mulus sejak detik pertama.

#### Section 3: Kutipan Cerita Nyata (Editorial Pull-Quote)
- Alih-alih barisan angka statistik klaim berlebihan ala template SaaS, tampilkan 2–3 kartu pos pendek berisi cerita asli bagaimana pengguna memakai MemoryVerse (misal: hadiah ulang tahun ke-25 pasangan LDR atau album perpisahan teman satu kos).

#### Section 4: Interactive Life-Stage Switcher ("Satu Kehidupan, Banyak Pulau Cerita")
- Penunjuk babak kehidupan berbentuk **tab pembatas buku album (*scrapbook index tabs*)** dengan ikon ilustrasi custom: `Masa Kecil`, `Masa Sekolah`, `Kuliah`, `Pernikahan`, dan `Ulang Tahun`.
- Saat tab dipilih, panggung bergeser mulus menampilkan pulau periode tersebut lengkap dengan suasana pencahayaan sore/malamnya, serta memperlihatkan **Memory Portal** yang menyambungkan satu pulau ke pulau berikutnya.

#### Section 5: Alur Tiga Langkah ("Semudah Mengisi Album Tempel")
- Karena ini benar-benar urutan langkah kerja berurutan, tampilkan dalam 3 langkah visual bersambung layaknya lembar instruksi kerajinan kertas:
  1. **Pilih pulau babak hidupmu** — *"Puluhan diorama hangat siap pakai tanpa perlu menata ruang dari nol."*
  2. **Tempel foto dan rekaman suara** — *"Ketuk bingkai yang menyala dari galeri ponselmu, atau biarkan penata otomatis merapikannya."*
  3. **Bagikan tautan atau segel jadi kado** — *"Terbuka langsung di browser WhatsApp penerima, tanpa unduh aplikasi."*

#### Section 6: Pameran Fitur Inti (Storybook Showcase, Bukan Bento Grid Generik)
- Ditampilkan sebagai **lembaran cerita bergantian (*alternating tactile vignettes*)** yang memberi ruang bagi satu visual utama di tiap fitur:
  - **Panggung 1 — Memory Portal:** Peragaan pintu kayu/stasiun kecil yang membawa pengunjung melintasi masa sekolah menuju hari pernikahan.
  - **Panggung 2 — Time Capsule:** Tampilan peti terkunci dengan prangko tanggal masa depan dan hitung mundur aktif (*"Tulis surat hari ini, baru dapat dibuka pada ulang tahun pernikahan kelima"*).
  - **Panggung 3 — Shared World & Buku Tamu Lentera:** Dua penghuni menaruh kenangan di pulau yang sama, ditemani lentera pesan dari sahabat yang berkunjung.

#### Section 7: Katalog Momen & Kado ("Hadiah yang Tidak Pernah Layu")
- Deretan sampul album tematik berbentuk kartu undangan/kotak suvenir dengan tombol **`Gunakan Pulau Ini`**:
  - **Kado Ulang Tahun & Wisuda** (lengkap dengan kotak kado pembuka dan kue lilin interaktif)
  - **Undangan & Museum Cinta Pernikahan**
  - **Buku Tahunan Satu Kelas / Angkatan Sekolah**
  - **Jurnal Tumbuh Kembang Anak**

#### Section 8: Pilihan Paket yang Jujur & Jernih
- Tiga lembar penawaran bergaya tiket suvenir yang mudah dibandingkan tanpa *gimmick* harga mencolok:
  1. **Starter Island (Gratis Selamanya)** — Untuk mencoba dan menyimpan momen pribadi singkat.
  2. **Celebration & Wedding Pass (Sekali Bayar)** — Pilihan utama untuk kado ulang tahun, wisuda, atau pernikahan. Bayar sekali untuk satu acara, kenangan tersimpan abadi.
  3. **MemoryVerse Plus (Langganan Tahunan/Bulanan)** — Untuk pasangan dan keluarga yang terus menambah pulau sepanjang tahun.

#### Section 9: Tanya Jawab Singkat (Bahasa Sehari-hari)
- *"Apakah saya harus mengerti desain 3D?"* — Tidak sama sekali. Bila Anda biasa mengunggah foto di ponsel, Anda langsung bisa memakainya.
- *"Apakah penerima tautan harus mengunduh aplikasi atau membuat akun?"* — Tidak. Tautan langsung terbuka di browser ponsel mereka.
- *"Apakah lancar dibuka di ponsel kelas menengah?"* — Ya, ukuran tiap pulau dioptimasi setara satu foto biasa dan hemat baterai.
- *"Siapa saja yang bisa melihat dunia saya?"* — Anda memegang kendali penuh: hanya pemilik tautan (*unlisted*), dikunci dengan PIN tanggal spesial, atau dibuka untuk umum.

#### Section 10: Penutup Malam Hangat (Quiet Evening Footer)
- Transisi warna lembut ke suasana senja tenang dengan satu ilustrasi lentera hangat dan ajakan penutup yang jujur: *"Simpan cerita hari ini sebelum terlupa. Pulau pertamamu bisa dimulai sekarang tanpa biaya."*
- Tombol aksi: **`Mulai Bangun Duniamu`**

---

## 6. Strategi Bisnis & Marketing (Go-To-Market)

### A. Strategi Akuisisi Organik & Viral (Biaya Iklan Rendah)

1. **Built-in Product Viral Loop (Mesin Pertumbuhan Utama)**
   - Hampir **100% dunia MemoryVerse dibuat untuk ditunjukkan kepada orang lain** (pacar, sahabat, keluarga, grup alumni, tamu undangan nikah).
   - Artinya, setiap 1 kreator secara alami membawa **2 hingga 300 pengunjung baru** (terutama pada kasus ulang tahun grup, buku tahunan sekolah, dan undangan pernikahan).
   - Di akhir tur cerita penerima kado, tampilkan kartu manis yang tidak mengganggu: *"Terharu dengan dunia ini? Balas dengan membuat pulau kenanganmu sendiri dalam 3 menit."*

2. **TikTok, Instagram Reels & YouTube Shorts "Emotional Reaction Content"**
   - Konten dengan tingkat *share* dan *save* tertinggi di media sosial adalah **ide kado unik & video reaksi terharu pasangan/sahabat/orang tua**.
   - Format konten rutin:
     - *POV: Kasih kado ulang tahun pacar LDR pakai pulau 3D isi suara & foto kita dari awal kenal.*
     - *Tutorial 30 detik bikin Time Capsule bareng sahabat SMA yang baru bisa dibuka tahun 2030.*
     - *Undangan nikah biasa ❌ vs Undangan pulau 3D tempat tamu bisa terbangin lentera doa ✅.*

3. **Kampanye Musiman Tahunan (Seasonal Spikes)**
   - **Desember – Januari ("New Year Time Capsule Event"):** Kampanye viral gratis *"Tulis harapan & foto hari ini di Kapsul Waktu 3D, kunci bersama temanmu, dan buka tahun depan!"* — cara ampuh mengumpulkan puluhan ribu email/WhatsApp user baru.
   - **Februari (Valentine):** Bundling *Sweetheart Garden Pass* + mode kotak kado.
   - **Mei – Juli (Musim Kelulusan Sekolah & Wisuda):** Kampanye *Classroom Breeze* & Buku Tahunan Kelas 3D.
   - **Musim Pernikahan:** Promosi paket *Eternal Chapel Wedding World*.

### B. Strategi Kemitraan & Distribusi (B2B2C Channel)
- **Self-Photo Studio & Photobooth:** Ajak kerja sama studio foto hits anak muda. Setiap pelanggan cetak foto strip mendapat QR Code voucher diskon/bonus pulau mini MemoryVerse untuk menyimpan versi digital + rekaman suara sesi foto mereka.
- **Toko Buket Bunga, Hampers & Kado Custom (Shopee/Tokopedia/IG):** Jual **Kartu Ucapan QR/NFC MemoryVerse** secara grosir ke penjual hampers! Penjual hampers senang karena produk fisiknya punya nilai tambah digital modern, dan MemoryVerse mendapat pelanggan baru otomatis dari setiap hampers yang terjual.
- **Afiliasi Kreator & Wedding Organizer:** Komisi 25% untuk setiap *Wedding Pass* atau *Event Pass* yang terjual lewat kode referal kreator/WO.

---

## 7. Arsitektur Teknologi & Optimasi Performa

Pemilihan teknologi difokuskan pada 3 syarat mutlak: **Cepat dimuat di HP menengah ke bawah (< 3 detik)**, **Mudah dikembangkan & dirawat**, dan **Biaya server/storage tetap murah saat user membludak**.

### Tech Stack Utama

| Lapisan | Teknologi yang Dipakai | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Web Framework** | **Next.js (App Router) + React 19 + TypeScript** | SEO kuat untuk landing page & preview link WhatsApp (OpenGraph dinamis per pulau!), routing cepat, arsitektur modern. |
| **3D Engine** | **Three.js + React Three Fiber (`@react-three/fiber`) + `@react-three/drei`** | Deklaratif dengan komponen React, ekosistem matang (`CameraControls`, `Html`, `Instances`, `PerformanceMonitor`). |
| **UI & Animasi 2D** | **Tailwind CSS + Motion (Framer Motion) + Lucide Icons** | Mudah membangun antarmuka *cozy*, sudut membulat lembut, dan animasi kartu surat yang halus (*spring physics*). |
| **State Management** | **Zustand** | Ringan, menjembatani UI 2D (wizard/modal) dengan kanvas 3D tanpa memicu *re-render* berat pada React. |
| **Audio Engine** | **Howler.js** | Stabil di browser mobile (iOS Safari & Android Chrome), mendukung *fade-in/fade-out* musik saat pindah portal & *audio ducking* saat memutar *voice note*. |
| **Backend, DB & Auth** | **Supabase (PostgreSQL + Auth + Realtime)** | Login 1-klik Google / Magic Link (ramah awam), *Row Level Security* untuk privasi, dan WebSocket bawaan untuk fitur *Shared World*. |
| **Media & 3D Storage** | **Cloudflare R2 + Cloudflare CDN** | **Gratis biaya bandwidth keluar (*Zero Egress Fee*)!** Sangat krusial agar tagihan tidak membengkak ketika satu dunia pernikahan dibuka ribuan tamu. |
| **Image & Audio Processing** | **Client-side WebP Compression + WebM/AAC Voice Recorder** | Foto kamera HP (5–10 MB) otomatis dikompresi di browser menjadi WebP tajam berukuran ~150–300 KB sebelum diunggah. |
| **Time Capsule & Notifikasi** | **Supabase Cron / Upstash QStash + Resend (Email) + WhatsApp API** | Penjadwalan pembukaan kapsul waktu otomatis dan aman di sisi server, bukan sekadar disembunyikan di browser. |
| **Payment Gateway** | **Midtrans / Xendit (Indonesia) + Lemon Squeezy / Stripe (Global)** | Mendukung **QRIS**, GoPay, OVO, ShopeePay, dan Virtual Account agar pembelian impulsif Rp 49.000 selesai dalam 15 detik. |

### Rahasia Optimasi 3D Agar Lancar di "HP Kentang" (60 FPS & Hemat Baterai)
1. **Baked Lighting + Unlit/Matcap Materials:** Cahaya matahari hangat dan bayangan lembut kamar **dipanggang (*baked*) langsung ke dalam tekstur di Blender**. Dengan begitu, HP pengguna tidak perlu menghitung bayangan *real-time* yang berat, tetapi visualnya tampak sekelas animasi studio!
2. **Pipeline Kompresi Aset (`@gltf-transform/cli`):**
   - Setiap model map `.glb` dikompresi menggunakan **Meshopt / Draco** untuk geometri dan **WebP / KTX2** (maksimal resolusi atlas 1024px–2048px) untuk tekstur.
   - Target ukuran 1 map pulau utuh: **500 KB – 1.5 MB** saja!
3. **Progressive Texture Loading:** Muat geometri pulau & thumbnail resolusi rendah terlebih dahulu agar dunia terbuka dalam < 2 detik; foto resolusi penuh baru diunduh saat pengguna mengklik bingkai foto tersebut.
4. **On-Demand Rendering & Adaptive DPR:**
   - Gunakan `dpr={[1, 1.5]}` pada layar mobile dan `<PerformanceMonitor>` dari `drei` untuk menurunkan efek partikel otomatis pada perangkat berdaya rendah.
   - Saat pengguna sedang membuka kartu baca 2D (membaca surat/melihat foto), pause animasi 3D di latar belakang agar HP tidak panas.
5. **Dynamic OpenGraph Preview (`next/og`):** Saat link pulau dibagikan ke WhatsApp, muncul kartu preview cantik bertuliskan judul khusus, misalnya: *"✨ Dunia Pernikahan Raka & Nisa — Klik untuk Masuk"* lengkap dengan gambar pulau mereka.

---

## 8. Skema Data Inti & Keamanan Privasi

### Gambaran Entitas Database (PostgreSQL)

```mermaid
erDiagram
    USERS ||--o{ WORLDS : owns
    WORLDS ||--o{ WORLD_COLLABORATORS : shares_with
    WORLDS ||--o{ MEMORY_SLOTS : contains
    WORLDS ||--o{ TIME_CAPSULES : locks
    WORLDS ||--o{ PORTAL_LINKS : connects_from
    WORLDS ||--o{ GUESTBOOK_ITEMS : receives
    USERS ||--o{ TRANSACTIONS : pays

    USERS {
        uuid id PK
        string email
        string display_name
        string avatar_preset
        string plan_tier "free | plus"
    }
    WORLDS {
        uuid id PK
        uuid owner_id FK
        string slug UK "memoryverse.id/w/raka-nisa"
        string title
        string map_template_id "school | wedding | birthday | ..."
        string privacy_mode "public | unlisted | pin_locked"
        string pin_hash "nullable"
        boolean gift_wrap_enabled
        string bgm_track_id
        string pass_type "free | celebration_pass | wedding_pass"
    }
    MEMORY_SLOTS {
        uuid id PK
        uuid world_id FK
        uuid author_id FK
        int slot_index "urutan untuk fitur Putar Cerita"
        string hotspot_id "wall_frame_1 | desk_polaroid_2"
        string title
        text story_caption
        date memory_date
        string image_url
        string voice_note_url
    }
    TIME_CAPSULES {
        uuid id PK
        uuid world_id FK
        timestamp unlock_at "waktu buka rahasia"
        boolean is_unlocked
        string recipient_email
        string recipient_whatsapp
        text secret_letter "HANYA dikirim server jika now >= unlock_at"
        string secret_media_key "Private R2 key, signed saat terbuka"
    }
    PORTAL_LINKS {
        uuid id PK
        uuid source_world_id FK
        uuid target_world_id FK
        string portal_style "wood_door | train_stop | star_arch"
        string label "Menuju Masa Kuliah"
    }
    GUESTBOOK_ITEMS {
        uuid id PK
        uuid world_id FK
        string sender_name
        string message
        string object_style "lantern | flower | postcard"
    }
```

### Keamanan Privasi & Proteksi Time Capsule
- **Proteksi Server-Side untuk Time Capsule:** Isi surat dan file foto di dalam *Time Capsule* **TIDAK PERNAH dikirim ke browser** sebelum tanggal `unlock_at` tercapai. Backend memverifikasi waktu server (`NOW() >= unlock_at`) sebelum menerbitkan *Signed URL* dari Cloudflare R2, sehingga pengguna yang paham teknis pun tidak bisa mengintip isi kapsul lewat *Inspect Element*.
- **3 Lapisan Privasi Dunia:**
  1. **Unlisted Link (Default):** Hanya orang yang diberi link yang tahu keberadaannya (tidak muncul di mesin pencari Google).
  2. **PIN Secret Lock:** Meminta 4–6 digit PIN kenangan (misalnya tanggal jadian) sebelum pintu dunia terbuka.
  3. **Public Showcase:** Opsional bagi kreator yang ingin karyanya tampil di galeri inspirasi publik.

---

## 9. Roadmap Eksekusi Proyek (MVP hingga Scale)

### Fase 1: MVP "Cozy Core & Gifting" (Minggu 1 – 6)
Fokus: Membuktikan orang awam suka, lancar di HP, dan menghasilkan transaksi pertama dari kado digital!
- [ ] Pembuatan **3 Map Pertama** yang paling laku: *Birthday Bakery* (Ulang Tahun), *Sweetheart Garden* (Pasangan/Anniv), dan *Classroom Breeze* (Sekolah/Sahabat).
- [ ] Sistem **3-Step Builder Wizard** (Pilih Map → Isi Slot Foto/Suara → Share Link) + *Guided Cinematic Story Mode* (`Sebelumnya / Selanjutnya / Putar Otomatis`).
- [ ] Fitur **Time Capsule** lengkap dengan validasi server & pengingat email.
- [ ] Fitur **Gift Wrap Mode** (kotak kado pembuka) + proteksi PIN.
- [ ] Landing page interaktif + integrasi pembayaran **QRIS / E-Wallet** untuk *Celebration Pass*.

### Fase 2: Koneksi Kehidupan & Kolaborasi (Minggu 7 – 12)
Fokus: Retensi jangka panjang & efek jaringan (*Network Effect*).
- [ ] Peluncuran **Memory Portal** untuk merangkai beberapa pulau menjadi satu perjalanan hidup utuh.
- [ ] Peluncuran **Shared World** (undang pasangan/sahabat lewat link kolaborator + avatar kehadiran).
- [ ] Fitur **1-Click Video Story Exporter** untuk akselerasi konten viral TikTok/Reels.
- [ ] Paket berlangganan **MemoryVerse Plus**.

### Fase 3: Ekspansi Wedding, Yearbook & Fisik-Digital (Bulan 4 – 6)
Fokus: Tiket harga tinggi (*High-Ticket*) & kemitraan B2B2C.
- [ ] Peluncuran **Eternal Chapel / Wedding World** lengkap dengan RSVP, **3D Wishing Lanterns Guestbook**, dan amplop digital.
- [ ] Paket **3D School Yearbook** untuk satu kelas/angkatan sekolah.
- [ ] Toko mikro-dekorasi 3D (*Cozy Asset Store*) & pemesanan **Gantungan Kunci / Kartu NFC MemoryVerse**.

---

## Rekomendasi Struktur Direktori Awal Proyek

```text
MemoryVerse/
├── public/
│   ├── models/              # File .glb diorama terkompresi (Meshopt + WebP)
│   ├── audio/               # BGM cozy & micro-SFX
│   └── draco/               # Decoder aset ringan jika diperlukan
├── src/
│   ├── app/
│   │   ├── page.tsx         # Landing Page High-Converting + Mini 3D Hero
│   │   ├── create/          # 3-Step Wizard ramah orang awam
│   │   ├── w/[slug]/        # Halaman Viewer Dunia 3D publik/unlisted
│   │   ├── dashboard/       # Koleksi pulau, portal, & Time Capsule milik user
│   │   └── api/             # Endpoint validasi Time Capsule, webhook QRIS, upload R2
│   ├── components/
│   │   ├── canvas/          # Komponen React Three Fiber (Diorama, Portal, Hotspots, CameraRig)
│   │   ├── ui/              # Komponen 2D Cozy (StoryControls, MemoryCardModal, GiftBoxOverlay)
│   │   └── builder/         # Panel Slot Uploader, Voice Recorder, Theme Picker
│   ├── store/
│   │   └── useWorldStore.ts # Zustand store penghubung kamera 3D & UI 2D
│   └── lib/
│       ├── supabase/        # Konfigurasi Auth, DB, Realtime
│       ├── r2/              # Upload & Signed URL Cloudflare R2
│       └── compression/     # Kompresi foto client-side otomatis sebelum upload
└── MEMORYVERSE_PLAN.md      # Dokumen master plan ini
```
