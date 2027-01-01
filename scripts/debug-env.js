// Debug: inspect first characters of GDRIVE_SERVICE_ACCOUNT value (no secrets revealed).
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', 'server', '.env');
const raw = fs.readFileSync(envPath, 'utf8');
const lines = raw.split('\n');

let saValue = null;
for (const line of lines) {
  const trimmed = line.trim();
  if (trimmed.startsWith('GDRIVE_SERVICE_ACCOUNT=')) {
    saValue = trimmed.substring(trimmed.indexOf('=') + 1).trim();
    break;
  }
}

if (!saValue) {
  console.error('GDRIVE_SERVICE_ACCOUNT tidak ditemukan.');
  process.exit(1);
}

console.log('Panjang nilai:', saValue.length);
console.log('5 char kode awal:', saValue.slice(0, 5).split('').map((c) => c.charCodeAt(0) + ':' + c));
console.log('Awalan dengan {?:', saValue.startsWith('{'));
console.log('Akhir dengan }?:', saValue.endsWith('}'));

// Coba parse dan tangkap posisi error
try {
  JSON.parse(saValue);
  console.log('JSON.parse: BERHASIL');
} catch (e) {
  console.log('JSON.parse GAGAL:', e.message);
}

// Cek newline literal di dalam nilai (harusnya \n escape, bukan enter sebenarnya)
const newlineCount = (saValue.match(/\n/g) || []).length;
console.log('Jumlah newline literal dalam nilai:', newlineCount);
if (newlineCount > 0) {
  console.log('CATATAN: private_key mengandung newline aktual. Harus diganti menjadi \\n (backslash-n) agar valid JSON.');
}
