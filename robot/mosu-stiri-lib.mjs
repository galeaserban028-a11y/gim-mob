// Cele mai importante știri ale zilei (orice domeniu) din fluxurile publice (RSS) + textul articolelor
// ---- Știrile zilei din fluxurile publice (RSS) ----
const FLUXURI=[
 ['Digi24','https://www.digi24.ro/rss'],['HotNews','https://hotnews.ro/feed'],['G4Media','https://www.g4media.ro/feed'],
 ['Știrile ProTV','https://rss.stirileprotv.ro/'],['Agerpres','https://www.agerpres.ro/rss'],['Mediafax','https://www.mediafax.ro/rss'],
 ['Libertatea','https://www.libertatea.ro/feed'],['Adevărul','https://adevarul.ro/rss'],['Europa Liberă','https://romania.europalibera.org/api/zpqomeqmqo'],
 ['Google News','https://news.google.com/rss?hl=ro&gl=RO&ceid=RO:ro']];
const POLITIC_VECHI=/guvern|parlament|senat|camer[ae]|ministr|premier|pre[șs]edint|cotroceni|psd|pnl|aur\b|usr|udmr|sos rom|mo[țt]iun|buget|tax|impozit|pensi|salari|tva|lege|ordonan|coali[țt]i|alegeri|bolojan|niculescu|grindeanu|simion|nicușor|nicusor|deficit|ccr|dna|justi[țt]i/i;
const FARA=/horoscop|zodi[ai]|re[țt]et[aăe]|bancul|loto|oferte?\b|reduceri|black friday|promo[țt]i|advertorial|publicitate|cod de reducere|test de inteligen|ghicitoare|meniul zilei|ce mănânci/i;
const dez=t=>String(t||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#0?39;|&apos;/g,"'").replace(/&#8222;|&bdquo;/g,'„').replace(/&#8221;|&rdquo;/g,'”').replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n)).replace(/\s+/g,' ').trim();
const tag=(x,t)=>{const m=x.match(new RegExp('<'+t+'[^>]*>([\\s\\S]*?)</'+t+'>','i'));return m?dez(m[1]):''};
async function ia(url,ms=15000){const c=new AbortController();const tm=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url,{signal:c.signal,headers:{'User-Agent':'Mozilla/5.0 (MosuExplica robot)','Accept-Language':'ro'}});return r.ok?await r.text():''}catch(e){return ''}finally{clearTimeout(tm)}}
export async function stiri(){
  const acum=Date.now(),items=[],vazute=new Set();
  for(const[sursa,url] of FLUXURI){const xml=await ia(url);const its=xml.match(/<item[\s\S]*?<\/item>|<entry[\s\S]*?<\/entry>/g)||[];let n=0;
    for(const it of its){let titlu=tag(it,'title'),link=tag(it,'link')||((it.match(/<link[^>]*href="([^"]+)"/)||[])[1]||''),rez=tag(it,'description')||tag(it,'summary'),dt=tag(it,'pubDate')||tag(it,'updated')||tag(it,'dc:date');
      let src=sursa;if(sursa==='Google News'){const m=titlu.match(/^(.*) - ([^-]+)$/);if(m){titlu=m[1];src=m[2].trim()}rez=''}
      const t=Date.parse(dt);if(dt&&!isNaN(t)&&acum-t>30*3600e3)continue;
      const k=titlu.toLowerCase().replace(/[^a-zăâîșț0-9]/g,'').slice(0,60);if(!titlu||vazute.has(k)||FARA.test(titlu+' '+rez))continue;vazute.add(k);
      items.push({titlu,sursa:src,link,rezumat:rez.slice(0,400),data:isNaN(t)?'':new Date(t).toLocaleString('ro-RO',{timeZone:'Europe/Bucharest'})});n++}
    console.log('flux',sursa,its.length,'articole,',n,'bune')}
  const top=items.slice(0,100);
  await Promise.all(top.map(async x=>{if(!/^https?:\/\//.test(x.link)||/news\.google\.com/.test(x.link))return;const h=await ia(x.link,12000);
    const ps=(h.match(/<p[^>]*>[\s\S]*?<\/p>/g)||[]).map(dez).filter(p=>p.length>60&&!/cookie|abonea|newsletter|publicitate|copyright/i.test(p));x.text=ps.join(' ').slice(0,3000)}));
  console.log('Știri găsite:',top.length,'— cu text:',top.filter(x=>x.text&&x.text.length>300).length);
  return top}
