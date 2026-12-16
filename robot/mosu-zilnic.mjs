// Robotul „Moșu' Explică”: deschide Studio Moșu' într-un Chrome fără ecran, alege cele mai tari știri și face clipurile în out-mosu/
import { chromium } from 'playwright-core';
import { attachVideo } from './mosu-video.mjs';
import { stiri } from './mosu-stiri-lib.mjs';
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const ROOT=process.cwd(), OUT=path.join(ROOT,'out-mosu'); fs.mkdirSync(OUT,{recursive:true});
const KEY=(process.env.GEMINI_KEY||'').trim();
if(!KEY){ console.log('⚠️ Lipsește secretul GEMINI_KEY. Azi nu fac clipuri.'); fs.writeFileSync(path.join(OUT,'FARA_CHEIE'),'1'); process.exit(0); }
const N=Math.max(1,Math.min(8,parseInt(process.env.CLIPURI||'6',10)||6));
const folFile='mosu/zile/folosite.json'; fs.mkdirSync('mosu/zile',{recursive:true});
const folosite=(fs.existsSync(folFile)?JSON.parse(fs.readFileSync(folFile,'utf8')||'[]'):[]).concat((process.env.EVITA||'').split('|').map(s=>s.trim()).filter(Boolean));

const feed=await stiri();
fs.writeFileSync(path.join(OUT,'stiri.json'),JSON.stringify({data:new Date().toISOString(),items:feed.map(x=>({...x,text:(x.text||'').slice(0,1500)}))},null,0));

const srv=spawn('python3',['-m','http.server','8090'],{cwd:path.join(ROOT,'mosu'),stdio:'ignore'});
await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
const ctx=await b.newContext({acceptDownloads:true}); const p=await ctx.newPage(); await attachVideo(p,OUT);
p.on('pageerror',e=>console.log('EROARE PAGINĂ:',String(e)));
p.on('console',m=>console.log('pagina:',m.text().slice(0,300)));
const asteptate=[]; p.on('download',d=>asteptate.push(d.saveAs(path.join(OUT,d.suggestedFilename())).then(()=>console.log('salvat',d.suggestedFilename()))));
await p.goto('http://localhost:8090/index.html'); await p.waitForTimeout(2500);
const t0=Date.now(); let clipuri=[];
const DIN_LUNG=(process.env.LUNG||'da')!=='nu'&&(process.env.SCURTE_DIN_LUNG||'da')!=='nu';
const DOAR=process.env.DOAR_LUNG==='da'; // scurtele se fac separat, în paralel (mosu-scurte.yml)
if(DIN_LUNG){ try{ await p.evaluate(o=>window.__robot.stiri(o),{key:KEY,avoid:folosite,feed}); }catch(e){ console.error('Știrile n-au ieșit:',e.message); await b.close(); srv.kill(); process.exit(1); } }
else{ try{ clipuri=await p.evaluate(o=>window.__robot.ruleaza(o),{key:KEY,n:N,avoid:folosite,feed,start:+(process.env.START||0)}); }
  catch(e){ console.error('Clipurile n-au ieșit:',e.message); await b.close(); srv.kill(); process.exit(1); } }
await p.waitForTimeout(3000); await Promise.all(asteptate);
// ---- săptămâna: păstrez știrile alese în fiecare zi ----
const azi=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Bucharest'});
const sFile='mosu/zile/saptamana.json'; let sapt=fs.existsSync(sFile)?JSON.parse(fs.readFileSync(sFile,'utf8')||'[]'):[];
try{ const last=await p.evaluate(()=>window.__lastNews||[]);
  sapt=sapt.filter(x=>x.data!==azi&&(Date.parse(azi)-Date.parse(x.data))<8*864e5);
  for(const x of last.slice(0,6)) sapt.push({data:azi,titlu:x.titlu,ce:x.ce,fapte:x.fapte,pozitii:x.pozitii,scor:x.scor,surse:x.surse,texte:(x.texte||[]).map(t=>String(t).slice(0,1500))});
  fs.writeFileSync(sFile,JSON.stringify(sapt,null,0)); }catch(e){ console.log('săptămâna:',e.message); }
// ---- video lung YouTube ----
let lung=null, saptamana=null;
if((process.env.LUNG||'da')!=='nu'){
  try{ lung=await p.evaluate(o=>window.__robot.lung(o),{key:KEY,mode:'zi',prefix:'zi',min:Math.round(60*(+process.env.MINUTE||9)),scurte:(DIN_LUNG&&!DOAR)?N:0}); await p.waitForTimeout(3000); await Promise.all(asteptate); console.log('Lung zi:',lung.capitole.length,'capitole,',lung.durata,'s,',(lung.scurte||[]).length,'scurte'); if(DIN_LUNG) clipuri=lung.scurte||[]; }
  catch(e){ console.log('Lung zi n-a ieșit:',e.message); }
  if(!DOAR&&DIN_LUNG&&clipuri.length&&clipuri.length<5){ console.log('Doar',clipuri.length,'scurte; mai fac',5-clipuri.length); try{ const more=await p.evaluate(o=>window.__robot.ruleaza(o),{key:KEY,n:5-clipuri.length,avoid:[...folosite,...clipuri.map(c=>c.stire)],feed,start:clipuri.length}); await p.waitForTimeout(3000); await Promise.all(asteptate); clipuri=clipuri.concat(more); }catch(e){ console.log('Completarea n-a ieșit:',e.message); } }
  if(!DOAR&&DIN_LUNG&&!clipuri.length){ console.log('Fac clipurile scurte separat.'); try{ clipuri=await p.evaluate(o=>window.__robot.ruleaza(o),{key:KEY,n:N,avoid:folosite,feed}); await p.waitForTimeout(3000); await Promise.all(asteptate); }catch(e){ console.log('Nici scurtele n-au ieșit:',e.message); } }
  const duminica=new Date().toLocaleDateString('en-US',{timeZone:'Europe/Bucharest',weekday:'short'})==='Sun';
  if(duminica||process.env.SAPTAMANA==='da'){
    try{ saptamana=await p.evaluate(o=>window.__robot.lung(o),{key:KEY,mode:'saptamana',prefix:'sapt',stories:sapt,min:600}); await p.waitForTimeout(3000); await Promise.all(asteptate); console.log('Săptămâna:',saptamana.capitole.length,'capitole,',saptamana.durata,'s'); }
    catch(e){ console.log('Săptămâna n-a ieșit:',e.message); }
  }
}
const data=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Bucharest'});
fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify({data,clipuri,lung,saptamana},null,1));
for(const c of clipuri) folosite.push(c.stire);
if(!clipuri.length&&!lung){ console.error('Nimic n-a ieșit azi.'); }
fs.writeFileSync(folFile,JSON.stringify(folosite.slice(-200),null,1));
console.log('Gata în',Math.round((Date.now()-t0)/60000),'min:',clipuri.map(c=>c.stire).join(' / '));
await b.close(); srv.kill();
