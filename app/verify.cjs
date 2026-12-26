'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const M=require('./model.js'),V=require('./video.js'),reader=require('../input/reader.cjs'),input=require('../input/source.js');
const get=(file,enc='utf8')=>fs.readFileSync(path.join(__dirname,'..',file),enc);
const raw=get('input/cards.csv'),scan=reader.readCards(raw),m=M.build(M.initial());
assert.deepEqual(scan,input);
assert.deepEqual(scan.events,m.records);
assert.equal(M.csv(m).replaceAll('\r',''),get('input/run.csv').replaceAll('\r',''));
assert.equal(m.total,238);
assert.deepEqual(m.records.map(r=>r.holes),[2,4,8,18,22,24,22,22,20,18,20,20,18,12,6,2]);
assert.deepEqual(['C','G','T','W','changes'].map(k=>m.records.reduce((a,b)=>a+b[k],0)),[88,72,40,38,169]);
assert.equal(m.prefix.length,385);
console.log('CARDS PASS | 384 reads | 238 holes | C 88, G 72, T 40, W 38 | 169 changes');
const frames=Array.from({length:432},(_,i)=>M.at(m,i));
const spans=[[0,71],[72,143],[144,287],[288,359],[360,431]];
assert.deepEqual(M.shots.map(s=>[s.start,s.end]),spans);
for(const a of frames){
 const i=a.f;
 assert.equal(a.shot,spans.findIndex(([first,last])=>first<=i&&i<=last));
 assert.equal(M.parseTime(M.clock(i)),i);
 assert.equal(a.cut,i>=311);
 assert.equal(a.pressed,i>=323);
 assert.equal(a.still,i>=416);
 assert.equal(a.read,Array.from({length:16},(_,j)=>76+4*j).filter(f=>i>=f).length);
 assert.equal(a.readHoles,a.read?scan.events[a.read-1].cumulative:0);
 assert.equal(a.woven,scan.events.map(r=>r.feed).join('').slice(0,a.cells).replaceAll('.','').length);
 if(i){
  assert.ok(a.cells>=frames[i-1].cells);
  assert.ok(a.read>=frames[i-1].read);
 }
 if(a.shot===2){
  const row=Math.floor((i-144)/9),col=[0,3,6,10,13,17,20,23,24][(i-144)%9];
  assert.equal(a.side,row%2?-1:1);assert.equal(a.row,row+1);
  assert.equal(a.cells,24*row+col);
  if(i%9===8)assert.equal(a.woven,scan.events[row].cumulative);
 }
 const v=V.time(i+1)-V.time(i);assert.ok(v===41||v===42);
}
assert.equal(V.time(432),18000);
assert.equal(frames.filter(f=>f.still).length,16);
assert.equal(frames[215].woven,122);
assert.equal(frames[287].woven,238);
assert.equal(frames[431].local,56);
assert.equal(M.frame(-5),0);assert.equal(M.frame(432),431);
for(const invalid of ['00:07:24','00:18:00','1:00:00','ss'])assert.equal(M.parseTime(invalid),null);
console.log('TIMELINE PASS | 432 frames | 5 shots | 16 complete rows | 16-frame hold');
const edit=M.patch(m.project,1,0,'T'),altered=M.build(edit);
assert.equal(altered.total,239);assert.equal(m.total,238);
assert.equal(altered.records[1].feed.at(-1),'T');
assert.equal(M.at(altered,160).woven,6);
assert.equal(M.at(altered,161).woven,7);
for(const p of [{serial:'123'},{title:''},{title:'<img>'},{palette:'constructor'},{cards:[]},{version:2}]){
 assert.throws(()=>M.build({...m.project,...p}));
}
assert.throws(()=>M.patch(m.project,1,24,'T'));
assert.throws(()=>reader.readCards(raw.replace('W','Q')));
assert.deepEqual(M.build(JSON.parse(JSON.stringify(edit))),altered);
console.log('EDITOR PASS | asymmetric reverse feed | 8 invalid inputs rejected | JSON round trip');
// Read the movie's box headers and sample tables, independent of an external player.
const b=get('review/loom-18.mp4',null);
const u=i=>b.readUInt32BE(i),name=i=>b.toString('ascii',i,i+4);
function boxes(a,z){
 const parts=[];
 while(a<z){
  const length=u(a),tag=name(a+4);assert.ok(length>=8&&a+length<=z,'invalid box '+tag);
  parts.push({tag,x:a+8,end:a+length});a+=length;
 }
 assert.equal(a,z);return parts;
}
function part(root,tag){
 const list=boxes(root.x,root.end).filter(v=>v.tag===tag);
 assert.equal(list.length,1,'missing or repeated '+tag);return list[0];
}
const file={x:0,end:b.length},moov=part(file,'moov'),mdat=part(file,'mdat');
assert.ok(mdat.end-mdat.x>10000);
const track=part(moov,'trak'),media=part(track,'mdia');
assert.equal(name(part(media,'hdlr').x+8),'vide');
const mdhd=part(media,'mdhd').x;
assert.equal(b[mdhd],0);
const scale=u(mdhd+12),duration=u(mdhd+16);
assert.equal(duration,18*scale);
const stbl=part(part(media,'minf'),'stbl'),stsd=part(stbl,'stsd').x;
assert.equal(name(stsd+12),'avc1');
assert.equal(b.readUInt16BE(stsd+40),1280);assert.equal(b.readUInt16BE(stsd+42),720);
const stts=part(stbl,'stts').x;
assert.equal(u(stts+4),1);assert.equal(u(stts+8),432);assert.equal(u(stts+12)*24,scale);
const stsz=part(stbl,'stsz').x;assert.equal(u(stsz+8),432);
let payload=0;
for(let j=0;j<432;j++){const size=u(stsz+4)||u(stsz+12+j*4);assert.ok(size>0);payload+=size}
assert.equal(payload,mdat.end-mdat.x);
console.log('MOVIE PASS | AVC, one video track, 1280 x 720, 432 samples, 24 fps, 18 s');
console.log('RESULT PASS | 5 shots | 432 frames | 238 holes | 16 held frames | silent AVC 1280x720');
