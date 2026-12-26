'use strict';
// Independent punch-card reader. Its counters record events in the real scan.
// Run "node input/reader.cjs" to check; append --write to regenerate both files.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
function readCards(text){
 const lines=text.trim().split(/\r?\n/);
 assert.equal(lines.shift(),'row,pattern');assert.equal(lines.length,16);
 const cards=[],events=[];
 let cumulative=0;
 for(const [y,line] of lines.entries()){
  const [designator,pattern,...rest]=line.split(',');
  assert.equal(Number(designator),y+1);assert.equal(rest.length,0);
  assert.match(pattern,/^[.CGTW]{24}$/);
  cards.push(pattern);
  let active=0,changes=0,last='.',feed='';
  const inventory={C:0,G:0,T:0,W:0};
  for(let k=0;k<24;k++){
   const col=y%2===0?k:23-k,code=pattern[col];
   feed+=code;
   if(code!==last){changes++;last=code}
   if(code!=='.'){active++;inventory[code]++;cumulative++}
  }
  events.push({row:y+1,direction:y%2===0?'LR':'RL',feed,holes:active,...inventory,changes,cumulative});
 }
 return {cards,events};
}
function files(s){
 const cols=['row','direction','feed','holes','C','G','T','W','changes','cumulative'];
 return {
  'run.csv':[cols.join(','),...s.events.map(r=>cols.map(c=>r[c]).join(','))].join('\n')+'\n',
  'source.js':"// Generated from cards.csv by reader.cjs\n(function(g){\n'use strict';\nconst data="+JSON.stringify(s,null,1)+";\nif(typeof module==='object')module.exports=data;else g.LoomInput=data;\n})(globalThis);\n"
 };
}
if(require.main===module){
 const run=readCards(fs.readFileSync(path.join(__dirname,'cards.csv'),'utf8'));
 const write=process.argv[2]==='--write';
 for(const [name,content] of Object.entries(files(run))){
  const file=path.join(__dirname,name);
  if(write)fs.writeFileSync(file,content);
  else assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),content);
 }
 const sum=col=>run.events.reduce((n,e)=>n+e[col],0);
 console.log(write?'WROTE':'READER PASS','16 rows · 384 reads ·',sum('holes'),'holes ·',sum('changes'),'selection changes');
 console.log(['C','G','T','W'].map(c=>c+'='+sum(c)).join(' '));
}
module.exports={readCards,files};
