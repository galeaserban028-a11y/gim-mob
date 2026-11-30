#!/usr/bin/env bash
# Pune clipurile la „Releases” (fișiere mari) și pagina zilei în aplicație (texte + miniaturi)
set -euo pipefail
[ -f out/FARA_CHEIE ] && { echo "Fără cheie Gemini — nimic de publicat azi."; exit 0; }
command -v ffmpeg >/dev/null || { sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg; }
D=$(node -e "console.log(require('./out/info.json').data)")
k=2; B="$D"; while [ -d "povesti/zile/$D" ]; do D="$B-$k"; k=$((k+1)); done; node -e "const f='./out/info.json',i=require(f); i.data=process.argv[1]; require('fs').writeFileSync(f,JSON.stringify(i,null,1))" "$D"
TAG="zi-$D"; gh release view "$TAG" >/dev/null 2>&1 && TAG="zi-$D-$(date +%H%M)"
cd out
for f in lung.* tiktok-*.*; do
  case "$f" in *.mp4|*.webm) ;; *) continue;; esac
  n="${f%.*}"; ffmpeg -y -loglevel error -i "$f" -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$n.aac.mp4" && mv "$n.aac.mp4" "$n.mp4"
  [ "$f" != "$n.mp4" ] && rm -f "$f"
done
cd ..
if [ "${PROBA:-}" = "da" ]; then ls -la out; echo "PROBĂ reușită (nu public nimic)"; exit 0; fi
gh release create "$TAG" out/*.mp4 --title "Clipul zilei — $D" --notes "$(node -e "const i=require('./out/info.json'); console.log(i.titlu+'\n\nSubiect: '+i.idee)")"
mkdir -p "povesti/zile/$D"; cp out/miniatura-*.jpg "povesti/zile/$D/" 2>/dev/null || true
REPO="$GITHUB_REPOSITORY" TAG="$TAG" node -e "
const fs=require('fs'), i=require('./out/info.json'), R=process.env.REPO, T=process.env.TAG, u=f=>'https://github.com/'+R+'/releases/download/'+T+'/'+f;
const mb=f=>{ try{ return Math.round(fs.statSync('out/'+f).size/1048576); }catch(e){ return null; } };
const z={data:i.data, titlu:i.titlu, idee:i.idee, durata:i.durata, video:u('lung.mp4'), mb:mb('lung.mp4'), titluri:i.titluri, descriere:i.descriere, taguri:i.taguri,
  miniaturi:fs.readdirSync('povesti/zile/'+i.data).filter(f=>/^miniatura-\d\.jpg$/.test(f)).sort(),
  tiktok:i.tiktok.map((t,k)=>({...t, video:u('tiktok-'+(k+1)+'.mp4')})), vocea:i.vocea, surse:i.surse};
fs.writeFileSync('povesti/zile/'+i.data+'/info.json', JSON.stringify(z,null,1));
const idx=JSON.parse(fs.readFileSync('povesti/zile/index.json','utf8')).filter(x=>x.data!==z.data); idx.unshift(z);
fs.writeFileSync('povesti/zile/index.json', JSON.stringify(idx.slice(0,60),null,1));"
git config user.name "Robotul Clipul zilei"; git config user.email "robot@users.noreply.github.com"
git add povesti/zile robot/folosite.json
git commit -qm "Clipul zilei $D: $(node -e "console.log(require('./out/info.json').titlu)")"
for k in 1 2 3; do git pull --rebase --autostash -q && git push -q && break; sleep 5; done
echo "Publicat: $TAG"
