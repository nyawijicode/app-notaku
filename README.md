# NotaFlow — SaaS Nota Generator

Starter project React + Google Sheets (via Google Apps Script Web App).

## Isi paket
- `src/`, `index.html`, `public/`: React + Vite + Tailwind, Motion, GSAP, jsPDF.
- `backend/Code.gs`: Google Apps Script API, autentikasi username/password, isolasi data per pengguna, admin, backup/restore, cleanup 30 hari.
- `template/NotaFlow-Spreadsheet-Template.xlsx`: template workbook siap diimpor ke Google Sheets.
- `docs/PRD.md`, `docs/design.md`, `docs/skill.md`: spesifikasi, desain, dan panduan implementasi.

## Mulai cepat
1. Import `template/NotaFlow-Spreadsheet-Template.xlsx` ke Google Drive lalu buka sebagai Google Sheets.
2. Buat akun pertama di sheet `Users`. Isi `username`, `password_hash`, `name`, `role`, `active`.
   - Hash SHA-256 + salt per akun. Untuk kemudahan awal, gunakan helper `makePasswordHash("passwordAnda")` atau `generatePasswordHashForSetup()` dari Apps Script editor.
   - Jadikan akun pemilik `role=admin`; akun lain `role=user`.
3. Buka Extensions → Apps Script pada spreadsheet, tempel `backend/Code.gs`.
4. Jalankan `setup()` sekali (fungsi ini membuat header jika sheet kosong dan tidak menghapus data), lalu deploy → New deployment → Web app. Execute as: Me. Access: Anyone.
5. Salin URL Web App ke `VITE_API_URL` di `.env`.
6. Jalankan frontend:
   ```bash
   npm install
   npm run dev
   ```
7. Deploy frontend ke HTTPS hosting (Vercel/Netlify/Cloudflare Pages). Ubah `siteUrl` di `index.html` dan `public/robots.txt`.

## Keamanan & operasional penting
- Google Sheets bukan database transaksional. Batasi akses spreadsheet hanya untuk admin/operator.
- Web App harus diakses melalui HTTPS. Jangan pernah menaruh password plaintext di sheet.
- Gunakan password unik dan panjang. Script menggunakan SHA-256 + salt per akun; isi kolom `password_hash` dengan format `salt:hash`. Helper `makePasswordHash()` menghasilkan format ini.
- Token sesi disimpan di CacheService (durasi 6 jam). Untuk produksi skala besar, pindahkan autentikasi ke Firebase Auth/Cloud Run dan database yang sesuai.
- Tambahkan akun hanya oleh admin langsung pada sheet `Users`.
- Trigger `setup()` memasang penghapusan harian. Nota dihapus 30 hari setelah `createdAt` (bukan `updatedAt`).
- Menu Laporan menampilkan jumlah nota, total transaksi, rata-rata nilai nota, filter tanggal dan pencarian, serta cetak PDF seluruh nota sesuai filter aktif.
- Backup JSON dapat diunduh. Restore menggabungkan data, deduplikasi berdasarkan `invoiceId`, dan tidak mengubah nota yang sudah ada.
- Hapus otomatis permanen. Backup sebelum 30 hari bila perlu menyimpan arsip.
- Harga layanan Rp25.000 akses penuh selamanya dan konfirmasi pembayaran WhatsApp 081327623942. Ini informasi landing page; pembayaran tidak diproses otomatis.
- SEO tidak dapat menjamin posisi #1 Google. Sitemap, metadata, konten, performa, backlink berkualitas, dan Search Console diperlukan.

## Build
```bash
npm install
npm run build
```

## CI/CD (GitHub + Vercel)
Workflow otomatis tersedia di `.github/workflows/ci-cd.yml` dan konfigurasi Vercel di `vercel.json`:
- **Pull Request ke `main`**: menjalankan `npm ci`, `npm run build`, dan deploy **Preview** ke Vercel.
- **Push ke `main`**: menjalankan `npm ci`, `npm run build`, dan deploy **Production** ke Vercel.

Tambahkan **Repository Secrets** di GitHub (**Settings → Secrets and variables → Actions**):
1. `VERCEL_TOKEN`: buat di Vercel (**Account Settings → Tokens**).
2. `VERCEL_ORG_ID` & `VERCEL_PROJECT_ID`: jalankan `npx vercel link` di folder project, lalu ambil dari file `.vercel/project.json` (`orgId` dan `projectId`).
3. `VITE_API_URL`: URL Web App Google Apps Script (`/exec`). Tambahkan juga `VITE_API_URL` di **Vercel Project Settings → Environment Variables**.
