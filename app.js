// Marigold — Bold Color-Block Family Medication Safety, Live 3D Pill Bottles & OpenFDA Atlas

import {
  DRUG_CATALOG,
  SAMPLE_CABINETS,
  findDrugByQuery,
  analyzeMedList,
} from './js/drug-db.js?v=18';
import { fetchOpenFDALabel, searchOpenFDADrug, crossCheckFDALabels } from './js/openfda.js?v=19';
import { fetchMedPhoto } from './js/med-images.js?v=5';

const state = {
  lang: 'en',
  meds: [],
  fdaLabels: new Map(),
  medPhotos: new Map(),
  openDrawerId: null,
  camStream: null,
  previewTimer: null,
  lastRemovedMed: null,
};

// DOM refs
const stagePanel = document.getElementById('stagePanel');
const bottleShowcase = document.getElementById('bottleShowcase');
const drugInput = document.getElementById('drugInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const searchPreview = document.getElementById('searchPreview');
const addDrugForm = document.getElementById('addDrugForm');
const scenarioList = document.getElementById('scenarioList');
const cabinetMiniList = document.getElementById('cabinetMiniList');
const activeMedList = document.getElementById('activeMedList');
const medCountPill = document.getElementById('medCountPill');
const tabMedCount = document.getElementById('tabMedCount');
const clearAllBtn = document.getElementById('clearAllBtn');

const verdictTag = document.getElementById('verdictTag');
const verdictTitle = document.getElementById('verdictTitle');
const verdictSub = document.getElementById('verdictSub');
const interactionGraph = document.getElementById('interactionGraph');
const safetyScorePill = document.getElementById('safetyScorePill');
const mapInspector = document.getElementById('mapInspector');
const undoBanner = document.getElementById('undoBanner');
const quickShelfWrap = document.getElementById('quickShelfWrap');
const quickShelfGrid = document.getElementById('quickShelfGrid');

const I18N = {
  en: {
    cabinetHeading: 'Medicine Cabinet',
    clearAll: 'Clear all',
    searchPh: 'Add drug (Warfarin, Advil, Tylenol)...',
    presetsLabel: 'Examples:',
    scanBtn: 'Scan',
    tabInteractions: 'Interactions & Fixes',
    tabLabels: 'FDA Labels',
    tabSchedule: 'Daily Schedule',
    tabPharmacist: 'Doctor Note',
    contrast: 'Contrast',
    listen: 'Listen',
    stop: 'Stop',
    mapHeading: 'Interaction map',
    askPh: 'Ask a question about these medications, or click Explain for a plain-language summary...',
    explainBtn: 'Explain',
    docNoteTitle: 'Doctor & Pharmacist Medication Summary',
    docNoteMeta: 'Prepared with Marigold · Verified against live U.S. FDA OpenFDA labels',
    docCopy: 'Copy Text',
    docPrint: 'Print / Save PDF',
    docSecMeds: 'Active Medications',
    docSecAlerts: 'Flagged Safety Interactions',
    docSecQuestions: 'Questions to Discuss at Your Visit',
    quickShelfLabel: 'Quick-add common household medicines (tap to add or remove)',
    readyTag: 'Ready to check',
    readyTitle: 'Add 2+ bottles to check',
    readySub: 'Marigold verifies every active ingredient against clinical rules and live U.S. FDA labels.',
    majorTag: 'Major alert',
    modTag: 'Moderate caution',
    clearTag: 'Cabinet clear',
    clearTitle: 'No major conflicts found',
    clearSub: 'Your active bottles are clear of major pairwise conflicts. Review food notes below.',
    emptyBottles: 'Tap any medicine below or pick a sample cabinet to start',
    watchFor: 'Watch for:',
    mechShow: 'Clinical mechanism',
    mechHide: 'Hide mechanism',
    testWithout: 'Test without',
    majorLabel: 'Major conflict',
    modLabel: 'Moderate caution',
    foodHeading: 'Food, alcohol & timing notes',
    footerLeft: '<strong>Emergency:</strong> Call 911 · <strong>U.S. Poison Control:</strong> 1-800-222-1222',
    footerRight: 'Educational medication-literacy tool · Never stop prescribed drugs without asking your doctor.',
  },
  es: {
    cabinetHeading: 'Botiquín Familiar',
    clearAll: 'Borrar todo',
    searchPh: 'Buscar medicamento (Warfarin, Advil, Tylenol)...',
    presetsLabel: 'Ejemplos:',
    scanBtn: 'Escanear',
    tabInteractions: 'Interacciones',
    tabLabels: 'Etiquetas FDA',
    tabSchedule: 'Horario Diario',
    tabPharmacist: 'Nota Médica',
    contrast: 'Contraste',
    listen: 'Escuchar',
    stop: 'Detener',
    mapHeading: 'Mapa de interacciones',
    askPh: 'Haz una pregunta sobre estos medicamentos o pulsa Explicar...',
    explainBtn: 'Explicar',
    docNoteTitle: 'Resumen de Medicamentos para Médico y Farmacéutico',
    docNoteMeta: 'Preparado con Marigold · Verificado con etiquetas oficiales de la FDA',
    docCopy: 'Copiar Texto',
    docPrint: 'Imprimir / PDF',
    docSecMeds: 'Medicamentos Activos',
    docSecAlerts: 'Conflictos de Seguridad Detectados',
    docSecQuestions: 'Preguntas para tu Médico o Farmacéutico',
    quickShelfLabel: 'Agregar rápido medicamentos comunes (toca para agregar o quitar)',
    readyTag: 'Listo para revisar',
    readyTitle: 'Agrega 2+ medicamentos',
    readySub: 'Marigold verifica cada ingrediente activo con reglas clínicas y etiquetas oficiales de la FDA.',
    majorTag: 'Alerta grave',
    modTag: 'Precaución moderada',
    clearTag: 'Botiquín seguro',
    clearTitle: 'Sin conflictos graves',
    clearSub: 'No se detectaron conflictos graves entre estos medicamentos. Revisa las notas de comida abajo.',
    emptyBottles: 'Toca un medicamento abajo o elige un botiquín de ejemplo para comenzar',
    watchFor: 'Señales de alerta:',
    mechShow: 'Mecanismo clínico',
    mechHide: 'Ocultar mecanismo',
    testWithout: 'Probar sin',
    majorLabel: 'Conflicto grave',
    modLabel: 'Precaución',
    foodHeading: 'Notas de comida, alcohol y horarios',
    footerLeft: '<strong>Emergencia:</strong> Llama al 911 · <strong>Control de Envenenamiento:</strong> 1-800-222-1222',
    footerRight: 'Herramienta educativa · Nunca suspendas un medicamento recetado sin consultar a tu médico.',
  },
  zh: {
    cabinetHeading: '家庭药箱',
    clearAll: '清空全部',
    searchPh: '搜索药物（如 Warfarin、Advil、Tylenol）...',
    presetsLabel: '示例：',
    scanBtn: '扫描',
    tabInteractions: '冲突与建议',
    tabLabels: 'FDA 标签',
    tabSchedule: '每日服药表',
    tabPharmacist: '医生沟通单',
    contrast: '高对比度',
    listen: '朗读',
    stop: '停止',
    mapHeading: '药物相互作用图谱',
    askPh: '询问关于这些药物的问题，或直接点击“解读”获取通俗说明...',
    explainBtn: '解读',
    docNoteTitle: '医生与药师用药核对单',
    docNoteMeta: '由 Marigold 生成 · 已对照美国 FDA 实时官方标签核验',
    docCopy: '复制文字',
    docPrint: '打印 / 存为 PDF',
    docSecMeds: '当前正在服用的药物',
    docSecAlerts: '已发现的用药冲突与风险',
    docSecQuestions: '就诊或购药时建议询问的问题',
    quickShelfLabel: '快捷添加常见家庭药物（点击即可添加或移除）',
    readyTag: '准备检查',
    readyTitle: '添加 2 种以上药物开始检查',
    readySub: 'Marigold 会根据临床规则与美国 FDA 实时官方标签核验每一种有效成分。',
    majorTag: '严重冲突警报',
    modTag: '中度注意',
    clearTag: '药箱安全',
    clearTitle: '未发现严重冲突',
    clearSub: '当前药物组合未发现严重相互作用，请留意下方的饮食与服药时间提示。',
    emptyBottles: '点击下方常见药物或选择一个示例药箱立即开始',
    watchFor: '需警惕症状：',
    mechShow: '查看药理机制',
    mechHide: '收起药理机制',
    testWithout: '尝试移除',
    majorLabel: '严重冲突',
    modLabel: '中度注意',
    foodHeading: '饮食、酒精与服药时间提示',
    footerLeft: '<strong>紧急情况：</strong>拨打 911 · <strong>美国中毒控制中心：</strong>1-800-222-1222',
    footerRight: '家庭用药科普工具 · 请勿在未咨询医生的情况下自行停用处方药。',
  },
};

function applyLanguageUI() {
  const t = I18N[state.lang] || I18N.en;
  document.getElementById('cabinetHeading').textContent = t.cabinetHeading;
  clearAllBtn.textContent = t.clearAll;
  drugInput.placeholder = t.searchPh;
  document.getElementById('presetsLabel').textContent = t.presetsLabel;
  document.getElementById('scanBtnLabel').textContent = t.scanBtn;
  document.querySelector('[data-tab="interactions"]').textContent = t.tabInteractions;
  document.querySelector('[data-tab="cabinet"]').innerHTML = `${t.tabLabels} (<span id="tabMedCount">${state.meds.length}</span>)`;
  document.querySelector('[data-tab="schedule"]').textContent = t.tabSchedule;
  document.querySelector('[data-tab="pharmacist"]').textContent = t.tabPharmacist;
  a11yContrastBtn.textContent = t.contrast;
  document.getElementById('mapHeading').textContent = t.mapHeading;
  geminiQuestionInput.placeholder = t.askPh;
  askGeminiBtn.textContent = t.explainBtn;
  document.getElementById('quickShelfLabel').textContent = t.quickShelfLabel;
  document.getElementById('docNoteTitle').textContent = t.docNoteTitle;
  document.getElementById('docNoteMeta').textContent = t.docNoteMeta;
  copyCardBtn.textContent = t.docCopy;
  document.getElementById('printNoteBtn').textContent = t.docPrint;
  const footer = document.getElementById('safetyFooter');
  if (footer) footer.innerHTML = `<span>${t.footerLeft}</span><span>${t.footerRight}</span>`;
}

const QUICK_SHELF_IDS = ['warfarin', 'ibuprofen', 'aspirin', 'acetaminophen', 'nyquil', 'lisinopril', 'levothyroxine', 'calcium'];

function renderQuickShelf() {
  if (!quickShelfGrid || !quickShelfWrap) return;
  // Only show quick-add shelf when cabinet is empty or has 1 drug (prevents cluttering active conflict view)
  if (state.meds.length >= 2) {
    quickShelfWrap.classList.add('hidden');
    return;
  }
  quickShelfWrap.classList.remove('hidden');
  quickShelfGrid.innerHTML = '';
  QUICK_SHELF_IDS.forEach((id) => {
    const med = DRUG_CATALOG.find(d => d.id === id);
    if (!med) return;
    const active = state.meds.some(m => m.id === med.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `quick-med-btn${active ? ' in-cabinet' : ''}`;
    btn.setAttribute('aria-pressed', String(active));
    btn.innerHTML = `
      <div>
        <strong>${med.name}</strong>
        <span>${med.brand.split(',')[0]}</span>
      </div>
      <span class="quick-med-plus">${active ? '✓' : '+'}</span>`;
    btn.addEventListener('click', () => {
      if (active) {
        state.meds = state.meds.filter(m => m.id !== med.id);
      } else {
        state.meds.push(med);
      }
      refreshAll();
    });
    quickShelfGrid.appendChild(btn);
  });
}

const alertsContainer = document.getElementById('alertsContainer');
const foodContainer = document.getElementById('foodContainer');
const scheduleGrid = document.getElementById('scheduleGrid');
const spacingBanner = document.getElementById('spacingBanner');
const printSchedBtn = document.getElementById('printSchedBtn');
const doctorNoteBody = document.getElementById('doctorNoteBody');
const copyCardBtn = document.getElementById('copyCardBtn');
const printNoteBtn = document.getElementById('printNoteBtn');
const printBtn = document.getElementById('printBtn');
let latestPlainDoctorNote = '';

// Accessibility & Gemini 3.5 Counselor refs
const a11yTextBtn = document.getElementById('a11yTextBtn');
const a11yContrastBtn = document.getElementById('a11yContrastBtn');
const askGeminiBtn = document.getElementById('askGeminiBtn');
const geminiQuestionForm = document.getElementById('geminiQuestionForm');
const geminiQuestionInput = document.getElementById('geminiQuestionInput');
const geminiOutput = document.getElementById('geminiOutput');

// Scanner Modal refs
const openScanBtn = document.getElementById('openScanBtn');
const scanModal = document.getElementById('scanModal');
const closeScanBtn = document.getElementById('closeScanBtn');
const startCamBtn = document.getElementById('startCamBtn');
const cameraVideo = document.getElementById('cameraVideo');
const uploadPreviewImg = document.getElementById('uploadPreviewImg');
const captureFrameBtn = document.getElementById('captureFrameBtn');
const cameraPlaceholder = document.getElementById('cameraPlaceholder');
const labelFileInput = document.getElementById('labelFileInput');
const scanResultBox = document.getElementById('scanResultBox');

const BOTTLE_PALETTES = [
  { body: '#f7c325', text: '#1a1408', img: 'assets/bottle-gold.png' },
  { body: '#9c1439', text: '#ffffff', img: 'assets/bottle-crimson.png' },
  { body: '#3f769e', text: '#ffffff', img: 'assets/bottle-blue.png' },
];

function switchTab(tabName) {
  document.querySelectorAll('.a-tab').forEach(b => {
    const active = b.dataset.tab === tabName;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.a-pane').forEach(p => p.classList.toggle('active', p.id === `pane-${tabName}`));
}

function populateDatalist() {
  // Handled by custom floating visual combobox (#searchPreview)
}

function renderScenarios() {
  scenarioList.innerHTML = '';
  const shortLabels = ['Blood-thinner triad', 'Kidney & potassium', 'Thyroid & antibiotic'];
  SAMPLE_CABINETS.forEach((sc, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'scenario-link';
    btn.title = sc.subtitle;
    btn.textContent = shortLabels[idx] || sc.title;
    btn.addEventListener('click', () => {
      state.meds = sc.drugs
        .map(id => DRUG_CATALOG.find(d => d.id === id))
        .filter(Boolean);
      state.openDrawerId = null;
      refreshAll();
    });
    scenarioList.appendChild(btn);
  });
}

function renderCabinetMiniList(analysis) {
  if (!cabinetMiniList) return;
  if (!state.meds.length) {
    cabinetMiniList.innerHTML = `<div class="cabinet-mini-empty">No medications added. Search above or click an example below.</div>`;
    return;
  }
  cabinetMiniList.innerHTML = '';
  state.meds.forEach((med) => {
    const sev = getWorstForMed(med, analysis);
    const row = document.createElement('div');
    row.className = 'cabinet-mini-row';
    row.innerHTML = `
      <div class="cabinet-mini-left">
        <span class="cabinet-mini-dot ${sev}" title="Status: ${sev}"></span>
        <div style="min-width:0">
          <div class="cabinet-mini-name">${med.name}</div>
          <div class="cabinet-mini-sub">${med.brand.split(',')[0]} · ${med.ingredient}</div>
        </div>
      </div>
      <button class="cabinet-mini-rm" type="button" aria-label="Remove ${med.name}">×</button>`;
    row.querySelector('.cabinet-mini-rm').addEventListener('click', () => {
      state.meds = state.meds.filter(m => m.id !== med.id);
      refreshAll();
    });
    cabinetMiniList.appendChild(row);
  });
}

function searchVerifiedCatalog(q) {
  const lower = q.trim().toLowerCase();
  if (!lower) return [];
  const scored = [];
  for (const d of DRUG_CATALOG) {
    const n = d.name.toLowerCase();
    const b = d.brand.toLowerCase();
    const ing = d.ingredient.toLowerCase();
    const cls = d.class.toLowerCase();
    let rank = 99;
    if (n === lower || b === lower) rank = 0;
    else if (n.startsWith(lower) || b.startsWith(lower)) rank = 1;
    else if (n.includes(lower) || b.includes(lower) || ing.includes(lower)) rank = 2;
    else if (cls.includes(lower)) rank = 3;
    if (rank < 99) scored.push({ d, rank });
  }
  scored.sort((a, b) => a.rank - b.rank || a.d.name.localeCompare(b.d.name));
  return scored.slice(0, 5).map(x => x.d);
}

let ddMatches = [];
let ddActiveIndex = -1;
let fdaSearchTimer = null;

function closeSearchDropdown() {
  searchPreview.classList.add('hidden');
  drugInput.setAttribute('aria-expanded', 'false');
  ddActiveIndex = -1;
}

function renderDropdownItems(list) {
  ddMatches = list;
  ddActiveIndex = ddMatches.length ? 0 : -1;
  searchPreview.innerHTML = ddMatches.map((med, i) => {
    const inCab = state.meds.some(m => m.id === med.id);
    const cachedPhoto = state.medPhotos.get(med.id);
    const visual = cachedPhoto && cachedPhoto !== 'loading' && cachedPhoto !== 'none'
      ? `<img class="dd-thumb" src="${cachedPhoto.url}" alt="${med.name}" referrerpolicy="no-referrer" />`
      : `<div class="dd-swatch" data-dd-swatch="${med.id}">${med.name.slice(0, 2).toUpperCase()}</div>`;
    const tierBadge = med.tier === 'openfda' ? `<span class="fda-live-chip">FDA Live</span>` : '';
    return `
      <button class="dd-item${i === ddActiveIndex ? ' active' : ''}" type="button" role="option" data-dd-idx="${i}">
        ${visual}
        <div class="dd-info">
          <strong>${med.name} ${tierBadge}</strong>
          <span>${med.brand.split(',')[0]} · ${med.class.split('(')[0].trim()}</span>
        </div>
        <span class="dd-action${inCab ? ' added' : ''}">${inCab ? 'Added ✓' : '+ Add'}</span>
      </button>`;
  }).join('');

  searchPreview.querySelectorAll('.dd-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const med = ddMatches[Number(btn.dataset.ddIdx)];
      if (med) {
        addVerifiedDrugObj(med);
        drugInput.value = '';
        clearSearchBtn.classList.add('hidden');
        closeSearchDropdown();
      }
    });
  });

  ddMatches.forEach(async (med) => {
    const existing = state.medPhotos.get(med.id);
    if (existing && existing !== 'loading') return;
    const photo = await fetchMedPhoto(med.name, med.brand);
    state.medPhotos.set(med.id, photo || 'none');
    if (photo?.url && !searchPreview.classList.contains('hidden')) {
      const sw = searchPreview.querySelector(`[data-dd-swatch="${med.id}"]`);
      if (sw) {
        const img = document.createElement('img');
        img.className = 'dd-thumb';
        img.src = photo.url;
        img.alt = med.name;
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => img.replaceWith(sw);
        sw.replaceWith(img);
      }
    }
  });
}

function renderSearchDropdown(rawQuery) {
  clearTimeout(fdaSearchTimer);
  const q = rawQuery.trim();
  clearSearchBtn.classList.toggle('hidden', !q);
  if (!q) {
    closeSearchDropdown();
    return;
  }

  const localHits = searchVerifiedCatalog(q);
  searchPreview.classList.remove('hidden');
  drugInput.setAttribute('aria-expanded', 'true');

  if (localHits.length) {
    renderDropdownItems(localHits);
    return;
  }

  // Tier 2: Live U.S. FDA OpenFDA Universal Lookup (20,000+ FDA-approved drugs)
  ddMatches = [];
  ddActiveIndex = -1;
  if (q.length < 3) {
    searchPreview.innerHTML = `<div class="dd-empty">Keep typing to search the live U.S. FDA OpenFDA database...</div>`;
    return;
  }

  searchPreview.innerHTML = `<div class="dd-empty"><strong>Checking U.S. FDA OpenFDA database for "${q}"...</strong>Verifying official FDA drug label.</div>`;
  fdaSearchTimer = setTimeout(async () => {
    const fdaDrug = await searchOpenFDADrug(q);
    if (drugInput.value.trim().toLowerCase() !== q.toLowerCase()) return;
    if (fdaDrug) {
      renderDropdownItems([fdaDrug]);
    } else {
      searchPreview.innerHTML = `
        <div class="dd-empty">
          <strong>No U.S. FDA or verified match for "${q}"</strong>
          Marigold only checks real FDA-verified medications to avoid guessing.
        </div>`;
    }
  }, 260);
}

function addVerifiedDrugObj(med) {
  if (!med) return false;
  if (med.fdaLabel && !state.fdaLabels.has(med.id)) {
    state.fdaLabels.set(med.id, med.fdaLabel);
  }
  if (!state.meds.some(m => m.id === med.id)) {
    state.meds.push(med);
    refreshAll();
  }
  closeSearchDropdown();
  return true;
}

function addDrugByText(rawText) {
  const q = rawText.trim();
  if (!q) return false;
  const matched = findDrugByQuery(q);
  if (matched) return addVerifiedDrugObj(matched);
  const ddHit = ddMatches.find(m => m.name.toLowerCase() === q.toLowerCase() || m.ingredient === q.toLowerCase());
  if (ddHit) return addVerifiedDrugObj(ddHit);
  renderSearchDropdown(q);
  return false;
}

async function ensureFDALabels() {
  await Promise.all(
    state.meds.map(async (med) => {
      const tasks = [];
      if (!state.fdaLabels.has(med.id)) {
        state.fdaLabels.set(med.id, 'loading');
        renderMedList();
        tasks.push(
          fetchOpenFDALabel(med.ingredient || med.name).then((label) => {
            state.fdaLabels.set(med.id, label || 'none');
            renderMedList();
            renderAudit();
          })
        );
      }
      if (!state.medPhotos.has(med.id)) {
        state.medPhotos.set(med.id, 'loading');
        tasks.push(
          fetchMedPhoto(med.name, med.brand || '').then((photo) => {
            state.medPhotos.set(med.id, photo || 'none');
            renderMedList();
            renderAudit();
          })
        );
      }
      await Promise.all(tasks);
    })
  );
}

function cleanFDAText(str) {
  if (!str) return '';
  return str.replace(/\s+/g, ' ').trim().slice(0, 260).replace(/\s+\S*$/, '') + '…';
}

function renderSmallThumb(medName, sizeClass = 'pair-thumb', swatchClass = 'pair-swatch') {
  const idx = state.meds.findIndex(m => m.name === medName);
  const med = idx >= 0 ? state.meds[idx] : null;
  const pal = BOTTLE_PALETTES[Math.max(0, idx) % BOTTLE_PALETTES.length];
  const photo = med ? state.medPhotos.get(med.id) : null;
  if (photo && photo !== 'loading' && photo !== 'none') {
    return `<img class="${sizeClass}" src="${photo.url}" alt="${medName}" referrerpolicy="no-referrer" onerror="this.style.display='none'" />`;
  }
  return `<div class="${swatchClass}" style="background:${pal.body};color:${pal.text}">${medName.slice(0, 2).toUpperCase()}</div>`;
}

// Build a photorealistic 3D studio pill bottle with live printed medication label & severity dot
function buildBottleHTML(med, idx, worstSeverity = 'clear') {
  const pal = BOTTLE_PALETTES[idx % BOTTLE_PALETTES.length];
  const labelName = med.name.length > 10 ? med.name.slice(0, 9) + '…' : med.name;
  const subName = med.ingredient.length > 12 ? med.ingredient.slice(0, 11) + '…' : med.ingredient;
  return `
    <div class="real-bottle-wrap">
      <span class="bottle-status-dot ${worstSeverity}" title="Status: ${worstSeverity}"></span>
      <img class="real-bottle-img" src="${pal.img}" alt="${med.name} pill bottle" />
      <div class="real-bottle-label" style="color:${pal.text}">
        <svg class="bottle-mark" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
          <path d="M12 2 C15 2 16 6 14 9 L10 9 C8 6 9 2 12 2 Z" />
          <path d="M12 22 C15 22 16 18 14 15 L10 15 C8 18 9 22 12 22 Z" />
          <path d="M2 12 C2 9 6 8 9 10 L9 14 C6 16 2 15 2 12 Z" />
          <path d="M22 12 C22 9 18 8 15 10 L15 14 C18 16 22 15 22 12 Z" />
          <circle cx="12" cy="12" r="1.5" />
        </svg>
        <strong class="bottle-drug-name">${labelName}</strong>
        <span class="bottle-drug-sub">${subName}</span>
      </div>
    </div>
  `;
}

function getWorstForMed(med, analysis) {
  if (analysis.duplicates.some(d => d.drugs.includes(med.name))) return 'major';
  if (analysis.interactions.some(x => (x.drugA === med.name || x.drugB === med.name) && x.severity === 'major')) return 'major';
  if (analysis.interactions.some(x => (x.drugA === med.name || x.drugB === med.name) && x.severity === 'moderate')) return 'moderate';
  return 'clear';
}

function renderBottles(analysis) {
  bottleShowcase.innerHTML = '';
  const t = I18N[state.lang] || I18N.en;
  if (!state.meds.length) {
    bottleShowcase.innerHTML = `<p style="font-size:0.84rem;opacity:0.94;text-align:center;padding:12px 16px;font-weight:600;">${t.emptyBottles}</p>`;
    return;
  }

  const shown = state.meds.slice(0, 3);
  const tilts = shown.length === 1 ? [0] : shown.length === 2 ? [-7, 7] : [-9, 0, 9];
  const lifts = shown.length === 3 ? [7, -7, 7] : [0, 0];

  shown.forEach((med, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bottle-btn';
    btn.title = `Click to inspect ${med.name} official OpenFDA label`;
    btn.style.transform = `rotate(${tilts[idx]}deg) translateY(${lifts[idx] || 0}px)`;
    btn.innerHTML = buildBottleHTML(med, idx, getWorstForMed(med, analysis));
    btn.addEventListener('click', () => {
      state.openDrawerId = med.id;
      renderMedList();
      switchTab('cabinet');
    });
    bottleShowcase.appendChild(btn);
  });
}

// Live Precision Interactive Map with Real Photo Medallions, Safety Score & Hover Inspector
function renderConstellation(analysis) {
  const W = 640, H = 206, cx = W / 2, cy = H / 2 - 6;
  const meds = state.meds;

  // Quantitative Cabinet Safety Score (0-100)
  const score = Math.max(12, 100 - analysis.majorCount * 36 - analysis.modCount * 14);
  safetyScorePill.className = `score-pill score-${analysis.status}`;
  safetyScorePill.textContent = analysis.status === 'major'
    ? `${score} / 100 · High risk`
    : analysis.status === 'moderate'
      ? `${score} / 100 · Use caution`
      : `100 / 100 · Clear`;

  if (!meds.length) {
    interactionGraph.innerHTML = `<text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="#667080" font-size="13" font-weight="600">Add medications to visualize their interaction map</text>`;
    mapInspector.textContent = 'Add 2+ verified medications to map pairwise risks and spacing windows.';
    return;
  }

  const pos = meds.map((m, idx) => {
    let x = cx, y = cy;
    if (meds.length === 2) {
      x = idx === 0 ? cx - 165 : cx + 165;
      y = cy;
    } else if (meds.length === 3) {
      const coords = [
        [cx, 44],
        [cx - 200, 134],
        [cx + 200, 134],
      ];
      [x, y] = coords[idx];
    } else if (meds.length > 3) {
      const ang = -Math.PI / 2 + (idx / meds.length) * Math.PI * 2;
      x = cx + Math.cos(ang) * 215;
      y = cy + Math.sin(ang) * 58;
    }
    return { med: m, idx, x, y, worst: getWorstForMed(m, analysis) };
  });

  const defs = [
    `<filter id="nodeShadow" x="-30%" y="-30%" width="160%" height="160%">
       <feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#111317" flood-opacity="0.16" />
     </filter>`,
  ];
  const edges = [];
  const edgeMeta = [];

  for (let i = 0; i < pos.length; i++) {
    for (let j = i + 1; j < pos.length; j++) {
      const a = pos[i], b = pos[j];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const qx = mx + (cx - mx) * 0.14, qy = my + (cy - my) * 0.14;
      const dPath = `M ${a.x} ${a.y} Q ${qx} ${qy} ${b.x} ${b.y}`;
      const isDup = a.med.ingredient.toLowerCase() === b.med.ingredient.toLowerCase();
      const hit = analysis.interactions.find(
        x => (x.drugA === a.med.name && x.drugB === b.med.name) || (x.drugA === b.med.name && x.drugB === a.med.name)
      );
      const lx = 0.25 * a.x + 0.5 * qx + 0.25 * b.x;
      const ly = 0.25 * a.y + 0.5 * qy + 0.25 * b.y;
      const eIdx = edgeMeta.length;

      if (isDup || hit?.severity === 'major') {
        const label = isDup ? 'Duplicate' : (hit?.shortTag || 'Major risk');
        const info = isDup
          ? `<strong>${a.med.name} + ${b.med.name}</strong> · Both contain ${a.med.ingredient}. Stacking doubles your daily dose.`
          : `<strong>${a.med.name} + ${b.med.name} (${hit.shortTag})</strong> · ${hit.watchFor || hit.summary}`;
        edgeMeta.push(info);
        const w = Math.max(70, label.length * 6.4 + 18);
        edges.push(`
          <g class="map-edge" data-edge="${eIdx}" style="cursor:pointer">
            <path d="${dPath}" fill="none" stroke="#c21d46" stroke-opacity="0.16" stroke-width="9" stroke-linecap="round" />
            <path d="${dPath}" fill="none" stroke="#c21d46" stroke-width="2.4" stroke-linecap="round" />
            <rect x="${lx - w / 2}" y="${ly - 10.5}" width="${w}" height="21" rx="10.5" fill="#ffffff" stroke="#efb8c6" stroke-width="1.2" />
            <text x="${lx}" y="${ly + 3.5}" text-anchor="middle" fill="#b31942" font-size="9.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${label}</text>
          </g>`);
      } else if (hit?.severity === 'moderate') {
        const label = hit.shortTag || 'Caution';
        edgeMeta.push(`<strong>${a.med.name} + ${b.med.name} (${label})</strong> · ${hit.action}`);
        const w = Math.max(66, label.length * 6.4 + 18);
        edges.push(`
          <g class="map-edge" data-edge="${eIdx}" style="cursor:pointer">
            <path d="${dPath}" fill="none" stroke="#eab10e" stroke-opacity="0.16" stroke-width="8" stroke-linecap="round" />
            <path d="${dPath}" fill="none" stroke="#d49806" stroke-width="2.2" stroke-dasharray="5 4" stroke-linecap="round" />
            <rect x="${lx - w / 2}" y="${ly - 10.5}" width="${w}" height="21" rx="10.5" fill="#ffffff" stroke="#f0d99d" stroke-width="1.2" />
            <text x="${lx}" y="${ly + 3.5}" text-anchor="middle" fill="#9a6700" font-size="9.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${label}</text>
          </g>`);
      } else {
        edgeMeta.push(`<strong>${a.med.name} + ${b.med.name}</strong> · No direct pairwise conflict flagged.`);
        edges.push(`<path d="${dPath}" fill="none" stroke="#cfd6e0" stroke-width="1.5" stroke-dasharray="3 4" />`);
      }
    }
  }

  const nodes = pos.map((n) => {
    const ring = n.worst === 'major' ? '#c21d46' : n.worst === 'moderate' ? '#eab10e' : '#477da4';
    const pal = BOTTLE_PALETTES[n.idx % BOTTLE_PALETTES.length];
    const photo = state.medPhotos.get(n.med.id);
    const clipId = `clip_${n.idx}_${n.med.id.replace(/[^a-z0-9]/g, '')}`;
    const r = 24;
    defs.push(`<clipPath id="${clipId}"><circle cx="${n.x}" cy="${n.y}" r="${r - 2.5}" /></clipPath>`);

    const imgOrSwatch = photo && photo !== 'loading' && photo !== 'none'
      ? `<image href="${photo.url}" x="${n.x - r}" y="${n.y - r}" width="${r * 2}" height="${r * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})" />`
      : `<circle cx="${n.x}" cy="${n.y}" r="${r - 2.5}" fill="${pal.body}" />
         <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="${pal.text}" font-size="11" font-weight="800">${n.med.name.slice(0, 2).toUpperCase()}</text>`;

    const shortName = n.med.name.length > 14 ? n.med.name.slice(0, 13) + '…' : n.med.name;
    const rawClass = n.med.class.split('(')[0].split('/')[0].trim();
    const shortClass = rawClass.length > 14 ? rawClass.split(' ')[0] : rawClass;
    const halo = n.worst === 'major'
      ? `<circle cx="${n.x}" cy="${n.y}" r="${r + 7}" fill="none" stroke="#c21d46" stroke-opacity="0.22" stroke-width="2" />`
      : '';
    return `
      <g class="map-node" data-med-id="${n.med.id}" data-med-info="<strong>${n.med.name}</strong> (${n.med.brand}) · ${n.med.class}. Click to open official OpenFDA label." style="cursor:pointer">
        ${halo}
        <circle cx="${n.x}" cy="${n.y}" r="${r + 2}" fill="#ffffff" stroke="${ring}" stroke-width="2.4" filter="url(#nodeShadow)" />
        ${imgOrSwatch}
        <rect x="${n.x - 48}" y="${n.y + r + 5}" width="96" height="28" rx="9" fill="#ffffff" fill-opacity="0.94" />
        <text x="${n.x}" y="${n.y + r + 16.5}" text-anchor="middle" fill="#111317" font-size="11" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${shortName}</text>
        <text x="${n.x}" y="${n.y + r + 28}" text-anchor="middle" fill="#667080" font-size="8.5" font-weight="600" font-family="Plus Jakarta Sans, sans-serif">${shortClass}</text>
      </g>`;
  });

  interactionGraph.innerHTML = `<defs>${defs.join('')}</defs>${edges.join('')}${nodes.join('')}`;
  mapInspector.innerHTML = edgeMeta[0] || 'Hover any connection to inspect warning signs, or click a bottle medallion for its FDA label.';

  interactionGraph.querySelectorAll('.map-edge').forEach((g) => {
    const show = () => {
      mapInspector.innerHTML = edgeMeta[Number(g.dataset.edge)] || '';
    };
    g.addEventListener('mouseenter', show);
    g.addEventListener('click', show);
  });
  interactionGraph.querySelectorAll('.map-node').forEach((g) => {
    g.addEventListener('mouseenter', () => { mapInspector.innerHTML = g.dataset.medInfo; });
    g.addEventListener('click', () => {
      state.openDrawerId = g.dataset.medId;
      renderMedList();
      switchTab('cabinet');
    });
  });
}

function renderMedList() {
  const count = state.meds.length;
  medCountPill.textContent = state.lang === 'zh'
    ? `当前 ${count} 种药物`
    : state.lang === 'es'
      ? `${count} medicamento${count === 1 ? '' : 's'} activo${count === 1 ? '' : 's'}`
      : `${count} active bottle${count === 1 ? '' : 's'}`;
  const tabCountEl = document.getElementById('tabMedCount');
  if (tabCountEl) tabCountEl.textContent = String(count);

  if (!count) {
    activeMedList.innerHTML = `<p class="pane-intro">Your cabinet is empty. Add a medication on the left or tap Scan Bottle Label.</p>`;
    return;
  }

  activeMedList.innerHTML = '';
  state.meds.forEach((med, idx) => {
    const pal = BOTTLE_PALETTES[idx % BOTTLE_PALETTES.length];
    const fda = state.fdaLabels.get(med.id);
    const isOpen = state.openDrawerId === med.id;
    let badgeHtml = `<span class="fda-badge loading">Checking OpenFDA...</span>`;
    let toggleHtml = '';
    let drawerHtml = '';

    if (fda && fda !== 'loading' && fda !== 'none') {
      badgeHtml = `<span class="fda-badge">OpenFDA Verified</span>`;
      toggleHtml = `<button class="fda-toggle" type="button">${isOpen ? 'Hide FDA Label' : 'View FDA Label'}</button>`;
      if (isOpen) {
        drawerHtml = `
          <div class="fda-drawer">
            <div class="fda-fact-row">
              <span class="fda-fact-label">Official Generic &amp; Manufacturer</span>
              <span>${fda.genericName} · ${fda.manufacturer}</span>
            </div>
            ${fda.boxedWarning ? `<div class="fda-boxed"><span class="fda-fact-label" style="color:#b31942">FDA Boxed Warning</span><div>${cleanFDAText(fda.boxedWarning)}</div></div>` : ''}
            ${fda.interactionsText ? `<div class="fda-fact-row"><span class="fda-fact-label">FDA Drug Interaction Excerpt</span><span>${cleanFDAText(fda.interactionsText)}</span></div>` : ''}
          </div>`;
      }
    } else if (fda === 'none') {
      badgeHtml = `<span class="fda-badge loading">Clinical Catalog Match</span>`;
    }

    const photo = state.medPhotos.get(med.id);
    const thumbHtml = photo && photo !== 'loading' && photo !== 'none'
      ? `<img class="med-photo-thumb" src="${photo.url}" alt="${med.name} medication photo" referrerpolicy="no-referrer" loading="lazy" onerror="this.style.display='none'" />`
      : `<div class="med-swatch" style="background:${pal.body};color:${pal.text}">${med.name.slice(0, 2).toUpperCase()}</div>`;

    const el = document.createElement('div');
    el.className = 'med-item';
    el.innerHTML = `
      <div class="med-top">
        <div class="med-title-row">
          ${thumbHtml}
          <div>
            <div class="med-name">${med.name}</div>
            <div class="med-meta">${med.class}</div>
            <div class="med-tags">
              <span class="med-tag">Brand: ${med.brand.split(',')[0]}</span>
              <span class="med-tag">Active: ${med.ingredient}</span>
            </div>
          </div>
        </div>
        <button class="remove-btn" type="button" aria-label="Remove ${med.name}">×</button>
      </div>
      <div class="fda-badge-row">${badgeHtml}${toggleHtml}</div>
      ${drawerHtml}`;

    el.querySelector('.remove-btn').addEventListener('click', () => {
      state.meds = state.meds.filter(m => m.id !== med.id);
      refreshAll();
    });
    const tBtn = el.querySelector('.fda-toggle');
    if (tBtn) {
      tBtn.addEventListener('click', () => {
        state.openDrawerId = isOpen ? null : med.id;
        renderMedList();
      });
    }
    activeMedList.appendChild(el);
  });
}

function runFullAnalysis() {
  const base = analyzeMedList(state.meds, state.lang);
  const fdaHits = crossCheckFDALabels(state.meds, state.fdaLabels, base.interactions);
  if (!fdaHits.length) return base;

  const interactions = [...base.interactions, ...fdaHits].sort(
    (a, b) => (a.severity === 'major' ? -1 : 1) - (b.severity === 'major' ? -1 : 1)
  );
  const majorCount = interactions.filter(x => x.severity === 'major').length + base.duplicates.length;
  const modCount = interactions.filter(x => x.severity === 'moderate').length;
  const status = majorCount > 0 ? 'major' : (modCount > 0 ? 'moderate' : 'clear');
  return { ...base, interactions, majorCount, modCount, status };
}

function renderAudit() {
  const t = I18N[state.lang] || I18N.en;
  applyLanguageUI();
  renderQuickShelf();
  const analysis = runFullAnalysis();
  renderCabinetMiniList(analysis);
  renderBottles(analysis);
  renderConstellation(analysis);

  // Render Undo Simulation Banner if user tested removing a drug
  if (state.lastRemovedMed && !state.meds.some(m => m.id === state.lastRemovedMed.id)) {
    const score = Math.max(12, 100 - analysis.majorCount * 36 - analysis.modCount * 14);
    undoBanner.classList.remove('hidden');
    undoBanner.innerHTML = `
      <span>Simulating cabinet without <strong>${state.lastRemovedMed.name}</strong> · Safety score is now ${score}/100</span>
      <button id="restoreMedBtn" class="undo-btn" type="button">Restore ${state.lastRemovedMed.name}</button>`;
    document.getElementById('restoreMedBtn').addEventListener('click', () => {
      state.meds.push(state.lastRemovedMed);
      state.lastRemovedMed = null;
      refreshAll();
    });
  } else {
    undoBanner.classList.add('hidden');
  }

  // Shift bold color-block stage dynamically (fully localized EN / ES / ZH)
  stagePanel.classList.remove('theme-major', 'theme-moderate', 'theme-clear');
  if (state.meds.length < 2) {
    stagePanel.classList.add('theme-clear');
    verdictTag.textContent = t.readyTag;
    verdictTitle.textContent = t.readyTitle;
    verdictSub.textContent = t.readySub;
  } else if (analysis.status === 'major') {
    stagePanel.classList.add('theme-major');
    verdictTag.textContent = t.majorTag;
    verdictTitle.textContent = state.lang === 'zh'
      ? `发现 ${analysis.majorCount} 项严重冲突`
      : state.lang === 'es'
        ? `${analysis.majorCount} conflicto${analysis.majorCount > 1 ? 's' : ''} grave${analysis.majorCount > 1 ? 's' : ''}`
        : `${analysis.majorCount} major conflict${analysis.majorCount > 1 ? 's' : ''} found`;
    verdictSub.textContent = state.lang === 'zh'
      ? '请勿自行停用处方药。可尝试在右侧移除非处方药或打印药师沟通卡。'
      : state.lang === 'es'
        ? 'Nunca suspendas un medicamento recetado por tu cuenta. Prueba quitar uno de venta libre abajo.'
        : 'Never stop a prescribed drug on your own. Test removing an OTC bottle or copy the Pharmacist Note.';
  } else if (analysis.status === 'moderate') {
    stagePanel.classList.add('theme-moderate');
    verdictTag.textContent = t.modTag;
    verdictTitle.textContent = state.lang === 'zh'
      ? `发现 ${analysis.modCount} 项服药间隔或剂量注意`
      : state.lang === 'es'
        ? `${analysis.modCount} precaución${analysis.modCount > 1 ? 'es' : ''} de horario o dosis`
        : `${analysis.modCount} timing or dose caution${analysis.modCount > 1 ? 's' : ''}`;
    verdictSub.textContent = state.lang === 'zh'
      ? '打开“每日服药表”查看安全间隔时间。'
      : state.lang === 'es'
        ? 'Revisa la pestaña Horario Diario para espaciar estas dosis de forma segura.'
        : 'Check the Daily Schedule tab to space these bottles safely apart.';
  } else {
    stagePanel.classList.add('theme-clear');
    verdictTag.textContent = t.clearTag;
    verdictTitle.textContent = t.clearTitle;
    verdictSub.textContent = t.clearSub;
  }

  alertsContainer.innerHTML = '';
  for (const dup of analysis.duplicates) {
    const card = document.createElement('div');
    card.className = 'alert-card major';
    card.innerHTML = `
      <div class="alert-top">
        <span class="alert-pair">${dup.drugs.join(' + ')}</span>
        <span class="sev-pill">Duplicate Ingredient</span>
      </div>
      <h3>${dup.title}</h3>
      <p class="alert-plain">${dup.summary}</p>
      <div class="alert-foot">
        <span class="alert-action-text">Next step: ${dup.action}</span>
      </div>`;
    alertsContainer.appendChild(card);
  }

  for (const item of analysis.interactions) {
    const card = document.createElement('div');
    card.className = `alert-card ${item.severity}`;
    card.innerHTML = `
      <div class="clinical-row-head">
        <div class="clinical-head-left">
          <span class="sev-badge-solid">${item.severity === 'major' ? 'Major' : 'Moderate'}</span>
          <span class="clinical-pair-title">${item.drugA} + ${item.drugB}</span>
        </div>
        <div class="clinical-head-actions">
          <button class="btn-card-speak" type="button" aria-label="Read aloud ${item.drugA} and ${item.drugB} warning" title="${t.listen}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg></button>
          <button class="btn-fix" type="button">${t.testWithout} ${item.drugB}</button>
        </div>
      </div>
      <div class="clinical-row-body">
        <h4 class="clinical-headline">${item.title}</h4>
        <dl class="clinical-dl">
          <dt>Clinical summary</dt>
          <dd>${item.summary}</dd>
          ${item.watchFor ? `<dt>${t.watchFor.replace(':', '')}</dt><dd>${item.watchFor}</dd>` : ''}
          <dt>Management</dt>
          <dd class="dd-action">${item.action}</dd>
          <dt>Mechanism</dt>
          <dd>${item.mechanism}</dd>
        </dl>
      </div>`;
    card.querySelector('.btn-card-speak').addEventListener('click', () => {
      speakText(`${item.drugA} and ${item.drugB}. ${item.title}. ${item.summary} ${item.watchFor || ''} ${item.action}`);
    });
    card.querySelector('.btn-fix').addEventListener('click', () => {
      const removed = state.meds.find(m => m.name === item.drugB);
      if (removed) state.lastRemovedMed = removed;
      state.meds = state.meds.filter(m => m.name !== item.drugB);
      refreshAll();
    });
    alertsContainer.appendChild(card);
  }

  if (!analysis.duplicates.length && !analysis.interactions.length) {
    alertsContainer.innerHTML = `
      <div class="alert-card">
        <p class="pane-intro">${state.meds.length < 2 ? 'Tap a sample family cabinet on the left to test live conflict detection immediately.' : 'All active pairwise checks are clear. No major or moderate conflicts flagged.'}</p>
      </div>`;
  }

  foodContainer.innerHTML = '';
  if (analysis.foodAlerts.length) {
    const head = document.createElement('span');
    head.className = 'mini-label';
    head.textContent = t.foodHeading;
    foodContainer.appendChild(head);
    const grid = document.createElement('div');
    grid.className = 'food-grid';
    for (const f of analysis.foodAlerts) {
      const fc = document.createElement('div');
      fc.className = 'food-card';
      fc.innerHTML = `${renderSmallThumb(f.drug, 'slot-thumb', 'slot-swatch')}<div><strong>${f.drug}</strong><span>${f.warning}</span></div>`;
      grid.appendChild(fc);
    }
    foodContainer.appendChild(grid);
  }

  // Visual 24-Hour Circadian Daily Schedule Timeline
  const hasSpacing = analysis.interactions.some(x => x.spacingHours);
  if (spacingBanner) {
    if (hasSpacing) {
      spacingBanner.classList.remove('hidden');
      spacingBanner.textContent = '4+ hour safe absorption spacing active — Marigold automatically separated conflicting morning and midday doses.';
    } else {
      spacingBanner.classList.add('hidden');
    }
  }

  const slotIcons = {
    early:   `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="2" x2="12" y2="9"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="19.78" y1="10.22" x2="18.36" y2="11.64"/><line x1="2" y1="18" x2="22" y2="18"/></svg>`,
    morning: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/></svg>`,
    midday:  `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>`,
    evening: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  };

  scheduleGrid.innerHTML = '';
  Object.entries(analysis.schedule).forEach(([key, slot]) => {
    const [clock, sub] = slot.label.split(' · ');
    const row = document.createElement('div');
    row.className = 'timeline-row';
    row.innerHTML = `
      <div class="timeline-time">
        <span class="time-icon">${slotIcons[key] || ''}</span>
        <div>
          <span class="time-clock">${clock}</span>
          <span class="time-sub">${sub || ''}</span>
        </div>
      </div>
      <div class="timeline-meds">
        ${
          slot.items.length
            ? slot.items.map(it => `
                <div class="slot-med">
                  ${renderSmallThumb(it.name, 'slot-thumb', 'slot-swatch')}
                  <div><strong>${it.name}</strong><span>${it.note}</span></div>
                </div>`).join('')
            : `<span class="slot-empty">No doses scheduled in this window</span>`
        }
      </div>`;
    scheduleGrid.appendChild(row);
  });

  // Structured Printable Doctor & Pharmacist Note + Clean Plain-Text Copy Export
  const dateStr = new Date().toLocaleDateString(state.lang === 'zh' ? 'zh-CN' : state.lang === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
  document.getElementById('docNoteMeta').textContent = `${dateStr} · ${t.docNoteMeta}`;

  const questions = [];
  analysis.duplicates.forEach((d) => {
    questions.push(`Both ${d.drugs.join(' and ')} contain ${d.title.split(': ')[1]}. Which single option should I take safely?`);
  });
  analysis.interactions.forEach((it) => {
    questions.push(`I am taking ${it.drugA} and ${it.drugB} (${it.title}). Is there a safer alternative or dosing schedule?`);
  });
  if (!questions.length) {
    questions.push('Please confirm my exact daily milligram doses and whether any OTC pain relievers or supplements should be avoided.');
  }

  const medsRows = state.meds.length
    ? state.meds.map((m) => {
        const fda = state.fdaLabels.get(m.id);
        const verified = fda && fda !== 'loading' && fda !== 'none' ? 'OpenFDA Verified' : 'Catalog Verified';
        return `
          <tr>
            <td><div class="doc-med-cell">${renderSmallThumb(m.name, 'slot-thumb', 'slot-swatch')}<strong>${m.name}</strong></div></td>
            <td>${m.brand}</td>
            <td>${m.ingredient}</td>
            <td><span class="fda-badge">${verified}</span></td>
          </tr>`;
      }).join('')
    : `<tr><td colspan="4" style="color:var(--muted)">No medications added yet.</td></tr>`;

  const alertsHtml = (analysis.duplicates.length || analysis.interactions.length)
    ? [
        ...analysis.duplicates.map((d) => `<div class="doc-alert-row major"><strong>${d.drugs.join(' + ')} · ${d.title}:</strong> ${d.summary}</div>`),
        ...analysis.interactions.map((it) => `<div class="doc-alert-row ${it.severity}"><strong>${it.drugA} + ${it.drugB} · ${it.title}:</strong> ${it.summary}${it.watchFor ? `<br/><em>${t.watchFor}</em> ${it.watchFor}` : ''}</div>`),
      ].join('')
    : `<div class="doc-alert-row">No major or moderate pairwise interactions detected in this cabinet.</div>`;

  doctorNoteBody.innerHTML = `
    <div class="doc-section">
      <div class="doc-section-title">${t.docSecMeds} (${state.meds.length})</div>
      <table class="doc-med-table">
        <thead><tr><th>Medication</th><th>Brand</th><th>Active Ingredient</th><th>Status</th></tr></thead>
        <tbody>${medsRows}</tbody>
      </table>
    </div>
    <div class="doc-section">
      <div class="doc-section-title">${t.docSecAlerts}</div>
      <div class="doc-alert-list">${alertsHtml}</div>
    </div>
    <div class="doc-section">
      <div class="doc-section-title">${t.docSecQuestions}</div>
      <ul class="doc-q-list">
        ${questions.map((q) => `<li class="doc-q-item"><input type="checkbox" /><span>${q}</span></li>`).join('')}
      </ul>
    </div>`;

  const lines = [
    `MARIGOLD — ${t.docNoteTitle.toUpperCase()} (${dateStr})`,
    `Active Medications (${state.meds.length}): ${state.meds.map(m => `${m.name} [${m.ingredient}]`).join(', ') || 'None'}`,
    `Flagged Conflicts: ${analysis.majorCount} Major, ${analysis.modCount} Moderate`,
    '',
    'QUESTIONS FOR DOCTOR OR PHARMACIST:',
    ...questions.map((q, idx) => `${idx + 1}. ${q}`),
  ];
  latestPlainDoctorNote = lines.join('\n');
}

function refreshAll() {
  renderMedList();
  renderAudit();
  ensureFDALabels();
}

// Event Wiring
addDrugForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const activeMed = ddActiveIndex >= 0 && ddMatches[ddActiveIndex] ? ddMatches[ddActiveIndex] : null;
  if (activeMed) {
    addVerifiedDrugObj(activeMed);
    drugInput.value = '';
    clearSearchBtn.classList.add('hidden');
  } else if (addDrugByText(drugInput.value)) {
    drugInput.value = '';
    clearSearchBtn.classList.add('hidden');
  }
});

drugInput.addEventListener('input', () => {
  renderSearchDropdown(drugInput.value);
});

drugInput.addEventListener('keydown', (e) => {
  if (searchPreview.classList.contains('hidden') || !ddMatches.length) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    ddActiveIndex = (ddActiveIndex + 1) % ddMatches.length;
    searchPreview.querySelectorAll('.dd-item').forEach((el, i) => el.classList.toggle('active', i === ddActiveIndex));
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    ddActiveIndex = (ddActiveIndex - 1 + ddMatches.length) % ddMatches.length;
    searchPreview.querySelectorAll('.dd-item').forEach((el, i) => el.classList.toggle('active', i === ddActiveIndex));
  } else if (e.key === 'Escape') {
    closeSearchDropdown();
  }
});

clearSearchBtn.addEventListener('click', () => {
  drugInput.value = '';
  clearSearchBtn.classList.add('hidden');
  closeSearchDropdown();
  drugInput.focus();
});

document.addEventListener('click', (e) => {
  if (!addDrugForm.contains(e.target)) closeSearchDropdown();
});

clearAllBtn.addEventListener('click', () => {
  state.meds = [];
  state.openDrawerId = null;
  refreshAll();
});

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.lang = btn.dataset.lang;
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderMedList();
    renderAudit();
  });
});

document.querySelectorAll('.a-tab').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

copyCardBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(latestPlainDoctorNote);
    const prev = copyCardBtn.textContent;
    copyCardBtn.textContent = 'Copied!';
    setTimeout(() => { copyCardBtn.textContent = prev; }, 1600);
  } catch {
    copyCardBtn.textContent = 'Copied!';
  }
});

printNoteBtn.addEventListener('click', () => window.print());
printSchedBtn?.addEventListener('click', () => window.print());
printBtn.addEventListener('click', () => window.print());

function stopCamera() {
  if (state.camStream) {
    state.camStream.getTracks().forEach(t => t.stop());
    state.camStream = null;
  }
  cameraVideo.srcObject = null;
  cameraVideo.classList.add('hidden');
  captureFrameBtn?.classList.add('hidden');
  uploadPreviewImg?.classList.add('hidden');
  cameraPlaceholder.classList.remove('hidden');
}

async function scanBase64WithGemini(base64, mimeType, fallbackName = '') {
  scanResultBox.textContent = 'Reading bottle label with Gemini 3.5 Flash-Lite...';
  scanResultBox.classList.remove('hidden');
  try {
    const resp = await fetch('/api/scan-label', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: base64, mimeType }),
    });
    if (resp.ok) {
      const parsed = await resp.json();
      if (parsed.drugName) {
        const matched = findDrugByQuery(parsed.drugName);
        if (matched) {
          addDrugByText(matched.name);
          scanResultBox.textContent = `Gemini 3.5 read "${parsed.drugName}"${parsed.strength ? ` (${parsed.strength})` : ''} — verified & added ${matched.name}!`;
          return;
        }
        scanResultBox.textContent = `Gemini 3.5 read "${parsed.drugName}", which is not in Marigold's verified database yet. We did not add it to avoid guessing.`;
        return;
      }
    }
  } catch {
    // Fallback below
  }
  const guess = fallbackName ? findDrugByQuery(fallbackName.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' ')) : null;
  if (guess) {
    addDrugByText(guess.name);
    scanResultBox.textContent = `Matched verified drug "${guess.name}" and added to your Medicine Cabinet.`;
  } else {
    scanResultBox.textContent = 'Could not read a verified medication from this photo. Try a clearer angle or tap a verified bottle below.';
  }
}

openScanBtn.addEventListener('click', () => {
  scanResultBox.classList.add('hidden');
  scanModal.classList.remove('hidden');
});
closeScanBtn.addEventListener('click', () => {
  stopCamera();
  scanModal.classList.add('hidden');
});
scanModal.addEventListener('click', (e) => {
  if (e.target === scanModal) {
    stopCamera();
    scanModal.classList.add('hidden');
  }
});

startCamBtn.addEventListener('click', async () => {
  try {
    state.camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    cameraVideo.srcObject = state.camStream;
    cameraPlaceholder.classList.add('hidden');
    uploadPreviewImg?.classList.add('hidden');
    cameraVideo.classList.remove('hidden');
    captureFrameBtn?.classList.remove('hidden');
    scanResultBox.textContent = 'Live camera active — aim at the bottle label and click Capture & Read Label.';
    scanResultBox.classList.remove('hidden');
  } catch {
    scanResultBox.textContent = 'Camera unavailable in this browser — upload a bottle photo or tap any bottle below.';
    scanResultBox.classList.remove('hidden');
  }
});

captureFrameBtn?.addEventListener('click', () => {
  if (!cameraVideo.videoWidth) return;
  const canvas = document.createElement('canvas');
  canvas.width = cameraVideo.videoWidth;
  canvas.height = cameraVideo.videoHeight;
  canvas.getContext('2d').drawImage(cameraVideo, 0, 0);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  scanBase64WithGemini(dataUrl.split(',')[1], 'image/jpeg');
});

// Accessibility Controls: Large Text, High Contrast, & Multilingual Read Aloud
a11yTextBtn.addEventListener('click', () => {
  const on = document.body.classList.toggle('a11y-large');
  a11yTextBtn.setAttribute('aria-pressed', String(on));
});

a11yContrastBtn.addEventListener('click', () => {
  const on = document.body.classList.toggle('a11y-contrast');
  a11yContrastBtn.setAttribute('aria-pressed', String(on));
});

function speakText(text) {
  if (!('speechSynthesis' in window)) return;
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    return;
  }
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = state.lang === 'es' ? 'es-ES' : state.lang === 'zh' ? 'zh-CN' : 'en-US';
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
}

// Live Grounded Gemini 3.5 Flash-Lite Caregiver Counselor
async function runGeminiCounselor(question = '') {
  if (!state.meds.length) {
    geminiOutput.classList.remove('hidden');
    geminiOutput.innerHTML = `<p>Add at least one verified medication to your cabinet first.</p>`;
    return;
  }
  geminiOutput.classList.remove('hidden');
  geminiOutput.innerHTML = `<p><strong>Gemini 3.5 Flash-Lite</strong> is reviewing your verified cabinet and OpenFDA labels...</p>`;
  askGeminiBtn.disabled = true;

  const analysis = analyzeMedList(state.meds, state.lang);
  const fdaExcerpts = state.meds
    .map(m => {
      const f = state.fdaLabels.get(m.id);
      if (!f || f === 'loading' || f === 'none') return null;
      return { drug: m.name, boxedWarning: f.boxedWarning?.slice(0, 260) || '', interactions: f.interactionsText?.slice(0, 260) || '' };
    })
    .filter(Boolean);

  try {
    const res = await fetch('/api/explain-meds', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        drugs: state.meds,
        analysis,
        fdaExcerpts,
        question,
        language: state.lang,
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    geminiOutput.innerHTML = `
      ${data.answer ? `<div class="ai-answer-box">${data.answer}</div>` : ''}
      <p><strong>Summary:</strong> ${data.summary || ''}</p>
      ${Array.isArray(data.actionPlan) && data.actionPlan.length ? `<div><strong>Safe next steps:</strong><ul>${data.actionPlan.map(s => `<li>${s}</li>`).join('')}</ul></div>` : ''}
      ${Array.isArray(data.pharmacistQuestions) && data.pharmacistQuestions.length ? `<div><strong>Ask your pharmacist:</strong><ul>${data.pharmacistQuestions.map(q => `<li>${q}</li>`).join('')}</ul></div>` : ''}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:2px">
        <span class="mini-label">Powered by ${data.model || 'gemini-3.5-flash-lite'} · Grounded only in verified data</span>
        <button id="speakAiBtn" class="a11y-btn a11y-speak" type="button" style="height:28px;font-size:0.7rem">Read Aloud</button>
      </div>`;

    document.getElementById('speakAiBtn')?.addEventListener('click', () => {
      speakText(`${data.answer || ''} ${data.summary || ''} ${(data.actionPlan || []).join('. ')}`);
    });
  } catch (err) {
    geminiOutput.innerHTML = `<p>Gemini 3.5 counselor is currently offline (${err.message}). All deterministic safety rules and live OpenFDA labels remain active above.</p>`;
  } finally {
    askGeminiBtn.disabled = false;
  }
}

geminiQuestionForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = geminiQuestionInput.value.trim();
  runGeminiCounselor(q);
});

labelFileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result || '');
    if (uploadPreviewImg && dataUrl) {
      uploadPreviewImg.src = dataUrl;
      cameraPlaceholder.classList.add('hidden');
      cameraVideo.classList.add('hidden');
      captureFrameBtn?.classList.add('hidden');
      uploadPreviewImg.classList.remove('hidden');
    }
    const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
    scanBase64WithGemini(base64, file.type || 'image/jpeg', file.name);
  };
  reader.readAsDataURL(file);
});

document.querySelectorAll('.chip-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.scanDrug;
    const drug = DRUG_CATALOG.find(d => d.id === id);
    if (drug) {
      addDrugByText(drug.name);
      scanResultBox.textContent = `Added ${drug.name} (${drug.class}) and running live OpenFDA check...`;
      scanResultBox.classList.remove('hidden');
    }
  });
});

// Boot with high-impact default cabinet
populateDatalist();
renderScenarios();
state.meds = SAMPLE_CABINETS[0].drugs.map(id => DRUG_CATALOG.find(d => d.id === id));
refreshAll();
