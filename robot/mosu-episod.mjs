// Episodul zilei, în două etape:
//   node robot/mosu-episod.mjs scrie         → alege știrile, scrie scenariile, înregistrează vocile (out-mosu/seg/*)
//   node robot/mosu-episod.mjs monteaza ID   → face un singur video (zi-3 = capitolul 3 pe lat, mosu-3 = TikTok-ul 3)
import { chromium } from 'playwright-core';
import { attachVideo } from './mosu-video.mjs';
import { stiri } from './mosu-stiri-lib.mjs';
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const [,,ETAPA,ID]=process.argv, ROOT=process.cwd(), OUT=path.join(ROOT,'out-mosu'), SEG=path.join(OUT,'seg');
fs.mkdirSync(SEG,{recursive:true});
const citeste=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return d}};
const gata=msg=>{const m=String(msg).replace(/^.*?Error: /s,'').split('\n')[0].slice(0,300);console.log('::error title=Moșu::'+m);process.exit(1)};
const KEY=(process.env.GEMINI_KEY||'').trim(); if(ETAPA==='scrie'&&!KEY) gata('Lipsește cheia Gemini (secretul GEMINI_KEY).');

const srv=spawn('python3',['-m','http.server','8090'],{cwd:path.join(ROOT,'mosu'),stdio:'ignore'}); process.on('exit',()=>srv.kill());
await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
const p=await (await b.newContext({acceptDownloads:true})).newPage(); await attachVideo(p,OUT);
p.on('pageerror',e=>console.log('EROARE PAGINĂ:',String(e)));
p.on('console',m=>{const t=m.text();if(!/GL Driver Message/.test(t))console.log('pagina:',t.slice(0,300))});
const salvari=[]; p.on('download',d=>salvari.push(d.saveAs(path.join(OUT,d.suggestedFilename()))));
await p.exposeFunction('__segSave',(id,json,wav)=>{fs.writeFileSync(path.join(SEG,id+'.json'),json);if(wav)fs.writeFileSync(path.join(SEG,id+'.wav'),Buffer.from(wav,'base64'));return true});
await p.goto('http://localhost:8090/index.html'); await p.waitForFunction(()=>window.__robot&&window.S3D,null,{timeout:60000}); await p.waitForTimeout(2000);

if(ETAPA==='monteaza'){
  let seg=citeste(path.join(SEG,ID+'.json')); if(!seg) gata('Nu găsesc bucata '+ID);
  const base=seg.base||ID; if(seg.base) seg={...citeste(path.join(SEG,base+'.json')),...seg};
  try{ await p.evaluate(o=>window.__robot.monteaza(o),{seg,wav:fs.readFileSync(path.join(SEG,base+'.wav')).toString('base64'),name:ID+'.webm'}); }catch(e){ gata(e.message) }
  await b.close(); if(!fs.existsSync(path.join(OUT,ID+'.mp4'))) gata('Montajul '+ID+' n-a dat fișier'); process.exit(0);
}

const data=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Bucharest'}), lista=v=>String(v||'').split('|').map(s=>s.trim()).filter(Boolean);
const folosite=citeste('mosu/zile/folosite.json',[]), alese=lista(process.env.ALESE), tiktok=Math.max(1,Math.min(8,+process.env.TIKTOK||6));
const feed=await stiri();
// știrile alese în aplicație pot să nu mai fie în fluxul proaspăt: le iau din lista salvată
for(const x of citeste('mosu/zile/stiri.json',{items:[]}).items||[]) if(alese.includes(x.link)&&!feed.some(y=>y.link===x.link)) feed.unshift(x);
fs.writeFileSync(path.join(OUT,'stiri.json'),JSON.stringify({data:new Date().toISOString(),items:feed.map(x=>({...x,text:(x.text||'').slice(0,1500)}))}));
let zi; try{ zi=await p.evaluate(o=>window.__robot.scrie(o),{key:KEY,avoid:folosite.slice(-40),feed,alese,tiktok}); }catch(e){ gata(e.message) }
const news=await p.evaluate(()=>window.__lastNews||[]);
let sapt=citeste('mosu/zile/saptamana.json',[]).filter(x=>x.data!==data&&(Date.parse(data)-Date.parse(x.data))<8*864e5);
for(const x of news.slice(0,6)) sapt.push({data,titlu:x.titlu,ce:x.ce,fapte:x.fapte,pozitii:x.pozitii,scor:x.scor,surse:x.surse,texte:(x.texte||[]).map(t=>String(t).slice(0,1500))});
let saptamana=null; const duminica=new Date().toLocaleDateString('en-US',{timeZone:'Europe/Bucharest',weekday:'short'})==='Sun';
if((duminica&&process.env.MANUAL!=='da')||process.env.SAPTAMANA==='da'){ try{ saptamana=(await p.evaluate(o=>window.__robot.scrie(o),{key:KEY,mode:'saptamana',prefix:'sapt',stories:sapt})).episod }catch(e){ console.log('Săptămâna n-a ieșit:',e.message) } }
await Promise.all(salvari);
fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify({data,clipuri:zi.scurte,lung:zi.episod,saptamana},null,1));
fs.writeFileSync(path.join(OUT,'folosite.json'),JSON.stringify([...folosite,...zi.episod.capitole.map(c=>c.stire).filter(s=>s&&s!=='Horoscop')].slice(-200),null,1));
fs.writeFileSync(path.join(OUT,'saptamana.json'),JSON.stringify(sapt));
const bucati=fs.readdirSync(SEG).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).sort();
console.log('Bucăți de montat:',bucati.join(', ')); if(process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT,'bucati='+JSON.stringify(bucati)+'\n');
await b.close(); process.exit(0);
