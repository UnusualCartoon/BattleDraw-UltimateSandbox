/* Battle Draw v1.0.0 — engine.js (Liquid Mask Engine, Spatial Physics, Combat AI & Canvas Renderer) */
(() => {
  const BD = window.BattleDraw;
  const { INK, WS, LC, LKS, LCODE, CELL } = BD.CONST;
  const { TEAMS, TIERS, BY, CUSTOM_ENV, state: S } = BD;
  const { PATS, masks, sMasks, tmpCv, tmpCtx, drawEnvArt, drawTower, getStamp } = BD.assets;
  const sfx = tp => BD.sfx.play(tp);

  const bgCv = document.getElementById('bgCanvas'), bgCtx = bgCv.getContext('2d');
  const lqCv = document.getElementById('liqCanvas'), lqCtx = lqCv.getContext('2d');
  const gmCv = document.getElementById('gameCanvas'), gmCtx = gmCv.getContext('2d');
  const grid = new Map();

const snapG=v=>Math.round(v/WS)*WS;
const segD=(px,py,x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy;if(l2<.01)return Math.hypot(px-x1,py-y1);const t=Math.max(0,Math.min(1,((px-x1)*dx+(py-y1)*dy)/l2));return Math.hypot(px-(x1+t*dx),py-(y1+t*dy));};
const getER=()=>18+S.bSz*12,getLR=id=>(BY[id]?BY[id].r:25)+(S.bSz-1)*9;

function capMask(cv,op,x1,y1,x2,y2,r){const g=cv.getContext('2d');g.save();g.globalCompositeOperation=op;g.strokeStyle='#000';g.lineCap='round';g.lineWidth=r*2;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2+.01,y2);g.stroke();g.restore();}
function paintLiq(type,x1,y1,x2,y2,r){
  const code=LCODE[type];if(!code)return;capMask(masks[type],'source-over',x1,y1,x2,y2,r);S.hasLiq[type]=1;
  LKS.forEach(k=>{if(k!==type)capMask(masks[k],'destination-out',x1,y1,x2,y2,r);});
  const x0=Math.max(0,((Math.min(x1,x2)-r)/LC)|0),x9=Math.min(S.gw-1,((Math.max(x1,x2)+r)/LC)|0),y0=Math.max(0,((Math.min(y1,y2)-r)/LC)|0),y9=Math.min(S.gh-1,((Math.max(y1,y2)+r)/LC)|0);
  for(let gy=y0;gy<=y9;gy++){const py=gy*LC+3,rw=gy*S.gw;for(let gx=x0;gx<=x9;gx++)if(segD(gx*LC+3,py,x1,y1,x2,y2)<=r)S.liqGrid[rw+gx]=code;}
  S.liqDirty=true;
}
function eraseLiq(x1,y1,x2,y2,r){
  let hit=0;const x0=Math.max(0,((Math.min(x1,x2)-r)/LC)|0),x9=Math.min(S.gw-1,((Math.max(x1,x2)+r)/LC)|0),y0=Math.max(0,((Math.min(y1,y2)-r)/LC)|0),y9=Math.min(S.gh-1,((Math.max(y1,y2)+r)/LC)|0);
  for(let gy=y0;gy<=y9;gy++){const py=gy*LC+3,rw=gy*S.gw;for(let gx=x0;gx<=x9;gx++)if(S.liqGrid[rw+gx]&&segD(gx*LC+3,py,x1,y1,x2,y2)<=r){S.liqGrid[rw+gx]=0;hit=1;}}
  if(hit){LKS.forEach(k=>capMask(masks[k],'destination-out',x1,y1,x2,y2,r));S.liqDirty=true;}return hit;
}
function shatterIce(x,y,rad){
  const r=rad*.85,x0=Math.max(0,((x-r)/LC)|0),x9=Math.min(S.gw-1,((x+r)/LC)|0),y0=Math.max(0,((y-r)/LC)|0),y9=Math.min(S.gh-1,((y+r)/LC)|0);let hit=0;
  for(let gy=y0;gy<=y9;gy++){const py=gy*LC+3,rw=gy*S.gw;for(let gx=x0;gx<=x9;gx++)if(S.liqGrid[rw+gx]===3&&Math.hypot(gx*LC+3-x,py-y)<=r){S.liqGrid[rw+gx]=1;hit=1;}}
  if(hit){capMask(masks.ice,'destination-out',x,y,x,y,r);capMask(masks.water,'source-over',x,y,x,y,r);S.hasLiq.water=1;S.liqDirty=true;}
}
function clearLiq(){S.liqGrid.fill(0);S.hasLiq={water:0,lava:0,ice:0};LKS.forEach(k=>masks[k].getContext('2d').clearRect(0,0,masks[k].width,masks[k].height));S.liqDirty=true;}
function bakeLiq(){
  if(!S.liqDirty)return;S.liqDirty=false;lqCtx.clearRect(0,0,S.W,S.H);
  const dpr=tmpCv.width/Math.max(1,S.W),cfg={water:['#e6cf95','#e0f7ff',PATS.water],ice:['#f8fafc','#7dd3fc',PATS.ice],lava:['#1c1917','#dc2626',PATS.lava]};
  S.hasLiq={water:0,lava:0,ice:0};for(let i=0;i<S.liqGrid.length;i++){const v=S.liqGrid[i];if(v===1)S.hasLiq.water=1;else if(v===2)S.hasLiq.lava=1;else if(v===3)S.hasLiq.ice=1;}
  const pass=(mc,rad,st)=>{tmpCtx.save();tmpCtx.setTransform(1,0,0,1,0,0);tmpCtx.clearRect(0,0,tmpCv.width,tmpCv.height);if(rad>0){for(let i=0;i<8;i++)tmpCtx.drawImage(mc,Math.cos(i*.7854)*rad*dpr,Math.sin(i*.7854)*rad*dpr);}else tmpCtx.drawImage(mc,0,0);tmpCtx.setTransform(dpr,0,0,dpr,0,0);tmpCtx.globalCompositeOperation='source-in';tmpCtx.fillStyle=st;tmpCtx.fillRect(0,0,S.W,S.H);tmpCtx.restore();lqCtx.drawImage(tmpCv,0,0,S.W,S.H);};
  for(const k of['water','ice','lava'])if(S.hasLiq[k]){pass(masks[k],4.5,cfg[k][0]);pass(masks[k],1.8,cfg[k][1]);pass(masks[k],0,cfg[k][2]);}
}
const sampLiq=(x,y)=>{const gx=(x/LC)|0,gy=(y/LC)|0;return(gx>=0&&gx<S.gw&&gy>=0&&gy<S.gh)?S.liqGrid[gy*S.gw+gx]:0;};

function snapTw(x,y,isC){if(isC)for(const p of S.props)if(!p.dead&&p.id==='castleTower'&&Math.hypot(p.x-x,p.y-y)<=46)return[p.x,p.y];return[snapG(x),snapG(y)];}
function wallPts(x0,y0,x1,y1){
  if(S.sel==='sandbag'){const dx=x1-x0,dy=y1-y0,d=Math.max(1,Math.hypot(dx,dy)),n=Math.floor(d/14),o=[];for(let i=0;i<=n;i++)o.push([x0+dx/d*i*14,y0+dy/d*i*14]);return o;}
  const isC=S.sel==='cwall',[sx,sy]=snapTw(x0,y0,isC),[ex,ey]=snapTw(x1,y1,isC),dx=ex-sx,dy=ey-sy,d=Math.hypot(dx,dy);
  if(d<WS*.4)return[[sx,sy]];const a=Math.round(Math.atan2(dy,dx)/.7854)*.7854,n=Math.max(1,Math.round(d/WS)),o=[];
  for(let i=0;i<=n;i++)o.push([sx+Math.round(Math.cos(a)*i*WS),sy+Math.round(Math.sin(a)*i*WS)]);return o;
}

function stepFX(dt){
  S.shake=S.shake>.1?Math.max(0,S.shake-dt*40):0;
  for(const a of[S.parts,S.bolts,S.beams,S.sonics,S.texts])for(let i=a.length-1;i>=0;i--){if(a===S.texts)a[i].y-=26*dt;a[i].life-=dt;if(a[i].life<=0)a.splice(i,1);}
  for(let i=S.props.length-1;i>=0;i--)if(S.props[i].dead)S.props.splice(i,1);
  for(let i=S.units.length-1;i>=0;i--)if(S.units[i].dead)S.units.splice(i,1);
}

function buildGrid(){grid.clear();for(const u of S.units)if(!u.dead){const k=(((u.x/CELL)|0)<<16)^((u.y/CELL)|0);let a=grid.get(k);if(!a){a=[];grid.set(k,a);}a.push(u);}}
function near(x,y,rad){const o=[],x0=((x-rad)/CELL)|0,x1=((x+rad)/CELL)|0,y0=((y-rad)/CELL)|0,y1=((y+rad)/CELL)|0,r2=(rad+26)**2;for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++){const a=grid.get((cx<<16)^cy);if(a)for(const u of a)if((u.x-x)**2+(u.y-y)**2<=r2)o.push(u);}return o;}

const GEAR_X=new Set(['horseman','zombie','giant','centaur','mario','ironMan','capAmerica','thor','hulk','blackWidow','hawkeye']);
const canGear=d=>!!(d&&!d.veh&&(GEAR_X.has(d.id)||(d.hum&&!d.sp&&!d.boss&&!d.fly&&d.id!=='steve')));
function defInv(id){const d=(BD.DEFINV||{})[id]||{};return {head:d.head||null,chest:d.chest||null,legs:d.legs||null,w:(d.w||[null,null,null]).slice(),sp:(d.sp||[null,null,null,null]).map(x=>x?{...x}:null)};}
function armSum(inv){const A=BD.ARMOR,r={arm:0,hp:0,spd:1,fly:0};for(const k of['head','chest','legs']){const a=inv&&A[inv[k]];if(a){r.arm+=a.arm||0;r.hp+=a.hp||0;r.spd*=a.spd||1;if(a.fly)r.fly=1;}}return r;}
function gearInfo(id,inv){const A=BD.ARMOR,S=BD.SPECIALS,z={arm:0,hp:0,spd:1,fly:0,hd:null,bc:null,bt:null,sh:null};if(!inv)return z;
  const dn=defInv(id),a=armSum(inv),b=armSum(dn),r={...z,arm:a.arm-b.arm,hp:a.hp-b.hp,spd:a.spd/b.spd,fly:(a.fly&&!b.fly)?1:0};
  for(const k of['head','chest','legs']){if(inv[k]===dn[k])continue;const x=A[inv[k]];if(x){if(x.hd)r.hd=x.hd;if(x.bc)r.bc=x.bc;if(x.bt)r.bt=x.bt;}else{if(k==='head')r.hd='none';if(k==='chest')r.bc='#e5e7eb';if(k==='legs')r.bt='none';}}
  if(!r.hd||r.hd==='none'){const c=A[inv.chest];if(c&&c.hd2&&inv.chest!==dn.chest&&!inv.head)r.hd=c.hd2;}
  let sa=0;for(const s of inv.sp||[])if(s){const d=S[s.id];if(d&&d.k==='shield'&&d.arm>sa){sa=d.arm;r.sh=d.sh;r.spd*=d.spd||1;}}
  r.arm=Math.max(-.5,Math.min(.8,r.arm+sa));return r;}
const ammoRes=W=>(W&&W.prj&&BD.AMMO[W.prj])?Math.max(8,Math.round(60/W.cd)):0;
function ammoMaxOf(u){const b=BY[u.id];let m=ammoRes(b);if(u.inv)for(const id of u.inv.w||[])if(id)m=Math.max(m,ammoRes(BD.WEAPONS[id]));return m;}
function chooseW(u,dist){const b=BY[u.id],sl=(u.inv&&u.inv.w)||[null,null,null],near=dist<55;let best=null;
  for(let i=0;i<3;i++){const id=sl[i]||null;if(i>0&&!id)continue;const W=id?BD.WEAPONS[id]:b,ok=!(W.prj&&BD.AMMO[W.prj])||u.ammo>0;if(!ok)continue;const rg=W.prj||W.spw,sc=(near?(rg?1:2):(rg?2:0))+W.rng/1000-((W.spw&&dist<140)?1.5:0);if(!best||sc>best.sc)best={id,sc};}
  return best?best.id:'none';}
function applyInv(u){const b=BY[u.id];if(!canGear(b))return;const g=gearInfo(u.id,u.inv),W=u.curW&&BD.WEAPONS[u.curW];
  let od=null;if(W)od=Object.assign({},b,{prj:undefined,aoe:undefined,ap:undefined,spr:undefined},W,{wp:W.wp});
  if(g.spd!==1||g.fly){od=od||Object.assign({},b);od.spd=(od.spd||b.spd)*g.spd;if(g.fly)od.fly=1;}
  u.od=od;u.curWpn=W?u.curW:null;u.gArm=g.arm;u.vis=['hd','bc','bt','sh'].filter(k=>g[k]).map(k=>k+'='+g[k]).join(';');
  const nm=Math.max(Math.round((u.bMax||(u.bMax=u.maxHp))*.4),u.bMax+g.hp);if(nm!==u.maxHp){u.hp=Math.max(1,u.hp+nm-u.maxHp);u.maxHp=nm;}
  if(g.fly&&u.z<30)u.z=40;if(!g.fly&&u.z>=30&&!b.fly)u.z=0;
  const am=ammoMaxOf(u);if(u.ammoMax===undefined){u.ammoMax=am;u.ammo=am;}else if(am>u.ammoMax){u.ammo+=am-u.ammoMax;u.ammoMax=am;}else if(am<u.ammoMax){u.ammoMax=am;u.ammo=Math.min(u.ammo,am);}}
function spawnUnit(id,tm,x,y,par=null,cfg=null){
  const d=BY[id];if(!d||d.env)return null;if(!cfg&&S.placing&&S.tplInv&&canGear(d))cfg={inv:S.tplInv};
  const g=id==='steve'?((cfg&&cfg.gear)||S.stGear):null,rw=id==='steve'?((cfg&&cfg.wep)||S.stWep):null,tot=id==='steve'&&(rw==='totem'||(cfg&&cfg.totem)),w=rw==='totem'?'all':rw;
  const hp=id==='steve'?(TIERS[g]||TIERS.diamond).hp:d.hp,a0=(tm==='blue'||(S.tc===4&&tm==='gold'))?Math.PI:0;
  const u={uid:S.uid++,id,parent:par,team:tm,x,y,vx:d.jet?Math.cos(a0)*d.spd:0,vy:0,z:d.fly?(id==='ironMan'?46:18):0,vz:0,hp:(d.mnt&&id!=='centaur')?Math.round(hp*.6):hp,maxHp:(d.mnt&&id!=='centaur')?Math.round(hp*.6):hp,mhp:(d.mnt&&id!=='centaur')?Math.round(hp*.4):0,mmax:(d.mnt&&id!=='centaur')?Math.round(hp*.4):0,dis:0,r:d.r,sc:1,rage:0,cd:Math.random()*(d.cd||.5),spCd:1.2+Math.random(),cyc:0,gear:g,wep:w,curWep:w==='all'?'sword':w,hasTotem:tot,totemBuff:0,gapCd:2+Math.random()*2,gapReg:0,fuse:0,charged:0,sniffT:1.5,sonicCd:2.5,manning:null,ang:a0,ph:Math.random()*6.28,atk:0,roll:0,tgt:null,rt:0,bush:0,trench:0,ice:0,water:0,rev:0,stun:0,chill:0,fear:0,burn:0,splits:d.split||0,slam:0,ko:0,dmg:0,dead:0,bombs:3,rearm:0,hide:0,breath:0,dive:0,mgCd:0,bt:0};
  if(canGear(d)){u.inv=(cfg&&cfg.inv)?JSON.parse(JSON.stringify(cfg.inv)):defInv(id);applyInv(u);if(u.inv.w.some(Boolean)){u.curW=chooseW(u,999);applyInv(u);}}
  S.units.push(u);return u;
}
function spawnEnv(id,x,y,tm=S.team,sa=0){
  const d=BY[id];if(!d||!d.env)return;
  if(d.env==='zone'){for(const z of S.zones)if(z.id===id&&Math.hypot(z.x-x,z.y-y)<d.r*.65)return;S.zones.push({id,x,y,r:d.r,t:2+Math.random()*2});}
  else{
    for(const p of S.props)if(!p.dead){if((d.wall&&p.id==='castleTower')||(id==='castleTower'&&BY[p.id].wall)){if(Math.hypot(p.x-x,p.y-y)<18)return;continue;}if(Math.hypot(p.x-x,p.y-y)<(d.wall&&BY[p.id].wall?WS*.72:(d.r+p.r)*.68))return;}
    S.props.push({id,x,y,sa,r:d.r,hp:d.hp,maxHp:d.hp,team:d.ts?tm:'neutral',ang:(tm==='blue'||tm==='gold')?Math.PI:0,gunner:null,hasTgt:0,cd:.4,dead:0});
  }
}

function dealDmg(t,amt,att=null,kind='mel',kb=0,kx=0,ky=0){
  if(!t||t.dead||t.roll>0)return;const d=BY[t.id];
  if(t.id==='bomber'&&kind!=='sonic'){const a=att?(att.parent||att):null;if(!(a&&(a.id==='sniper'||a.id==='aa'||(BY[a.id]&&BY[a.id].fly))))return;}
  if(d.ddg&&Math.random()<d.ddg&&kind!=='aoe'&&kind!=='sonic')return;
  if(d.blk&&kind==='rng'&&att&&Math.cos(Math.atan2(att.y-t.y,att.x-t.x)-t.ang)>.35)amt*=.15;
  const arm=t.id==='steve'?TIERS[t.gear||'diamond'].arm:(d.arm||0);if(arm&&kind!=='ap'&&kind!=='sonic')amt*=(1-arm);
  if(d.aRes&&kind==='rng')amt*=.35;if(t.trench&&(kind==='rng'||kind==='aoe'))amt*=.35;
  if(t.manning&&!t.manning.dead&&kind!=='sonic')amt*=.45;if(t.totemBuff>0)amt*=.6;if(t.hide>0)amt*=.25;if(t.gArm)amt*=1-t.gArm;
  if(t.mhp>0){const ab=Math.min(t.mhp,amt);t.mhp-=ab;amt-=ab;if(t.mhp<=0){t.mhp=0;t.dis=1;S.texts.push({x:t.x,y:t.y-22,txt:'🐴 Horse down!',col:'#b45309',life:.9});}if(amt<.01)amt=.01;}t.hp-=amt;const ow=att?(att.parent&&!att.parent.dead?att.parent:att):null;
  if(ow&&ow.team){ow.dmg+=amt;S.stats.dmg[ow.team]=(S.stats.dmg[ow.team]||0)+amt;}
  if(t.id==='hulk'){t.rage=Math.min(1.5,t.rage+amt/550);t.sc=1+t.rage*.25;t.r=BY.hulk.r*t.sc;}
  if(kb>0&&!d.stat&&!t.manning){const m=d.hvy?.25:1,l=Math.hypot(kx,ky)||1;t.vx+=(kx/l)*kb*m;t.vy+=(ky/l)*kb*m;}
  if(t.hp<=0){
    if(t.hasTotem){t.hasTotem=false;t.hp=t.maxHp*.6;t.totemBuff=5.5;t.burn=t.stun=0;sfx('totem');S.parts.push({x:t.x,y:t.y,r:46,col:'#facc15',life:.4,max:.4});S.texts.push({x:t.x,y:t.y-16,txt:'🌟 TOTEM!',col:'#eab308',life:.9});return;}
    if(t.manning){t.manning.gunner=null;t.manning=null;}t.dead=1;
    if(ow&&ow.team){ow.ko++;S.stats.ko[ow.team]=(S.stats.ko[ow.team]||0)+1;}
    S.parts.push({x:t.x,y:t.y,r:t.r+5,col:TEAMS[t.team].c,life:.22,max:.22});
    if(t.id==='slime'&&t.splits>0&&S.units.length<500)for(let i=0;i<2;i++){const s=spawnUnit('slime',t.team,t.x+(i?9:-9),t.y);if(s){s.splits=t.splits-1;s.r=t.r*.74;s.hp=s.maxHp=t.maxHp*.48;}}
    if(ow&&BY[ow.id]&&BY[ow.id].inf&&!d.veh&&!d.boss&&t.id!=='zombie')spawnUnit('zombie',ow.team,t.x,t.y);
  }
}
function breakProp(p){
  if(p.dead)return;if(p.gunner){p.gunner.manning=null;p.gunner=null;}p.dead=1;
  if(p.id==='c4')explode(p.x,p.y,128,340,null,'#f97316');else if(p.id==='mine')explode(p.x,p.y,82,220,null,'#ef4444');
  else if(p.id==='barrel'){explode(p.x,p.y,92,185,null,'#fb923c');S.fires.push({x:p.x,y:p.y,r:44,life:5.5});}
  else S.parts.push({x:p.x,y:p.y,r:p.r+6,puff:1,life:.22,max:.22});
}
function explode(x,y,rad,dmg,att=null,col='#f97316',mega=0){
  buildGrid();sfx('boom');S.shake=Math.min(18,S.shake+(mega?15:rad*.07));S.parts.push({x,y,r:rad,col,mega,life:mega?.85:.32,max:mega?.85:.32});
  if(rad>=45)shatterIce(x,y,rad);
  for(const u of near(x,y,rad))if(!u.dead&&(!att||u.team!==att.team)){const d=Math.hypot(u.x-x,u.y-y);if(d<=rad+u.r){const f=1-(d/(rad+u.r))*.55;dealDmg(u,dmg*f,att,'aoe',210*f,u.x-x,u.y-y);}}
  for(const p of S.props)if(!p.dead&&Math.hypot(p.x-x,p.y-y)<=rad+p.r){p.hp-=dmg*.9;if(p.hp<=0)breakProp(p);}
}
function strike(att,x,y,dmg=70,rad=52){S.bolts.push({x1:x+12,y1:y-175,x2:x,y2:y,life:.28},{x1:x-9,y1:y-150,x2:x,y2:y,life:.2});S.parts.push({x,y,r:rad*.7,col:'#fff7ae',life:.25,max:.25});explode(x,y,rad,dmg,att,'#fde047');for(const e of near(x,y,rad))if(!e.dead&&e.team!==att.team){e.stun=Math.max(e.stun,.4);if(e.id==='creeper')e.charged=1;}}
function chainZap(src,first,dmg,jumps){
  sfx('zap');let curr=first;const hit=new Set([first.uid]);S.bolts.push({x1:src.x,y1:src.y,x2:first.x,y2:first.y,life:.16});
  if(first.id==='creeper'){first.charged=1;first.hp=first.maxHp=260;S.texts.push({x:first.x,y:first.y-14,txt:'⚡ CHARGED!',col:'#38bdf8',life:.8});}
  else{dealDmg(first,dmg,src,'ap');first.stun=Math.max(first.stun,.35);}
  for(let i=0;i<jumps;i++){let nxt=null,bd=135;for(const e of near(curr.x,curr.y,135))if(!e.dead&&e.team!==src.team&&!hit.has(e.uid)){const dd=Math.hypot(e.x-curr.x,e.y-curr.y);if(dd<bd){bd=dd;nxt=e;}}if(!nxt)break;hit.add(nxt.uid);S.bolts.push({x1:curr.x,y1:curr.y,x2:nxt.x,y2:nxt.y,life:.16});if(nxt.id==='creeper')nxt.charged=1;else dealDmg(nxt,dmg*.76,src,'ap');curr=nxt;}
}
function fireProj(u,tx,ty,type,dmg,aoe=0,ex={}){
  const a=ex.ang!==undefined?ex.ang:Math.atan2(ty-u.y,tx-u.x),sp=({arrow:340,bolt:390,bullet:500,tracer:560,sniper:660,mega:215,trident:360,zbolt:430,rock:260,aamis:300})[type]||330;
  S.projs.push(Object.assign({x:u.x+Math.cos(a)*(u.r||14),y:u.y+Math.sin(a)*(u.r||14),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,team:u.team,owner:u.owner!==undefined?u.owner:u,type,dmg,aoe,r:type==='mega'?8:4.5,life:2.1},ex));
}


function step(dt){
  S.gt=(S.gt||0)+dt;if(S.gt>=1){S.gt=0;S.hist=S.hist||[];const h={};for(const u of S.units)if(!u.dead&&!u.parent)h[u.team]=(h[u.team]||0)+u.hp+(u.mhp||0);S.hist.push(h);if(S.hist.length>600)S.hist.shift();}
  buildGrid();
  for(const z of S.zones)if(z.id==='geyser'){if(z.er>0)z.er=Math.max(0,z.er-dt*1.8);z.t-=dt;if(z.t<=0){z.t=4.5;z.er=1;S.parts.push({x:z.x,y:z.y,r:36,col:'#bae6fd',life:.38,max:.38});for(const u of near(z.x,z.y,z.r+12))if(!u.dead&&u.z<6&&!u.manning){u.vz=185;dealDmg(u,24,null,'aoe');}}}
  for(let i=S.fires.length-1;i>=0;i--){const f=S.fires[i];f.life-=dt;for(const u of near(f.x,f.y,f.r))if(!u.dead&&u.z<4&&!(u.id==='steve'&&TIERS[u.gear||'diamond'].lv))u.burn=.6;if(f.life<=0)S.fires.splice(i,1);}
  for(const p of S.props)if(!p.dead&&BY[p.id].ts){
    p.cd-=dt;
    if(p.id==='mgnest'){
      if(p.gunner&&(p.gunner.dead||p.gunner.manning!==p||Math.hypot(p.gunner.x-p.x,p.gunner.y-p.y)>34))p.gunner=null;
      if(p.gunner){let b=null,bd=275;for(const e of near(p.x,p.y,275))if(!e.dead&&e.team!==p.team&&!((e.bush||BY[e.id].clk)&&e.rev<=0&&Math.hypot(e.x-p.x,e.y-p.y)>70)){const dd=Math.hypot(e.x-p.x,e.y-p.y);if(dd<bd){bd=dd;b=e;}}if(b){p.ang=p.gunner.ang=Math.atan2(b.y-p.y,b.x-p.x);if(p.cd<=0){p.cd=.085;p.gunner.atk=.7;fireProj({x:p.x,y:p.y,r:18,team:p.team,owner:p.gunner},b.x,b.y,'tracer',34,0,{ang:p.ang+(Math.random()-.5)*.1});}}}
    }else if(p.id==='helipad'){for(const e of near(p.x,p.y,36))if(!e.dead&&e.team===p.team&&e.id==='heli'&&e.hp<e.maxHp)e.hp=Math.min(e.maxHp,e.hp+10*dt);
    }else if(p.id==='aa'){
      if(p.cd<=0){let b=null,bd=430;for(const e of near(p.x,p.y,430))if(!e.dead&&e.team!==p.team&&(e.od?e.od.fly:BY[e.id].fly)&&!(e.hide>0)){const dd=Math.hypot(e.x-p.x,e.y-p.y);if(dd<bd){bd=dd;b=e;}}if(b){p.cd=1.5;fireProj({x:p.x,y:p.y,r:16,team:p.team,owner:null},b.x,b.y,'aamis',95,42,{home:b,life:3.4,r:6,owner:{id:'aa',team:p.team,x:p.x,y:p.y,dmg:0,ko:0}});}}
    }else if(p.id==='autoturret'){
      let b=null,bd=250;for(const e of near(p.x,p.y,250))if(!e.dead&&e.id!=='bomber'&&e.team!==p.team&&!((e.bush||BY[e.id].clk)&&e.rev<=0&&Math.hypot(e.x-p.x,e.y-p.y)>70)){const dd=Math.hypot(e.x-p.x,e.y-p.y);if(dd<bd){bd=dd;b=e;}}
      if(b){p.ang=Math.atan2(b.y-p.y,b.x-p.x);p.hasTgt=1;if(p.cd<=0){p.cd=.16;fireProj({x:p.x,y:p.y,r:15,team:p.team,owner:null},b.x,b.y,'tracer',13);}}else{p.hasTgt=0;p.ang+=dt;}
    }else if(p.id==='castleTower'&&p.cd<=0){let b=null,bd=295;for(const e of near(p.x,p.y,295))if(!e.dead&&e.id!=='bomber'&&e.team!==p.team){const dd=Math.hypot(e.x-p.x,e.y-p.y);if(dd<bd){bd=dd;b=e;}}if(b){p.cd=.72;fireProj({x:p.x,y:p.y,r:24,team:p.team,owner:null},b.x,b.y,'arrow',26);}}
    else if(p.id==='milBase'&&p.cd<=0&&S.units.length<500){p.cd=6.5;spawnUnit('soldier',p.team,p.x+p.r+10,p.y+12);spawnUnit('soldier',p.team,p.x-20,p.y+12);}
    else if(p.id==='runway'&&p.cd<=0&&S.units.length<500){p.cd=9;spawnUnit('jet',p.team,p.x,p.y);}
  }
  for(const u of S.units){
    if(u.dead)continue;const d=u.od||BY[u.id];
    if(d.reg)u.hp=Math.min(u.maxHp,u.hp+d.reg*dt);if(u.totemBuff>0){u.totemBuff-=dt;u.hp=Math.min(u.maxHp,u.hp+40*dt);}if(u.gapReg>0){u.gapReg-=dt;u.hp=Math.min(u.maxHp,u.hp+14*dt);}
    if(u.atk>0)u.atk=Math.max(0,u.atk-dt*3.2);if(u.roll>0)u.roll=Math.max(0,u.roll-dt*2.6);if(u.rev>0)u.rev-=dt;
    if(u.stun>0){u.stun-=dt;continue;}if(u.chill>0)u.chill-=dt;if(u.fear>0)u.fear-=dt;
    if(u.burn>0&&u.totemBuff<=0){u.burn-=dt;dealDmg(u,22*dt,null,'aoe');}
    if(u.id==='steve'){if(u.gapCd>0)u.gapCd-=dt;if(u.hp<u.maxHp*.72&&u.gapCd<=0){u.gapCd=6;const h=Math.round(u.maxHp*.18);u.hp=Math.min(u.maxHp,u.hp+h);u.gapReg=2.2;S.parts.push({x:u.x,y:u.y,r:20,col:'#facc15',life:.28,max:.28});S.texts.push({x:u.x,y:u.y-16,txt:`+${h} HP 🍎`,col:'#d97706',life:.85});}}
    if(u.manning){if(u.manning.dead||u.manning.team!==u.team)u.manning=null;else{u.x=u.manning.x-Math.cos(u.manning.ang)*9;u.y=u.manning.y-Math.sin(u.manning.ang)*9;u.vx=u.vy=0;continue;}}
    if(d.hum&&!d.fly&&!d.boss){let st=null,sd=85;for(const p of S.props)if(!p.dead&&p.id==='mgnest'&&p.team===u.team&&!p.gunner){const dd=Math.hypot(p.x-u.x,p.y-u.y);if(dd<sd){sd=dd;st=p;}}if(st){if(sd<15){st.gunner=u;u.manning=st;S.texts.push({x:st.x,y:st.y-20,txt:'🔫 MANNED!',col:TEAMS[u.team].c,life:.7});continue;}const sa=Math.atan2(st.y-u.y,st.x-u.x);u.ang=sa;u.x+=Math.cos(sa)*d.spd*1.2*dt;u.y+=Math.sin(sa)*d.spd*1.2*dt;u.ph+=d.spd*dt*.16;continue;}}
    if(!d.fly&&(u.z>0||u.vz!==0)){u.z+=u.vz*dt;u.vz-=430*dt;if(u.z<=0){u.z=u.vz=0;if(u.slam>0){explode(u.x,u.y,76,u.slam,u,'#38bdf8');u.slam=0;}}}
    u.bush=u.trench=u.ice=u.water=0;
    if(!d.fly&&u.z<5){
      const lc=sampLiq(u.x,u.y);if(lc===1){u.water=1;u.burn=0;}else if(lc===2&&u.totemBuff<=0&&!(u.id==='steve'&&TIERS[u.gear||'diamond'].lv))dealDmg(u,52*dt,null,'aoe');else if(lc===3)u.ice=1;
      for(const z of S.zones)if(Math.hypot(u.x-z.x,u.y-z.y)<z.r+u.r*.3){if(z.id==='bush')u.bush=1;else if(z.id==='trench')u.trench=1;}
      for(const p of S.props)if(!p.dead&&p.id==='mine'&&Math.hypot(u.x-p.x,u.y-p.y)<p.r+u.r)breakProp(p);
    }
    if(u.id==='caseoh'){
      for(let i=S.props.length-1;i>=0;i--){const p=S.props[i];if(!p.dead&&(p.id==='tree'||p.id==='boulder')&&Math.hypot(p.x-u.x,p.y-u.y)<u.r+p.r+8){p.dead=1;u.sc=Math.min(2.2,u.sc+.06);u.r=BY.caseoh.r*u.sc;u.hp=Math.min(u.maxHp+=60,u.hp+60);}}
      for(const e of near(u.x,u.y,u.r+26))if(!e.dead&&(e.id==='sheep'||(e.team!==u.team&&!BY[e.id].boss&&e.hp<140))&&Math.hypot(e.x-u.x,e.y-u.y)<u.r+e.r+6){e.dead=1;u.sc=Math.min(2.2,u.sc+.07);u.r=BY.caseoh.r*u.sc;{const gh=80+e.maxHp*.6;u.hp=Math.min(u.maxHp+=80,u.hp+gh);S.texts.push({x:u.x,y:u.y-u.r-12,txt:'+'+Math.round(gh)+' HP',col:'#16a34a',life:.8});}S.texts.push({x:u.x,y:u.y-u.r,txt:'🍔 CHOMP!',col:'#ea580c',life:.6});}
    }
    let aura=1;for(const p of S.props)if(!p.dead&&(p.id==='castleTower'||p.id==='milBase')&&p.team===u.team&&Math.hypot(u.x-p.x,u.y-p.y)<155){aura=1.25;break;}
    if(u.id==='warden'){u.sniffT-=dt;if(u.sniffT<=0){u.sniffT=2.6;S.texts.push({x:u.x,y:u.y-22,txt:'👃 *SNIFF*',col:'#0d9488',life:.65});for(const e of S.units)if(!e.dead&&e.team!==u.team)e.rev=Math.max(e.rev,2.2);}}
    if(u.hide>0){u.hide-=dt;u.hp=Math.min(u.maxHp,u.hp+110*dt);u.vx=u.vy=0;if(u.hide<=0){S.texts.push({x:u.x,y:u.y-24,txt:'🪨 RISE!',col:'#78716c',life:.7});explode(u.x,u.y,92,65,u,'#a8a29e');}continue;}
    if(u.ammo!==undefined){u.swT=(u.swT||0)-dt;if(u.swT<=0){const tg=u.tgt&&!u.tgt.dead?Math.hypot(u.tgt.x-u.x,u.tgt.y-u.y):999,want=chooseW(u,tg);if((want||null)!==(u.curW||null)){u.curW=want;u.swT=.7;applyInv(u);}}}
    if(u.inv&&u.inv.sp){const SPC=BD.SPECIALS;
      if(u.useT>0){u.useT-=dt;u.vx=u.vy=0;if(u.useT<=0&&u.useId){const s=SPC[u.useId];if(s.k==='ammo'){const ad=Math.round(u.ammoMax*s.amt);u.ammo=Math.min(u.ammoMax,u.ammo+ad);S.texts.push({x:u.x,y:u.y-u.r-8,txt:'+'+ad+' ammo',col:'#a16207',life:.8});}else u.hot={r:s.heal/s.t,t:s.t};u.useId=null;}continue;}
      if(u.hot){u.hp=Math.min(u.maxHp,u.hp+u.hot.r*dt);u.hot.t-=dt;if(Math.random()<dt*7)S.parts.push({x:u.x+(Math.random()-.5)*10,y:u.y-u.r,r:4,col:'#22c55e',life:.45,max:.45});if(u.hot.t<=0)u.hot=null;}
      else{let pk=null;
        if(u.ammoMax>0&&u.ammo<u.ammoMax*.12)for(const sl of u.inv.sp)if(sl&&sl.n>0&&SPC[sl.id].k==='ammo'){pk=sl;break;}
        if(!pk&&u.hp<u.maxHp*.55){const low=u.hp<u.maxHp*.35;for(const sl of u.inv.sp)if(sl&&sl.n>0&&SPC[sl.id].k==='heal'&&(!pk||(low?SPC[sl.id].heal>SPC[pk.id].heal:SPC[sl.id].heal<SPC[pk.id].heal)))pk=sl;}
        if(pk){pk.n--;u.useId=pk.id;u.useT=SPC[pk.id].use;S.texts.push({x:u.x,y:u.y-u.r-8,txt:SPC[pk.id].e+' using…',col:'#16a34a',life:.8});}}
    }
    if(u.id==='bomber'){
      const ms=d.spd;let pad=null,bd=1e9;u.cd-=dt;
      const steer=(tx,ty)=>{const cu=Math.atan2(u.vy,u.vx),ta=Math.atan2(ty-u.y,tx-u.x),ca=cu+Math.max(-1.8*dt,Math.min(1.8*dt,Math.atan2(Math.sin(ta-cu),Math.cos(ta-cu))));u.vx=Math.cos(ca)*ms;u.vy=Math.sin(ca)*ms;u.ang=ca;};
      if(u.bombs<=0){
        for(const p of S.props)if(!p.dead&&p.team===u.team&&(p.id==='runway'||p.id==='milBase')){const q=Math.hypot(p.x-u.x,p.y-u.y);if(q<bd){bd=q;pad=p;}}
        if(pad){if(bd>16){steer(pad.x,pad.y);u.rearm=0;if(bd<70)u.z=Math.max(0,u.z-80*dt);}else{u.vx=u.vy=0;u.z=0;u.rearm+=dt;if(u.rearm>=3){u.bombs=3;u.rearm=0;u.z=18;u.vx=Math.cos(u.ang)*ms;u.vy=Math.sin(u.ang)*ms;S.texts.push({x:u.x,y:u.y-22,txt:'🛬 REARMED 💣x3',col:'#16a34a',life:.9});}}}
        else{u.rearm+=dt;steer(S.W/2,S.H/2);if(u.rearm>=14){u.bombs=1;u.rearm=0;}}
      }else{
        u.rt-=dt;if(!u.mass||u.rt<=0){u.rt=1.4;u.mass=null;let bs=0;for(const e of S.units){if(e.dead||e.team===u.team)continue;let sc=0;for(const o of near(e.x,e.y,70))if(!o.dead&&o.team!==u.team)sc+=1+BY[o.id].hp/400;if(sc>bs){bs=sc;u.mass={x:e.x,y:e.y};}}}
        if(u.mass){steer(u.mass.x,u.mass.y);if(Math.hypot(u.mass.x-u.x,u.mass.y-u.y)<28&&u.cd<=0){u.cd=1.3;u.bombs--;explode(u.x,u.y,d.aoe+18,d.dmg*1.8,u,'#fb923c');S.texts.push({x:u.x,y:u.y-20,txt:`💣 ${u.bombs} left`,col:'#ea580c',life:.7});u.mass=null;u.rt=0;}}else steer(S.W/2,S.H/2);
      }
      u.x+=u.vx*dt;u.y+=u.vy*dt;if(u.x<24||u.x>S.W-24)u.vx*=-1;if(u.y<24||u.y>S.H-24)u.vy*=-1;u.x=Math.max(u.r,Math.min(S.W-u.r,u.x));u.y=Math.max(u.r,Math.min(S.H-u.r,u.y));continue;
    }
    u.rt-=dt;if(!u.tgt||u.tgt.dead||u.tgt.hide>0||u.rt<=0){u.rt=.24+Math.random()*.12;u.tgt=null;let best=1e9;for(const e of S.units){if(e.dead||e.team===u.team)continue;const dd=Math.hypot(e.x-u.x,e.y-u.y);if(e.id==='bomber'&&!d.fly&&u.id!=='sniper')continue;if(u.id!=='warden'&&(e.bush||BY[e.id].clk||e.hide>0)&&e.rev<=0&&dd>65)continue;if(dd<best){best=dd;u.tgt=e;}}}
    const tgt=u.tgt,ms=d.spd*(u.dis?.55:1)*(u.water?.45:1)*(u.chill>0?.45:1)*(u.ice?1.28:1);u.cd-=dt*aura;u.spCd-=dt;
    if(u.id==='creeper'){const ce=tgt&&Math.hypot(tgt.x-u.x,tgt.y-u.y)<42+tgt.r;if(ce||u.fuse>.25){u.fuse+=dt;u.vx*=.85;u.vy*=.85;if(u.fuse>=.65){explode(u.x,u.y,u.charged?145:88,u.charged?520:275,u,u.charged?'#38bdf8':'#4ade80');u.dead=1;continue;}}else u.fuse=Math.max(0,u.fuse-dt);}
    if(d.wnd&&!tgt){if(Math.random()<.02)u.ang+=(Math.random()-.5)*2;u.vx+=Math.cos(u.ang)*ms*2*dt;u.vy+=Math.sin(u.ang)*ms*2*dt;}
    else if(tgt){
      const dx=tgt.x-u.x,dy=tgt.y-u.y,dist=Math.hypot(dx,dy)||1;u.ang=Math.atan2(dy,dx);let er=d.rng*aura;
      if(u.id==='steve'){u.curWep=u.wep==='all'?(dist>165?(u.cyc%2?'crossbow':'bow'):dist>85?'trident':['sword','axe','mace','spear'][u.cyc%4]):u.wep;er=(u.curWep==='bow'||u.curWep==='crossbow')?250:u.curWep==='trident'?190:u.curWep==='spear'?44:28;}
      if(d.jet){const ca=Math.atan2(u.vy,u.vx)+Math.max(-2.2*dt,Math.min(2.2*dt,Math.atan2(Math.sin(u.ang-Math.atan2(u.vy,u.vx)),Math.cos(u.ang-Math.atan2(u.vy,u.vx)))));u.vx=Math.cos(ca)*ms;u.vy=Math.sin(ca)*ms;if(d.bmb&&dist<120&&u.cd<=0){u.cd=d.cd;explode(u.x,u.y,d.aoe,d.dmg,u);}else if(!d.bmb&&dist<er&&u.cd<=0){u.cd=d.cd;fireProj(u,tgt.x,tgt.y,'rocket',d.dmg,d.aoe);}}
      else if(!d.stat&&u.fuse<=0){const dir=u.fear>0?-1:(d.kite&&dist<er*.55?-.75:(dist>er*.88?1:0)),dr=u.ice?1.1:6;u.vx+=(Math.cos(u.ang)*ms*dir-u.vx)*Math.min(1,dr*dt);u.vy+=(Math.sin(u.ang)*ms*dir-u.vy)*Math.min(1,dr*dt);}
      if(u.id==='dragon'){
        if(u.breath>0){u.breath-=dt;u.bt-=dt;u.vx*=.8;u.vy*=.8;if(u.bt<=0){u.bt=.09;for(const e of near(u.x,u.y,190))if(!e.dead&&e.team!==u.team){const ea=Math.atan2(e.y-u.y,e.x-u.x);if(Math.hypot(e.x-u.x,e.y-u.y)<=185+e.r&&Math.abs(Math.atan2(Math.sin(ea-u.ang),Math.cos(ea-u.ang)))<.42){dealDmg(e,13,u,'aoe');e.burn=Math.max(e.burn,.9);}}for(let k=0;k<3;k++){const rr=22+Math.random()*165,aa=u.ang+(Math.random()-.5)*.55;S.parts.push({x:u.x+Math.cos(aa)*rr,y:u.y+Math.sin(aa)*rr,r:7+rr*.06,col:k?'#f97316':'#fde047',life:.22,max:.22});}}}
        if(u.dive>0){u.dive-=dt;u.vx=Math.cos(u.ang)*440;u.vy=Math.sin(u.ang)*440;S.parts.push({x:u.x,y:u.y,r:10,col:'#fb923c',life:.15,max:.15});if(u.dive<=0){explode(u.x,u.y,72,105,u,'#fb923c');u.vx*=.2;u.vy*=.2;}}
        else if(u.breath<=0&&u.spCd<=0&&dist<235){u.cyc++;if(dist>130&&u.cyc%2===0){u.spCd=5;u.dive=.5;S.texts.push({x:u.x,y:u.y-24,txt:'🐉 DIVE!',col:'#dc2626',life:.7});}else{u.spCd=4.2;u.breath=1.3;S.texts.push({x:u.x,y:u.y-24,txt:'🔥 BREATH',col:'#ea580c',life:.7});}}
      }
      if(u.id==='ironMan'){u.z=46+Math.sin(u.ph*.5+u.uid)*4;const sd=u.uid%2?1:-1;u.vx+=-Math.sin(u.ang)*sd*90*dt;u.vy+=Math.cos(u.ang)*sd*90*dt;}
      if(u.id==='tank'){u.mgCd-=dt;if(u.mgCd<=0&&dist<235){u.mgCd=.1;fireProj(u,tgt.x,tgt.y,'tracer',8,0,{ang:u.ang+(Math.random()-.5)*.16});}}
      if(u.id==='golem'&&u.spCd<=0&&dist>60&&dist<260){u.spCd=3.5;u.cyc++;if(u.hp<u.maxHp*.55&&u.cyc%3===0){u.hide=4.5;u.tgt=null;S.texts.push({x:u.x,y:u.y-24,txt:'🪨 HIDING',col:'#78716c',life:.8});}else fireProj(u,tgt.x,tgt.y,'rock',80,50,{r:8});}
      if(u.id==='warden'){u.sonicCd-=dt;if(u.sonicCd<=0&&dist>45&&dist<=220){u.sonicCd=3.2;sfx('sonic');const ex=u.x+Math.cos(u.ang)*220,ey=u.y+Math.sin(u.ang)*220;S.sonics.push({x1:u.x,y1:u.y,x2:ex,y2:ey,life:.42,max:.42});for(const e of S.units)if(!e.dead&&e.team!==u.team&&segD(e.x,e.y,u.x,u.y,ex,ey)<e.r+16)dealDmg(e,118,u,'sonic',210,dx,dy);}}
      else if(d.sp&&u.spCd<=0){
        if(d.sp==='ironman'&&dist<320){u.spCd=3.2;u.cyc++;if(u.cyc%2===0){sfx('zap');const ex=u.x+Math.cos(u.ang)*330,ey=u.y+Math.sin(u.ang)*330;S.beams.push({x1:u.x,y1:u.y,x2:ex,y2:ey,col:'#38bdf8',w:7,life:.24});for(const e of S.units)if(!e.dead&&e.team!==u.team&&segD(e.x,e.y,u.x,u.y,ex,ey)<e.r+12)dealDmg(e,115,u,'ap',140,dx,dy);}else for(let m=-2;m<=2;m++)fireProj(u,tgt.x,tgt.y,'missile',38,36,{ang:u.ang+m*.26,home:tgt});}
        else if(d.sp==='cap'&&dist<230){u.spCd=3;fireProj(u,tgt.x,tgt.y,'shield',64,0,{bnc:5,retT:.55});}
        else if(d.sp==='thor'&&dist<245){u.spCd=3.4;u.cyc++;if(u.cyc%2===0){u.vz=215;u.vx=(dx/dist)*250;u.vy=(dy/dist)*250;u.slam=125;chainZap(u,tgt,68,3);}else fireProj(u,tgt.x,tgt.y,'storm',78,0,{pierce:1,retT:.45});}
        else if(d.sp==='hulk'&&dist<230){u.spCd=3.4;if(dist>95){u.vz=225;u.vx=(dx/dist)*270;u.vy=(dy/dist)*270;u.slam=135*(1+u.rage*.4);}else{S.parts.push({x:u.x+Math.cos(u.ang)*28,y:u.y+Math.sin(u.ang)*28,r:72,col:'#86efac',life:.24,max:.24});for(const e of near(u.x,u.y,105))if(!e.dead&&e.team!==u.team)dealDmg(e,76,u,'aoe',280,e.x-u.x,e.y-u.y);}}
        else if(d.sp==='widow'&&dist<175){u.spCd=2.6;u.roll=.35;u.vx=-Math.cos(u.ang)*180;u.vy=-Math.sin(u.ang)*180;chainZap(u,tgt,52,1);}
        else if(d.sp==='zeus'&&dist<350){u.spCd=1.6;u.cyc++;const zm=(u.cyc%3===2&&dist>150)?1:u.cyc%3;
          if(zm===0){chainZap(u,tgt,112,5);strike(u,tgt.x,tgt.y,55,40);}
          else if(zm===1)fireProj(u,tgt.x,tgt.y,'zbolt',78,62,{strike:1,life:Math.max(.25,dist/430)});
          else{sfx('zap');S.shake=Math.min(18,S.shake+6);S.parts.push({x:u.x,y:u.y,r:130,col:'#fde047',life:.4,max:.4},{x:u.x,y:u.y,r:80,col:'#fff7ae',life:.3,max:.3});for(let k=0;k<8;k++){const a=k*.785+Math.random()*.3;S.bolts.push({x1:u.x,y1:u.y,x2:u.x+Math.cos(a)*125,y2:u.y+Math.sin(a)*125,life:.22});}for(const e of near(u.x,u.y,130))if(!e.dead&&e.team!==u.team){dealDmg(e,70,u,'ap',230,e.x-u.x,e.y-u.y);e.stun=Math.max(e.stun,.5);}}}
        else if(d.sp==='vessel'&&dist<220){u.spCd=2.5;fireProj(u,tgt.x,tgt.y,'soul',68,0,{pierce:1});}
        else if(d.sp==='hornet'&&dist<185){u.spCd=2.5;u.vx=Math.cos(u.ang)*310;u.vy=Math.sin(u.ang)*310;S.parts.push({x:u.x,y:u.y,r:54,col:'#f8fafc',life:.22,max:.22});for(const e of near(u.x,u.y,58))if(!e.dead&&e.team!==u.team)dealDmg(e,58,u,'mel');}
        else if((d.sp==='mario'||d.sp==='caseoh')&&dist<175){u.spCd=3.2;u.vz=210;u.vx=(dx/dist)*200;u.vy=(dy/dist)*200;u.slam=(d.sp==='caseoh'?165:78)*u.sc;}
        else if(d.sp==='link'&&dist<155){u.spCd=2.8;fireProj(u,tgt.x,tgt.y,'gren',75,58);}
      }
      if(d.roar&&u.spCd<=0&&dist<140){u.spCd=5;S.parts.push({x:u.x,y:u.y,r:115,col:'#facc15',life:.28,max:.28});for(const e of near(u.x,u.y,115))if(!e.dead&&e.team!==u.team&&!BY[e.id].boss)e.fear=1.4;}
      if(!d.jet&&u.id!=='creeper'&&dist<=er+tgt.r&&u.cd<=0){
        u.cd=d.cd;u.atk=1;u.rev=1.1;u.cyc++;if(u.ammo!==undefined&&d.prj&&BD.AMMO[d.prj]){u.ammo--;if(u.ammo===0)S.texts.push({x:u.x,y:u.y-u.r-8,txt:'🔻 Out of ammo',col:'#b91c1c',life:.9});}
        if(!d.prj&&!d.spw&&dist<=er+tgt.r+6)S.parts.push({slash:1,x:u.x,y:u.y,a:u.ang,r:u.r+12+(d.slam?10:0),col:'#f8fafc',life:.18,max:.18});else S.parts.push({x:u.x+Math.cos(u.ang)*(u.r+4),y:u.y+Math.sin(u.ang)*(u.r+4),r:5,col:'#fde047',life:.07,max:.07});
        if(d.kami){explode(u.x,u.y,d.kami,d.dmg,u);u.dead=1;continue;}
        if(d.spw){if(S.units.length<500)spawnUnit(d.spw,u.team,u.x,u.y,u);}
        else if(u.id==='steve'){
          const tm=TIERS[u.gear||'diamond'].m,wp=u.curWep;
          if(wp==='bow'){u.cd=1.35;fireProj(u,tgt.x,tgt.y,'arrow',26*tm);}
          else if(wp==='crossbow'){u.cd=1.75;fireProj(u,tgt.x,tgt.y,'rocket',36*tm,40);}
          else if(wp==='trident'){u.cd=2.0;fireProj(u,tgt.x,tgt.y,'trident',34*tm,0,{retT:.46});}
          else if(wp==='mace'){u.cd=1.55;u.vz=145;explode(tgt.x,tgt.y,46,44*tm,u,'#38bdf8');}
          else{u.cd=wp==='axe'?1.4:1.15;dealDmg(tgt,d.dmg*tm*(wp==='axe'?1.3:1),u,wp==='axe'?'ap':'mel',85,dx,dy);}
        }else if(u.id==='ironMan'){sfx('zap');S.beams.push({x1:u.x,y1:u.y,x2:tgt.x,y2:tgt.y,col:'#facc15',w:3,life:.14});dealDmg(tgt,d.dmg,u,'ap');}
        else if(u.id==='hawkeye'){const m=u.cyc%4;if(m===0)fireProj(u,tgt.x,tgt.y,'rocket',56,52);else if(m===1)fireProj(u,tgt.x,tgt.y,'cryo',42,44);else if(m===2)fireProj(u,tgt.x,tgt.y,'tether',46,0);else for(let k=-2;k<=2;k++)fireProj(u,tgt.x,tgt.y,'arrow',30,0,{ang:u.ang+k*.13});}
        else if(d.prj&&(!d.mel||dist>d.mel+tgt.r)){if(d.prj==='pellet')for(let k=0;k<6;k++)fireProj(u,tgt.x,tgt.y,'pellet',d.dmg,0,{ang:u.ang+(Math.random()-.5)*.34});else fireProj(u,tgt.x,tgt.y,d.prj,d.dmg,d.aoe||0,{ang:u.ang+(d.spr?(Math.random()-.5)*d.spr*2:0)});}
        else{
          let md=d.dmg*(1+u.rage*.45);if(d.clk&&u.rev<=.2)md*=2.4;if(d.acv&&BY[tgt.id].cav)md*=2.5;
          if(d.slam)explode(tgt.x,tgt.y,d.slam,md,u,'#a8a29e');
          else if(d.clv){for(const e of near(u.x,u.y,er+18))if(!e.dead&&e.team!==u.team&&Math.hypot(e.x-u.x,e.y-u.y)<=er+e.r+8)dealDmg(e,md,u,'mel',d.kb||55,e.x-u.x,e.y-u.y);}
          else dealDmg(tgt,md,u,d.ap?'ap':'mel',d.kb||40,dx,dy);
        }
      }
    }
    u.x+=u.vx*dt;u.y+=u.vy*dt;u.ph+=Math.hypot(u.vx,u.vy)*dt*.16;
    if(!d.fly){
      for(const o of near(u.x,u.y,u.r*2.1))if(o!==u&&!o.dead&&!o.manning&&!BY[o.id].fly){const dx=u.x-o.x,dy=u.y-o.y,dd=Math.hypot(dx,dy)||.1,md=(u.r+o.r)*.86;if(dd<md){const p=(md-dd)*.38;u.x+=(dx/dd)*p;u.y+=(dy/dd)*p;}}
      for(const p of S.props)if(!p.dead&&(BY[p.id].bm||(BY[p.id].bh&&(d.veh||(d.cav&&!u.dis))))){const dx=u.x-p.x,dy=u.y-p.y,dd=Math.hypot(dx,dy)||.1,md=u.r+p.r;if(dd<md){u.x=p.x+(dx/dd)*md;u.y=p.y+(dy/dd)*md;if(tgt&&BY[p.id].wall&&u.cd<=0){u.cd=.6;p.hp-=d.dmg;if(p.hp<=0)breakProp(p);}}}
    }
    if(d.jet){if(u.x<24||u.x>S.W-24)u.vx*=-1;if(u.y<24||u.y>S.H-24)u.vy*=-1;}
    u.x=Math.max(u.r,Math.min(S.W-u.r,u.x));u.y=Math.max(u.r,Math.min(S.H-u.r,u.y));
  }
  for(let i=S.projs.length-1;i>=0;i--){
    const pr=S.projs[i];pr.life-=dt;
    if(pr.home&&!pr.home.dead){const ta=Math.atan2(pr.home.y-pr.y,pr.home.x-pr.x),sp=Math.hypot(pr.vx,pr.vy),ca=Math.atan2(pr.vy,pr.vx),na=ca+Math.max(-5*dt,Math.min(5*dt,Math.atan2(Math.sin(ta-ca),Math.cos(ta-ca))));pr.vx=Math.cos(na)*sp;pr.vy=Math.sin(na)*sp;}
    if(pr.retT!==undefined){pr.retT-=dt;if(pr.retT<=0&&pr.owner&&!pr.owner.dead){const dx=pr.owner.x-pr.x,dy=pr.owner.y-pr.y,dd=Math.hypot(dx,dy)||1;pr.vx=(dx/dd)*390;pr.vy=(dy/dd)*390;if(dd<18){S.projs.splice(i,1);continue;}}}
    pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;
    let hw=0;for(const p of S.props)if(!p.dead&&(BY[p.id].bs||(BY[p.id].low&&p.team!==pr.team))&&Math.hypot(pr.x-p.x,pr.y-p.y)<p.r+pr.r){p.hp-=pr.dmg*.75;if(p.hp<=0)breakProp(p);if(pr.aoe)explode(pr.x,pr.y,pr.aoe,pr.dmg,pr.owner,'#f97316',pr.type==='mega');hw=1;break;}
    if(pr.strike&&pr.life<=0)strike(pr.owner||{team:pr.team},pr.x,pr.y,pr.dmg,pr.aoe);if(hw||pr.life<=0||pr.x<-30||pr.x>S.W+30||pr.y<-30||pr.y>S.H+30){S.projs.splice(i,1);continue;}
    for(const e of near(pr.x,pr.y,pr.r+22))if(!e.dead&&!(e.hide>0)&&e.team!==pr.team&&(pr.type!=='aamis'||(e.od?e.od.fly:BY[e.id].fly))&&(e.id!=='bomber'||pr.type==='sniper'||pr.type==='aamis'||(pr.owner&&BY[pr.owner.id]&&BY[pr.owner.id].fly))&&Math.hypot(e.x-pr.x,e.y-pr.y)<=e.r+pr.r){
      if(pr.aoe){pr.strike?strike(pr.owner||{team:pr.team},pr.x,pr.y,pr.dmg,pr.aoe):explode(pr.x,pr.y,pr.aoe,pr.dmg,pr.owner,pr.type==='cryo'?'#38bdf8':'#f97316',pr.type==='mega');if(pr.type==='cryo')for(const c of near(pr.x,pr.y,pr.aoe))if(!c.dead&&c.team!==pr.team)c.chill=2.2;S.projs.splice(i,1);break;}
      if(pr.type==='tether')chainZap(pr.owner||{x:pr.x,y:pr.y,team:pr.team},e,pr.dmg,2);
      else dealDmg(e,pr.dmg,pr.owner,(pr.type==='sniper'||pr.type==='bolt'||pr.type==='tracer')?'ap':'rng',35,pr.vx,pr.vy);
      if(pr.bnc>0){pr.bnc--;let nx=null,bd=150;for(const o of near(e.x,e.y,150))if(!o.dead&&o!==e&&o.team!==pr.team){const dd=Math.hypot(o.x-e.x,o.y-e.y);if(dd<bd){bd=dd;nx=o;}}if(nx){const a=Math.atan2(nx.y-pr.y,nx.x-pr.x);pr.vx=Math.cos(a)*360;pr.vy=Math.sin(a)*360;break;}else pr.retT=0;}
      if(!pr.pierce&&pr.retT===undefined){S.projs.splice(i,1);break;}
    }
  }
  const alive=new Set();for(const u of S.units)if(!u.dead)alive.add(u.team);
  if(S.running&&!S.winDone&&S.units.length>0&&alive.size===1){S.winDone=true;const w=[...alive][0];document.getElementById('winTxt').textContent=`${TEAMS[w].n.toUpperCase()} TEAM WINS!`;document.getElementById('winBanner').classList.remove('hidden');}
}

function drawBg(){
  bgCtx.clearRect(0,0,S.W,S.H);bgCtx.fillStyle=PATS[S.biome]||PATS.plains;bgCtx.fillRect(0,0,S.W,S.H);
  if(!S.running&&S.showBorders){bgCtx.save();bgCtx.setLineDash([8,8]);bgCtx.strokeStyle='rgba(15,23,42,.24)';bgCtx.lineWidth=2;bgCtx.beginPath();if(S.tc===2){bgCtx.moveTo(S.W/2,0);bgCtx.lineTo(S.W/2,S.H);}else if(S.tc===3){bgCtx.moveTo(S.W/3,0);bgCtx.lineTo(S.W/3,S.H);bgCtx.moveTo(2*S.W/3,0);bgCtx.lineTo(2*S.W/3,S.H);}else{bgCtx.moveTo(S.W/2,0);bgCtx.lineTo(S.W/2,S.H);bgCtx.moveTo(0,S.H/2);bgCtx.lineTo(S.W,S.H/2);}bgCtx.stroke();bgCtx.restore();}
}
function drawWalls(){
  const tws=S.props.filter(p=>!p.dead&&p.id==='castleTower');
  for(const wid of['wall','cwall']){
    const ns=S.props.filter(p=>!p.dead&&p.id===wid);if(!ns.length)continue;
    const isC=wid==='cwall',th=isC?24:19,lks=[];
    for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++)if(Math.hypot(ns[j].x-ns[i].x,ns[j].y-ns[i].y)<=WS*1.65)lks.push([ns[i],ns[j]]);
    if(isC)for(const n of ns)for(const tw of tws){const d=Math.hypot(tw.x-n.x,tw.y-n.y);if(d>4&&d<=58)lks.push([n,tw]);}
    const pass=(st,w)=>{gmCtx.save();gmCtx.fillStyle=gmCtx.strokeStyle=st;gmCtx.lineWidth=w;gmCtx.lineCap='round';for(const[a,b]of lks){gmCtx.beginPath();gmCtx.moveTo(a.x,a.y);gmCtx.lineTo(b.x,b.y);gmCtx.stroke();}for(const n of ns){gmCtx.beginPath();gmCtx.arc(n.x,n.y,w*.5,0,6.28);gmCtx.fill();}gmCtx.restore();};
    pass(INK,th+4);pass(isC?PATS.cwall:PATS.wall,th);if(isC)pass('#cbd5e1',th*.38);
    for(const n of ns)if(n.hp<n.maxHp*.85){gmCtx.strokeStyle=INK;gmCtx.lineWidth=1.6;gmCtx.beginPath();gmCtx.moveTo(n.x-5,n.y-4);gmCtx.lineTo(n.x,n.y+1);gmCtx.lineTo(n.x+5,n.y-2);gmCtx.stroke();}
  }
}
function drawTurret(p,now){
  const tm=TEAMS[p.team]||TEAMS.red;gmCtx.save();gmCtx.translate(p.x,p.y);
  if(p.id==='mgnest'){
    gmCtx.rotate(p.ang);gmCtx.strokeStyle='#57534e';gmCtx.lineWidth=7.5;gmCtx.lineCap='round';gmCtx.beginPath();gmCtx.arc(0,0,16,-1.3,1.3);gmCtx.stroke();
    gmCtx.fillStyle=p.gunner?tm.c:'#94a3b8';gmCtx.strokeStyle=INK;gmCtx.lineWidth=1.6;gmCtx.beginPath();gmCtx.arc(2,0,5,0,6.28);gmCtx.fill();gmCtx.stroke();
    gmCtx.fillStyle=INK;gmCtx.fillRect(4,-4,18,3);gmCtx.fillRect(4,1,18,3);gmCtx.restore();
    if(!p.gunner){gmCtx.fillStyle='rgba(15,23,42,.7)';gmCtx.font='700 9px Inter';gmCtx.textAlign='center';gmCtx.fillText('UNMANNED',p.x,p.y+25);}
  }else{
    gmCtx.strokeStyle='#334155';gmCtx.lineWidth=3;for(const a of[.6,2.7,4.7]){gmCtx.beginPath();gmCtx.moveTo(0,0);gmCtx.lineTo(Math.cos(a)*15,Math.sin(a)*15);gmCtx.stroke();}
    gmCtx.rotate(p.ang);if(p.hasTgt&&S.running){gmCtx.save();gmCtx.strokeStyle=tm.c;gmCtx.globalAlpha=.3;gmCtx.setLineDash([4,4]);gmCtx.beginPath();gmCtx.moveTo(15,0);gmCtx.lineTo(175,0);gmCtx.stroke();gmCtx.restore();}
    gmCtx.fillStyle=tm.c;gmCtx.strokeStyle=INK;gmCtx.lineWidth=1.6;gmCtx.beginPath();gmCtx.roundRect(-6,-6,12,12,3);gmCtx.fill();gmCtx.stroke();gmCtx.fillStyle=INK;gmCtx.fillRect(6,-3.2,13,2.6);gmCtx.fillRect(6,.6,13,2.6);gmCtx.restore();
  }
}

function drawGame(now){
  bakeLiq();gmCtx.clearRect(0,0,S.W,S.H);gmCtx.save();if(S.shake>.15)gmCtx.translate((Math.random()-.5)*S.shake,(Math.random()-.5)*S.shake);
  for(const z of S.zones)if(z.id!=='bush'){gmCtx.save();gmCtx.translate(z.x,z.y);drawEnvArt(gmCtx,z.id,S.biome,'neutral',now,z.er||0);gmCtx.restore();}
  for(const f of S.fires){gmCtx.fillStyle='rgba(249,115,22,.55)';gmCtx.beginPath();gmCtx.arc(f.x,f.y,f.r,0,6.28);gmCtx.fill();}
  drawWalls();
  for(const p of S.props)if(!p.dead&&!BY[p.id].wall&&p.id!=='mgnest'&&p.id!=='tree'){
    if(p.id==='autoturret')drawTurret(p,now);
    else if(p.id==='castleTower'){gmCtx.save();gmCtx.strokeStyle=TEAMS[p.team].c;gmCtx.globalAlpha=.15;gmCtx.lineWidth=2;gmCtx.beginPath();gmCtx.arc(p.x,p.y,155,0,6.28);gmCtx.stroke();gmCtx.globalAlpha=1;gmCtx.translate(p.x,p.y);drawTower(gmCtx,p.team,p.r,now);gmCtx.restore();}
    else if(CUSTOM_ENV.has(p.id)){gmCtx.save();gmCtx.translate(p.x,p.y);if(p.id==='sandbag')gmCtx.rotate(p.sa||0);drawEnvArt(gmCtx,p.id,S.biome,p.team||'red',now,0);gmCtx.restore();}
    else{const s=p.r*2.5;gmCtx.drawImage(getStamp(p.id,p.team||'red'),p.x-s/2,p.y-s/2,s,s);if(p.id==='milBase'){gmCtx.save();gmCtx.translate(p.x+19.6,p.y-8.7);gmCtx.rotate(now*.003);gmCtx.strokeStyle=INK;gmCtx.lineWidth=2.6;gmCtx.beginPath();gmCtx.moveTo(-11,0);gmCtx.lineTo(11,0);gmCtx.stroke();gmCtx.restore();}}
    if(p.hp<p.maxHp){const bw=Math.max(24,p.r*1.2);gmCtx.fillStyle='#0f172a';gmCtx.fillRect(p.x-bw/2,p.y-p.r-8,bw,3.5);gmCtx.fillStyle='#22c55e';gmCtx.fillRect(p.x-bw/2,p.y-p.r-8,bw*(p.hp/p.maxHp),3.5);}
  }
  const sorted=S.units.slice().sort((a,b)=>(a.z-b.z)||(a.y-b.y));
  for(const u of sorted)if(!u.dead){if(u.hide>0){gmCtx.save();gmCtx.translate(u.x,u.y);gmCtx.scale(1.15,1.15);drawEnvArt(gmCtx,'boulder',S.biome,'neutral',now,0);gmCtx.restore();continue;}
    const d=BY[u.id],st=getStamp(u.id,u.team,u.gear||'diamond',u.curWep||'sword',u.hasTotem,u.dis,u.curWpn,u.vis),mv=S.running&&!u.manning&&(Math.hypot(u.vx,u.vy)>8),bob=mv&&!d.fly?Math.abs(Math.sin(u.ph))*2.5:0,sw=u.fuse>0?1+u.fuse*.5:1,sz=Math.max(44,u.r*5.06)*sw*(d.mnt&&!u.dis&&u.id!=='centaur'?.8:1)*(st.width/96);
    gmCtx.save();gmCtx.fillStyle='rgba(15,23,42,.18)';gmCtx.beginPath();gmCtx.ellipse(u.x,u.y+u.r*.72,u.r*.75,u.r*.3,0,0,6.28);gmCtx.fill();
    gmCtx.translate(u.x,u.y-u.z*.55-bob);if((u.bush||d.clk)&&u.rev<=0)gmCtx.globalAlpha=.42;
    if(u.charged||u.totemBuff>0||u.gapReg>0){gmCtx.strokeStyle=u.charged?'#38bdf8':'#facc15';gmCtx.lineWidth=2.4;gmCtx.beginPath();gmCtx.arc(0,0,u.r+4,0,6.28);gmCtx.stroke();}
    if(d.veh){gmCtx.save();gmCtx.rotate(u.ang);gmCtx.drawImage(st,-sz/2,-sz/2,sz,sz);if(u.id==='heli'){gmCtx.rotate(now*.022);gmCtx.strokeStyle=INK;gmCtx.lineWidth=2.2;gmCtx.beginPath();gmCtx.moveTo(-27,0);gmCtx.lineTo(27,0);gmCtx.moveTo(0,-27);gmCtx.lineTo(0,27);gmCtx.stroke();}gmCtx.restore();}
    else{gmCtx.save();gmCtx.translate(Math.cos(u.ang)*u.atk*4,Math.sin(u.ang)*u.atk*2);gmCtx.scale((Math.cos(u.ang)<0?-1:1)*(1+u.atk*.12),1-u.atk*.08);gmCtx.rotate((mv?Math.sin(u.ph)*.09:0)-u.atk*.26+(u.roll>0?u.roll*6.28:0));gmCtx.drawImage(st,-sz/2,-sz/2,sz,sz);if(u.fuse>0&&Math.sin(now*.045)>0){gmCtx.fillStyle='rgba(255,255,255,.75)';gmCtx.beginPath();gmCtx.arc(0,0,u.r*sw,0,6.28);gmCtx.fill();}gmCtx.restore();}
    if(u.id==='ironMan'&&S.running){const fl=Math.sin(now*.06)*2.5;gmCtx.fillStyle='rgba(251,146,60,.85)';gmCtx.beginPath();gmCtx.ellipse(-4,u.r+6,2.4,6+fl,0,0,6.28);gmCtx.ellipse(4,u.r+6,2.4,6+fl,0,0,6.28);gmCtx.fill();gmCtx.fillStyle='#e0f2fe';gmCtx.beginPath();gmCtx.ellipse(-4,u.r+4,1.2,3,0,0,6.28);gmCtx.ellipse(4,u.r+4,1.2,3,0,0,6.28);gmCtx.fill();}
    if(u.mmax&&u.mhp>0&&(u.mhp<u.mmax||u.hp<u.maxHp)){const w=Math.max(16,u.r*1.6);gmCtx.fillStyle='#0f172a';gmCtx.fillRect(-w/2,-u.r-14,w,3.2);gmCtx.fillStyle='#f59e0b';gmCtx.fillRect(-w/2,-u.r-14,w*Math.max(0,u.mhp/u.mmax),3.2);}
    if(u.hp<u.maxHp||(u.mmax&&u.mhp>0&&u.mhp<u.mmax)){const w=Math.max(16,u.r*1.6);gmCtx.fillStyle='#0f172a';gmCtx.fillRect(-w/2,-u.r-9,w,3.2);gmCtx.fillStyle=TEAMS[u.team].c;gmCtx.fillRect(-w/2,-u.r-9,w*Math.max(0,u.hp/u.maxHp),3.2);}
    gmCtx.restore();
  }
  for(const p of S.props)if(!p.dead&&p.id==='mgnest')drawTurret(p,now);
  for(const z of S.zones)if(z.id==='bush'){gmCtx.save();gmCtx.globalAlpha=.9;gmCtx.translate(z.x,z.y);drawEnvArt(gmCtx,'bush',S.biome,'neutral',now,0);gmCtx.restore();}
  for(const p of S.props)if(!p.dead&&p.id==='tree'){gmCtx.save();gmCtx.translate(p.x,p.y);gmCtx.save();gmCtx.scale(1.3,1.3);drawEnvArt(gmCtx,'tree',S.biome,'neutral',now,0);gmCtx.restore();if(p.hp<p.maxHp){gmCtx.fillStyle='#0f172a';gmCtx.fillRect(-16,-p.r-8,32,3.5);gmCtx.fillStyle='#22c55e';gmCtx.fillRect(-16,-p.r-8,32*(p.hp/p.maxHp),3.5);}gmCtx.restore();}
  for(const s of S.sonics){gmCtx.save();gmCtx.globalAlpha=Math.max(0,s.life/s.max);gmCtx.strokeStyle='#22d3ee';gmCtx.lineWidth=2.8;const a=Math.atan2(s.y2-s.y1,s.x2-s.x1),dist=Math.hypot(s.x2-s.x1,s.y2-s.y1);for(let d=18;d<=dist;d+=26){gmCtx.save();gmCtx.translate(s.x1+Math.cos(a)*d,s.y1+Math.sin(a)*d);gmCtx.rotate(a);gmCtx.beginPath();gmCtx.ellipse(0,0,5,13,0,0,6.28);gmCtx.stroke();gmCtx.restore();}gmCtx.restore();}
  for(const pr of S.projs)drawProj(pr,now);
  for(const b of S.beams){gmCtx.strokeStyle=b.col;gmCtx.lineWidth=b.w*2;gmCtx.lineCap='round';gmCtx.beginPath();gmCtx.moveTo(b.x1,b.y1);gmCtx.lineTo(b.x2,b.y2);gmCtx.stroke();}
  for(const b of S.bolts){const pts=[[b.x1,b.y1]];for(let i=1;i<5;i++)pts.push([b.x1+(b.x2-b.x1)*i/5+(Math.random()-.5)*16,b.y1+(b.y2-b.y1)*i/5+(Math.random()-.5)*16]);pts.push([b.x2,b.y2]);for(const[c,w]of[['rgba(250,204,21,.4)',7],['#fff7ae',2.4]]){gmCtx.strokeStyle=c;gmCtx.lineWidth=w;gmCtx.lineJoin='round';gmCtx.beginPath();pts.forEach(([x,y],i)=>i?gmCtx.lineTo(x,y):gmCtx.moveTo(x,y));gmCtx.stroke();}}
  for(const p of S.parts){gmCtx.save();gmCtx.globalAlpha=Math.max(0,p.life/p.max);if(p.slash){const k=p.life/p.max;gmCtx.strokeStyle=p.col;gmCtx.lineWidth=5*k+1;gmCtx.lineCap='round';gmCtx.beginPath();gmCtx.arc(p.x,p.y,p.r,p.a-1+(1-k)*.8,p.a+1);gmCtx.stroke();}else if(p.puff){gmCtx.fillStyle='#f8fafc';gmCtx.beginPath();gmCtx.arc(p.x,p.y,p.r,0,6.28);gmCtx.fill();}else{gmCtx.strokeStyle=gmCtx.fillStyle=p.col;gmCtx.lineWidth=3;gmCtx.beginPath();gmCtx.arc(p.x,p.y,p.r*(1.1-p.life/p.max*.4),0,6.28);gmCtx.stroke();if(p.mega){gmCtx.fillRect(p.x-12,p.y-p.r*.6,24,p.r*.6);gmCtx.beginPath();gmCtx.ellipse(p.x,p.y-p.r*.65,p.r*.55,p.r*.3,0,0,6.28);gmCtx.fill();}}gmCtx.restore();}
  for(const tx of S.texts){gmCtx.save();gmCtx.globalAlpha=Math.min(1,tx.life*1.6);gmCtx.font='900 11px Inter';gmCtx.textAlign='center';gmCtx.strokeStyle='#fff';gmCtx.lineWidth=3;gmCtx.strokeText(tx.txt,tx.x,tx.y);gmCtx.fillStyle=tx.col;gmCtx.fillText(tx.txt,tx.x,tx.y);gmCtx.restore();}
  gmCtx.restore();
}

function drawProj(pr,now){const c=gmCtx,t=pr.type,r=pr.r;c.save();c.translate(pr.x,pr.y);c.rotate(Math.atan2(pr.vy,pr.vx));c.lineCap='round';c.lineJoin='round';
  const streak=(len,col,w)=>{const g=c.createLinearGradient(-len,0,0,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,col);c.strokeStyle=g;c.lineWidth=w;c.beginPath();c.moveTo(-len,0);c.lineTo(0,0);c.stroke();};
  const poly=(pts,f)=>{c.fillStyle=f;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.lineWidth=1;c.strokeStyle=INK;c.stroke();};
  const orb=(rad,a,b)=>{const g=c.createRadialGradient(0,0,0,0,0,rad);g.addColorStop(0,a);g.addColorStop(.55,b);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,rad,0,6.283);c.fill();};
  if(t==='zbolt'){c.strokeStyle='rgba(250,204,21,.45)';c.lineWidth=9;c.beginPath();c.moveTo(-14,0);c.lineTo(-4,-4);c.lineTo(0,3);c.lineTo(12,-1);c.stroke();c.strokeStyle='#fff7ae';c.lineWidth=3;c.stroke();}
  else if(t==='trident'){c.strokeStyle='#14b8a6';c.lineWidth=2.4;c.beginPath();c.moveTo(-10,0);c.lineTo(11,0);c.moveTo(4,-4);c.lineTo(10,-4);c.moveTo(4,4);c.lineTo(10,4);c.stroke();}
  else if(t==='arrow'||t==='bolt'){const b=t==='bolt';c.strokeStyle=INK;c.lineWidth=b?3.4:2.8;c.beginPath();c.moveTo(-10,0);c.lineTo(6,0);c.stroke();c.strokeStyle=b?'#57534e':'#a16207';c.lineWidth=b?2:1.4;c.stroke();poly([[5,-3],[11,0],[5,3]],b?'#94a3b8':'#e2e8f0');if(!b){poly([[-10,0],[-14,-3.2],[-8,-.6]],'#f8fafc');poly([[-10,0],[-14,3.2],[-8,.6]],'#f8fafc');}else{poly([[-8,0],[-11,-3],[-5,0]],'#78716c');poly([[-8,0],[-11,3],[-5,0]],'#78716c');}}
  else if(t==='tracer'||t==='bullet'||t==='sniper'){const L=t==='sniper'?34:t==='tracer'?22:14;streak(L,t==='tracer'?'rgba(251,146,60,.95)':t==='sniper'?'rgba(255,255,255,.95)':'rgba(253,224,71,.9)',t==='sniper'?2.6:2.2);c.strokeStyle=t==='bullet'?'#fbbf24':'#fff7ae';c.lineWidth=2.6;c.beginPath();c.moveTo(-3,0);c.lineTo(3,0);c.stroke();}
  else if(t==='rocket'||t==='aamis'||t==='mega'){const k=t==='mega'?1.9:1,fl=(7+Math.random()*5)*k;poly([[-8*k,-1.9*k],[-8*k-fl,0],[-8*k,1.9*k]],'#f97316');poly([[-8*k,-1*k],[-8*k-fl*.55,0],[-8*k,1*k]],'#fde047');poly([[-7*k,-2.2*k],[-10*k,-5*k],[-4*k,-2.2*k]],'#475569');poly([[-7*k,2.2*k],[-10*k,5*k],[-4*k,2.2*k]],'#475569');c.fillStyle=t==='aamis'?'#f8fafc':'#cbd5e1';c.strokeStyle=INK;c.lineWidth=1;c.beginPath();c.roundRect(-8*k,-2.3*k,14*k,4.6*k,2*k);c.fill();c.stroke();c.fillStyle=t==='aamis'?(TEAMS[pr.team]?TEAMS[pr.team].c:'#3b82f6'):'#1e293b';c.fillRect(-2*k,-2.3*k,2.6*k,4.6*k);poly([[6*k,-2.3*k],[11*k,0],[6*k,2.3*k]],'#dc2626');}
  else if(t==='fire'){streak(18,'rgba(249,115,22,.75)',r*1.5);orb(r*2.2,'#fff7ae','#f97316');}
  else if(t==='cryo'){streak(14,'rgba(125,211,252,.7)',r*1.2);poly([[r*1.8,0],[0,-r*1.2],[-r*1.4,0],[0,r*1.2]],'#bae6fd');}
  else if(t==='soul'||t==='storm'){streak(16,'rgba(56,189,248,.6)',r*1.3);orb(r*2.2,'#f0f9ff','#38bdf8');}
  else if(t==='rock'){c.rotate(now*.012);poly([[-r,-r*.6],[-r*.2,-r],[r*.9,-r*.5],[r,r*.5],[0,r],[-r*.9,r*.4]],'#78716c');c.fillStyle='rgba(255,255,255,.25)';c.fillRect(-r*.5,-r*.5,r*.6,r*.4);}
  else if(t==='shield'){c.fillStyle='#dc2626';c.beginPath();c.arc(0,0,7,0,6.283);c.fill();c.strokeStyle=INK;c.lineWidth=1.4;c.stroke();c.fillStyle='#f8fafc';c.beginPath();c.arc(0,0,4.3,0,6.283);c.fill();c.fillStyle='#1d4ed8';c.beginPath();c.arc(0,0,2.4,0,6.283);c.fill();}
  else{streak(10,'rgba(15,23,42,.45)',r*1.1);orb(r*1.9,'#64748b','#0f172a');}
  c.restore();}
function saveSnap(){
  LKS.forEach(k=>{sMasks[k].width=masks[k].width;sMasks[k].height=masks[k].height;const g=sMasks[k].getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,sMasks[k].width,sMasks[k].height);g.drawImage(masks[k],0,0);});
  S.snap={u:S.units.filter(u=>!u.dead&&!u.parent).map(u=>({id:u.id,team:u.team,x:u.x,y:u.y,gear:u.gear,wep:u.hasTotem?'totem':u.wep,totem:u.hasTotem,inv:u.inv||null})),z:S.zones.map(z=>({...z})),p:S.props.filter(p=>!p.dead).map(p=>({...p,gunner:null})),lq:new Uint8Array(S.liqGrid),gw:S.gw,gh:S.gh};
}
function syncGrid(){
  S.liqGrid.fill(0);const sc=document.createElement('canvas');sc.width=S.gw;sc.height=S.gh;const sg=sc.getContext('2d');
  LKS.forEach(k=>{sg.clearRect(0,0,S.gw,S.gh);sg.drawImage(masks[k],0,0,masks[k].width,masks[k].height,0,0,S.gw,S.gh);const d=sg.getImageData(0,0,S.gw,S.gh).data;for(let i=0;i<S.liqGrid.length;i++)if(d[i*4+3]>96)S.liqGrid[i]=LCODE[k];});
}
function loadSnap(){
  if(!S.snap)return;S.units=[];S.zones=[];S.props=[];S.projs=[];S.parts=[];S.bolts=[];S.beams=[];S.fires=[];S.sonics=[];S.texts=[];S.winDone=false;S.inspected=null;
  S.stats={dmg:{red:0,blue:0,green:0,gold:0},ko:{red:0,blue:0,green:0,gold:0}};
  LKS.forEach(k=>{const g=masks[k].getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,masks[k].width,masks[k].height);if(sMasks[k].width>0)g.drawImage(sMasks[k],0,0,masks[k].width,masks[k].height);g.restore();});
  if(S.snap.lq&&S.snap.gw===S.gw&&S.snap.gh===S.gh)S.liqGrid.set(S.snap.lq);else syncGrid();
  S.liqDirty=true;S.hist=[];S.gt=0;S.snap.z.forEach(z=>S.zones.push({...z}));S.snap.p.forEach(p=>S.props.push({...p,hp:p.maxHp,gunner:null,dead:0}));S.snap.u.forEach(u=>spawnUnit(u.id,u.team,u.x,u.y,null,u));
  document.getElementById('winBanner').classList.add('hidden');
}

function eraseSeg(x1,y1,x2,y2){
  const er=getER(),doU=S.erMode!=='notroops',doE=S.erMode!=='troops';let hit=0;
  if(doE){if(eraseLiq(x1,y1,x2,y2,er)){hit=1;if(Math.random()<.3)S.parts.push({x:x2,y:y2,r:9,puff:1,life:.14,max:.14});}}
  if(doU)for(const u of S.units)if(!u.dead&&segD(u.x,u.y,x1,y1,x2,y2)<=er+u.r*.5){if(u.manning)u.manning.gunner=null;u.dead=1;S.parts.push({x:u.x,y:u.y,r:9,puff:1,life:.15,max:.15});hit=1;}
  if(doE){
    for(const p of S.props)if(!p.dead&&segD(p.x,p.y,x1,y1,x2,y2)<=er+p.r*.5){if(p.gunner){p.gunner.manning=null;p.gunner=null;}p.dead=1;S.parts.push({x:p.x,y:p.y,r:10,puff:1,life:.15,max:.15});hit=1;}
    for(let i=S.zones.length-1;i>=0;i--)if(segD(S.zones[i].x,S.zones[i].y,x1,y1,x2,y2)<=er+S.zones[i].r*.45){S.parts.push({x:S.zones[i].x,y:S.zones[i].y,r:10,puff:1,life:.15,max:.15});S.zones.splice(i,1);hit=1;}
  }
  return hit;
}

function paintAt(...a){S.placing=1;try{return paintAt0(...a);}finally{S.placing=0;}}
function paintAt0(x,y,single=false){
  const it=BY[S.sel];if(!it)return;sfx('pop');
  if(it.env==='liq')paintLiq(S.sel,x,y,x,y,getLR(S.sel));
  else if(it.env){const n=single||it.ts?1:Math.max(1,S.bSz-1);for(let i=0;i<n;i++){const a=Math.random()*6.28,rr=i?Math.random()*(8+S.bSz*8):0;spawnEnv(S.sel,x+Math.cos(a)*rr,y+Math.sin(a)*rr,S.team);}}
  else{const n=single?(it.swm||1):(it.boss||it.veh?1:S.bSz*(it.swm||1));for(let i=0;i<n;i++){const a=Math.random()*6.28,rr=n===1?0:Math.random()*(10+S.bSz*8);spawnUnit(S.sel,S.team,Math.max(14,Math.min(S.W-14,x+Math.cos(a)*rr)),Math.max(14,Math.min(S.H-14,y+Math.sin(a)*rr)));}}
  if(!S.running)saveSnap();
}

function loadPreset(pr){
  S.hist=[];S.gt=0;S.running=false;document.getElementById('startBtn').textContent='▶ Start';S.units=[];S.zones=[];S.props=[];S.projs=[];S.parts=[];S.bolts=[];S.beams=[];S.fires=[];S.sonics=[];S.texts=[];S.winDone=false;clearLiq();
  document.getElementById('winBanner').classList.add('hidden');const cx=S.W/2,cy=S.H/2;
  if(pr==='blank'){}
  else if(pr==='siege'){
    S.tc=2;S.biome='plains';document.getElementById('biomeSel').value='plains';const wx=snapG(cx+22),t1=snapG(cy-88),t2=snapG(cy+88);
    spawnEnv('castleTower',wx,t1,'blue');spawnEnv('castleTower',wx,t2,'blue');
    paintLiq('water',wx-44,45,wx-44,cy-46,24);paintLiq('water',wx-44,cy+46,wx-44,S.H-45,24);
    for(let y=40;y<S.H-40;y+=WS)if(Math.abs(y-cy)>34&&Math.abs(y-t1)>20&&Math.abs(y-t2)>20)spawnEnv('cwall',wx,snapG(y));
    spawnEnv('mgnest',wx+48,cy,'blue');spawnUnit('soldier','blue',wx+62,cy);spawnEnv('c4',wx-18,cy-62);spawnEnv('c4',wx-18,cy+62);
    for(let i=0;i<6;i++){spawnUnit('knight','red',cx-120,cy-100+i*40);spawnUnit('horseman','red',cx-180,cy-90+i*36);spawnUnit('archer','blue',wx+86,cy-95+i*38);}
  }else if(pr==='lava'){
    S.tc=2;S.biome='warzone';document.getElementById('biomeSel').value='warzone';
    paintLiq('lava',65,cy,S.W-65,cy,Math.min(S.H*.44,210));eraseLiq(cx-150,cy-100,cx-150,cy+100,72);eraseLiq(cx+150,cy-100,cx+150,cy+100,72);eraseLiq(cx-150,cy-48,cx+150,cy-48,24);eraseLiq(cx-150,cy+48,cx+150,cy+48,24);
    ['ironMan','thor','hulk','capAmerica'].forEach((id,i)=>spawnUnit(id,'red',cx-160,cy-65+i*44));spawnUnit('steve','red',cx-125,cy,null,{gear:'netherite',wep:'totem',totem:true});
    spawnUnit('dragon','blue',cx+170,cy-40);spawnUnit('warden','blue',cx+145,cy+40);for(let i=0;i<8;i++)spawnUnit(i%2?'orc':'skeleton','blue',cx+130+(i%2)*30,cy-85+i*24);
  }else{
    S.tc=2;S.biome='forest';document.getElementById('biomeSel').value='forest';paintLiq('ice',cx,cy-90,cx,cy+90,26);spawnEnv('bush',cx-68,cy-65);spawnEnv('bush',cx-68,cy+65);spawnEnv('tree',cx-165,cy-90);spawnEnv('tree',cx+165,cy+90);
    spawnUnit('steve','red',cx-130,cy-30,null,{gear:'netherite',wep:'totem',totem:true});spawnUnit('steve','red',cx-130,cy+30,null,{gear:'diamond',wep:'totem',totem:true});
    spawnEnv('autoturret',cx-92,cy,'red');spawnUnit('warden','blue',cx+130,cy);for(let i=0;i<7;i++)spawnUnit('creeper','blue',cx+85+(i%2)*32,cy-95+i*32);
  }
  if(BD.ui)BD.ui.renderTeamBtns();if(BD.ui)BD.ui.renderCards();drawBg();bakeLiq();saveSnap();
}

  BD.engine = {
    snapG, segD, getER, getLR,
    paintLiq, eraseLiq, shatterIce, clearLiq, bakeLiq, sampLiq, syncGrid,
    wallPts, stepFX, buildGrid, near,
    spawnUnit, spawnEnv, dealDmg, breakProp, explode, chainZap, fireProj,
    applyInv, canGear, gearInfo, defInv,
    step, drawBg, drawWalls, drawTurret, drawGame,
    saveSnap, loadSnap, eraseSeg, paintAt, loadPreset
  };
})();
