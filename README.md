# Tekno-Finance — Aplikasi PWA Manajemen Keuangan Pribadi (Rupiah)

Aplikasi web progresif (**PWA**) berbasis **React + TypeScript + Vite + Tailwind CSS** dengan tema dominan **Biru** dan format mata uang **Rupiah (`Rp`)**. Dirancang dengan tampilan *mobile-first* agar terasa seperti aplikasi HP asli dan bisa langsung di-install ke layar utama (*Add to Home Screen*).

---

## Fitur Utama

1. **Onboarding Ramah Pengguna Baru**: Pilihan mulai dengan **Data Contoh** (langsung lihat simulasi grafik & transaksi) atau **Mulai dari Kosong (`Rp 0`)**.
2. **Beranda (Dashboard)**:
   - Ringkasan total saldo semua dompet + tombol **Sensor Saldo** (ikon mata).
   - Ringkasan pemasukan & pengeluaran bulan ini.
   - **Multi-Dompet**: Rekening Bank, E-Wallet/QRIS, dan Tunai (bisa tambah dompet baru).
   - Aksi cepat: Catat Pengeluaran, Pemasukan, Transfer Antar Dompet, dan Investasi.
3. **Catat Transaksi Cepat (`+` di Tengah Navigasi)**:
   - Format Rupiah otomatis saat mengetik + tombol nominal cepat (`+25rb`, `+50rb`, `+100rb`, dll.).
   - Mendukung edit & hapus transaksi (saldo dompet otomatis menyesuaikan).
4. **Riwayat Transaksi**: Pencarian, filter (*Semua / Pemasukan / Pengeluaran / Transfer*), pengelompokan per tanggal, dan **Export ke CSV/Excel**.
5. **Analitik Pengeluaran**: Grafik batang interaktif (*Mingguan / Bulanan / Tahunan*) dan rincian kategori teratas.
6. **Anggaran Bulanan (Budget)**: Batas anggaran bulanan, grafik donat distribusi pengeluaran, batas per kategori, dan tips keuangan otomatis.
7. **Target Tabungan (Goals)**: Buat target tabungan (Dana Darurat, Liburan, Gadget, DP Rumah, dll.) + fitur **+ Nabung** langsung dari dompet.
8. **Portofolio Aset / Investasi**: Catat & pantau aset (Reksa Dana, Saham, Emas, Deposito, Kripto) dengan grafik pertumbuhan.
9. **Profil & Skor Kesehatan Finansial**: Indikator skor kesehatan keuangan (`0–99%`), **Mode Gelap (Dark Mode)**, **Backup & Restore JSON**, dan **Export CSV**.

---

## Cara Menjalankan di Komputer Lokal

Pastikan **Node.js** (v18 atau lebih baru) sudah terpasang.

1. Buka terminal di folder proyek `Tekno-Finance`, lalu install dependensi:
   ```bash
   npm install
   ```
   *(Catatan Windows PowerShell: jika muncul error `ExecutionPolicy` pada `npm`, jalankan `npm.cmd install`)*

2. Jalankan mode development:
   ```bash
   npm run dev
   ```
   Buka alamat yang muncul di browser (biasanya `http://localhost:5173`).

3. Untuk mengetes build produksi & fitur PWA:
   ```bash
   npm run build
   npm run preview
   ```

---

## Cara Deploy ke Vercel (Gratis & 1 Link untuk Semua Pembeli)

Proyek ini sudah dilengkapi `vercel.json` dan `vite-plugin-pwa`, jadi siap langsung di-deploy:

### Cara Paling Mudah (Via GitHub + Vercel)
1. Upload folder `Tekno-Finance` ke repository **GitHub** kamu.
2. Buka [vercel.com](https://vercel.com), login, lalu klik **Add New → Project**.
3. Pilih repository `Tekno-Finance`:
   - **Framework Preset**: `Vite` (otomatis terdeteksi)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Klik **Deploy**. Dalam ~1 menit aplikasi langsung online dengan HTTPS dan siap di-install sebagai PWA di Android/iOS/Desktop!

### Atau Via Vercel CLI
```bash
npm i -g vercel
vercel --prod
```

---

## Cara Menghubungkan ke PostgreSQL (Supabase Auth + Cloud Sync)

Aplikasi ini sudah dilengkapi halaman **Masuk / Daftar Akun** (`src/pages/AuthPage.tsx`), **Log Out** di Profil, dan sinkronisasi otomatis ke PostgreSQL (`src/services/supabaseSync.ts`).

Jika `.env.local` belum diisi, pengguna tetap bisa masuk lewat tombol **Masuk Mode Lokal (Tanpa Akun)**.

Untuk mengaktifkan **Login & Cloud Sync** (agar 1 link Vercel bisa dipakai ribuan pembeli dengan akun masing-masing):

1. Buat project gratis di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** di dashboard Supabase, lalu copy-paste dan jalankan seluruh isi file **`supabase/schema.sql`** (sudah termasuk tabel `profiles`, `wallets`, `transactions`, `category_budgets`, `goals`, `investments`, dan aturan keamanan **Row Level Security / RLS**).
3. Salin `.env.example` menjadi `.env.local` (untuk lokal) dan isi:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
4. Jika deploy ke **Vercel**, masukkan 2 variabel yang sama (`VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`) di menu **Project Settings → Environment Variables** Vercel, lalu redeploy.

---

## Struktur Folder Utama

- `public/icons/` — Ikon PWA (`icon-192.png`, `icon-512.png`, `logo.svg`)
- `supabase/schema.sql` — Skema PostgreSQL + RLS siap pakai untuk Supabase
- `src/context/FinanceContext.tsx` — Pengelola seluruh state & kalkulasi saldo/skor
- `src/services/storage.ts` — Adapter penyimpanan data (lokal / siap diganti ke cloud)
- `src/pages/` — Halaman Onboarding, Beranda, Transaksi, Analitik, Anggaran, Target, Investasi, Profil
- `src/components/` — Navigasi bawah, Grafik SVG, Modal Catat Transaksi
- `vercel.json` — Konfigurasi routing SPA & header PWA untuk Vercel
