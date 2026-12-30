/* Optional Playwright exercise. Run from the project folder after installing Playwright
   and its Chromium. PW_BROWSER may name a compatible executable on this machine.
   All page loads are offline. Downloads are checked in the temporary browser profile. */
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'..')
async function inspect(file,widths,height,exercise,options={}){
  const browser=await chromium.launch({headless:true,executablePath:process.env.PW_BROWSER||undefined,args:['--disable-background-networking']})
  try{
    console.log('Chromium',browser.version())
    for(const width of widths){
      const ctx=await browser.newContext({viewport:{width,height},acceptDownloads:true,offline:true,hasTouch:true,...options})
      const p=await ctx.newPage(),errors=[]
      p.setDefaultTimeout(45000)
      p.on('pageerror',err=>errors.push(err.message))
      p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
      const click=sel=>p.locator(sel).click(),text=sel=>p.locator(sel).innerText(),fill=(sel,value)=>p.locator(sel).fill(value)
      async function fits(){
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('dialog[open]')].every(el=>el.scrollWidth<=el.clientWidth+1)),'layout '+width)
      }
      await p.goto(pathToFileURL(path.join(root,file)).href)
      await exercise({p,width,click,text,fill,fits})
      await fits()
      assert.deepEqual(errors,[])
      await ctx.close()
      console.log('offline window',width,height,'PASS')
    }
    console.log('BROWSER PASS',file)
  }finally{await browser.close()}
}

const windows=process.argv.includes('--all')?[1366,390,320,1024]:[1366,390]
inspect('app/index.html',windows,860,async({p,width,click,text,fill,fits})=>{
 const state=()=>p.evaluate(()=>LoomReview.state()),project=()=>p.evaluate(()=>LoomReview.project());
 const change=async(s,t)=>{await fill(s,String(t));await p.locator(s).press('Enter')};
 const frame=async f=>{await change('#frame',f);assert.equal((await state()).f,f)};
 const download=async s=>{
  const [d]=await Promise.all([p.waitForEvent('download'),click(s)]);
  const buf=fs.readFileSync(await d.path());return buf;
 };
 const input=async data=>{
  await click('#project');const event=p.waitForEvent('filechooser');await click('#loadProject');
  await (await event).setFiles({name:'test.json',mimeType:'application/json',buffer:data});
 };
 assert.equal((await state()).f,0);
 assert.equal(await text('#holes'),'238');
 await click('#help');await fits();await click('#close');
 for(const [i,f] of [0,72,144,288,360].entries()){
  await click('#shot'+i);assert.equal((await state()).f,f);
 }
 await click('#prev');assert.equal((await state()).f,359);
 await click('#next');assert.equal((await state()).f,360);
 await change('#clock','00:05:16');assert.equal((await state()).readHoles,238);
 await change('#clock','00:07:24');assert.equal((await state()).f,136);
 await frame(215);assert.equal(await text('#woven'),'122');assert.equal((await state()).cells,192);
 await click('[data-tab=report]');await fits();
 await click('[data-row="16"]');assert.equal((await state()).f,287);assert.equal(await text('#woven'),'238');
 const csv=await download('#csv');
 assert.equal(csv.toString().replaceAll('\r',''),fs.readFileSync(path.join(root,'input/run.csv'),'utf8').replaceAll('\r',''));
 if(width===1366){

  const result=await p.evaluate(()=>{
   function paint(n,grab=true){
    const el=document.getElementById('scrub');el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}));
    const c=document.querySelector('#film').getContext('2d');return grab?c.getImageData(0,0,1280,720).data:null;
   }
   const refs=[23,108,225,331,417].map(k=>[k,paint(k)]);
   const equal=(a,b)=>new Uint32Array(a.buffer).every((v,i)=>v===b[i]);
   const random=refs.reverse().every(([k,v])=>equal(v,new Uint32Array(paint(k).buffer)));
   const hold=paint(416),fixed=Array.from({length:15},(_,i)=>417+i).every(k=>equal(hold,new Uint32Array(paint(k).buffer)));
   return {random,fixed};
  });
  assert.deepEqual(result,{random:true,fixed:true});console.log('RGBA reverse seeks and final hold',result);
  if(process.argv.includes('--pixels')){
  for(const k of [18,108,215,287,345,416]){
   await frame(k);
   const a=await download('#png');
   const b=fs.readFileSync(path.join(__dirname,'stills',String(k).padStart(3,'0')+'.png'));
   const same=a.equals(b)||await p.evaluate(async([a,b])=>{
    const read=async s=>{
     const img=new Image();img.src='data:image/png;base64,'+s;await img.decode();
     const c=new OffscreenCanvas(1280,720),x=c.getContext('2d');x.drawImage(img,0,0);
     return new Uint32Array(x.getImageData(0,0,1280,720).data.buffer);
    };
    const x=await read(a),y=await read(b);return x.every((v,i)=>v===y[i]);
   },[a.toString('base64'),b.toString('base64')]);
   assert.ok(same,'reference frame '+k);
  }
  console.log('Six downloaded PNGs equal export sources');
  }
 }
 await frame(416);const framePNG=await download('#png');
 assert.equal(framePNG.readUInt32BE(16),1280);assert.equal(framePNG.readUInt32BE(20),720);
 await click('[data-tab=design]');
 await fill('#title','山茶小展');await fill('#serial','81');await click('#apply');
 assert.equal((await project()).title,'夜蛾入场券');
 await change('#serial','0081');assert.equal((await project()).serial,'0081');
 await click('[data-palette=lagoon]');assert.equal((await project()).palette,'lagoon');
 await click('[data-tab=pattern]');
 await click('[data-ink=T]');
 const card=p.locator('#card');await card.scrollIntoViewIfNeeded();
 if(width===390)await card.tap({position:{x:5,y:5}});else await card.click({position:{x:5,y:5}});
 assert.equal(await text('#holes'),'239');
 await click('#mirror');await card.focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Space');
 assert.equal(await text('#holes'),'241');
 await click('#undo');assert.equal(await text('#holes'),'239');await click('#redo');assert.equal(await text('#holes'),'241');
 await click('#patternEnd');assert.equal((await state()).f,416);

 await click('#project');await fits();const edit=await download('#saveProject');
 assert.equal(JSON.parse(edit.toString()).title,'山茶小展');
 await click('#reset');assert.equal(await text('#holes'),'238');
 await input(edit);await p.waitForFunction(()=>document.querySelector('#holes').textContent==='241');
 assert.deepEqual(await project(),JSON.parse(edit.toString()));
 await input(Buffer.from('{"version":1}'));await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('读取失败'));
 assert.deepEqual(await project(),JSON.parse(edit.toString()));
 await click('#reset');assert.equal((await project()).title,'夜蛾入场券');
 await frame(70);await click('#clip');await p.locator('#speed').selectOption('2');
 await click('#play');await p.waitForFunction(()=>LoomReview.state().f<55);await click('#play');
 assert.equal((await state()).shot,0);
 await click('#loop');await frame(68);await click('#play');
 await p.waitForFunction(()=>!LoomReview.playing());assert.equal((await state()).f,71);
 await click('#clip');await frame(427);await click('#play');await p.waitForFunction(()=>!LoomReview.playing());
 assert.equal((await state()).f,431);
 if(width===1366||width===390){
  await click('#movie');await fits();await click('#cancel');
  await p.waitForFunction(()=>document.querySelector('#cancel').hidden);
  assert.match(await text('#exportStatus'),/取消/);await click('#close');
 }
 await fits();
},{reducedMotion:'reduce'}).catch(e=>{console.error(e);process.exitCode=1});
