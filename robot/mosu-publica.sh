#!/usr/bin/env bash
# Pune clipurile lui Moșu' la „Releases” și lista zilei în aplicație (mosu/zile/index.json)
set -euo pipefail
[ -f out-mosu/FARA_CHEIE ] && { echo "Fără cheie Gemini — nimic de publicat."; exit 0; }
[ -f out-mosu/stiri.json ] && [ "${PROBA:-nu}" != "da" ] && cp out-mosu/stiri.json mosu/zile/stiri.json
[ -f out-mosu/info.json ] || { echo "Nu există info.json"; exit 1; }
command -v ffmpeg >/dev/null || { sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg; }
cd out-mosu
for f in mosu-[0-9]*.webm mosu-[0-9]*.mp4; do
  [ -f "$f" ] || continue
  n="${f%.*}"
  ffmpeg -y -loglevel error -i "$f" -c:v libx264 -preset veryfast -crf 22 -maxrate 5500k -bufsize 11M -pix_fmt yuv420p -r 30 -c:a aac -b:a 160k -ar 48000 -movflags +faststart "$n.h264.mp4"
  rm -f "$f"; mv "$n.h264.mp4" "$n.mp4"
done
ls -la
cd ..
node robot/mosu-lung.mjs || echo "Videoul lung n-a putut fi lipit"
ls -la out-mosu
if [ "${PROBA:-nu}" = "da" ]; then echo "PROBĂ reușită (nu public nimic)"; exit 0; fi
[ -f out-mosu/folosite.json ] && cp out-mosu/folosite.json out-mosu/saptamana.json mosu/zile/
D=$(node -e "console.log(require('./out-mosu/info.json').data)")
TAG="mosu-$D"; gh release view "$TAG" >/dev/null 2>&1 && TAG="mosu-$D-$(date +%H%M)"
EXTRA=""; for x in zi.mp4 zi-thumb.png zi-thumb-2.png zi-thumb-3.png sapt.mp4 sapt-thumb.png sapt-thumb-2.png sapt-thumb-3.png; do [ -f "out-mosu/$x" ] && EXTRA="$EXTRA out-mosu/$x"; done
shopt -s nullglob; SCURTE=(out-mosu/mosu-[0-9]*.mp4); shopt -u nullglob
gh release create "$TAG" "${SCURTE[@]}" $EXTRA --title "Moșu' Explică — $D" --latest=false \
  --notes "$(node -e "const i=require('./out-mosu/info.json'); console.log(i.clipuri.map(c=>c.nr+'. '+c.stire).join('\n')+(i.lung?'\n\nYouTube: '+(i.lung.titluri||[])[0]:''))")"
# copii ale clipurilor scurte pe ramura „clipuri” (se pot salva direct în galeria telefonului)
RAWOK=0
if ls out-mosu/mosu-[0-9]*.mp4 >/dev/null 2>&1; then
  rm -rf /tmp/cl && mkdir -p /tmp/cl && for f in out-mosu/mosu-[0-9]*.mp4; do cp "$f" "/tmp/cl/$TAG-$(basename "$f")"; done
  ( cd /tmp/cl && git init -q && git checkout -q -b clipuri && git -c user.name="Robotul Moșu'" -c user.email=robot@users.noreply.github.com add . && git -c user.name="Robotul Moșu'" -c user.email=robot@users.noreply.github.com commit -qm "clipuri $D" \
    && git push -q -f "https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git" clipuri ) && RAWOK=1 || echo "Ramura clipuri n-a mers"
fi
[ -f out-mosu/mosu.jpg ] && [ ! -f mosu/mosu.jpg ] && cp out-mosu/mosu.jpg mosu/mosu.jpg
RAWOK="$RAWOK" D="$D" REPO="$GITHUB_REPOSITORY" TAG="$TAG" node -e "
const fs=require('fs'), i=require('./out-mosu/info.json'), u=f=>'https://github.com/'+process.env.REPO+'/releases/download/'+process.env.TAG+'/'+f;
const lg=L=>L&&L.fisier&&fs.existsSync('out-mosu/'+L.fisier)?{mode:L.mode,titluri:L.titluri,descriere:L.descriere,taguri:L.taguri,durata:L.durata,capitole:(L.capitole||[]).map(c=>c.titlu),video:u(L.fisier),thumb:L.thumbFisier?u(L.thumbFisier):null,thumbs:(L.thumbs||[]).map(u)}:null;
const z={data:i.data, clipuri:i.clipuri.filter(c=>fs.existsSync('out-mosu/mosu-'+c.nr+'.mp4')).map(c=>({...c, video:u('mosu-'+c.nr+'.mp4'), raw:process.env.RAWOK==='1'?'https://raw.githubusercontent.com/'+process.env.REPO+'/clipuri/'+process.env.TAG+'-mosu-'+c.nr+'.mp4':null})), lung:lg(i.lung), saptamana:lg(i.saptamana)};
const f='mosu/zile/index.json', idx=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):[];
idx.unshift(z); fs.writeFileSync(f, JSON.stringify(idx.slice(0,60),null,1));"
git config user.name "Robotul Moșu'"; git config user.email "robot@users.noreply.github.com"
git add mosu/zile
git commit -qm "Moșu' $D: $(node -e "console.log(require('./out-mosu/info.json').clipuri.map(c=>c.stire).join(' / ').slice(0,150))")"
for k in 1 2 3; do git pull --rebase --autostash -q && git push -q && break; sleep 5; done
echo "Publicat: $TAG"
