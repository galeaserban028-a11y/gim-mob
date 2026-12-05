#!/usr/bin/env python3
"""Clipper RO pe GitHub Actions: analiza AI (Gemini) + taiere 9:16 cu subtitrari (ffmpeg).
Intrari (variabile de mediu): VIDEO, URL, GEMINI_API_KEY, N, MIN, MAX, RULES, RANGE, MODEL, OUT, MOCK
"""
import json, os, re, subprocess, sys, time, urllib.request, urllib.error

E = os.environ
VIDEO, URL, OUT = E['VIDEO'], E.get('URL', ''), E.get('OUT', 'out')
N = max(1, min(10, int(E.get('N') or 5)))
MN = max(5, int(E.get('MIN') or 25)); MX = max(MN + 5, int(E.get('MAX') or 60))
RULES = (E.get('RULES') or '').strip()[:3000]
MODEL = (E.get('MODEL') or 'gemini-2.5-flash').strip()
FONTS = E.get('FONTS', 'fonts')
CAP_FONT = E.get('CAP_FONT', 'Montserrat Black'); HOOK_FONT = E.get('HOOK_FONT', 'Montserrat ExtraBold')
CHUNK, WAIT = 1500, 65
os.makedirs(OUT, exist_ok=True)


def log(*a):
    print(*a, flush=True)


def fail(msg):
    open(os.path.join(OUT, 'error.txt'), 'w').write(msg)
    log('EROARE:', msg); sys.exit(1)


def probe(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration',
                        '-of', 'json', path], capture_output=True, text=True)
    j = json.loads(r.stdout or '{}')
    s = (j.get('streams') or [{}])[0]
    return float(j.get('format', {}).get('duration') or 0), int(s.get('width') or 1920), int(s.get('height') or 1080)


def parse_range(txt, dur):
    txt = (txt or '').strip().replace(' ', '')
    if not txt:
        return 0, int(dur)
    def sec(x):
        if not x: return None
        if ':' in x:
            p = [float(v) for v in x.split(':')]
            return p[0] * 60 + p[1] if len(p) == 2 else p[0] * 3600 + p[1] * 60 + p[2]
        return float(x.replace(',', '.')) * 60
    a, _, b = txt.partition('-')
    r0 = sec(a) or 0; r1 = sec(b) if b else dur
    r0 = max(0, min(r0, dur - 20)); r1 = max(r0 + 20, min(r1 or dur, dur))
    return int(r0), int(r1)


def prompt(r0, r1, n):
    return f"""Ești cel mai bun editor de clipuri virale pentru TikTok România (clipping pentru campanii plătite per vizualizări).
Analizează videoul (imagine + audio) doar între secunda {r0} și secunda {r1} și alege cele mai bune {n} momente care pot deveni virale pe TikTok.
Ce iubește algoritmul TikTok:
- Primele 1-2 secunde decid tot: clipul începe DIRECT pe cea mai puternică frază sau reacție (fără introduceri, fără „deci”, fără context lung).
- Fiecare clip e o poveste completă, înțeleasă fără restul videoului: cârlig, tensiune, apoi payoff/punchline.
- Caută: afirmații șocante sau controversate, umor, emoție puternică, informații surprinzătoare, conflict, povești personale, citate memorabile.
- Watch time și rewatch: fără timpi morți, finalul pe punchline sau cu o întrebare care lasă curiozitate.
- Durata fiecărui clip: între {MN} și {MX} secunde. Clipurile nu se suprapun. Sortează după potențialul viral.
{('Regulile campaniei (OBLIGATORIU de respectat):' + chr(10) + RULES + chr(10)) if RULES else ''}
Timpii sunt în SECUNDE ABSOLUTE de la începutul videoului întreg, cu zecimale. Nu tăia cuvinte la început sau la sfârșit.
"segments": transcrierea exactă a vorbirii din clip, în bucăți scurte de 2-5 cuvinte, fiecare cu "s" (început) și "e" (sfârșit) în secunde absolute, în limba vorbită, cu diacritice. Segmentele acoperă tot clipul, în ordine.
"hook": text scurt pe ecran (max 7 cuvinte), în română, care face omul să rămână.
"caption": descriere TikTok în română: 1-2 propoziții + 3-5 hashtaguri relevante pentru România{', plus tot ce cere campania' if RULES else ''}.
"title": titlu scurt intern. "score": 1-100 potențial viral. "why": de ce merge, o propoziție.
Răspunde DOAR cu JSON: {{"clips":[{{"title":"","hook":"","start":0,"end":0,"score":0,"why":"","caption":"","segments":[{{"s":0,"e":0,"t":""}}]}}]}}"""


def gemini(r0, r1, n):
    key = E.get('GEMINI_API_KEY', '').strip()
    if not key:
        fail('Lipsește cheia Gemini. Pune-o în GitHub: Settings → Secrets → Actions → GEMINI_API_KEY.')
    body = {'contents': [{'role': 'user', 'parts': [
        {'fileData': {'fileUri': URL}, 'videoMetadata': {'startOffset': f'{r0}s', 'endOffset': f'{r1}s'}},
        {'text': prompt(r0, r1, n)}]}],
        'generationConfig': {'responseMimeType': 'application/json', 'mediaResolution': 'MEDIA_RESOLUTION_LOW', 'temperature': 0.6}}
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={key}',
                                 data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                d = json.loads(r.read())
            break
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='ignore')[:300]
            if e.code in (429, 500, 503) and attempt < 3:
                log(f'Gemini {e.code}, aștept {WAIT}s…'); time.sleep(WAIT); continue
            if e.code in (400, 403) and 'API key' in msg:
                fail('Cheia Gemini nu e bună. Schimb-o în GitHub: Settings → Secrets → Actions → GEMINI_API_KEY.')
            fail(f'AI-ul a dat eroare {e.code}: {msg}')
    cand = (d.get('candidates') or [{}])[0]
    txt = ''.join(p.get('text', '') for p in (cand.get('content') or {}).get('parts', []) if not p.get('thought'))
    a, b = txt.find('{'), txt.rfind('}')
    if a < 0:
        fail('AI-ul nu a răspuns bine. Mai pornește o dată.')
    return json.loads(txt[a:b + 1]).get('clips', [])


def norm(arr, r0, r1, dur):
    out = []
    for c in arr if isinstance(arr, list) else []:
        try:
            s, e = float(c['start']), float(c['end'])
        except Exception:
            continue
        if e <= s: continue
        segs = []
        for g in c.get('segments') or []:
            try: segs.append({'s': float(g['s']), 'e': max(float(g['s']) + .2, float(g['e'])), 't': str(g['t'])})
            except Exception: pass
        out.append({'title': str(c.get('title') or 'Clip'), 'hook': str(c.get('hook') or ''), 'caption': str(c.get('caption') or ''),
                    'why': str(c.get('why') or ''), 'score': max(0, min(100, int(float(c.get('score') or 0)))), 'start': s, 'end': e, 'segments': segs})
    in_abs = sum(1 for c in out if c['start'] >= r0 - 2 and c['end'] <= r1 + 5)
    in_rel = sum(1 for c in out if c['end'] <= r1 - r0 + 5)
    if r0 > 0 and in_rel > in_abs:
        for c in out:
            c['start'] += r0; c['end'] += r0
            for g in c['segments']: g['s'] += r0; g['e'] += r0
    res = []
    for c in out:
        if c['start'] >= dur - 1: continue
        c['end'] = min(max(c['start'] + 1, c['end']), dur)
        c['segments'].sort(key=lambda g: g['s']); res.append(c)
    return res


def pick(all_, n):
    res = []
    for c in sorted(all_, key=lambda c: -c['score']):
        if len(res) >= n: break
        if not any(c['start'] < o['end'] and o['start'] < c['end'] for o in res): res.append(c)
    return res


def t_ass(x):
    x = max(0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h}:{m:02d}:{s:05.2f}'


def esc(t):
    return t.replace('\\', '').replace('{', '(').replace('}', ')').replace('\n', ' ')


def ass_for(c):
    st, dur = c['start'], c['end'] - c['start']
    lines = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1080', 'PlayResY: 1920', 'WrapStyle: 0', 'ScaledBorderAndShadow: yes', '',
             '[V4+ Styles]',
             'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
             f'Style: Cap,{CAP_FONT},88,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,9,3,5,70,70,0,1',
             f'Style: Hook,{HOOK_FONT},62,&H00111111,&H00111111,&H00FFFFFF,&H00FFFFFF,0,0,0,0,100,100,0,0,3,24,0,8,110,110,270,1',
             '', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    if c['hook'].strip():
        lines.append(f'Dialogue: 1,{t_ass(0)},{t_ass(min(3.5, dur))},Hook,,0,0,0,,{esc(c["hook"].strip())}')
    for g in c['segments']:
        a, b = g['s'] - st, min(g['e'], c['end']) - st
        if b <= 0 or a >= dur: continue
        words = [w.upper() for w in g['t'].split() if w]
        if not words: continue
        weights = [len(w) + 2 for w in words]; tot = sum(weights); acc = 0
        for i, w in enumerate(words):
            ws = a + (b - a) * acc / tot; acc += weights[i]; we = a + (b - a) * acc / tot
            if i == len(words) - 1: we = b + 0.15
            txt = ' '.join(('{\\c&H0000E6FF&}' + esc(x) + '{\\c&H00FFFFFF&}') if j == i else esc(x) for j, x in enumerate(words))
            lines.append(f'Dialogue: 0,{t_ass(ws)},{t_ass(we)},Cap,,0,0,0,,{{\\pos(540,1305)}}{txt}')
    return '\n'.join(lines) + '\n'


def render(c, i, w, h):
    ass = os.path.join(OUT, f'clip-{i}.ass'); open(ass, 'w', encoding='utf-8').write(ass_for(c))
    dur = c['end'] - c['start']; out = os.path.join(OUT, f'clip-{i}.mp4')
    fit_y = '(H-h)/2-140' if w >= h else '(H-h)/2'
    fg = 'scale=1080:-2' if w >= h else 'scale=-2:1920'
    flt = (f"[0:v]fps=30,split[a][b];"
           f"[a]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=10:2,scale=1080:1920,eq=brightness=-0.12[bg];"
           f"[b]{fg}[fg];[bg][fg]overlay=(W-w)/2:max(0\\,{fit_y})[v1];"
           f"color=c=0xfe2c55:s=1080x14:r=30[bar];[v1][bar]overlay=x='-w+w*t/{dur:.3f}':y=H-14:shortest=1[v2];"
           f"[v2]ass='{ass}':fontsdir='{FONTS}'[v]")
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{c["start"]:.3f}', '-i', VIDEO, '-t', f'{dur:.3f}',
           '-filter_complex', flt, '-map', '[v]', '-map', '0:a:0?', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21',
           '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', out]
    r = subprocess.run(cmd, capture_output=True, text=True)
    os.remove(ass)
    if r.returncode != 0:
        log(r.stderr[-1500:]); return None
    return out


def main():
    dur, w, h = probe(VIDEO)
    if dur <= 0: fail('Videoul descărcat nu poate fi citit.')
    r0, r1 = parse_range(E.get('RANGE'), dur)
    log(f'Video: {dur:.0f}s {w}x{h}; interval {r0}-{r1}')
    if E.get('MOCK'):
        clips = norm(json.load(open(E['MOCK'])).get('clips', []), r0, r1, dur)
    else:
        parts = []
        if r1 - r0 > CHUNK * 1.2:
            a = r0
            while a < r1: parts.append([a, min(r1, a + CHUNK)]); a += CHUNK
            if len(parts) > 1 and parts[-1][1] - parts[-1][0] < 120: parts[-2][1] = parts.pop()[1]
        else:
            parts = [[r0, r1]]
        per = min(N, -(-N // len(parts)) + 2) if len(parts) > 1 else N
        all_ = []
        for k, (a, b) in enumerate(parts):
            if k: log(f'Pauză {WAIT}s pentru limita gratuită…'); time.sleep(WAIT)
            log(f'AI analizează {a}-{b}s…')
            all_ += norm(gemini(a, b, per), a, b, dur)
        clips = pick(all_, N)
    if not clips: fail('AI-ul n-a găsit clipuri bune. Încearcă alt interval.')
    done = []
    for i, c in enumerate(clips, 1):
        log(f'Randez clip {i}: {c["start"]:.1f}-{c["end"]:.1f}s')
        if render(c, i, w, h): c['file'] = f'clip-{i}.mp4'; done.append(c)
    if not done: fail('Randarea clipurilor a eșuat.')
    for c in done: c.pop('segments', None)
    json.dump({'url': URL, 'clips': done}, open(os.path.join(OUT, 'clips.json'), 'w'), ensure_ascii=False, indent=1)
    notes = [f'Sursa: {URL}', '']
    for i, c in enumerate(done, 1):
        notes += [f'### {i}. {c["title"]} — scor {c["score"]}', f'⏱ {int(c["start"]//60)}:{int(c["start"]%60):02d} · {round(c["end"]-c["start"])} s · {c["why"]}',
                  f'**Cârlig:** {c["hook"]}', '', '**Descriere TikTok:**', '```', c['caption'], '```', '']
    open(os.path.join(OUT, 'notes.md'), 'w').write('\n'.join(notes))
    log(f'Gata: {len(done)} clipuri.')


if __name__ == '__main__':
    main()
