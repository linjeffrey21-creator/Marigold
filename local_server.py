"""
Local development server for Marigold (serves static files + live Gemini 3.5 Flash-Lite API routes).
Reads GEMINI_API_KEY from .env.local (gitignored) or environment variables.
Run: python local_server.py
"""
import json
import os
import urllib.request
import urllib.error
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MODEL = "gemini-3.5-flash-lite"


def load_api_key():
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key
    env_file = ROOT / ".env.local"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            if line.strip().startswith("GEMINI_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return ""


def call_gemini(parts, temperature=0.2):
    api_key = load_api_key()
    if not api_key:
        return 503, {"error": "GEMINI_API_KEY not configured in .env.local"}

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={api_key}"
    payload = {
        "contents": [{"parts": parts}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": temperature,
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            raw = json.loads(resp.read().decode("utf-8"))
            text = raw.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "{}")
            parsed = json.loads(text)
            parsed["model"] = MODEL
            return 200, parsed
    except urllib.error.HTTPError as e:
        return 502, {"error": f"Gemini 3.5 HTTP {e.code}"}
    except Exception as e:
        return 500, {"error": str(e)}


class MarigoldHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_json(self, status, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(length).decode("utf-8") if length else "{}"
        try:
            body = json.loads(raw_body)
        except Exception:
            return self.send_json(400, {"error": "Invalid JSON body"})

        if self.path.startswith("/api/explain-meds"):
            lang = body.get("language", "en")
            lang_name = "Spanish" if lang == "es" else "Simplified Chinese" if lang == "zh" else "English"
            system_rule = "\n".join([
                "You are Marigold, a calm, safety-first family medication-literacy companion (NOT a doctor).",
                f"Respond strictly in {lang_name} at an accessible 6th-grade reading level.",
                "GROUNDING RULE: Base your explanation ONLY on the verified interactions, duplicates, food alerts, and FDA excerpts provided below. Never invent new drug interactions or recommend stopping a prescribed drug without consulting a doctor or pharmacist.",
                'Return STRICT JSON matching this exact schema: { "summary": "<2-3 warm plain-language sentences explaining the cabinet safety status>", "actionPlan": ["<short step 1>", "<short step 2>", "<short step 3>"], "pharmacistQuestions": ["<specific question 1>", "<specific question 2>"], "answer": "<direct concise answer if the user asked a specific question, otherwise empty string>" }',
            ])
            verified_data = json.dumps({
                "activeMedications": [
                    {"name": d.get("name"), "brand": d.get("brand"), "activeIngredient": d.get("ingredient"), "drugClass": d.get("class")}
                    for d in body.get("drugs", [])
                ],
                "verifiedFindings": body.get("analysis", {}),
                "openFdaExcerpts": body.get("fdaExcerpts", []),
                "caregiverQuestion": body.get("question") or None,
            })
            status, out = call_gemini([{"text": f"{system_rule}\n\nVERIFIED_DATA:\n{verified_data}"}], 0.2)
            return self.send_json(status, out)

        if self.path.startswith("/api/scan-label"):
            b64 = body.get("imageBase64", "")
            mime = body.get("mimeType", "image/jpeg")
            if not b64:
                return self.send_json(400, {"error": "Missing imageBase64"})
            prompt = (
                "Read this medication bottle, box, or blister pack photo. "
                'Return STRICT JSON: { "drugName": "<generic or brand medication name, or empty string if unreadable>", '
                '"strength": "<e.g. 200 mg or empty string>", "confidence": "high|medium|low", '
                '"notes": "<brief 1-sentence description of what label text was read>" } '
                "Never guess if the label is blurry or not a medication."
            )
            status, out = call_gemini([
                {"text": prompt},
                {"inline_data": {"mime_type": mime, "data": b64}},
            ], 0.1)
            return self.send_json(status, out)

        return self.send_json(404, {"error": "Unknown API route"})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8094"))
    server = ThreadingHTTPServer(("127.0.0.1", port), MarigoldHandler)
    print(f"Marigold server running on http://localhost:{port} (Gemini model: {MODEL})")
    server.serve_forever()
