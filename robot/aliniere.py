# Ascultă vocea și spune când începe și se termină fiecare cuvânt (pentru subtitrare exactă).
import sys, json
from faster_whisper import WhisperModel
wav = sys.argv[1]
text = sys.stdin.read()[:900]
model = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2)
segs, _ = model.transcribe(wav, language='ro', word_timestamps=True, initial_prompt=text, beam_size=1, vad_filter=False, condition_on_previous_text=False)
out = []
for s in segs:
    for w in (s.words or []):
        out.append({'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)})
print(json.dumps(out, ensure_ascii=False))
