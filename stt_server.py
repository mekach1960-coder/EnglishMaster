# -*- coding: utf-8 -*-
"""English Master — שירות זיהוי דיבור מקומי (Whisper).

server.js מפעיל את הקובץ הזה ברקע רק כשנכנסים ללשונית "שיחה", ומעביר אליו
את ההקלטות. הכול רץ על המחשב: שום הקלטה לא יוצאת לאינטרנט.

    python stt_server.py [port] [--parent PID]

GET  /health      → {"status": "loading" | "ready" | "error", "error": ...}
POST /transcribe  ← קובץ WAV (16 קילוהרץ, מונו)
                  → {"text", "duration", "no_speech", "logprob", "words": [{"w", "p"}], "ms"}
"""
import io
import json
import os
import sys
import threading
import time
import wave
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(HERE, "models", "whisper-small.en")
IDLE_EXIT_SEC = 45 * 60          # בלי בקשות 45 דקות → נסגר (server.js יפעיל שוב לפי הצורך)

args = sys.argv[1:]
PORT = int(args[0]) if args and args[0].isdigit() else 8779
PARENT = int(args[args.index("--parent") + 1]) if "--parent" in args else 0

state = {"status": "loading", "error": None, "model": None, "last": time.time()}
busy = threading.Lock()          # תמלול אחד בכל פעם — המעבד משותף גם למודל השפה


def load_model():
    try:
        if not os.path.exists(os.path.join(MODEL_DIR, "model.bin")):
            raise RuntimeError("model-missing")
        from faster_whisper import WhisperModel
        # נמדד על המחשב הזה: 8 תהליכונים מהירים יותר מ-12 (ליבות "יעילות" רק מאטות)
        threads = min(8, max(2, (os.cpu_count() or 4) // 2))
        model = WhisperModel(MODEL_DIR, device="cpu", compute_type="int8", cpu_threads=threads)
        # חימום: התמלול הראשון תמיד איטי יותר
        segs, _ = model.transcribe(np.zeros(16000, dtype=np.float32), language="en", beam_size=1)
        list(segs)
        state["model"] = model
        state["status"] = "ready"
    except Exception as e:  # noqa: BLE001
        state["status"] = "error"
        state["error"] = str(e)


def decode_wav(data):
    with wave.open(io.BytesIO(data)) as w:
        rate, ch, width, n = w.getframerate(), w.getnchannels(), w.getsampwidth(), w.getnframes()
        raw = w.readframes(n)
    if width != 2:
        raise ValueError("expected 16-bit PCM")
    audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        audio = audio.reshape(-1, ch).mean(axis=1)
    if rate != 16000:
        dur = len(audio) / rate
        audio = np.interp(np.linspace(0, dur, int(dur * 16000), endpoint=False),
                          np.arange(len(audio)) / rate, audio).astype(np.float32)
    return audio


def transcribe(audio, prompt):
    model = state["model"]
    t0 = time.time()
    # beam=1 ובלי חותמות זמן למילים: הכי מהיר (~2.5 שניות למשפט במעבד הזה), כמעט בלי פגיעה בדיוק.
    # בלי initial_prompt: כשהקול לא ברור, Whisper פשוט מעתיק את הרמז (זה מה שקרה עם המשפט של ה-AI).
    # נגד לולאות ("Maybe travel. Maybe travel..."): אסור לחזור על רצף של 3 מילים, ואם התמלול
    # חוזר על עצמו (compression ratio גבוה) מנסים שוב בטמפרטורה גבוהה יותר.
    segs, info = model.transcribe(
        audio, language="en", beam_size=1, temperature=(0.0, 0.3, 0.6),
        compression_ratio_threshold=2.0, log_prob_threshold=-1.0, no_speech_threshold=0.6,
        no_repeat_ngram_size=3, max_new_tokens=160,
        condition_on_previous_text=False, initial_prompt=None,
        word_timestamps=False, vad_filter=False)
    text, words, no_speech, logprobs = [], [], 0.0, []
    for s in segs:
        text.append(s.text.strip())
        no_speech = max(no_speech, s.no_speech_prob)
        logprobs.append(s.avg_logprob)
        for w in (s.words or []):
            words.append({"w": w.word.strip(), "p": round(w.probability, 3)})
    return {
        "text": " ".join(t for t in text if t).strip(),
        "duration": round(len(audio) / 16000, 2),
        "no_speech": round(no_speech, 3),
        "logprob": round(sum(logprobs) / len(logprobs), 3) if logprobs else -9,
        "words": words,
        "ms": int((time.time() - t0) * 1000),
    }


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):  # שקט
        pass

    def _json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        state["last"] = time.time()
        if self.path.startswith("/health"):
            return self._json(200, {"status": state["status"], "error": state["error"]})
        self._json(404, {"error": "not found"})

    def do_POST(self):
        state["last"] = time.time()
        if not self.path.startswith("/transcribe"):
            return self._json(404, {"error": "not found"})
        if state["status"] != "ready":
            return self._json(503, {"error": state["status"], "detail": state["error"]})
        try:
            n = int(self.headers.get("Content-Length") or 0)
            audio = decode_wav(self.rfile.read(n))
            prompt = unquote(self.headers.get("X-Prompt") or "")[:300]
            with busy:
                out = transcribe(audio, prompt)
            state["last"] = time.time()
            self._json(200, out)
        except Exception as e:  # noqa: BLE001
            self._json(400, {"error": "bad-audio", "detail": str(e)})


def parent_alive(pid):
    """Windows: האם תהליך השרת (node) עדיין חי"""
    if not pid:
        return True
    try:
        import ctypes
        k = ctypes.windll.kernel32
        h = k.OpenProcess(0x00100000, False, pid)        # SYNCHRONIZE
        if not h:
            return False
        r = k.WaitForSingleObject(h, 0)
        k.CloseHandle(h)
        return r != 0                                      # 0 = התהליך הסתיים
    except Exception:  # noqa: BLE001
        return True


def watchdog():
    # נסגרים כשהשרת הראשי נסגר, או אחרי זמן ארוך בלי שימוש — כדי שלא יישאר תהליך תקוע
    while True:
        time.sleep(5)
        if not parent_alive(PARENT) or time.time() - state["last"] > IDLE_EXIT_SEC:
            os._exit(0)


if __name__ == "__main__":
    threading.Thread(target=load_model, daemon=True).start()
    threading.Thread(target=watchdog, daemon=True).start()
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
