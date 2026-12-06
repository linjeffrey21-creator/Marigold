// Marigold — Bold Color-Block Family Medication Safety, Live 3D Pill Bottles & OpenFDA Atlas

import {
  DRUG_CATALOG,
  SAMPLE_CABINETS,
  findDrugByQuery,
  analyzeMedList,
} from './js/drug-db.js';
import { fetchOpenFDALabel } from './js/openfda.js';
import { fetchMedPhoto } from './js/med-images.js?v=5';

const state = {
  lang: 'en',
  meds: [],
  fdaLabels: new Map(),
  medPhotos: new Map(),
  openDrawerId: null,
  camStream: null,
  previewTimer: null,
};

// DOM refs
const stagePanel = document.getElementById('stagePanel');
const bottleShowcase = document.getElementById('bottleShowcase');
const drugInput = document.getElementById('drugInput');
const searchPreview = document.getElementById('searchPreview');
const drugOptions = document.getElementById('drugOptions');
const addDrugForm = document.getElementById('addDrugForm');
const scenarioList = document.getElementById('scenarioList');
const activeMedList = document.getElementById('activeMedList');
const medCountPill = document.getElementById('medCountPill');
const tabMedCount = document.getElementById('tabMedCount');
const clearAllBtn = document.getElementById('clearAllBtn');

const verdictTag = document.getElementById('verdictTag');
const verdictTitle = document.getElementById('verdictTitle');
const verdictSub = document.getElementById('verdictSub');
const statMajor = document.getElementById('statMajor');
const statMod = document.getElementById('statMod');
const statFood = document.getElementById('statFood');
const interactionGraph = document.getElementById('interactionGraph');

const alertsContainer = document.getElementById('alertsContainer');
const foodContainer = document.getElementById('foodContainer');
const scheduleGrid = document.getElementById('scheduleGrid');
const pharmacistOutput = document.getElementById('pharmacistOutput');
const copyCardBtn = document.getElementById('copyCardBtn');
const printBtn = document.getElementById('printBtn');

// Accessibility & Gemini 3.5 Counselor refs
const a11yTextBtn = document.getElementById('a11yTextBtn');
const a11yContrastBtn = document.getElementById('a11yContrastBtn');
const readAloudBtn = document.getElementById('readAloudBtn');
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
const cameraPlaceholder = document.getElementById('cameraPlaceholder');
const labelFileInput = document.getElementById('labelFileInput');
const scanResultBox = document.getElementById('scanResultBox');

const BOTTLE_PALETTES = [
  { body: '#f7c325', shade: '#d49d08', text: '#111317', capA: '#ffb800', capB: '#e07b00' },
  { body: '#9c1439', shade: '#6f0b26', text: '#ffffff', capA: '#ff4f79', capB: '#b81d45' },
  { body: '#3f769e', shade: '#2b5878', text: '#ffffff', capA: '#7cc4fa', capB: '#2b6cb0' },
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
  drugOptions.innerHTML = DRUG_CATALOG
    .map(d => `<option value="${d.name}">${d.brand} — ${d.class}</option>`)
    .join('');
}

function renderScenarios() {
  scenarioList.innerHTML = '';
  SAMPLE_CABINETS.forEach((sc) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'scenario-btn';
    btn.innerHTML = `<strong>${sc.title}</strong><span>${sc.subtitle}</span>`;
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

function getVerifiedSuggestions(q) {
  const lower = q.toLowerCase();
  const fuzzy = DRUG_CATALOG.filter(
    d => d.name.toLowerCase().includes(lower.slice(0, 3)) ||
         d.brand.toLowerCase().includes(lower.slice(0, 3)) ||
         d.ingredient.toLowerCase().includes(lower.slice(0, 3))
  );
  return (fuzzy.length ? fuzzy : DRUG_CATALOG).slice(0, 4);
}

function showUnverifiedNotice(rawQuery) {
  const suggestions = getVerifiedSuggestions(rawQuery);
  searchPreview.className = 'search-error';
  searchPreview.innerHTML = `
    <div><strong>"${rawQuery}" isn't in Marigold's verified database yet.</strong> To avoid guessing on unverified drugs, please pick a verified medication below:</div>
    <div class="suggest-row">
      ${suggestions.map(d => `<button class="suggest-chip" type="button" data-pick="${d.name}">${d.name} (${d.brand.split(',')[0]})</button>`).join('')}
    </div>`;
  searchPreview.querySelectorAll('.suggest-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      addDrugByText(btn.dataset.pick);
      drugInput.value = '';
      searchPreview.className = 'search-preview hidden';
    });
  });
}

function addDrugByText(rawText) {
  const q = rawText.trim();
  if (!q) return false;
  const matched = findDrugByQuery(q);
  if (!matched) {
    showUnverifiedNotice(q);
    return false;
  }

  if (!state.meds.some(m => m.id === matched.id)) {
    state.meds.push(matched);
    refreshAll();
  }
  searchPreview.className = 'search-preview hidden';
  return true;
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

// Build a crisp 3D-shaded SVG Pill Bottle (inspired by bold apothecary bottle cards)
function buildBottleSVG(med, idx) {
  const pal = BOTTLE_PALETTES[idx % BOTTLE_PALETTES.length];
  const uid = `b_${idx}_${med.id.replace(/[^a-z0-9]/g, '')}`;
  const labelName = med.name.length > 10 ? med.name.slice(0, 9) + '…' : med.name;
  const subName = med.ingredient.length > 12 ? med.ingredient.slice(0, 11) + '…' : med.ingredient;
  return `
    <svg class="bottle-svg" viewBox="0 0 110 165" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}_body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${pal.shade}" />
          <stop offset="28%" stop-color="${pal.body}" />
          <stop offset="76%" stop-color="${pal.body}" />
          <stop offset="100%" stop-color="${pal.shade}" />
        </linearGradient>
        <linearGradient id="${uid}_cap" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#dfe6ee" />
          <stop offset="35%" stop-color="#ffffff" />
          <stop offset="85%" stop-color="#f3f6fa" />
          <stop offset="100%" stop-color="#cfd8e3" />
        </linearGradient>
        <linearGradient id="${uid}_gel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${pal.capA}" />
          <stop offset="100%" stop-color="${pal.capB}" />
        </linearGradient>
      </defs>

      <!-- White Ridged Bottle Cap -->
      <rect x="20" y="6" width="70" height="25" rx="6" fill="url(#${uid}_cap)" />
      <line x1="28" y1="9" x2="28" y2="28" stroke="#d3dce6" stroke-width="1.3" />
      <line x1="36" y1="9" x2="36" y2="28" stroke="#d3dce6" stroke-width="1.3" />
      <line x1="74" y1="9" x2="74" y2="28" stroke="#d3dce6" stroke-width="1.3" />
      <line x1="82" y1="9" x2="82" y2="28" stroke="#d3dce6" stroke-width="1.3" />

      <!-- Bottle Neck -->
      <rect x="25" y="30" width="60" height="7" fill="${pal.shade}" opacity="0.7" />

      <!-- Main Bottle Cylinder -->
      <rect x="13" y="35" width="84" height="122" rx="18" fill="url(#${uid}_body)" />

      <!-- Translucent Lower Capsule Window -->
      <rect x="13" y="114" width="84" height="43" rx="16" fill="#181214" opacity="0.24" />
      <!-- Glowing Gelcaps inside Window -->
      <ellipse cx="34" cy="134" rx="13" ry="7.5" transform="rotate(-24 34 134)" fill="url(#${uid}_gel)" stroke="#ffffff" stroke-opacity="0.38" stroke-width="1" />
      <ellipse cx="56" cy="142" rx="14" ry="7.5" transform="rotate(14 56 142)" fill="url(#${uid}_gel)" stroke="#ffffff" stroke-opacity="0.38" stroke-width="1" />
      <ellipse cx="77" cy="132" rx="12" ry="7" transform="rotate(-15 77 132)" fill="url(#${uid}_gel)" stroke="#ffffff" stroke-opacity="0.38" stroke-width="1" />
      <ellipse cx="45" cy="126" rx="11" ry="6" transform="rotate(28 45 126)" fill="url(#${uid}_gel)" opacity="0.82" />
      <ellipse cx="67" cy="145" rx="10" ry="6" transform="rotate(-12 67 145)" fill="url(#${uid}_gel)" opacity="0.88" />

      <!-- Glossy Left Specular Highlight -->
      <rect x="21" y="42" width="7" height="106" rx="3.5" fill="#ffffff" opacity="0.22" />

      <!-- Mini Marigold Blossom-Cross Emblem on Label -->
      <g transform="translate(55, 59)" fill="${pal.text}" opacity="0.94">
        <path d="M0 -9 C3 -9 4 -5.5 2 -2.5 L-2 -2.5 C-4 -5.5 -3 -9 0 -9 Z" />
        <path d="M0 9 C3 9 4 5.5 2 2.5 L-2 2.5 C-4 5.5 -3 9 0 9 Z" />
        <path d="M-9 0 C-9 -3 -5.5 -4 -2.5 -2 L-2.5 2 C-5.5 4 -9 3 -9 0 Z" />
        <path d="M9 0 C9 -3 5.5 -4 2.5 -2 L2.5 2 C5.5 4 9 3 9 0 Z" />
        <circle cx="0" cy="0" r="1.4" />
      </g>

      <!-- Drug Label Text -->
      <text x="55" y="85" text-anchor="middle" fill="${pal.text}" font-size="11.5" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">${labelName}</text>
      <text x="55" y="99" text-anchor="middle" fill="${pal.text}" opacity="0.78" font-size="7.5" font-weight="600" font-family="Plus Jakarta Sans, sans-serif">${subName}</text>
    </svg>
  `;
}

function renderBottles() {
  bottleShowcase.innerHTML = '';
  if (!state.meds.length) {
    bottleShowcase.innerHTML = `<p style="font-size:0.82rem;opacity:0.85;text-align:center;padding:12px;">Add medications below to see your live pill bottles</p>`;
    return;
  }

  const shown = state.meds.slice(0, 3);
  const tilts = shown.length === 1 ? [0] : shown.length === 2 ? [-9, 9] : [-11, 0, 11];
  const lifts = shown.length === 3 ? [6, -6, 6] : [0, 0];

  shown.forEach((med, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bottle-btn';
    btn.title = `Inspect ${med.name} OpenFDA Label`;
    btn.style.transform = `rotate(${tilts[idx]}deg) translateY(${lifts[idx] || 0}px)`;
    btn.innerHTML = buildBottleSVG(med, idx);
    btn.addEventListener('click', () => {
      state.openDrawerId = med.id;
      renderMedList();
      switchTab('cabinet');
    });
    bottleShowcase.appendChild(btn);
  });
}

// Live SVG Interaction Web
function renderConstellation(analysis) {
  const W = 560, H = 170, cx = W / 2, cy = H / 2;
  const meds = state.meds;
  if (!meds.length) {
    interactionGraph.innerHTML = `<text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#667080" font-size="13" font-weight="600">Add medications to visualize their live interaction web</text>`;
    return;
  }

  const rx = meds.length <= 2 ? 130 : 180;
  const ry = meds.length <= 2 ? 18 : 54;
  const pos = meds.map((m, idx) => {
    const ang = -Math.PI / 2 + (idx / meds.length) * Math.PI * 2;
    return {
      med: m,
      x: meds.length === 1 ? cx : cx + Math.cos(ang) * rx,
      y: meds.length === 1 ? cy : cy + Math.sin(ang) * ry,
      worst: 'clear',
    };
  });

  const edges = [];
  for (let i = 0; i < pos.length; i++) {
    for (let j = i + 1; j < pos.length; j++) {
      const a = pos[i], b = pos[j];
      const isDup = a.med.ingredient.toLowerCase() === b.med.ingredient.toLowerCase();
      const hit = analysis.interactions.find(
        x => (x.drugA === a.med.name && x.drugB === b.med.name) || (x.drugA === b.med.name && x.drugB === a.med.name)
      );
      if (isDup || hit?.severity === 'major') {
        a.worst = 'major';
        b.worst = 'major';
        edges.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#c21d46" stroke-width="3.2" stroke-linecap="round" />`);
      } else if (hit?.severity === 'moderate') {
        if (a.worst !== 'major') a.worst = 'moderate';
        if (b.worst !== 'major') b.worst = 'moderate';
        edges.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#f7be16" stroke-width="2.6" stroke-dasharray="6 4" />`);
      } else {
        edges.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#cbd5e1" stroke-width="1.4" />`);
      }
    }
  }

  const nodes = pos.map((n) => {
    const fill = n.worst === 'major' ? '#fdeef2' : n.worst === 'moderate' ? '#fef7e4' : '#eaf3fa';
    const stroke = n.worst === 'major' ? '#c21d46' : n.worst === 'moderate' ? '#eab10e' : '#477da4';
    const shortName = n.med.name.length > 14 ? n.med.name.slice(0, 13) + '…' : n.med.name;
    const pillW = Math.max(88, shortName.length * 7.6 + 22);
    return `
      <g>
        <rect x="${n.x - pillW / 2}" y="${n.y - 16}" width="${pillW}" height="32" rx="16" fill="${fill}" stroke="${stroke}" stroke-width="2.2" />
        <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="#111317" font-size="12" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">${shortName}</text>
      </g>`;
  });

  interactionGraph.innerHTML = edges.join('') + nodes.join('');
}

function renderMedList() {
  const count = state.meds.length;
  medCountPill.textContent = `${count} active bottle${count === 1 ? '' : 's'}`;
  tabMedCount.textContent = String(count);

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

function renderAudit() {
  const analysis = analyzeMedList(state.meds, state.lang);
  renderBottles();
  renderConstellation(analysis);

  statMajor.textContent = String(analysis.majorCount);
  statMod.textContent = String(analysis.modCount);
  statFood.textContent = String(analysis.foodAlerts.length);

  // Shift bold color-block stage dynamically
  stagePanel.classList.remove('theme-major', 'theme-moderate', 'theme-clear');
  if (state.meds.length < 2) {
    stagePanel.classList.add('theme-clear');
    verdictTag.textContent = 'READY TO CHECK';
    verdictTitle.textContent = 'Add 2+ bottles to check';
    verdictSub.textContent = 'Marigold verifies every active ingredient against clinical rules and live U.S. FDA labels.';
  } else if (analysis.status === 'major') {
    stagePanel.classList.add('theme-major');
    verdictTag.textContent = 'MAJOR INTERACTION ALERT';
    verdictTitle.textContent = `${analysis.majorCount} major conflict${analysis.majorCount > 1 ? 's' : ''} found`;
    verdictSub.textContent = 'Never stop a prescribed drug on your own. Test removing an OTC bottle or copy the Pharmacist Note.';
  } else if (analysis.status === 'moderate') {
    stagePanel.classList.add('theme-moderate');
    verdictTag.textContent = 'MODERATE CAUTION';
    verdictTitle.textContent = `${analysis.modCount} timing or dose caution${analysis.modCount > 1 ? 's' : ''}`;
    verdictSub.textContent = 'Check the Daily Schedule tab to space these bottles safely apart.';
  } else {
    stagePanel.classList.add('theme-clear');
    verdictTag.textContent = 'CABINET CLEAR';
    verdictTitle.textContent = 'No major conflicts found';
    verdictSub.textContent = 'Your active bottles are clear of major pairwise conflicts. Review food notes below.';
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
      <div class="alert-top">
        <div class="alert-visual-pair">
          ${renderSmallThumb(item.drugA)}
          <span class="pair-link-icon">×</span>
          ${renderSmallThumb(item.drugB)}
          <span class="alert-pair">${item.drugA} + ${item.drugB}</span>
        </div>
        <span class="sev-pill">${item.severity} interaction</span>
      </div>
      <h3>${item.title}</h3>
      <p class="alert-plain">${item.summary}</p>
      <button class="alert-mech-toggle" type="button">Why this happens</button>
      <p class="alert-mech hidden"><strong>Clinical mechanism:</strong> ${item.mechanism}</p>
      <div class="alert-foot">
        <span class="alert-action-text">Next step: ${item.action}</span>
        <button class="btn-fix" type="button">Test Removing ${item.drugB}</button>
      </div>`;
    const mechToggle = card.querySelector('.alert-mech-toggle');
    const mechText = card.querySelector('.alert-mech');
    mechToggle.addEventListener('click', () => {
      const open = mechText.classList.toggle('hidden');
      mechToggle.textContent = open ? 'Why this happens' : 'Hide clinical mechanism';
    });
    card.querySelector('.btn-fix').addEventListener('click', () => {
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
    head.textContent = 'Food, Alcohol & Timing Notes';
    foodContainer.appendChild(head);
    for (const f of analysis.foodAlerts) {
      const fc = document.createElement('div');
      fc.className = 'food-card';
      fc.innerHTML = `<strong>${f.drug}</strong><span>${f.warning}</span>`;
      foodContainer.appendChild(fc);
    }
  }

  scheduleGrid.innerHTML = '';
  Object.values(analysis.schedule).forEach((slot) => {
    const sc = document.createElement('div');
    sc.className = 'slot-card';
    sc.innerHTML = `
      <div class="slot-title">${slot.label}</div>
      ${
        slot.items.length
          ? slot.items.map(it => `
              <div class="slot-med">
                ${renderSmallThumb(it.name, 'slot-thumb', 'slot-swatch')}
                <div><strong>${it.name}</strong><span>${it.note}</span></div>
              </div>`).join('')
          : `<span class="pane-intro">No doses scheduled in this window.</span>`
      }`;
    scheduleGrid.appendChild(sc);
  });

  const lines = [
    'MARIGOLD — PHARMACIST & FAMILY SAFETY SUMMARY',
    `Active Medications (${state.meds.length}): ${state.meds.map(m => m.name).join(', ') || 'None'}`,
    `Safety Status: ${verdictTag.textContent} (${analysis.majorCount} Major, ${analysis.modCount} Moderate)`,
    '',
  ];
  if (analysis.duplicates.length || analysis.interactions.length) {
    lines.push('QUESTIONS TO ASK YOUR PHARMACIST OR DOCTOR:');
    analysis.duplicates.forEach((d, idx) => {
      lines.push(`${idx + 1}. Both ${d.drugs.join(' and ')} contain ${d.title.split(': ')[1]}. Which single option should I use safely?`);
    });
    analysis.interactions.forEach((it, idx) => {
      lines.push(`${analysis.duplicates.length + idx + 1}. I am taking ${it.drugA} and ${it.drugB} (${it.title}). Is there a safer alternative or spacing schedule?`);
    });
    lines.push('');
    lines.push('PLAIN-LANGUAGE FAMILY NOTE:');
    analysis.interactions.forEach((it) => lines.push(`- ${it.drugA} + ${it.drugB}: ${it.summary}`));
  } else {
    lines.push('No major interactions flagged. Confirm exact daily milligram doses and food timing with your pharmacist.');
  }
  pharmacistOutput.value = lines.join('\n');
}

function refreshAll() {
  renderMedList();
  renderAudit();
  ensureFDALabels();
}

// Event Wiring
addDrugForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (addDrugByText(drugInput.value)) {
    drugInput.value = '';
  }
});

// Live Visual Medication Search Preview (strictly verified database matches only)
drugInput.addEventListener('input', () => {
  clearTimeout(state.previewTimer);
  const q = drugInput.value.trim();
  if (q.length < 2) {
    searchPreview.className = 'search-preview hidden';
    return;
  }
  state.previewTimer = setTimeout(async () => {
    const matched = findDrugByQuery(q);
    if (!matched) {
      if (q.length >= 3) showUnverifiedNotice(q);
      else searchPreview.className = 'search-preview hidden';
      return;
    }

    searchPreview.className = 'search-preview';
    searchPreview.innerHTML = `
      <div class="med-swatch" style="width:52px;height:52px;border-radius:12px;background:#f7c325;color:#111317;font-size:0.8rem">${matched.name.slice(0, 2).toUpperCase()}</div>
      <div class="preview-meta">
        <strong>${matched.name}</strong>
        <span>${matched.brand} · Active: ${matched.ingredient}</span>
      </div>
      <button class="preview-add-btn" type="button">Add</button>`;
    searchPreview.querySelector('.preview-add-btn').addEventListener('click', () => {
      addDrugByText(matched.name);
      drugInput.value = '';
    });

    const photo = await fetchMedPhoto(matched.name, matched.brand);
    if (drugInput.value.trim().toLowerCase() !== q.toLowerCase()) return;
    if (photo?.url) {
      const swatch = searchPreview.querySelector('.med-swatch');
      if (swatch) {
        const img = document.createElement('img');
        img.className = 'preview-thumb';
        img.src = photo.url;
        img.alt = `${matched.name} photo`;
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => img.replaceWith(swatch);
        swatch.replaceWith(img);
      }
    }
  }, 240);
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
    renderAudit();
  });
});

document.querySelectorAll('.a-tab').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

copyCardBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(pharmacistOutput.value);
    copyCardBtn.textContent = 'Copied!';
    setTimeout(() => { copyCardBtn.textContent = 'Copy Note'; }, 1600);
  } catch {
    pharmacistOutput.select();
    document.execCommand('copy');
    copyCardBtn.textContent = 'Copied!';
  }
});

printBtn.addEventListener('click', () => window.print());

function stopCamera() {
  if (state.camStream) {
    state.camStream.getTracks().forEach(t => t.stop());
    state.camStream = null;
  }
  cameraVideo.srcObject = null;
  cameraVideo.classList.add('hidden');
  cameraPlaceholder.classList.remove('hidden');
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
    cameraVideo.classList.remove('hidden');
    scanResultBox.textContent = 'Live camera active — hold bottle label steady or tap a sample bottle below.';
    scanResultBox.classList.remove('hidden');
  } catch {
    scanResultBox.textContent = 'Camera unavailable in this browser — upload a bottle photo or tap any bottle below.';
    scanResultBox.classList.remove('hidden');
  }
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
    readAloudBtn.setAttribute('aria-pressed', 'false');
    readAloudBtn.textContent = 'Listen';
    return;
  }
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = state.lang === 'es' ? 'es-ES' : state.lang === 'zh' ? 'zh-CN' : 'en-US';
  utter.rate = 0.95;
  utter.onend = () => {
    readAloudBtn.setAttribute('aria-pressed', 'false');
    readAloudBtn.textContent = 'Listen';
  };
  readAloudBtn.setAttribute('aria-pressed', 'true');
  readAloudBtn.textContent = 'Stop';
  window.speechSynthesis.speak(utter);
}

readAloudBtn.addEventListener('click', () => {
  const analysis = analyzeMedList(state.meds, state.lang);
  const parts = [
    `Marigold safety check. ${verdictTitle.textContent}.`,
    ...analysis.interactions.map(i => `${i.drugA} and ${i.drugB}: ${i.title}. ${i.summary} ${i.action}`),
  ];
  speakText(parts.join(' '));
});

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

askGeminiBtn.addEventListener('click', () => runGeminiCounselor(''));
geminiQuestionForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = geminiQuestionInput.value.trim();
  runGeminiCounselor(q);
});

labelFileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  scanResultBox.textContent = 'Reading bottle label with Gemini 3.5 Flash-Lite...';
  scanResultBox.classList.remove('hidden');

  const reader = new FileReader();
  reader.onload = async () => {
    const dataUrl = String(reader.result || '');
    const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
    try {
      const resp = await fetch('/api/scan-label', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType: file.type || 'image/jpeg' }),
      });
      if (resp.ok) {
        const parsed = await resp.json();
        if (parsed.drugName) {
          const matched = findDrugByQuery(parsed.drugName);
          if (matched) {
            addDrugByText(matched.name);
            scanResultBox.textContent = `Gemini 3.5 read "${parsed.drugName}"${parsed.strength ? ` (${parsed.strength})` : ''} — matched verified database & added ${matched.name}!`;
            return;
          }
          scanResultBox.textContent = `Gemini 3.5 read "${parsed.drugName}", which is not in Marigold's verified database yet. We did not add it to avoid guessing.`;
          return;
        }
      }
    } catch {
      // Fallback to filename check below
    }
    const guess = findDrugByQuery(file.name.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' '));
    if (guess) {
      addDrugByText(guess.name);
      scanResultBox.textContent = `Matched verified drug "${guess.name}" and added to your Medicine Cabinet.`;
    } else {
      scanResultBox.textContent = `Could not match "${file.name}" to a verified medication. Tap a verified bottle below.`;
    }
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
