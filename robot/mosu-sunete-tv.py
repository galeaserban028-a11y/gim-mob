# Sunetele de televiziune ale lui Moșu' (compuse aici, din zero — fără copyright):
#   tv-generic  genericul de jurnal (alămuri calde, timpani, clopoței)
#   tv-semnal   semnătura scurtă (3 note)          tv-trecere  trecerea dintre cadre
#   tv-burtiera apare numele pe ecran              tv-impact   lovitură moale pe cifre
#   tv-final    încheierea                         tv-pat      muzica de sub voce (buclă perfectă de 19,2 s)
import numpy as np, subprocess, os, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; R = np.random.default_rng(7); OUT = 'mosu/sfx'
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(SR * d)) / SR
lp = lambda x, f, n=2: sosfilt(butter(n, f, 'low', fs=SR, output='sos'), x, axis=0)
hp = lambda x, f, n=2: sosfilt(butter(n, f, 'high', fs=SR, output='sos'), x, axis=0)

def env(n, a, d, s, r, hold):
    t = np.arange(n) / SR
    e = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / d))
    return e * np.where(t > hold, np.exp(-(t - hold) / r), 1)
def st(x, pan=0.0):
    a = (pan + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2
def put(mix, x, at, g=1.0, wrap=False):
    i = int(at * SR)
    if wrap:
        idx = (i + np.arange(len(x))) % len(mix); np.add.at(mix, idx, x * g); return
    n = min(len(x), len(mix) - i)
    if n > 0: mix[i:i + n] += x[:n] * g

def brass(m, d):                       # corn/alămuri: filtrul se deschide odată cu nota
    t = T(d + 0.7); x = 0
    for det in (-7, -2, 3, 8):
        f = hz(m) * 2 ** (det / 1200) * (1 + 0.0025 * np.sin(2 * np.pi * 5.1 * t) * np.clip(t - 0.35, 0, 1))
        ph = np.cumsum(f) / SR; x = x + sum(np.sin(2 * np.pi * k * ph) / k for k in range(1, 13) if hz(m) * k < 9000)
    soft, bright = lp(x, 650), lp(x, 2600); o = env(len(t), 0.05, 0.45, 0.45, 0.28, d)
    return (soft + (bright - soft) * o ** 1.5) * o * 0.11
def strings(m, d, a=0.5):
    t = T(d + 1.4); x = 0
    for det in (-9, -4, 4, 9):
        ph = np.cumsum(hz(m) * 2 ** (det / 1200) * (1 + 0.002 * np.sin(2 * np.pi * (4.6 + det / 20) * t))) / SR
        x = x + sum(np.sin(2 * np.pi * k * ph + det) / k for k in range(1, 9))
    return lp(x, 1500) * env(len(t), a, 2, 0.85, 0.5, d) * 0.07
def rhodes(m, d=2.2, v=1.0):           # pian electric cald
    t = T(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t + 1.1 * v * np.exp(-t * 3.5) * np.sin(2 * np.pi * f * t)) + 0.12 * np.sin(2 * np.pi * f * 7 * t) * np.exp(-t * 18)
    return x * np.exp(-t * 1.7) * np.clip(t / 0.006, 0, 1) * np.clip((d - t) / 0.15, 0, 1) * 0.3 * v
def bell(m, d=2.6, v=1.0):
    t = T(d); f = hz(m)
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 2), (2.01, .35, 3.2), (3.98, .16, 6), (6.8, .05, 12))) * np.clip(t / 0.003, 0, 1) * np.clip((d - t) / 0.2, 0, 1) * 0.2 * v
def timp(m, v=1.0):
    t = T(1.8); f = hz(m) * (1 + 0.12 * np.exp(-t * 28))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.8) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * np.exp(-t * 5)
    return (x + lp(R.normal(size=len(t)), 420) * np.exp(-t * 45) * 1.5) * 0.55 * v
def sweep(d, f0, f1, peak=0.6):        # „whoosh” moale, fără șuierat
    n = int(SR * d); x = R.normal(size=n); X = np.zeros(n); B = 1024; w = np.hanning(B)
    for i in range(0, n - B, B // 2):
        c = f0 * (f1 / f0) ** (i / n); F = np.fft.rfft(x[i:i + B] * w); fr = np.fft.rfftfreq(B, 1 / SR)
        X[i:i + B] += np.fft.irfft(F * np.exp(-((np.log2((fr + 1) / c)) / 0.8) ** 2), B)
    p = np.linspace(0, 1, n); e = np.where(p < peak, (p / peak) ** 2, ((1 - p) / (1 - peak)) ** 1.6)
    X = X * e; return X / max(abs(X).max(), 1e-9) * 0.5
def room(mix, sec=1.8, wet=0.25):      # sală caldă
    n = int(SR * sec); t = np.arange(n) / SR
    ir = lp(R.normal(size=(n, 2)), 3200) * np.exp(-t * 6.9 / sec)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
    w = np.stack([fftconvolve(mix[:, c], ir[:, c])[:len(mix)] for c in (0, 1)], 1); return mix + hp(w, 160) * wet
def save(name, x, peak):
    x = np.tanh(x / abs(x).max() * 1.25) / np.tanh(1.25) * 10 ** (peak / 20)
    p = f'/tmp/{name}.wav'
    with wave.open(p, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-b:a', '160k', f'{OUT}/{name}.mp3'], check=True)
    print(name, round(len(x) / SR, 2), 's, rms', round(20 * np.log10(np.sqrt((x ** 2).mean())), 1), 'dB')
new = lambda d: np.zeros((int(SR * d), 2))
def fade(x, d): n = int(SR * d); x[-n:] *= np.linspace(1, 0, n)[:, None] ** 1.5; return x

# genericul: ta-ta-ta-TAAA (Sib → Do → Re major), ca la jurnal
m = new(4.6); put(m, st(sweep(0.5, 300, 2200, 0.85)), 0, 0.5)
for at, v in ((0.0, .7), (0.18, .7), (0.36, .8), (0.54, 1), (1.08, .85), (1.62, 1.2)): put(m, st(timp(38 if at != 1.08 else 36, v)), at, 0.8)
for at, d, ch in ((0.0, .12, (62, 65, 70)), (0.18, .12, (62, 65, 70)), (0.36, .12, (62, 65, 70)), (0.54, .46, (58, 65, 70, 74)), (1.08, .46, (60, 67, 72, 76)), (1.62, 1.5, (50, 62, 66, 69, 74, 78))):
    for k, n in enumerate(ch): put(m, st(brass(n, d), (k - 2) * 0.22), at)
for n in (38, 50, 57, 62, 66): put(m, st(strings(n, 2.0, 0.15), (n - 54) / 24), 1.62)
for k, n in enumerate((74, 78, 81, 86)): put(m, st(bell(n, 2.2), 0.3), 1.62 + k * 0.11, 0.7)
save('tv-generic', fade(room(m, 2.2, 0.3), 0.8), -2)

m = new(2.6)                           # semnătura: La–Re–Fa# pe pian electric + clopoței
for k, n in enumerate((69, 74, 78)):
    put(m, st(rhodes(n, 2.0), -.15), k * 0.16); put(m, st(bell(n + 12, 1.8), .25), k * 0.16, 0.45)
for n in (50, 57, 62): put(m, st(strings(n, 1.0, 0.25)), 0.3, 0.7)
save('tv-semnal', fade(room(m, 1.8, 0.35), 0.7), -5)

m = new(0.95); put(m, st(sweep(0.6, 260, 1500, 0.62)), 0); put(m, st(timp(33, .5)), 0.36, 0.6); save('tv-trecere', fade(room(m, .8, .2), .25), -6)
m = new(1.3); put(m, st(sweep(0.32, 500, 1800, 0.7), -.2), 0, 0.45); put(m, st(rhodes(74, 1.1), .1), 0.16, .9); put(m, st(rhodes(81, 1.0), .2), 0.25, .7); save('tv-burtiera', fade(room(m, 1, .25), .4), -8)
m = new(1.5); put(m, st(timp(31, 1.2)), 0); put(m, st(lp(R.normal(size=int(SR * .3)), 900) * np.exp(-T(.3) * 22)), 0, .5); save('tv-impact', fade(room(m, 1.3, .25), .5), -4)
m = new(4.2)
for at, ch in ((0, (46, 58, 62, 65)), (0.5, (48, 60, 64, 67)), (1.0, (50, 57, 62, 66, 69))):
    for k, n in enumerate(ch): put(m, st(brass(n, .42 if at < 1 else 1.6), (k - 2) * .2), at, .8); put(m, st(rhodes(n + 12, 2.2)), at, .4)
    put(m, st(timp(ch[0] - 12, .8)), at, .7)
for k, n in enumerate((78, 81, 86)): put(m, st(bell(n), .3), 1.1 + k * .14, .7)
save('tv-final', fade(room(m, 2.2, .3), 1.0), -3)

# patul muzical: 100 bpm, 8 măsuri, totul se înfășoară ca bucla să nu se audă
bt = 0.6; L = 32 * bt; m = new(L); prog = [(50, (57, 60, 65, 69)), (46, (58, 62, 65, 69)), (53, (57, 60, 64, 69)), (48, (55, 60, 64, 67))] * 2
for b, (bass, ch) in enumerate(prog):
    t0 = b * 4 * bt
    for k, n in enumerate(ch):
        put(m, st(strings(n, 4 * bt - .2, .9), (k - 1.5) * .35), t0, .55, True)
        for q, v in ((0, .8), (1.5, .45), (2.5, .55)): put(m, st(rhodes(n, 1.8, v), (k - 1.5) * .25), t0 + q * bt + k * .012, .55, True)
    for q, v in ((0, 1), (1.5, .6), (2, .8), (3.5, .5)):
        t = T(.75); x = (np.sin(2 * np.pi * hz(bass - 12) * t) + .35 * np.sin(2 * np.pi * hz(bass) * t)) * np.exp(-t * 3.2) * np.clip(t / .01, 0, 1) * np.clip((.75 - t) / .1, 0, 1); put(m, st(x), t0 + q * bt, .42 * v, True)
    for q in range(8):                 # pulsul de redacție, discret
        n = ch[(q * 3 + b) % 4] + 12; t = T(.3); put(m, st(np.sin(2 * np.pi * hz(n) * t) * np.exp(-t * 17) * np.clip(t / .003, 0, 1), .5 * (-1) ** q), t0 + q * bt / 2, .1 if q % 2 else .15, True)
        put(m, st(hp(R.normal(size=int(SR * .05)), 5000) * np.exp(-T(.05) * 90), -.3), t0 + q * bt / 2, .018 if q % 2 else .03, True)
m3 = room(np.concatenate([m, m, m]), 1.8, .3)[len(m):]; save('tv-pat', lp(m3[:int(1.5 * len(m))], 6500), -6)
open(f'{OUT}/LICENTA.txt', 'w').write("Efecte sonore: Kenney (www.kenney.nl), licență Creative Commons CC0 (domeniu public).\nSunetele tv-*.mp3: compuse pentru Moșu' la Știri (robot/mosu-sunete-tv.py), fără copyright.\n")
