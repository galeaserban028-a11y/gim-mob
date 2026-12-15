"""Vocea reală a reporterilor (Bubi, Bobo), cu acordul lor.
Gemini spune textul în română, apoi OpenVoice V2 (MIT) îi schimbă timbrul în vocea persoanei.
Mostra de voce stă în repo DOAR criptată (robot/voci/<nume>.opus.enc, AES-256); cheia e secretul GitHub VOCE_CHEIE.
(Alternativ: secretul <NUME>_VOCE cu opus în base64.)
Folosire: python3 robot/voce.py intrare.wav bubi iesire.wav [nume_voce_sursa]
Cod de ieșire 3 = nu există mostră pentru persoana asta (rămâne vocea AI)."""
import sys, os, base64, tempfile, subprocess
inp, who, out = sys.argv[1:4]
src_name = sys.argv[4] if len(sys.argv) > 4 else 'sursa'
ref = os.environ.get(who.upper() + '_VOCE', '').strip()
enc = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voci', who + '.opus.enc')
if not ref and os.environ.get('VOCE_CHEIE') and os.path.exists(enc):
    ref = base64.b64encode(subprocess.run(['openssl', 'enc', '-d', '-aes-256-cbc', '-pbkdf2', '-iter', '200000', '-in', enc, '-pass', 'env:VOCE_CHEIE'], check=True, capture_output=True).stdout).decode()
if not ref:
    sys.exit(3)
import torch
import openvoice.api as OA
ck = os.environ.get('OV_CKPT', 'ckpt_v2/converter')
# fără filigran (wavmark nu e instalat): construim convertorul ocolind importul lui
conv = OA.ToneColorConverter.__new__(OA.ToneColorConverter)
OA.OpenVoiceBaseClass.__init__(conv, f'{ck}/config.json', device='cpu')
conv.watermark_model = None
conv.version = getattr(conv.hps, '_version_', 'v2')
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
raw = out + '.raw.wav'
conv.convert(audio_src_path=inp, src_se=src, tgt_se=tgt, output_path=raw, tau=0.3)
# clarity: less mud, more presence and air, even level (the converter output sounds a bit muffled)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af',
  'highpass=f=85,equalizer=f=280:t=q:w=1.1:g=-4,equalizer=f=3200:t=q:w=1.3:g=5,highshelf=f=6500:g=4,acompressor=threshold=-20dB:ratio=3:attack=4:release=80:makeup=2,loudnorm=I=-16:TP=-1.5',
  '-ar', '48000', '-ac', '1', out], check=True)
os.remove(raw)
