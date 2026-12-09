/* Battle Draw v1.0.0 — assets.js (Noise Patterns, Biome Environment Art & Unit Stamps) */
(() => {
  const BD = window.BattleDraw;
  const { INK, LKS } = BD.CONST;
  const { TEAMS, TIERS, BY, CUSTOM_ENV, state: S } = BD;

  const gmCv = document.getElementById('gameCanvas'), gmCtx = gmCv.getContext('2d');
  const PATS = {}, STAMPS = {}, masks = {}, sMasks = {};
  const tmpCv = document.createElement('canvas'), tmpCtx = tmpCv.getContext('2d');
  LKS.forEach(k => {
    masks[k] = document.createElement('canvas');
    sMasks[k] = document.createElement('canvas');
  });

function mkNoisePat(c0,c1,c2,fn){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256),d=im.data;
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const v=Math.sin(x*.09817+Math.cos(y*.07363)*2)+Math.cos(y*.12272-Math.sin(x*.07363)*2),p=v>.55?c2:v<-.55?c0:c1,i=(y*256+x)*4;
    d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=255;
  }
  g.putImageData(im,0,0);if(fn)fn(g);return gmCtx.createPattern(c,'repeat');
}
function mkPat(bg,fn){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,64,64);fn(g);return gmCtx.createPattern(c,'repeat');}
function bakePatterns(){
  PATS.plains=mkNoisePat([184,220,122],[201,232,144],[214,240,162],g=>{g.strokeStyle='#7ca942';g.lineWidth=1.6;for(let i=0;i<28;i++){const x=(i*73)%246+5,y=(i*137)%246+5;g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y-5);g.moveTo(x,y);g.lineTo(x+3,y-5);g.stroke();if(i%4===0){g.fillStyle='#fef08a';g.fillRect(x+6,y-3,3,3);}}});
  PATS.forest=mkNoisePat([122,168,90],[140,186,106],[156,200,120],g=>{g.fillStyle='#92400e';for(let i=0;i<22;i++)g.fillRect((i*97)%248,(i*151)%248,4,2.5);});
  PATS.winter=mkNoisePat([220,236,250],[235,245,254],[248,252,255],g=>{g.strokeStyle='#bfd9f2';g.lineWidth=2;for(let y=32;y<256;y+=64){g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(128,y-14,256,y);g.stroke();}});
  PATS.desert=mkNoisePat([224,192,134],[240,212,158],[248,224,176],g=>{g.strokeStyle='#cfa763';g.lineWidth=2;for(let y=28;y<256;y+=56){g.beginPath();g.moveTo(0,y);g.bezierCurveTo(85,y-14,170,y+14,256,y);g.stroke();}});
  PATS.warzone=mkNoisePat([156,142,126],[176,162,145],[190,176,158],g=>{for(let i=0;i<14;i++){g.fillStyle='rgba(58,48,40,.25)';g.beginPath();g.arc((i*89+24)%240,(i*131+20)%240,8+(i%5)*2,0,6.28);g.fill();}});
  PATS.blank=mkPat('#f8fafc',g=>{g.strokeStyle='rgba(148,163,184,.25)';g.strokeRect(0,0,32,32);g.strokeRect(32,32,32,32);});
  PATS.water=mkPat('#2aacf0',g=>{g.strokeStyle='rgba(224,247,255,.55)';g.lineWidth=2;g.beginPath();g.arc(18,20,10,.3,2.5);g.moveTo(36,46);g.arc(46,46,10,.4,2.6);g.stroke();});
  PATS.ice=mkPat('#b8f1fe',g=>{g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.8;g.beginPath();g.moveTo(8,18);g.lineTo(28,8);g.lineTo(44,20);g.moveTo(22,52);g.lineTo(48,38);g.stroke();});
  PATS.lava=mkPat('#7c1d13',g=>{g.strokeStyle='#f97316';g.lineWidth=5;g.beginPath();g.moveTo(0,16);g.lineTo(26,32);g.lineTo(64,20);g.moveTo(18,64);g.lineTo(36,34);g.stroke();g.strokeStyle='#fde047';g.lineWidth=2;g.stroke();});
  PATS.cwall=mkPat('#9aa7ba',g=>{g.strokeStyle='#475569';g.lineWidth=1.5;for(let y=0;y<64;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(64,y);g.stroke();for(let x=((y/16)%2)*16;x<64;x+=32){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+16);g.stroke();}}});
  PATS.wall=mkPat('#7c756d',g=>{g.strokeStyle='#3f3b37';g.lineWidth=1.5;for(const[x,y]of[[14,14],[42,16],[26,38],[54,44],[10,52]]){g.beginPath();g.arc(x,y,9,0,6.28);g.stroke();}});
}

function drawEnvArt(g,id,bm='plains',tk='red',now=0,erupt=0){
  const tm=TEAMS[tk]||TEAMS.red;g.save();g.strokeStyle=INK;g.lineWidth=2;g.lineCap=g.lineJoin='round';
  const poly=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.stroke();};
  const puff=(x,y,r,c,hi)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();if(hi){g.fillStyle=hi;g.beginPath();g.arc(x-r*.26,y-r*.28,r*.52,0,6.283);g.fill();}g.stroke();};
  if(id==='tree'){
    g.fillStyle='rgba(15,23,42,.2)';g.beginPath();g.ellipse(1,16,21,8,0,0,6.283);g.fill();
    if(bm==='winter'){
      poly([[-5,7],[5,7],[6,18],[-6,18]],'#5c3a21');
      for(const[y,w,h]of[[8,24,18],[-2,20,16],[-12,15,14]]){
        poly([[0,y-h],[w,y],[-w,y]],'#0f766e');
        poly([[0,y-h],[w*.68,y-h*.38],[w*.25,y-h*.25],[0,y-h*.42],[-w*.3,y-h*.25],[-w*.68,y-h*.38]],'#f8fafc');
      }
    }else if(bm==='desert'){
      g.fillStyle='#16a34a';
      g.beginPath();g.roundRect(-17,-8,7,14,3.5);g.roundRect(-13,0,10,6,2);g.fill();g.stroke();
      g.beginPath();g.roundRect(10,-13,7,15,3.5);g.roundRect(3,-4,10,6,2);g.fill();g.stroke();
      g.beginPath();g.roundRect(-6.5,-22,13,39,6.5);g.fill();g.stroke();
      g.strokeStyle='#86efac';g.lineWidth=1.4;g.beginPath();g.moveTo(-2,-18);g.lineTo(-2,13);g.moveTo(2.5,-18);g.lineTo(2.5,13);g.stroke();
      g.strokeStyle=INK;g.lineWidth=1.6;for(const[x,y]of[[-4,-23],[0,-25],[4,-23]]){g.fillStyle='#f472b6';g.beginPath();g.arc(x,y,3.2,0,6.283);g.fill();g.stroke();}
      g.fillStyle='#fde047';g.beginPath();g.arc(0,-23,2,0,6.283);g.fill();
    }else if(bm==='warzone'){
      g.fillStyle='#3b2f2f';g.beginPath();g.moveTo(-7,17);g.lineTo(-4,-2);g.lineTo(-19,-15);g.lineTo(-15,-18);g.lineTo(-3,-7);g.lineTo(-1,-23);g.lineTo(3,-19);g.lineTo(2,-6);g.lineTo(18,-17);g.lineTo(20,-13);g.lineTo(5,-1);g.lineTo(8,17);g.closePath();g.fill();g.stroke();
      g.strokeStyle='#f97316';g.lineWidth=1.5;g.beginPath();g.moveTo(-2,10);g.lineTo(1,1);g.lineTo(-4,-6);g.moveTo(3,-2);g.lineTo(11,-9);g.stroke();
    }else{
      const c1=bm==='forest'?'#14532d':'#15803d',c2=bm==='forest'?'#166534':'#16a34a',hi=bm==='forest'?'#22c55e':'#86efac';
      poly([[-6,5],[6,5],[8,18],[-8,18]],'#78350f');
      puff(-12,-1,14,c1,c2);puff(12,0,13.5,c1,c2);puff(0,3,14,c2,hi);puff(0,-11,16.5,c2,hi);
    }
  }else if(id==='bush'){
    g.fillStyle='rgba(15,23,42,.16)';g.beginPath();g.ellipse(0,6,14,5,0,0,6.283);g.fill();
    puff(-6,1,7.5,'#15803d','#22c55e');puff(6,1,7.5,'#15803d','#22c55e');puff(0,-3,8.5,'#16a34a','#4ade80');
    g.fillStyle='#ef4444';for(const[x,y]of[[-5,1],[4,-2],[1,3]]){g.beginPath();g.arc(x,y,1.6,0,6.283);g.fill();}
  }else if(id==='boulder'){
    g.fillStyle='rgba(15,23,42,.22)';g.beginPath();g.ellipse(1,12,22,9,0,0,6.283);g.fill();
    poly([[-19,8],[-21,-4],[-10,-18],[7,-19],[19,-9],[21,6],[11,16],[-9,16]],'#64748b');
    g.fillStyle='#cbd5e1';g.beginPath();g.moveTo(-20,-4);g.lineTo(-10,-18);g.lineTo(7,-19);g.lineTo(2,-5);g.lineTo(-9,-1);g.closePath();g.fill();
    g.fillStyle='#475569';g.beginPath();g.moveTo(2,-5);g.lineTo(19,-9);g.lineTo(21,6);g.lineTo(11,16);g.lineTo(-9,16);g.lineTo(-9,-1);g.closePath();g.fill();
    g.strokeStyle=INK;g.beginPath();g.moveTo(-20,-4);g.lineTo(-9,-1);g.lineTo(2,-5);g.lineTo(7,-19);g.moveTo(2,-5);g.lineTo(11,16);g.moveTo(-9,-1);g.lineTo(-9,16);g.stroke();
    poly([[-22,11],[-15,6],[-10,13],[-17,17]],'#94a3b8');poly([[13,12],[20,8],[23,14],[16,17]],'#475569');
  }else if(id==='geyser'){
    poly([[-21,5],[-17,-9],[-6,-17],[8,-17],[19,-8],[21,6],[12,16],[-11,16]],'#78716c');
    poly([[-15,3],[-12,-7],[-3,-12],[6,-12],[14,-6],[15,4],[8,11],[-8,11]],'#a8a29e');
    g.fillStyle='#0f766e';g.beginPath();g.ellipse(0,-1,11,7.5,0,0,6.283);g.fill();g.stroke();
    const pr=5.5+Math.sin(now*.008)*1.2;g.fillStyle='#22d3ee';g.beginPath();g.ellipse(0,-1,pr*1.3,pr*.85,0,0,6.283);g.fill();
    g.fillStyle='#e0f2fe';for(let i=0;i<3;i++){const a=now*.004+i*2.1;g.beginPath();g.arc(Math.cos(a)*4,-1+Math.sin(a)*2.5,1.8,0,6.283);g.fill();}
    const wy=(now*.03)%14;g.strokeStyle='rgba(224,242,254,.75)';g.lineWidth=2;g.beginPath();g.arc(-3,-7-wy,3.5,0,4.5);g.moveTo(5,-4-wy*.7);g.arc(3,-4-wy*.7,2.8,0,4.5);g.stroke();
    if(erupt>0){g.strokeStyle='#bae6fd';g.fillStyle='rgba(240,249,255,.92)';g.lineWidth=2;g.beginPath();g.moveTo(-7,0);g.lineTo(-12,-28*erupt);g.arc(0,-28*erupt,12,Math.PI,0);g.lineTo(7,0);g.closePath();g.fill();g.stroke();}
  }else if(id==='sandbag'){
    const bag=(x,y)=>{g.fillStyle='#d6c39c';g.beginPath();g.roundRect(x-6.5,y-4,13,8,3.5);g.fill();g.fillStyle='#e7d8b9';g.beginPath();g.roundRect(x-5.5,y-3,11,3,2);g.fill();g.stroke();g.beginPath();g.moveTo(x,y-3.5);g.lineTo(x,y+3.5);g.stroke();};
    bag(0,4);bag(0,-4);bag(7,0);
  }else if(id==='hedgehog'){
    g.fillStyle='rgba(15,23,42,.2)';g.beginPath();g.ellipse(0,8,16,6,0,0,6.283);g.fill();
    const beam=(x1,y1,x2,y2)=>{g.strokeStyle=INK;g.lineWidth=7.5;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.strokeStyle='#64748b';g.lineWidth=4.2;g.stroke();g.strokeStyle='#cbd5e1';g.lineWidth=1.3;g.beginPath();g.moveTo(x1-1,y1-1);g.lineTo(x2-1,y2-1);g.stroke();};
    beam(-14,-11,14,11);beam(14,-11,-14,11);beam(-2,-15,2,15);
    g.fillStyle='#e2e8f0';g.strokeStyle=INK;g.lineWidth=1.6;g.beginPath();g.arc(0,0,4,0,6.283);g.fill();g.stroke();
  }else if(id==='c4'){
    const blink=Math.sin(now*.012)>-.2;if(blink){g.fillStyle='rgba(239,68,68,.24)';g.beginPath();g.arc(0,-1,15,0,6.283);g.fill();}
    for(const y of[-6.5,1]){g.fillStyle='#848b66';g.beginPath();g.roundRect(-11,y,22,6.5,2);g.fill();g.stroke();}
    g.fillStyle='#1e293b';g.fillRect(-4,-7.5,8,16);g.strokeRect(-4,-7.5,8,16);
    g.strokeStyle='#facc15';g.lineWidth=1.5;g.beginPath();g.moveTo(-7,-3);g.quadraticCurveTo(0,-10,5,-2);g.stroke();
    g.strokeStyle='#ef4444';g.beginPath();g.moveTo(7,4);g.quadraticCurveTo(0,9,-4,2);g.stroke();
    g.fillStyle=blink?'#ef4444':'#7f1d1d';g.strokeStyle=INK;g.beginPath();g.arc(0,0,3,0,6.283);g.fill();g.stroke();
  }else if(id==='mine'){g.scale(.62,.62);
    g.fillStyle='#4d5d3b';g.beginPath();g.arc(0,1,11.5,0,6.283);g.fill();g.stroke();
    g.fillStyle='#94a3b8';g.beginPath();g.arc(0,0,7,0,6.283);g.fill();g.stroke();
    g.fillStyle=INK;for(const a of[.8,2.35,3.9,5.5]){g.beginPath();g.arc(Math.cos(a)*9,1+Math.sin(a)*9,1.2,0,6.283);g.fill();}
    g.fillStyle=Math.sin(now*.01)>0?'#ef4444':'#991b1b';g.beginPath();g.arc(0,0,2.4,0,6.283);g.fill();
  }else if(id==='barrel'){
    g.fillStyle='rgba(15,23,42,.2)';g.beginPath();g.ellipse(0,12,12,5,0,0,6.283);g.fill();
    g.fillStyle='#dc2626';g.beginPath();g.roundRect(-11,-13,22,26,4);g.fill();g.stroke();
    g.fillStyle='#facc15';g.fillRect(-10,-4,20,7);g.strokeRect(-10,-4,20,7);
    g.fillStyle='#ef4444';g.beginPath();g.ellipse(0,-11,10,3.2,0,0,6.283);g.fill();g.stroke();
    g.strokeStyle=INK;g.lineWidth=1.8;g.beginPath();g.moveTo(-11,5);g.lineTo(11,5);g.stroke();
  }else if(id==='trench'){
    g.fillStyle='#926239';g.beginPath();g.roundRect(-22,-13,44,26,9);g.fill();g.stroke();
    g.fillStyle='#3b2516';g.beginPath();g.roundRect(-16,-8,32,16,5);g.fill();g.stroke();
    g.fillStyle='#a16207';g.lineWidth=1.4;for(let x=-12;x<=10;x+=6){g.fillRect(x,-6,4,12);g.strokeRect(x,-6,4,12);}
  }
  g.restore();
}

function drawTower(g,tk='red',R=33,now=0){
  const tm=TEAMS[tk]||TEAMS.red,s=R/32;g.save();g.scale(s,s);g.strokeStyle=INK;g.lineJoin='round';
  g.fillStyle='rgba(15,23,42,.24)';g.beginPath();g.arc(2,4,32.5,0,6.28);g.fill();
  g.fillStyle='#64748b';g.lineWidth=2;g.beginPath();for(let i=0;i<8;i++){const a=i*.7854+.3927;i?g.lineTo(Math.cos(a)*32,Math.sin(a)*32):g.moveTo(Math.cos(a)*32,Math.sin(a)*32);}g.closePath();g.fill();g.stroke();
  g.fillStyle=PATS.cwall||'#94a3b8';g.beginPath();g.arc(0,0,27.5,0,6.28);g.fill();g.stroke();
  for(let i=0;i<4;i++){g.save();g.rotate(i*1.57+.785);g.fillStyle='#0f172a';g.fillRect(21,-1.6,5,3.2);g.restore();}
  g.fillStyle='#334155';g.beginPath();g.arc(0,0,19.5,0,6.28);g.fill();g.stroke();
  for(let i=0;i<8;i++){g.save();g.rotate(i*.7854);g.fillStyle='#cbd5e1';g.beginPath();g.roundRect(18,-5,8.8,10,2);g.fill();g.stroke();g.restore();}
  g.fillStyle='#1e293b';g.beginPath();g.arc(-6,5,5,0,6.28);g.fill();g.stroke();
  g.fillStyle='#f97316';g.beginPath();g.arc(-6,5,3.4+Math.sin(now*.01)*.5,0,6.28);g.fill();
  const fl=Math.sin(now*.008)*2.5;g.lineWidth=2;g.beginPath();g.moveTo(3,3);g.lineTo(3,-15);g.stroke();
  g.fillStyle=tm.c;g.lineWidth=1.5;g.beginPath();g.moveTo(3,-14);g.quadraticCurveTo(11,-15+fl,17,-11+fl);g.lineTo(13,-8+fl*.5);g.lineTo(17,-5+fl);g.lineTo(3,-6);g.closePath();g.fill();g.stroke();
  g.restore();
}

function dst(c,st,x,y,w,h,big){if(!st._bb){const W=st.width,d=st.getContext('2d').getImageData(0,0,W,W).data;let a=W,b=0,e=W,f=0;for(let j=0;j<W;j++)for(let i=0;i<W;i++)if(d[(j*W+i)*4+3]>30){if(i<a)a=i;if(i>b)b=i;if(j<e)e=j;if(j>f)f=j;}st._bb=[a,e,Math.max(1,b-a+1),Math.max(1,f-e+1)];}
  const[sx,sy,sw,sh]=st._bb,s=Math.min(w*.92/sw,h*.92/sh,big?9:w/96);c.drawImage(st,sx,sy,sw,sh,x+w/2-sw*s/2,y+h/2-sh*s/2,sw*s,sh*s);}
function enhance(cv){const W=cv.width,g=cv.getContext('2d');g.save();g.globalCompositeOperation='source-atop';
  const gr=g.createLinearGradient(0,10,0,86);gr.addColorStop(0,'rgba(255,255,255,.30)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(15,23,42,.32)');g.fillStyle=gr;g.fillRect(0,0,W,W);
  const rg=g.createRadialGradient(34,32,4,50,54,48);rg.addColorStop(0,'rgba(255,255,255,.2)');rg.addColorStop(1,'rgba(0,0,0,.16)');g.fillStyle=rg;g.fillRect(0,0,W,W);
  for(let i=0;i<160;i++){g.fillStyle=i%2?'rgba(255,255,255,.08)':'rgba(15,23,42,.08)';g.fillRect((i*37)%W,(i*61)%W,2,2);}g.restore();}
function getStamp(id,tk,gear,wep,tot,dis,wo,vis){const c=rawStamp(id,tk,gear,wep,tot,dis,wo,vis);if(!c._fx){c._fx=1;if(!(BY[id]&&BY[id].env))enhance(c);}return c;}
function rawStamp(id,tk='red',gear='diamond',wep='sword',tot=false,dis=false,wo=null,vis=''){
  const biome=S.biome;
  const bmKey=id==='tree'?biome:'_';
  const key=`${id}_${tk}_${gear}_${wep}_${tot?1:0}_${bmKey}_${dis?'d':''}_${wo||''}_${vis||''}`;if(STAMPS[key])return STAMPS[key];
  const N=(BY[id]&&BY[id].env)?96:128,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),tm=TEAMS[tk]||TEAMS.red;let it=BY[id]||BY.knight;const vo={};if(vis)for(const kv of vis.split(';')){const p=kv.split('=');vo[p[0]]=p[1];}if(vo.hd||vo.bc||vo.sh)it=Object.assign({},it,vo.hd?{hd:vo.hd}:{},vo.bc?{bc:vo.bc}:{},vo.sh?{sh:vo.sh}:{});
  g.save();g.translate(N/2,N/2+4);if(id==='__wi')g.globalAlpha=0;g.strokeStyle=INK;g.lineWidth=2;g.lineCap=g.lineJoin='round';
  const cir=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(x-r*.28,y-r*.28,r*.45,0,6.283);g.fill();g.strokeStyle=INK;g.beginPath();g.arc(x,y,r,0,6.283);g.stroke();};
  const bx=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.roundRect(x+1,y+1,w-2,h*.38,Math.max(1,r-1));g.fill();g.strokeStyle=INK;g.beginPath();g.roundRect(x,y,w,h,r);g.stroke();};
  const ln=(x1,y1,x2,y2,w,c)=>{g.lineCap='round';g.strokeStyle=INK;g.lineWidth=w+1.6;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.strokeStyle=c;g.lineWidth=w;g.stroke();g.lineWidth=2;};
  const pl=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.lineWidth=1.4;g.strokeStyle=INK;g.stroke();g.lineWidth=2;};
  const el=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.283);g.fill();g.lineWidth=1.4;g.strokeStyle=INK;g.stroke();g.lineWidth=2;};
  if(it.env){
    if(id==='castleTower'){g.translate(0,-4);drawTower(g,tk,27,0);g.restore();return STAMPS[key]=cv;}
    if(CUSTOM_ENV.has(id)){g.translate(0,-3);const sc=id==='tree'||id==='boulder'||id==='geyser'||id==='trench'?1.35:id==='bush'?1.85:1.65;g.scale(sc,sc);drawEnvArt(g,id,biome,tk,150,0);g.restore();return STAMPS[key]=cv;}
    if(it.env==='liq'){cir(0,-4,24,id==='water'?'#e6cf95':id==='lava'?'#1c1917':'#f8fafc');g.fillStyle=PATS[id];g.beginPath();g.arc(0,-4,19,0,6.28);g.fill();g.stroke();}
    else if(id==='mgnest'){g.strokeStyle='#57534e';g.lineWidth=8;g.beginPath();g.arc(0,-2,18,-1.3,1.3);g.stroke();g.lineWidth=1.8;g.strokeStyle=INK;cir(-2,-2,6,tm.c);g.fillStyle=INK;g.fillRect(3,-6,20,3.5);g.fillRect(3,-1,20,3.5);}
    else if(id==='autoturret'){g.lineWidth=3.5;for(const a of[.6,2.7,4.7]){g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*18,Math.sin(a)*18);g.stroke();}cir(0,0,10,'#475569');cir(0,0,6.5,tm.c);g.fillStyle=INK;g.fillRect(6,-4,16,3);g.fillRect(6,1,16,3);}
    else if(id==='cwall'||id==='wall'){bx(-23,-11,46,22,4,id==='cwall'?'#94a3b8':'#78716c');if(id==='cwall')for(const x of[-15,0,15])bx(x-4.5,-16,9,7,1.5,'#cbd5e1');}
    else if(id==='milBase'){g.scale(1.9,1.9);bx(-23,-15,46,30,6,'#3f6212');bx(-14,-9,28,18,3,'#4d7c0f');cir(9,-4,6,'#cbd5e1');g.strokeStyle=tm.c;g.strokeRect(-12,-6,12,12);}
    else if(id==='runway'){bx(-44,-18,88,36,5,'#1e293b');g.fillStyle='#e2e8f0';for(let y=-12;y<=12;y+=6){g.fillRect(-39,y-1.5,7,3);g.fillRect(32,y-1.5,7,3);}g.fillStyle=tm.c;g.fillRect(-27,-16,3,32);g.strokeStyle='#facc15';g.lineWidth=2.4;g.setLineDash([8,6]);g.beginPath();g.moveTo(-22,0);g.lineTo(28,0);g.stroke();g.setLineDash([]);}
    else if(id==='aa'){g.scale(2.3,2.3);bx(-14,-8,28,22,5,'#4d5d2c');g.fillStyle=tm.c;g.fillRect(-14,9,28,3);ln(-8,4,8,-10,5,'#475569');ln(-3,7,13,-7,5,'#475569');cir(9,-11,2.6,'#dc2626');cir(14,-8,2.6,'#dc2626');el(-9,-9,5.5,3,'#cbd5e1');ln(-9,-6,-9,-2,1.6,'#94a3b8');}
    else if(id==='helipad'){cir(0,0,37,'#334155');g.strokeStyle='#facc15';g.lineWidth=3;g.beginPath();g.arc(0,0,29,0,6.283);g.stroke();g.fillStyle='#f8fafc';g.fillRect(-12,-15,6,30);g.fillRect(6,-15,6,30);g.fillRect(-12,-3,24,6);g.fillStyle=tm.c;for(const[x,y]of[[-31,-31],[31,-31],[-31,31],[31,31]]){g.beginPath();g.arc(x*.8,y*.8,3.4,0,6.283);g.fill();}}
    g.restore();return STAMPS[key]=cv;
  }
  if(it.veh)g.scale(1.45,1.45);
  if(id==='tank'){for(const y of[-19,11]){bx(-24,y,48,8,3,'#1e293b');g.strokeStyle='#64748b';g.lineWidth=1;for(let x=-21;x<=21;x+=5){g.beginPath();g.moveTo(x,y+1.5);g.lineTo(x,y+6.5);g.stroke();}g.lineWidth=2;}pl([[-21,-11],[19,-11],[24,-5],[24,5],[19,11],[-21,11]],'#556b2f');g.fillStyle=tm.c;g.fillRect(-19,-9,5,18);bx(-9,-8.5,15,17,4,'#6b8e23');ln(5,0,28,0,4.4,'#3f4a2a');bx(25,-3.6,6,7.2,1.5,'#334155');cir(-2,0,5,'#4d5d2c');ln(-4,-6.4,2,-6.4,1.8,'#1e293b');g.restore();return STAMPS[key]=cv;}
  if(id==='heli'){ln(-27,0,-7,0,3.2,'#334155');pl([[-28,-1],[-24,-8],[-22,-1]],'#475569');ln(-2,-13,5,-13,2.4,'#334155');ln(-2,13,5,13,2.4,'#334155');bx(-3,-16,9,3.2,1,'#475569');bx(-3,12.8,9,3.2,1,'#475569');bx(-10,-8,24,16,8,tm.c);pl([[6,-5.5],[15,-3.2],[15,3.2],[6,5.5]],'#7dd3fc');cir(-27,0,3,'#94a3b8');cir(-1,0,2.6,'#334155');g.restore();return STAMPS[key]=cv;}
  if(id==='jet'){pl([[27,0],[8,-3],[-2,-21],[-10,-21],[-8,-3],[-20,-9],[-24,-9],[-19,0],[-24,9],[-20,9],[-8,3],[-10,21],[-2,21],[8,3]],'#cbd5e1');bx(-20,-2.8,44,5.6,2.8,'#94a3b8');cir(9,0,3.8,'#38bdf8');ln(-22,0,-28,0,3,'#f97316');cir(-5,-14,2.4,tm.c);cir(-5,14,2.4,tm.c);g.restore();return STAMPS[key]=cv;}
  if(id==='bomber'){pl([[24,0],[-2,-26],[-8,-18],[-12,-22],[-16,-10],[-20,-12],[-18,0],[-20,12],[-16,10],[-12,22],[-8,18],[-2,26]],'#334155');pl([[24,0],[6,-6],[-14,-3],[-14,3],[6,6]],'#475569');cir(11,0,3,'#7dd3fc');cir(-4,-12,2.4,tm.c);cir(-4,12,2.4,tm.c);g.restore();return STAMPS[key]=cv;}
  g.scale(1.5,1.5);
  if(id==='drone'){ln(-7,-7,7,7,2,'#334155');ln(-7,7,7,-7,2,'#334155');for(const[x,y]of[[-8,-8],[8,-8],[-8,8],[8,8]])cir(x,y,3.4,'#94a3b8');cir(0,0,4.6,tm.c);cir(0,0,1.6,'#ef4444');g.restore();return STAMPS[key]=cv;}
  if(id==='bee'){el(-1,-7,4,2.4,'rgba(224,242,254,.85)');el(-1,7,4,2.4,'rgba(224,242,254,.85)');el(0,0,8,5.4,'#facc15');g.fillStyle=INK;g.fillRect(-3,-5,2.2,10);g.fillRect(2,-4.6,2.2,9.2);pl([[8,0],[11,-1],[11,1]],'#1e293b');g.restore();return STAMPS[key]=cv;}
  g.scale(1.85,1.85);
  const eye=(x,y)=>{g.fillStyle='#fff';g.beginPath();g.arc(x+1,y,1.6,0,6.28);g.arc(x+3.8,y,1.6,0,6.28);g.fill();g.fillStyle=INK;g.beginPath();g.arc(x+1.4,y,1,0,6.28);g.arc(x+4.2,y,1,0,6.28);g.fill();};
  if(id==='creeper'){for(const x of[-4.6,-1.4,1.6,4.6])bx(x-1.7,4.5,3.4,5,1,'#15803d');bx(-4.6,-4.2,9.2,9.2,1.2,'#22c55e');g.fillStyle=tm.c;g.fillRect(-4.2,3,8.4,1.8);bx(-5.4,-13.8,10.8,9.8,1.3,'#4ade80');g.fillStyle=INK;g.fillRect(-3.6,-11.4,2.4,2.4);g.fillRect(1.4,-11.4,2.4,2.4);g.fillRect(-1.1,-8.8,2.4,2.5);g.fillRect(-2.5,-7.2,1.7,2.4);g.fillRect(1,-7.2,1.7,2.4);g.restore();return STAMPS[key]=cv;}
  if(id==='warden'){bx(-7,5.5,5.5,5,1.5,'#091e26');bx(1.5,5.5,5.5,5,1.5,'#091e26');bx(-9,-6,18,13,3.5,'#0d2d3a');cir(0,-.5,4.2,'#22d3ee');g.strokeStyle='#e2dec9';for(const y of[-2.6,0,2.6]){g.beginPath();g.moveTo(-6,y);g.lineTo(-2,y);g.moveTo(6,y);g.lineTo(2,y);g.stroke();}g.strokeStyle=INK;g.fillStyle=tm.c;g.fillRect(-8,5,16,2);bx(-13,-5,4.4,12,2,'#113c4a');bx(8.6,-5,4.4,12,2,'#113c4a');bx(-7.4,-14.5,14.8,9,2.8,'#0d2d3a');g.strokeStyle='#2dd4bf';g.lineWidth=2.5;g.beginPath();g.moveTo(-7,-12);g.quadraticCurveTo(-13,-16,-8,-19);g.moveTo(7,-12);g.quadraticCurveTo(13,-16,8,-19);g.stroke();g.restore();return STAMPS[key]=cv;}
  if(id==='steve'){const tr=TIERS[gear]||TIERS.diamond;bx(-4.4,3.8,4,5.5,1,'#312e81');bx(.4,3.8,4,5.5,1,'#312e81');bx(-5.4,-4.4,10.8,8.5,1.5,tr.c);g.fillStyle=tm.c;g.fillRect(-4.8,2.3,9.6,1.9);bx(-4.8,-13.2,9.6,9,1.3,'#d69e72');bx(-5.3,-14,10.6,4,1.2,tr.c);eye(-1.8,-8.6);if(tot){bx(-10.5,-2.5,4.8,6.8,1.2,'#facc15');g.fillStyle='#10b981';g.fillRect(-9.2,-1,2.2,1.6);}g.save();g.translate(7,-.5);g.rotate(-.3);if(wep==='trident'){g.strokeStyle='#14b8a6';g.beginPath();g.moveTo(0,4);g.lineTo(0,-11);g.moveTo(-3,-7);g.lineTo(-3,-11);g.moveTo(3,-7);g.lineTo(3,-11);g.moveTo(-3,-7);g.lineTo(3,-7);g.stroke();}else if(wep==='bow'||wep==='crossbow'){g.strokeStyle='#78350f';g.beginPath();g.arc(0,-1,6,-1.2,1.2);g.stroke();}else bx(-1.8,-11,3.6,9.5,1,wep==='mace'?'#64748b':tr.c);g.restore();g.restore();return STAMPS[key]=cv;}
  if(id==='caseoh'){bx(-6,8,5,4,1.5,'#1e293b');bx(1,8,5,4,1.5,'#1e293b');cir(0,1.5,11,'#fb923c');g.fillStyle=tm.c;g.fillRect(-7,5,14,2.8);cir(0,-9,5.5,'#fde68a');bx(-7.5,-10.5,2.5,5,1,'#ef4444');bx(5,-10.5,2.5,5,1,'#ef4444');eye(-1,-9);cir(9.5,1,3.5,'#f59e0b');g.restore();return STAMPS[key]=cv;}
  if(id==='dragon'){const c='#dc2626';pl([[-3,-3],[-16,-18],[-11,-11],[-9,-19],[-4,-10],[1,-13],[2,-3]],'#ea580c');ln(-7,3,-17,8,3.4,c);pl([[-17,6],[-21,10],[-16,10]],'#f97316');el(0,1.5,9,7.6,c);el(1.5,4,6,4.2,'#fcd34d');bx(-4.6,6,3.8,5,1.2,c);bx(1,6,3.8,5,1.2,c);for(const x of[-5,-1,3])pl([[x,-6],[x+2,-10],[x+4,-6]],'#f97316');ln(5,-2,9,-8,5,c);bx(7,-13.4,10,6.6,2.6,c);pl([[8,-13],[6,-20],[11,-14]],'#fde68a');g.fillStyle='#fde047';g.fillRect(12,-11.4,2.6,2);g.fillStyle=INK;g.fillRect(13.2,-11.4,1,2);g.fillRect(16,-9.4,1.2,1.2);g.restore();return STAMPS[key]=cv;}
  if(id==='trex'){const c='#15803d';pl([[-8,0],[-19,5],[-8,6]],c);bx(-6,4,6,8,2,c);el(0,0,9.8,7.8,c);el(1,3,6,4.4,'#86efac');ln(5,3,8,5,1.6,c);bx(3,-11,15,8,3,c);pl([[4,-3],[17,-3],[16,0],[5,1]],'#b91c1c');g.fillStyle='#fff';for(let x=6;x<=15;x+=3)pl([[x,-3],[x+1.4,-3],[x+.7,-.4]],'#fff');g.fillStyle='#fde047';g.fillRect(8,-9,2.4,2);g.fillStyle=INK;g.fillRect(9,-9,1,2);g.fillStyle='#166534';g.fillRect(-4,-6,2,3);g.fillRect(0,-7,2,3);g.restore();return STAMPS[key]=cv;}
  if(id==='golem'){bx(-7,5,5.6,6,1.5,'#57534e');bx(1.4,5,5.6,6,1.5,'#57534e');bx(-14.5,-3,6,10,2,'#78716c');bx(8.5,-3,6,10,2,'#78716c');bx(-9.5,-7,19,15,3,'#8b8680');bx(-4.8,-14.5,9.6,8,2,'#a8a29e');g.fillStyle='#22d3ee';g.fillRect(-3,-11.4,2.2,1.8);g.fillRect(.8,-11.4,2.2,1.8);g.fillRect(-1,-3,2,6);g.fillRect(-4,-.6,8,1.6);g.strokeStyle=INK;g.lineWidth=1;g.beginPath();g.moveTo(-8,-6);g.lineTo(-5,-2);g.moveTo(8,4);g.lineTo(5,7);g.stroke();g.lineWidth=2;g.fillStyle=tm.c;g.fillRect(-9,5.6,18,2);g.restore();return STAMPS[key]=cv;}
  if(id==='slime'){g.fillStyle='#4ade80';g.beginPath();g.moveTo(-10,7);g.quadraticCurveTo(-10,-8,0,-8);g.quadraticCurveTo(10,-8,10,7);g.closePath();g.fill();g.stroke();el(-4,-3,3,1.8,'rgba(255,255,255,.55)');g.fillStyle='#fff';g.beginPath();g.arc(-3,0,2.2,0,6.28);g.arc(3,0,2.2,0,6.28);g.fill();g.fillStyle=INK;g.beginPath();g.arc(-2.5,.2,1.1,0,6.28);g.arc(3.5,.2,1.1,0,6.28);g.fill();g.fillRect(-2,3.4,4,1);g.fillStyle=tm.c;g.fillRect(-6,5.4,12,1.6);g.restore();return STAMPS[key]=cv;}
  if(id==='beehive'){bx(-9,3,18,7,3.5,'#f59e0b');bx(-8,-3,16,7,3.5,'#fbbf24');bx(-6,-8.5,12,6,3,'#fcd34d');bx(-3.6,-12,7.2,4,2,'#fde68a');g.fillStyle=INK;g.beginPath();g.ellipse(0,6.6,2.4,2,0,0,6.28);g.fill();g.fillStyle=tm.c;g.fillRect(-9,9,18,1.8);g.restore();return STAMPS[key]=cv;}
  if(id==='ant'){for(const[x,r]of[[-5,3.2],[0,2.5],[4.5,3]])cir(x,2,r,'#27272a');cir(-5,2,1.6,tm.c);g.restore();return STAMPS[key]=cv;}
  if(it.cat==='animals'){const c=({sheep:'#f8fafc',cat:'#fb923c',boar:'#78350f',rhino:'#94a3b8',elephant:'#9ca3af'})[id]||'#94a3b8',big=id==='rhino'||id==='elephant';
    if(id==='cat')ln(-8,0,-13,-8,2.4,c);
    bx(-7.4,4,3.8,6,1,c);bx(3.6,4,3.8,6,1,c);bx(-9,-4,18,10.4,5,c);
    if(id==='sheep'){for(const[x,y]of[[-6,-2],[-2,-4],[3,-3],[-4,2],[1,2],[6,0]])cir(x,y,3.6,'#fff');cir(9,-1,3.8,'#334155');}
    else if(id==='cat'){cir(8,-2,4.6,c);pl([[5,-5],[6,-10],[9,-6]],c);pl([[9,-6],[12,-10],[12,-4]],c);g.strokeStyle='#9a3412';g.lineWidth=1.2;for(const x of[-5,-1,3]){g.beginPath();g.moveTo(x,-4);g.lineTo(x,0);g.stroke();}g.lineWidth=2;}
    else if(id==='boar'){cir(8,-1,5,c);pl([[8,2],[14,-1],[10,4]],'#fff');pl([[10,-4],[12,-9],[13,-3]],'#451a03');g.fillStyle='#1c1917';g.fillRect(-8,-5,12,1.6);}
    else if(id==='rhino'){cir(8,-1,5.6,c);pl([[11,-3],[17,-9],[14,0]],'#e5e7eb');pl([[8,-5],[7,-9],[10,-6]],c);g.strokeStyle='#64748b';g.beginPath();g.moveTo(-3,-4);g.lineTo(-3,4);g.moveTo(2,-4);g.lineTo(2,4);g.stroke();}
    else if(id==='elephant'){el(-1,-6,6,5,'#6b7280');cir(8,-2,6,c);ln(11,0,15,8,3,c);pl([[10,3],[16,6],[11,6]],'#fff');}
    else cir(7.4,-1,4.8,c);
    g.fillStyle=tm.c;g.fillRect(-3,-3.6,6,2.2);g.fillStyle=INK;g.fillRect(big?9.6:8.4,-2.6,1.6,1.6);g.restore();return STAMPS[key]=cv;}
  if(it.mnt&&!dis){bx(-9,2,18,8,4,it.mnt);bx(-8,8,3.5,5,1,it.mnt);bx(4.5,8,3.5,5,1,it.mnt);cir(9,-1,4.5,it.mnt);}
  else{bx(-5,5.5,4.2,4,1.5,'#334155');bx(.8,5.5,4.2,4,1.5,'#334155');}
  bx(-5.6,-3.5,11.2,9.5,3.5,it.bc||tm.c);if(vo.bt&&vo.bt!=='none'){bx(-6.2,6.4,5.6,3.4,1.2,vo.bt);bx(.6,6.4,5.6,3.4,1.2,vo.bt);}g.fillStyle=tm.c;g.fillRect(-5.2,1.8,10.4,2.6);
  cir(0,-8.8,5.2,it.sk||'#fde68a');eye(-.6,-9);
  if(it.brd){g.fillStyle=it.brd;g.beginPath();g.arc(1,-6,4,0,Math.PI);g.fill();g.stroke();}
  const hd=it.hd;
  if(hd==='helm'){bx(-5.9,-15,11.8,9.6,3.2,'#cbd5e1');g.fillStyle=INK;g.fillRect(-4.2,-10.2,8.4,1.4);g.fillRect(-.6,-10.2,1.2,5);g.fillStyle=tm.c;g.beginPath();g.moveTo(-1,-15);g.quadraticCurveTo(5,-21,9,-13);g.quadraticCurveTo(4,-16,1,-14.5);g.closePath();g.fill();g.stroke();}
  else if(hd==='kettle'){bx(-5.4,-15,10.8,5,2.4,'#cbd5e1');bx(-7.6,-11,15.2,2,1,'#94a3b8');}
  else if(hd==='crest'){bx(-5.9,-15,11.8,9.6,3.2,'#d4a24c');g.fillStyle=INK;g.fillRect(-4,-10.4,8,1.4);g.fillRect(-.6,-10.4,1.2,6);g.fillStyle=tm.c;g.beginPath();g.moveTo(-6,-14.5);g.quadraticCurveTo(0,-24,6,-14.5);g.lineTo(3,-14.5);g.quadraticCurveTo(0,-19,-3,-14.5);g.closePath();g.fill();g.stroke();}
  else if(hd==='hood'||hd==='ghillie'){g.fillStyle=hd==='ghillie'?'#3f6212':it.bc;g.beginPath();g.moveTo(-6,-8);g.lineTo(0,-16);g.lineTo(6,-8);g.closePath();g.fill();g.stroke();}
  else if(hd==='tac'||hd==='cap'||hd==='capR'||hd==='capB'){bx(-5.8,-14.8,11.6,hd==='capB'?6:4.8,2.2,hd==='capR'?'#dc2626':hd==='capB'?'#1d4ed8':'#3f6212');if(hd==='capR'){pl([[0,-10.6],[8,-10.2],[7,-8.8],[0,-9]],'#b91c1c');g.fillStyle='#fff';g.beginPath();g.arc(0,-12.4,1.9,0,6.28);g.fill();g.fillStyle='#1c1917';g.fillRect(-3.2,-6.2,6.4,1.5);}if(hd==='capB'){g.fillStyle='#fff';g.beginPath();g.arc(0,-12.2,1.5,0,6.283);g.fill();}}
  else if(hd==='band'||hd==='ninja'||hd==='mask'){g.fillStyle=hd==='band'?'#dc2626':'#0f172a';g.fillRect(-5.5,-12.5,11,3);}
  else if(hd==='straw'){bx(-8,-13.5,16,3,1.5,'#fde047');}
  else if(hd==='wiz'){g.fillStyle='#1d4ed8';g.beginPath();g.moveTo(-7,-11);g.lineTo(0,-20);g.lineTo(7,-11);g.closePath();g.fill();g.stroke();}
  else if(hd==='horns'||hd==='vessel'){g.fillStyle='#f8fafc';g.beginPath();g.moveTo(-4,-12);g.lineTo(-7,-18);g.lineTo(-1,-13);g.moveTo(4,-12);g.lineTo(7,-18);g.lineTo(1,-13);g.fill();g.stroke();}
  else if(hd==='ironman'){bx(-5.9,-15,11.8,9.8,3.4,'#dc2626');g.fillStyle='#facc15';g.beginPath();g.roundRect(-4,-12.6,8,6.6,2);g.fill();g.stroke();g.fillStyle='#e0f2fe';g.fillRect(-3,-10.4,2.4,1.1);g.fillRect(.7,-10.4,2.4,1.1);}
  else if(hd==='wing'){bx(-5.6,-14.8,11.2,5.2,2,'#cbd5e1');pl([[-5,-12.5],[-12,-19],[-10,-12]],'#f8fafc');pl([[5,-12.5],[12,-19],[10,-12]],'#f8fafc');}
  else if(hd==='tnt'){bx(-6,-20,12,8,2,'#dc2626');g.fillStyle='#fde047';g.fillRect(-6,-17,12,2);}
  if(id==='capAmerica'){for(const[r,c]of[[6.4,'#dc2626'],[4.8,'#f8fafc'],[3.2,'#dc2626'],[2,'#1d4ed8']]){g.fillStyle=c;g.beginPath();g.arc(-7,.8,r,0,6.283);g.fill();if(r===6.4){g.strokeStyle=INK;g.stroke();}}g.fillStyle='#f8fafc';pl([[-7,-.7],[-6.2,.7],[-7.8,.7]],'#f8fafc');pl([[-8.4,.5],[-5.6,.5],[-7,2.1]],'#f8fafc');}
  else if(it.sh){g.fillStyle=it.sh;g.beginPath();g.moveTo(-11,-4.5);g.lineTo(-2.2,-4.5);g.lineTo(-2.2,3);g.quadraticCurveTo(-6.6,9,-11,3);g.closePath();g.fill();g.stroke();g.fillStyle=tm.c;g.fillRect(-7.2,-4,1.8,10);g.fillStyle='#e2e8f0';g.beginPath();g.arc(-6.4,-.4,1.7,0,6.28);g.fill();g.stroke();}
  if(id==='hulk'){cir(-8.4,1.4,3.6,'#22c55e');cir(8.4,1.4,3.6,'#22c55e');g.fillStyle='#7c3aed';g.fillRect(-5.4,3.4,10.8,3.4);g.fillStyle='#1c1917';g.fillRect(-5.2,-14.2,10.4,2.6);}
  if(id==='ironMan'){g.fillStyle='#e0f2fe';g.beginPath();g.arc(0,-.4,2.2,0,6.28);g.fill();g.fillStyle='#38bdf8';g.beginPath();g.arc(0,-.4,1.3,0,6.28);g.fill();cir(-7.4,1.2,2.4,'#facc15');cir(7.4,1.2,2.4,'#facc15');}
  if(id==='skeleton'){g.strokeStyle='#475569';g.lineWidth=1;for(const y of[-1.6,.6,2.8]){g.beginPath();g.moveTo(-4,y);g.lineTo(4,y);g.stroke();}g.lineWidth=2;}
  if(id==='zombie'){ln(-5,-1,-11,-4,2.4,'#86efac');ln(5,-1,11,-4,2.4,'#86efac');}
  if(id==='__wi')g.globalAlpha=1;
  const WI=BD.WEAPONS[wo||it.wp]||null,wp=(WI&&WI.wp)||wo||it.wp,gun=['rifle','sniper','lmg','gl','rpg','pistol','bow','xbow','minigun','ctl'].includes(wp);g.save();g.translate(6.5,1);if(WI&&WI.sc)g.scale(WI.sc,WI.sc);if(wp==='rpg')g.scale(.78,.78);if(!gun)g.rotate(-.18);
  if(wp==='sword'){ln(0,5,0,2.5,2.2,'#78350f');ln(-3.6,2,3.6,2,1.8,'#facc15');pl([[-1.7,1.6],[1.7,1.6],[1.3,-13],[0,-16],[-1.3,-13]],((WI&&WI.col)||'#e2e8f0'));ln(0,.5,0,-12,.5,'#94a3b8');}
  else if(wp==='dagger'){ln(0,3.5,0,1.8,2,'#44403c');ln(-2.4,1.4,2.4,1.4,1.4,'#94a3b8');pl([[-1.2,1],[1.2,1],[0,-9]],((WI&&WI.col)||'#e2e8f0'));}
  else if(wp==='lance'||wp==='fork'||wp==='staff'){ln(-1.5,8,2.5,-14,1.7,'#92400e');
    if(wp==='lance'){pl([[2.6,-13],[5.2,-17],[2.8,-24],[.4,-17]],'#e2e8f0');pl([[1.4,-11.5],[7.5,-9.5],[1.8,-8]],tm.c);}
    else if(wp==='fork'){ln(-.6,-12,6,-12,1.2,'#94a3b8');for(const o of[-3,0,3])ln(2.6+o*.5,-12,2.8+o,-21,1,'#94a3b8');}
    else{cir(2.6,-17,4,'#38bdf8');g.fillStyle='rgba(186,230,253,.45)';g.beginPath();g.arc(2.6,-17,6.2,0,6.28);g.fill();}}
  else if(wp==='axe'||wp==='hammer'||wp==='club'){ln(0,7,0,-12,1.9,'#92400e');
    if(wp==='axe'){pl([[0,-12.5],[7.5,-16],[8.5,-7],[0,-7.5]],'#cbd5e1');if(id==='orc'||id==='thor')pl([[0,-12.5],[-7.5,-16],[-8.5,-7],[0,-7.5]],'#cbd5e1');}
    else if(wp==='hammer'){bx(-5,-15,10,7,1.4,'#94a3b8');g.fillStyle=tm.c;g.fillRect(-5,-12.4,10,1.6);}
    else{pl([[-1.6,-4],[1.6,-4],[4.5,-15],[0,-18],[-4.5,-15]],'#a16207');for(const[x,y]of[[-5,-13],[5,-13],[0,-19.5],[-3.5,-8],[3.5,-8]])pl([[x-1.2,y],[x+1.2,y],[x*1.12,y-3.2]],'#e2e8f0');}}
  else if(wp==='bow'){g.lineCap='round';g.strokeStyle=INK;g.lineWidth=3.4;g.beginPath();g.arc(-4,-1,10,-1.15,1.15);g.stroke();g.strokeStyle='#92400e';g.lineWidth=1.8;g.stroke();g.strokeStyle='#f8fafc';g.lineWidth=.6;g.beginPath();g.moveTo(-4+10*Math.cos(-1.15),-1+10*Math.sin(-1.15));g.lineTo(-4+10*Math.cos(1.15),-1+10*Math.sin(1.15));g.stroke();ln(-3,-1,9,-1,.9,'#78350f');pl([[9,-2.4],[12.5,-1],[9,.4]],'#e2e8f0');}
  else if(wp==='xbow'){ln(-3,0,9,0,2.6,'#78350f');ln(5.5,-7,5.5,7,1.5,'#475569');g.strokeStyle='#f8fafc';g.lineWidth=.6;g.beginPath();g.moveTo(5.5,-7);g.lineTo(-1,0);g.lineTo(5.5,7);g.stroke();pl([[8,-1.4],[12.5,0],[8,1.4]],'#e2e8f0');}
  else if(wp==='bolt'){ln(0,6,-2.4,-3,2.6,'#fde047');ln(-2.4,-3,2.2,-3.4,2.6,'#fde047');ln(2.2,-3.4,0,-14,2.6,'#fff7ae');}
  else if(wp==='flower'){ln(0,8,0,-5,1.8,'#16a34a');pl([[0,3],[6,0],[1,-1]],'#22c55e');for(let k=0;k<5;k++){const a=k*1.2566;cir(Math.cos(a)*4,-10+Math.sin(a)*4,2.6,'#fb923c');}cir(0,-10,3,'#fde047');}
  else if(wp==='ctl'){bx(-5.5,-3.4,11,6.8,2.2,'#1f2937');cir(-2.6,0,1.5,'#ef4444');cir(2.6,0,1.5,'#22c55e');ln(3.4,-3.2,6.5,-9,.9,'#94a3b8');cir(6.7,-9.3,1,'#ef4444');}
  else if(['rifle','sniper','lmg','gl','rpg','pistol','minigun'].includes(wp)){ // firearms
    const L=wp==='sniper'?14:wp==='pistol'?6:wp==='rpg'?11:wp==='minigun'?9:10;
    if(wp!=='pistol'&&wp!=='rpg')pl([[-5,-1.2],[1,-1.2],[1,2.4],[-4,4.6]],'#78350f');
    bx(-1,-2.4,L,3.2,1,wp==='rpg'?'#4d5d3b':((WI&&WI.col)||'#1e293b'));
    if(wp==='minigun'){ln(-1,-3.6,L+5,-3.6,1.3,'#475569');ln(-1,3.6,L+5,3.6,1.3,'#475569');cir(2,3.6,3.4,'#475569');}
    if(wp==='sniper'){bx(4,-5,6,2.2,1,'#0f172a');ln(6,1,5,4,.9,'#94a3b8');}
    else if(wp==='lmg'){bx(2,.2,5,5.2,1,'#475569');ln(10,.6,8,5.5,.9,'#94a3b8');ln(10,.6,12.5,5.5,.9,'#94a3b8');}
    else if(wp==='gl'){cir(5,3.2,3.4,'#64748b');}
    else if(wp==='rpg'){pl([[L-1,-3],[L+5,-.8],[L-1,1.4]],'#dc2626');ln(2,.6,3,4.5,1.1,'#1e293b');}
    else if(wp==='rifle'){bx(1.5,.2,2.6,4.4,.8,'#334155');}
    if(wp==='pistol'){ln(-.5,.6,-1.2,4.2,1.8,'#44403c');}}
  g.restore();g.restore();return STAMPS[key]=cv;
}

  BD.assets = {
    PATS, STAMPS, masks, sMasks, tmpCv, tmpCtx,
    mkNoisePat, mkPat, bakePatterns, drawEnvArt, drawTower, getStamp, dst
  };
})();
