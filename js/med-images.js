// Live Medication & Pill Photo Lookup via Wikimedia Commons (upload.wikimedia.org)
// Matches actual drug/brand packaging or tablet photos so patients can visually verify the right medicine.

const photoCache = new Map();

const BAD_TITLE_RE = /(structure|skeletal|formula|3d|ball|molecule|synthesis|metabolism|mechanism|pathway|diagram|chart|graph|ad\b|19\d\d|18\d\d|poster|vintage|logo|icon|map|portrait|stamp|patent|building|berlin|headquarters|factory|office|street|sign|stadium|werk|leverkusen)/i;

function pickBestPhoto(pages, tokens) {
  if (!pages) return null;
  const list = Object.values(pages)
    .map((p) => {
      const info = p.imageinfo?.[0];
      // Use direct upload.wikimedia.org URL (avoid thumb.wikimedia.org ORB/rate-limit blocks)
      const url = info?.url || '';
      const title = p.title || '';
      const size = info?.size || 0;
      return { title, url, mime: info?.mime || '', size };
    })
    .filter((item) =>
      item.url &&
      item.url.startsWith('https://upload.wikimedia.org/') &&
      /^image\/(jpeg|png|webp)$/i.test(item.mime) &&
      item.size > 0 &&
      item.size < 4500000 &&
      !BAD_TITLE_RE.test(item.title)
    );

  if (!list.length) return null;

  // Strongly prefer photos whose filename explicitly mentions the drug or brand name
  const nameMatch = list.find((it) => {
    const lower = it.title.toLowerCase();
    return tokens.some((t) => t.length >= 4 && lower.includes(t));
  });
  return nameMatch || null;
}

export async function fetchMedPhoto(drugName, brandHint = '') {
  const key = `${drugName}|${brandHint}`.toLowerCase().trim();
  if (!key) return null;
  if (photoCache.has(key)) return photoCache.get(key);

  const primaryBrand = brandHint && !brandHint.includes('OpenFDA') ? brandHint.split(',')[0].trim() : '';
  const tokens = [drugName, primaryBrand]
    .flatMap((s) => s.toLowerCase().split(/[^a-z0-9]+/))
    .filter((t) => t.length >= 4);

  const queries = [];
  if (primaryBrand) queries.push(`"${primaryBrand}" tablet OR bottle OR caplet OR pill OR box`);
  queries.push(`"${drugName}" tablet OR bottle OR capsule OR pill`);
  if (primaryBrand) queries.push(`"${primaryBrand}" medication OR drug`);
  queries.push(`"${drugName}"`);

  for (const q of queries) {
    try {
      const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=10&gsrsearch=${encodeURIComponent(q)}&prop=imageinfo&iiprop=url|mime|size&format=json&origin=*`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const match = pickBestPhoto(data?.query?.pages, tokens);
      if (match) {
        const result = {
          url: match.url,
          caption: match.title.replace(/^File:/i, '').replace(/\.[^.]+$/, ''),
        };
        photoCache.set(key, result);
        return result;
      }
    } catch {
      // Try next query
    }
  }

  photoCache.set(key, null);
  return null;
}
