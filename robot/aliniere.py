# Ascultă vocea și spune când începe și se termină fiecare cuvânt (pentru subtitrare exactă).
import sys, json, wave
import numpy as np
from faster_whisper import WhisperModel
wav = sys.argv[1]
text = sys.stdin.read()[:900]
with wave.open(wav, 'rb') as w:
    sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
    x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768.0
if ch > 1:
    x = x.reshape(-1, ch).mean(axis=1)
if sr != 16000:  # Whisper ascultă la 16 kHz
    t_new = np.arange(0, len(x) / sr, 1 / 16000)
    x = np.interp(t_new, np.arange(len(x)) / sr, x).astype(np.float32)
model = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2)
segs, _ = model.transcribe(x, language='ro', word_timestamps=True, initial_prompt=text, beam_size=1, vad_filter=False, condition_on_previous_text=False)
out = []
for s in segs:
    for w in (s.words or []):
        out.append({'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)})
print(json.dumps(out, ensure_ascii=False))
