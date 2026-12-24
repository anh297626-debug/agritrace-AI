const STORAGE_KEY = 'agritrace_ledger_v2';
const LOT_KEY = 'agritrace_lot_v2';
const INIT_FLAG = 'agritrace_seeded_v2';
const BACKUP_KEY = 'agritrace_tamper_backup_v2';
const GENESIS_HASH = '0'.repeat(64);

const AREA_TYPES = {
  large: { label: 'Công tầm lớn (1.296 m²)', short: 'công lớn', m2: 1296 },
  small: { label: 'Công tầm nhỏ (1.000 m²)', short: 'công nhỏ', m2: 1000 }
};

/*
 * BẢNG HỆ SỐ PHÁT THẢI MINH HỌA (kg CO2e)
 * Lưu ý quan trọng: Trước khi nộp báo cáo chính thức, hãy kiểm tra và thay thế bằng
 * hệ số từ nguồn tài liệu chính thức (IPCC, nghiên cứu AWD, hướng dẫn Bộ NN&PTNT...).
 */
const ACTION_DEFS = {
  land_prep:           { label: 'Làm đất / Cày xới',            mode: 'm2',   actual: 0.012, trad: 0.015, defaultUnit: 'công' },
  sowing:              { label: 'Gieo sạ',                      mode: 'unit', actual: 0.15,  trad: 0.18,  defaultUnit: 'kg'   },
  fertilizer_organic:  { label: 'Bón phân hữu cơ',              mode: 'unit', actual: 0.25,  trad: 0.80,  defaultUnit: 'kg'   },
  fertilizer_chemical: { label: 'Bón phân hóa học',             mode: 'unit', actual: 2.10,  trad: 2.10,  defaultUnit: 'kg'   },
  water_awd:           { label: 'Tưới ngập - khô xen kẽ (AWD)', mode: 'm2',   actual: 0.015, trad: 0.045, defaultUnit: 'công' },
  pesticide_bio:       { label: 'Phun chế phẩm sinh học',       mode: 'unit', actual: 0.45,  trad: 1.80,  defaultUnit: 'lít'  },
  pesticide_chemical:  { label: 'Phun thuốc BVTV hóa học',      mode: 'unit', actual: 3.60,  trad: 3.60,  defaultUnit: 'lít'  },
  harvest:             { label: 'Thu hoạch',                    mode: 'm2',   actual: 0.018, trad: 0.020, defaultUnit: 'công' },
  other:               { label: 'Hoạt động khác',               mode: 'unit', actual: 1.00,  trad: 1.00,  defaultUnit: 'lần'  }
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
  ['thuốc đạo ôn', 'Thuốc trị đạo ôn'],
  ['đạo ôn', 'Thuốc trị đạo ôn'],
  ['thuốc rầy', 'Thuốc trị rầy nâu'],
  ['rầy nâu', 'Thuốc trị rầy nâu'],
  ['thuốc trừ sâu', 'Thuốc trừ sâu'],
  ['thuốc sâu', 'Thuốc trừ sâu'],
  ['thuốc cỏ', 'Thuốc trừ cỏ'],
  ['thuốc bvtv', 'Thuốc BVTV'],
  ['lúa giống', 'Lúa giống'],
  ['giống', 'Lúa giống']
];

const VARIETY_PATTERNS = [
  { regex: /st\s*25/i, label: 'ST25' },
  { regex: /st\s*24/i, label: 'ST24' },
  { regex: /om\s*18/i, label: 'OM18' },
  { regex: /om\s*5451/i, label: 'OM5451' },
  { regex: /ir\s*50404/i, label: 'IR50404' },
  { regex: /đài thơm\s*8|dai thom\s*8/i, label: 'Đài Thơm 8' },
  { regex: /nàng hoa\s*9|nang hoa\s*9/i, label: 'Nàng Hoa 9' },
  { regex: /jasmine/i, label: 'Jasmine' },
  { regex: /ds\s*1/i, label: 'DS1' },
  { regex: /rvt/i, label: 'RVT' }
];

let lotInfo = {
  code: 'AG-ST25-2026',
  variety: 'ST25',
  areaCong: 2,
  areaType: 'large'
};

let ledger = [];
let chainState = { valid: true, brokenIndex: -1, details: [] };
let qrParamsFromUrl = null;
let currentPassportUrl = '';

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

    details.push({ index: i, ok, linkOk, hashOk, reason });
    expectedPrev = entry.hash;
  }

  return { valid, brokenIndex, details };
}

function saveStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ledger));
  localStorage.setItem(LOT_KEY, JSON.stringify(lotInfo));
}

function loadLotInputs() {
  document.getElementById('lotCode').value = lotInfo.code;
  document.getElementById('lotVariety').value = lotInfo.variety;
  document.getElementById('lotArea').value = lotInfo.areaCong;
  document.getElementById('lotAreaType').value = lotInfo.areaType;
}

function updateLotInfo() {
  const code = document.getElementById('lotCode').value.trim() || 'AG-ST25-2026';
  const variety = document.getElementById('lotVariety').value.trim() || 'ST25';
  const areaCong = Math.max(0.1, parseFloat(document.getElementById('lotArea').value) || 2);
  const areaType = document.getElementById('lotAreaType').value === 'small' ? 'small' : 'large';

  lotInfo = { code, variety, areaCong: round2(areaCong), areaType };
  saveStorage();
  renderAll();
}

async function seedSampleData() {
  lotInfo = { code: 'AG-ST25-2026', variety: 'ST25', areaCong: 2, areaType: 'large' };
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
      variety: 'ST25',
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
      variety: 'ST25',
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
      variety: 'ST25',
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
      variety: 'ST25',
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
      variety: 'ST25',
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
      variety: 'ST25',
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
      variety: 'ST25',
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
}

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

  // 1. Nhận diện hành động
  let action = 'other';
  if (/awd|ngập\s*khô|ngap\s*kho|rút\s*nước|rut\s*nuoc|xả\s*nước|xa\s*nuoc|tưới|tuoi/.test(normalized)) {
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
  } else if (/gieo|sạ\s*hàng|xạ\s*lúa|xa\s*lua|\bsạ\b|cấy/.test(normalized)) {
    action = 'sowing';
    matchedRules++;
  } else if (/cày|bừa|xới|làm\s*đất|lam\s*dat|cải\s*tạo\s*đất/.test(normalized)) {
    action = 'land_prep';
    matchedRules++;
  } else if (/thu\s*hoạch|gặt|cắt\s*lúa|cat\s*lua/.test(normalized)) {
    action = 'harvest';
    matchedRules++;
  }

  // 2. Nhận diện diện tích và loại công miền Tây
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

  // 3. Nhận diện số lượng và đơn vị vật tư
  const def = ACTION_DEFS[action] || ACTION_DEFS.other;
  let qty = def.mode === 'm2' ? areaCong : 1;
  let unit = def.defaultUnit;

  const qtyRegex = /(\d+(?:\.\d+)?)\s*(kg|kí|ký|ki|gram|g|tấn|tan|lít|lit|ml|l|chai|gói|goi|bình|binh|bao|lần|lan)(?=$|[\s,.;:!?])/i;
  const qtyMatch = normalized.match(qtyRegex);

  if (qtyMatch) {
    let val = parseFloat(qtyMatch[1]);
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

  // 4. Nhận diện vật tư
  let material = def.label;
  for (let i = 0; i < MATERIAL_PATTERNS.length; i++) {
    if (normalized.includes(MATERIAL_PATTERNS[i][0])) {
      material = MATERIAL_PATTERNS[i][1];
      matchedRules++;
      break;
    }
  }

  // 5. Nhận diện giống lúa
  let variety = lotInfo.variety;
  for (let i = 0; i < VARIETY_PATTERNS.length; i++) {
    if (VARIETY_PATTERNS[i].regex.test(rawText)) {
      variety = VARIETY_PATTERNS[i].label;
      matchedRules++;
      break;
    }
  }

  return {
    date: todayISO(),
    action,
    material,
    quantity: round2(qty),
    unit,
    areaCong: round2(areaCong),
    areaType,
    variety,
    warnings,
    matchedRules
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
    const proceed = confirm('Chuỗi hiện đang bị cảnh báo sửa lén. Bạn vẫn muốn ghi tiếp khối mới (cảnh báo cũ vẫn giữ nguyên)?');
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
  const payload = { lot: lotInfo, exportedAt: new Date().toISOString(), ledger };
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
          variety: String(parsed.lot.variety || 'ST25'),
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
  return { actual, trad, saved, savedPct };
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

  document.getElementById('btnUndoTamper').hidden = !localStorage.getItem(BACKUP_KEY);

  // QR Code
  currentPassportUrl = buildPassportUrl(totals);
  const qrLink = document.getElementById('qrLink');
  qrLink.href = currentPassportUrl;
  document.getElementById('qrUrlText').textContent = currentPassportUrl;

  const qrImg = document.getElementById('qrImage');
  const qrFallback = document.getElementById('qrFallback');
  qrFallback.hidden = true;
  qrImg.hidden = false;
  qrImg.onerror = () => {
    qrImg.hidden = true;
    qrFallback.hidden = false;
  };
  qrImg.src = 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=' + encodeURIComponent(currentPassportUrl);

  // Ledger blocks oldest -> newest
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
    body.textContent = item.material + ' (' + formatNum(item.quantity) + ' ' + item.unit + ', ' + formatNum(item.co2e) + ' kg CO₂e)';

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
    displayActual = Number(qrParamsFromUrl.co2);
    displayTrad = Number(qrParamsFromUrl.trad);
    if (!Number.isFinite(displayActual)) displayActual = totals.actual;
    if (!Number.isFinite(displayTrad)) displayTrad = totals.trad;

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

  // Kiểm tra thời gian cách ly thuốc BVTV hóa học (tham khảo)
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

  // Biểu đồ thanh so sánh Carbon
  document.getElementById('ppCarbonActual').textContent = formatNum(displayActual) + ' kg CO₂e';
  document.getElementById('ppCarbonTrad').textContent = formatNum(displayTrad) + ' kg CO₂e';
  document.getElementById('ppCarbonSaved').textContent = formatNum(displaySaved) + ' kg CO₂e';
  document.getElementById('ppSavedPct').textContent = displaySavedPct + '%';

  const maxVal = Math.max(displayActual, displayTrad, 1);
  document.getElementById('ppBarActual').style.width = Math.round((displayActual / maxVal) * 100) + '%';
  document.getElementById('ppBarTrad').style.width = Math.round((displayTrad / maxVal) * 100) + '%';

  // Timeline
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
    dateEl.textContent = formatDateVN(item.date) + ' • Khối #' + (i + 1);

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
    openTab('passport');
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const savedLot = localStorage.getItem(LOT_KEY);
    if (savedLot) lotInfo = Object.assign(lotInfo, JSON.parse(savedLot));
  } catch (err) {
    // Giữ giá trị mặc định nếu dữ liệu lỗi
  }
  loadLotInputs();

  try {
    const savedLedger = localStorage.getItem(STORAGE_KEY);
    if (savedLedger) ledger = JSON.parse(savedLedger);
  } catch (err) {
    ledger = [];
  }

  readUrlParams();

  if (ledger.length === 0 && !localStorage.getItem(INIT_FLAG)) {
    try {
      await seedSampleData();
    } catch (err) {
      document.getElementById('chainBanner').className = 'alert-banner alert-error';
      document.getElementById('chainBanner').textContent = err.message;
    }
  } else {
    await refreshVerificationAndUI();
  }
});
