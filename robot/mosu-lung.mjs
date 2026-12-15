// Lipește capitolele videourilor lungi (zi / săptămână) într-un MP4 și scrie descrierea cu capitole
import fs from 'fs'; import { execFileSync } from 'child_process';
const O='out-mosu', f=O+'/info.json', info=JSON.parse(fs.readFileSync(f,'utf8'));
const dur=x=>parseFloat(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',x]).toString())||0;
const mmss=t=>{t=Math.floor(t);const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=String(t%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+s:m+':'+s};
for(const [key,pref] of [['lung','zi'],['saptamana','sapt']]){
  const L=info[key]; if(!L||!L.capitole||!L.capitole.length) continue;
  const parts=[], marks=[]; let t=0;
  for(const c of L.capitole){ let src=O+'/'+c.file; const mp=src.replace(/\.webm$/,'.mp4'); if(!fs.existsSync(src)&&fs.existsSync(mp)) src=mp; if(!fs.existsSync(src)) continue;
    if(src!==mp) execFileSync('ffmpeg',['-y','-loglevel','error','-i',src,'-vf','scale=1920:1080,fps=30','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-ar','48000','-ac','2',mp]);
    if(src!==mp) fs.rmSync(src); marks.push(mmss(t)+' '+(c.nr===0?'Intro':c.titlu)); t+=dur(mp); parts.push(mp.split('/').pop()); }
  if(parts.length<2){ info[key]=null; continue; }
  fs.writeFileSync(O+'/'+pref+'-list.txt',parts.map(p=>"file '"+p+"'").join('\n'));
  execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',O+'/'+pref+'-list.txt','-c','copy','-movflags','+faststart',O+'/'+pref+'.mp4']);
  for(const p of parts) fs.rmSync(O+'/'+p);
  const surse=[...new Map(L.capitole.flatMap(c=>c.surse||[]).filter(s=>s&&s.name).map(s=>[s.name+(s.url||''),s])).values()].slice(0,12);
  L.durata=Math.round(t);
  L.descriere=(L.descriere||'')+'\n\nCapitole:\n'+marks.join('\n')+(surse.length?'\n\nSurse:\n'+surse.map(s=>'• '+s.name+(s.url&&/^https:\/\//.test(s.url)?' — '+s.url:'')).join('\n'):'')+'\n\nMoșu\' este un personaj creat cu AI. Videoul explică știri publicate de presa română.\n\n'+String(L.taguri||'').split(',').slice(0,5).map(x=>'#'+x.trim().replace(/\s+/g,'')).filter(x=>x.length>1).join(' ');
  L.fisier=pref+'.mp4'; L.thumbFisier=fs.existsSync(O+'/'+pref+'-thumb.png')?pref+'-thumb.png':null; L.thumbs=[pref+'-thumb.png',pref+'-thumb-2.png',pref+'-thumb-3.png'].filter(x=>fs.existsSync(O+'/'+x));
  console.log(key,':',parts.length,'părți,',mmss(t));
}
fs.writeFileSync(f,JSON.stringify(info,null,1));
