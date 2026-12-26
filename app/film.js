(function(g){
'use strict';
const {clip,smooth,ramp,pad,at:state}=g.Loom;
const sin=Math.sin,cos=Math.cos;
function draw(ctx,m,n){
 const s=state(m,n),t=s.local,f=s.shot===4?360+t:s.f;
 const a=g.LoomArt(ctx,m);
 const {c,P,C,G,T,W,ink,mid,shade,paper,brass,steel,ivory,roman,sans,mono,tau,at,alpha,box,rect,oval,poly,path,line,txt,grad,radial,spark,screw,background,finish,badge,mast,rivetBar,orbital,shuttle,cloth,stamp,ticket}=a;
 c.save();c.setTransform(1,0,0,1,0,0);c.lineCap='round';c.lineJoin='round';
 function spool(){
  background(f);orbital(922,364,311,t);
  // The coil rocks around a fixed shaft. Side threads wind in opposite lays.
  const travel=ramp(t,0,62),spin=t*.158+.85*sin(t*.042);
  at(928-travel*24,361-9*sin(t*.04),-.205+.085*travel,1.015+travel*.065,()=>{
   oval(20,257,260,54,'#050d18a0');
   rect(-24,-290,48,576,8,grad(-24,0,24,0,'#6f573c',paper,'#a76e35'));
   function flange(y,top){
    const r=221;
    oval(0,y+16,r,61,'#74402a',shade,2);
    box(-r,y,r*2,16,grad(-r,y,r,y,'#804027','#f0aa56','#864834','#d5843d','#793819'));
    oval(0,y,r,61,grad(0,y-64,0,y+64,top?'#f5cc7f':'#c88140','#eab36d','#aa6437'),shade,2);
    for(const q of [.95,.86,.6,.56,.32])oval(0,y,q*r,q*61,null,'#8f4f2abb',1.6);
    for(let k=0;k<48;k++){
     const ph=spin+k*tau/48,dx=cos(ph),dy=sin(ph);
     line(dx*198,y+dy*54,dx*212,y+dy*58,'#633f28',k%4===0?3:1);
    }
    for(let i=0;i<6;i++){
     const ph=spin+i*tau/6;
     oval(162*cos(ph),y+44*sin(ph),13,4.7,shade,brass,1.3);
    }
    oval(0,y-3,49,16,'#4C3325',paper,2);
    rect(-26,y-42,52,42,8,grad(-26,0,26,0,'#653d2b',paper,'#a87840'));
    oval(0,y-40,26,9,ivory,'#81502f',1.6);
    oval(0,y-40,15,5,shade);
   }
   flange(189,false);
   const wound=171-7*travel;
   rect(-wound,-217,wound*2,428,27,C,shade,2);
   for(let k=0;k<105;k++){
    const y=-211+3.9*k,dx=wound+2*sin(t*.25+k*.6),wave=sin(k*2.4+spin)*4;
    c.beginPath();c.moveTo(-dx,y);
    c.bezierCurveTo(-.77*dx,y+44+wave,.66*dx,y+51-wave,dx,y-4);c.lineWidth=5;
    c.strokeStyle=[C,C,'#ffda8d74','#60222056',C,'#ffdfa538'][k%6];c.stroke();
   }
   for(let i=0;i<12;i++){
    const v=(i*38+t*3)%379-168;
    path('M '+(-wound)+' '+(v-26)+' Q -50 '+(v+54)+' '+wound+' '+(v-5),null,'#fcd18a8c',2.2);
   }
   rect(-wound-3,-219,2*wound+6,437,23,grad(-wound,0,wound,0,'#261836ac','#74313221','#fff2be38','#ffd9a413','#4a1c287e','#120f2385'));
   flange(-208,true);
   for(let j=0;j<3;j++)spark(-96+j*33,-106+j*47,6+sin(j+t*.11)*3,ivory);
  });
  const bend=25*sin(t*.18);
  path('M 964 440 C 705 458 801 '+(615+bend)+' 564 583 C 412 567 365 '+(493+bend)+' 193 575 Q 53 638 -20 593',null,shade,14);
  path('M 964 437 C 705 455 801 '+(612+bend)+' 564 580 C 412 564 365 '+(490+bend)+' 193 572 Q 53 635 -20 590',null,C,9);
  path('M 964 435 C 705 453 801 '+(610+bend)+' 564 578 C 412 562 365 '+(488+bend)+' 193 570 Q 53 633 -20 588',null,'#ffdf94b0',1.7);
  at(91,80,0,1,()=>mast(0,0));
  const enter=ramp(t,0,24);
  at(90,218-16*enter,0,1,()=>{
   txt('ONE THREAD   /   ONE TICKET',0,0,18,T,mono,700,'left',4);
   txt('织出',-7,95,133,W,sans,900,'left',5);spark(337,77,30+sin(t*.12)*5,G,4,t*.026);
   txt('一张票',-8,238,133,W,sans,900,'left',5);
  });
  txt(m.project.title+'   /   Nº '+m.project.serial,91,660,23,paper,sans,600,'left',2,518);
  if(t>54){
   const cx=-270+2010*ramp(t,54,75);
   path('M -15 427 H '+cx,null,G,7);
   shuttle(cx,427,2.1,1);
  }
  if(t>61){
   const x=-550+2300*ramp(t,61,71);
   poly([[x-2300,-5],[x,-5],[x-260,725],[x-2560,725]],paper);
   for(let i=0;i<18;i++)oval(x-39-14*i,i*41,7,7,ink);
   line(x-18,-4,x-278,726,C,4);
  }
 }
 function reader(){
  background(f);const slide=ramp(t,0,12),lift=ramp(t,63,71);
  const readY=367,dy=33,scan=clip((t-4)/4,-1,16);
  at(442-24*slide,351,-.055+.032*slide,1,()=>{
   rivetBar(-367,-406,734,868);
   for(const side of [-1,1]){
    const x=side*338;
    box(x-10,-450,20,910,grad(x-10,0,x+10,0,'#5d635e',ivory,steel,'#3c4251'));
   }
   const y0=readY-351-scan*dy;
   box(-302,-575,604,1150,grad(-302,0,302,0,'#cc9758',paper,'#fff3d7',paper,'#deaf6f'));
   for(const side of [-1,1]){
    const x=side*282;
    for(let j=-16;j<34;j++)oval(x,y0+j*dy,7.2,7.2,shade,'#ae7e53',1.4);
    line(side*263,-420,side*263,426,'#a6754a',1.4);
   }
   for(let j=-14;j<32;j++){
    const y=y0+dy*j;if(y<-433||y>440)continue;
    line(-260,y-16.5,260,y-16.5,'#9b6e4840',1.2);
    if(j<0||j>15)continue;
    txt(pad(j+1),-245,y,13,'#683e26',mono,700,'center');
    txt(pad(m.records[j].holes),245,y,13,'#683e26',mono,700,'center');
    for(let k=0;k<24;k++){
     const x=(k-11.5)*19.1,key=m.project.cards[j][k];
     if(key!=='.'){
      rect(x-6.4,y-9,12.8,18,3,shade,'#85562b',.9);
      if(j<s.read)rect(x-4.8,y-6.2,9.6,12.4,1,P[key]);
     }else oval(x,y,1.7,1.7,'#9a775990');
    }
   }
   rect(-235,y0-116,470,66,1,null,ink,2.3);
   txt('MOTH  /  '+m.project.serial,0,y0-82,33,ink,mono,700,'center',5);
   line(-250,y0+534,250,y0+534,ink,2);
   txt('24  ×  16    /    NIGHT LOOM',0,y0+570,18,ink,mono,700,'center',2.8);
   for(const side of [-1,1]){
    for(let j=0;j<3;j++)oval(side*326,-278+j*252,12,12,side>0?brass:steel,shade,1.8);
   }
   // A fixed scanner and a moving card share the same row origin.
   const gate=16;
   rect(-352,gate-58,704,42,8,grad(0,gate-58,0,gate-16,brass,'#8E633F','#4C3027'),shade,2);
   rect(-352,gate+16,704,47,8,grad(0,gate+16,0,gate+63,'#e6bd7a','#845837','#4c3027'),shade,2);
   for(let j=0;j<24;j++){
    const x=(j-11.5)*19.1,key=s.read?m.project.cards[s.read-1][j]:'.';
    rect(x-4.6,gate-46,9.2,36,2,grad(x-4,gate,x+4,gate,steel,paper,steel),shade);
    rect(x-4.5,gate+28,9,20,2,key==='.'?shade:P[key],shade,1.6);
   }
   for(const side of [-1,1]){screw(side*315,gate-37,10);screw(side*315,gate+38,10)}
   alpha(.63+.28*sin(t*1.56),()=>line(-261,16,261,16,C,3));
  });
  const x=868+90*(1-slide);
  mast(x,104);
  txt('读一张',x,214,71,W,sans,800,'left',2);
  txt('纹卡',x,296,71,W,sans,800,'left',2);
  spark(x+213,295,28,G,4,t*.035);
  line(x,375,x+306,375,brass,1.7);
  txt('累计提花孔',x,414,20,brass,sans,600,'left',3);
  txt(pad(s.readHoles,3),x-5,504,123,W,mono,700,'left',2);
  txt('孔',x+255,524,25,W);
  txt('第 '+pad(s.read)+' 行   /   16 行',x,604,23,T,sans,600,'left',2);
  if(t<8)alpha(1-ramp(t,0,8),()=>box(0,0,1280,720,paper));
  if(lift>0){
   const y=762-900*lift;
   box(0,y+49,1280,830,ink);rivetBar(-20,y,1320,71);
  }
 }
 function weave(){
  background(f);const cell=31,w=24*cell,h=16*cell;
  const row=s.row-1;
  at(640,356,0,.985+.03*ramp(t,0,143),()=>{
   rect(-443,-362,886,730,36,shade,brass,3.1);
   for(const side of [-1,1]){
    const x=side*414;
    rect(x-24,-380,48,760,18,grad(x-24,0,x+24,0,'#7a4326',brass,'#e5ad63','#774325'),shade,3);
    for(let k=0;k<17;k++)line(x-8,-248+31*k,x+(k%4?5:14),-248+31*k,shade,1.6);
    for(const y of [-285,285])screw(x,y,13);
   }
   cloth(-w/2,-h/2,cell,s.cells,true);
   for(let k=0;k<24;k++){
    const x=(k-11.5)*cell;
    for(let u=-2;u<=2;u++){
     const dx=x+u*4;
     line(dx,-h/2-39,dx,-h/2,'#e8c68880',1.8);
     line(dx,h/2,dx,h/2+41,'#e8c68880',1.8);
    }
   }
   for(const side of [-1,1]){
    const y=side*303;
    rivetBar(-387,y-27,774,56);
    rect(-343,y-17,686,34,9,grad(0,y-17,0,y+17,'#805837','#f8d18b','#b58141','#76502d'),shade,1.6);
    for(let j=-328;j<=328;j+=8)line(j,y-15,j+3,y+15,'#5035237f',1);
   }
   const y=-h/2+(row+.5)*cell,xx=(s.shuttle-.5)*(w+94);
   const disappear=1-ramp(t,139,143);
   if(disappear>0){
    alpha(disappear,()=>{
     const start=s.side===1?-405:405;
     path('M '+start+' '+(y+5)+' Q '+((start+xx)/2)+' '+(y+7+9*sin(t*.35))+' '+xx+' '+y,null,G,4);
     shuttle(xx,y,.77,s.side);
    });
   }
   for(const side of [-1,1])poly([[side*435,y-10],[side*398,y],[side*435,y+10]],C);
  });
  at(91,358,0,1,()=>{
   badge(0,-247,34,10,G,C);
   txt('往',0,-133,53,paper,sans,800,'center');
   txt('复',0,-70,53,paper,sans,800,'center');
   txt('织',0,-7,53,paper,sans,800,'center');
   txt('纹',0,56,53,paper,sans,800,'center');
   line(-26,131,26,131,brass,2);
   txt(pad(s.row),0,194,47,C,mono,700,'center');
   txt('行  /  16',0,240,15,paper,sans,600,'center');
  });
  at(1185,350,0,1,()=>{
   txt('提花孔',0,-227,20,brass,sans,600,'center',2);
   txt(pad(s.woven,3),0,-166,51,W,mono,700,'center');
   for(const [j,sym] of [...'CGTW'].entries()){
    const y=(j-1.5)*67+43;
    rect(-34,y-17,68,34,15,P[sym],shade,2);
    for(let i=-23;i<=24;i+=4)line(i,y-13,i-7,y+13,'#34193166',1.2);
    rect(-43,y-22,10,44,3,brass);rect(33,y-22,10,44,3,brass);
   }
   spark(0,230,23,T,4,f*.025);
  });
  if(t<5)rivetBar(-20,-82*ramp(t,0,5),1320,72);
 }
 function press(){
  background(f,true);
  for(const y of [95,610]){
   rivetBar(-18,y-42,1320,85);
   for(let i=-1;i<19;i++){
    const x=i*78+78*((t*1.35)%32)/32;
    line(x-18,y+28,x+18,y-28,'#2f4252',16);
   }
  }
  const arrive=ramp(t,0,19),push=ramp(t,55,71),drop=ramp(t,25,35)-ramp(t,41,53);
  const cut=ramp(t,13,23)-ramp(t,24,31),x=641-436*(1-arrive)+1230*push;
  const shake=(1-ramp(t,35,41))*ramp(t,34,35)*4*sin(2*t);
  at(640,360+shake,0,1.035-.035*ramp(t,0,63),()=>{
   box(-770,-224,1540,448,'#422d2755');
   if(t<41){
    const z=x-640-467-280*ramp(t,23,40);
    box(z-1050,-218,1058,436,paper);
    for(let j=0;j<15;j++)line(z-50-j*28,-200,z-50-j*28,200,'#a56f4070',1);
   }
   at(x-640,0,0,1,()=>{
    rect(-463,-206,940,438,17,'#271b2257');
    ticket(s.pressed);
   });
   if(t<33){
    const pos=-560+cut*563;
    rivetBar(-521,-310,42,620);
    rect(-493,pos-232,45,468,4,grad(-493,0,-448,0,steel,W,'#52616b'),shade,1.6);
    rect(-480,pos-209,19,406,3,C,shade,2);
    for(const y of [-169,169])screw(-470,pos+y,6);
    if(t>=23&&t<=28)for(let i=0;i<7;i++)spark(-465-12*(t-22),-165+i*53,4+2*sin(i),C,4,t*.2);
   }
   // A brass ram descends to the detachable stub and withdraws after contact.
   const py=-525+638*drop;
   at(391,py,0,1,()=>{
    rect(-39,-680,78,672,11,grad(-39,0,39,0,'#625035',W,brass,'#62452a'),shade,2.4);
    rect(-73,-98,146,112,16,grad(-73,0,73,0,shade,mid,ink),shade,3);
    for(const x of [-49,49])screw(x,-73,9);
    oval(0,17,84,80,'#201d234d');
    oval(0,0,82,82,grad(-55,-74,60,68,brass,W,'#88522e'),shade,2);
    oval(0,0,71,71,ink,shade,2);
    badge(0,0,55,12,brass,C);
   });
   if(t>34&&t<45){
    const k=(t-35)/10;
    alpha(1-k,()=>{for(let j=0;j<12;j++)at(391,113,j*tau/12,1,()=>line(0,-90-42*k,0,-104-64*k,C,4))});
   }
  });
 }
 function finale(){
  background(f);orbital(620,360,466,t);
  const u=ramp(t,0,40),bounce=sin((t-21)*.32)*(1-ramp(t,25,56));
  for(let i=0;i<30;i++){
   const a=i*tau/30,r=558+26*sin(23*i+t*.06);
   const x=640+r*cos(a),y=360+(r*.54)*sin(a);
   spark(x,y,(i%4?4:10)+2*sin(t*.17+i),i%2?brass:T,4,a+t*.035);
  }
  const flow=sin(t*.055)*19;
  path('M -10 245 C 114 320 62 536 308 571 C 690 615 740 626 956 598 Q 1246 469 1320 '+(596+flow),null,shade,13);
  path('M -10 241 C 114 316 62 532 308 567 C 690 611 740 622 956 594 Q 1246 465 1320 '+(592+flow),null,C,7);
  path('M 821 -44 C 761 88 1241 14 1170 249 Q 1105 421 1314 354',null,G,6);
  const ax=-.086+(1-u)*.45+.012*bounce,center=640+(1-u)*962;
  at(center+12,389,ax,.985,()=>rect(-470,-218,940,436,15,'#020c16aa'));
  at(center,359-22*bounce,ax,.985+sin(t*.07)*.008,()=>ticket(true));
  alpha(ramp(t,15,38),()=>{
   mast(85,63,W,C);
   txt('一 线 成 纹    ·    一 票 入 场',1191,657,24,paper,sans,600,'right',2);
   txt('Nº  '+m.project.serial,89,657,20,T,mono,700,'left',3);
   spark(1174,84,18,G,4,t*.028);
  });
 }
 [spool,reader,weave,press,finale][s.shot]();
 finish();c.restore();return s;
}
g.Film={draw};
})(globalThis);
