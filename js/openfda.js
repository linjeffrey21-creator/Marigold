// Marigold — Live U.S. FDA OpenFDA Drug Label Client & Universal Tier-2 Cross-Reference Engine
// Official public FDA API (https://api.fda.gov/drug/label.json), CORS-enabled, zero API key.

const fdaCache = new Map();
const searchCache = new Map();

function titleCase(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function parseOpenFDARecord(rec, fallbackName) {
  const rawBrand = rec.openfda?.brand_name?.[0] || fallbackName;
  const rawGeneric = rec.openfda?.generic_name?.[0] || fallbackName;
  const rawClass = rec.openfda?.pharm_class_epc?.[0] || rec.openfda?.pharm_class_cs?.[0] || 'FDA-Approved Medication';
  const fullInter = [
    rec.drug_interactions?.[0] || '',
    rec.contraindications?.[0] || '',
    rec.warnings_and_cautions?.[0] || rec.warnings?.[0] || '',
  ].filter(Boolean).join(' ');

  return {
    source: 'U.S. FDA OpenFDA Drug Labeling API',
    brandName: titleCase(rawBrand),
    genericName: titleCase(rawGeneric),
    pharmClass: rawClass.replace(/\s*\[EPC\]|\s*\[CS\]/gi, '').trim(),
    manufacturer: rec.openfda?.manufacturer_name?.[0] || 'FDA Listed',
    boxedWarning: (rec.boxed_warning?.[0] || '').slice(0, 320),
    interactionsText: (rec.drug_interactions?.[0] || rec.warnings?.[0] || '').slice(0, 420),
    fullInteractionsText: fullInter.slice(0, 10000),
    purpose: (rec.indications_and_usage?.[0] || rec.purpose?.[0] || '').slice(0, 260),
    doNotUse: (rec.do_not_use?.[0] || rec.contraindications?.[0] || '').slice(0, 240),
    setId: rec.set_id || '',
  };
}

export async function fetchOpenFDALabel(drugName) {
  const key = drugName.trim().toLowerCase();
  if (fdaCache.has(key)) return fdaCache.get(key);

  const clean = encodeURIComponent(drugName.trim().replace(/[^a-zA-Z0-9\s-]/g, ''));
  if (!clean) return null;
  const url = `https://api.fda.gov/drug/label.json?search=openfda.generic_name:%22${clean}%22+OR+openfda.brand_name:%22${clean}%22&limit=1`;

  try {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const rec = data?.results?.[0];
    if (!rec) return null;

    const parsed = parseOpenFDARecord(rec, drugName);
    fdaCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

// Tier 2 Universal Verification: Look up ANY FDA-approved U.S. medication live
export async function searchOpenFDADrug(query) {
  const key = query.trim().toLowerCase();
  if (key.length < 3) return null;
  if (searchCache.has(key)) return searchCache.get(key);

  const label = await fetchOpenFDALabel(query);
  if (!label) {
    searchCache.set(key, null);
    return null;
  }

  const primaryGeneric = label.genericName.split(',')[0].split(' And ')[0].trim();
  const displayName = label.brandName.length <= 24 ? label.brandName : primaryGeneric;
  const id = `fda_${primaryGeneric.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;

  const drugObj = {
    id,
    name: displayName,
    brand: label.brandName,
    ingredient: primaryGeneric.toLowerCase(),
    class: label.pharmClass || 'FDA-Approved Medication',
    timing: 'morning',
    withFood: 'any',
    note: 'Verified live via U.S. FDA OpenFDA label. Confirm exact dosing schedule with your pharmacist.',
    tier: 'openfda',
    fdaLabel: label,
  };

  searchCache.set(key, drugObj);
  return drugObj;
}

// Build search terms for a drug (generic, brand, and clinical class keywords)
function getClinicalMatchTerms(drug) {
  const terms = new Set();
  const ing = (drug.ingredient || '').toLowerCase().trim();
  const name = (drug.name || '').toLowerCase().trim();
  const cls = (drug.class || '').toLowerCase();

  if (ing.length >= 4) terms.add(ing);
  if (name.length >= 4) terms.add(name);

  if (cls.includes('nsaid')) { terms.add('nsaid'); terms.add('nsaids'); terms.add('nonsteroidal anti-inflammatory'); }
  if (cls.includes('anticoagulant') || cls.includes('factor xa') || cls.includes('blood thinner')) {
    terms.add('anticoagulant'); terms.add('anticoagulants');
  }
  if (cls.includes('antiplatelet')) { terms.add('antiplatelet'); terms.add('aspirin'); }
  if (cls.includes('ssri') || cls.includes('serotonin')) { terms.add('ssri'); terms.add('ssris'); terms.add('serotonergic'); }
  if (cls.includes('opioid')) { terms.add('opioid'); terms.add('opioids'); }
  if (cls.includes('ace inhibitor')) { terms.add('ace inhibitor'); terms.add('ace inhibitors'); }
  if (cls.includes('statin') || cls.includes('hmg-coa')) { terms.add('statin'); terms.add('hmg-coa'); }
  if (cls.includes('macrolide')) { terms.add('cyp3a4'); terms.add('clarithromycin'); }
  if (cls.includes('nitrate')) { terms.add('nitrate'); terms.add('nitrates'); }
  if (cls.includes('beta-blocker') || cls.includes('adrenergic')) { terms.add('beta-blocker'); }
  if (cls.includes('corticosteroid')) { terms.add('corticosteroid'); terms.add('corticosteroids'); }

  return Array.from(terms);
}

function extractMatchingSentence(text, term) {
  if (!text) return '';
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`\\b${escaped}\\b`, 'i');
  const match = re.exec(text);
  if (!match) return '';

  // Extract clean surrounding sentence
  const start = Math.max(0, text.lastIndexOf('.', match.index) + 1);
  let end = text.indexOf('.', match.index + term.length);
  if (end === -1 || end - start > 300) end = Math.min(text.length, start + 260);
  const sentence = text.slice(start, end + 1).replace(/\s+/g, ' ').trim();
  return sentence.length > 260 ? sentence.slice(0, 255).replace(/\s+\S*$/, '') + '…' : sentence;
}

// Tier 2 Live OpenFDA Pairwise Cross-Reference Engine
export function crossCheckFDALabels(drugs, fdaLabelsMap, existingInteractions = []) {
  const fdaHits = [];
  const coveredPairs = new Set(
    existingInteractions.map((x) => [x.drugA, x.drugB].sort().join('|'))
  );

  for (let i = 0; i < drugs.length; i++) {
    for (let j = i + 1; j < drugs.length; j++) {
      const a = drugs[i];
      const b = drugs[j];
      if (a.ingredient.toLowerCase() === b.ingredient.toLowerCase()) continue;
      const pairKey = [a.name, b.name].sort().join('|');
      if (coveredPairs.has(pairKey)) continue;

      const labelA = fdaLabelsMap.get(a.id);
      const labelB = fdaLabelsMap.get(b.id);

      let excerpt = '';
      let citedFrom = '';
      let matchedTerm = '';

      if (labelA && labelA !== 'loading' && labelA !== 'none' && labelA.fullInteractionsText) {
        for (const term of getClinicalMatchTerms(b)) {
          const sent = extractMatchingSentence(labelA.fullInteractionsText, term);
          if (sent) { excerpt = sent; citedFrom = a.name; matchedTerm = term; break; }
        }
      }
      if (!excerpt && labelB && labelB !== 'loading' && labelB !== 'none' && labelB.fullInteractionsText) {
        for (const term of getClinicalMatchTerms(a)) {
          const sent = extractMatchingSentence(labelB.fullInteractionsText, term);
          if (sent) { excerpt = sent; citedFrom = b.name; matchedTerm = term; break; }
        }
      }

      if (excerpt) {
        const isSevere = /(bleeding|hemorrhage|fatal|contraindicated|avoid|serious|severe|toxicity|serotonin|hypotension|rhabdomyolysis|hyperkalemia)/i.test(excerpt);
        fdaHits.push({
          drugA: a.name,
          drugB: b.name,
          severity: isSevere ? 'major' : 'moderate',
          shortTag: isSevere ? 'FDA warning' : 'FDA label note',
          organs: ['U.S. FDA Label Match'],
          title: `FDA Label-Cited Interaction (${citedFrom})`,
          summary: `The official U.S. FDA label for ${citedFrom} specifically flags an interaction involving ${matchedTerm.toUpperCase()}.`,
          watchFor: excerpt,
          mechanism: `Direct match found in the live U.S. FDA OpenFDA Drug Interactions section for ${citedFrom}.`,
          action: 'Review this official FDA label warning with your pharmacist or prescriber before combining.',
          fromOpenFDA: true,
        });
      }
    }
  }
  return fdaHits;
}
