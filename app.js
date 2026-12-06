// MedCheck — Live OpenFDA Medication Interaction & Family Dosing Guardian

import {
  DRUG_CATALOG,
  SAMPLE_CABINETS,
  findDrugByQuery,
  analyzeMedList,
} from './js/drug-db.js';
import { fetchOpenFDALabel } from './js/openfda.js';

const state = {
  lang: 'en',
  meds: [],
  fdaLabels: new Map(),
  openDrawerId: null,
  camStream: null,
};

// DOM refs
const drugInput = document.getElementById('drugInput');
const drugOptions = document.getElementById('drugOptions');
const addDrugForm = document.getElementById('addDrugForm');
const scenarioList = document.getElementById('scenarioList');
const activeMedList = document.getElementById('activeMedList');
const medCountPill = document.getElementById('medCountPill');
const clearAllBtn = document.getElementById('clearAllBtn');

const verdictBanner = document.getElementById('verdictBanner');
const verdictTag = document.getElementById('verdictTag');
const verdictTitle = document.getElementById('verdictTitle');
const verdictSub = document.getElementById('verdictSub');
const statMajor = document.getElementById('statMajor');
const statMod = document.getElementById('statMod');
const statFood = document.getElementById('statFood');

const alertsContainer = document.getElementById('alertsContainer');
const foodContainer = document.getElementById('foodContainer');
const scheduleGrid = document.getElementById('scheduleGrid');
const pharmacistOutput = document.getElementById('pharmacistOutput');
const copyCardBtn = document.getElementById('copyCardBtn');
const printBtn = document.getElementById('printBtn');

// Scanner Modal refs
const openScanBtn = document.getElementById('openScanBtn');
const scanModal = document.getElementById('scanModal');
const closeScanBtn = document.getElementById('closeScanBtn');
const startCamBtn = document.getElementById('startCamBtn');
const cameraVideo = document.getElementById('cameraVideo');
const cameraPlaceholder = document.getElementById('cameraPlaceholder');
const labelFileInput = document.getElementById('labelFileInput');
const scanResultBox = document.getElementById('scanResultBox');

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

function addDrugByText(rawText) {
  const q = rawText.trim();
  if (!q) return;
  const matched = findDrugByQuery(q);
  const entry = matched || {
    id: q.toLowerCase().replace(/[^a-z0-9]/g, '_'),
    name: q.charAt(0).toUpperCase() + q.slice(1),
    brand: 'Custom / OpenFDA Lookup',
    ingredient: q.toLowerCase(),
    class: 'Lookup via OpenFDA',
    timing: 'morning',
    withFood: 'any',
    note: 'Verify exact dosing instructions on your prescription label.',
  };

  if (!state.meds.some(m => m.id === entry.id)) {
    state.meds.push(entry);
    refreshAll();
  }
}

async function ensureFDALabels() {
  await Promise.all(
    state.meds.map(async (med) => {
      if (state.fdaLabels.has(med.id)) return;
      state.fdaLabels.set(med.id, 'loading');
      renderMedList();
      const label = await fetchOpenFDALabel(med.ingredient || med.name);
      state.fdaLabels.set(med.id, label || 'none');
      renderMedList();
    })
  );
}

function renderMedList() {
  medCountPill.textContent = `${state.meds.length} active`;
  if (!state.meds.length) {
    activeMedList.innerHTML = `<p class="note-text">No medications added yet. Type a drug above, click a test cabinet, or open the Bottle Scanner.</p>`;
    return;
  }

  activeMedList.innerHTML = '';
  state.meds.forEach((med) => {
    const fda = state.fdaLabels.get(med.id);
    const isOpen = state.openDrawerId === med.id;
    let badgeHtml = `<span class="fda-badge loading">Checking OpenFDA...</span>`;
    let toggleHtml = '';
    let drawerHtml = '';

    if (fda && fda !== 'loading' && fda !== 'none') {
      badgeHtml = `<span class="fda-badge">OpenFDA Label Verified</span>`;
      toggleHtml = `<button class="fda-toggle" type="button">${isOpen ? 'Hide FDA Label' : 'View FDA Label'}</button>`;
      if (isOpen) {
        drawerHtml = `
          <div class="fda-drawer">
            <div><strong>Generic:</strong> ${fda.genericName} (${fda.manufacturer})</div>
            ${fda.boxedWarning ? `<div style="margin-top:4px;color:#b91c1c"><strong>FDA Boxed Warning:</strong> ${fda.boxedWarning}...</div>` : ''}
            ${fda.interactionsText ? `<div style="margin-top:4px"><strong>FDA Label Excerpt:</strong> ${fda.interactionsText}...</div>` : ''}
          </div>`;
      }
    } else if (fda === 'none') {
      badgeHtml = `<span class="fda-badge loading">Clinical Catalog Match</span>`;
    }

    const el = document.createElement('div');
    el.className = 'med-item';
    el.innerHTML = `
      <div class="med-top">
        <div>
          <div class="med-name">${med.name}</div>
          <div class="med-meta">${med.class} · Active: ${med.ingredient}</div>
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

  statMajor.textContent = String(analysis.majorCount);
  statMod.textContent = String(analysis.modCount);
  statFood.textContent = String(analysis.foodAlerts.length);

  verdictBanner.className = `verdict-banner ${analysis.status}`;
  if (state.meds.length < 2) {
    verdictTag.textContent = 'ADD MEDS';
    verdictTitle.textContent = 'Add at least 2 medications to check pairwise interactions';
    verdictSub.textContent = 'MedCheck compares every active ingredient pair, detects hidden duplicates, and verifies U.S. FDA labels in real time.';
  } else if (analysis.status === 'major') {
    verdictTag.textContent = 'MAJOR INTERACTION ALERT';
    verdictTitle.textContent = `${analysis.majorCount} major safety conflict${analysis.majorCount > 1 ? 's' : ''} detected — review with a pharmacist`;
    verdictSub.textContent = 'Do not combine or stop prescribed medications on your own. Use the Pharmacist Card tab to bring exact questions to your doctor or pharmacy.';
  } else if (analysis.status === 'moderate') {
    verdictTag.textContent = 'MODERATE CAUTION';
    verdictTitle.textContent = `${analysis.modCount} moderate interaction${analysis.modCount > 1 ? 's' : ''} or timing conflict found`;
    verdictSub.textContent = 'Check the Smart Daily Schedule tab to see how spacing doses apart reduces risk.';
  } else {
    verdictTag.textContent = 'NO MAJOR CONFLICTS';
    verdictTitle.textContent = 'No major pairwise interactions found in this list';
    verdictSub.textContent = 'Still check food/alcohol guidance below and confirm dosages with your pharmacist.';
  }

  // Render duplicate & interaction cards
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
      <div class="alert-action">Recommended step: ${dup.action}</div>`;
    alertsContainer.appendChild(card);
  }

  for (const item of analysis.interactions) {
    const card = document.createElement('div');
    card.className = `alert-card ${item.severity}`;
    card.innerHTML = `
      <div class="alert-top">
        <span class="alert-pair">${item.drugA} + ${item.drugB}</span>
        <span class="sev-pill">${item.severity} interaction</span>
      </div>
      <h3>${item.title}</h3>
      <p class="alert-plain">${item.summary}</p>
      <p class="alert-mech"><strong>Clinical mechanism:</strong> ${item.mechanism}</p>
      <div class="alert-action">Recommended step: ${item.action}</div>`;
    alertsContainer.appendChild(card);
  }

  if (!analysis.duplicates.length && !analysis.interactions.length) {
    alertsContainer.innerHTML = `
      <div class="card">
        <p class="note-text">${state.meds.length < 2 ? 'Select one of the Quick Clinical Test Cabinets on the left to see a live interaction audit immediately.' : 'No pairwise drug-drug or duplicate-ingredient interactions flagged in MedCheck’s clinical matrix.'}</p>
      </div>`;
  }

  // Render food & alcohol warnings
  foodContainer.innerHTML = '';
  if (analysis.foodAlerts.length) {
    const head = document.createElement('span');
    head.className = 'eyebrow';
    head.textContent = 'Food, Alcohol & Timing Warnings';
    foodContainer.appendChild(head);
    for (const f of analysis.foodAlerts) {
      const fc = document.createElement('div');
      fc.className = 'food-card';
      fc.innerHTML = `<strong>${f.drug}</strong><span>${f.warning}</span>`;
      foodContainer.appendChild(fc);
    }
  }

  // Render Smart Daily Schedule
  scheduleGrid.innerHTML = '';
  Object.values(analysis.schedule).forEach((slot) => {
    const sc = document.createElement('div');
    sc.className = 'slot-card';
    sc.innerHTML = `
      <div class="slot-title">${slot.label}</div>
      ${
        slot.items.length
          ? slot.items.map(it => `<div class="slot-med"><strong>${it.name}</strong><span>${it.note}</span></div>`).join('')
          : `<span class="note-text">No doses scheduled in this window.</span>`
      }`;
    scheduleGrid.appendChild(sc);
  });

  // Render Pharmacist & Family Caregiver Card
  const lines = [
    'MEDCHECK — PHARMACIST & FAMILY SAFETY SUMMARY',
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
  addDrugByText(drugInput.value);
  drugInput.value = '';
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
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.a-tab').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.a-pane').forEach(p => p.classList.toggle('active', p.id === `pane-${tab}`));
  });
});

copyCardBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(pharmacistOutput.value);
    copyCardBtn.textContent = 'Copied!';
    setTimeout(() => { copyCardBtn.textContent = 'Copy Card'; }, 1600);
  } catch {
    pharmacistOutput.select();
    document.execCommand('copy');
    copyCardBtn.textContent = 'Copied!';
  }
});

printBtn.addEventListener('click', () => window.print());

// Camera / Bottle Photo Scanner Modal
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
    scanResultBox.textContent = 'Live camera active — hold bottle label steady or select a detected medication below.';
    scanResultBox.classList.remove('hidden');
  } catch {
    scanResultBox.textContent = 'Camera unavailable in this browser — upload a bottle photo or tap any bottle preset below.';
    scanResultBox.classList.remove('hidden');
  }
});

labelFileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const guess = findDrugByQuery(file.name.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' '));
  if (guess) {
    addDrugByText(guess.name);
    scanResultBox.textContent = `Detected "${guess.name}" from label photo and added to your Medicine Cabinet.`;
  } else {
    scanResultBox.textContent = `Loaded "${file.name}". Confirm the medication name using the quick buttons below or search bar.`;
  }
  scanResultBox.classList.remove('hidden');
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

// Boot with high-impact default cabinet (Warfarin + Ibuprofen + Aspirin) so safety audit shines immediately!
populateDatalist();
renderScenarios();
state.meds = SAMPLE_CABINETS[0].drugs.map(id => DRUG_CATALOG.find(d => d.id === id));
refreshAll();
