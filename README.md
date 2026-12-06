# Marigold

Warm, calm household medication safety verified against live U.S. FDA labels.

Marigold is a family medication safety and dosing literacy companion built for SafeSpace Hacks, ML Empowerment 4.0, and AI OpenBuild. Add medications by typing, scanning or uploading a bottle label, or testing a sample cabinet to visualize pairwise interactions in a live SVG Interaction Web, catch hidden duplicate active ingredients (like Tylenol + NyQuil), test 1-click conflict resolution, and generate an auto-spaced daily fridge schedule in English, Spanish, and Chinese.

## Key Features
- Live SVG Interaction Web & 1-Click Resolution: Maps every active medication as an interactive constellation connected by Major (crimson), Moderate (amber), and Clear arcs, with "Test Removing <Drug>" buttons to see how resolving a conflict flips the cabinet verdict in real time.
- Live U.S. FDA OpenFDA Verification: Queries `https://api.fda.gov/drug/label.json` in real time to verify every active medication and display official FDA boxed warnings and interaction excerpts.
- Pairwise Clinical Interaction & Duplicate-Ingredient Detection: Flags Major and Moderate interactions (e.g., Warfarin + Ibuprofen bleeding risk, Lisinopril + Potassium hyperkalemia, Atorvastatin + Clarithromycin rhabdomyolysis) as well as hidden duplicate active ingredients.
- Auto-Spaced Smart Daily Schedule: Automatically separates absorption-conflicting medications (such as Levothyroxine and Calcium/antacids spaced 4+ hours apart) into a clean printable fridge schedule.
- Multilingual Family Caregiver Mode: Instant plain-language translations in English, Español, and 中文 alongside a copyable "Questions for Your Pharmacist" card.
- Live Camera / Bottle Label Scanner: Supports `getUserMedia` camera capture, label image upload, and quick-test prescription bottle presets.

## Run Locally
```bash
python -m http.server 8094
# Open http://localhost:8094
```

## Safety Disclaimer & Limitations
Marigold is an educational medication-literacy tool and is not a substitute for a licensed physician or pharmacist. It does not account for individual kidney/liver lab values or exact milligram dosages and should never be used to stop a prescribed medication without medical guidance.
