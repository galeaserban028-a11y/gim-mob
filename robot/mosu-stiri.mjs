// Actualizează mosu/zile/stiri.json (lista de știri pentru butonul „Fă clipul acum”)
import fs from 'fs';
import { stiri } from './mosu-stiri-lib.mjs';
const feed=await stiri();
if(feed.length<5){console.log('Prea puține știri, nu actualizez.');process.exit(0);}
fs.mkdirSync('mosu/zile',{recursive:true});
fs.writeFileSync('mosu/zile/stiri.json',JSON.stringify({data:new Date().toISOString(),items:feed.map(x=>({...x,text:(x.text||'').slice(0,1500)}))},null,0));
console.log('Scris',feed.length,'știri');
