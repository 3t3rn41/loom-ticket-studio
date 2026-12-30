(function(M,A,F,V){
'use strict';
const $=id=>document.getElementById(id),set=(id,v)=>$(id).textContent=v;
const pressed=(el,b)=>el.setAttribute('aria-pressed',String(b));
const ctx=$('film').getContext('2d',{alpha:false});
const undo=[],redo=[],thumbs=[];
const shots=M.shots;
let data=M.build(M.initial()),s,frame=0,playing=false,clip=false,loop=true,job=0;
let tip=0,exportJob=null,selected='C',cx=0,cy=0;
function notice(text){
 clearTimeout(tip);set('notice',text);$('notice').hidden=false;tip=setTimeout(()=>$('notice').hidden=true,3400);
}
document.addEventListener('pointerdown',()=>{$('notice').hidden=true},{capture:true});
function save(blob,name){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2500);
}
function render(value){
 frame=M.frame(value);s=F.draw(ctx,data,frame);
 $('scrub').value=frame;$('scrub').style.setProperty('--pos',frame/431*100+'%');
 if(document.activeElement!==$('clock'))$('clock').value=M.clock(frame);
 if(document.activeElement!==$('frame'))$('frame').value=frame;
 const shot=shots[s.shot];
 set('cue',shot.cue);
 for(const marker of document.querySelectorAll('[data-mark]'))pressed(marker,+marker.dataset.mark===frame);
 set('current',M.pad(s.shot+1)+'　'+shot.name);
 set('phase',M.pad(s.phase+1,3)+' / '+M.pad(shot.end-shot.start+1,3));
 set('read',M.pad(s.read));set('woven',M.pad(s.woven,3));set('holes',M.pad(data.total,3));
 set('live',[
  '底稿 24 列 × 16 行，四种纱线。',
  '累计读入 '+s.readHoles+' 孔，共 '+data.total+' 孔。',
  '第 '+M.pad(s.row)+' 行，'+(s.side>0?'从左向右':'从右向左')+'，已过 '+s.cells+' 格。',
  s.pressed?'压印完成，票号 '+data.project.serial+'。':s.cut?'已裁切，等待落印。':'票面进入裁切台。',
  s.still?'定版静止，票号 '+data.project.serial+'。':'成票入画，等待定版。'
 ][s.shot]);
 thumbs.forEach(({b},i)=>pressed(b,s.shot===i));
 $('rows').querySelectorAll('button').forEach((b,i)=>pressed(b,s.shot===1?s.read===i+1:s.shot===2&&s.row===i+1));
 $('prev').disabled=frame===0;$('next').disabled=frame===431;
 $('film').setAttribute('aria-label',shot.name+'，第 '+frame+' 帧');
}
function stop(){
 playing=false;cancelAnimationFrame(job);$('play').textContent='▶';$('play').setAttribute('aria-label','播放');
}
function seek(n){stop();render(n)}
for(const marker of document.querySelectorAll('[data-mark]'))marker.onclick=()=>seek(+marker.dataset.mark);
$('scanCell').onclick=()=>seek(76+4*cy);
$('weaveCell').onclick=()=>{
 const cell=cy*24+(cy%2?24-cx:cx+1);
 let at=144+9*cy;
 while(at<287&&M.at(data,at).cells<cell)at++;
 seek(at);
};
function start(){
 if(playing)stop();
 const [a,b]=clip?[shots[s.shot].start,shots[s.shot].end]:[0,431];
 if(frame===b)render(a);
 const x=frame,now=performance.now(),speed=+$('speed').value;
 playing=true;set('play','Ⅱ');$('play').setAttribute('aria-label','暂停');
 function tick(t){
  if(!playing)return;
  let k=x+Math.floor(Math.max(t-now,0)*24*speed/1000);
  if(k>b){
   if(!loop){stop();render(b);return}
   k=a+(k-a)%(b-a+1);
  }
  if(k!==frame)render(k);job=requestAnimationFrame(tick);
 }
 job=requestAnimationFrame(tick);
}
$('play').onclick=$('film').onclick=()=>playing?stop():start();
$('prev').onclick=()=>seek(frame-1);$('next').onclick=()=>seek(frame+1);
$('scrub').oninput=e=>seek(+e.target.value);
$('loop').onclick=()=>{loop=!loop;pressed($('loop'),loop)};
$('clip').onclick=()=>{clip=!clip;pressed($('clip'),clip);if(playing)start()};
$('speed').onchange=()=>{if(playing)start()};
for(const id of ['clock','frame']){
 $(id).onfocus=stop;
 $(id).onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
 $(id).onchange=e=>{
  const v=e.target.value,n=id==='clock'?M.parseTime(v):v===''?null:M.frame(+v);
  if(n===null)notice('时间码格式为 00:秒:帧，最大 00:17:23。');
  seek(n===null?frame:n);$(id).value=id==='clock'?M.clock(frame):frame;
 };
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('keydown',e=>{
 if($('dialog').open||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,select,textarea,#card'))return;
 if(e.key==='ArrowLeft')seek(frame-1);
 else if(e.key==='ArrowRight')seek(frame+1);
 else if(e.key==='Home')seek(0);
 else if(e.key==='End')seek(431);
 else if(/^[1-5]$/.test(e.key))seek(shots[+e.key-1].start);
 else if(e.code==='Space'&&!e.target.matches('button'))$('play').click();
 else return;e.preventDefault();
});
function addButton(parent,title,cb){
 const b=document.createElement('button');b.textContent=title;b.onclick=cb;$(parent).append(b);return b;
}
for(const [i,shot] of shots.entries()){
 const b=addButton('shots','',()=>seek(shot.start));
 b.id='shot'+i;
 b.innerHTML='<canvas width="320" height="180"></canvas><strong>'+M.pad(i+1)+' '+shot.name+'</strong><small>'+M.pad(shot.start,3)+'–'+M.pad(shot.end,3)+'</small>';
 thumbs.push({b,canvas:b.querySelector('canvas'),sample:[16,108,267,325,416][i]});
}
function preview(){
 const small=document.createElement('canvas');small.width=1280;small.height=720;
 const x=small.getContext('2d',{alpha:false});
 for(const {sample,canvas} of thumbs){
  F.draw(x,data,sample);canvas.getContext('2d').drawImage(small,0,0,canvas.width,canvas.height);
 }
 const y=$('ticket').getContext('2d');
 y.clearRect(0,0,580,288);y.save();y.translate(290,144);y.scale(.58,.58);A(y,data).ticket();y.restore();
}
function paintGrid(){
 const g=$('card').getContext('2d');
 for(let y=0;y<16;y++)for(let x=0;x<24;x++){
  const k=data.project.cards[y][x];
  g.fillStyle=k==='.'?data.colors.mid:data.colors[k];g.fillRect(x*28+1,y*28+1,26,26);
 }
 g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(cx*28+2,cy*28+2,24,24);
 set('cursor','行 '+M.pad(cy+1)+'　列 '+M.pad(cx+1)+'　当前格 '+(data.project.cards[cy][cx]==='.'?'底色':data.project.cards[cy][cx]));
 for(const b of $('inks').children){
  const key=b.dataset.ink;
  b.firstChild.style.background=key==='.'?data.colors.mid:data.colors[key];
  pressed(b,key===selected);
 }
}
function refresh(){
 $('undo').disabled=undo.length===0;$('redo').disabled=redo.length===0;
 $('title').value=data.project.title;$('serial').value=data.project.serial;
 for(const b of $('palettes').children)pressed(b,b.dataset.palette===data.project.palette);
 $('rows').innerHTML='<div class="labels"><span>行</span><span>方向</span><span>孔</span><span>换</span><span>累计</span></div>';
 for(const r of data.records){
  const b=addButton('rows','',()=>seek(143+9*r.row));b.dataset.row=r.row;
  b.innerHTML=[M.pad(r.row),r.direction==='LR'?'→':'←',r.holes,r.changes,r.cumulative].map(v=>'<span>'+v+'</span>').join('');
 }
 paintGrid();preview();render(frame);
}
function commit(p){
 const next=M.build(p);
 if(JSON.stringify(next.project)===JSON.stringify(data.project))return;
 stop();undo.push(data.project);if(undo.length>80)undo.shift();
 redo.length=0;data=next;refresh();
}
function history(from,to){
 if(!from.length)return;
 stop();to.push(data.project);data=M.build(from.pop());refresh();
}
$('undo').onclick=()=>history(undo,redo);$('redo').onclick=()=>history(redo,undo);
$('reset').onclick=()=>{commit(M.initial());$('title').value=data.project.title;$('serial').value=data.project.serial};
$('apply').onclick=()=>{
 try{commit({...data.project,title:$('title').value,serial:$('serial').value});notice('票面文字已应用。')}
 catch(e){notice(e.message)}
};
for(const id of ['title','serial'])$(id).onkeydown=e=>{if(e.key==='Enter')$('apply').click()};
for(const [key,p] of Object.entries(M.palettes)){
 const b=addButton('palettes',p.name,()=>commit({...data.project,palette:key}));
 b.dataset.palette=key;b.className='palette';
 b.innerHTML+='<span>'+[p.C,p.G,p.T,p.W].map(v=>'<i style="background:'+v+'"></i>').join('')+'</span>';
}
for(const b of $('tabs').children)b.onclick=()=>{
 for(const e of $('tabs').children){pressed(e,e===b);$(e.dataset.tab).hidden=e!==b}
};
for(const key of 'CGTW.'){
 const b=addButton('inks','',()=>{selected=key;paintGrid()});
 b.dataset.ink=key;b.innerHTML='<i></i>'+(key==='.'?'底色':key);
}
function mark(){
 let next=M.patch(data.project,cy,cx,selected);
 if($('mirror').checked)next=M.patch(next,cy,23-cx,selected);
 commit(next);paintGrid();
}
$('card').onclick=e=>{
 const a=e.target.getBoundingClientRect();
 cx=M.clip(Math.floor(24*(e.clientX-a.left)/a.width),0,23);
 cy=M.clip(Math.floor(16*(e.clientY-a.top)/a.height),0,15);mark();
};
$('card').onkeydown=e=>{
 if(e.key==='ArrowLeft')cx=Math.max(0,cx-1);
 else if(e.key==='ArrowRight')cx=Math.min(23,cx+1);
 else if(e.key==='ArrowUp')cy=Math.max(0,cy-1);
 else if(e.key==='ArrowDown')cy=Math.min(15,cy+1);
 else if(e.key===' ')mark();else return;
 paintGrid();e.preventDefault();
};
$('patternEnd').onclick=()=>{seek(416);$('film').scrollIntoView({block:'center'})};
$('csv').onclick=()=>save(new Blob([M.csv(data)],{type:'text/csv;charset=utf-8'}),'loom-'+data.project.serial+'-rows.csv');
const modal=$('dialog');
function show(title,body){stop();set('heading',title);$('body').innerHTML=body;modal.showModal()}
$('close').onclick=()=>{if(!exportJob)modal.close()};
modal.oncancel=e=>{if(exportJob){e.preventDefault();exportJob.abort()}};
$('help').onclick=()=>show('操作说明',`
<h3>审片</h3><p>点画面或播放键启停。拖动时间轴，点分镜，或输入 0 至 431 的帧号后按 Enter。时间码用分、秒、帧，末格为 00:17:23。仅本镜会在当前镜头内播放。</p>
<h3>换版</h3><p>先应用文字，再改线色和纹卡。初始版只恢复设计，可撤销。读数页可导出逐行记录。使用工程按钮下载当前设计，下次可重新载入。</p>
<h3>输出</h3><p>单帧 PNG 与整片均为 1280 × 720。网页逐帧输出 VP8 WebM，时长始终 18 秒。请保持页面可见。工程随附原版 H.264 短片。</p>
<div class="actions"><button id="sample">查看原版短片</button></div>`);
$('body').addEventListener('click',e=>{if(e.target.id==='sample')window.open('../review/loom-18.mp4','_blank','noopener')});
$('project').onclick=()=>{
 show('换版工程',`<p>保存已应用的券名、券号、配色及 384 格纹卡。导入后保持当前帧。上一个设计可用撤销找回。</p><div class="actions"><button class="hot" id="saveProject">保存工程</button><button id="loadProject">读取文件</button></div>`);
 $('saveProject').onclick=()=>{save(new Blob([JSON.stringify(data.project,null,2)+'\n'],{type:'application/json'}),'night-loom-'+data.project.serial+'.json');modal.close()};
 $('loadProject').onclick=()=>{modal.close();$('file').click()};
};
$('file').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>8192)throw Error('工程文件过大');
  const next=JSON.parse(await file.text());commit(next);notice('工程已读入。');
 }catch(e){notice(e instanceof SyntaxError?'读取失败，需有效的 JSON 工程。':'读取失败，'+e.message)}
};
$('png').onclick=()=>{
 stop();const base='loom-'+data.project.serial+'-f'+M.pad(frame,3)+'.png';
 $('film').toBlob(b=>{if(b)save(b,base);else notice('图片保存失败')},'image/png');
};
$('movie').onclick=async()=>{
 if(exportJob)return;
 show('导出整片',`<p>静音 WebM · VP8 · 1280 × 720 · 24 fps</p><progress id="progress" max="432" value="0"></progress><p id="exportStatus" role="status">准备编码</p><div class="actions"><button id="cancel">取消</button></div>`);
 const ctl=new AbortController();exportJob=ctl;$('close').disabled=true;
 $('cancel').onclick=()=>ctl.abort();
 try{
  const blob=await V.render(data,F.draw,n=>{$('progress').value=n;set('exportStatus','正在导出 '+n+' / 432 帧')},ctl.signal);
  save(blob,'loom-'+data.project.serial+'-18s.webm');set('exportStatus','已生成 432 帧，请查看下载列表。');
 }catch(e){set('exportStatus',e.message)}
 finally{$('cancel').hidden=true;$('close').disabled=false;exportJob=null}
};
window.LoomReview=Object.freeze({state:()=>({...s}),project:()=>M.validate(data.project),playing:()=>playing});
refresh();
})(Loom,LoomArt,Film,FilmVideo);
