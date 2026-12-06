# Marigold

Household medication safety and family dosing literacy, powered by deterministic clinical rules, live U.S. FDA OpenFDA labels, visual medication verification, and grounded Gemini 3.5 Flash-Lite guidance.

Built for **AI for Medicine: A Global Student Hackathon on the Future of Care**, **SafeSpace Hacks**, **ML Empowerment Build Challenge 4.0**, and **AI OpenBuild**.

## Architecture (3-Stage Hybrid Safety Pipeline)
1. **Deterministic Verified Clinical Rule Engine (`js/drug-db.js`)**: Checks every active ingredient pair across 32 verified household Rx/OTC medications and 17 curated clinical interaction rules (Major, Moderate, Duplicate Active Ingredient, and Food/Timing conflicts) with organ-impact tags, symptom watchlists, and zero generative guessing.
2. **Tier 2 Live U.S. FDA OpenFDA Universal Lookup & Cross-Reference (`js/openfda.js`, `js/med-images.js`)**: Supports 20,000+ U.S. FDA-approved medications live via `api.fda.gov/drug/label.json`, automatically cross-referencing official FDA `drug_interactions` text across active pairs (while strictly rejecting unverified or fake drug names), paired with real medication photographs for visual confirmation.
3. **Grounded Gemini 3.5 Flash-Lite Caregiver & Multimodal Label Engine (`api/explain-meds.js`, `api/scan-label.js`)**: Translates *only* the verified deterministic findings and OpenFDA excerpts into calm, 6th-grade reading-level explanations, action steps, and pharmacist questions in English, Spanish, and Chinese. Uploaded bottle photos are read by `gemini-3.5-flash-lite` and strictly cross-checked against Marigold's verified database (unverified drugs are rejected honestly instead of guessed).

## Accessibility Features
- **Large Senior Text Mode (`A+`)**: Scales typography and tap targets cleanly for older adults and low-vision caregivers.
- **High-Contrast Mode (`Contrast`)**: Enforces crisp WCAG AAA black-on-white borders and high-contrast ink.
- **Multilingual Read Aloud (`Listen`)**: Uses the Web Speech API in English (`en-US`), Spanish (`es-ES`), and Mandarin (`zh-CN`) to read safety alerts and Gemini 3.5 summaries aloud.
- **Keyboard & Screen-Reader Support**: Full `:focus-visible` outlines, `aria-live="polite"` updates, `aria-pressed` states, and `prefers-reduced-motion` compliance.

## Run Locally (with Live Gemini 3.5 API)
1. Create `.env.local` in the project root with your Gemini API key:
   ```
   GEMINI_API_KEY=your_key_here
   ```
2. Start the local server (Python 3 standard library, zero dependencies):
   ```bash
   python local_server.py
   # Open http://localhost:8094
   ```

## Reproducible Clinical Evaluation
Run the held-out 20-vignette clinical benchmark (`seed=42`, zero external dependencies):
```bash
python eval/run_eval.py
```
Outputs deterministic metrics to `eval/results.json`:
- **Major Interaction Sensitivity (Recall):** `1.00` (8/8 in-scope major hazards; `0.00` false-negative rate)
- **Hidden OTC Duplicate-Ingredient Catch Rate:** `1.00` (3/3 — e.g., Tylenol + NyQuil, Ibuprofen + Advil)
- **Moderate Timing-Conflict Accuracy:** `1.00` (3/3)
- **Safe Cabinet Specificity:** `1.00` (3/3 negative controls; `0.00` false-alarm rate)
- **Unverified Drug Guardrail Rejection Rate:** `1.00` (3/3 unverified inputs honestly rejected)
- **Baseline Comparison:** Naive exact-name repeat checker achieves `0.00` recall on brand-name duplicates and pairwise interactions vs `1.00` for Marigold (`0.19 ms` total runtime).

## Limitations & Who Could Be Harmed
- Marigold is an educational medication-literacy tool and **not** a substitute for a licensed physician or pharmacist.
- It covers 24 common household Rx/OTC medications and intentionally rejects drugs outside its verified catalog to avoid hallucinating unsafe clearance.
- It does not account for individual kidney/liver lab values (eGFR/ALT), exact milligram doses, pregnancy, or pediatric weight dosing. A user who stops a prescribed medication (such as Warfarin or Lisinopril) without medical supervision could suffer a stroke or hypertensive crisis; Marigold explicitly warns never to stop prescribed medications without consulting a clinician.

## Attribution & AI Disclosure
- Drug label data: Public U.S. FDA OpenFDA Drug Labeling API (`api.fda.gov`).
- Medication photographs: Wikimedia Commons contributors (`upload.wikimedia.org`).
- Caregiver plain-language synthesis & multimodal label reading: Google Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`).
- Development assistance: Built with AI coding assistance (Antigravity) for UI layout, evaluation scripting, and API integration; all clinical rules, guardrails, and live tests were verified directly.
