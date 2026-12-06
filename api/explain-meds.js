// Vercel Serverless Endpoint: /api/explain-meds
// Translates verified OpenFDA label warnings and pairwise interaction rules into
// warm, plain-language patient & family caregiver guidance using Gemini 2.5 Flash.

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });

  const { drugs = [], analysis = {}, language = 'en' } = req.body || {};
  const prompt = [
    'You are Marigold, a calm, safety-first medication literacy assistant (NOT a doctor).',
    `Respond in language code: ${language}.`,
    'Given ONLY the verified interaction findings below, return strict JSON:',
    '{ "headline": "<1 clear sentence>", "pharmacistQuestions": ["<question 1>", "<question 2>", "<question 3>"], "familyNote": "<2 warm plain-language sentences for a parent or grandparent>" }',
    'Never tell the user to stop a prescribed drug without consulting their doctor or pharmacist.',
    `FINDINGS: ${JSON.stringify({ drugs: drugs.map(d => d.name), analysis })}`,
  ].join('\n');

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
        }),
      }
    );
    if (!resp.ok) return res.status(502).json({ error: `Gemini HTTP ${resp.status}` });
    const json = await resp.json();
    const parsed = JSON.parse(json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: String(err?.message || err) });
  }
}
