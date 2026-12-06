# Marigold: Devpost Submission Copy (AI for Medicine)

## Project Name
Marigold

## Tagline (under 120 chars)
Household medication safety powered by clinical rules, live U.S. FDA labels, and grounded Gemini 3.5 guidance.

## Built With
JavaScript, HTML5, CSS3, Python, U.S. FDA OpenFDA API, Google Gemini 3.5 Flash-Lite, Wikimedia Commons API, Web Speech API, Vercel

---

## Project Story (Copy-Paste into Devpost)

### Problem and who has it
Nearly half of older adults in the United States take five or more medications every day, and millions of families juggle prescriptions alongside over-the-counter pain relievers, cold medicines, and supplements at the kitchen table. Most preventable medication emergencies happen in ordinary moments: a grandparent on Warfarin taking Advil for knee pain, someone taking Tylenol alongside NyQuil without realizing both contain acetaminophen, or a patient taking Calcium right next to morning Levothyroxine so their thyroid medication stops absorbing.

Existing drug interaction checkers are built for clinicians, not families. They bury critical warnings in dense pharmacology jargon, rarely translate into Spanish or Chinese for non-English-speaking caregivers, and almost never show what the actual bottles or tablets look like so a patient can confirm they grabbed the right medicine.

### Method
Marigold uses a 3-stage hybrid pipeline rather than a prompt wrapped in a UI, because a language model alone should never be trusted to guess whether two drugs are safe together:

1. Deterministic Clinical Rule Engine (Tier 1): Evaluates 32 high-frequency household Rx and OTC medications across 17 curated pairwise clinical rules, hidden duplicate active-ingredient detection (such as Tylenol plus NyQuil), food and alcohol checks, affected body systems, red-flag symptom watchlists, and automatic 4-hour pharmacokinetic absorption spacing in a 24-hour circadian schedule.
2. Live U.S. FDA OpenFDA Universal Lookup and Cross-Reference (Tier 2): For any FDA-approved U.S. medication outside the 32-drug curated catalog (such as Eliquis, Ozempic, or Losartan), Marigold queries the public U.S. FDA OpenFDA Drug Labeling API (api.fda.gov/drug/label.json) live. If the FDA has an official label, Marigold retrieves its generic name, pharmacological class, boxed warnings, and drug_interactions text, then cross-references every active pair against the official FDA interaction sentences. If neither our curated database nor OpenFDA recognizes an input (such as a misspelled or fake drug name), Marigold strictly refuses to add it rather than guessing.
3. Grounded Gemini 3.5 Flash-Lite Caregiver Counselor and Multimodal Label Scanner: Uses gemini-3.5-flash-lite in two strictly bounded roles. First, it translates only the verified deterministic findings and live OpenFDA excerpts into calm, 6th-grade reading-level explanations, action steps, and pharmacist questions in English, Spanish, or Simplified Chinese. Second, it reads uploaded or webcam-captured medication bottle photos and cross-checks the extracted drug name against our verified database before adding anything.

To support older adults and multilingual families, Marigold includes full English, Spanish, and Chinese interface localization, a Large Senior Text toggle (A+), a WCAG AAA High-Contrast mode, per-conflict Web Speech API read-aloud audio, real medication photographs from Wikimedia Commons for visual confirmation, and a printable Doctor and Pharmacist Medication Summary card.

### Evaluation
We built a deterministic, zero-dependency held-out benchmark (eval/run_eval.py, seed=42) covering 20 clinical cabinet vignettes across five categories: major life-threatening interactions (8 cases), hidden OTC duplicate-ingredient traps (3 cases), moderate timing and absorption conflicts (3 cases), safe multi-drug negative controls (3 cases), and out-of-scope unverified drug guardrail traps (3 cases). Anyone can reproduce the results in under one second by running `python eval/run_eval.py`, which writes eval/results.json.

Results on the 20-vignette held-out benchmark (0.29 ms total runtime):
- Major interaction sensitivity (recall): 1.00 (8/8 major hazards caught; 0.00 false-negative rate on in-scope hazards)
- Hidden duplicate active-ingredient catch rate: 1.00 (3/3, including brand-vs-generic overlaps like Tylenol plus NyQuil and Ibuprofen plus Advil)
- Moderate timing and absorption conflict accuracy: 1.00 (3/3)
- Safe cabinet specificity: 1.00 (3/3 negative controls; 0.00 false-alarm rate)
- Unverified drug guardrail rejection rate: 1.00 (3/3 unverified inputs honestly rejected)
- Comparison to baseline: A naive exact-name repeat checker achieves 0.00 recall on brand-name duplicates and pairwise interactions, compared to 1.00 for Marigold's ingredient-normalized rule engine.

Where this evaluation stops being useful: The 1.00 sensitivity metric applies only to our in-scope Tier 1 clinical rule pairs and duplicate-ingredient rules. For Tier 2 medications verified via live OpenFDA text cross-referencing, recall depends on whether the official FDA label explicitly names the interacting drug or pharmacological class in its drug_interactions text; rare or indirect metabolic interactions phrased differently in FDA prose can still be missed.

### Who benefits, and who could be harmed
Who benefits: Older adults managing polypharmacy, family caregivers helping parents or grandparents organize weekly pillboxes, and Spanish- or Chinese-speaking households who struggle with English-only prescription bottles and clinical portals.

Who could be harmed by an error: A patient who relies on a "Cabinet clear" result as full medical clearance could miss a dose-dependent toxicity, a kidney or liver contraindication, or an unmodeled Tier 2 interaction. Conversely, a patient who sees a Major Interaction alert and abruptly stops a prescribed medication such as Warfarin, Clopidogrel, or Lisinopril without consulting their doctor could suffer a stroke, blood clot, or hypertensive crisis. Marigold mitigates this by refusing unverified drugs, displaying explicit emergency and Poison Control numbers, and reminding users on every alert never to stop a prescribed medication without medical guidance.

### Limitations
- Marigold is an educational medication-literacy tool and not a substitute for a licensed physician or pharmacist.
- It does not collect or evaluate patient lab values (such as eGFR, INR, potassium, or liver enzymes), exact milligram doses, allergies, pregnancy status, or pediatric weight-based dosing.
- Tier 2 OpenFDA cross-referencing relies on structured text matching inside official FDA labels and may miss interactions phrased with uncommon clinical synonyms.
- Medication photographs are fetched from Wikimedia Commons for general visual reference and may differ in tablet color or packaging from a patient's specific generic manufacturer.

### What we would do with another month
With another month, we would integrate the National Library of Medicine RxNorm and DailyMed SPL image APIs to match exact NDC codes and manufacturer-specific pill imprints (color, shape, and engraved code), expand the deterministic Tier 1 rule engine to the top 300 outpatient prescriptions, add pharmacist-reviewed clinical evaluation on 100+ real-world polypharmacy cases, and build printable QR-linked caregiver fridge schedules with optional SMS dose reminders.

### Attribution and AI Disclosure
- Official drug labeling data: Public U.S. FDA OpenFDA Drug Labeling API (api.fda.gov).
- Medication reference photographs: Wikimedia Commons contributors (upload.wikimedia.org).
- Caregiver plain-language synthesis and multimodal label reading: Google Gemini 3.5 Flash-Lite (gemini-3.5-flash-lite).
- AI coding disclosure: Built with AI coding assistance (Antigravity) for frontend layout, API integration, and evaluation scripting; all clinical rules, safety guardrails, live API responses, and evaluation runs were verified directly.
