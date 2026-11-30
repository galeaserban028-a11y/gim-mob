// Robotul „Clipul zilei”: deschide aplicația într-un Chrome fără ecran, face dosarul zilei și salvează fișierele în out/
import { chromium } from 'playwright-core';
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const ROOT=process.cwd(), OUT=path.join(ROOT,'out'); fs.mkdirSync(OUT,{recursive:true});
if(!(process.env.GEMINI_KEY||'').trim() && !process.env.EXTRA){ console.log('⚠️ Lipsește secretul GEMINI_KEY (serviciul gratuit Pollinations blochează serverele GitHub). Pune cheia în Settings → Secrets and variables → Actions → New repository secret → GEMINI_KEY. Azi nu fac clip.'); fs.writeFileSync(path.join(OUT,'FARA_CHEIE'),'1'); process.exit(0); }
const srv=spawn('python3',['-m','http.server','8080'],{cwd:path.join(ROOT,'povesti'),stdio:'ignore'});
await new Promise(r=>setTimeout(r,1500));
const folosite=JSON.parse(fs.readFileSync('robot/folosite.json','utf8')||'[]');
const setari={tema:'dosar',platforma:'yt_lung',format:'16:9',durata:process.env.DURATA||'900',rezolutie:'1080',tip:'caz',stilImg:'noir',
  numeMascota:'Străjerul',numePagina:'Moși Marcu · @Moșimarcu23',semnatura:'Dosar închis. Ne vedem la următorul caz.',voceMos:'Charon|viu',
  geminiKey:(process.env.GEMINI_KEY||'').trim(),provVoce:'auto',optMascota:true,optSubt:true,optMuzica:true,optSfx:true,optVerif:true};
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage']});
const ctx=await b.newContext({acceptDownloads:true}); const p=await ctx.newPage();
await p.addInitScript(([s,f])=>{ if(!localStorage.getItem('povesti_setari')){ localStorage.setItem('povesti_setari',JSON.stringify(s)); localStorage.setItem('povesti_folosite',JSON.stringify(f)); localStorage.setItem('povesti_ver','4'); localStorage.setItem('povesti_ver2','strajer'); } },[setari,folosite]);
p.on('pageerror',e=>console.log('EROARE PAGINĂ:',String(e)));
p.on('console',m=>{ if(/fail|eșua|eroare|error/i.test(m.text())) console.log('consolă:',m.text().slice(0,300)); });
const asteptate=[]; p.on('download',d=>asteptate.push(d.saveAs(path.join(OUT,d.suggestedFilename())).then(()=>console.log('salvat',d.suggestedFilename()))));
await p.goto('http://localhost:8080/index.html?robot=1'+(process.env.EXTRA||'')); await p.waitForTimeout(2500);
const t0=Date.now(); let ultim='';
const prog=setInterval(async()=>{ try{ const t=await p.evaluate(()=>[...document.querySelectorAll('#pasi li')].map(l=>l.innerText.replace(/\n/g,' | ').slice(0,140)).join('\n')); if(t!==ultim){ ultim=t; console.log(`--- ${Math.round((Date.now()-t0)/60000)} min\n${t}`); } }catch(e){} }, 60000);
let idee;
try{ idee=await p.evaluate(o=>window.__robot.ruleaza(o),{subiect:(process.env.SUBIECT||'').trim()||undefined, maxScurte:3}); }
catch(e){ clearInterval(prog); console.log(ultim); console.error('Clipul n-a ieșit:',e.message); await b.close(); srv.kill(); process.exit(1); }
clearInterval(prog); try{ console.log('TikTok:', await p.evaluate(()=>document.querySelector('#scurteStare')?.textContent||'')); }catch(e){}
clearInterval(prog); console.log('Gata în',Math.round((Date.now()-t0)/60000),'min:',idee);
const info=await p.evaluate(()=>window.__robot.exporta());
await p.waitForTimeout(3000); await Promise.all(asteptate);
info.idee=idee; info.data=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Bucharest'});
fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify(info,null,1));
folosite.push(idee); fs.writeFileSync('robot/folosite.json',JSON.stringify(folosite.slice(-500),null,1));
console.log(JSON.stringify({titlu:info.titlu, fisiere:info.fisiere, vocea:info.vocea, durata:info.durata}));
await b.close(); srv.kill();
