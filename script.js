const STORAGE_KEY = 'agritrace_ledger_v3';
const LOT_KEY = 'agritrace_lot_v3';
const INIT_FLAG = 'agritrace_seeded_v3';
const BACKUP_KEY = 'agritrace_tamper_backup_v3';
const PLANT_SAMPLES_KEY = 'agritrace_plant_samples_v3';
const GENESIS_HASH = '0'.repeat(64);

const AREA_TYPES = {
  large: { label: 'Công tầm lớn (1.296 m²)', short: 'công lớn', m2: 1296 },
  small: { label: 'Công tầm nhỏ (1.000 m²)', short: 'công nhỏ', m2: 1000 }
};

/*
 * DANH MỤC ĐA CÂY TRỒNG AN GIANG & ĐBSCL
 * Dùng chung cho Tab 1 (Nhật ký AI), Tab 2 (Camera nhận diện đa cây) & Tab 4 (Hộ chiếu xanh).
 */
const CROP_CATALOG = [
  { group: 'Lúa gạo & Nếp', name: 'Lúa ST25', keywords: ['st25', 'st 25', 'lúa st25', 'lua st25'] },
  { group: 'Lúa gạo & Nếp', name: 'Lúa ST24', keywords: ['st24', 'st 24', 'lúa st24', 'lua st24'] },
  { group: 'Lúa gạo & Nếp', name: 'Lúa OM18', keywords: ['om18', 'om 18', 'lúa om18', 'lua om18'] },
  { group: 'Lúa gạo & Nếp', name: 'Lúa OM5451', keywords: ['om5451', 'om 5451'] },
  { group: 'Lúa gạo & Nếp', name: 'Lúa Đài Thơm 8', keywords: ['đài thơm 8', 'dai thom 8', 'dt8'] },
  { group: 'Lúa gạo & Nếp', name: 'Lúa IR50404', keywords: ['ir50404', 'ir 50404', '50404'] },
  { group: 'Lúa gạo & Nếp', name: 'Nếp An Giang', keywords: ['nếp an giang', 'nep an giang', 'lúa nếp', 'lua nep', 'nếp'] },

  { group: 'Cây ăn trái', name: 'Xoài cát Hòa Lộc', keywords: ['xoài cát hòa lộc', 'xoai cat hoa loc', 'xoài cát', 'xoài keo', 'xoài', 'xoai'] },
  { group: 'Cây ăn trái', name: 'Bưởi da xanh', keywords: ['bưởi da xanh', 'buoi da xanh', 'bưởi', 'buoi'] },
  { group: 'Cây ăn trái', name: 'Sầu riêng Ri6', keywords: ['sầu riêng ri6', 'sau rieng ri6', 'sầu riêng', 'sau rieng'] },
  { group: 'Cây ăn trái', name: 'Mít Thái', keywords: ['mít thái', 'mit thai', 'mít', 'mit'] },
  { group: 'Cây ăn trái', name: 'Thanh long', keywords: ['thanh long'] },
  { group: 'Cây ăn trái', name: 'Chôm chôm', keywords: ['chôm chôm', 'chom chom'] },
  { group: 'Cây ăn trái', name: 'Nhãn', keywords: ['nhãn xuồng', 'nhan xuong', 'nhãn idor', 'nhãn', 'nhan'] },
  { group: 'Cây ăn trái', name: 'Chuối', keywords: ['chuối', 'chuoi'] },
  { group: 'Cây ăn trái', name: 'Dừa', keywords: ['dừa xiêm', 'dua xiem', 'dừa', 'dua'] },

  { group: 'Rau màu & Hoa màu', name: 'Ớt', keywords: ['ớt chỉ thiên', 'ớt hiểm', 'ớt sừng', 'ớt', 'ot'] },
  { group: 'Rau màu & Hoa màu', name: 'Cà chua', keywords: ['cà chua', 'ca chua'] },
  { group: 'Rau màu & Hoa màu', name: 'Dưa leo', keywords: ['dưa leo', 'dua leo'] },
  { group: 'Rau màu & Hoa màu', name: 'Dưa hấu', keywords: ['dưa hấu', 'dua hau'] },
  { group: 'Rau màu & Hoa màu', name: 'Bắp (Ngô)', keywords: ['bắp nếp', 'bắp', 'ngô', 'bap'] },
  { group: 'Rau màu & Hoa màu', name: 'Rau cải xanh', keywords: ['cải xanh', 'rau cải', 'rau màu', 'rau muống', 'rau'] },
  { group: 'Rau màu & Hoa màu', name: 'Đậu phộng', keywords: ['đậu phộng', 'dau phong', 'lạc'] },
  { group: 'Rau màu & Hoa màu', name: 'Sen', keywords: ['cây sen', 'hoa sen', 'gương sen', 'sen'] }
];

/*
 * BẢNG HỆ SỐ PHÁT THẢI MINH HỌA (kg CO2e)
 * Lưu ý quan trọng: Trước khi nộp báo cáo chính thức, hãy kiểm tra và thay thế bằng
 * hệ số từ nguồn tài liệu chính thức (IPCC, nghiên cứu AWD, hướng dẫn nông nghiệp).
 */
const ACTION_DEFS = {
  land_prep:           { label: 'Làm đất / Cày xới',               mode: 'm2',   actual: 0.012, trad: 0.015, defaultUnit: 'công' },
  sowing:              { label: 'Gieo sạ / Xuống giống',           mode: 'unit', actual: 0.15,  trad: 0.18,  defaultUnit: 'kg'   },
  fertilizer_organic:  { label: 'Bón phân hữu cơ',                 mode: 'unit', actual: 0.25,  trad: 0.80,  defaultUnit: 'kg'   },
  fertilizer_chemical: { label: 'Bón phân hóa học',                mode: 'unit', actual: 2.10,  trad: 2.10,  defaultUnit: 'kg'   },
  water_awd:           { label: 'Tưới ngập - khô xen kẽ (AWD)',    mode: 'm2',   actual: 0.015, trad: 0.045, defaultUnit: 'công' },
  irrigation_drip:     { label: 'Tưới nhỏ giọt / Tiết kiệm nước',  mode: 'm2',   actual: 0.008, trad: 0.025, defaultUnit: 'công' },
  pesticide_bio:       { label: 'Phun chế phẩm sinh học',          mode: 'unit', actual: 0.45,  trad: 1.80,  defaultUnit: 'lít'  },
  pesticide_chemical:  { label: 'Phun thuốc BVTV hóa học',         mode: 'unit', actual: 3.60,  trad: 3.60,  defaultUnit: 'lít'  },
  harvest:             { label: 'Thu hoạch',                       mode: 'm2',   actual: 0.018, trad: 0.020, defaultUnit: 'công' },
  other:               { label: 'Hoạt động khác',                  mode: 'unit', actual: 1.00,  trad: 1.00,  defaultUnit: 'lần'  }
};

const MATERIAL_PATTERNS = [
  ['phân hữu cơ vi sinh', 'Phân hữu cơ vi sinh'],
  ['phan huu co vi sinh', 'Phân hữu cơ vi sinh'],
  ['phân hữu cơ', 'Phân hữu cơ'],
  ['phan huu co', 'Phân hữu cơ'],
  ['phân chuồng', 'Phân chuồng ủ hoai'],
  ['phân urê', 'Phân urê'],
  ['phan ure', 'Phân urê'],
  ['urê', 'Phân urê'],
  ['ure', 'Phân urê'],
  ['phân đạm', 'Phân đạm'],
  ['phân npk', 'Phân NPK'],
  ['npk', 'Phân NPK'],
  ['phân dap', 'Phân DAP'],
  ['dap', 'Phân DAP'],
  ['phân kali', 'Phân kali'],
  ['kali', 'Phân kali'],
  ['chế phẩm sinh học', 'Chế phẩm sinh học'],
  ['che pham sinh hoc', 'Chế phẩm sinh học'],
  ['tưới nhỏ giọt', 'Hệ thống tưới nhỏ giọt'],
  ['tuoi nho giot', 'Hệ thống tưới nhỏ giọt'],
  ['thuốc đạo ôn', 'Thuốc trị đạo ôn'],
  ['đạo ôn', 'Thuốc trị đạo ôn'],
  ['thuốc rầy', 'Thuốc trị rầy nâu'],
  ['rầy nâu', 'Thuốc trị rầy nâu'],
  ['thuốc trừ sâu', 'Thuốc trừ sâu'],
  ['thuốc sâu', 'Thuốc trừ sâu'],
  ['thuốc cỏ', 'Thuốc trừ cỏ'],
  ['thuốc bvtv', 'Thuốc BVTV'],
  ['cây giống', 'Cây giống'],
  ['lúa giống', 'Lúa giống'],
  ['giống', 'Hạt / Cây giống']
];

let lotInfo = {
  code: 'AG-ST25-2026',
  variety: 'Lúa ST25',
  areaCong: 2,
  areaType: 'large'
};

let ledger = [];
let chainState = { valid: true, brokenIndex: -1, details: [] };
let qrParamsFromUrl = null;
let currentPassportUrl = '';

// Biến cho Camera & nhận diện đa cây
let camStream = null;
let camFacing = 'environment';
let camAutoScan = true;
let camScanTimer = null;
let camSourceMode = 'none'; // 'none' | 'video' | 'image'
let plantSamples = []; // [{ label, vec, createdAt }]
let lastDetectedLabel = '';
let isBurstCapturing = false;

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function formatNum(n) {
  return round2(n).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
}

function formatDateVN(dateStr) {
  if (!dateStr) return '—';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return parts[2] + '/' + parts[1] + '/' + parts[0];
}

function shortHash(hash) {
  if (!hash || hash.length < 18) return hash || '—';
  return hash.slice(0, 10) + '...' + hash.slice(-6);
}

function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

function shiftDateISO(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function populateCropSelect(selectId, includeCustom) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  sel.innerHTML = '';

  const groups = [];
  CROP_CATALOG.forEach(item => {
    if (groups.indexOf(item.group) === -1) groups.push(item.group);
  });

  groups.forEach(groupName => {
    const og = document.createElement('optgroup');
    og.label = groupName;
    CROP_CATALOG.filter(x => x.group === groupName).forEach(crop => {
      const opt = document.createElement('option');
      opt.value = crop.name;
      opt.textContent = crop.name;
      og.appendChild(opt);
    });
    sel.appendChild(og);
  });

  if (includeCustom) {
    const customOpt = document.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Cây trồng khác (tự nhập)...';
    sel.appendChild(customOpt);
  }
}

function detectCropFromText(rawText) {
  const lower = rawText.toLowerCase();
  const candidates = [];
  CROP_CATALOG.forEach(crop => {
    crop.keywords.forEach(kw => {
      candidates.push({ kw: kw, name: crop.name });
    });
  });
  candidates.sort((a, b) => b.kw.length - a.kw.length);

  for (let i = 0; i < candidates.length; i++) {
    const kw = candidates[i].kw;
    const isShort = kw.length <= 3;
    if (isShort) {
      const rx = new RegExp('(^|[\\s,.;:!?])' + escapeRegex(kw) + '($|[\\s,.;:!?])', 'i');
      if (rx.test(lower)) return candidates[i].name;
    } else if (lower.indexOf(kw) !== -1) {
      return candidates[i].name;
    }
  }
  return null;
}

function calcCarbon(action, qty, areaM2) {
  const def = ACTION_DEFS[action] || ACTION_DEFS.other;
  if (def.mode === 'm2') {
    const m2 = Math.max(0, Number(areaM2) || 0);
    return { actual: round2(m2 * def.actual), trad: round2(m2 * def.trad) };
  }
  const q = Math.max(0, Number(qty) || 0);
  return { actual: round2(q * def.actual), trad: round2(q * def.trad) };
}

function buildCanonicalPayload(entry) {
  return [
    entry.id,
    entry.date,
    entry.action,
    entry.material,
    Number(entry.quantity),
    entry.unit,
    Number(entry.areaM2),
    entry.variety,
    Number(entry.co2e),
    entry.rawText || '',
    entry.prevHash
  ].join('|');
}

async function sha256Hex(text) {
  if (!(window.crypto && window.crypto.subtle)) {
    throw new Error('Trình duyệt cần mở qua HTTPS (GitHub Pages) hoặc localhost để chạy mã băm SHA-256.');
  }
  const encoder = new TextEncoder();
  const buffer = await window.crypto.subtle.digest('SHA-256', encoder.encode(text));
  const bytes = Array.from(new Uint8Array(buffer));
  return bytes.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function createSignedEntry(fields, prevHash, index) {
  const def = ACTION_DEFS[fields.action] || ACTION_DEFS.other;
  const areaObj = AREA_TYPES[fields.areaType] || AREA_TYPES.large;
  const areaCong = round2(Number(fields.areaCong) || lotInfo.areaCong);
  const areaM2 = Math.round(areaCong * areaObj.m2);
  const quantity = round2(Number(fields.quantity) || 0);
  const carbon = calcCarbon(fields.action, quantity, areaM2);

  const entry = {
    id: fields.id || ('BK-' + String(index + 1).padStart(3, '0') + '-' + Date.now().toString(36).slice(-4)),
    date: fields.date || todayISO(),
    action: ACTION_DEFS[fields.action] ? fields.action : 'other',
    material: (fields.material || def.label).trim(),
    quantity: quantity,
    unit: fields.unit || def.defaultUnit,
    areaCong: areaCong,
    areaType: AREA_TYPES[fields.areaType] ? fields.areaType : 'large',
    areaM2: areaM2,
    variety: (fields.variety || lotInfo.variety).trim(),
    co2e: carbon.actual,
    tradCo2e: carbon.trad,
    rawText: (fields.rawText || '').trim(),
    prevHash: prevHash,
    hash: ''
  };
  entry.hash = await sha256Hex(buildCanonicalPayload(entry));
  return entry;
}

async function verifyChain(entries) {
  const details = [];
  let expectedPrev = GENESIS_HASH;
  let valid = true;
  let brokenIndex = -1;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const linkOk = entry.prevHash === expectedPrev;
    let hashOk = false;
    try {
      const recomputed = await sha256Hex(buildCanonicalPayload(entry));
      hashOk = entry.hash === recomputed;
    } catch (err) {
      hashOk = false;
    }

    const ok = linkOk && hashOk;
    if (!ok && valid) {
      valid = false;
      brokenIndex = i;
    }

    let reason = 'Hợp lệ';
    if (!linkOk && !hashOk) reason = 'Đứt liên kết trước & sai nội dung';
    else if (!linkOk) reason = 'Đứt liên kết với khối trước';
    else if (!hashOk) reason = 'Nội dung bị sửa sau khi băm';

    details.push({ index: i, ok: ok, linkOk: linkOk, hashOk: hashOk, reason: reason });
    expectedPrev = entry.hash;
  }

  return { valid: valid, brokenIndex: brokenIndex, details: details };
}

function saveStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ledger));
    localStorage.setItem(LOT_KEY, JSON.stringify(lotInfo));
  } catch (err) {
    // Bộ nhớ đầy hoặc chế độ riêng tư hạn chế
  }
}

function savePlantSamples() {
  try {
    localStorage.setItem(PLANT_SAMPLES_KEY, JSON.stringify(plantSamples));
  } catch (err) {
    alert('Không lưu thêm được mẫu (bộ nhớ trình duyệt có thể đã đầy).');
  }
}

function loadLotInputs() {
  document.getElementById('lotCode').value = lotInfo.code;
  document.getElementById('lotArea').value = lotInfo.areaCong;
  document.getElementById('lotAreaType').value = lotInfo.areaType;

  const sel = document.getElementById('lotCropSelect');
  const customWrap = document.getElementById('lotCustomCropWrap');
  const customInput = document.getElementById('lotCustomCrop');
  const exists = CROP_CATALOG.some(c => c.name === lotInfo.variety);

  if (exists) {
    sel.value = lotInfo.variety;
    customWrap.hidden = true;
    customInput.value = '';
  } else {
    sel.value = '__custom__';
    customWrap.hidden = false;
    customInput.value = lotInfo.variety;
  }
}

function onLotCropSelectChange() {
  const sel = document.getElementById('lotCropSelect');
  const customWrap = document.getElementById('lotCustomCropWrap');
  if (sel.value === '__custom__') {
    customWrap.hidden = false;
    document.getElementById('lotCustomCrop').focus();
  } else {
    customWrap.hidden = true;
  }
  updateLotInfo();
}

function updateLotInfo() {
  const code = document.getElementById('lotCode').value.trim() || 'AG-ST25-2026';
  const sel = document.getElementById('lotCropSelect').value;
  let variety = sel;
  if (sel === '__custom__') {
    variety = document.getElementById('lotCustomCrop').value.trim() || 'Cây trồng khác';
  }
  const areaCong = Math.max(0.1, parseFloat(document.getElementById('lotArea').value) || 2);
  const areaType = document.getElementById('lotAreaType').value === 'small' ? 'small' : 'large';

  lotInfo = { code: code, variety: variety, areaCong: round2(areaCong), areaType: areaType };
  saveStorage();
  renderAll();
}

async function seedSampleData() {
  lotInfo = { code: 'AG-ST25-2026', variety: 'Lúa ST25', areaCong: 2, areaType: 'large' };
  loadLotInputs();

  const samples = [
    {
      date: shiftDateISO(95),
      action: 'land_prep',
      material: 'Làm đất, cải tạo 2 công tầm lớn',
      quantity: 2,
      unit: 'công',
      areaCong: 2,
      areaType: 'large',
      variety: 'Lúa ST25',
      rawText: 'Làm đất cày xới 2 công tầm lớn chuẩn bị gieo sạ lúa ST25'
    },
    {
      date: shiftDateISO(90),
      action: 'sowing',
      material: 'Lúa giống ST25 xác nhận',
      quantity: 30,
      unit: 'kg',
      areaCong: 2,
      areaType: 'large',
      variety: 'Lúa ST25',
      rawText: 'Gieo sạ hàng 30 kg lúa giống ST25 cho 2 công tầm lớn'
    },
    {
      date: shiftDateISO(72),
      action: 'fertilizer_organic',
      material: 'Phân hữu cơ vi sinh',
      quantity: 40,
      unit: 'kg',
      areaCong: 2,
      areaType: 'large',
      variety: 'Lúa ST25',
      rawText: 'Bón thúc 40 kg phân hữu cơ vi sinh cho 2 công tầm lớn lúa ST25'
    },
    {
      date: shiftDateISO(56),
      action: 'water_awd',
      material: 'Rút nước ngập - khô xen kẽ (AWD)',
      quantity: 2,
      unit: 'công',
      areaCong: 2,
      areaType: 'large',
      variety: 'Lúa ST25',
      rawText: 'Xả nước rút ngập khô xen kẽ AWD 2 công tầm lớn lúa ST25'
    },
    {
      date: shiftDateISO(40),
      action: 'pesticide_bio',
      material: 'Chế phẩm sinh học phòng sâu cuốn lá',
      quantity: 1.5,
      unit: 'lít',
      areaCong: 2,
      areaType: 'large',
      variety: 'Lúa ST25',
      rawText: 'Phun 1,5 lít chế phẩm sinh học cho 2 công tầm lớn'
    },
    {
      date: shiftDateISO(28),
      action: 'fertilizer_chemical',
      material: 'Phân urê (bón đón đòng liều nhẹ)',
      quantity: 10,
      unit: 'kg',
      areaCong: 2,
      areaType: 'large',
      variety: 'Lúa ST25',
      rawText: 'Bón đón đòng 10 kg phân urê cho 2 công tầm lớn'
    },
    {
      date: shiftDateISO(2),
      action: 'harvest',
      material: 'Thu hoạch lúa ST25 bằng máy gặt',
      quantity: 2,
      unit: 'công',
      areaCong: 2,
      areaType: 'large',
      variety: 'Lúa ST25',
      rawText: 'Thu hoạch 2 công tầm lớn lúa ST25 đạt năng suất tốt'
    }
  ];

  const built = [];
  let prev = GENESIS_HASH;
  for (let i = 0; i < samples.length; i++) {
    const entry = await createSignedEntry(samples[i], prev, i);
    built.push(entry);
    prev = entry.hash;
  }

  ledger = built;
  localStorage.removeItem(BACKUP_KEY);
  localStorage.setItem(INIT_FLAG, '1');
  saveStorage();
  await refreshVerificationAndUI();
}

function openTab(tabId) {
  document.querySelectorAll('.tab').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
  });
  const target = document.getElementById(tabId);
  if (target) target.classList.add('active');

  if (tabId !== 'camera' && camStream) {
    stopCamera();
  }
}

/* ========================================================================
 * TAB 1: NHẬT KÝ GIỌNG NÓI & BÓC TÁCH AI
 * ======================================================================== */
function startVoice() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const status = document.getElementById('voiceStatus');
  if (!SpeechRec) {
    status.textContent = 'Trình duyệt không hỗ trợ mic trực tiếp — hãy dùng Chrome/Edge hoặc chọn câu mẫu/gõ tay.';
    return;
  }

  const recognition = new SpeechRec();
  recognition.lang = 'vi-VN';
  status.textContent = 'Đang nghe... hãy đọc câu nhật ký của bạn.';
  recognition.start();

  recognition.onresult = (e) => {
    const text = e.results[0][0].transcript;
    document.getElementById('voiceText').value = text;
    status.textContent = '✅ Đã nhận diện giọng nói — đang bóc tách dữ liệu...';
    parseFromInput();
  };

  recognition.onerror = () => {
    status.textContent = '❌ Không thu được mic. Bạn có thể bấm câu mẫu hoặc gõ tay để bóc tách.';
  };
}

function fillSample(text) {
  document.getElementById('voiceText').value = text;
  document.getElementById('voiceStatus').textContent = 'Đã nạp câu mẫu — kiểm tra thẻ bóc tách bên dưới.';
  parseFromInput();
}

function parseAgriText(rawText) {
  const normalized = rawText
    .toLowerCase()
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\s+/g, ' ')
    .trim();

  const warnings = [];
  let matchedRules = 0;

  let action = 'other';
  if (/nhỏ\s*giọt|nho\s*giot|tiết\s*kiệm\s*nước|tiet\s*kiem\s*nuoc/.test(normalized)) {
    action = 'irrigation_drip';
    matchedRules++;
  } else if (/awd|ngập\s*khô|ngap\s*kho|rút\s*nước|rut\s*nuoc|xả\s*nước|xa\s*nuoc|tưới|tuoi/.test(normalized)) {
    action = 'water_awd';
    matchedRules++;
  } else if (/sinh\s*học|sinh\s*hoc|thảo\s*mộc|nấm\s*xanh/.test(normalized)) {
    action = 'pesticide_bio';
    matchedRules++;
  } else if (/hữu\s*cơ|huu\s*co|vi\s*sinh|phân\s*chuồng|ủ\s*mục|phân\s*cá/.test(normalized)) {
    action = 'fertilizer_organic';
    matchedRules++;
  } else if (/đạo\s*ôn|dao\s*on|rầy\s*nâu|ray\s*nau|thuốc\s*sâu|thuốc\s*trừ\s*sâu|xịt\s*thuốc|phun\s*thuốc|thuốc\s*cỏ|bvtv/.test(normalized)) {
    action = 'pesticide_chemical';
    matchedRules++;
    warnings.push('Ghi nhận thuốc BVTV hóa học: cần kiểm tra thời gian cách ly an toàn trước khi thu hoạch.');
  } else if (/urê|ure|đạm|dam|npk|dap|kali|phân\s*lân|hóa\s*học|hoa\s*hoc|bón\s*thúc|đón\s*đòng|bón\s*phân/.test(normalized)) {
    action = 'fertilizer_chemical';
    matchedRules++;
  } else if (/gieo|sạ\s*hàng|xạ\s*lúa|xa\s*lua|\bsạ\b|cấy|trồng\s*mới|xuống\s*giống/.test(normalized)) {
    action = 'sowing';
    matchedRules++;
  } else if (/cày|bừa|xới|làm\s*đất|lam\s*dat|cải\s*tạo\s*đất/.test(normalized)) {
    action = 'land_prep';
    matchedRules++;
  } else if (/thu\s*hoạch|gặt|cắt\s*lúa|hái|thu\s*hái/.test(normalized)) {
    action = 'harvest';
    matchedRules++;
  }

  let areaCong = lotInfo.areaCong;
  let areaType = lotInfo.areaType;
  const areaRegex = /(\d+(?:\.\d+)?)\s*(công\s*tầm\s*lớn|cong\s*tam\s*lon|công\s*lớn|cong\s*lon|tầm\s*lớn|tam\s*lon|công\s*tầm\s*nhỏ|cong\s*tam\s*nho|công\s*nhỏ|cong\s*nho|tầm\s*nhỏ|tam\s*nho|công|cong|hecta|ha|m²|m2)(?=$|[\s,.;:!?])/i;
  const areaMatch = normalized.match(areaRegex);

  if (areaMatch) {
    const val = parseFloat(areaMatch[1]);
    const u = areaMatch[2].replace(/\s+/g, ' ');
    matchedRules++;

    if (/tầm\s*lớn|tam\s*lon|công\s*lớn|cong\s*lon/.test(u)) {
      areaType = 'large';
      areaCong = val;
    } else if (/tầm\s*nhỏ|tam\s*nho|công\s*nhỏ|cong\s*nho/.test(u)) {
      areaType = 'small';
      areaCong = val;
    } else if (/hecta|ha/.test(u)) {
      const m2 = val * 10000;
      areaCong = round2(m2 / AREA_TYPES[areaType].m2);
      warnings.push('Đã quy đổi ' + val + ' ha sang khoảng ' + areaCong + ' ' + AREA_TYPES[areaType].short + '.');
    } else if (/m²|m2/.test(u)) {
      areaCong = round2(val / AREA_TYPES[areaType].m2);
    } else {
      areaCong = val;
      warnings.push('Đã hiểu "công" theo cài đặt lô hiện tại: ' + AREA_TYPES[areaType].label + '.');
    }
  }

  const def = ACTION_DEFS[action] || ACTION_DEFS.other;
  let qty = def.mode === 'm2' ? areaCong : 1;
  let unit = def.defaultUnit;

  const qtyRegex = /(\d+(?:\.\d+)?)\s*(kg|kí|ký|ki|gram|g|tấn|tan|lít|lit|ml|l|chai|gói|goi|bình|binh|bao|lần|lan)(?=$|[\s,.;:!?])/i;
  const qtyMatch = normalized.match(qtyRegex);

  if (qtyMatch) {
    const val = parseFloat(qtyMatch[1]);
    const rawUnit = qtyMatch[2].toLowerCase();
    matchedRules++;

    if (rawUnit === 'kg' || rawUnit === 'kí' || rawUnit === 'ký' || rawUnit === 'ki') {
      qty = val;
      unit = 'kg';
    } else if (rawUnit === 'gram' || rawUnit === 'g') {
      qty = round2(val / 1000);
      unit = 'kg';
    } else if (rawUnit === 'tấn' || rawUnit === 'tan') {
      qty = round2(val * 1000);
      unit = 'kg';
    } else if (rawUnit === 'lít' || rawUnit === 'lit' || rawUnit === 'l') {
      qty = val;
      unit = 'lít';
    } else if (rawUnit === 'ml') {
      qty = round2(val / 1000);
      unit = 'lít';
    } else if (rawUnit === 'lần' || rawUnit === 'lan') {
      qty = val;
      unit = 'lần';
    } else {
      qty = val;
      unit = def.defaultUnit;
      warnings.push('Đơn vị "' + rawUnit + '" không cố định trọng lượng — vui lòng kiểm tra lại số ' + def.defaultUnit + ' thực tế.');
    }
  } else if (def.mode === 'unit') {
    warnings.push('Chưa thấy rõ số lượng vật tư — vui lòng nhập tay trước khi lưu.');
  }

  let material = def.label;
  for (let i = 0; i < MATERIAL_PATTERNS.length; i++) {
    if (normalized.indexOf(MATERIAL_PATTERNS[i][0]) !== -1) {
      material = MATERIAL_PATTERNS[i][1];
      matchedRules++;
      break;
    }
  }

  let variety = lotInfo.variety;
  const detectedCrop = detectCropFromText(rawText);
  if (detectedCrop) {
    variety = detectedCrop;
    matchedRules++;
  }

  return {
    date: todayISO(),
    action: action,
    material: material,
    quantity: round2(qty),
    unit: unit,
    areaCong: round2(areaCong),
    areaType: areaType,
    variety: variety,
    warnings: warnings,
    matchedRules: matchedRules
  };
}

function showParsedForm(parsed, metaText) {
  document.getElementById('fDate').value = parsed.date;
  document.getElementById('fAction').value = parsed.action;
  document.getElementById('fMaterial').value = parsed.material;
  document.getElementById('fQty').value = parsed.quantity;
  document.getElementById('fUnit').value = parsed.unit;
  document.getElementById('fArea').value = parsed.areaCong;
  document.getElementById('fAreaType').value = parsed.areaType;
  document.getElementById('fVariety').value = parsed.variety;
  document.getElementById('parsedMeta').textContent = metaText;

  const warnBox = document.getElementById('parseWarnings');
  warnBox.innerHTML = '';
  if (parsed.warnings && parsed.warnings.length > 0) {
    parsed.warnings.forEach(w => {
      const p = document.createElement('div');
      p.className = 'warning-item';
      p.textContent = '⚠️ ' + w;
      warnBox.appendChild(p);
    });
    warnBox.hidden = false;
  } else {
    warnBox.hidden = true;
  }

  document.getElementById('parsedBox').hidden = false;
  updateParsedPreview();
}

function parseFromInput() {
  const raw = document.getElementById('voiceText').value.trim();
  if (!raw) {
    document.getElementById('voiceStatus').textContent = 'Hãy đọc mic, chọn câu mẫu hoặc gõ 1 câu trước khi bóc tách.';
    return;
  }
  const parsed = parseAgriText(raw);
  showParsedForm(parsed, 'Khớp ' + parsed.matchedRules + ' quy tắc NLP');
}

function toggleManualForm() {
  const box = document.getElementById('parsedBox');
  if (!box.hidden) {
    box.hidden = true;
    return;
  }
  showParsedForm({
    date: todayISO(),
    action: 'fertilizer_organic',
    material: 'Phân hữu cơ',
    quantity: 20,
    unit: 'kg',
    areaCong: lotInfo.areaCong,
    areaType: lotInfo.areaType,
    variety: lotInfo.variety,
    warnings: []
  }, 'Nhập thủ công');
}

function updateParsedPreview() {
  const action = document.getElementById('fAction').value;
  const qty = parseFloat(document.getElementById('fQty').value) || 0;
  const areaCong = parseFloat(document.getElementById('fArea').value) || lotInfo.areaCong;
  const areaType = document.getElementById('fAreaType').value === 'small' ? 'small' : 'large';
  const areaM2 = Math.round(areaCong * AREA_TYPES[areaType].m2);
  const carbon = calcCarbon(action, qty, areaM2);

  document.getElementById('fAreaM2').textContent = areaM2.toLocaleString('vi-VN') + ' m²';
  document.getElementById('fCo2Actual').textContent = formatNum(carbon.actual) + ' kg CO₂e';
  document.getElementById('fCo2Trad').textContent = formatNum(carbon.trad) + ' kg CO₂e';
}

async function saveEntry() {
  if (localStorage.getItem(BACKUP_KEY)) {
    const proceed = confirm('Chuỗi hiện đang bị cảnh báo sửa lén. Bạn vẫn muốn ghi tiếp khối mới?');
    if (!proceed) return;
  }

  const fields = {
    date: document.getElementById('fDate').value || todayISO(),
    action: document.getElementById('fAction').value,
    material: document.getElementById('fMaterial').value.trim(),
    quantity: parseFloat(document.getElementById('fQty').value) || 0,
    unit: document.getElementById('fUnit').value,
    areaCong: parseFloat(document.getElementById('fArea').value) || lotInfo.areaCong,
    areaType: document.getElementById('fAreaType').value === 'small' ? 'small' : 'large',
    variety: document.getElementById('fVariety').value.trim() || lotInfo.variety,
    rawText: document.getElementById('voiceText').value.trim()
  };

  try {
    const prevHash = ledger.length > 0 ? ledger[ledger.length - 1].hash : GENESIS_HASH;
    const entry = await createSignedEntry(fields, prevHash, ledger.length);
    ledger.push(entry);
    saveStorage();

    document.getElementById('voiceText').value = '';
    document.getElementById('parsedBox').hidden = true;
    document.getElementById('voiceStatus').textContent =
      '🔒 Đã ghi khối #' + ledger.length + ' vào sổ cái SHA-256 (' + shortHash(entry.hash) + ').';

    await refreshVerificationAndUI();
  } catch (err) {
    alert(err.message);
  }
}

async function resetSampleData() {
  if (!confirm('Nạp lại bộ 7 bản ghi mẫu vụ lúa ST25 (thay thế danh sách hiện tại)?')) return;
  try {
    await seedSampleData();
    document.getElementById('voiceStatus').textContent = '✅ Đã nạp lại 7 mốc mẫu vụ lúa ST25 kèm mã băm SHA-256.';
  } catch (err) {
    alert(err.message);
  }
}

async function clearAllData() {
  if (!confirm('Xóa toàn bộ sổ cái trên trình duyệt này?')) return;
  ledger = [];
  localStorage.removeItem(BACKUP_KEY);
  saveStorage();
  await refreshVerificationAndUI();
}
