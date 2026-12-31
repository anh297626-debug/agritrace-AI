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
      areaCong: round2(lotInfo.areaCong || 2),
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
    rawText: rawText.trim(),
    warnings: warnings,
    matchedRules: matchedRules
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

function updateHtxRadar(cropName, isManualDemo = false) {
  const radar = document.getElementById('htxRadarList');
  if (!radar) return;
  const emptyItem = radar.querySelector('.radar-empty');
  if (emptyItem) emptyItem.remove();

  const safeLot = escapeHtml(lotInfo.code || 'AG-ST25-2026');
  const safeCrop = escapeHtml(cropName || lotInfo.variety || 'Lúa ST25');
  const nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const li = document.createElement('li');
  li.innerHTML = `⚠️ <strong style="color:#b91c1c;">[${nowStr}] Cảnh báo ${isManualDemo ? '(thử nghiệm)' : 'nội bộ'}:</strong> Lô <strong>${safeLot}</strong> vừa ghi nhận dấu hiệu bất thường trên lá <strong>${safeCrop}</strong>. Các hộ lân cận nên kiểm tra đồng ruộng.`;
  radar.prepend(li);

  while (radar.children.length > 5) {
    radar.removeChild(radar.lastElementChild);
  }
  if (isManualDemo && typeof showToast === 'function') {
    showToast('📡 Đã phát cảnh báo thử lên Radar HTX');
  }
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
  const advancedInsights = generateAgronomyReasoning(parsed);
  
  if (advancedInsights && advancedInsights.length > 0) {
    const head = document.createElement('div');
    head.style.fontWeight = '600';
    head.style.marginBottom = '6px';
    head.style.color = 'var(--brand-800)';
    head.textContent = '🧠 Trợ lý Suy luận Nông học:';
    warnBox.appendChild(head);
    
    advancedInsights.forEach(w => {
      const p = document.createElement('div');
      p.className = 'warning-item';
      p.style.borderLeft = w.includes('THỜI TIẾT') || w.includes('ĐÁNH GIÁ') || w.includes('SUY LUẬN') ? '3px solid var(--brand-700)' : '3px solid #fbbf24';
      p.style.paddingLeft = '8px';
      p.style.marginBottom = '6px';
      p.textContent = (w.includes('THỜI TIẾT') || w.includes('ĐÁNH GIÁ') || w.includes('SUY LUẬN')) ? w : '⚠️ ' + w;
      warnBox.appendChild(p);
    });
    warnBox.hidden = false;
    const btnSpeak = document.getElementById('btnSpeak');
    if(btnSpeak) btnSpeak.hidden = false;
  } else {
    warnBox.hidden = true;
    const btnSpeak = document.getElementById('btnSpeak');
    if(btnSpeak) btnSpeak.hidden = true;
  }

  document.getElementById('parsedBox').hidden = false;
  updateParsedPreview();
}

function parseFromInput() {
  const raw = document.getElementById('voiceText').value.trim();
  const status = document.getElementById('voiceStatus');
  if (!raw) {
    status.textContent = 'Hãy đọc mic, chọn câu mẫu hoặc gõ 1 câu trước khi bóc tách.';
    return;
  }
  const parsed = parseAgriText(raw);
  showParsedForm(parsed, 'Khớp ' + parsed.matchedRules + ' quy tắc NLP');
  status.textContent = '✅ Đã bóc tách xong — hãy kiểm tra số lượng, đơn vị và diện tích trước khi lưu.';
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
  const unit = document.getElementById('fUnit').value;
  const areaCong = parseFloat(document.getElementById('fArea').value) || lotInfo.areaCong;
  const areaType = document.getElementById('fAreaType').value === 'small' ? 'small' : 'large';
  const areaM2 = Math.round(areaCong * AREA_TYPES[areaType].m2);
  const carbon = calcCarbon(action, qty, areaM2, unit);

  document.getElementById('fAreaM2').textContent = areaM2.toLocaleString('vi-VN') + ' m²';
  document.getElementById('fCo2Actual').textContent = formatNum(carbon.actual) + ' kg CO₂e';
  document.getElementById('fCo2Trad').textContent = formatNum(carbon.trad) + ' kg CO₂e';
}

async function saveEntry() {
  if (localStorage.getItem(BACKUP_KEY)) {
    const proceed = confirm(
      'Chuỗi đang ở trạng thái cảnh báo sửa lén. Nếu ghi thêm khối mới, việc bấm "Hoàn tác sửa lén" sau đó sẽ ghi đè làm mất khối mới. Bạn vẫn muốn ghi?'
    );
    if (!proceed) return;
  }

  const rawQty = parseFloat(document.getElementById('fQty').value);
  const rawArea = parseFloat(document.getElementById('fArea').value);
  const material = document.getElementById('fMaterial').value.trim();

  if (!Number.isFinite(rawQty) || rawQty < 0) {
    alert('Số lượng phải là số không âm (>= 0).');
    return;
  }
  if (!Number.isFinite(rawArea) || rawArea <= 0) {
    alert('Diện tích phải lớn hơn 0 công.');
    return;
  }
  if (!material) {
    alert('Hãy nhập Vật tư / Mô tả ngắn trước khi ghi sổ.');
    document.getElementById('fMaterial').focus();
    return;
  }

  const fields = {
    date: document.getElementById('fDate').value || todayISO(),
    action: document.getElementById('fAction').value,
    material: material,
    quantity: round2(rawQty),
    unit: document.getElementById('fUnit').value,
    areaCong: round2(rawArea),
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

/* ========================================================================
 * TAB 2: CAMERA QUAY TRỰC TIẾP & NHẬN DIỆN ĐA CÂY (KNN TRÊN TRÌNH DUYỆT)
 * ======================================================================== */
function updateCameraButtons(active) {
  document.getElementById('btnStartCam').hidden = active;
  document.getElementById('btnSwitchCam').hidden = !active;
  document.getElementById('btnAutoScan').hidden = !active;
  document.getElementById('btnCapture').hidden = !active;
  document.getElementById('btnStopCam').hidden = !active;
  document.getElementById('camOverlay').hidden = !active;
  document.getElementById('camPlaceholder').hidden = active || camSourceMode === 'image';

  const canTrain = active || camSourceMode === 'image';
  document.getElementById('btnBurstTrain').disabled = !active;
  document.getElementById('btnSingleTrain').disabled = !canTrain;
}

async function startCamera() {
  const status = document.getElementById('camStatus');
  if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) {
    status.textContent = 'Trình duyệt không hỗ trợ mở camera trực tiếp. Hãy mở qua HTTPS (GitHub Pages) bằng Chrome/Safari hoặc dùng nút "Hoặc chọn ảnh".';
    return;
  }

  stopCamera(true);
  status.textContent = 'Đang xin quyền mở camera...';

  try {
    const constraints = {
      video: {
        facingMode: { ideal: camFacing },
        width: { ideal: 640 },
        height: { ideal: 480 }
      },
      audio: false
    };
    camStream = await navigator.mediaDevices.getUserMedia(constraints);
    const video = document.getElementById('camVideo');
    const preview = document.getElementById('camPreviewImg');

    preview.hidden = true;
    video.hidden = false;
    video.srcObject = camStream;
    await video.play();

    camSourceMode = 'video';
    updateCameraButtons(true);
    status.textContent = '🎥 Camera đang quay trực tiếp (' + (camFacing === 'environment' ? 'camera sau' : 'camera trước') + ').';

    if (camAutoScan) startAutoScanLoop();
    else analyzeOnce();
  } catch (err) {
    camStream = null;
    updateCameraButtons(false);
    if (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
      status.textContent = '❌ Bạn chưa cho phép quyền camera. Bấm biểu tượng ổ khóa cạnh thanh địa chỉ -> Cho phép Camera rồi thử lại.';
    } else if (err && err.name === 'NotFoundError') {
      status.textContent = '❌ Không tìm thấy camera trên thiết bị này. Bạn có thể bấm "Hoặc chọn ảnh" để thử.';
    } else {
      status.textContent = '❌ Không mở được camera (' + (err && err.message ? err.message : 'lỗi thiết bị') + '). Hãy thử tải lại trang hoặc chọn ảnh.';
    }
  }
}

function stopCamera(silent) {
  stopAutoScanLoop();
  if (camStream) {
    camStream.getTracks().forEach(track => track.stop());
    camStream = null;
  }
  const video = document.getElementById('camVideo');
  if (video) {
    video.pause();
    video.srcObject = null;
    video.hidden = true;
  }
  if (!silent) {
    camSourceMode = 'none';
    document.getElementById('camPreviewImg').hidden = true;
    updateCameraButtons(false);
    document.getElementById('camStatus').textContent = 'Camera đã tắt.';
  }
}

function switchCamera() {
  camFacing = camFacing === 'environment' ? 'user' : 'environment';
  startCamera();
}

function startAutoScanLoop() {
  stopAutoScanLoop();
  const btn = document.getElementById('btnAutoScan');
  btn.textContent = '▶ Quét liên tục: BẬT';
  camScanTimer = setInterval(() => {
    if (camSourceMode === 'video' && camStream && !isBurstCapturing) {
      analyzeOnce();
    }
  }, 700);
}

function stopAutoScanLoop() {
  if (camScanTimer) {
    clearInterval(camScanTimer);
    camScanTimer = null;
  }
}

function toggleAutoScan() {
  camAutoScan = !camAutoScan;
  const btn = document.getElementById('btnAutoScan');
  if (camAutoScan) {
    startAutoScanLoop();
  } else {
    stopAutoScanLoop();
    btn.textContent = '⏸ Quét liên tục: TẮT';
  }
}

function handleImageUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  stopCamera(true);
  const url = URL.createObjectURL(file);
  const preview = document.getElementById('camPreviewImg');
  preview.onload = () => {
    camSourceMode = 'image';
    preview.hidden = false;
    document.getElementById('camVideo').hidden = true;
    document.getElementById('camPlaceholder').hidden = true;
    document.getElementById('camOverlay').hidden = true;
    document.getElementById('btnSingleTrain').disabled = false;
    document.getElementById('btnBurstTrain').disabled = true;
    document.getElementById('camStatus').textContent = 'Đã tải ảnh tĩnh — đang phân tích...';
    analyzeOnce();
    URL.revokeObjectURL(url);
  };
  preview.onerror = () => {
    document.getElementById('camStatus').textContent = 'Không đọc được ảnh này.';
    URL.revokeObjectURL(url);
  };
  preview.src = url;
  event.target.value = '';
}

function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return [h, s, v];
}

function extractCurrentFrameFeatures() {
  const canvas = document.getElementById('camWorkCanvas');
  const ctx = canvas.getContext('2d');
  const size = 96;

  let src = null;
  let sw = 0;
  let sh = 0;
  if (camSourceMode === 'video') {
    const video = document.getElementById('camVideo');
    if (!video || video.readyState < 2 || !video.videoWidth) return null;
    src = video;
    sw = video.videoWidth;
    sh = video.videoHeight;
  } else if (camSourceMode === 'image') {
    const img = document.getElementById('camPreviewImg');
    if (!img || !img.naturalWidth) return null;
    src = img;
    sw = img.naturalWidth;
    sh = img.naturalHeight;
  } else {
    return null;
  }

  // Sửa lỗi bù tỷ lệ object-fit: cover trên thẻ <video>
  let cw = sw, ch = sh, sx = 0, sy = 0;
  const stageRatio = 4 / 3;
  const srcRatio = sw / sh;
  if (srcRatio > stageRatio) {
    // Video rộng hơn khung -> cắt bỏ 2 bên
    cw = sh * stageRatio;
    sx = (sw - cw) / 2;
  } else {
    // Video cao hơn khung -> cắt bỏ trên dưới
    ch = sw / stageRatio;
    sy = (sh - ch) / 2;
  }
  
  // Khung nét đứt 68%
  const cropW = cw * 0.68;
  const cropH = ch * 0.68;
  const finalSx = sx + (cw - cropW) / 2;
  const finalSy = sy + (ch - cropH) / 2;
  ctx.drawImage(src, finalSx, finalSy, cropW, cropH, 0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size).data;
  const totalPixels = size * size;

  
  // Đọc cờ loại cây từ select (nếu là rau màu / ớt / cà chua thì hấp thụ thêm màu đỏ)
  const cropHint = (lastDetectedLabel || (typeof lotInfo !== 'undefined' && lotInfo.variety) || '').toLowerCase();
  const isVeggie = cropHint.includes('ớt') || cropHint.includes('cà chua');
  
  // LỚP 1: Xây dựng mặt nạ thực vật thô
  const isPlantMask = new Uint8Array(totalPixels);
  const colorLabels = new Uint8Array(totalPixels); // 1: Xanh, 2: Vàng, 3: Nâu, 4: Đỏ/Cam
  let hsvArr = [];
  
  for (let i = 0; i < totalPixels; i++) {
    const r = imgData[i * 4];
    const g = imgData[i * 4 + 1];
    const b = imgData[i * 4 + 2];
    const [h, s, v] = rgbToHsv(r, g, b);
    hsvArr.push({h, s, v, r, g, b});
    
    if (h >= 62 && h <= 165 && s >= 0.18 && v >= 0.12) {
      colorLabels[i] = 1; // Green
      isPlantMask[i] = 1; // Rễ hạt giống (seed) liên thông mặc định (Lá)
    } else if (h >= 34 && h < 62 && s >= 0.22 && v >= 0.25) {
      colorLabels[i] = 2; // Yellow
    } else if (h >= 8 && h < 34 && s >= 0.22 && v >= 0.12 && v <= 0.68) {
      colorLabels[i] = 3; // Brown
    } else if ((h < 15 || h >= 335) && s >= 0.30 && v >= 0.20) {
      colorLabels[i] = 4; // Red
      if (isVeggie) isPlantMask[i] = 1; // Ớt đỏ/cam cũng là rễ gốc liên thông
    }
  }

  // LỚP 2: Giữ lại vùng lá/trái liên thông (BFS)
  const connectedMask = new Uint8Array(totalPixels);
  let queue = [];
  const centerSize = 20;
  const cx = size / 2, cy = size / 2;
  for (let y = cy - centerSize; y <= cy + centerSize; y++) {
    for (let x = cx - centerSize; x <= cx + centerSize; x++) {
      if (y >= 0 && y < size && x >= 0 && x < size) {
        let idx = y * size + x;
        if (isPlantMask[idx] === 1) {
          connectedMask[idx] = 1;
          queue.push(idx);
        }
      }
    }
  }

  let head = 0;
  const deltas = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  while (head < queue.length) {
    const p = queue[head++];
    const px = p % size;
    const py = Math.floor(p / size);
    for (let k = 0; k < deltas.length; k++) {
      const nx = px + deltas[k][0];
      const ny = py + deltas[k][1];
      if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
        const np = ny * size + nx;
        if (connectedMask[np] === 0 && colorLabels[np] > 0) {
          connectedMask[np] = 1;
          queue.push(np);
        }
      }
    }
  }


  // LỚP 3: Tính toán chỉ số bệnh TRÊN vùng lá đã tách (Connected Mask)
  const hueBins = new Array(12).fill(0);
  let hueWeightSum = 0, satSum = 0, valSum = 0, exgSum = 0;
  let greenCnt = 0, yellowCnt = 0, brownCnt = 0, redCnt = 0;
  const lum = new Float32Array(totalPixels);
  const quadGreen = [0, 0, 0, 0];
  const quadCount = [1, 1, 1, 1];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const {h, s, v, r, g, b} = hsvArr[i];
      lum[i] = v;
      satSum += s;
      valSum += v;
      exgSum += (2 * g - r - b) / 255;
      
      if (s > 0.14 && v > 0.12 && v < 0.96) {
        const bin = Math.min(11, Math.floor(h / 30));
        hueBins[bin] += s;
        hueWeightSum += s;
      }
      
      const qIdx = (y >= size / 2 ? 2 : 0) + (x >= size / 2 ? 1 : 0);
      quadCount[qIdx]++;

      // Tính riêng vùng màu nếu nó thuộc cụm lá đã lọc
      if (connectedMask[i] === 1) {
        if (colorLabels[i] === 1) { greenCnt++; quadGreen[qIdx]++; }
        else if (colorLabels[i] === 2) yellowCnt++;
        else if (colorLabels[i] === 3) brownCnt++;
      } else {
        // Nền/Nhiễu chỉ tính màu hoa quả/đỏ nếu cần
        if (colorLabels[i] === 4) redCnt++;
      }
    }
  }
  
  let edgeSum = 0;
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const p = y * size + x;
      edgeSum += Math.abs(lum[p + 1] - lum[p]) + Math.abs(lum[p + size] - lum[p]);
    }
  }

  // Chỉ tính tỉ lệ bệnh trên tổng diện tích thực vật (xanh + vàng + nâu), không chia cho phông nền
  const plantPixels = Math.max(1, greenCnt + yellowCnt + brownCnt);
  const isLeafDetected = (plantPixels / totalPixels) > 0.12; // Nếu phần thực vật chiếm >12% khung hình
  
  const greenRatio = greenCnt / plantPixels; // Đồng bộ mẫu số vùng thực vật với vàng/nâu
  const yellowRatio = yellowCnt / plantPixels; // Tính trên vùng thực vật
  const brownRatio = brownCnt / plantPixels;   // Tính trên vùng thực vật
  const redRatio = redCnt / totalPixels;
  const avgSat = satSum / totalPixels;
  const avgVal = valSum / totalPixels;
  const exgNorm = Math.max(0, Math.min(1, (exgSum / totalPixels + 0.5) / 1.5));
  const edgeDensity = Math.min(1, (edgeSum / ((size - 1) * (size - 1))) * 3.5);

  const vec = [];
  for (let i = 0; i < 12; i++) {
    const val = hueWeightSum > 0 ? hueBins[i] / hueWeightSum : 0;
    vec.push(val * 2.0);
  }
  vec.push(greenRatio * 1.6);
  vec.push(yellowRatio * 1.6);
  vec.push(brownRatio * 1.6);
  vec.push(redRatio * 1.6);
  vec.push(avgSat * 0.8);
  vec.push(exgNorm * 1.2);
  vec.push(edgeDensity * 0.9);
  for (let q = 0; q < 4; q++) {
    vec.push((quadGreen[q] / Math.max(1, quadCount[q])) * 0.6);
  }

  // L2 normalize
  let normSq = 0;
  for (let i = 0; i < vec.length; i++) normSq += vec[i] * vec[i];
  const norm = Math.sqrt(normSq) || 1;
  const normVec = vec.map(v => round4(v / norm));

  return {
    vec: normVec,
    stats: {
      isLeafDetected: isLeafDetected,
      plantCoverage: Math.round((plantPixels / totalPixels) * 100),
      greenPct: Math.round(greenRatio * 100),
      yellowPct: Math.round(yellowRatio * 100),
      brownPct: Math.round(brownRatio * 100),
      redPct: Math.round(redRatio * 100),
      avgVal: avgVal,
      edgePct: Math.round(edgeDensity * 100)
    }
  };
}

function round4(n) {
  return Math.round((Number(n) || 0) * 10000) / 10000;
}

function cosineSim(a, b) {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  for (let i = 0; i < len; i++) dot += a[i] * b[i];
  return dot;
}

function classifyFeatures(vec) {
  if (plantSamples.length === 0) return [];
  const byLabel = {};
  plantSamples.forEach(sample => {
    const sim = cosineSim(vec, sample.vec);
    if (!byLabel[sample.label]) byLabel[sample.label] = [];
    byLabel[sample.label].push(sim);
  });

  const ranked = Object.keys(byLabel).map(label => {
    const sims = byLabel[label].sort((a, b) => b - a);
    const topK = sims.slice(0, 3);
    const avgSim = topK.reduce((s, v) => s + v, 0) / topK.length;
    return { label: label, sim: avgSim, count: sims.length };
  });

  ranked.sort((a, b) => b.sim - a.sim);

  // Chuyển sang phần trăm tương đối giữa Top-3 bằng softmax nhẹ để dễ nhìn
  const top3 = ranked.slice(0, 3);
  const exps = top3.map(item => Math.exp(item.sim * 10));
  const sumExp = exps.reduce((s, v) => s + v, 0) || 1;

  return top3.map((item, idx) => ({
    label: item.label,
    sim: item.sim,
    count: item.count,
    pct: top3.length === 1 ? Math.round(Math.max(0, Math.min(1, (item.sim - 0.5) / 0.48)) * 100) : Math.round((exps[idx] / sumExp) * 100)
  }));
}

function analyzeOnce() {
  const extracted = extractCurrentFrameFeatures();
  if (!extracted) return;

  const s = extracted.stats;
  document.getElementById('mGreen').textContent = s.greenPct + '%';
  document.getElementById('mYellow').textContent = s.yellowPct + '%';
  document.getElementById('mBrown').textContent = s.brownPct + '%';
  document.getElementById('mRed').textContent = s.redPct + '%';

  const lightBadge = document.getElementById('camLightBadge');
  if (s.avgVal < 0.22) {
    lightBadge.className = 'badge badge-bad';
    lightBadge.textContent = 'Thiếu sáng';
  } else if (s.avgVal > 0.88) {
    lightBadge.className = 'badge badge-bad';
    lightBadge.textContent = 'Quá chói';
  } else {
    lightBadge.className = 'badge badge-ok';
    lightBadge.textContent = 'Ánh sáng ổn';
  }

  const healthNote = document.getElementById('camHealthNote');
  const crop = (typeof lotInfo !== 'undefined' && lotInfo.variety) ? lotInfo.variety.toLowerCase() : 'cây trồng';

  if (!s.isLeafDetected) {
    healthNote.className = 'health-note';
    healthNote.textContent = 'Gợi ý: Đưa lá vào khung nét đứt để Bác sĩ AI chẩn đoán.';
  } else if (s.brownPct >= 8) {
    healthNote.className = 'health-note health-warn';
    if (crop.includes('xoài') || crop.includes('sầu riêng') || crop.includes('bưởi') || crop.includes('cam') || crop.includes('quýt') || crop.includes('chanh')) {
      healthNote.textContent = `⚠️ Đốm cháy ${s.brownPct}%: Nghi ngờ thán thư hoặc nấm hồng. Gợi ý: Tỉa cành thông thoáng, kiểm tra mặt dưới lá và tham khảo thuốc gốc đồng theo hướng dẫn kỹ thuật.`;
    } else if (crop.includes('khóm') || crop.includes('dứa')) {
      healthNote.textContent = `⚠️ Đốm cháy/nâu ${s.brownPct}%: Nghi ngờ thối đọt hoặc nấm lá do ẩm độ cao/phèn. Gợi ý: Thoát nước rãnh sâu và kiểm tra gốc rễ.`;
    } else {
      healthNote.textContent = `⚠️ Đốm nâu/cháy ${s.brownPct}%: Nghi ngờ đạo ôn hoặc cháy bìa lá. Gợi ý: Tạm ngưng rải đạm urê, kiểm tra mặt dưới lá trước khi chọn thuốc trừ nấm phù hợp.`;
    }
  } else if (s.yellowPct >= 12) {
    healthNote.className = 'health-note health-warn';
    if (crop.includes('khóm') || crop.includes('dứa')) {
      healthNote.textContent = `⚠️ Vàng/Đỏ lá ${s.yellowPct}%: Dấu hiệu xì phèn hoặc rệp sáp rễ. Cần bón lót lân nung chảy.`;
    } else {
      healthNote.textContent = `⚠️ Vàng úa ${s.yellowPct}%: Dấu hiệu ngộ độc hữu cơ hoặc thiếu kẽm/magie. Rải vôi hạ phèn, xịt vi lượng.`;
    }
  } else {
    healthNote.className = 'health-note health-ok';
    healthNote.textContent = '✅ Lá đang khỏe mạnh. Tiếp tục duy trì mực nước và phân bón hữu cơ.';
  }

  const predHero = document.getElementById('camTopPred');
  const predBars = document.getElementById('camPredBars');
  const useBtn = document.getElementById('btnUseDetected');
  predBars.innerHTML = '';

  const predictions = classifyFeatures(extracted.vec);
  if (predictions.length === 0) {
    // Không bắt buộc phải có mẫu dạy. Cho phép lưu bằng tên lô đang chọn
    lastDetectedLabel = lotInfo.variety || 'Cây chưa xác định';
    useBtn.disabled = false;

    let opticalHint = 'Không có mẫu AI nhận diện cây tự động.';
    if (s.redPct >= 12) opticalHint = 'Có sắc đỏ/cam (có thể là quả chín hoặc hoa).';
    else if (s.isLeafDetected) opticalHint = 'Phát hiện vùng thực vật, đã lấy tên cây từ Lô đang chọn.';

    predHero.textContent = opticalHint;
    // Đã ẩn gợi ý nạp mẫu KNN để giao diện gọn gàng
    return;
  }

  const top = predictions[0];
  lastDetectedLabel = top.label;
  useBtn.disabled = false;

  if (top.sim < 0.72) {
    predHero.textContent = 'Gần nhất: ' + top.label + ' (độ khớp thấp ' + Math.round(top.sim * 100) + '% — hãy đưa gần hoặc quay thêm mẫu)';
  } else {
    predHero.textContent = 'Nhận diện dự đoán: ' + top.label + ' (độ khớp ' + Math.round(top.sim * 100) + '%)';
  }

  predictions.forEach((p, idx) => {
    const row = document.createElement('div');
    row.className = 'bar-group';

    const labelRow = document.createElement('div');
    labelRow.className = 'bar-label-row';

    const nameSpan = document.createElement('span');
    nameSpan.textContent = (idx + 1) + '. ' + p.label + ' (' + p.count + ' mẫu)';

    const valStrong = document.createElement('strong');
    valStrong.textContent = p.pct + '% (sim ' + p.sim.toFixed(2) + ')';

    labelRow.appendChild(nameSpan);
    labelRow.appendChild(valStrong);

    const track = document.createElement('div');
    track.className = 'bar-track';

    const fill = document.createElement('div');
    fill.className = 'bar-fill ' + (idx === 0 ? 'bar-green' : 'bar-gray');
    fill.style.width = p.pct + '%';

    track.appendChild(fill);
    row.appendChild(labelRow);
    row.appendChild(track);
    predBars.appendChild(row);
  });
}

function getSelectedTrainLabel() {
  const custom = document.getElementById('trainCustomLabel').value.trim();
  if (custom) return custom;
  return document.getElementById('trainCropSelect').value || 'Lúa ST25';
}

function onTrainSelectChange() {
  document.getElementById('trainCustomLabel').value = '';
}

function captureSingleSample() {
  const extracted = extractCurrentFrameFeatures();
  if (!extracted) {
    document.getElementById('camStatus').textContent = 'Hãy bật camera hoặc chọn ảnh trước khi lưu mẫu.';
    return;
  }
  const label = getSelectedTrainLabel();
  plantSamples.push({ label: label, vec: extracted.vec, createdAt: todayISO() });
  savePlantSamples();
  renderPlantSampleList();
  analyzeOnce();
  document.getElementById('camStatus').textContent = '✅ Đã lưu 1 mẫu cho "' + label + '".';
}

function captureBurstSamples() {
  if (camSourceMode !== 'video' || !camStream) {
    document.getElementById('camStatus').textContent = 'Hãy bật camera trực tiếp trước khi quay nhanh 5 mẫu.';
    return;
  }
  if (isBurstCapturing) return;

  const label = getSelectedTrainLabel();
  isBurstCapturing = true;
  let captured = 0;
  const target = 5;
  document.getElementById('camStatus').textContent = 'Đang quay mẫu cho "' + label + '" (0/' + target + ') — hơi xoay nhẹ góc máy...';

  const burstTimer = setInterval(() => {
    const extracted = extractCurrentFrameFeatures();
    if (extracted) {
      plantSamples.push({ label: label, vec: extracted.vec, createdAt: todayISO() });
      captured++;
      document.getElementById('camStatus').textContent = 'Đang quay mẫu cho "' + label + '" (' + captured + '/' + target + ')...';
    }
    if (captured >= target || !camStream) {
      clearInterval(burstTimer);
      isBurstCapturing = false;
      savePlantSamples();
      renderPlantSampleList();
      analyzeOnce();
      document.getElementById('camStatus').textContent =
        '✅ Đã dạy thêm ' + captured + ' mẫu cho "' + label + '". Hãy chuyển sang cây tiếp theo để AI phân biệt nhiều cây!';
    }
  }, 300);
}

function deletePlantClass(label) {
  plantSamples = plantSamples.filter(s => s.label !== label);
  savePlantSamples();
  renderPlantSampleList();
  analyzeOnce();
}

function clearPlantSamples() {
  if (plantSamples.length === 0) return;
  if (!confirm('Xóa toàn bộ mẫu cây đã dạy trên trình duyệt này?')) return;
  plantSamples = [];
  savePlantSamples();
  renderPlantSampleList();
  analyzeOnce();
}

function renderPlantSampleList() {
  const wrap = document.getElementById('trainClassList');
  if (!wrap) return;
  wrap.innerHTML = '';

  const counts = {};
  plantSamples.forEach(s => {
    counts[s.label] = (counts[s.label] || 0) + 1;
  });

  const labels = Object.keys(counts);
  if (labels.length === 0) {
    const p = document.createElement('p');
    p.className = 'note-muted';
    p.style.margin = '4px 0 0';
    p.textContent = 'Chưa có mẫu cây nào được lưu (0 loại cây).';
    wrap.appendChild(p);
    return;
  }

  labels.forEach(label => {
    const pill = document.createElement('div');
    pill.className = 'class-pill';

    const txt = document.createElement('span');
    txt.textContent = label + ' (' + counts[label] + ' mẫu)';

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'pill-del';
    del.title = 'Xóa nhãn này';
    del.textContent = '×';
    del.onclick = () => deletePlantClass(label);

    pill.appendChild(txt);
    pill.appendChild(del);
    wrap.appendChild(pill);
  });
}

function exportSamplesJSON() {
  if (plantSamples.length === 0) {
    alert('Chưa có mẫu cây nào để xuất.');
    return;
  }
  const payload = { version: 1, exportedAt: new Date().toISOString(), samples: plantSamples };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'agritrace-plant-samples.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importSamplesJSON(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const arr = Array.isArray(parsed) ? parsed : parsed.samples;
      if (!Array.isArray(arr)) {
        alert('Tệp JSON không đúng định dạng mẫu cây.');
        return;
      }
      plantSamples = arr.filter(x => x && typeof x.label === 'string' && Array.isArray(x.vec));
      savePlantSamples();
      renderPlantSampleList();
      analyzeOnce();
      document.getElementById('camStatus').textContent = '✅ Đã nhập ' + plantSamples.length + ' mẫu cây.';
    } catch (err) {
      alert('Không đọc được tệp JSON: ' + err.message);
    } finally {
      event.target.value = '';
    }
  };
  reader.readAsText(file);
}

function applyDetectedCropToLog() {
  if (!lastDetectedLabel) return;
  openTab('voice');
  const voiceEl = document.getElementById('voiceText');
  if (!voiceEl.value.trim()) {
    voiceEl.value = 'Kiểm tra thực địa ' + lotInfo.areaCong + ' ' + AREA_TYPES[lotInfo.areaType].short + ' ' + lastDetectedLabel;
  }
  document.getElementById('voiceStatus').textContent = '📷 Đã nhận cây từ camera: ' + lastDetectedLabel + ' — hãy kiểm tra & lưu.';
  showParsedForm({
    date: todayISO(),
    action: 'inspection',
    material: 'Kiểm tra / Quan sát từ camera',
    quantity: 1,
    unit: 'lần',
    areaCong: lotInfo.areaCong,
    areaType: lotInfo.areaType,
    variety: lastDetectedLabel,
    warnings: ['Đã ghi nhận tình trạng lá từ camera. Đừng quên kiểm tra mặt dưới lá hoặc gốc trước khi lưu sổ.']
  }, 'Kiểm tra từ camera');
}

/* ========================================================================
 * TAB 3: SỔ CÁI SHA-256 & MÃ QR
 * ======================================================================== */
async function simulateTamper() {
  if (ledger.length === 0) {
    alert('Chưa có bản ghi nào để giả lập. Hãy bấm "Nạp lại mẫu ST25" trước.');
    return;
  }

  if (!localStorage.getItem(BACKUP_KEY)) {
    localStorage.setItem(BACKUP_KEY, JSON.stringify(ledger));
  }

  const targetIdx = ledger.findIndex(item => item.action === 'fertilizer_chemical');
  const idx = targetIdx !== -1 ? targetIdx : Math.floor(ledger.length / 2);

  ledger[idx].quantity = round2(Number(ledger[idx].quantity) + 25);
  ledger[idx].material = ledger[idx].material + ' [ĐÃ BỊ SỬA LÉN]';
  ledger[idx].co2e = round2(Number(ledger[idx].co2e) + 52.5);

  saveStorage();
  await refreshVerificationAndUI();
}

async function undoTamper() {
  const backup = localStorage.getItem(BACKUP_KEY);
  if (!backup) return;
  try {
    ledger = JSON.parse(backup);
    localStorage.removeItem(BACKUP_KEY);
    saveStorage();
    await refreshVerificationAndUI();
  } catch (err) {
    alert('Không khôi phục được bản sao lưu.');
  }
}

function exportJSON() {
  const payload = { lot: lotInfo, exportedAt: new Date().toISOString(), ledger: ledger };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'agritrace-' + lotInfo.code.replace(/[^a-zA-Z0-9_-]/g, '_') + '.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importJSON(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const importedLedger = Array.isArray(parsed) ? parsed : parsed.ledger;
      if (!Array.isArray(importedLedger)) {
        alert('Tệp JSON không đúng cấu trúc sổ cái AgriTrace.');
        return;
      }
      if (parsed.lot && parsed.lot.code) {
        lotInfo = {
          code: String(parsed.lot.code),
          variety: String(parsed.lot.variety || 'Lúa ST25'),
          areaCong: round2(Number(parsed.lot.areaCong) || 2),
          areaType: parsed.lot.areaType === 'small' ? 'small' : 'large'
        };
        loadLotInputs();
      }
      ledger = importedLedger;
      localStorage.removeItem(BACKUP_KEY);
      saveStorage();
      await refreshVerificationAndUI();
    } catch (err) {
      alert('Không đọc được tệp JSON: ' + err.message);
    } finally {
      event.target.value = '';
    }
  };
  reader.readAsText(file);
}

function computeTotals() {
  let actual = 0;
  let trad = 0;
  ledger.forEach(item => {
    actual += Number(item.co2e) || 0;
    trad += Number(item.tradCo2e) || Number(item.co2e) || 0;
  });
  actual = round2(actual);
  trad = round2(trad);
  const saved = round2(Math.max(0, trad - actual));
  const savedPct = trad > 0 ? Math.round((saved / trad) * 100) : 0;
  return { actual: actual, trad: trad, saved: saved, savedPct: savedPct };
}

function buildPassportUrl(totals) {
  const base = (window.location.protocol === 'http:' || window.location.protocol === 'https:')
    ? window.location.origin + window.location.pathname
    : 'https://anh297626-debug.github.io/agritrace-AI/';

  const headHash = ledger.length > 0 ? ledger[ledger.length - 1].hash.slice(0, 12) : 'none';
  const areaObj = AREA_TYPES[lotInfo.areaType] || AREA_TYPES.large;
  const totalM2 = Math.round(lotInfo.areaCong * areaObj.m2);

  const params = new URLSearchParams({
    tab: 'passport',
    lot: lotInfo.code,
    var: lotInfo.variety,
    m2: String(totalM2),
    cnt: String(ledger.length),
    co2: String(totals.actual),
    trad: String(totals.trad),
    h: headHash,
    ok: chainState.valid ? '1' : '0'
  });

  return base + '?' + params.toString();
}

function copyQrLink() {
  if (!currentPassportUrl) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(currentPassportUrl).then(() => {
      alert('Đã sao chép đường link Hộ chiếu xanh!');
    }).catch(() => {
      prompt('Sao chép đường link bên dưới:', currentPassportUrl);
    });
  } else {
    prompt('Sao chép đường link bên dưới:', currentPassportUrl);
  }
}

function renderTab1Logs() {
  const container = document.getElementById('logList');
  container.innerHTML = '';

  if (ledger.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'note-muted';
    empty.textContent = 'Chưa có bản ghi nào. Bấm "Nạp lại mẫu ST25" hoặc đọc câu nhật ký phía trên.';
    container.appendChild(empty);
    return;
  }

  for (let i = ledger.length - 1; i >= 0; i--) {
    const item = ledger[i];
    const check = chainState.details[i];
    const def = ACTION_DEFS[item.action] || ACTION_DEFS.other;

    const card = document.createElement('div');
    card.className = 'log-item' + (check && !check.ok ? ' log-tampered' : '');

    const head = document.createElement('div');
    head.className = 'log-head';

    const title = document.createElement('strong');
    title.textContent = '#' + (i + 1) + ' • ' + def.label;

    const dateSpan = document.createElement('span');
    dateSpan.className = 'log-date';
    dateSpan.textContent = formatDateVN(item.date);

    head.appendChild(title);
    head.appendChild(dateSpan);

    const detail = document.createElement('div');
    detail.className = 'log-detail';
    detail.textContent =
      item.material + ' — ' + formatNum(item.quantity) + ' ' + item.unit +
      ' | ' + Number(item.areaM2).toLocaleString('vi-VN') + ' m² (' + item.variety + ')' +
      ' | ' + formatNum(item.co2e) + ' kg CO₂e';

    card.appendChild(head);
    card.appendChild(detail);

    if (check && !check.ok) {
      const warn = document.createElement('div');
      warn.className = 'tamper-note';
      warn.textContent = '🚨 ' + check.reason;
      card.appendChild(warn);
    }

    container.appendChild(card);
  }
}

function renderTab2Ledger(totals) {
  const banner = document.getElementById('chainBanner');
  if (ledger.length === 0) {
    banner.className = 'alert-banner alert-info';
    banner.textContent = 'Sổ cái đang trống. Hãy thêm bản ghi mới hoặc nạp bộ mẫu ST25.';
  } else if (chainState.valid) {
    banner.className = 'alert-banner alert-ok';
    banner.textContent = '✅ Chuỗi SHA-256 nguyên vẹn (' + ledger.length + '/' + ledger.length + ' khối hợp lệ).';
  } else {
    banner.className = 'alert-banner alert-error';
    banner.textContent = '🚨 PHÁT HIỆN ĐỨT CHUỖI tại khối #' + (chainState.brokenIndex + 1) + '! Dữ liệu đã bị sửa đổi trái phép.';
  }

  document.getElementById('statBlocks').textContent = String(ledger.length);
  document.getElementById('statTotalCo2').textContent = formatNum(totals.actual) + ' kg';
  document.getElementById('statSavedPct').textContent = totals.savedPct + '%';

  let hasTamperBackup = false;
  try {
    hasTamperBackup = Boolean(localStorage.getItem(BACKUP_KEY));
  } catch (err) {
    hasTamperBackup = false;
  }
  document.getElementById('btnUndoTamper').hidden = !hasTamperBackup;

  currentPassportUrl = buildPassportUrl(totals);
  const qrLink = document.getElementById('qrLink');
  qrLink.href = currentPassportUrl;
  document.getElementById('qrUrlText').textContent = currentPassportUrl;

  const qrImg = document.getElementById('qrImage');
  const qrFallback = document.getElementById('qrFallback');
  const nextQrSrc = 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=' + encodeURIComponent(currentPassportUrl);
  qrImg.onerror = () => {
    qrImg.hidden = true;
    qrFallback.hidden = false;
  };
  if (qrImg.getAttribute('src') !== nextQrSrc) {
    qrFallback.hidden = true;
    qrImg.hidden = false;
    qrImg.src = nextQrSrc;
  }

  const list = document.getElementById('ledgerList');
  list.innerHTML = '';

  if (ledger.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'note-muted';
    empty.textContent = 'Chưa có khối nào trong sổ cái.';
    list.appendChild(empty);
    return;
  }

  ledger.forEach((item, i) => {
    const check = chainState.details[i];
    const ok = check ? check.ok : false;
    const def = ACTION_DEFS[item.action] || ACTION_DEFS.other;

    const block = document.createElement('div');
    block.className = 'block-card ' + (ok ? 'block-ok' : 'block-bad');

    const top = document.createElement('div');
    top.className = 'block-top';

    const title = document.createElement('strong');
    title.textContent = 'Khối #' + (i + 1) + ' — ' + def.label + ' (' + formatDateVN(item.date) + ')';

    const badge = document.createElement('span');
    badge.className = 'badge ' + (ok ? 'badge-ok' : 'badge-bad');
    badge.textContent = check ? check.reason : 'Không rõ';

    top.appendChild(title);
    top.appendChild(badge);

    const body = document.createElement('div');
    body.className = 'block-body';
    body.textContent = item.material + ' • ' + item.variety + ' (' + formatNum(item.quantity) + ' ' + item.unit + ', ' + formatNum(item.co2e) + ' kg CO₂e)';

    const prevLine = document.createElement('div');
    prevLine.className = 'hash-line mono';
    prevLine.textContent = 'prev: ' + shortHash(item.prevHash);

    const hashLine = document.createElement('div');
    hashLine.className = 'hash-line mono';
    hashLine.textContent = 'hash: ' + shortHash(item.hash);

    block.appendChild(top);
    block.appendChild(body);
    block.appendChild(prevLine);
    block.appendChild(hashLine);
    list.appendChild(block);
  });
}

function renderTab3Passport(totals) {
  const scanBanner = document.getElementById('qrScanBanner');
  let displayLot = lotInfo.code;
  let displayVar = lotInfo.variety;
  const areaObj = AREA_TYPES[lotInfo.areaType] || AREA_TYPES.large;
  let displayM2 = Math.round(lotInfo.areaCong * areaObj.m2);
  let displayCnt = ledger.length;
  let displayHash = ledger.length > 0 ? ledger[ledger.length - 1].hash.slice(0, 12) : '—';
  let displayValid = chainState.valid;
  let displayActual = totals.actual;
  let displayTrad = totals.trad;

  if (qrParamsFromUrl) {
    displayLot = qrParamsFromUrl.lot || displayLot;
    displayVar = qrParamsFromUrl.var || displayVar;
    displayM2 = Number(qrParamsFromUrl.m2) || displayM2;
    displayCnt = Number(qrParamsFromUrl.cnt) || displayCnt;
    displayHash = qrParamsFromUrl.h || displayHash;
    displayValid = qrParamsFromUrl.ok === '1';

    const rawCo2 = qrParamsFromUrl.co2;
    const rawTrad = qrParamsFromUrl.trad;
    displayActual = rawCo2 !== null && rawCo2 !== '' && Number.isFinite(Number(rawCo2)) ? Number(rawCo2) : totals.actual;
    displayTrad = rawTrad !== null && rawTrad !== '' && Number.isFinite(Number(rawTrad)) ? Number(rawTrad) : totals.trad;

    scanBanner.hidden = false;
    scanBanner.className = 'alert-banner ' + (displayValid ? 'alert-info' : 'alert-error');
    scanBanner.textContent =
      'Đã mở từ mã QR — Lô ' + displayLot + ' (' + displayCnt + ' mốc, hash ' + displayHash + '). ' +
      'Bản demo tĩnh hiển thị tóm tắt từ tham số QR và dòng thời gian mẫu trên thiết bị này.';
  } else {
    scanBanner.hidden = true;
  }

  const displaySaved = round2(Math.max(0, displayTrad - displayActual));
  const displaySavedPct = displayTrad > 0 ? Math.round((displaySaved / displayTrad) * 100) : 0;

  const safety = document.getElementById('ppSafetyBadge');
  const chemSprays = ledger.filter(x => x.action === 'pesticide_chemical').sort((a, b) => a.date.localeCompare(b.date));
  const harvests = ledger.filter(x => x.action === 'harvest').sort((a, b) => a.date.localeCompare(b.date));

  if (chemSprays.length === 0) {
    safety.className = 'safety-box safety-ok';
    safety.textContent = '✅ Không ghi nhận thuốc BVTV hóa học trong danh sách hiện tại.';
  } else {
    const lastSpray = new Date(chemSprays[chemSprays.length - 1].date + 'T00:00:00');
    const refDate = harvests.length > 0
      ? new Date(harvests[harvests.length - 1].date + 'T00:00:00')
      : new Date();
    const diffDays = Math.floor((refDate - lastSpray) / 86400000);
    if (diffDays < 14) {
      safety.className = 'safety-box safety-warn';
      safety.textContent = '⚠️ Có ghi nhận thuốc BVTV hóa học gần đây (' + Math.max(0, diffDays) + ' ngày) — cần đối chiếu thời gian cách ly trên nhãn trước khi thu hoạch.';
    } else {
      safety.className = 'safety-box safety-ok';
      safety.textContent = '✅ Lần phun thuốc BVTV gần nhất cách đây ' + diffDays + ' ngày (vui lòng đối chiếu nhãn thuốc thực tế).';
    }
  }

  // V15/V20 B2C STORYTELLING LOGIC (chạy sau khi đã tính trạng thái safety)
  const b2cView = document.getElementById('ppB2cView');
  if (qrParamsFromUrl && b2cView) {
    b2cView.hidden = false;
    document.getElementById('b2cTitle').textContent = `Nông Sản Sạch: ${displayVar}`;
    document.getElementById('b2cCo2Saved').textContent = formatNum(displaySaved) + ' kg';
    const hasAWD = ledger.some(x => x.action === 'water_awd' || x.action === 'irrigation_drip');
    document.getElementById('b2cWaterSaved').textContent = hasAWD ? 'Có áp dụng' : 'Không';
    document.getElementById('b2cSafeDays').textContent = safety.className.includes('safety-ok') ? 'Đạt chuẩn' : 'Chờ xác minh';
  } else if (b2cView) {
    b2cView.hidden = true;
  }

  document.getElementById('ppLotCode').textContent = displayLot;
  document.getElementById('ppVariety').textContent = displayVar;
  document.getElementById('ppArea').textContent = Number(displayM2).toLocaleString('vi-VN') + ' m²';
  document.getElementById('ppRecordCount').textContent = String(displayCnt);
  document.getElementById('ppShortHash').textContent = displayHash;

  const badge = document.getElementById('ppStatusBadge');
  if (displayCnt === 0) {
    badge.className = 'badge badge-info';
    badge.textContent = 'Chưa có dữ liệu';
  } else if (displayValid) {
    badge.className = 'badge badge-ok';
    badge.textContent = 'Xác thực SHA-256';
  } else {
    badge.className = 'badge badge-bad';
    badge.textContent = 'Cảnh báo sửa dữ liệu';
  }

  document.getElementById('ppCarbonActual').textContent = formatNum(displayActual) + ' kg CO₂e';
  document.getElementById('ppCarbonTrad').textContent = formatNum(displayTrad) + ' kg CO₂e';
  document.getElementById('ppCarbonSaved').textContent = formatNum(displaySaved) + ' kg CO₂e';
  document.getElementById('ppSavedPct').textContent = displaySavedPct + '%';

  const maxVal = Math.max(displayActual, displayTrad, 1);
  document.getElementById('ppBarActual').style.width = Math.round((displayActual / maxVal) * 100) + '%';
  document.getElementById('ppBarTrad').style.width = Math.round((displayTrad / maxVal) * 100) + '%';

  const timeline = document.getElementById('ppTimeline');
  timeline.innerHTML = '';

  if (ledger.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'note-muted';
    empty.textContent = 'Chưa có mốc canh tác nào.';
    timeline.appendChild(empty);
    return;
  }

  ledger.forEach((item, i) => {
    const check = chainState.details[i];
    const ok = check ? check.ok : true;
    const def = ACTION_DEFS[item.action] || ACTION_DEFS.other;

    const row = document.createElement('div');
    row.className = 'tl-item';

    const dot = document.createElement('span');
    dot.className = 'tl-dot ' + (ok ? 'tl-ok' : 'tl-bad');

    const content = document.createElement('div');
    content.className = 'tl-content';

    const dateEl = document.createElement('div');
    dateEl.className = 'tl-date';
    dateEl.textContent = formatDateVN(item.date) + ' • Khối #' + (i + 1) + ' • ' + item.variety;

    const titleEl = document.createElement('div');
    titleEl.className = 'tl-title';
    titleEl.textContent = def.label + ' — ' + item.material;

    const metaEl = document.createElement('div');
    metaEl.className = 'tl-meta';
    metaEl.textContent =
      formatNum(item.quantity) + ' ' + item.unit + ' | ' +
      formatNum(item.co2e) + ' kg CO₂e' + (ok ? '' : ' | 🚨 ' + check.reason);

    content.appendChild(dateEl);
    content.appendChild(titleEl);
    content.appendChild(metaEl);

    row.appendChild(dot);
    row.appendChild(content);
    timeline.appendChild(row);
  });
}

function renderAll() {
  const totals = computeTotals();
  renderTab1Logs();
  renderTab2Ledger(totals);
  renderTab3Passport(totals);
}

async function refreshVerificationAndUI() {
  chainState = await verifyChain(ledger);
  renderAll();
}

function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const loginEl = document.getElementById('loginScreen');
  const appEl = document.getElementById('appContainer');

  if (params.get('tab') === 'passport') {
    if (params.get('lot')) {
      qrParamsFromUrl = {
        lot: params.get('lot'),
        var: params.get('var'),
        m2: params.get('m2'),
        cnt: params.get('cnt'),
        co2: params.get('co2'),
        trad: params.get('trad'),
        h: params.get('h'),
        ok: params.get('ok')
      };
    }
    // Người tiêu dùng quét mã QR -> bỏ qua màn hình đăng nhập, mở thẳng Hộ chiếu xanh B2C
    if (loginEl) loginEl.style.display = 'none';
    if (appEl) appEl.style.display = 'block';
    activateHtxMode();
    openTab('passport');
  } else if (params.get('tab') === 'camera') {
    if (loginEl) loginEl.style.display = 'none';
    if (appEl) appEl.style.display = 'block';
    activateHtxMode();
    openTab('camera');
  } else {
    // Mặc định mở màn hình đăng nhập V20
    if (loginEl) loginEl.style.display = 'flex';
    if (appEl) appEl.style.display = 'none';
  }
}

async function initApp() {
  window.__agritraceLoaded = true;

  const voiceInput = document.getElementById('voiceText');
  if (voiceInput) {
    voiceInput.addEventListener('input', () => {
      const status = document.getElementById('voiceStatus');
      if (status && status.textContent.indexOf('Hãy đọc mic') !== -1) {
        status.textContent = '';
      }
    });
  }

  populateCropSelect('lotCropSelect', true);
  populateCropSelect('trainCropSelect', false);

  try {
    const savedLot = localStorage.getItem(LOT_KEY);
    if (savedLot) lotInfo = Object.assign(lotInfo, JSON.parse(savedLot));
  } catch (err) {
    // Giữ giá trị mặc định
  }
  loadLotInputs();
  if (typeof syncLotSummary === 'function') syncLotSummary();

  try {
    const savedSamples = localStorage.getItem(PLANT_SAMPLES_KEY);
    if (savedSamples) plantSamples = JSON.parse(savedSamples);
  } catch (err) {
    plantSamples = [];
  }
  renderPlantSampleList();

  try {
    const savedLedger = localStorage.getItem(STORAGE_KEY);
    if (savedLedger) ledger = JSON.parse(savedLedger);
  } catch (err) {
    ledger = [];
  }

  readUrlParams();
  fetchWeather();

  let alreadySeeded = false;
  try {
    alreadySeeded = Boolean(localStorage.getItem(INIT_FLAG));
  } catch (err) {
    alreadySeeded = false;
  }

  if (ledger.length === 0 && !alreadySeeded) {
    try {
      await seedSampleData();
    } catch (err) {
      document.getElementById('chainBanner').className = 'alert-banner alert-error';
      document.getElementById('chainBanner').textContent = err.message;
      renderAll();
    }
  } else {
    await refreshVerificationAndUI();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

/* ========================================================================
 * EXTENSION V20: ROLE TOGGLE, TOAST, CARBON DASHBOARD, TTS, PRINT QR,
 * KHMER I18N, LOGIN/KIOSK & CONVERSATIONAL AI RẢNH TAY
 * ======================================================================== */
let currentRole = 'farmer';
let toastTimer = null;
let farmerUndoBackup = null;

function showToast(message, showUndo = false) {
  const toast = document.getElementById('toastUndo');
  const msgEl = document.getElementById('toastMsg');
  if (!toast || !msgEl) return;
  const undoBtn = toast.querySelector('.toast-undo-btn');
  msgEl.textContent = message;
  if (undoBtn) undoBtn.hidden = !showUndo;
  toast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, showUndo ? 6000 : 3500);
}

function switchRole(role) {
  currentRole = role === 'htx' ? 'htx' : 'farmer';
  document.body.setAttribute('data-role', currentRole);

  const btnFarmer = document.getElementById('btnRoleFarmer');
  const btnHtx = document.getElementById('btnRoleHtx');
  if (btnFarmer) btnFarmer.className = 'role-btn ' + (currentRole === 'farmer' ? 'active' : '');
  if (btnHtx) btnHtx.className = 'role-btn ' + (currentRole === 'htx' ? 'active' : '');

  const advUI = document.getElementById('advancedVoiceUI');
  const kioskUI = document.getElementById('kioskVoiceUI');
  const htxDash = document.getElementById('htxMasterDash');
  const homeBtn = document.getElementById('btnEmergencyHome');

  if (camStream) stopCamera(true);

  if (currentRole === 'farmer') {
    if (advUI) advUI.style.display = 'none';
    if (kioskUI) kioskUI.hidden = false;
    if (htxDash) htxDash.style.display = 'none';
    if (homeBtn) homeBtn.hidden = false;
    openTab('voice');
    renderFarmerDashboard();
  } else {
    if (advUI) advUI.style.display = 'block';
    if (kioskUI) kioskUI.hidden = true;
    if (htxDash) htxDash.style.display = 'block';
    if (homeBtn) homeBtn.hidden = true;
    openTab('voice');
  }
}

async function quickLog(action, material) {
  farmerUndoBackup = JSON.stringify(ledger);

  const fields = {
    date: todayISO(),
    action: action,
    material: material,
    quantity: (action === 'fertilizer_chemical' && material.includes('10kg')) ? 10 : 1,
    unit: (action === 'fertilizer_chemical' && material.includes('10kg')) ? 'kg' : 'lần',
    areaCong: lotInfo.areaCong,
    areaType: lotInfo.areaType,
    variety: lotInfo.variety,
    rawText: 'Ghi nhanh từ nút 1 chạm'
  };

  try {
    const prevHash = ledger.length > 0 ? ledger[ledger.length - 1].hash : GENESIS_HASH;
    const entry = await createSignedEntry(fields, prevHash, ledger.length);
    ledger.push(entry);
    saveStorage();
    await refreshVerificationAndUI();
    showToast('✅ Đã lưu: ' + material, true);
  } catch (err) {
    showToast('❌ ' + err.message, false);
  }
}

async function undoLastFarmerLog() {
  if (!farmerUndoBackup) return;
  ledger = JSON.parse(farmerUndoBackup);
  saveStorage();
  await refreshVerificationAndUI();
  const toast = document.getElementById('toastUndo');
  if (toast) toast.hidden = true;
  farmerUndoBackup = null;
  showToast('↩️ Đã hoàn tác bản ghi vừa thêm.', false);
}

function renderFarmerDashboard() {
  const fmLotInfo = document.getElementById('farmerLotInfo');
  if (fmLotInfo) {
    const areaLabel = lotInfo.areaType === 'small' ? 'công nhỏ' : 'công lớn';
    fmLotInfo.textContent = `Lô ${lotInfo.code || 'AG-ST25-2026'} • ${String(lotInfo.areaCong).replace('.', ',')} ${areaLabel} ${lotInfo.variety || 'Lúa ST25'}`;
  }

  const fmActivityCount = document.getElementById('fmActivityCount');
  const fmSafeDays = document.getElementById('fmSafeDays');
  const fmCropAge = document.getElementById('fmCropAge');
  const fmNetZeroBar = document.getElementById('fmNetZeroBar');
  const fmNetZeroText = document.getElementById('fmNetZeroText');
  const fmTotalCost = document.getElementById('fmTotalCost');
  const fmYieldPred = document.getElementById('fmYieldPred');
  const fmProfitNote = document.getElementById('fmProfitNote');
  const fmCredits = document.getElementById('fmCarbonCredits');
  const fmCreditVal = document.getElementById('fmCarbonValue');
  const logList = document.getElementById('farmerLogList');

  if (!fmActivityCount || !fmSafeDays || !logList) return;

  if (ledger.length === 0) {
    fmActivityCount.textContent = '0';
    fmSafeDays.textContent = 'An toàn';
    fmSafeDays.className = 'fm-val fm-safe';
    if (fmCropAge) fmCropAge.textContent = '0';
    if (fmTotalCost) fmTotalCost.textContent = '0 đ';
    if (fmYieldPred) fmYieldPred.textContent = '0 kg/công';
    if (fmProfitNote) {
      fmProfitNote.textContent = 'Chưa có dữ liệu chi phí vật tư.';
      fmProfitNote.style.background = '#f8fafc';
      fmProfitNote.style.color = '#475569';
    }
    if (fmCredits) fmCredits.textContent = '0';
    if (fmCreditVal) fmCreditVal.textContent = '0 VNĐ';
    logList.innerHTML = '<p class="note-muted" style="margin-top:0;">Chưa ghi nhận hoạt động nào.</p>';
    if (fmNetZeroBar) fmNetZeroBar.style.width = '0%';
    if (fmNetZeroText) fmNetZeroText.textContent = 'Đã giảm 0 kg CO₂e so với truyền thống.';
  } else {
    fmActivityCount.textContent = String(ledger.length);

    let lastChemDate = null;
    let totalActual = 0;
    let totalTrad = 0;
    const sorted = [...ledger].sort((a, b) => new Date(b.date) - new Date(a.date));

    sorted.forEach(item => {
      if (item.action === 'pesticide_chemical' && !lastChemDate) {
        lastChemDate = new Date(item.date + 'T00:00:00');
      }
      totalActual += Number(item.co2e) || 0;
      // Đồng bộ đúng trường tradCo2e giống computeTotals()
      totalTrad += Number(item.tradCo2e) || Number(item.co2e) || 0;
    });

    // V15/V20 Economic calculations (minh họa)
    let totalCost = 0;
    let yieldPred = 750; // kg/công nền
    const costPerKgUre = 15000;
    const costPerLitPest = 120000;
    const costPerKgBio = 25000;

    sorted.forEach(item => {
      const qty = Number(item.quantity) || 0;
      if (item.action === 'fertilizer_chemical') totalCost += qty * costPerKgUre;
      else if (item.action === 'pesticide_chemical') totalCost += qty * costPerLitPest;
      else if (item.action === 'fertilizer_organic') totalCost += qty * costPerKgBio;
      else if (item.action === 'pesticide_bio') totalCost += qty * 80000;
      else if (item.action === 'sowing') totalCost += qty * 18000;

      if (item.action === 'water_awd') yieldPred += 15;
      if (item.action === 'fertilizer_organic') yieldPred += 10;
    });

    const hasDisease = sorted.some(item => item.action === 'inspection' && item.warnings && item.warnings.some(w => String(w).includes('ĐÁNH GIÁ')));
    if (hasDisease) yieldPred -= 50;
    yieldPred = Math.max(1, yieldPred);

    const areaCong = Math.max(1, Number(lotInfo.areaCong) || 1);
    const costPerCong = totalCost / areaCong;

    if (fmTotalCost) fmTotalCost.textContent = Math.round(costPerCong).toLocaleString('vi-VN') + ' đ';
    if (fmYieldPred) fmYieldPred.textContent = yieldPred.toLocaleString('vi-VN') + ' kg/công';

    if (fmProfitNote) {
      if (totalCost > 0) {
        const breakEvenPrice = costPerCong / yieldPred;
        if (breakEvenPrice < 7000) {
          fmProfitNote.innerHTML = `Giá lúa hòa vốn: <strong>${Math.round(breakEvenPrice).toLocaleString('vi-VN')} đ/kg</strong>. Khá an toàn so với mặt bằng tham khảo!`;
          fmProfitNote.style.background = '#dcfce7';
          fmProfitNote.style.color = '#166534';
        } else {
          fmProfitNote.innerHTML = `Giá lúa hòa vốn: <strong>${Math.round(breakEvenPrice).toLocaleString('vi-VN')} đ/kg</strong>. Chi phí đang hơi cao, cần tối ưu vật tư.`;
          fmProfitNote.style.background = '#fffbeb';
          fmProfitNote.style.color = '#92400e';
        }
      } else {
        fmProfitNote.textContent = 'Chưa phát sinh chi phí vật tư định giá.';
        fmProfitNote.style.background = '#f8fafc';
        fmProfitNote.style.color = '#475569';
      }
    }

    // Net-Zero & Carbon Wallet
    const savedCo2 = round2(Math.max(0, totalTrad - totalActual));
    const pct = totalTrad > 0 ? Math.min(100, (savedCo2 / totalTrad) * 100) : 0;

    if (fmCredits && fmCreditVal) {
      const credits = savedCo2 / 1000; // 1 tín chỉ = 1 tấn CO2e
      const creditValueVND = credits * 5 * 25000; // tạm tính 5 USD/tấn, 25.000 đ/USD
      fmCredits.textContent = credits > 0 ? credits.toFixed(3) : '0';
      fmCreditVal.textContent = Math.round(creditValueVND).toLocaleString('vi-VN') + ' VNĐ';
    }

    if (fmNetZeroBar) fmNetZeroBar.style.width = Math.round(pct) + '%';
    if (fmNetZeroText) {
      if (savedCo2 > 0) {
        fmNetZeroText.innerHTML = `Tuyệt vời! Đã giảm <strong style="color:var(--brand-700);">${formatNum(savedCo2)} kg CO₂e</strong> (${Math.round(pct)}%) so với canh tác truyền thống.`;
      } else {
        fmNetZeroText.textContent = 'Đang theo dõi lượng CO₂e phát thải...';
      }
    }

    if (!lastChemDate) {
      fmSafeDays.textContent = 'An toàn';
      fmSafeDays.className = 'fm-val fm-safe';
    } else {
      const days = Math.floor((new Date() - lastChemDate) / 86400000);
      if (days < 14) {
        fmSafeDays.textContent = '< 14 ngày';
        fmSafeDays.className = 'fm-val fm-warn';
      } else {
        fmSafeDays.textContent = 'An toàn';
        fmSafeDays.className = 'fm-val fm-safe';
      }
    }

    logList.innerHTML = '';
    sorted.slice(0, 3).forEach(item => {
      const def = ACTION_DEFS[item.action] || ACTION_DEFS.other;
      const div = document.createElement('div');
      div.className = 'log-item';
      const head = document.createElement('div');
      head.className = 'log-head';
      const titleSpan = document.createElement('span');
      titleSpan.textContent = def.label;
      const dateSpan = document.createElement('span');
      dateSpan.className = 'log-date';
      dateSpan.textContent = formatDateVN(item.date);
      head.appendChild(titleSpan);
      head.appendChild(dateSpan);

      const det = document.createElement('div');
      det.className = 'log-detail';
      det.textContent = item.material;
      div.appendChild(head);
      div.appendChild(det);
      logList.appendChild(div);
    });
  }

  // Tuổi cây (sowingDate)
  if (fmCropAge) {
    if (lotInfo.sowingDate) {
      const days = Math.floor((new Date() - new Date(lotInfo.sowingDate + 'T00:00:00')) / 86400000);
      fmCropAge.textContent = String(Math.max(0, days));
    } else {
      fmCropAge.textContent = '45';
    }
    fmCropAge.className = 'fm-val fm-safe';
  }
}

// Hook vào renderAll để cập nhật Dashboard Nông dân mỗi khi dữ liệu thay đổi
const originalRenderAll = renderAll;
renderAll = function() {
  originalRenderAll();
  if (document.body.getAttribute('data-role') === 'farmer') {
    renderFarmerDashboard();
  }
};

// ================= V16/V20 ZERO-TECH FEATURES =================

// 1. Trợ lý Ảo (Text to Speech)
function speakAgronomyInsights() {
  if (!('speechSynthesis' in window)) {
    showToast('Trình duyệt của bạn không hỗ trợ đọc giọng nói.');
    return;
  }

  const warnBox = document.getElementById('parseWarnings');
  if (!warnBox || warnBox.hidden) return;

  const items = warnBox.querySelectorAll('.warning-item');
  let textToSpeak = 'Báo cáo từ Trợ lý AI. ';
  items.forEach(item => {
    const cleanText = item.textContent.replace(/[\u{1F300}-\u{1FAFF}]|[\u{2600}-\u{27BF}]|⚠️/gu, '').trim();
    if (cleanText) textToSpeak += cleanText + '. ';
  });

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(textToSpeak);
  utterance.lang = 'vi-VN';
  utterance.rate = 1.0;
  utterance.pitch = 1.0;

  const btn = document.getElementById('btnSpeak');
  const originalText = btn ? btn.innerHTML : '';
  const resetBtn = () => {
    if (!btn) return;
    btn.innerHTML = originalText;
    btn.onclick = speakAgronomyInsights;
  };

  if (btn) {
    btn.innerHTML = '🔊 Đang đọc... (Bấm để dừng)';
    btn.onclick = () => {
      window.speechSynthesis.cancel();
      resetBtn();
    };
  }

  utterance.onend = resetBtn;
  utterance.onerror = resetBtn;
  window.speechSynthesis.speak(utterance);
}

// 2. In Thẻ Ruộng Mica (escape HTML + xử lý ảnh cache & fallback không bị treo)
function printQrCard() {
  if (!currentPassportUrl) {
    showToast('Chưa có mã QR để in. Hãy ghi nhận ít nhất 1 nhật ký.');
    return;
  }

  let printArea = document.getElementById('printCardArea');
  if (!printArea) {
    printArea = document.createElement('div');
    printArea.id = 'printCardArea';
    document.body.appendChild(printArea);
  }

  const safeLotCode = escapeHtml(lotInfo.code || 'AG-ST25-2026');
  const safeVariety = escapeHtml(lotInfo.variety || 'Lúa ST25');
  const qrSrc = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&data=' + encodeURIComponent(currentPassportUrl);

  printArea.innerHTML = `
    <div style="font-family: system-ui, sans-serif; display:flex; flex-direction:column; align-items:center; height:100%; justify-content:center; padding:12px;">
      <h2 style="color:#166534; margin:0 0 8px 0; font-size:22px;">THẺ RUỘNG THÔNG MINH</h2>
      <p style="font-size:15px; margin:0 0 4px 0;"><strong>Hợp tác xã Nông nghiệp An Giang</strong></p>
      <div style="width:82%; border-top:2px dashed #166534; margin:12px 0;"></div>

      <p style="font-size:21px; font-weight:800; margin:8px 0;">LÔ: ${safeLotCode}</p>
      <p style="font-size:17px; margin:0 0 16px 0;">Giống: ${safeVariety}</p>

      <img id="printQrImgEl" src="${qrSrc}" alt="QR Code" style="width:200px; height:200px; border:2px solid #cbd5e1; padding:8px; border-radius:10px; background:#fff;" />

      <p style="font-size:13px; margin-top:18px; color:#475569; text-align:center; line-height:1.45;">
        Dành cho Cán bộ HTX &amp; Nông dân:<br>Quét mã này để mở Hộ chiếu xanh và báo cáo nhanh ngoài đồng.
      </p>
    </div>
  `;

  let printed = false;
  const cleanup = () => {
    window.removeEventListener('afterprint', cleanup);
    setTimeout(() => {
      const area = document.getElementById('printCardArea');
      if (area && area.parentNode) area.parentNode.removeChild(area);
    }, 600);
  };
  const triggerPrint = () => {
    if (printed) return;
    printed = true;
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 3000);
  };

  const img = printArea.querySelector('#printQrImgEl');
  if (img && img.complete && img.naturalWidth > 0) {
    triggerPrint();
  } else if (img) {
    img.onload = triggerPrint;
    img.onerror = () => {
      showToast('Không tải được ảnh QR (có thể ngoại tuyến). Sẽ mở bản in văn bản.');
      triggerPrint();
    };
    setTimeout(triggerPrint, 2500);
  } else {
    triggerPrint();
  }
}

// 3. Đa ngôn ngữ (Tiếng Việt / Khmer) — sửa selector .brand-title & kiểm tra null đầy đủ
let isKhmer = false;
function toggleKhmer() {
  isKhmer = !isKhmer;
  const btn = document.getElementById('btnLangToggle');
  const brandTitle = document.querySelector('.brand-title');
  const voiceStatus = document.getElementById('voiceStatus');
  const roleLabel = document.getElementById('roleLabelText');
  const btnFarmer = document.getElementById('btnRoleFarmer');
  const btnHtx = document.getElementById('btnRoleHtx');
  const btnLogout = document.getElementById('btnLogout');
  const txtHome = document.getElementById('txtEmergencyHome');
  const greeting = document.querySelector('.farmer-greeting');
  const kioskTitle = document.getElementById('kioskVoiceTitle');

  const navLabelsVI = { voice: 'Nhật Ký', camera: 'Mắt AI', hash: 'Sổ Cái', passport: 'B2C / In QR' };
  const navLabelsKM = { voice: 'កំណត់ហេតុ', camera: 'កាមេរ៉ា AI', hash: 'សៀវភៅធំ', passport: 'កូដ QR' };

  if (isKhmer) {
    if (btn) btn.textContent = '🇰🇭 ភាសាខ្មែរ';
    if (brandTitle) brandTitle.innerHTML = 'AgriTrace <span>កសិកម្ម V28</span>';
    if (voiceStatus) voiceStatus.textContent = 'រួចរាល់សម្រាប់ការវិភាគ (Sẵn sàng phân tích)';
    if (roleLabel) roleLabel.textContent = 'តួនាទី៖';
    if (btnFarmer) btnFarmer.textContent = 'កសិករ';
    if (btnHtx) btnHtx.textContent = 'សហករណ៍';
    if (btnLogout) btnLogout.textContent = 'ចេញ';
    if (txtHome) txtHome.textContent = 'ទំព័រដើម';
    if (greeting) greeting.textContent = 'អរុណសួស្តី ពូទឺ!';
    if (kioskTitle) kioskTitle.textContent = 'ជំនួយការ AI និយាយផ្ទាល់ (Kiosk)';
    document.querySelectorAll('.nav-item').forEach(el => {
      const span = el.querySelector('span');
      const tab = el.getAttribute('data-tab');
      if (span && navLabelsKM[tab]) span.textContent = navLabelsKM[tab];
    });
  } else {
    if (btn) btn.textContent = '🇻🇳 Tiếng Việt';
    if (brandTitle) brandTitle.innerHTML = 'AgriTrace <span>AI V28</span>';
    if (voiceStatus) voiceStatus.textContent = 'Trợ lý AI sẵn sàng...';
    if (roleLabel) roleLabel.textContent = 'Góc nhìn:';
    if (btnFarmer) btnFarmer.textContent = 'Nông dân';
    if (btnHtx) btnHtx.textContent = 'Quản trị HTX';
    if (btnLogout) btnLogout.textContent = 'Đổi tài khoản';
    if (txtHome) txtHome.textContent = 'Về trang chính';
    if (greeting) greeting.textContent = 'Chào buổi sáng, chú Tư!';
    if (kioskTitle) kioskTitle.textContent = 'Trợ lý AI Rảnh Tay (Chế độ Kiosk)';
    document.querySelectorAll('.nav-item').forEach(el => {
      const span = el.querySelector('span');
      const tab = el.getAttribute('data-tab');
      if (span && navLabelsVI[tab]) span.textContent = navLabelsVI[tab];
    });
  }
}

// ================= V18/V20 LOGIN, LOGOUT & KIOSK MODE =================
let loginStream = null;
let loginScanTimer = null;

function loginHtx() {
  const uEl = document.getElementById('htxUser');
  const pEl = document.getElementById('htxPass');
  const errU = document.getElementById('htxErrUser');
  const errP = document.getElementById('htxErrPass');
  const u = uEl ? uEl.value.trim() : '';
  const p = pEl ? pEl.value.trim() : '';
  
  if (errU) errU.hidden = true;
  if (errP) errP.hidden = true;

  if (!u) {
    if (errU) errU.hidden = false;
    return;
  }
  if (!p) {
    if (errP) errP.hidden = false;
    return;
  }

  // Strict check for demo
  if (u === 'admin' && p === '123456') {
    const loginEl = document.getElementById('loginScreen');
    const appEl = document.getElementById('appContainer');
    if (loginEl) loginEl.style.display = 'none';
    if (appEl) appEl.style.display = 'block';
    activateHtxMode();
    showToast('✅ Đăng nhập Quản trị HTX thành công.');
  } else {
    if (errP) errP.hidden = false;
    showToast('⚠️ Sai tên đăng nhập hoặc mật khẩu (demo: admin / 123456).');
  }
}

function demoQrLoginSuccess() {
  cancelQrLogin();
  const loginEl = document.getElementById('loginScreen');
  const appEl = document.getElementById('appContainer');
  if (loginEl) loginEl.style.display = 'none';
  if (appEl) appEl.style.display = 'block';
  activateFarmerKioskMode();
}

async function startQrLogin() {
  const wrap = document.getElementById('loginCamWrap');
  const video = document.getElementById('loginVideo');
  if (!wrap || !video) return;

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('Thiết bị chưa có camera — bạn có thể bấm "Vào nhanh Demo Nông dân".');
    return;
  }

  wrap.hidden = false;
  try {
    loginStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    video.srcObject = loginStream;
    if (loginScanTimer) clearTimeout(loginScanTimer);
    loginScanTimer = setTimeout(() => {
      if (!wrap.hidden) {
        demoQrLoginSuccess();
      }
    }, 2500);
  } catch (err) {
    showToast('Không mở được camera: ' + err.message + ' — hãy dùng nút Vào nhanh Demo.');
    wrap.hidden = true;
  }
}

function cancelQrLogin() {
  if (loginScanTimer) {
    clearTimeout(loginScanTimer);
    loginScanTimer = null;
  }
  const wrap = document.getElementById('loginCamWrap');
  if (wrap) wrap.hidden = true;
  if (loginStream) {
    loginStream.getTracks().forEach(t => t.stop());
    loginStream = null;
  }
}

function activateHtxMode() {
  switchRole('htx');
}

function activateFarmerKioskMode() {
  switchRole('farmer');
  showToast('🌱 Chào chú Tư! Chế độ Kiosk & Trò chuyện AI rảnh tay đã bật.');
}

function logoutApp() {
  if (isConvMode) toggleConversationMode();
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (typeof stopCamera === 'function') stopCamera(true);
  cancelQrLogin();

  const appEl = document.getElementById('appContainer');
  const loginEl = document.getElementById('loginScreen');
  if (appEl) appEl.style.display = 'none';
  if (loginEl) loginEl.style.display = 'flex';
}

function forceHome() {
  if (typeof stopCamera === 'function') stopCamera(true);
  openTab('voice');
}

function openConvPanelFromHtx() {
  const kioskUI = document.getElementById('kioskVoiceUI');
  if (kioskUI) {
    kioskUI.hidden = !kioskUI.hidden;
    if (!kioskUI.hidden) {
      kioskUI.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

// Auto-TTS modification (ĐÃ SỬA ReferenceError: khai báo warnBox trước khi kiểm tra)
const origShowParsedForm = showParsedForm;
showParsedForm = function(parsed, metaText) {
  origShowParsedForm(parsed, metaText);

  if (currentRole === 'farmer' && !isConvMode) {
    const btnSpeak = document.getElementById('btnSpeak');
    const warnBox = document.getElementById('parseWarnings');
    if (btnSpeak && warnBox && !warnBox.hidden) {
      setTimeout(() => {
        if (!isConvMode) speakAgronomyInsights();
      }, 500);
    }
  }
};

// ================= V19/V20 CONVERSATIONAL AI MODE =================
let isConvMode = false;
let convRecognition = null;

function appendConvMessage(role, text) {
  const log = document.getElementById('convLog');
  if (!log) return;
  const bubble = document.createElement('div');
  bubble.className = 'conv-msg ' + (role === 'user' ? 'conv-msg-user' : 'conv-msg-ai');
  const label = document.createElement('strong');
  label.textContent = role === 'user' ? 'Chú Tư: ' : 'Trợ lý AI: ';
  const body = document.createElement('span');
  body.textContent = text;
  bubble.appendChild(label);
  bubble.appendChild(body);
  log.appendChild(bubble);
  log.scrollTop = log.scrollHeight;
}

function setConvButtonState(active) {
  const btn = document.getElementById('btnConvMode');
  const status = document.getElementById('convStatus');
  if (!btn) return;
  if (active) {
    btn.innerHTML = '🛑 Tắt Trò Chuyện';
    btn.style.background = '#ef4444';
    if (status) status.hidden = false;
  } else {
    btn.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      Bật Chế độ Trò Chuyện Trực Tiếp (Rảnh tay)
    `;
    btn.style.background = '#f59e0b';
    if (status) status.hidden = true;
  }
}

function toggleConversationMode() {
  isConvMode = !isConvMode;
  if (isConvMode) {
    setConvButtonState(true);
    startContinuousListening();
  } else {
    setConvButtonState(false);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (convRecognition) {
      try { convRecognition.stop(); } catch (err) {}
    }
  }
}

function startContinuousListening() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const status = document.getElementById('convStatus');
  if (!SpeechRec) {
    isConvMode = false;
    setConvButtonState(false);
    showToast('Trình duyệt không hỗ trợ micro liên tục — bạn hãy gõ hoặc bấm câu mẫu bên dưới nhé.');
    return;
  }

  convRecognition = new SpeechRec();
  convRecognition.lang = 'vi-VN';
  convRecognition.continuous = false;
  convRecognition.interimResults = false;

  convRecognition.onstart = () => {
    if (status) status.textContent = '🎤 Máy đang nghe chú Tư nói...';
  };

  convRecognition.onresult = (e) => {
    const text = e.results[0][0].transcript;
    if (status) status.textContent = '🧠 AI đang xử lý: "' + text + '"';
    processConversationalIntent(text);
  };

  convRecognition.onerror = (e) => {
    const fatalErrors = ['not-allowed', 'service-not-allowed', 'audio-capture'];
    if (fatalErrors.includes(e.error)) {
      isConvMode = false;
      setConvButtonState(false);
      showToast('⚠️ Chưa có quyền micro (' + e.error + '). Hãy cấp quyền hoặc gõ/chọn câu mẫu để thử hội thoại.');
      return;
    }
    if (e.error !== 'no-speech' && e.error !== 'aborted' && isConvMode) {
      if (status) status.textContent = 'Lỗi nghe: ' + e.error + ' (đang thử lại...)';
      setTimeout(() => {
        if (isConvMode && convRecognition && (!('speechSynthesis' in window) || !window.speechSynthesis.speaking)) {
          try { convRecognition.start(); } catch (err) {}
        }
      }, 1200);
    }
  };

  convRecognition.onend = () => {
    if (isConvMode && (!('speechSynthesis' in window) || !window.speechSynthesis.speaking)) {
      setTimeout(() => {
        if (isConvMode && convRecognition) {
          try { convRecognition.start(); } catch (err) {}
        }
      }, 300);
    }
  };

  try { convRecognition.start(); } catch (err) {}
}

function speakReply(text, callback) {
  appendConvMessage('ai', text);
  const status = document.getElementById('convStatus');

  if (!('speechSynthesis' in window)) {
    if (callback) callback();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'vi-VN';
  utterance.rate = 1.0;

  if (status && isConvMode) status.textContent = '🔊 AI đang trả lời...';

  const done = () => {
    if (isConvMode) {
      if (status) status.textContent = '🎤 Máy đang nghe...';
      if (convRecognition) {
        try { convRecognition.start(); } catch (e) {}
      }
    }
    if (callback) callback();
  };

  utterance.onend = done;
  utterance.onerror = done;
  window.speechSynthesis.speak(utterance);
}

function sendConvSample(text) {
  processConversationalIntent(text);
}

function submitConvText() {
  const input = document.getElementById('convTextInput');
  if (!input) return;
  const val = input.value.trim();
  if (!val) return;
  input.value = '';
  processConversationalIntent(val);
}

async function processConversationalIntent(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return;

  appendConvMessage('user', text);
  const parsed = parseAgriText(text);
  const voiceInput = document.getElementById('voiceText');

  if (parsed.action === 'consultation') {
    const insights = generateAgronomyReasoning(parsed);
    let reply = 'Dạ chú Tư, ';
    if (insights.length > 0) {
      reply += insights[0].replace(/[\u{1F300}-\u{1FAFF}]|[\u{2600}-\u{27BF}]|⚠️/gu, '').trim();
    } else {
      reply += 'với tình trạng này, chú nên vạch gốc kiểm tra kỹ xem có đốm nấm hay rầy phấn trắng không, hoặc chụp ảnh lá qua mục Mắt AI để cháu phân tích chi tiết nhé.';
    }
    if (voiceInput) voiceInput.value = text;
    speakReply(reply);
    return;
  } else if (parsed.action === 'inspection') {
    const insights = generateAgronomyReasoning(parsed);
    let reply = 'Dạ, cháu đã ghi nhận kiểm tra đồng ruộng. ';
    if (insights.length > 0) {
      reply += insights[0].replace(/[\u{1F300}-\u{1FAFF}]|[\u{2600}-\u{27BF}]|⚠️/gu, '').trim();
    }
    if (voiceInput) voiceInput.value = text;
    showParsedForm(parsed, 'Bóc tách từ hội thoại AI V28');
    speakReply(reply);
  } else if (parsed.action !== 'other') {
    if (localStorage.getItem(BACKUP_KEY)) {
      if (voiceInput) voiceInput.value = text;
      showParsedForm(parsed, 'Chờ xác nhận (đang bật chế độ test sửa lén)');
      speakReply(`Dạ, cháu đã bóc tách việc ${parsed.material} (${parsed.quantity} ${parsed.unit}), nhưng chuỗi đang ở chế độ kiểm thử sửa lén nên chú kiểm tra và bấm lưu thủ công giúp cháu nhé.`);
      return;
    }

    try {
      farmerUndoBackup = JSON.stringify(ledger);
      const prevHash = ledger.length > 0 ? ledger[ledger.length - 1].hash : GENESIS_HASH;
      const fields = {
        date: parsed.date || todayISO(),
        action: parsed.action,
        material: parsed.material,
        quantity: round2(Number(parsed.quantity) || 1),
        unit: parsed.unit || 'lần',
        areaCong: round2(Number(parsed.areaCong) || lotInfo.areaCong || 2),
        areaType: parsed.areaType === 'small' ? 'small' : 'large',
        variety: parsed.variety || lotInfo.variety || 'Lúa ST25',
        rawText: text
      };
      const entry = await createSignedEntry(fields, prevHash, ledger.length);
      ledger.push(entry);
      saveStorage();
      await refreshVerificationAndUI();

      if (voiceInput) voiceInput.value = text;
      showParsedForm(parsed, 'Đã tự động lưu sổ cái SHA-256 #' + ledger.length + ' (' + shortHash(entry.hash) + ')');
      showToast('✅ Đã lưu từ hội thoại: ' + fields.material, true);

      const reply = `Dạ, cháu đã lưu vào sổ cái khối số ${ledger.length}: việc ${fields.material}, số lượng ${fields.quantity} ${fields.unit}. Nếu cần sửa hoặc xóa, chú bấm Hoàn tác ngay bên dưới nhé!`;
      speakReply(reply);
    } catch (err) {
      speakReply('Cháu gặp lỗi khi lưu sổ cái: ' + err.message);
    }
  } else {
    const lower = text.toLowerCase();
    if (lower.includes('chào') || lower.includes('khoẻ') || lower.includes('khỏe')) {
      speakReply('Xin chào! Bạn cần giúp gì hôm nay?');
    } else if (lower.includes('thời tiết') || lower.includes('mưa')) {
      const w = currentWeather;
      if (w) {
        speakReply(`Thời tiết hiện tại khoảng ${w.temp} độ C, độ ẩm ${w.humidity} phần trăm, xác suất mưa hôm nay ${w.rainProbToday} phần trăm ạ.`);
      } else {
        speakReply('Cháu chưa tải được thời tiết trực tuyến lúc này, chú xem lại mục Thời tiết giúp cháu nhé.');
      }
    } else {
      speakReply('Cháu nghe chưa rõ vật tư hoặc công việc. Chú thử nói ví dụ: bón 25 kg phân hữu cơ hoặc rút nước AWD nhé.');
    }
  }
}

function consultAIFromCamera() {
  const noteEl = document.getElementById('camHealthNote');
  const note = noteEl ? (noteEl.textContent || '').trim() : '';
  if (!note || note.includes('khỏe mạnh') || note.includes('Đưa lá vào khung') || note.includes('Chỉ số quang học')) {
    showToast('Cây đang khỏe hoặc bạn chưa quét rõ vùng lá có dấu hiệu bệnh.');
    return;
  }

  openTab('voice');
  const kioskUI = document.getElementById('kioskVoiceUI');
  if (kioskUI && kioskUI.hidden) kioskUI.hidden = false;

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
