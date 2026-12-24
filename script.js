const STORAGE_KEY = 'agritrace_logs_v1';
let logs = [];

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) logs = JSON.parse(saved);
} catch (err) {
  logs = [];
}

function openTab(id) {
  document.querySelectorAll('.tab').forEach(el => el.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) target.classList.add('active');
}

function startVoice() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const status = document.getElementById('voiceStatus');
  if (!SpeechRec) {
    alert('Trình duyệt chưa hỗ trợ ghi âm trực tiếp (hãy dùng Chrome/Edge hoặc gõ tay vào ô).');
    return;
  }

  const recognition = new SpeechRec();
  recognition.lang = 'vi-VN';
  status.innerText = 'Đang nghe...';
  recognition.start();

  recognition.onresult = (e) => {
    const text = e.results[0][0].transcript;
    document.getElementById('voiceText').value = text;
    status.innerText = '✅ Đã nhận diện!';
  };

  recognition.onerror = () => {
    status.innerText = '❌ Lỗi mic, thử lại hoặc gõ tay nhé.';
  };
}

function saveLog() {
  const input = document.getElementById('voiceText');
  const text = input.value.trim();
  if (!text) return;

  const time = new Date().toLocaleString('vi-VN');
  logs.unshift({ time, text });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  input.value = '';
  document.getElementById('voiceStatus').innerText = '💾 Đã lưu!';
  renderLogs();
}

function clearLogs() {
  if (!confirm('Xóa toàn bộ nhật ký đã lưu trên trình duyệt này?')) return;
  logs = [];
  localStorage.removeItem(STORAGE_KEY);
  renderLogs();
}

function renderLogs() {
  const list = document.getElementById('logList');
  if (!list) return;

  list.innerHTML = '';
  const heading = document.createElement('h3');
  heading.style.margin = '0 0 10px 0';
  heading.textContent = 'Nhật ký đã ghi:';
  list.appendChild(heading);

  if (logs.length === 0) {
    const empty = document.createElement('p');
    empty.style.color = '#6b7280';
    empty.style.fontStyle = 'italic';
    empty.textContent = 'Chưa có bản ghi nào.';
    list.appendChild(empty);
    return;
  }

  logs.forEach(item => {
    const row = document.createElement('div');
    row.className = 'log-item';

    const timeEl = document.createElement('b');
    timeEl.textContent = item.time + ': ';

    const textEl = document.createTextNode(item.text);
    row.appendChild(timeEl);
    row.appendChild(textEl);
    list.appendChild(row);
  });
}

document.addEventListener('DOMContentLoaded', renderLogs);
