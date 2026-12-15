# Descarcă efecte sonore reale CC0 (Kenney.nl) și alege câte unul pentru fiecare moment din clip
import re, os, sys, glob, zipfile, subprocess, urllib.request
PACKS = ['casino-audio', 'interface-sounds', 'impact-sounds', 'rpg-audio']
os.makedirs('/tmp/sfx', exist_ok=True)
UA = {'User-Agent': 'Mozilla/5.0'}
import http.cookiejar, json
op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
op.addheaders = [('User-Agent', 'Mozilla/5.0')]
for p in PACKS:
    try:
        page = 'https://kenney.nl/assets/' + p
        html = op.open(page, timeout=60).read().decode('utf-8', 'ignore')
        did = re.search(r"data-download-id='([0-9a-f]+)'", html).group(1)
        req = urllib.request.Request('https://kenney.nl/download-link/' + did, headers={'Referer': page, 'Accept': 'application/json'})
        url = json.loads(op.open(req, timeout=60).read().decode())['url']
        z = '/tmp/sfx/' + p + '.zip'
        open(z, 'wb').write(op.open(url, timeout=180).read())
        zipfile.ZipFile(z).extractall('/tmp/sfx/' + p)
        print(p, 'OK')
    except Exception as e:
        print('Nu am putut lua', p, e)
files = [f for f in glob.glob('/tmp/sfx/**/*', recursive=True) if f.lower().endswith(('.ogg', '.wav', '.mp3'))]
print(len(files), 'fișiere audio')
for f in sorted(files): print('  ', f.replace('/tmp/sfx/', ''))
def pick(pats, n=0):
    for pat in pats:
        c = sorted(f for f in files if re.search(pat, f.replace('\\', '/'), re.I))
        if c: return c[min(n, len(c) - 1)]
    return None
# (nume, tipare, al câtelea, filtre ffmpeg)
WANT = [
    ('poza1', [r'card-?place', r'card-?slide', r'cardPlace', r'cardSlide'], 0, ''),
    ('poza2', [r'card-?place', r'card-?slide', r'cardPlace', r'cardSlide'], 1, ''),
    ('poza3', [r'card-?slide', r'card-?place', r'cardSlide', r'cardPlace'], 2, ''),
    ('lovitura', [r'impactSoft_heavy', r'impactPunch_heavy', r'impact'], 1, ',asetrate=44100*0.8,aresample=44100'),
    ('deschidere', [r'impactSoft_heavy', r'impactPunch_heavy', r'impact'], 3, ',asetrate=44100*0.55,aresample=44100,bass=g=14:f=70,aecho=0.8:0.55:160:0.3'),
    ('clic', [r'interface.*select_00', r'interface.*click_00', r'click', r'switch'], 1, ''),
    ('hartie', [r'bookFlip', r'bookPlace', r'card-?fan', r'cardFan', r'paper'], 0, ''),
    ('tranzitie', [r'interface.*maximize_00', r'swipe', r'whoosh', r'swoosh', r'maximize', r'impactSoft_medium'], 2, ''),
    ('ting', [r'interface.*tick_00', r'interface.*glass_00', r'tick', r'glass'], 1, ',volume=1.2'),
]
os.makedirs('mosu/sfx', exist_ok=True)
for name, pats, n, extra in WANT:
    f = pick(pats, n)
    if not f: print('LIPSĂ', name); continue
    out = 'mosu/sfx/' + name + '.mp3'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-ac', '1', '-af',
                    'aresample=44100' + extra + ',silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-18:TP=-3', '-ar', '44100', '-b:a', '128k', out], check=True)
    print(name, '<-', f.replace('/tmp/sfx/', ''))
open('mosu/sfx/LICENTA.txt', 'w').write('Efecte sonore: Kenney (www.kenney.nl), licență Creative Commons CC0 (domeniu public).\n')
