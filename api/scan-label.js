// Vercel Serverless Endpoint: /api/scan-label
// Multimodal Bottle Label Extraction powered by Gemini 3.5 Flash-Lite (gemini-3.5-flash-lite)
// Extracts medication name & strength from a photo; frontend strictly cross-checks against verified database.

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });

  const { imageBase64 = '', mimeType = 'image/jpeg' } = req.body || {};
  if (!imageBase64) return res.status(400).json({ error: 'Missing imageBase64' });

  const prompt = [
    'Read this medication bottle, box, or blister pack photo.',
    'Return STRICT JSON: { "drugName": "<generic or brand medication name, or empty string if unreadable>", "strength": "<e.g. 200 mg or empty string>", "confidence": "high|medium|low", "notes": "<brief 1-sentence description of what label text was read>" }',
    'Never guess if the label is blurry or not a medication.',
  ].join('\n');

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: imageBase64 } },
            ],
          }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
        }),
      }
    );
    if (!resp.ok) return res.status(502).json({ error: `Gemini 3.5 HTTP ${resp.status}` });
    const json = await resp.json();
    const parsed = JSON.parse(json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
    return res.status(200).json({ model: 'gemini-3.5-flash-lite', ...parsed });
  } catch (err) {
    return res.status(500).json({ error: String(err?.message || err) });
  }
}
