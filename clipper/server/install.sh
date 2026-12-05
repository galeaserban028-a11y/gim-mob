#!/usr/bin/env bash
# Clipper RO - instalare server pe Oracle Cloud (Ubuntu sau Oracle Linux)
# Rulare: curl -fsSL https://galeaserban028-a11y.github.io/gim-mob/clipper/server/install.sh | sudo bash
set -euo pipefail
BASE="https://galeaserban028-a11y.github.io/gim-mob/clipper"
DIR=/opt/clipper
say(){ printf '\n\033[1;31m▶ %s\033[0m\n' "$*"; }
[ "$(id -u)" = 0 ] || { echo "Rulează cu sudo."; exit 1; }

case "$(uname -m)" in
  x86_64|amd64) YT=yt-dlp_linux; CF=cloudflared-linux-amd64; DN=deno-x86_64-unknown-linux-gnu.zip; FF=ffmpeg-master-latest-linux64-gpl.tar.xz ;;
  aarch64|arm64) YT=yt-dlp_linux_aarch64; CF=cloudflared-linux-arm64; DN=deno-aarch64-unknown-linux-gnu.zip; FF=ffmpeg-master-latest-linuxarm64-gpl.tar.xz ;;
  *) echo "Procesor necunoscut: $(uname -m)"; exit 1 ;;
esac

say "1/6 Instalez pachetele de bază"
if command -v apt-get >/dev/null; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq && apt-get install -y -qq python3 curl xz-utils ca-certificates >/dev/null
elif command -v dnf >/dev/null; then
  dnf install -y -q python3 curl xz ca-certificates >/dev/null || true
fi
PY=python3
if ! python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3,7) else 1)' 2>/dev/null; then
  command -v dnf >/dev/null && dnf install -y -q python39 >/dev/null || true
  PY=$(command -v python3.9 || command -v python3.11 || true)
  [ -n "$PY" ] || { echo "Trebuie Python 3.7+"; exit 1; }
fi
PY=$(command -v "$PY")

mkdir -p "$DIR/data" "$DIR/bin"
id clipper >/dev/null 2>&1 || useradd -r -s /usr/sbin/nologin -d "$DIR" clipper

say "2/6 Descarc yt-dlp (programul care ia videourile de pe YouTube)"
curl -fsSL -o "$DIR/yt-dlp" "https://github.com/yt-dlp/yt-dlp/releases/latest/download/$YT"
chmod +x "$DIR/yt-dlp"

say "3/6 Descarc Deno (YouTube îl cere acum pentru descărcări)"
curl -fsSL -o /tmp/deno.zip "https://github.com/denoland/deno/releases/latest/download/$DN"
"$PY" -c "import zipfile; zipfile.ZipFile('/tmp/deno.zip').extractall('$DIR/bin')"
chmod +x "$DIR/bin/deno"; rm -f /tmp/deno.zip

say "4/6 Descarc ffmpeg (lipește video + sunet)"
curl -fsSL -o /tmp/ff.tar.xz "https://github.com/yt-dlp/FFmpeg-Builds/releases/download/latest/$FF"
rm -rf /tmp/ffx && mkdir -p /tmp/ffx && tar -xJf /tmp/ff.tar.xz -C /tmp/ffx
cp /tmp/ffx/*/bin/ffmpeg /tmp/ffx/*/bin/ffprobe "$DIR/bin/" && chmod +x "$DIR/bin/ffmpeg" "$DIR/bin/ffprobe"
rm -rf /tmp/ffx /tmp/ff.tar.xz

say "5/6 Descarc serverul Clipper și tunelul securizat"
curl -fsSL -o "$DIR/server.py" "$BASE/server/server.py?$(date +%s)"
curl -fsSL -o "$DIR/bin/cloudflared" "https://github.com/cloudflare/cloudflared/releases/latest/download/$CF"
chmod +x "$DIR/bin/cloudflared"
[ -s "$DIR/token" ] || "$PY" -c "import secrets; print(secrets.token_urlsafe(18))" > "$DIR/token"
chmod 600 "$DIR/token"
chown -R clipper:clipper "$DIR"

cat > "$DIR/update.sh" <<EOF
#!/usr/bin/env bash
# Actualizează yt-dlp și Deno când YouTube schimbă ceva
set -e
curl -fsSL -o $DIR/yt-dlp.new "https://github.com/yt-dlp/yt-dlp/releases/latest/download/$YT" && mv $DIR/yt-dlp.new $DIR/yt-dlp && chmod +x $DIR/yt-dlp
curl -fsSL -o /tmp/deno.zip "https://github.com/denoland/deno/releases/latest/download/$DN" && $PY -c "import zipfile; zipfile.ZipFile('/tmp/deno.zip').extractall('$DIR/bin')" && chmod +x $DIR/bin/deno && rm -f /tmp/deno.zip
curl -fsSL -o $DIR/server.py "$BASE/server/server.py?\$(date +%s)"
chown -R clipper:clipper $DIR
systemctl restart clipper
echo "Actualizat ✓"
EOF
chmod +x "$DIR/update.sh"

cat > /usr/local/bin/clipper-link <<EOF
#!/usr/bin/env bash
U=\$(journalctl -u clipper-tunnel --no-pager 2>/dev/null | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' | tail -1)
[ -n "\$U" ] || { echo "Tunelul încă pornește. Mai încearcă în 20 de secunde: sudo clipper-link"; exit 1; }
echo
echo "Deschide linkul ăsta pe telefon (o singură dată):"
echo
echo "$BASE/?server=\$U&t=\$(cat $DIR/token)"
echo
EOF
chmod +x /usr/local/bin/clipper-link

cat > /etc/systemd/system/clipper.service <<EOF
[Unit]
Description=Clipper RO server
After=network-online.target
[Service]
User=clipper
Environment=CLIPPER_DATA=$DIR/data CLIPPER_YTDLP=$DIR/yt-dlp CLIPPER_DENO=$DIR/bin/deno CLIPPER_FFMPEG=$DIR/bin CLIPPER_COOKIES=$DIR/cookies.txt HOME=$DIR
ExecStart=/bin/sh -c 'CLIPPER_TOKEN=\$(cat $DIR/token) exec $PY $DIR/server.py'
Restart=always
RestartSec=3
[Install]
WantedBy=multi-user.target
EOF
cat > /etc/systemd/system/clipper-tunnel.service <<EOF
[Unit]
Description=Clipper RO tunel HTTPS
After=network-online.target clipper.service
[Service]
User=clipper
ExecStart=$DIR/bin/cloudflared tunnel --no-autoupdate --url http://127.0.0.1:8080
Restart=always
RestartSec=5
[Install]
WantedBy=multi-user.target
EOF
cat > /etc/cron.d/clipper-update <<EOF
17 4 * * * root $DIR/update.sh >/dev/null 2>&1
EOF

say "6/6 Pornesc totul"
systemctl daemon-reload
systemctl enable --now clipper clipper-tunnel >/dev/null 2>&1
systemctl restart clipper clipper-tunnel
for i in $(seq 1 30); do sleep 2; clipper-link >/dev/null 2>&1 && break; done
if curl -fsS http://127.0.0.1:8080/ >/dev/null; then echo "Server pornit ✓"; else echo "Serverul nu răspunde. Arată-mi: journalctl -u clipper -n 30"; fi
clipper-link || true
echo "Dacă repornești serverul, linkul se schimbă: scrie din nou  sudo clipper-link"
