// Ganti URL ini dengan alamat server backend kamu (contoh: https://booth-server.onrender.com)
const API = 'https://birthday-photobooth.fly.dev/upload';

const params = new URLSearchParams(location.search);
const table = params.get('table') || '-';
document.getElementById('tableNo').textContent = table;

const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const snap = document.getElementById('snap');
const retake = document.getElementById('retake');
const uploadBtn = document.getElementById('upload');
const preview = document.getElementById('preview');
const photoImg = document.getElementById('photoImg');
const status = document.getElementById('status');

let blob = null;

async function startCam() {
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
  } catch (e) {
    stream = await navigator.mediaDevices.getUserMedia({ video: true });
  }
  video.srcObject = stream;
}

snap.onclick = () => {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  video.classList.add('hidden');
  canvas.classList.remove('hidden');
  photoImg.src = canvas.toDataURL('image/jpeg');
  canvas.toBlob((b) => { blob = b; }, 'image/jpeg', 0.9);
  preview.classList.remove('hidden');
  snap.classList.add('hidden');
  retake.classList.remove('hidden');
  uploadBtn.classList.remove('hidden');
  status.textContent = 'Siap upload.';
};

retake.onclick = () => {
  video.classList.remove('hidden');
  canvas.classList.add('hidden');
  preview.classList.add('hidden');
  snap.classList.remove('hidden');
  retake.classList.add('hidden');
  uploadBtn.classList.add('hidden');
  status.textContent = '';
  blob = null;
};

uploadBtn.onclick = async () => {
  if (!blob) return;
  uploadBtn.disabled = true;
  status.textContent = 'Mengupload...';
  const fd = new FormData();
  fd.append('photo', blob, `meja${table}_${Date.now()}.jpg`);
  fd.append('table', table);
  try {
    const r = await fetch(API, { method: 'POST', body: fd });
    const j = await r.json();
    if (j.ok) {
      status.textContent = 'Terkirim! Foto ada di Google Drive dan layar depan panggung.';
      status.style.color = '#0f0';
    } else {
      throw new Error(j.error || 'gagal upload');
    }
  } catch (e) {
    status.textContent = 'Gagal: ' + e.message;
    status.style.color = '#f66';
    uploadBtn.disabled = false;
  }
};

startCam().catch((err) => {
  status.textContent = 'Kamera tidak tersedia: ' + err.message;
  status.style.color = '#f66';
  snap.disabled = true;
});
