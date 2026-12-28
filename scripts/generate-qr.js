// Generator QR kode tinggi resolusi untuk setiap meja.
// Jalur: node scripts/generate-qr.js
// Atur env BASE_URL sebelum menjalankan (contoh: https://namamu.github.io/birthday-photobooth)

require('dotenv').config();
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE_URL || 'https://your-domain.com';

// ==== KONFIGURASI MEJA ====
// Ubah nama di sini (contoh: "Meja 1", "VIP 1", "A1", "Meja Keluarga").
// 'id' digunakan di URL booth?table=... dan disimpan ke Google Drive.
const TABLES = [
  { id: '1', name: 'Meja 1' },
  { id: '2', name: 'Meja 2' },
  { id: '3', name: 'Meja 3' },
  { id: '4', name: 'Meja 4' },
  { id: '5', name: 'Meja 5' },
  { id: '6', name: 'Meja 6' },
  { id: '7', name: 'Meja 7' },
  { id: '8', name: 'Meja 8' },
];
// ==========================

const dir = path.join(process.cwd(), 'qr');
fs.mkdirSync(dir, { recursive: true });

(async () => {
  let html = `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><style>
  @page { size: A4; margin: 15mm; }
  body { font-family: system-ui, sans-serif; }
  .sheet { page-break-after: always; }
  .sheet:last-child { page-break-after: auto; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18mm; }
  .card { border: 1px solid #ccc; border-radius: 12px; padding: 10mm; text-align: center; page-break-inside: avoid; }
  .qr { width: 55mm; height: 55mm; margin: 0 auto 6mm; background: #fff; border: 6px solid #fff; border-radius: 8px; }
  h2 { margin: 0 0 4mm; font-size: 16mm; }
  p { margin: 0; font-size: 5mm; color: #555; }
  @media print { body { margin: 0; } }
  </style></head><body>`;

  for (const t of TABLES) {
    const safeId = t.id.replace(/[^a-z0-9_-]/gi, '_');
    const url = `${BASE}/booth?table=${t.id}`;
    const dataUrl = await QRCode.toDataURL(url, { width: 1200, margin: 2 });
    const base64 = dataUrl.split(',')[1];
    fs.writeFileSync(path.join(dir, `table-${safeId}.png`), Buffer.from(base64, 'base64'));
    console.log('Terbuat:', `qr/table-${safeId}.png`, '->', url);

    html += `
      <div class="card">
        <img src="${dataUrl}" class="qr" alt="QR ${t.name}">
        <h2>${t.name}</h2>
        <p>Scan untuk ambil foto</p>
      </div>`;
  }

  html += `</body></html>`;
  fs.writeFileSync(path.join(dir, 'cetak.html'), html);
  console.log('Selesai. Buka qr/cetak.html lalu cetak (Ctrl+P) untuk cetak QR dengan nama meja.');
})();
