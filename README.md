# Birthday Photo Booth

Web aplikasi foto candid untuk meja ulang tahun. Tamu scan QR di meja, ambil foto lewat kamera ponsel, foto langsung terupload ke Google Drive dan muncul di layar LED di depan panggung secara real-time.

Mirip konsep Kululu, tapi sebagai repository GitHub yang bisa kamu commit untuk landing page.

## Struktur

- `landing/` — halaman landing statis + QR tiap meja (deployable ke GitHub Pages)
- `booth/` — halaman kamera tamu (ambil + upload foto)
- `led/` — galeri layar depan panggung (real-time via Socket.IO)
- `server/` — backend Express + Google Drive API + Socket.IO
- `scripts/` — generator QR kode PNG untuk dicetak

## Cara pakai

1. **Google Drive**
   - Buat project di Google Cloud Console, aktifkan **Google Drive API**.
   - Buat **Service Account**, unduh kunci JSON.
   - Buat folder di Google Drive untuk foto, salin `FOLDER_ID` dari URL.

2. **Backend**
   ```bash
   cd server
   cp .env.example .env
   # Edit .env: isi GDRIVE_SERVICE_ACCOUNT (isi JSON kunci) dan GDRIVE_FOLDER_ID
   npm install
   npm start
   ```

3. **Ganti URL server**
   - `booth/script.js`: ganti `https://YOUR_SERVER_URL/upload`
   - `led/index.html`: ganti `https://YOUR_SERVER_URL`
   - Deploy backend (Render, Railway, Fly, VPS, dll.)

4. **QR kode meja (nama bisa diubah)**
   - Edit daftar meja di `landing/index.html` (konstanta `TABLES`) dan `scripts/generate-qr.js` (konstanta `TABLES`). Ganti nama sesuai keinginan (contoh: "Meja 1", "VIP 1", "A1", "Meja Keluarga").
   - Generate file cetak:
     ```bash
     BASE_URL=https://namamu.github.io/birthday-photobooth node scripts/generate-qr.js
     ```
   - Buka `qr/cetak.html`, lalu cetak (Ctrl+P). Setiap kartu berisi QR + nama meja, siap dipotong dan ditempel.
   - Landing page juga generate QR di browser lewat qrcodejs (sudah ada di `landing/index.html`).

5. **Landing page di GitHub Pages**
   - Commit folder `landing/` (dan seluruh repo) ke GitHub.
   - Aktifkan GitHub Pages pada root atau folder `landing/`.
   - Pastikan tautan di QR (`/booth?table=N`) arah ke domain backend booth, bukan Pages (Pages tidak bisa handle POST upload).

## Catatan

- Upload foto diproksi via backend agar tidak ada masalah CORS dengan Google Drive.
- Foto di-share sebagai **public reader** di Drive, lalu link `webContentLink` dikirim ke semua klien layar LED via Socket.IO.
- Kamera meminta izin; gunakan HTTPS di produksi agar kamera back-facing bekerja di ponsel.

## Lisensi

MIT
