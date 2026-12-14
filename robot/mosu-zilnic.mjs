// Robotul „Moșu' Explică”: deschide Studio Moșu' într-un Chrome fără ecran, alege cele mai tari știri și face clipurile în out-mosu/
import { chromium } from 'playwright-core';
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const ROOT=process.cwd(), OUT=path.join(ROOT,'out-mosu'); fs.mkdirSync(OUT,{recursive:true});
const KEY=(process.env.GEMINI_KEY||'').trim();
if(!KEY){ console.log('⚠️ Lipsește secretul GEMINI_KEY. Azi nu fac clipuri.'); fs.writeFileSync(path.join(OUT,'FARA_CHEIE'),'1'); process.exit(0); }
const N=Math.max(1,Math.min(5,parseInt(process.env.CLIPURI||'3',10)||3));
const folFile='mosu/zile/folosite.json'; fs.mkdirSync('mosu/zile',{recursive:true});
const folosite=fs.existsSync(folFile)?JSON.parse(fs.readFileSync(folFile,'utf8')||'[]'):[];

// ---- Știrile zilei din fluxurile publice (RSS) ----
const FLUXURI=[
 ['Digi24','https://www.digi24.ro/rss'],['HotNews','https://hotnews.ro/feed'],['G4Media','https://www.g4media.ro/feed'],
 ['Știrile ProTV','https://rss.stirileprotv.ro/'],['Agerpres','https://www.agerpres.ro/rss'],['Mediafax','https://www.mediafax.ro/rss'],
 ['Libertatea','https://www.libertatea.ro/feed'],['Adevărul','https://adevarul.ro/rss'],['Europa Liberă','https://romania.europalibera.org/api/zpqomeqmqo'],
 ['Google News','https://news.google.com/rss/search?q=Guvern+OR+Parlament+OR+ministru+OR+PSD+OR+PNL+OR+AUR+OR+USR+when:1d&hl=ro&gl=RO&ceid=RO:ro']];
const POLITIC=/guvern|parlament|senat|camer[ae]|ministr|premier|pre[șs]edint|cotroceni|psd|pnl|aur\b|usr|udmr|sos rom|mo[țt]iun|buget|tax|impozit|pensi|salari|tva|lege|ordonan|coali[țt]i|alegeri|bolojan|niculescu|grindeanu|simion|nicușor|nicusor|deficit|ccr|dna|justi[țt]i/i;
const dez=t=>String(t||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#0?39;|&apos;/g,"'").replace(/&#8222;|&bdquo;/g,'„').replace(/&#8221;|&rdquo;/g,'”').replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n)).replace(/\s+/g,' ').trim();
const tag=(x,t)=>{const m=x.match(new RegExp('<'+t+'[^>]*>([\\s\\S]*?)</'+t+'>','i'));return m?dez(m[1]):''};
async function ia(url,ms=15000){const c=new AbortController();const tm=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url,{signal:c.signal,headers:{'User-Agent':'Mozilla/5.0 (MosuExplica robot)','Accept-Language':'ro'}});return r.ok?await r.text():''}catch(e){return ''}finally{clearTimeout(tm)}}
async function stiri(){
  const acum=Date.now(),items=[],vazute=new Set();
  for(const[sursa,url] of FLUXURI){const xml=await ia(url);const its=xml.match(/<item[\s\S]*?<\/item>|<entry[\s\S]*?<\/entry>/g)||[];let n=0;
    for(const it of its){let titlu=tag(it,'title'),link=tag(it,'link')||((it.match(/<link[^>]*href="([^"]+)"/)||[])[1]||''),rez=tag(it,'description')||tag(it,'summary'),dt=tag(it,'pubDate')||tag(it,'updated')||tag(it,'dc:date');
      let src=sursa;if(sursa==='Google News'){const m=titlu.match(/^(.*) - ([^-]+)$/);if(m){titlu=m[1];src=m[2].trim()}rez=''}
      const t=Date.parse(dt);if(dt&&!isNaN(t)&&acum-t>30*3600e3)continue;
      const k=titlu.toLowerCase().replace(/[^a-zăâîșț0-9]/g,'').slice(0,60);if(!titlu||vazute.has(k)||!POLITIC.test(titlu+' '+rez))continue;vazute.add(k);
      items.push({titlu,sursa:src,link,rezumat:rez.slice(0,400),data:isNaN(t)?'':new Date(t).toLocaleString('ro-RO',{timeZone:'Europe/Bucharest'})});n++}
    console.log('flux',sursa,its.length,'articole,',n,'politice')}
  const top=items.slice(0,80);
  await Promise.all(top.map(async x=>{if(!/^https?:\/\//.test(x.link)||/news\.google\.com/.test(x.link))return;const h=await ia(x.link,12000);
    const ps=(h.match(/<p[^>]*>[\s\S]*?<\/p>/g)||[]).map(dez).filter(p=>p.length>60&&!/cookie|abonea|newsletter|publicitate|copyright/i.test(p));x.text=ps.join(' ').slice(0,3000)}));
  console.log('Știri politice găsite:',top.length,'— cu text:',top.filter(x=>x.text&&x.text.length>300).length);
  return top}
const feed=await stiri();
fs.writeFileSync(path.join(OUT,'stiri.json'),JSON.stringify({data:new Date().toISOString(),items:feed.map(x=>({...x,text:(x.text||'').slice(0,1500)}))},null,0));

const srv=spawn('python3',['-m','http.server','8090'],{cwd:path.join(ROOT,'mosu'),stdio:'ignore'});
await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage']});
const ctx=await b.newContext({acceptDownloads:true}); const p=await ctx.newPage();
p.on('pageerror',e=>console.log('EROARE PAGINĂ:',String(e)));
p.on('console',m=>console.log('pagina:',m.text().slice(0,300)));
const asteptate=[]; p.on('download',d=>asteptate.push(d.saveAs(path.join(OUT,d.suggestedFilename())).then(()=>console.log('salvat',d.suggestedFilename()))));
await p.goto('http://localhost:8090/index.html'); await p.waitForTimeout(2500);
const t0=Date.now(); let clipuri;
try{ clipuri=await p.evaluate(o=>window.__robot.ruleaza(o),{key:KEY,n:N,avoid:folosite,feed}); }
catch(e){ console.error('Clipurile n-au ieșit:',e.message); await b.close(); srv.kill(); process.exit(1); }
await p.waitForTimeout(3000); await Promise.all(asteptate);
const data=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Bucharest'});
fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify({data,clipuri},null,1));
for(const c of clipuri) folosite.push(c.stire);
fs.writeFileSync(folFile,JSON.stringify(folosite.slice(-200),null,1));
console.log('Gata în',Math.round((Date.now()-t0)/60000),'min:',clipuri.map(c=>c.stire).join(' / '));
await b.close(); srv.kill();
