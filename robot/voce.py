"""Vocea reală a reporterilor (Bubi, Bobo), cu acordul lor.
Gemini spune textul în română, apoi OpenVoice V2 (MIT) îi schimbă timbrul în vocea persoanei.
Mostra de voce NU stă în repo (repo-ul e public): vine din secretul GitHub <NUME>_VOCE (opus în base64).
Folosire: python3 robot/voce.py intrare.wav bubi iesire.wav [nume_voce_sursa]
Cod de ieșire 3 = nu există mostră pentru persoana asta (rămâne vocea AI)."""
import sys, os, base64, tempfile, subprocess
inp, who, out = sys.argv[1:4]
src_name = sys.argv[4] if len(sys.argv) > 4 else 'sursa'
ref = os.environ.get(who.upper() + '_VOCE', '').strip()
if not ref:
    sys.exit(3)
import torch
from openvoice.api import ToneColorConverter
ck = os.environ.get('OV_CKPT', 'ckpt_v2/converter')
conv = ToneColorConverter(f'{ck}/config.json', device='cpu', enable_watermark=False)
conv.load_ckpt(f'{ck}/checkpoint.pth')
cache = os.path.expanduser('~/.cache/voce')
os.makedirs(cache, exist_ok=True)
tgt_p = os.path.join(cache, who + '.pth')
if os.path.exists(tgt_p):
    tgt = torch.load(tgt_p)
else:
    d = tempfile.mkdtemp(); o = os.path.join(d, 'r.opus'); w = os.path.join(d, 'r.wav')
    open(o, 'wb').write(base64.b64decode(ref))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', o, '-ac', '1', '-ar', '22050', w], check=True)
    tgt = conv.extract_se([w]); torch.save(tgt, tgt_p)
src_p = os.path.join(cache, 'src_' + src_name + '.pth')
if os.path.exists(src_p):
    src = torch.load(src_p)
else:
    src = conv.extract_se([inp]); torch.save(src, src_p)
conv.convert(audio_src_path=inp, src_se=src, tgt_se=tgt, output_path=out, tau=0.3)
