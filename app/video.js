/* Standalone silent WebM writer. The browser's lossy WebP encoder supplies
 * each VP8 key frame. Blocks receive their sample times from frame numbers,
 * independent of wall clock time or the preview's chosen playback rate. */
(function(g){
'use strict';
const COUNT=432,W=1280,H=720,FPS=24;
const bytes=(...a)=>Uint8Array.from(a),str=s=>new TextEncoder().encode(s);
function uint(v,n=1){
 while(v>=256**n)n++;
 const a=new Uint8Array(n);
 for(let i=n-1;i>=0;i--){a[i]=v%256;v=Math.floor(v/256)}
 return a;
}
function size(v){
 let n=1;while(v>=128**n-1)n++;
 const b=uint(v,n);b[0]|=1<<(8-n);return b;
}
const node=(id,...children)=>{
 const n=children.reduce((acc,s)=>acc+(s.size??s.length),0);
 return new Blob([uint(id),size(n),...children]);
};
const num=(id,n,bytes=1)=>node(id,uint(n,bytes)),txt=(id,v)=>node(id,str(v));
function float(v){
 const a=new Uint8Array(8);new DataView(a.buffer).setFloat64(0,v);return a;
}
function frameBytes(b){
 const tag=i=>String.fromCharCode(...b.slice(i,i+4));
 if(tag(0)!=='RIFF'||tag(8)!=='WEBP')throw Error('浏览器需要支持 WebP 图像输出');
 const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 for(let i=12;i+8<=b.length;){
  const n=v.getUint32(i+4,true),p=i+8;
  if(tag(i)==='VP8 '){
   if(p+n>b.length||n<10||(b[p]&1)||b[p+3]!==157||b[p+4]!==1||b[p+5]!==42||
     (v.getUint16(p+6,true)&16383)!==W||(v.getUint16(p+8,true)&16383)!==H)throw Error('单帧格式错误');
   return b.slice(p,p+n);
  }
  i=p+n+(n%2);
 }
 throw Error('当前浏览器需要支持有损 WebP');
}
function time(i){return Math.round(1000*i/FPS)}
function assemble(clusters){
 if(clusters.length!==COUNT/FPS)throw Error('分段数量错误');
 const header=node(0x1a45dfa3,num(0x4286,1),num(0x42f7,1),num(0x42f2,4),num(0x42f3,8),
  txt(0x4282,'webm'),num(0x4287,2),num(0x4285,2));
 const info=node(0x1549a966,num(0x2ad7b1,1000000),txt(0x4d80,'Loom'),txt(0x5741,'Loom'),node(0x4489,float(time(COUNT))));
 const tracks=node(0x1654ae6b,node(0xae,num(0xd7,1),num(0x73c5,1),num(0x83,1),num(0x9c,0),
  txt(0x86,'V_VP8'),num(0x23e383,Math.round(1e9/FPS)),node(0xe0,num(0xb0,W),num(0xba,H))));
 const seek=offset=>node(0x114d9b74,node(0x4dbb,node(0x53ab,uint(0x1c53bb6b)),num(0x53ac,offset,4)));
 let pos=seek(0).size+info.size+tracks.size;
 const entries=clusters.map((cluster,index)=>{
  const cue=node(0xbb,num(0xb3,index*1000),node(0xb7,num(0xf7,1),num(0xf1,pos,4)));
  pos+=cluster.size;return cue;
 });
 const segment=node(0x18538067,seek(pos),info,tracks,...clusters,node(0x1c53bb6b,...entries));
 return new Blob([header,segment],{type:'video/webm'});
}
async function render(m,draw,onProgress,signal){
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),clusters=[];
 const blocks=[];
 for(let i=0;i<COUNT;i++){
  if(signal?.aborted)throw Error('已取消导出');
  draw(ctx,m,i);
  const blob=await new Promise(done=>canvas.toBlob(done,'image/webp',.90));
  if(!blob)throw Error('编码失败，请检查剩余空间');
  const payload=frameBytes(new Uint8Array(await blob.arrayBuffer()));
  const off=time(i)-1000*clusters.length;
  blocks.push(node(0xa3,bytes(0x81,off>>>8,off,0x80),payload));
  if(blocks.length===FPS){
   clusters.push(node(0x1f43b675,num(0xe7,clusters.length*1000),...blocks));
   blocks.length=0;
  }
  if(i%6===5)onProgress(i+1);
 }
 if(signal?.aborted)throw Error('已取消导出');
 return assemble(clusters);
}
const api={frameBytes,assemble,render,time};
if(typeof module==='object')module.exports=api;else g.FilmVideo=api;
})(globalThis);
