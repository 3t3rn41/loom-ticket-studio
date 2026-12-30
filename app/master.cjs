/* Optional: an offline, lossless-to-AVC path. Install Playwright & Chromium
 * separately and put an FFmpeg with libx264 on PATH. The interactive editor
 * and WebM export themselves have no dependencies. Existing films are kept. */
'use strict';
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs');
const {once}=require('node:events'),{spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
async function master(target,frames){
  if(!target||!target.endsWith('.mp4')||fs.existsSync(target))throw Error('Specify a new .mp4 file');
  if(frames)fs.mkdirSync(frames,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.PW_BROWSER||undefined});
  const cmd=process.env.LOCAL_FFMPEG||'ffmpeg';
  const ff=spawn(cmd,['-hide_banner','-loglevel','error','-n','-f','image2pipe','-vcodec','png','-framerate','24','-i','pipe:0',
   '-an','-map_metadata','-1','-threads','3','-c:v','libx264','-pix_fmt','yuv420p','-preset','slow','-crf','14','-movflags','+faststart',target],
   {stdio:['pipe','ignore','inherit'],windowsHide:true});
  const done=once(ff,'exit');let failure;
  ff.stdin.on('error',err=>{failure=err});
  try{
    const p=await browser.newPage({viewport:{width:1366,height:860},offline:true});
    p.on('pageerror',err=>{failure=err});
    await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
    await p.evaluate(()=>document.fonts.ready);
    for(let n=0;n<432;n++){
      if(failure)throw failure;
      const png=await p.evaluate(n=>{
        const scrub=document.getElementById('scrub');scrub.value=n;scrub.dispatchEvent(new Event('input'));
        if(LoomReview.state().f!==n)throw Error('frame mismatch '+n);
        return document.getElementById('film').toDataURL().split(',')[1];
      },n);
      const buffer=Buffer.from(png,'base64');
      if(frames)fs.writeFileSync(path.join(frames,String(n).padStart(3,'0')+'.png'),buffer);
      if(!ff.stdin.write(buffer))await once(ff.stdin,'drain');
      if((n+1)%72===0)console.log('frames',n+1);
    }
    ff.stdin.end();
    const [status]=await done;
    if(status!==0)throw Error('ffmpeg '+status);
    console.log('RESULT PASS',browser.version(),fs.statSync(target).size);
  }finally{ff.stdin.destroy();await browser.close()}
}
if(require.main===module)master(process.argv[2],process.argv[3]).catch(e=>{console.error(e);process.exitCode=1});
module.exports=master;
