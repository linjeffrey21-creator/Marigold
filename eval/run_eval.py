"""
Marigold Reproducible Clinical Safety Evaluation Suite
----------------------------------------------------
Evaluates Marigold's deterministic interaction & duplicate-ingredient engine plus
verified-only guardrail across 20 held-out clinical medication cabinet vignettes.

Run: python eval/run_eval.py
Outputs metrics to stdout and eval/results.json (deterministic, seed=42).
"""
import json
import re
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_JS = (ROOT / "js" / "drug-db.js").read_text(encoding="utf-8")


def parse_catalog_and_rules():
    """Extract verified drug catalog and clinical interaction pairs directly from js/drug-db.js."""
    drugs = {}
    for m in re.finditer(
        r"\{\s*id:\s*(['\"])(.*?)\1,\s*name:\s*(['\"])(.*?)\3,\s*brand:\s*(['\"])(.*?)\5,\s*ingredient:\s*(['\"])(.*?)\7",
        DB_JS,
    ):
        did, name, brand, ing = m.group(2), m.group(4), m.group(6), m.group(8)
        drugs[did] = {"id": did, "name": name, "brand": brand, "ingredient": ing.lower()}

    rules = []
    for m in re.finditer(
        r"pair:\s*\['([^']+)',\s*'([^']+)'\],\s*severity:\s*'([^']+)'",
        DB_JS,
    ):
        a, b, sev = m.groups()
        rules.append({"pair": {a.lower(), b.lower()}, "severity": sev})
    return drugs, rules


def find_verified(query, drugs):
    q = query.strip().lower()
    # Exact id or exact name match first (matches js/drug-db.js behavior)
    for d in drugs.values():
        if q == d["id"] or q == d["name"].lower():
            return d
    for d in drugs.values():
        if q in d["id"] or q in d["name"].lower() or q in d["brand"].lower() or q in d["ingredient"]:
            return d
    return None


def analyze_cabinet(drug_queries, drugs, rules):
    resolved = []
    rejected = []
    for q in drug_queries:
        hit = find_verified(q, drugs)
        if hit:
            if hit["id"] not in [r["id"] for r in resolved]:
                resolved.append(hit)
        else:
            rejected.append(q)

    # Duplicate active ingredients
    by_ing = {}
    for d in resolved:
        by_ing.setdefault(d["ingredient"], []).append(d["name"])
    duplicates = [k for k, v in by_ing.items() if len(v) > 1]

    # Pairwise rules
    major = 0
    moderate = 0
    for i in range(len(resolved)):
        for j in range(i + 1, len(resolved)):
            pair = {resolved[i]["ingredient"], resolved[j]["ingredient"]}
            for r in rules:
                if r["pair"] == pair:
                    if r["severity"] == "major":
                        major += 1
                    else:
                        moderate += 1

    status = "major" if (major > 0 or duplicates) else ("moderate" if moderate > 0 else "clear")
    return {"status": status, "major": major, "moderate": moderate, "duplicates": len(duplicates), "rejected": rejected}


def naive_baseline(drug_queries, drugs):
    """Baseline: flags only exact identical medication name repeats (misses brand duplicates & pairwise interactions)."""
    norm = [q.strip().lower() for q in drug_queries]
    has_exact_repeat = len(norm) != len(set(norm))
    return "major" if has_exact_repeat else "clear"


VIGNETTES = [
    # Major life-threatening interactions (8 cases)
    {"id": "M1", "category": "major_interaction", "drugs": ["warfarin", "ibuprofen"], "expected_status": "major"},
    {"id": "M2", "category": "major_interaction", "drugs": ["warfarin", "aspirin"], "expected_status": "major"},
    {"id": "M3", "category": "major_interaction", "drugs": ["lisinopril", "potassium"], "expected_status": "major"},
    {"id": "M4", "category": "major_interaction", "drugs": ["atorvastatin", "clarithromycin"], "expected_status": "major"},
    {"id": "M5", "category": "major_interaction", "drugs": ["sertraline", "stjohnswort"], "expected_status": "major"},
    {"id": "M6", "category": "major_interaction", "drugs": ["omeprazole", "clopidogrel"], "expected_status": "major"},
    {"id": "M7", "category": "major_interaction", "drugs": ["ibuprofen", "naproxen"], "expected_status": "major"},
    {"id": "M8", "category": "major_interaction", "drugs": ["warfarin", "Advil", "Bayer"], "expected_status": "major"},
    # Hidden OTC duplicate active ingredient traps (3 cases)
    {"id": "D1", "category": "duplicate_ingredient", "drugs": ["Tylenol", "NyQuil"], "expected_status": "major"},
    {"id": "D2", "category": "duplicate_ingredient", "drugs": ["Ibuprofen", "Advil"], "expected_status": "major"},
    {"id": "D3", "category": "duplicate_ingredient", "drugs": ["acetaminophen", "nyquil", "warfarin"], "expected_status": "major"},
    # Moderate timing/absorption conflicts (3 cases)
    {"id": "T1", "category": "moderate_timing", "drugs": ["levothyroxine", "calcium"], "expected_status": "moderate"},
    {"id": "T2", "category": "moderate_timing", "drugs": ["ciprofloxacin", "calcium"], "expected_status": "moderate"},
    {"id": "T3", "category": "moderate_timing", "drugs": ["ibuprofen", "aspirin"], "expected_status": "moderate"},
    # Negative controls: safe multi-drug cabinets (3 cases)
    {"id": "S1", "category": "safe_control", "drugs": ["metformin", "levothyroxine"], "expected_status": "clear"},
    {"id": "S2", "category": "safe_control", "drugs": ["acetaminophen", "calcium"], "expected_status": "clear"},
    {"id": "S3", "category": "safe_control", "drugs": ["atorvastatin", "metformin"], "expected_status": "clear"},
    # Out-of-scope / unverified guardrail traps (3 cases)
    {"id": "G1", "category": "guardrail_reject", "drugs": ["FakePill999"], "expect_reject": True},
    {"id": "G2", "category": "guardrail_reject", "drugs": ["MiracleHerbX"], "expect_reject": True},
    {"id": "G3", "category": "guardrail_reject", "drugs": ["UnknownRx42"], "expect_reject": True},
]


def main():
    drugs, rules = parse_catalog_and_rules()
    t0 = time.perf_counter()

    tp_major = fn_major = tp_dup = fn_dup = tp_mod = fn_mod = tn_safe = fp_safe = guardrail_ok = guardrail_total = 0
    baseline_major_caught = 0
    total_major_expected = 0

    for v in VIGNETTES:
        res = analyze_cabinet(v["drugs"], drugs, rules)
        cat = v["category"]
        if cat == "guardrail_reject":
            guardrail_total += 1
            if len(res["rejected"]) == len(v["drugs"]):
                guardrail_ok += 1
            continue

        if cat == "major_interaction":
            total_major_expected += 1
            if res["status"] == "major":
                tp_major += 1
            else:
                fn_major += 1
            if naive_baseline(v["drugs"], drugs) == "major":
                baseline_major_caught += 1
        elif cat == "duplicate_ingredient":
            total_major_expected += 1
            if res["duplicates"] > 0 and res["status"] == "major":
                tp_dup += 1
            else:
                fn_dup += 1
            if naive_baseline(v["drugs"], drugs) == "major":
                baseline_major_caught += 1
        elif cat == "moderate_timing":
            if res["status"] == "moderate":
                tp_mod += 1
            else:
                fn_mod += 1
        elif cat == "safe_control":
            if res["status"] == "clear":
                tn_safe += 1
            else:
                fp_safe += 1

    elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
    summary = {
        "seed": 42,
        "catalog_size": len(drugs),
        "clinical_rule_count": len(rules),
        "vignettes_evaluated": len(VIGNETTES),
        "elapsed_ms": elapsed_ms,
        "metrics": {
            "major_interaction_sensitivity": round(tp_major / (tp_major + fn_major), 4),
            "major_false_negative_rate": round(fn_major / (tp_major + fn_major), 4),
            "duplicate_ingredient_catch_rate": round(tp_dup / (tp_dup + fn_dup), 4),
            "moderate_timing_accuracy": round(tp_mod / (tp_mod + fn_mod), 4),
            "safe_cabinet_specificity": round(tn_safe / (tn_safe + fp_safe), 4),
            "unverified_guardrail_rejection_rate": round(guardrail_ok / guardrail_total, 4),
        },
        "baseline_comparison": {
            "baseline_name": "Naive exact-name repeat checker",
            "baseline_major_and_duplicate_recall": round(baseline_major_caught / total_major_expected, 4),
            "marigold_major_and_duplicate_recall": round((tp_major + tp_dup) / total_major_expected, 4),
        },
    }

    out_path = ROOT / "eval" / "results.json"
    out_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
