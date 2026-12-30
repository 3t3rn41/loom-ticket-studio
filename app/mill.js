/* Night Loom | Procedural fibres, the cut-sheet edge and stamped-metal fittings.
 * Render in the local coordinates of a real component. No network or font download. */
(function(g){
'use strict';
const {sin,cos,PI,sqrt,abs,max,min,exp,floor}=Math,tau=2*PI;
const tiles=new Map(),weaves=new WeakMap();
const rgb=col=>[1,3,5].map(k=>parseInt(col.slice(k,k+2),16));
function surface(w,h,formula){
 const a=document.createElement('canvas');a.width=w;a.height=h;
 const c=a.getContext('2d'),im=c.createImageData(w,h);
 let seed=11247;
 const rand=()=>((seed=(seed*48271)%2147483647)/2147483647);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)im.data.set(formula(x,y,rand),4*(y*w+x));
 c.putImageData(im,0,0);return a
}
function pattern(key){
 if(tiles.has(key))return tiles.get(key);
 let a;
 if(key==='paper')a=surface(384,384,(x,y,r)=>{
   const n=r()+.25*sin(.41*x+.07*y+sin(y*.25))+.07*cos(x*2-y*5);
   return n<.5?[51,24,18,27*(.5-n)]:[255,246,205,38*(n-.5)]
 });
 if(key==='machined')a=surface(256,256,(x,y,r)=>{
   const n=sin(2*y+.2*cos(x*.02))*.48+cos(.73*y)*.2+r()-.5;
   return n<0?[11,12,14,-n*39]:[255,249,221,n*42]
 });
 if(key==='walnut')a=surface(384,256,(x,y,r)=>{
   const q=y+.9*sin(x*.05+y*.08)+5*sin(x*.015+y*.015);
   const d=.32*sin(.4*q)+.25*sin(1.1*q)+.22*sin(q*4.4)+.4*r()-.2;
   return d>0?[255,197,113,d*75]:[61,20,7,-d*90]
 });
 if(key==='ink')a=surface(160,160,(x,y,r)=>[35,20,19,80*pow6(r())]);
 tiles.set(key,a);return a
}
const pow6=a=>a*a*a*a*a*a;
function grain(c,name,x,y,w,h,weight=1){
 c.save();c.globalAlpha*=weight;c.fillStyle=c.createPattern(pattern(name),'repeat');c.fillRect(x,y,w,h);c.restore();
}
// An atlas for each fibre colour, woven at a 32-pixel square pitch. At the crossing
// one cable hides the other. The half-pitch offset gives a twill diagonal.
function swatch(col,phase){
 const name='tile-'+col+phase;
 if(tiles.has(name))return tiles.get(name);
 const [r,g,b]=rgb(col);
 const a=surface(64,64,(x,y,ran)=>{
   const u=(x+.5)/64,v=(y+.5)/64;
   const tx=8*u+.065*sin(tau*6*v),ty=6*v+.052*sin(tau*4*u);
   const X=floor(tx),Y=floor(ty),h=(ty-Y)*2-1,w=(tx-X)*2-1;
   const over=((X+Y*2+phase)%5)===1;
   const a=over?w:h,d=over?h:w,side=over?v:u;
   const fibre=.05*sin(tau*(side*27+a*2.75))+.03*cos(tau*(side*49+a*3.5));
   const nx=abs(a),nz=sqrt(max(.001,1-nx*nx));
   const light=.40+.61*nz-.12*a+fibre+.105*(ran()-.5);
   const shine=exp(-((a+.35)**2)/.071)*(.63+.37*d*d);
   let factor=light*(over?.78:.98)*(1-.095*d*d);
   const glint=33*shine+(over?3:0);
   return [r*factor+glint,g*factor+glint,b*factor+glint,255];
 });
 tiles.set(name,a);return a;
}
function warp(c,m,x,y,size,count,loom){
 let data=weaves.get(m);
 if(!data){
   const a=document.createElement('canvas');a.width=24*32;a.height=16*32;
   const b=a.getContext('2d',{alpha:false});b.imageSmoothingQuality='high';
   for(let j=0;j<16;j++)for(let i=0;i<24;i++){
     const k=m.project.cards[j][i],color=k==='.'?m.colors.ink:m.colors[k];
     b.drawImage(swatch(color,(2*j+3*i)%5),i*32,j*32,32,32)
   }
   data=a;weaves.set(m,a);
 }
 const w=size*24,h=size*16;
 c.save();c.translate(x,y);
 c.fillStyle='#070e18';c.fillRect(0,0,w,h);
 if(loom&&count<384){
   for(let i=0;i<24*6;i++){
     const x=(i+.5)*size/6;
     c.fillStyle=i%2?'#4c453c':'#736449';c.fillRect(x-1.3,0,2.6,h);
     c.fillStyle=i%2?'#b0986f':'#87745c';c.fillRect(x-.82,0,.85,h);
   }
   const d=c.createLinearGradient(0,0,w,0);
   d.addColorStop(0,'#090d1b98');d.addColorStop(.27,'#29374827');d.addColorStop(1,'#090d1b98');
   c.fillStyle=d;c.fillRect(0,0,w,h);
 }
 const rows=floor(count/24),col=count%24;
 c.beginPath();c.rect(0,0,w,rows*size);if(col)c.rect(rows%2?w-col*size:0,rows*size,col*size,size);c.clip();
 c.imageSmoothingQuality='high';c.drawImage(data,0,0,w,h);
 const s=c.createLinearGradient(0,h*.08,w,.7*h);
 for(const [p,v] of [[0,'#080f246e'],[.1,'#080e1707'],[.46,'#ffe9b51a'],[.68,'#ffffff02'],[.93,'#140d131a'],[1,'#070e2044']])s.addColorStop(p,v);
 c.fillStyle=s;c.fillRect(0,0,w,h);c.restore();
}
function binding(a,x,y,w,h){
 const {c,line,rect,ink,brass}=a;
 rect(x-4,y-4,w+8,h+8,2,null,'#00091e',6);
 rect(x-2,y-2,w+4,h+4,2,null,'#e7bc78',2.5);
 for(let k=0;k<2;k++){
   const u=x+k*w,v=y+k*h;
   for(let i=1;i<w;i+=4)line(x+i-1.4,v-2,x+i+1.4,v+2,i%8===1?'#724529':'#f4cc83',1.25);
   for(let i=1;i<h;i+=4)line(u-2,y+i-1.6,u+2,y+i+1.6,i%8===1?'#764b32':'#f5d398',1.25);
 }
}
function screw(a,x,y,r,ang){
 const {c,at,oval,grad,line}=a;
 at(x,y,ang,1,()=>{
   oval(.65,1.8,r+1.8,r+1.8,'#040917b6');
   oval(0,0,r+1.2,r+1.2,grad(-r,-r,r,r,'#503426','#d29145','#ffe5a8'));
   oval(0,0,r,r,grad(-r,-r,r,r,'#d7a66c','#fff0c7','#996441','#d69b56','#643e2a'),'#5a341c',.8);
   line(-r*.63,1,r*.63,1,'#ffe9b2',r*.25);line(-r*.63,0,r*.63,0,'#271b17',r*.21)
 })
}
function cog(a,x,y,r,angle,teeth){
 const {c,at,oval,rect,grad,line,shade,ink,brass,steel}=a;
 at(x,y,angle,1,()=>{
   for(let i=0;i<teeth;i++)at(0,0,i*tau/teeth,1,()=>{
     rect(-.37*r*6/teeth,-1.057*r,.74*r*6/teeth,.125*r,2,steel,shade,1.4)
   });
   oval(0,0,r*.97,r*.97,grad(0,-r,0,r,'#9fa7a1','#5e6871','#142332'),shade,2);
   oval(0,0,.84*r,.84*r,ink,brass,2);
   for(let j=0;j<6;j++)at(0,0,tau*j/6,1,()=>{
     rect(-.06*r,-.87*r,.12*r,.88*r,3,steel);line(-.04*r,-.84*r,-.04*r,-.3*r,'#b6bdba',1.3);
     oval(0,-.91*r,2.6,2.6,ink)
   });
   oval(0,0,.26*r,.26*r,shade,brass,3);screw(a,0,0,.14*r,.8)
 })
}
// Project helical windings onto the visible half of a tilted drum. The loose yarn
// leaves on the tangent and continues through an eye rather than ending mid-coil.
function bobbin(a,t){
 const {c,at,rect,box,oval,grad,radial,line,poly,alpha,path,ink,shade,mid,paper,G,C,T}=a;
 const k=g.Loom.ramp(t,0,61),spin=t*.129+.92*sin(t*.047),tilt=-.186+.036*k;
 const cx=915-10*k,cy=353,sc=1+.021*k,rad=169-4.7*k;
 oval(cx+29,630,346,68,radial(cx,630,345,'#01040ce3','#02132706'));
 at(cx,cy,tilt,sc,()=>{
   const metal=grad(-24,0,24,0,'#1b1e2b','#b68a4e','#fff5ce','#93643c','#271a1a');
   rect(-23,-263,46,568,7,metal,shade,1.5);
   function flange(y,up){
     const Y=y+20;
     oval(0,Y+3,222,62,'#4a2117',shade,2);
     rect(-222,y,444,24,2,grad(-222,0,222,0,'#472518','#ab5a28','#f2b465','#73391b','#3e1e13'));
     for(let i=0;i<5;i++)oval(0,Y-5*i,222,62,null,i%2?'#773716':'#ffdf9364',1.1);
     oval(0,y,222,62,grad(-185,y-54,190,y+45,'#995728','#efb86e','#ffdb94','#b26d39','#713e21'),shade,1.4);
     c.save();c.beginPath();c.ellipse(0,y,221,61,0,0,tau);c.clip();
     at(0,y,0,1,()=>{c.scale(1,.28);c.rotate(spin);grain(c,'walnut',-225,-225,450,450,.91)});c.restore();
     for(const p of [.98,.90,.84,.62,.59,.27])oval(0,y,222*p,62*p,null,p>.94?'#ffdb96':'#794124',1.5);
     for(let i=0;i<72;i++){
       const p=i*tau/72+spin,h=i%6===0?187:196;
       line(cos(p)*h,y+.28*h*sin(p),211*cos(p),y+59.2*sin(p),'#64391e',i%6===0?2.6:1.2)
     }
     for(let i=0;i<6;i++){
       const p=spin+i*tau/6,x=158*cos(p),v=y+44*sin(p);
       oval(x,v,13,4.25,'#5a3724','#ffe097',1.1);oval(x,v+1,11,3,shade)
     }
     if(up){
       for(const [v,r,bg] of [[0,70,'#5c301c'],[-3,67,'#e9ae59'],[-6,57,'#583a2f'],[-9,51,'#b8824c']])oval(0,y+v,r,.276*r,bg,'#f1c77f',.97);
       rect(-24,y-47,48,39,2,metal);oval(0,y-47,24,7,paper,'#82582b',1.3);oval(0,y-47,15,4.5,shade);
     }
   }
   flange(201,false);
   rect(-rad,-197,rad*2,410,15,C);
   const strand=(y,stroke,width,offset,skew)=>{
     c.beginPath();
     for(let i=0;i<=44;i++){
       const p=i*PI/44,dx=-rad*cos(p),dy=rad*.26*sin(p)+skew*cos(p+spin);
       c.lineTo(dx,y+dy+offset+.63*sin(6*p+.3*y+spin));
     }
     c.lineWidth=width;c.strokeStyle=stroke;c.stroke();
   };
   for(let i=0;i<101;i++){
     const y=-200+i*3.92;
     strand(y,C,6,0,3.2);
     strand(y,'#4d161b75',1.6,2.6,3.2);strand(y,'#fff0b960',1.2,-1,3.2);
     if(i%4===1)strand(y,'#fdd19e7b',.65,-2.35,3.2)
   }
   for(let i=0;i<10;i++)strand(-155+36*i,'#751e1f45',1.2,0,26*sin(i+1));
   c.save();c.beginPath();c.rect(-rad-3,-194,rad*2+6,386);c.ellipse(0,193,rad+3,49,0,0,tau);c.clip();
   box(-rad-4,-212,rad*2+8,466,grad(-rad,0,rad,0,'#200d23bf','#32122748','#fff6d125','#ffea9973','#ffbc6520','#32141b51','#140c2399'));
   box(-rad,-212,rad*2,448,grad(0,-171,0,233,'#2b101cab','#77212503','#ffd09b03','#24071124'));
   c.restore();flange(-206,true);
 });
 const y=125-2.8*spin,ax=cx+sc*(-rad*cos(tilt)-y*sin(tilt)),ay=cy+sc*(-rad*sin(tilt)+y*cos(tilt));
 const lift=17*sin(t*.165), route=new Path2D();
 route.moveTo(ax,ay);route.bezierCurveTo(ax-11,ay+63,693,570,604,574);
 route.bezierCurveTo(466,578,393,499+lift,264,551);route.bezierCurveTo(137,603,91,617+lift,-12,576);
 for(const [dy,w,col] of [[4,11,'#030816ad'],[0,9,'#5f221e'],[-.7,7.6,C],[-2.2,1.65,'#ffe7b4b8']]){
   c.save();c.translate(0,dy);c.lineWidth=w;c.strokeStyle=col;c.stroke(route);c.restore()
 }
 c.save();c.setLineDash([2,4.5]);c.lineDashOffset=-spin*15;c.strokeStyle='#ffe5a576';c.lineWidth=2;c.stroke(route);c.restore();
}
function edge(c,t){
 for(let i=t;i>0;i--){
    c.save();c.translate(0,i);
    c.beginPath();c.roundRect(-470,-218,940,436,15);c.clip();
    c.beginPath();c.roundRect(-470,-218,940,436,15);
    for(let y=-185;y<=185;y+=37)for(let x of [-470,470]){c.moveTo(x+6.1,y);c.arc(x,y,6.1,0,tau)}
    for(let y of [-218,218]){c.moveTo(327,y);c.arc(313,y,14,0,tau)}
    c.fillStyle=i%2?'#a87a41':'#e8b770';c.fill('evenodd');c.restore()
 }
}
g.Mill={grain,warp,binding,screw,cog,bobbin,edge};
})(globalThis);
