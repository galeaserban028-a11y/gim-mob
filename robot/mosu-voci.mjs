// Face câte o mostră pentru fiecare voce, ca să alegi vocea lui Moșu'
import fs from 'fs'; import { execFileSync } from 'child_process';
const KEY=(process.env.GEMINI_KEY||'').trim(); if(!KEY){console.log('Lipsește GEMINI_KEY');process.exit(1)}
const VOCI=['Charon','Algenib','Orus','Iapetus','Enceladus','Fenrir','Alnilam','Schedar','Gacrux','Rasalgethi','Sadaltager','Umbriel'];
const TEXT="Ianuarie 2027. Statul îngheață salariile bugetarilor. Fără prime, fără angajări. Dar povestea reală e mult mai ciudată. Stați să vă explic pe înțeles, că nu-i chiar așa de greu.";
const PROMPT='Citește în limba română ca un povestitor carismatic de documentar, NU ca un robot: voce caldă și sigură, ritm alert dar clar, intonație naturală și captivantă, mici pauze de suspans înainte de cifre și de cuvintele importante:\n';
fs.mkdirSync('out-voci',{recursive:true});const ok=[];
for(const [i,v] of VOCI.entries()){
  for(const model of ['gemini-3.1-flash-tts-preview','gemini-2.5-flash-preview-tts']){
    try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({contents:[{parts:[{text:PROMPT+TEXT}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:v}}}}})});
      const j=await r.json();const p=(j.candidates?.[0]?.content?.parts||[]).find(x=>x.inlineData);if(!p){console.log(v,model,r.status,JSON.stringify(j).slice(0,200));continue}
      const rate=(String(p.inlineData.mimeType).match(/rate=(\d+)/)||[0,24000])[1];fs.writeFileSync('/tmp/v.pcm',Buffer.from(p.inlineData.data,'base64'));
      const name=`out-voci/Voce ${String(i+1).padStart(2,'0')} - ${v}.mp3`;execFileSync('ffmpeg',['-y','-loglevel','error','-f','s16le','-ar',rate,'-ac','1','-i','/tmp/v.pcm','-af','loudnorm=I=-16:TP=-2','-b:a','128k',name]);
      ok.push(v);console.log('gata',v);break}catch(e){console.log(v,e.message)}}
  await new Promise(r=>setTimeout(r,7000))}
console.log('Voci:',ok.length,ok.join(', '));
