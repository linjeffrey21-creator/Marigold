// Vercel Serverless Endpoint: /api/explain-meds
// Powered by Gemini 3.5 Flash-Lite (gemini-3.5-flash-lite)
// Grounded strictly in verified clinical interaction rules & live U.S. FDA OpenFDA excerpts.

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });

  const { drugs = [], analysis = {}, fdaExcerpts = [], question = '', language = 'en' } = req.body || {};
  const langName = language === 'es' ? 'Spanish' : language === 'zh' ? 'Simplified Chinese' : 'English';

  const systemRule = [
    'You are Marigold, a calm, safety-first family medication-literacy companion (NOT a doctor).',
    `Respond strictly in ${langName} at an accessible 6th-grade reading level.`,
    'GROUNDING RULE: Base your explanation ONLY on the verified interactions, duplicates, food alerts, and FDA excerpts provided below. Never invent new drug interactions or recommend stopping a prescribed drug without consulting a doctor or pharmacist.',
    'Return STRICT JSON matching this exact schema:',
    '{ "summary": "<2-3 warm plain-language sentences explaining the cabinet safety status>", "actionPlan": ["<short step 1>", "<short step 2>", "<short step 3>"], "pharmacistQuestions": ["<specific question 1>", "<specific question 2>"], "answer": "<direct concise answer if the user asked a specific question, otherwise empty string>" }',
  ].join('\n');

  const payloadText = JSON.stringify({
    activeMedications: drugs.map((d) => ({ name: d.name, brand: d.brand, activeIngredient: d.ingredient, drugClass: d.class })),
    verifiedFindings: {
      majorCount: analysis.majorCount || 0,
      moderateCount: analysis.modCount || 0,
      duplicates: analysis.duplicates || [],
      interactions: (analysis.interactions || []).map((i) => ({ pair: `${i.drugA} + ${i.drugB}`, severity: i.severity, title: i.title, summary: i.summary, action: i.action })),
      foodAlerts: analysis.foodAlerts || [],
    },
    openFdaExcerpts: fdaExcerpts,
    caregiverQuestion: question || null,
  });

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemRule}\n\nVERIFIED_DATA:\n${payloadText}` }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
        }),
      }
    );
    if (!resp.ok) return res.status(502).json({ error: `Gemini 3.5 HTTP ${resp.status}` });
    const json = await resp.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(text);
    return res.status(200).json({ model: 'gemini-3.5-flash-lite', ...parsed });
  } catch (err) {
    return res.status(500).json({ error: String(err?.message || err) });
  }
}
