import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import multer from 'multer';
import cors from 'cors';
import dotenv from 'dotenv';
import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

dotenv.config();

const app = express();
const http = createServer(app);
const io = new Server(http, { cors: { origin: '*' } });

app.use(cors({ origin: '*' }));
app.use(express.json());

fs.mkdirSync('uploads', { recursive: true });

// Ambil kredensial Google Drive dari env
let credentials = {};
try {
  credentials = JSON.parse(process.env.GDRIVE_SERVICE_ACCOUNT || '{}');
} catch (e) {
  console.error('Invalid GDRIVE_SERVICE_ACCOUNT JSON:', e.message);
}

const auth = new google.auth.GoogleAuth({
  credentials,
  scopes: ['https://www.googleapis.com/auth/drive.file'],
});
const drive = google.drive({ version: 'v3', auth });
const FOLDER_ID = process.env.GDRIVE_FOLDER_ID || null;

io.on('connection', (socket) => {
  console.log('LED client connected:', socket.id);
  socket.on('disconnect', () => console.log('LED client disconnected:', socket.id));
});

const upload = multer({ dest: 'uploads/' });

// Endpoint test koneksi ke Google Drive
app.get('/test-drive', async (req, res) => {
  try {
    // Cek akses folder
    if (!FOLDER_ID) {
      return res.json({ ok: false, error: 'GDRIVE_FOLDER_ID belum diisi' });
    }
    const folder = await drive.files.get({
      fileId: FOLDER_ID,
      fields: 'id,name',
    });
    // Cek email service account
    const authClient = await auth.getClient();
    const email = authClient.credentials.client_email || 'unknown';
    res.json({
      ok: true,
      message: 'Koneksi Google Drive OK',
      folder: folder.data,
      serviceAccountEmail: email,
    });
  } catch (err) {
    console.error('Test drive error:', err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/upload', upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ ok: false, error: 'Tidak ada file yang diupload' });
    }

    const table = req.body.table || '-';
    const filePath = req.file.path;
    const fileMeta = {
      name: `booth_${Date.now()}_${req.file.originalname}`,
      description: `Meja ${table}`,
    };
    if (FOLDER_ID) fileMeta.parents = [FOLDER_ID];

    const media = { mimeType: req.file.mimetype, body: fs.createReadStream(filePath) };
    const file = await drive.files.create({
      requestBody: fileMeta,
      media,
      fields: 'id,webViewLink,webContentLink',
    });

    // Buat file bisa diakses publik
    await drive.permissions.create({
      fileId: file.data.id,
      requestBody: { role: 'reader', type: 'anyone' },
    });

    fs.unlinkSync(filePath);

    const photo = {
      id: file.data.id,
      url: file.data.webContentLink,
      table,
      createdAt: new Date().toISOString(),
    };

    io.emit('photo', photo);
    res.json({ ok: true, photo });
  } catch (err) {
    console.error('Upload error:', err.message);
    res.status(500).json({ ok: false, error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, '0.0.0.0', () => console.log(`Server berjalan di port ${PORT}`));
