// Validasi format GDRIVE_SERVICE_ACCOUNT di server/.env tanpa menampilkan nilai sensitif.
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', 'server', '.env');
if (!fs.existsSync(envPath)) {
  console.error('GAGAL: server/.env tidak ditemukan.');
  process.exit(1);
}

const raw = fs.readFileSync(envPath, 'utf8');
const lines = raw.split('\n');

let serviceAccountLine = null;
let folderIdLine = null;

for (const line of lines) {
  const trimmed = line.trim();
  if (trimmed.startsWith('GDRIVE_SERVICE_ACCOUNT=')) {
    serviceAccountLine = trimmed;
  }
  if (trimmed.startsWith('GDRIVE_FOLDER_ID=')) {
    folderIdLine = trimmed;
  }
}

if (!serviceAccountLine) {
  console.error('GAGAL: GDRIVE_SERVICE_ACCOUNT tidak ditemukan di server/.env');
  process.exit(1);
}

if (!folderIdLine) {
  console.error('GAGAL: GDRIVE_FOLDER_ID tidak ditemukan di server/.env');
  process.exit(1);
}

const getValue = (line) => line.substring(line.indexOf('=') + 1);

let saValue = getValue(serviceAccountLine).trim();
const folderIdValue = getValue(folderIdLine).trim();

// Terima dua format:
//
// 1. Tanpa kutip di luar:
//    GDRIVE_SERVICE_ACCOUNT={"type":"service_account",...}
//
// 2. Dengan kutip di luar (nilai diapit "..."):
//    GDRIVE_SERVICE_ACCOUNT="{\"type\":\"service_account\",...}"

let saJson;
if (saValue.startsWith('"') && saValue.endsWith('"')) {
  // Hilangkan kutip luar, lalu unescape "\" -> '"' di dalam
  const inner = saValue.slice(1, -1).replace(/\\"/g, '"');
  try {
    saJson = JSON.parse(inner);
  } catch (e) {
    console.error('GAGAL: GDRIVE_SERVICE_ACCOUNT (dalam kutip) bukan JSON valid:', e.message);
    process.exit(1);
  }
} else {
  try {
    saJson = JSON.parse(saValue);
  } catch (e) {
    console.error('GAGAL: GDRIVE_SERVICE_ACCOUNT bukan JSON valid:', e.message);
    process.exit(1);
  }
}

const required = ['type', 'project_id', 'private_key', 'client_email'];
const missing = required.filter((k) => !(k in saJson));
if (missing.length > 0) {
  console.error('GAGAL: JSON service account kurang field:', missing.join(', '));
  process.exit(1);
}

if (saJson.type !== 'service_account') {
  console.error('PERINGATAN: field "type" bukan "service_account" (ditemukan: ' + saJson.type + ')');
}

if (!folderIdValue) {
  console.error('GAGAL: GDRIVE_FOLDER_ID kosong.');
  process.exit(1);
}

console.log('VALID: server/.env format benar.');
console.log('- GDRIVE_SERVICE_ACCOUNT: JSON valid, tipe:', saJson.type, ', email:', saJson.client_email);
console.log('- GDRIVE_FOLDER_ID: terisi (' + folderIdValue.length + ' karakter)');
