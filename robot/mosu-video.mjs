// Legătura dintre pagină și server: cadrele vin una câte una (30 pe secundă, fără sacadări),
// iar vocea e ascultată de Whisper ca subtitrarea să fie exact pe cuvinte.
import fs from 'fs'; import path from 'path'; import { spawn, execFileSync } from 'child_process';
export async function attachVideo(page, OUT){
  let ff=null, tmp=null, done=null, n=0;
  await page.exposeFunction('__vStart', async (wav64)=>{
    tmp=path.join(OUT,'_tmp_'+Date.now()); fs.writeFileSync(tmp+'.wav', Buffer.from(wav64,'base64')); n=0;
    ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',tmp+'.wav',
      '-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-r','30','-c:a','aac','-b:a','160k','-ar','48000','-shortest','-movflags','+faststart',tmp+'.mp4'],{stdio:['pipe','inherit','inherit']});
    done=new Promise(r=>ff.on('close',r)); return true; });
  await page.exposeFunction('__vFrame', async (d)=>{
    const buf=Buffer.from(d.slice(d.indexOf(',')+1),'base64'); n++;
    if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r)); return true; });
  await page.exposeFunction('__vEnd', async ()=>{ ff.stdin.end(); await done; fs.rmSync(tmp+'.wav',{force:true}); console.log('Video:',n,'cadre'); return true; });
  await page.exposeFunction('__vSave', async (name)=>{
    const dst=path.join(OUT, name.replace(/\.(webm|mp4)$/,'')+'.mp4'); fs.renameSync(tmp+'.mp4', dst); return true; });
  let whisperOk=true;
  await page.exposeFunction('__align', async (wav64, text)=>{
    if(!whisperOk) return null;
    const f=path.join(OUT,'_voce_'+Date.now()+'.wav'); fs.writeFileSync(f, Buffer.from(wav64,'base64'));
    try{ const out=execFileSync('python3',['robot/aliniere.py',f],{input:text,maxBuffer:64*1024*1024,timeout:15*60*1000}).toString();
      return JSON.parse(out); }
    catch(e){ console.log('Whisper:',String(e.message).slice(0,300)); whisperOk=false; return null; }
    finally{ fs.rmSync(f,{force:true}); } });
  // vocea reală a reporterilor (OpenVoice); null = rămâne vocea AI
  let vcOk=true;
  await page.exposeFunction('__vc', async (wav64, who, src)=>{
    if(!vcOk||!(process.env[String(who).toUpperCase()+'_VOCE']||(process.env.VOCE_CHEIE&&fs.existsSync('robot/voci/'+who+'.opus.enc')))) return null;
    const f=path.join(OUT,'_vc_'+Date.now()), fi=f+'_in.wav', fo=f+'_out.wav'; fs.writeFileSync(fi, Buffer.from(wav64,'base64'));
    try{ execFileSync('python3',['robot/voce.py',fi,who,fo,src||'sursa'],{timeout:10*60*1000,stdio:['ignore','ignore','pipe']}); return fs.readFileSync(fo).toString('base64'); }
    catch(e){ console.log('Voce reală ('+who+') indisponibilă:',String(e.stderr||e.message).slice(-300)); if(e.status!==3) vcOk=false; return null; }
    finally{ fs.rmSync(fi,{force:true}); fs.rmSync(fo,{force:true}); } });
}
