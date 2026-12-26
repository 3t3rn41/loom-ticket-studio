(function(g){
'use strict';
const input=typeof module==='object'?require('../input/source.js'):g.LoomInput;
const shots=[
 {name:'放线',english:'SPOOL',start:0,end:71,cue:'卷轴转动，线头引出题签。'},
 {name:'读卡',english:'READER',start:72,end:143,cue:'读头依次扫过 16 行纹卡。'},
 {name:'织纹',english:'WEAVE',start:144,end:287,cue:'往复穿梭，每 9 帧织满一行。'},
 {name:'压印',english:'PRESS',start:288,end:359,cue:'裁刀合拢，圆印落在票根上。'},
 {name:'成票',english:'ADMIT',start:360,end:431,cue:'成票落定，末 16 帧静止。'}
];
const palettes={
 persimmon:{name:'朱柿',C:'#ED573B',G:'#F6AF38',T:'#33AD9E',W:'#FFF0C7',paper:'#F9E5B9',ink:'#101D32',mid:'#21405A',shade:'#0A1221'},
 orchid:{name:'兰紫',C:'#B687F9',G:'#FFBF58',T:'#F2698E',W:'#FFF3DD',paper:'#F6E8D2',ink:'#241C39',mid:'#453358',shade:'#110F20'},
 lagoon:{name:'松绿',C:'#22B79F',G:'#F8BC3E',T:'#F57343',W:'#FFF3CC',paper:'#F7E9C8',ink:'#0C3030',mid:'#245950',shade:'#081E24'}
};
const clip=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=t=>(t=clip(t),t*t*(3-2*t));
const ramp=(n,a,b)=>smooth((n-a)/(b-a));
const pad=(n,len=2)=>String(n).padStart(len,'0');
const frame=n=>clip(Math.round(Number(n)||0),0,431);
const clock=n=>'00:'+pad(Math.floor(frame(n)/24))+':'+pad(frame(n)%24);
function parseTime(text){
 const a=/^00:(\d{2}):(\d{2})$/.exec(text);
 if(!a||+a[1]>=18||+a[2]>=24)return null;return a[1]*24+Number(a[2]);
}
const initial=()=>({version:1,title:'夜蛾入场券',serial:'0217',palette:'persimmon',cards:input.cards.slice()});
function validate(p){
 function check(pass,msg){if(!pass)throw Error(msg)}
 check(p&&p.version===1,'需要第 1 版工程');
 check(typeof p.title==='string'&&/^[\u3400-\u9fffA-Za-z0-9]{1,6}$/.test(p.title),'券名限 1 至 6 个汉字、字母或数字');
 check(typeof p.serial==='string'&&/^\d{4}$/.test(p.serial),'请输入四位数字券号');
 check(typeof p.palette==='string'&&Object.hasOwn(palettes,p.palette),'配色名称无效');
 check(Array.isArray(p.cards)&&p.cards.length===16&&p.cards.every(s=>typeof s==='string'&&/^[.CGTW]{24}$/.test(s)),'纹卡必须为 16 行，每行 24 格');
 return {version:1,title:p.title,serial:p.serial,palette:p.palette,cards:p.cards.slice()};
}
function build(source){
 const project=validate(source),records=[],prefix=[0];
 let cumulative=0;
 for(const [index,pattern] of project.cards.entries()){
  // Untouched rows use the actual feed captured by the standalone reader.
  // Edited rows are rescanned locally, then every cumulative count is rebuilt.
  const measured=pattern===input.cards[index]?input.events[index]:null;
  const order=measured?measured.direction:index%2?'RL':'LR';
  const feed=measured?measured.feed:index%2?[...pattern].reverse().join(''):pattern;
  const row={row:index+1,direction:order,feed,holes:0,C:0,G:0,T:0,W:0,changes:0};
  let prev='.';
  for(const c of feed){
   if(c!==prev)row.changes++;
   prev=c;
   if(c!=='.'){row[c]++;row.holes++;cumulative++}
   prefix.push(cumulative);
  }
  row.cumulative=cumulative;
  records.push(row);
 }
 return {project,records,prefix,total:cumulative,colors:palettes[project.palette]};
}
function patch(project,y,x,value){
 if(!Number.isInteger(y)||!Number.isInteger(x)||x<0||x>23||y<0||y>15||!/^[.CGTW]$/.test(value))throw Error('格位或纱色错误');
 const p=validate(project),s=p.cards[y];
 p.cards[y]=s.slice(0,x)+value+s.slice(x+1);
 return p;
}
function at(m,n){
 const f=frame(n),shot=shots.findIndex(s=>f<=s.end),s=shots[shot];
 const phase=f-s.start,read=clip(Math.floor((f-76)/4)+1,0,16);
 const walked=clip(f-143,0,144),row=clip(Math.floor((walked-1)/9),0,15),fraction=smooth((walked-row*9)/9);
 const cells=24*row+Math.floor(24*fraction+.000001);
 const side=row%2?-1:1;
 return {f,shot,phase,still:f>=416,local:Math.min(f,416)-s.start,read,readHoles:m.prefix[read*24],
  cells,woven:m.prefix[cells],row:row+1,fraction,side,shuttle:side===1?fraction:1-fraction,
  pressed:f>=323,cut:f>=311};
}
function csv(m){
 const keys=['row','direction','feed','holes','C','G','T','W','changes','cumulative'];
 return [keys.join(','),...m.records.map(r=>keys.map(k=>r[k]).join(','))].join('\r\n')+'\r\n';
}
const api={shots,palettes,clip,smooth,ramp,pad,frame,clock,parseTime,initial,validate,build,patch,at,csv};
if(typeof module==='object')module.exports=api;else g.Loom=api;
})(globalThis);
