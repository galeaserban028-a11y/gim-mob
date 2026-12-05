#!/usr/bin/env python3
"""Clipper RO - server de descarcare YouTube (doar biblioteca standard Python).
Pornire: python3 server.py   (citeste setarile din variabilele de mediu de mai jos)
"""
import json, os, re, subprocess, threading, time, mimetypes
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

PORT = int(os.environ.get('CLIPPER_PORT', '8080'))
DATA = os.environ.get('CLIPPER_DATA', '/opt/clipper/data')
TOKEN = os.environ.get('CLIPPER_TOKEN', '')
YTDLP = os.environ.get('CLIPPER_YTDLP', '/opt/clipper/yt-dlp')
DENO = os.environ.get('CLIPPER_DENO', '')
FFMPEG = os.environ.get('CLIPPER_FFMPEG', '')
COOKIES = os.environ.get('CLIPPER_COOKIES', '/opt/clipper/cookies.txt')
KEEP_HOURS = float(os.environ.get('CLIPPER_KEEP_HOURS', '12'))
MAX_JOBS = 2
ID_RE = re.compile(r'^[A-Za-z0-9_-]{11}$')
YT_RE = re.compile(r'(?:youtube\.com/(?:watch\?(?:.*&)?v=|shorts/|live/|embed/)|youtu\.be/)([A-Za-z0-9_-]{11})')

os.makedirs(DATA, exist_ok=True)
jobs = {}
lock = threading.Lock()
slots = threading.Semaphore(MAX_JOBS)


def path_for(vid):
    return os.path.join(DATA, vid + '.mp4')


def friendly(err):
    e = err.lower()
    if 'sign in to confirm' in e or 'not a bot' in e:
        return 'YouTube a blocat serverul („nu ești robot”). Pune cookies.txt pe server (vezi instrucțiunile) sau încearcă mai târziu.'
    if 'private video' in e or 'video unavailable' in e:
        return 'Videoul e privat sau indisponibil.'
    if 'members-only' in e or 'join this channel' in e:
        return 'Videoul e doar pentru membri.'
    if 'live event' in e or 'is_live' in e or 'premieres' in e:
        return 'Videoul e live sau încă nu a început. Încearcă după ce se termină.'
    if 'requested format is not available' in e:
        return 'YouTube nu oferă un format descărcabil acum. Actualizează: sudo /opt/clipper/update.sh'
    if 'http error 403' in e or 'challenge' in e or 'js runtime' in e or 'javascript runtime' in e:
        return 'YouTube a schimbat ceva. Actualizează: sudo /opt/clipper/update.sh'
    return 'Descărcarea a eșuat: ' + err.strip().splitlines()[-1][:200] if err.strip() else 'Descărcarea a eșuat.'


def run_job(vid):
    j = jobs[vid]
    with slots:
        url = 'https://www.youtube.com/watch?v=' + vid
        tmp = os.path.join(DATA, vid + '.part.%(ext)s')
        cmd = [YTDLP, '--no-playlist', '--newline', '--no-colors', '--no-mtime', '--no-simulate', '--progress',
               '-f', 'bv*[height<=720][vcodec^=avc1]+ba[ext=m4a]/bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[height<=720][ext=mp4]/bv*[height<=720]+ba/b',
               '--merge-output-format', 'mp4', '--remux-video', 'mp4',
               '--progress-template', 'download:PCT %(progress._percent_str)s',
               '--print', 'after_move:FILE %(filepath)s',
               '--print', 'before_dl:META %(duration)s|%(title)s',
               '-o', tmp, url]
        if FFMPEG:
            cmd[1:1] = ['--ffmpeg-location', FFMPEG]
        if DENO:
            cmd[1:1] = ['--js-runtimes', 'deno:' + DENO]
        if os.path.isfile(COOKIES):
            cmd[1:1] = ['--cookies', COOKIES]
        err_lines, out_file, stage, last_raw = [], None, 0, 0.0
        try:
            p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
            for line in p.stdout:
                line = line.strip()
                if line.startswith('PCT'):
                    m = re.search(r'([\d.]+)%', line)
                    if m:
                        pct = float(m.group(1))
                        if pct + 30 < last_raw:
                            stage = 1  # a inceput audio-ul dupa video
                        last_raw = pct
                        j['pct'] = min(99, pct * 0.9 if stage == 0 else 90 + pct * 0.09)
                elif line.startswith('META '):
                    d, _, t = line[5:].partition('|')
                    try: j['duration'] = float(d)
                    except ValueError: pass
                    j['title'] = t[:200]
                elif line.startswith('FILE '):
                    out_file = line[5:].strip()
                elif 'ERROR' in line:
                    err_lines.append(line)
            code = p.wait()
            if code != 0 or not out_file or not os.path.isfile(out_file):
                raise RuntimeError('\n'.join(err_lines) or 'cod ' + str(code))
            os.replace(out_file, path_for(vid))
            j.update(state='done', pct=100)
        except Exception as e:
            j.update(state='error', err=friendly(str(e)))
            for f in os.listdir(DATA):
                if f.startswith(vid + '.part'):
                    try: os.remove(os.path.join(DATA, f))
                    except OSError: pass


def cleanup_loop():
    while True:
        now = time.time()
        for f in os.listdir(DATA):
            fp = os.path.join(DATA, f)
            try:
                if now - os.path.getmtime(fp) > KEEP_HOURS * 3600:
                    os.remove(fp)
                    jobs.pop(f[:11], None)
            except OSError:
                pass
        time.sleep(1800)


class H(BaseHTTPRequestHandler):
    server_version = 'ClipperRO/1'

    def log_message(self, *a):
        pass

    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, X-Clipper-Token, Range')
        self.send_header('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges')

    def js(self, code, obj):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code); self.cors()
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b))); self.send_header('Cache-Control', 'no-store')
        self.end_headers(); self.wfile.write(b)

    def authed(self, q):
        t = self.headers.get('X-Clipper-Token') or (q.get('t') or [''])[0]
        return bool(TOKEN) and t == TOKEN

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.send_header('Access-Control-Max-Age', '86400'); self.end_headers()

    def do_GET(self):
        u = urlparse(self.path); q = parse_qs(u.query)
        if u.path == '/':
            return self.js(200, {'ok': True, 'app': 'Clipper RO server'})
        if not self.authed(q):
            return self.js(401, {'err': 'Cod de acces greșit. Deschide din nou linkul dat de server.'})
        if u.path == '/api/ping':
            return self.js(200, {'ok': True})
        m = re.match(r'^/api/job/([A-Za-z0-9_-]{11})$', u.path)
        if m:
            vid = m.group(1); j = jobs.get(vid)
            if not j and os.path.isfile(path_for(vid)):
                j = jobs[vid] = {'state': 'done', 'pct': 100, 'title': '', 'duration': None, 'err': ''}
            return self.js(200, j or {'state': 'none'})
        m = re.match(r'^/v/([A-Za-z0-9_-]{11})\.mp4$', u.path)
        if m:
            return self.send_video(path_for(m.group(1)))
        self.js(404, {'err': 'nu există'})

    def do_POST(self):
        u = urlparse(self.path); q = parse_qs(u.query)
        if not self.authed(q):
            return self.js(401, {'err': 'Cod de acces greșit. Deschide din nou linkul dat de server.'})
        if u.path != '/api/download':
            return self.js(404, {'err': 'nu există'})
        try:
            body = json.loads(self.rfile.read(min(int(self.headers.get('Content-Length') or 0), 4096)) or b'{}')
        except Exception:
            return self.js(400, {'err': 'cerere greșită'})
        m = YT_RE.search(str(body.get('url', '')))
        if not m:
            return self.js(400, {'err': 'Linkul nu e de YouTube.'})
        vid = m.group(1)
        with lock:
            j = jobs.get(vid)
            if os.path.isfile(path_for(vid)):
                j = jobs[vid] = {**(j or {'title': '', 'duration': None}), 'state': 'done', 'pct': 100, 'err': ''}
            elif not j or j['state'] == 'error':
                j = jobs[vid] = {'state': 'working', 'pct': 0, 'title': '', 'duration': None, 'err': ''}
                threading.Thread(target=run_job, args=(vid,), daemon=True).start()
        self.js(200, {'id': vid, **j})

    def send_video(self, fp):
        if not os.path.isfile(fp):
            return self.js(404, {'err': 'Videoul nu mai e pe server. Descarcă-l din nou.'})
        size = os.path.getsize(fp); start, end = 0, size - 1
        rng = self.headers.get('Range')
        if rng:
            m = re.match(r'bytes=(\d*)-(\d*)', rng)
            if m:
                if m.group(1): start = int(m.group(1))
                if m.group(2): end = min(int(m.group(2)), size - 1)
                if not m.group(1) and m.group(2): start, end = max(0, size - int(m.group(2))), size - 1
            if start > end or start >= size:
                self.send_response(416); self.cors(); self.send_header('Content-Range', f'bytes */{size}'); self.end_headers(); return
            self.send_response(206); self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        else:
            self.send_response(200)
        self.cors()
        self.send_header('Content-Type', 'video/mp4'); self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Length', str(end - start + 1)); self.send_header('Cache-Control', 'private, max-age=3600')
        self.end_headers()
        try:
            with open(fp, 'rb') as f:
                f.seek(start); left = end - start + 1
                while left > 0:
                    chunk = f.read(min(262144, left))
                    if not chunk: break
                    self.wfile.write(chunk); left -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass


if __name__ == '__main__':
    if not TOKEN:
        raise SystemExit('Lipseste CLIPPER_TOKEN')
    threading.Thread(target=cleanup_loop, daemon=True).start()
    print(f'Clipper RO server pe portul {PORT}', flush=True)
    ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
