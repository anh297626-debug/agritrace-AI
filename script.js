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
  inspection:          { label: 'Giám sát / Kiểm tra thực địa',    mode: 'unit', actual: 0.00,  trad: 0.00,  defaultUnit: 'lần'  },
  consultation:        { label: 'Tư vấn kỹ thuật / Hỏi đáp AI',    mode: 'unit', actual: 0.00,  trad: 0.00,  defaultUnit: 'lần'  },
  other:               { label: 'Hoạt động khác',                  mode: 'unit', actual: 1.00,  trad: 1.00,  defaultUnit: 'lần'  }
};

const MATERIAL_PATTERNS = [
  ['phân hữu cơ vi sinh', 'Phân hữu cơ vi sinh'],
  ['phan huu co vi sinh', 'Phân hữu cơ vi sinh'],
  ['phân hữu cơ', 'Phân hữu cơ'],
  ['phan huu co', 'Phân hữu cơ'],
  ['phân chuồng', 'Phân chuồng ủ hoai'],
  ['phan chuong', 'Phân chuồng ủ hoai'],
  ['phan dam', 'Phân đạm'],
  ['phân lân', 'Phân lân'],
  ['phan lan', 'Phân lân'],
  ['humic', 'Phân Humic'],
  ['canxi bo', 'Canxi Bo'],
  ['trichoderma', 'Nấm đối kháng Trichoderma'],
  ['tricoderma', 'Nấm đối kháng Trichoderma'],
  ['nấm đối kháng', 'Nấm đối kháng'],
  ['vôi nông nghiệp', 'Vôi nông nghiệp'],
  ['vôi bột', 'Vôi nông nghiệp'],
  ['dao on', 'Thuốc trị đạo ôn'],
  ['cháy bìa lá', 'Thuốc trị cháy bìa lá'],
  ['chay bia la', 'Thuốc trị cháy bìa lá'],
  ['lem lép hạt', 'Thuốc trị lem lép hạt'],
  ['lem lep hat', 'Thuốc trị lem lép hạt'],
  ['ốc bươu vàng', 'Thuốc trừ ốc bươu vàng'],
  ['thuoc ray', 'Thuốc trị rầy nâu'],
  ['ray nau', 'Thuốc trị rầy nâu'],
  ['thuoc tru sau', 'Thuốc trừ sâu'],
  ['thuoc sau', 'Thuốc trừ sâu'],
  ['thuoc co', 'Thuốc trừ cỏ'],
  ['thuoc bvtv', 'Thuốc BVTV'],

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
  areaType: 'large',
  sowingDate: shiftDateISO(45) // Mặc định: sạ cách đây 45 ngày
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

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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
  const lower = String(rawText || '').toLowerCase();
  const candidates = [];
  CROP_CATALOG.forEach(crop => {
    crop.keywords.forEach(kw => {
      candidates.push({ kw: kw.toLowerCase(), name: crop.name });
    });
  });
  candidates.sort((a, b) => b.kw.length - a.kw.length);

  const boundaryLeft = '(^|[\\s,.;:!?()\\[\\]/\\-"\'])';
  const boundaryRight = '($|[\\s,.;:!?()\\[\\]/\\-"\'])';

  for (let i = 0; i < candidates.length; i++) {
    const kw = candidates[i].kw;
    const ambiguousNoAccent = (kw === 'buoi' || kw === 'nhan');
    if (ambiguousNoAccent && /\b(buoi sang|buoi chieu|buoi toi|xac nhan|ghi nhan|cong nhan)\b/.test(lower)) {
      continue;
    }
    const rx = new RegExp(boundaryLeft + escapeRegex(kw) + boundaryRight, 'i');
    if (rx.test(lower)) return candidates[i].name;
  }
  return null;
}

function calcCarbon(action, qty, areaM2, unit) {
  const def = ACTION_DEFS[action] || ACTION_DEFS.other;
  if (def.mode === 'm2') {
    const m2 = Math.max(0, Number(areaM2) || 0);
    return { actual: round2(m2 * def.actual), trad: round2(m2 * def.trad) };
  }
  let q = Math.max(0, Number(qty) || 0);
  const u = String(unit || def.defaultUnit || '').toLowerCase();
  if ((def.defaultUnit === 'kg' && (u === 'g' || u === 'gram')) ||
      (def.defaultUnit === 'lít' && u === 'ml')) {
    q = q / 1000;
  }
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
  const carbon = calcCarbon(fields.action, quantity, areaM2, fields.unit);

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

  lotInfo = { code: code, variety: variety, areaCong: round2(areaCong), areaType: areaType, sowingDate: lotInfo.sowingDate || shiftDateISO(45) };
  saveStorage();
  renderAll();
}

async function seedSampleData() {
  lotInfo = { code: 'AG-ST25-2026', variety: 'Lúa ST25', areaCong: 2, areaType: 'large', sowingDate: shiftDateISO(45) };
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
  const normalizedTab = tabId === 'ledger' ? 'hash' : tabId;
  document.querySelectorAll('.tab').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-item, .nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === normalizedTab);
  });
  const target = document.getElementById(normalizedTab);
  if (target) target.classList.add('active');

  // Ở chế độ Nông dân, chỉ hiện Dashboard #farmerView khi ở tab Nhật Ký ('voice')
  const farmerView = document.getElementById('farmerView');
  if (farmerView) {
    const isFarmer = document.body.getAttribute('data-role') === 'farmer';
    farmerView.style.display = (isFarmer && normalizedTab === 'voice') ? 'block' : 'none';
  }

  if (normalizedTab !== 'camera' && typeof stopCamera === 'function') {
    stopCamera();
  }
}


// ================= WEATHER MODULE =================
let currentWeather = null;

async function fetchWeather() {
  const loc = document.getElementById('wLocation').value.split(',');
  const lat = loc[0], lon = loc[1];
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=precipitation_probability_max&timezone=Asia%2FHo_Chi_Minh&forecast_days=3`;
  
  const box = document.getElementById('wData');
  box.textContent = 'Đang tải dữ liệu thời tiết thực địa (Open-Meteo)...';
  
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Network response was not ok');
    const data = await res.json();
    const cur = data.current;
    const daily = data.daily;
    const rainProb = daily.precipitation_probability_max[0];
    const rain24h = daily.precipitation_probability_max[1];
    
    currentWeather = {
      temp: cur.temperature_2m,
      humidity: cur.relative_humidity_2m,
      wind: cur.wind_speed_10m,
      rainProbToday: rainProb,
      rainProbTmrw: rain24h,
      timestamp: new Date().getTime()
    };
    
    localStorage.setItem('agritrace_weather_cache', JSON.stringify(currentWeather));
    renderWeather();
  } catch (err) {
    const cached = localStorage.getItem('agritrace_weather_cache');
    if (cached) {
      currentWeather = JSON.parse(cached);
      renderWeather(true); // isOffline
    } else {
      currentWeather = { temp: 31, humidity: 75, wind: 12, rainProbToday: 40, rainProbTmrw: 60 };
      renderWeather(true);
    }
  }
}

function renderWeather(isOffline = false) {
  if (!currentWeather) return;
  const w = currentWeather;
  const box = document.getElementById('wData');
  const offlineTag = isOffline ? ' <span style="font-size:0.75rem; color:#b91c1c; border:1px solid #fca5a5; background:#fef2f2; padding:2px 4px; border-radius:4px; margin-left:8px;">Mạng yếu - Lưu tạm ngoại tuyến</span>' : '';
  
  let rainNote = w.rainProbToday > 50 ? 'Khả năng mưa cao hôm nay.' : (w.rainProbTmrw > 50 ? 'Có thể mưa ngày mai.' : 'Thời tiết tạnh ráo.');
  
  box.innerHTML = `
    <div style="display:flex; gap:16px; flex-wrap:wrap; align-items:center;">
      <span>🌡️ ${w.temp}°C</span>
      <span>💧 Ẩm: ${w.humidity}%</span>
      <span>💨 Gió: ${w.wind} km/h</span>
      <span>🌧️ Xác suất mưa: ${w.rainProbToday}%</span>
    </div>
    <div style="margin-top: 6px; font-weight: 500; font-size: 0.85rem; color: var(--brand-700);">
      💡 ${rainNote}${offlineTag}
    </div>
  `;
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

  const hasLoggedQty = /(\d+(?:\.\d+)?)\s*(kg|kí|ký|ki|gram|g|tấn|tan|lít|lit|ml|l|chai|gói|goi|bình|binh|bao|công|ha|hecta|m²|m2)(?=$|[\s,.;:!?])/i.test(normalized);
  const isAdviceQuestion = /\?|xử\s*lý|sử\s*lý|như\s*nào|thế\s*nào|làm\s*sao|cách\s*trị|nên\s*làm|có\s*hại|vàng\s*lá|đỏ\s*lá|rụng\s*trái|nứt\s*trái|xì\s*mủ|thiếu\s*phân|mặn|phèn|con\s*nước|thủy\s*triều|lúa\s*tôm|giá\s*cả|thương\s*lái|bị\s*bệnh|sâu\s*bệnh/.test(normalized);

  if (isAdviceQuestion && !hasLoggedQty) {
    return {
      date: todayISO(),
      action: 'consultation',
      material: rawText.trim(),
      quantity: 0,
      unit: 'lần',
      areaCong: lotInfo.areaCong || 2,
      areaType: lotInfo.areaType === 'small' ? 'small' : 'large',
      variety: detectCropFromText(rawText) || lotInfo.variety,
      rawText: rawText.trim(),
      warnings: [],
      matchedRules: 1
    };
  }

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
      qty = val;
      unit = 'g';
    } else if (rawUnit === 'tấn' || rawUnit === 'tan') {
      qty = round2(val * 1000);
      unit = 'kg';
    } else if (rawUnit === 'lít' || rawUnit === 'lit' || rawUnit === 'l') {
      qty = val;
      unit = 'lít';
    } else if (rawUnit === 'ml') {
      qty = val;
      unit = 'ml';
    } else if (rawUnit === 'lần' || rawUnit === 'lan') {
      qty = val;
      unit = 'lần';
    } else {
      qty = val;
      unit = def.defaultUnit;
      warnings.push('Đơn vị "' + rawUnit + '" không cố định trọng lượng — vui lòng kiểm tra lại số ' + def.defaultUnit + ' thực tế.');
    }
  } else if (def.mode === 'unit' && action !== 'inspection') {
    warnings.push('Chưa thấy rõ số lượng vật tư — vui lòng nhập tay trước khi lưu.');
  }

  let material = (action === 'other' || action === 'inspection') ? rawText.trim() : def.label;
  if (action !== 'inspection') {
    for (let i = 0; i < MATERIAL_PATTERNS.length; i++) {
      if (normalized.indexOf(MATERIAL_PATTERNS[i][0]) !== -1) {
        material = MATERIAL_PATTERNS[i][1];
        matchedRules++;
        break;
      }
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
    matchedRules: matchedRules,
    rawText: rawText.trim()
  };
}



function generateAgronomyReasoning(parsed) {
  const inferences = [];
  const w = currentWeather || { temp: 30, humidity: 70, wind: 10, rainProbToday: 20, rainProbTmrw: 20 };

  let cropAgeDays = 45;
  if (typeof lotInfo !== 'undefined' && lotInfo.sowingDate) {
    cropAgeDays = Math.floor((new Date() - new Date(lotInfo.sowingDate)) / 86400000);
  }

  const vLower = String(parsed.variety || (typeof lotInfo !== 'undefined' && lotInfo.variety) || '').toLowerCase();
  const txt = String(parsed.rawText || parsed.material || '').toLowerCase();
  const isRice = vLower.includes('lúa') || vLower.includes('nếp') || vLower.includes('st25') || txt.includes('lúa');
  const isMango = vLower.includes('xoài') || txt.includes('xoài');
  const isDurian = vLower.includes('sầu riêng') || txt.includes('sầu riêng');
  const isCitrus = vLower.includes('bưởi') || vLower.includes('cam') || vLower.includes('quýt') || vLower.includes('chanh');
  const isPineapple = vLower.includes('khóm') || vLower.includes('dứa') || txt.includes('khóm') || txt.includes('dứa');
  const isVeggie = vLower.includes('ớt') || vLower.includes('cà chua') || vLower.includes('bầu');

  // 1. Nhánh quét bệnh từ camera
  if (parsed.action === 'inspection' && String(parsed.material || '').includes('từ camera')) {
    if (isRice) {
      if (w.humidity > 82 && w.temp >= 26 && w.temp <= 30) {
        inferences.push('Ẩm độ cao (>82%), nhiệt độ 26–30°C: lá đốm dễ gặp đạo ôn hoặc cháy bìa lá vi khuẩn. Nên vạch gốc kiểm tra thêm rầy nâu.');
      }
      if (cropAgeDays >= 40 && cropAgeDays <= 60) {
        inferences.push('Lúa khoảng ' + cropAgeDays + ' ngày (làm đòng/trổ), giai đoạn nhạy cảm nên cần theo dõi sát vết bệnh.');
      } else if (cropAgeDays > 85) {
        inferences.push('Lúa đã khoảng ' + cropAgeDays + ' ngày (sắp chín), cân nhắc ngưỡng kinh tế trước khi phun thuốc.');
      }
    } else if (isMango) {
      inferences.push('Với xoài, vết đốm đen/cháy mép thường liên quan thán thư hoặc bọ trĩ ở đọt non. Nên tỉa cành tạo tán thoáng.');
    } else if (isDurian) {
      inferences.push('Với sầu riêng, cháy rìa hoặc đốm vàng dễ gặp do nấm Phytophthora hoặc nhện đỏ. Cần kiểm tra thoát nước tránh úng rễ.');
    } else if (isCitrus) {
      inferences.push('Với cây có múi (cam, bưởi, chanh), lá đốm vàng lấm tấm có thể là loét vi khuẩn hoặc nhện đỏ ở mặt dưới lá.');
    } else if (isPineapple) {
      inferences.push('Với khóm/dứa, hiện tượng đỏ lá thường do đất phèn úng hoặc rệp sáp dưới gốc. Nên đánh rãnh thoát phèn.');
    } else if (isVeggie) {
      if (w.humidity < 65 && w.temp > 33) {
        inferences.push('Nắng nóng khô hanh dễ bùng phát bọ trĩ/nhện đỏ gây xoăn lá; nên kiểm tra mặt dưới lá non.');
      } else if (w.rainProbToday > 50) {
        inferences.push('Khả năng mưa cao dễ gây thán thư, nổ trái; nên vệ sinh vườn và thu gom trái rụng.');
      }
    }
    if (inferences.length === 0) {
      inferences.push('Chưa đủ yếu tố thời tiết cực đoan để kết luận bệnh nặng; nên theo dõi thêm 2–3 ngày.');
    }
  }

  // 2. Nhánh tư vấn chuyên sâu ĐBSCL
  if (parsed.action === 'consultation') {
    if (/đốm nâu|cháy|đạo ôn|thán thư|nấm hồng/.test(txt)) {
      if (isMango || isDurian || isCitrus) {
        inferences.push('Vết đốm cháy trên cây ăn trái gợi ý thán thư hoặc nấm hồng: tỉa cành cho thoáng, kiểm tra rãnh thoát nước và tham khảo thuốc gốc đồng hoặc hoạt chất đặc trị nấm theo nhãn nhà sản xuất.');
      } else {
        inferences.push('Vết đốm nâu/cháy trên lúa gợi ý đạo ôn hoặc cháy bìa lá: tạm ngưng bón đạm urê, giữ ẩm ruộng hợp lý và đối chiếu mặt dưới lá trước khi chọn hoạt chất trừ nấm phù hợp.');
      }
    } else if (/vàng lá|thiếu phân|đỏ lá/.test(txt)) {
      if (isRice) {
        inferences.push('Lúa ' + cropAgeDays + ' ngày bị vàng lá: nên nhổ xem bộ rễ (rễ đen là ngộ độc hữu cơ, rễ trắng có thể thiếu kẽm/magie). Tránh vội rải thêm urê khi chưa rõ nguyên nhân.');
      } else if (isPineapple) {
        inferences.push('Khóm đỏ/vàng lá thường do xì phèn hoặc rệp sáp gốc. Nên đánh rãnh thoát nước chua, rải vôi/lân nung chảy hạ phèn rồi kiểm tra gốc rễ.');
      } else if (isMango || isDurian || isCitrus) {
        inferences.push('Cây ăn trái vàng lá dễ do nghẹt rễ, nấm rễ hoặc tuyến trùng. Nên kiểm tra rễ cám và thoát nước mương trước khi bón NPK.');
      } else {
        inferences.push('Lá vàng có thể do thiếu vi lượng (kẽm, magie, Canxi-Bo) hoặc úng rễ; nên kiểm tra độ ẩm đất và rãnh thoát nước.');
      }
    } else if (/rụng|nứt trái/.test(txt)) {
      inferences.push('Rụng/nứt trái non thường do sốc nước mưa nắng xen kẽ và thiếu Canxi-Bo. Nên giữ ẩm mặt liếp ổn định và bổ sung Canxi-Bo đúng liều khuyến cáo.');
    } else if (/mặn|phèn|con nước|bơm nước|lấy nước|thủy triều/.test(txt)) {
      inferences.push('Trước khi lấy nước vào ruộng hoặc mương vườn (đặc biệt vùng giáp biển hoặc đất phèn), nên kiểm tra lịch con nước thực tế và đo độ mặn/pH trực tiếp; nếu nước phèn đục thì lắng vôi trước khi bơm.');
    } else if (/lúa tôm|tôm|cá|mương|xịt thuốc|thuốc sâu|bvtv/.test(txt)) {
      inferences.push('Nếu ruộng thuộc mô hình lúa-tôm hoặc mương vườn có nuôi cá/ốc, tránh để thuốc hóa học (nhất là nhóm pyrethroid hoặc abamectin) rơi xuống nước; ưu tiên chế phẩm sinh học và chỉnh béc phun mịn đúng hướng gió.');
    } else if (/giá|lái|bán|thu hoạch|cách ly/.test(txt)) {
      inferences.push('Nên tham khảo giá nhiều thương lái trước khi chốt và giữ đúng thời gian cách ly thuốc/phân ghi trong Sổ cái SHA-256 để đảm bảo nông sản an toàn khi bán.');
    } else if (/sâu|bệnh|rầy/.test(txt)) {
      inferences.push('Nên mở tab Quét cây (Mắt AI) chụp rõ mặt lá bị hại để kiểm tra sơ bộ tỷ lệ đốm/vàng rồi đối chiếu với cán bộ khuyến nông địa phương nếu lan nhanh.');
    }
  }

  // 3. Cảnh báo thời tiết cho thao tác ghi sổ
  if (parsed.action === 'pesticide_chemical' || parsed.action === 'pesticide_bio') {
    if (w.rainProbToday > 60) {
      inferences.push('Cảnh báo thời tiết: xác suất mưa cao, phun lúc này dễ bị rửa trôi và lãng phí. Nên chờ tạnh ráo.');
    } else if (w.wind > 15) {
      inferences.push('Lưu ý gió mạnh (' + w.wind + ' km/h): nên hạ thấp cần phun hoặc chọn béc hạt to để hạn chế thuốc bay lệch.');
    }
  }
  if (parsed.action === 'fertilizer_chemical' && w.rainProbToday > 70) {
    inferences.push('Cảnh báo thời tiết: mưa lớn dễ rửa trôi đạm; nên hoãn bón nếu bờ bao không giữ được nước.');
  }
  if (parsed.action === 'water_awd' && w.rainProbToday > 40) {
    inferences.push('Rút nước AWD trước mưa giúp tận dụng nước trời, cứng cây và giảm phát thải khí mê-tan.');
  }
  if (parsed.action === 'irrigation_drip' && w.temp > 33) {
    inferences.push('Tưới nhỏ giọt khi trời nắng nóng giúp giữ ẩm vùng rễ và hạn chế sốc nhiệt.');
  }

  if (parsed.action === 'inspection' && (w.humidity > 80 || w.rainProbToday > 50 || txt.includes('đốm') || txt.includes('camera'))) {
    if (typeof updateHtxRadar === 'function') updateHtxRadar(parsed.variety || (typeof lotInfo !== 'undefined' ? lotInfo.variety : ''));
  }

  const extraWarnings = Array.isArray(parsed.warnings) ? parsed.warnings : [];
  return inferences.concat(extraWarnings);
}

function consultAIFromCamera() {
  const noteEl = document.getElementById('camHealthNote');
  const note = noteEl ? (noteEl.textContent || '').trim() : '';
  if (!note || note.includes('khỏe mạnh') || note.includes('Đưa lá vào khung') || note.includes('Chỉ số quang học')) {
    alert('Cây đang khỏe hoặc bạn chưa quét rõ vùng lá có dấu hiệu bệnh.');
    return;
  }

  openTab('voice');
  const crop = (typeof lotInfo !== 'undefined' && lotInfo.variety) ? lotInfo.variety : 'cây trồng';
  const query = `Trị bệnh cho ${crop} dựa trên kết quả camera: ${note}`;

  const voiceInput = document.getElementById('voiceText');
  if (voiceInput) voiceInput.value = query;

  const parsed = {
    action: 'consultation',
    material: query,
    rawText: query,
    variety: crop,
    warnings: []
  };
  const insights = (typeof generateAgronomyReasoning === 'function') ? generateAgronomyReasoning(parsed) : [];

  let reply = 'Căn cứ kết quả quét từ camera, ';
  if (insights.length > 0 && insights[0]) {
    reply += String(insights[0]).replace(/[\u{1F300}-\u{1FAFF}]|[\u{2600}-\u{27BF}]|⚠️/gu, '').trim();
  } else {
    reply += note.replace('⚠️', '').trim() + ' Bạn nên kiểm tra thực tế mặt dưới lá và hỏi thêm cán bộ bảo vệ thực vật nếu vết bệnh lan nhanh.';
  }

  if (typeof appendConvMessage === 'function') {
    appendConvMessage('user', `(Quét từ Mắt AI): ${note}`);
  }
  if (typeof speakReply === 'function') {
    speakReply(reply);
  }
}
