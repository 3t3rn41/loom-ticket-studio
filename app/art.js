(function(g){
'use strict';
// All primitives use the 1280 by 720 design space. No bitmap inputs.
const {clip,ramp,pad}=g.Loom;
let grain;
function texture(){
 if(grain)return grain;
 const c=document.createElement('canvas');c.width=c.height=160;
 const x=c.getContext('2d'),a=x.createImageData(160,160);
 let seed=2134;
 for(let i=0;i<a.data.length;i+=4){
  seed=(seed*16807)%2147483647;
  const l=seed%2?255:0;
  a.data[i]=a.data[i+1]=a.data[i+2]=l;a.data[i+3]=(seed%11);
 }
 x.putImageData(a,0,0);grain=c;return c;
}
function make(ctx,m){
 const c=ctx,P=m.colors,{C,G,T,W,ink,mid,shade,paper}=P;
 const brass='#D9A669',steel='#798890',ivory='#FFF3D0';
 const roman='Georgia, "Times New Roman", "SimSun", serif',sans='Arial, "Microsoft YaHei", sans-serif',mono='Consolas, "Courier New", monospace';
 const tau=Math.PI*2;
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function draw(fill,stroke,width=1){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function at(x,y,a,s,fn){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore();
 }
 function alpha(n,fn){if(n<=0)return;c.save();c.globalAlpha*=clip(n);fn();c.restore()}
 function rect(x,y,w,h,r,fill,edge,width=1){
  c.beginPath();c.roundRect(x,y,w,h,r);draw(fill,edge,width);
 }
 function oval(x,y,a,b,fill,edge,width=1){
  c.beginPath();c.ellipse(x,y,a,b,0,0,tau);draw(fill,edge,width);
 }
 function poly(a,fill,edge,width){
  c.beginPath();c.moveTo(...a[0]);for(const p of a.slice(1))c.lineTo(...p);c.closePath();draw(fill,edge,width);
 }
 function path(d,fill,edge,width=1){
  const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
 }
 function line(x,y,u,v,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);draw(null,col,w)}
 function txt(s,x,y,size,fill=W,family=sans,weight=600,align='left',space=0,max=1200){
  c.font=weight+' '+size+'px '+family;c.fillStyle=fill;c.textAlign=align;c.textBaseline='middle';
  if('letterSpacing'in c)c.letterSpacing=space+'px';
  c.fillText(s,x,y,max);if('letterSpacing'in c)c.letterSpacing='0px';
 }
 function grad(x,y,u,v,...colors){
  const e=c.createLinearGradient(x,y,u,v);
  colors.forEach((a,i)=>e.addColorStop(i/(colors.length-1),a));return e;
 }
 function radial(x,y,r,a,b){const e=c.createRadialGradient(x,y,0,x,y,r);e.addColorStop(0,a);e.addColorStop(1,b);return e}
 function spark(x,y,r,col,n=4,a=0){
  const p=[];
  for(let i=0;i<n*2;i++){
   const t=a+Math.PI*i/n,d=r*(i%2?.29:1);p.push([x+d*Math.cos(t),y+d*Math.sin(t)]);
  }poly(p,col);
 }
 function screw(x,y,r=9,ang=.35){Mill.screw({c,at,grad,line,oval},x,y,r,ang)}
 function background(f,bright=false){
  box(-6,-6,1292,732,bright?grad(0,0,1280,720,'#C99659',paper,'#D89756'):radial(680,245,825,mid,shade));
  if(bright)Mill.grain(c,'walnut',-6,-6,1292,732,1.1);
  else{
    box(0,0,1280,720,radial(1000,165,524,'#4f947b2a','#18293800'));
    box(0,0,1280,720,radial(621,323,790,'#05081000','#03061165'));
  }
  alpha(bright?.12:.2,()=>{
   for(let i=0;i<62;i++){
    const x=((i*151.87)%1380)-50,y=((i*97.83)%768)-24;
    if(i%3===0)spark(x,y,2.7+2*Math.sin(i+f*.04),bright?ink:W);
    else oval(x,y,1.4,1.4,bright?ink:W);
   }
  });
 }
 function finish(){
  c.save();c.resetTransform();c.globalAlpha=.28;
  const pat=c.createPattern(texture(),'repeat');box(0,0,1280,720,pat);c.restore();
 }
 function badge(x,y,r,n=12,col=W,inner=C){
  at(x,y,0,r/50,()=>{
   for(let i=0;i<n;i++){
    at(0,0,tau*i/n,1,()=>poly([[0,-50],[8,-25],[0,-10],[-8,-25]],col));
   }
   oval(0,0,17,17,inner);spark(0,0,10,col);
  });
 }
 function mast(x,y,fg=W,accent=C){
  badge(x+15,y,17,10,accent,fg);
  txt('夜 织 所',x+47,y,22,fg,sans,700,'left',1);
  line(x+150,y-10,x+150,y+10,fg,1);
  txt('NIGHT LOOM',x+168,y+1,15,fg,mono,700,'left',2.5);
 }
 function rivetBar(x,y,w,h,paint=mid){
  rect(x,y+6,w,h,10,'#060c16b0');
  rect(x,y,w,h,10,grad(x,y,x,y+h,paint,'#243342',shade),'#090e18',2);
  Mill.grain(c,'machined',x+3,y+3,w-6,h-6);
  line(x+10,y+2,x+w-10,y+2,'#ffffff75',2);line(x+13,y+h-4,x+w-13,y+h-4,'#76634398',1);
  screw(x+20,y+h/2,h>36?8:5);screw(x+w-20,y+h/2,h>36?8:5,-.6);
 }
 function orbital(x,y,r,f){
  alpha(.21,()=>{
   for(let n=0;n<3;n++)at(x,y,-.5+n*.4+f*.0009,1,()=>{
    oval(0,0,r+n*34,r*.64+n*52,null,W,1.3);
    const a=f*.021+n*2,dx=Math.cos(a)*(r+n*34),dy=Math.sin(a)*(r*.64+n*52);oval(dx,dy,5,5,W);
   });
  });
 }
 function shuttle(x,y,s=1,sign=1){
  at(x,y,0,s,()=>{
   c.scale(1,1);
   oval(-4,14,89,16,'#080f1990');
   path('M -110 0 Q -75 -25 -45 -25 L 33 -25 Q 68 -23 114 0 Q 76 25 33 25 L -47 25 Q -78 23 -110 0Z',
    grad(0,-24,0,24,'#ffe593','#EDA953','#A4522D'),shade,2.5);
   path('M -99 -1 Q -66 -20 -38 -19 L 30 -19 Q 72 -18 106 0 Q 64 17 30 17 L -43 17 Q -83 15 -99 -1Z',paper,'#723A25',1.4);
   Mill.grain(c,'walnut',-55,-17,109,34);
   for(const side of [-1,1]){
     line(83*side,-6,95*side,-1,'#805a32',1.6);line(83*side,6,95*side,1,'#805a32',1.6);
   }
   rect(-60,-13,114,26,13,ink);
   rect(-41,-10,74,20,9,grad(0,-10,0,10,W,C,C,'#6F2F2A'));
   for(let i=-35;i<=28;i+=4)line(i,-9,i-3,9,'#ffedab92',1);
   screw(68,0,5.8,.25);screw(-73,0,4.8,-.5);
  });
 }
 // Independent warp / weft layers. The scan cursor visits physical columns
 // in opposite directions on successive rows.
 function cloth(x,y,size,count=384,warp=false){Mill.warp(c,m,x,y,size,count,warp)}
 function stamp(x,y,r){
  at(x,y,-.13,r/53,()=>{
   oval(0,0,51,51,null,C,4);oval(0,0,45,45,null,C,1.4);
   for(let i=0;i<24;i++)at(0,0,i*tau/24,1,()=>line(0,-39,0,-36,C,1.6));
   oval(0,0,32,32,C);txt('验',0,-1,40,ink,roman,900,'center');
   spark(-39,0,5,C);spark(39,0,5,C);
  });
 }
 function ticket(seal=true){
  // Local ticket bounds: -470 .. 470 and -218 .. 218.
  const x=-470,y=-218,w=940,h=436,tear=313;
  function shape(){
   c.beginPath();c.roundRect(x,y,w,h,15);
   for(let j=-185;j<=185;j+=37){
    for(const px of [x,x+w]){c.moveTo(px+6.1,j);c.arc(px,j,6.1,0,tau)}
   }
   for(const py of [y,y+h]){c.moveTo(tear+14,py);c.arc(tear,py,14,0,tau)}
  }
  c.save();
  // Intersect with the ticket rectangle so perforations are inward cuts.
  c.beginPath();c.roundRect(x,y,w,h,15);c.clip();shape();c.clip('evenodd');
  box(x,y,w,h,grad(x,y,x+w,y+h,'#FFF0C8',paper,'#EAC990'));
  Mill.grain(c,'paper',x,y,w,h,1);
  for(let i=0;i<4;i++)rect(x+4+i*2,y+4+i*2,w-8-i*4,h-8-i*4,13,null,i%2?'#fff1beaf':'#975c235f',.8);
  box(x+16,y+16,529,404,ink);
  rect(x+20,y+20,521,396,0,null,brass,1.6);
  cloth(-430,-162,20,384);
  Mill.binding({c,line,rect,ink,brass},-430,-162,480,320);
  for(let j=0;j<=48;j++){
    const yy=-194+j*8;
    line(89,yy,94+2*Math.cos(j),yy+2,'#93562580',1.15);line(293,yy,288-2*Math.cos(j),yy+2,'#93562580',1.15)
  }
  for(let i=0;i<24;i++){
   const xx=-420+i*20;
   line(xx,-172,xx,-180-(i%3)*2,i%2?T:G,2.8);
   line(xx,168,xx,175+(i%3)*2,i%2?C:G,2.8);
  }
  for(let j=0;j<16;j++){
   const yy=-152+20*j;line(-444,yy,-437,yy,brass,1.8);line(58,yy,65,yy,brass,1.8);
  }
  txt('NIGHT LOOM',-437,188,11,paper,mono,600,'left',2);
  txt('24  ×  16',54,188,11,paper,mono,600,'right',1);
  rect(86,-200,210,400,6,null,ink,2.4);
  for(let j=0;j<60;j++){
    const ph=tau*j/60,u=Math.cos(ph),v=Math.sin(ph);
    line(191+u*52,-130+v*52,191+u*(j%5?55:61),-130+v*(j%5?55:61),'#a16432',.92)
  }
  badge(191,-130,48,14,C,ink);
  txt('夜 织 所',191,-53,21,ink,sans,700,'center',2);
  line(104,-27,278,-27,ink,1.5);
  const title=m.project.title;
  txt(title,191,12,title.length>5?29:34,ink,sans,800,'center',0,183);
  txt('ADMIT ONE',191,51,16,ink,mono,700,'center',3);
  line(104,78,278,78,ink,1.5);
  txt('提花孔  /  HOLES',191,106,14,ink,sans,600,'center',1.3);
  txt(pad(m.total,3),191,155,65,ink,roman,700,'center',1);
  c.save();c.setLineDash([5,7]);line(tear,-196,tear,196,ink,1.9);c.restore();
  box(332,-199,119,398,ink);
  txt('No.',391,-166,20,paper,roman,700,'center',2);
  at(392,-54,Math.PI/2,1,()=>txt(m.project.serial,0,0,58,paper,mono,700,'center',6));
  if(seal){
   c.save();c.shadowColor='#220709';c.shadowOffsetY=1.1;stamp(391,113,51);c.restore();
   Mill.grain(c,'ink',339,61,104,104,.78)
  }
  else{oval(391,113,44,44,null,'#e6cd952f',1);spark(391,113,16,'#e6cd954f')}
  txt('N · L',391,181,13,paper,mono,600,'center',2.2);
  alpha(.14,()=>{for(let i=0;i<115;i++)line(x+(i*67)%940,y+(i*97)%436,x+(i*67)%940+6,y+(i*97)%436-.8,'#79542e',.8)});
  c.restore();
 }
 return {c,P,C,G,T,W,ink,mid,shade,paper,brass,steel,ivory,roman,sans,mono,tau,at,alpha,box,rect,oval,poly,path,line,txt,grad,radial,spark,screw,background,finish,badge,mast,rivetBar,orbital,shuttle,cloth,stamp,ticket};
}
g.LoomArt=make;
})(globalThis);
