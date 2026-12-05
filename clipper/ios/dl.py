# Clipper RO - descarcă un video YouTube pe iPhone (în aplicația a-Shell)
# Folosire în a-Shell:  python dl.py LINK
import os, sys
try:
    from yt_dlp import YoutubeDL
except ImportError:
    sys.exit("Lipsește yt-dlp. Scrie:  pip install -U yt-dlp")

url = sys.argv[1] if len(sys.argv) > 1 else input("Lipește linkul YouTube: ").strip()
out = os.path.expanduser("~/Documents/Clipper")
os.makedirs(out, exist_ok=True)
opts = {
    "format": "best[ext=mp4][vcodec!=none][acodec!=none]/best[vcodec!=none][acodec!=none]",
    "outtmpl": out + "/%(title).60s.%(ext)s",
    "noplaylist": True,
    "windowsfilenames": True,
}
try:
    with YoutubeDL(opts) as y:
        info = y.extract_info(url, download=True)
        path = y.prepare_filename(info)
    print("\n✅ GATA! Videoul e salvat.")
    print("Acum: Clipper → Mod manual → pui linkul + alegi fișierul")
    print("(Răsfoiește → Pe iPhone → a-Shell → Clipper)")
except Exception as e:
    m = str(e)
    if "not a bot" in m or "Sign in" in m:
        print("\n❌ YouTube a cerut verificare. Încearcă pe alt internet (Wi-Fi / date) sau mai târziu.")
    else:
        print("\n❌ N-a mers. Scrie:  pip install -U yt-dlp   și încearcă din nou.")
        print("Detalii:", m[:300])
