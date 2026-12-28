// Generator QR kode tinggi resolusi untuk setiap meja.
// Jalur: node scripts/generate-qr.js
// Atur env BASE_URL sebelum menjalankan (contoh: https://namamu.github.io/birthday-photobooth)

require('dotenv').config();
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE_URL || 'https://your-domain.com';
const tables = [1, 2, 3, 4, 5, 6, 7, 8];
const dir = path.join(process.cwd(), 'qr');
fs.mkdirSync(dir, { recursive: true });

(async () => {
  for (const t of tables) {
    const url = `${BASE}/booth?table=${t}`;
    const dataUrl = await QRCode.toDataURL(url, { width: 600, margin: 2 });
    const base64 = dataUrl.split(',')[1];
    fs.writeFileSync(path.join(dir, `table-${t}.png`), Buffer.from(base64, 'base64'));
    console.log('Terbuat:', `qr/table-${t}.png`, '->', url);
  }
  console.log('Selesai. Cetak qr/*.png dan tempel di setiap meja.');
})();
