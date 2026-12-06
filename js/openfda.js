// MedCheck — Live OpenFDA Drug Label API Client (https://api.fda.gov/drug/label.json)
// Free, official U.S. FDA data, CORS-enabled, no API key required.

const fdaCache = new Map();

export async function fetchOpenFDALabel(drugName) {
  const key = drugName.trim().toLowerCase();
  if (fdaCache.has(key)) return fdaCache.get(key);

  const clean = encodeURIComponent(drugName.trim().replace(/[^a-zA-Z0-9\s-]/g, ''));
  // OpenFDA requires literal '+' around OR (do not percent-encode '+OR+')
  const url = `https://api.fda.gov/drug/label.json?search=openfda.generic_name:%22${clean}%22+OR+openfda.brand_name:%22${clean}%22&limit=1`;

  try {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const rec = data?.results?.[0];
    if (!rec) return null;

    const parsed = {
      source: 'U.S. FDA OpenFDA Drug Labeling API',
      brandName: rec.openfda?.brand_name?.[0] || drugName,
      genericName: rec.openfda?.generic_name?.[0] || drugName,
      manufacturer: rec.openfda?.manufacturer_name?.[0] || 'FDA Listed',
      boxedWarning: (rec.boxed_warning?.[0] || '').slice(0, 320),
      interactionsText: (rec.drug_interactions?.[0] || rec.warnings?.[0] || '').slice(0, 420),
      purpose: (rec.indications_and_usage?.[0] || rec.purpose?.[0] || '').slice(0, 260),
      doNotUse: (rec.do_not_use?.[0] || rec.contraindications?.[0] || '').slice(0, 240),
      setId: rec.set_id || '',
    };
    fdaCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}
