# MemoryVerse

Platform berbasis web untuk membangun **dunia diorama 3D yang hangat (*cozy & cute*)** guna menyimpan, menceritakan, mengabadikan, dan membagikan kenangan dari setiap babak kehidupan — langsung di browser tanpa perlu mengunduh aplikasi.

Baca dokumen rencana bisnis, strategi produk, UX ramah awam, dan aturan desain lengkap pada **[MEMORYVERSE_PLAN.md](./MEMORYVERSE_PLAN.md)**.

---

## Fitur Utama

- **5 Pulau Babak Kehidupan (Crafted 3D Dioramas):**
  - *Sweetheart Garden* (Pasangan & Perjalanan Cinta)
  - *Birthday Bakery* (Ulang Tahun & Kue Lilin Interaktif)
  - *Classroom Breeze* (Masa Sekolah & Sahabat)
  - *Campus & Career Loft* (Masa Kuliah & Langkah Karier)
  - *Eternal Lawn Chapel* (Lamaran, Pernikahan & Keluarga)
- **Memory Portal:** Gerbang lengkung antar-pulau untuk menyambungkan satu periode hidup ke periode berikutnya.
- **Time Capsule:** Peti kayu bergembok waktu dengan hitung mundur detik nyata; surat rahasia tersegel hingga tanggal pembukaan tercapai.
- **Shared World & Wishing Lanterns:** Kolaborasi mengisi bingkai bersama pasangan/sahabat serta buku tamu lentera doa yang melayang di langit pulau.
- **Zero-Confusion UX untuk Semua Usia:**
  - *3-Step Builder* tanpa sumbu koordinat `X/Y/Z` + *Smart Auto-Decorator* (unggah beberapa foto sekaligus, otomatis tertata).
  - *Guided Story Mode* (`Sebelumnya` / `Putar Cerita Otomatis` / `Selanjutnya`) untuk penonton awam.
  - *Gift Wrap Mode* (kotak kado pembuka berpita), proteksi PIN angka pribadi, perekam suara mikrofon, dan *1-Click Video Story Exporter*.

---

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.

## Pengujian & Pemeriksaan Kualitas

```bash
# Pemeriksaan tipe TypeScript ketat
npm run lint

# Menjalankan unit & edge-case tests (Vitest)
npm test

# Production build
npm run build
```

## Deployment

Repositori ini sudah dikonfigurasi untuk dua jalur deployment:

1. **GitHub Pages (Otomatis via GitHub Actions):**
   - Workflow `.github/workflows/deploy.yml` otomatis menjalankan pengujian, mem-build bundel statis ke `./out`, dan men-deploy setiap push di branch `main`.
   - Aktifkan pada menu GitHub repo: **Settings → Pages → Source: GitHub Actions**.
2. **Vercel (Zero-Config Full Next.js):**
   - Hubungkan langsung repositori `InvasiaId/MemoryVerse` di dashboard Vercel dan klik **Deploy**.
