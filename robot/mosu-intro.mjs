// Face clipul de prezentare al lui Moșu' din mosu/intro.json
import { chromium } from 'playwright-core';
import { attachVideo } from './mosu-video.mjs';
import fs from 'fs'; import path from 'path'; import { spawn, execFileSync } from 'child_process';
const ROOT=process.cwd(), OUT=path.join(ROOT,'out-intro'); fs.mkdirSync(OUT,{recursive:true});
const KEY=(process.env.GEMINI_KEY||'').trim(); if(!KEY){ console.log('Lipsește GEMINI_KEY'); process.exit(1); }
const srv=spawn('python3',['-m','http.server','8091'],{cwd:path.join(ROOT,'mosu'),stdio:'ignore'});
await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
const p=await (await b.newContext({acceptDownloads:true})).newPage();
await attachVideo(p,OUT);
p.on('pageerror',e=>console.log('EROARE PAGINĂ:',String(e))); p.on('console',m=>console.log('pagina:',m.text().slice(0,300)));
const ast=[]; p.on('download',d=>ast.push(d.saveAs(path.join(OUT,d.suggestedFilename()))));
await p.goto('http://localhost:8091/index.html'); await p.waitForTimeout(2500);
const r=await p.evaluate(o=>window.__robot.prezentare(o),{key:KEY}); await p.waitForTimeout(3000); await Promise.all(ast);
await b.close(); srv.kill();
if(!fs.existsSync(OUT+'/mosu-prezentare.mp4')&&fs.existsSync(OUT+'/prezentare.mp4'))fs.renameSync(OUT+'/prezentare.mp4',OUT+'/mosu-prezentare.mp4');
if(fs.existsSync(OUT+'/prezentare.webm'))execFileSync('ffmpeg',['-y','-loglevel','error','-i',OUT+'/prezentare.webm','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-ar','48000','-movflags','+faststart',OUT+'/mosu-prezentare.mp4']);
fs.writeFileSync(OUT+'/info.json',JSON.stringify(r,null,1)); console.log('Gata:',r.durata,'s');
