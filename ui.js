/* Battle Draw v1.0.0 — ui.js (Touch Input, Selective Eraser HUD, visualViewport Mobile Resize & Main Loop) */
(() => {
  const BD = window.BattleDraw;
  const { T_ORD, LC, LKS } = BD.CONST;
  const { TEAMS, ITEMS, BY, state: S } = BD;
  const { masks, tmpCv, bakePatterns, getStamp, dst } = BD.assets;
  const {
    getER, getLR, wallPts, paintLiq, clearLiq, bakeLiq, syncGrid,
    stepFX, step, spawnEnv, breakProp, drawBg, drawGame,
    saveSnap, loadSnap, eraseSeg, paintAt, loadPreset
  } = BD.engine;
  const sfx = tp => BD.sfx.play(tp);

  const stage = document.getElementById('stage');
  const appShell = document.getElementById('appShell');
  const bgCv = document.getElementById('bgCanvas'), bgCtx = bgCv.getContext('2d');
  const lqCv = document.getElementById('liqCanvas'), lqCtx = lqCv.getContext('2d');
  const gmCv = document.getElementById('gameCanvas'), gmCtx = gmCv.getContext('2d');
  const uiCv = document.getElementById('uiCanvas'), uiCtx = uiCv.getContext('2d');

function drawUI(){
  uiCtx.clearRect(0,0,S.W,S.H);
  if(S.inspected&&!S.inspected.dead){uiCtx.strokeStyle='#facc15';uiCtx.lineWidth=2.5;uiCtx.beginPath();uiCtx.arc(S.inspected.x,S.inspected.y,S.inspected.r+7,0,6.28);uiCtx.stroke();}
  if(S.wallDrag){const pts=wallPts(S.wallDrag.x0,S.wallDrag.y0,S.wallDrag.x1,S.wallDrag.y1);uiCtx.strokeStyle='rgba(15,23,42,.5)';uiCtx.lineWidth=20;uiCtx.lineCap='round';uiCtx.beginPath();uiCtx.moveTo(pts[0][0],pts[0][1]);uiCtx.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]);uiCtx.stroke();uiCtx.fillStyle='#38bdf8';for(const[px,py]of pts){uiCtx.beginPath();uiCtx.arc(px,py,4.5,0,6.28);uiCtx.fill();}return;}
  if(!S.cur.inside)return;const it=BY[S.sel],r=S.tool==='erase'?getER():(it&&it.env==='liq'?getLR(S.sel):(it&&it.env?it.r:(S.tool==='stamp'?15:12+S.bSz*8)));
  uiCtx.save();
  if(S.tool==='erase'){
    uiCtx.strokeStyle='#f43f5e';uiCtx.lineWidth=2;
    if(S.erMode!=='notroops')for(const u of S.units)if(!u.dead&&Math.hypot(u.x-S.cur.x,u.y-S.cur.y)<=r+u.r*.5){uiCtx.beginPath();uiCtx.arc(u.x,u.y,u.r+3,0,6.28);uiCtx.stroke();}
    if(S.erMode!=='troops'){
      uiCtx.strokeStyle='#fb7185';
      for(const p of S.props)if(!p.dead&&Math.hypot(p.x-S.cur.x,p.y-S.cur.y)<=r+p.r*.5){uiCtx.beginPath();uiCtx.arc(p.x,p.y,p.r+3,0,6.28);uiCtx.stroke();}
      for(const z of S.zones)if(Math.hypot(z.x-S.cur.x,z.y-S.cur.y)<=r+z.r*.45){uiCtx.beginPath();uiCtx.arc(z.x,z.y,z.r+3,0,6.28);uiCtx.stroke();}
    }
    uiCtx.fillStyle='rgba(244,63,94,.1)';uiCtx.beginPath();uiCtx.arc(S.cur.x,S.cur.y,r,0,6.28);uiCtx.fill();
  }
  uiCtx.setLineDash([6,5]);uiCtx.lineWidth=2.2;uiCtx.strokeStyle=S.tool==='erase'?'#f43f5e':S.tool==='inspect'?'#06b6d4':(it&&it.env&&!it.ts?'#0f172a':TEAMS[S.team].c);
  uiCtx.beginPath();uiCtx.arc(S.cur.x,S.cur.y,r,0,6.28);uiCtx.stroke();uiCtx.restore();
}

let lastPt={x:0,y:0},pDist=0,sMod=false;
uiCv.addEventListener('pointerdown',e=>{
  uiCv.setPointerCapture(e.pointerId);const rc=uiCv.getBoundingClientRect();S.cur.x=e.clientX-rc.left;S.cur.y=e.clientY-rc.top;S.cur.inside=S.cur.down=true;lastPt={x:S.cur.x,y:S.cur.y};pDist=0;sMod=false;
  if(S.tool==='inspect'){S.inspected=S.units.find(u=>!u.dead&&Math.hypot(u.x-S.cur.x,u.y-S.cur.y)<=u.r+12)||null;return;}
  if(S.tool==='erase'){if(eraseSeg(S.cur.x,S.cur.y,S.cur.x,S.cur.y))sMod=true;return;}
  if(BY[S.sel]&&(BY[S.sel].wall||BY[S.sel].line)){S.wallDrag={x0:S.cur.x,y0:S.cur.y,x1:S.cur.x,y1:S.cur.y};return;}
  if(BY[S.sel]&&BY[S.sel].env==='liq'){sfx('pop');paintLiq(S.sel,S.cur.x,S.cur.y,S.cur.x,S.cur.y,getLR(S.sel));sMod=true;return;}
  paintAt(S.cur.x,S.cur.y,S.tool==='stamp');
});
uiCv.addEventListener('pointermove',e=>{
  const rc=uiCv.getBoundingClientRect(),nx=e.clientX-rc.left,ny=e.clientY-rc.top;S.cur.inside=true;
  if(S.cur.down){
    if(S.tool==='erase'){if(eraseSeg(lastPt.x,lastPt.y,nx,ny))sMod=true;}
    else if(S.wallDrag){S.wallDrag.x1=nx;S.wallDrag.y1=ny;}
    else if(BY[S.sel]&&BY[S.sel].env==='liq'&&S.tool==='paint'){paintLiq(S.sel,lastPt.x,lastPt.y,nx,ny,getLR(S.sel));sMod=true;}
    else if(S.tool==='paint'){pDist+=Math.hypot(nx-lastPt.x,ny-lastPt.y);if(pDist>=(BY[S.sel]&&BY[S.sel].env?18:24)){pDist=0;paintAt(nx,ny,false);}}
  }
  lastPt={x:nx,y:ny};S.cur.x=nx;S.cur.y=ny;
});
const endPtr=()=>{if(S.wallDrag){const wd=S.wallDrag,sa=Math.atan2(wd.y1-wd.y0,wd.x1-wd.x0);wallPts(wd.x0,wd.y0,wd.x1,wd.y1).forEach(([px,py])=>spawnEnv(S.sel,px,py,S.team,sa));S.wallDrag=null;sfx('pop');if(!S.running)saveSnap();}else if(sMod&&!S.running){sMod=false;saveSnap();}S.cur.down=false;};
uiCv.addEventListener('pointerup',endPtr);uiCv.addEventListener('pointercancel',endPtr);uiCv.addEventListener('pointerleave',()=>{S.cur.inside=false;endPtr();});

function setTool(m){
  S.tool=m;document.querySelectorAll('.m-btn').forEach(b=>{b.className=`m-btn px-2 py-1 rounded-lg ${b.dataset.m===m?'bg-white text-slate-900 shadow-sm':'text-slate-600'}`;});
  const eb=document.getElementById('erBar');eb.classList.toggle('hidden',m!=='erase');eb.classList.toggle('flex',m==='erase');
}
function setErMode(em){
  S.erMode=em;document.querySelectorAll('.ef-b').forEach(b=>{b.className=`ef-b px-2 py-0.5 rounded-lg ${b.dataset.ef===em?'bg-rose-600 text-white shadow-sm':'text-rose-800'}`;});
}
function renderTeamBtns(){const box=document.getElementById('teamBtns');box.innerHTML='';for(let i=0;i<S.tc;i++){const tk=T_ORD[i],tm=TEAMS[tk],b=document.createElement('button');b.className=`px-2 py-1 rounded-xl text-xs font-extrabold ${S.team===tk?tm.b:'bg-slate-200 text-slate-700'}`;b.textContent=tm.n;b.onclick=()=>{S.team=tk;renderTeamBtns();renderCards();};box.appendChild(b);}}

function renderCards(){
  const g=document.getElementById('cardGrid');g.innerHTML='';const q=S.searchQ.trim().toLowerCase();
  for(const it of ITEMS){
    if(S.cat!=='all'&&it.cat!==S.cat)continue;if(q&&!(`${it.n} ${it.d} ${it.cat}`).toLowerCase().includes(q))continue;
    const b=document.createElement('button');b.className=`ucard bg-white border border-slate-200 rounded-2xl p-1.5 flex flex-col items-center text-center ${S.sel===it.id?'usel':''}`;
    const cv=document.createElement('canvas');cv.width=cv.height=48;cv.className='w-11 h-11';
    try{dst(cv.getContext('2d'),getStamp(it.id,S.team,S.stGear,S.stWep==='totem'||S.stWep==='all'?'sword':S.stWep,S.stWep==='totem'),0,0,48,48);}catch(_){}
    const sp=document.createElement('span');sp.className='text-[11px] font-extrabold text-slate-800 truncate w-full mt-0.5';sp.textContent=it.n;
    b.append(cv,sp);b.onclick=()=>{S.sel=it.id;if(S.tool==='erase'||S.tool==='inspect')setTool('paint');document.getElementById('hudTag').textContent=`⚔️ ${it.n} — ${it.d}`;document.getElementById('steveBar').classList.toggle('hidden',it.id!=='steve');renderCards();};
    g.appendChild(b);
  }
}
function updateHUD(){
  const cnt={red:0,blue:0,green:0,gold:0};let tot=0;for(const u of S.units)if(!u.dead){cnt[u.team]=(cnt[u.team]||0)+1;tot++;}
  document.getElementById('tCounts').innerHTML=T_ORD.slice(0,S.tc).map(k=>`<span class="${TEAMS[k].t}">${cnt[k]}</span>`).join('<span class="text-slate-300">/</span>');
  document.getElementById('balBar').innerHTML=T_ORD.slice(0,S.tc).map(k=>`<div style="width:${tot?cnt[k]/tot*100:100/S.tc}%;background:${TEAMS[k].c}" class="h-full transition-all"></div>`).join('');
  const c4s=S.props.filter(p=>!p.dead&&p.id==='c4').length;document.getElementById('detBtn').classList.toggle('hidden',c4s===0);document.getElementById('detCnt').textContent=c4s;
  const ic=document.getElementById('inspCard');
  if(S.inspected&&!S.inspected.dead){ic.classList.remove('hidden');document.getElementById('inName').textContent=BY[S.inspected.id].n;document.getElementById('inSub').textContent=`${TEAMS[S.inspected.team].n.toUpperCase()} • ${Math.ceil(S.inspected.hp)}/${Math.ceil(S.inspected.maxHp)} HP`;document.getElementById('inBar').style.width=`${Math.max(0,S.inspected.hp/S.inspected.maxHp*100)}%`;document.getElementById('inKo').textContent=S.inspected.ko;document.getElementById('inDmg').textContent=Math.round(S.inspected.dmg);}else ic.classList.add('hidden');
}

function openStats(){
  document.getElementById('statsModal').classList.remove('hidden');const sb=document.getElementById('statTeams');sb.innerHTML='';
  for(let i=0;i<S.tc;i++){const tk=T_ORD[i],tm=TEAMS[tk],al=S.units.filter(u=>!u.dead&&u.team===tk),hp=Math.round(al.reduce((s,u)=>s+u.hp,0));sb.innerHTML+=`<div class="p-2.5 rounded-2xl border bg-slate-50"><div class="font-black ${tm.t}">${tm.n} Army</div><div class="mt-1 font-semibold text-slate-600">Alive: <b>${al.length}</b> (${hp} HP)<br>KOs: <b>${S.stats.ko[tk]||0}</b> • Dmg: <b>${Math.round(S.stats.dmg[tk]||0)}</b></div></div>`;}
  let mvp=null;for(const u of S.units)if(!u.dead&&(!mvp||u.dmg+u.ko*90>mvp.dmg+mvp.ko*90))mvp=u;
  const mg=document.getElementById('mvpCv').getContext('2d');mg.clearRect(0,0,48,48);
  if(mvp){dst(mg,getStamp(mvp.id,mvp.team,mvp.gear||'diamond','sword',mvp.hasTotem),0,0,48,48);document.getElementById('mvpTxt').innerHTML=`<b>MVP:</b> ${TEAMS[mvp.team].n} ${BY[mvp.id].n} — <b>${mvp.ko} KOs</b> & <b>${Math.round(mvp.dmg)} dmg</b>`;}
  renderCodex('');
}
function renderCodex(q){
  const cl=document.getElementById('codexList');cl.innerHTML='';const fq=q.toLowerCase();
  for(const it of ITEMS)if(!fq||(`${it.n} ${it.d}`).toLowerCase().includes(fq)){
    const r=document.createElement('div');r.className='flex items-center justify-between gap-2 p-2 rounded-2xl border bg-slate-50';
    const cv=document.createElement('canvas');cv.width=cv.height=40;cv.className='w-10 h-10 bg-white rounded-xl border shrink-0';dst(cv.getContext('2d'),getStamp(it.id,S.team,'diamond','sword',it.id==='steve'),0,0,40,40);
    const inf=document.createElement('div');inf.className='flex-1 min-w-0';inf.innerHTML=`<div class="font-extrabold truncate">${it.n} <span class="text-[10px] text-slate-500">${it.hp?`HP ${it.hp}`:'ZONE'}</span></div><div class="text-[11px] text-slate-500 truncate">${it.d}</div>`;
    const eq=document.createElement('button');eq.className='bg-slate-900 text-white text-[11px] font-bold px-2.5 py-1 rounded-xl';eq.textContent='Select';
    eq.onclick=()=>{S.sel=it.id;document.getElementById('statsModal').classList.add('hidden');document.getElementById('steveBar').classList.toggle('hidden',it.id!=='steve');renderCards();};
    r.append(cv,inf,eq);cl.appendChild(r);
  }
}

document.getElementById('startBtn').onclick=e=>{S.running=!S.running;e.currentTarget.textContent=S.running?'⏸ Pause':'▶ Start';if(S.running&&!S.snap)saveSnap();drawBg();};
document.getElementById('resetBtn').onclick=()=>{S.running=false;document.getElementById('startBtn').textContent='▶ Start';loadSnap();drawBg();};
document.getElementById('wipeBtn').onclick=()=>{S.running=false;document.getElementById('startBtn').textContent='▶ Start';S.units=[];S.zones=[];S.props=[];S.projs=[];S.fires=[];S.sonics=[];clearLiq();saveSnap();S.winDone=false;document.getElementById('winBanner').classList.add('hidden');drawBg();};
document.getElementById('detBtn').onclick=()=>{S.props.forEach(p=>{if(!p.dead&&p.id==='c4')breakProp(p);});};
document.getElementById('biomeSel').onchange=e=>{S.biome=e.target.value;drawBg();renderCards();};
document.getElementById('gearBtn').onclick=()=>document.getElementById('gearPop').classList.toggle('hidden');
document.getElementById('gearClose').onclick=()=>document.getElementById('gearPop').classList.add('hidden');
document.getElementById('statsBtn').onclick=openStats;document.getElementById('statsClose').onclick=()=>document.getElementById('statsModal').classList.add('hidden');
document.getElementById('codexSearch').oninput=e=>renderCodex(e.target.value);
document.getElementById('inClose').onclick=()=>{S.inspected=null;};document.getElementById('winClose').onclick=()=>document.getElementById('winBanner').classList.add('hidden');
document.getElementById('lineBtn').onclick=e=>{S.showBorders=!S.showBorders;e.currentTarget.textContent=`🚧 Borders: ${S.showBorders?'ON':'OFF'}`;drawBg();};
document.getElementById('sfxBtn').onclick=e=>{S.sfxOn=!S.sfxOn;e.currentTarget.textContent=`🔊 SFX: ${S.sfxOn?'ON':'OFF'}`;};
document.getElementById('szRng').oninput=e=>{S.bSz=+e.target.value;document.getElementById('szVal').textContent=S.bSz;};
document.getElementById('searchInp').oninput=e=>{S.searchQ=e.target.value;renderCards();};
document.getElementById('stGear').onchange=e=>{S.stGear=e.target.value;renderCards();};document.getElementById('stWep').onchange=e=>{S.stWep=e.target.value;renderCards();};
document.getElementById('foldBtn').onclick=e=>{const d=document.getElementById('drawerBody'),h=d.classList.toggle('hidden');e.currentTarget.textContent=h?'▴ Troops':'▾ Hide';};
document.querySelectorAll('.m-btn').forEach(b=>b.onclick=()=>setTool(b.dataset.m));
document.querySelectorAll('.ef-b').forEach(b=>b.onclick=()=>setErMode(b.dataset.ef));
document.querySelectorAll('.c-btn').forEach(b=>b.onclick=()=>{S.cat=b.dataset.c;document.querySelectorAll('.c-btn').forEach(x=>x.className=`c-btn shrink-0 px-2.5 py-1 rounded-full text-[11px] ${x===b?'font-extrabold bg-slate-900 text-white':'font-bold bg-slate-100 text-slate-700'}`);renderCards();});
document.querySelectorAll('.tc-b').forEach(b=>b.onclick=()=>{S.tc=+b.dataset.tc;if(!T_ORD.slice(0,S.tc).includes(S.team))S.team='red';document.querySelectorAll('.tc-b').forEach(x=>x.className=`tc-b py-1 rounded-lg ${x===b?'font-extrabold bg-white shadow-sm':'font-bold text-slate-600'}`);renderTeamBtns();drawBg();});
document.querySelectorAll('.sp-b').forEach(b=>b.onclick=()=>{S.spd=+b.dataset.sp;document.querySelectorAll('.sp-b').forEach(x=>x.className=`sp-b py-1 rounded-lg ${x===b?'font-extrabold bg-white shadow-sm':'font-bold text-slate-600'}`);});
document.querySelectorAll('.pr-b').forEach(b=>b.onclick=()=>{loadPreset(b.dataset.pr);document.getElementById('gearPop').classList.add('hidden');});

  function syncViewportHeight() {
    const isIframe = document.documentElement.classList.contains('in-iframe');
    const vvH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const maxH = isIframe ? Math.min(vvH, window.innerHeight * 0.89) : vvH;
    document.documentElement.style.setProperty('--vvh', `${Math.max(260, Math.floor(maxH))}px`);
  }

  const grPop=document.getElementById('graphPop'),grCv=document.getElementById('graphCv'),grSt=document.getElementById('graphStats');
  function drawGraph(){const g=grCv.getContext('2d'),W=grCv.width,H=grCv.height,h=S.hist||[];g.clearRect(0,0,W,H);g.fillStyle='#f8fafc';g.fillRect(0,0,W,H);let mx=1;for(const r of h)for(let i=0;i<S.tc;i++)mx=Math.max(mx,r[T_ORD[i]]||0);
    g.font='10px Inter';for(let k=0;k<=4;k++){const y=10+(H-30)*k/4;g.strokeStyle='#e2e8f0';g.lineWidth=1;g.beginPath();g.moveTo(34,y);g.lineTo(W-6,y);g.stroke();g.fillStyle='#64748b';g.fillText(Math.round(mx*(1-k/4)),2,y+3);}
    if(h.length>1)for(let i=0;i<S.tc;i++){const tk=T_ORD[i];g.strokeStyle=TEAMS[tk].c;g.lineWidth=2.4;g.lineJoin='round';g.beginPath();h.forEach((r,j)=>{const x=34+(W-40)*j/(h.length-1),y=10+(H-30)*(1-(r[tk]||0)/mx);j?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();}
    g.fillStyle='#64748b';g.fillText('Total team HP over time ('+h.length+'s)',34,H-4);
    grSt.innerHTML=T_ORD.slice(0,S.tc).map(tk=>{const al=S.units.filter(u=>!u.dead&&u.team===tk&&!u.parent).length;return `<div class="flex justify-between"><b style="color:${TEAMS[tk].c}">${TEAMS[tk].n}</b><span>${al} alive · ${Math.round(S.stats.dmg[tk]||0)} dmg · ${S.stats.ko[tk]||0} KOs</span></div>`;}).join('');}
  document.getElementById('graphBtn').onclick=()=>{grPop.classList.toggle('hidden');if(!grPop.classList.contains('hidden'))drawGraph();};document.getElementById('graphX').onclick=()=>grPop.classList.add('hidden');
  const ip=document.getElementById('invPanel'),ib=document.getElementById('invBody'),tplB=document.getElementById('tplGear'),inG=document.getElementById('inGear');
  let invT=null,invTpl=false;
  function renderInv(){const WP=BD.WEAPONS,SP=BD.SUPPLIES,inv=invT.inv||(invT.inv={wep:null,sup:{}}),b=BY[invT.id],dn=(WP[b.wp]||{}).n||'none';
    ib.innerHTML=`<div class="flex justify-between items-center font-extrabold text-sm"><span>🎒 ${invTpl?'Spawn gear — ':''}${b.n}</span><button id="invX" class="px-2">✕</button></div>
    <div class="font-bold text-slate-500">Main weapon</div><div class="grid grid-cols-3 gap-1"><button data-w="" class="py-1.5 rounded-lg font-bold ${!inv.wep?'bg-slate-900 text-white':'bg-slate-100'}">Default<br><span class="font-normal">${dn}</span></button>${Object.keys(WP).map(k=>`<button data-w="${k}" class="py-1.5 rounded-lg font-bold ${inv.wep===k?'bg-slate-900 text-white':'bg-slate-100'}">${WP[k].e} ${WP[k].n}</button>`).join('')}</div>
    <div class="font-bold text-slate-500 pt-1">Healing supplies <span class="font-normal">(used when hurt — heals over time, not instantly)</span></div>
    ${Object.keys(SP).map(k=>`<div class="flex items-center justify-between bg-slate-50 rounded-lg px-2 py-1"><span>${SP[k].e} <b>${SP[k].n}</b> <span class="text-slate-500">+${SP[k].heal} HP / ${SP[k].t}s</span></span><span class="flex items-center gap-2"><button data-s="${k}" data-d="-1" class="w-7 h-7 rounded-full bg-slate-200 font-black">−</button><b class="w-4 text-center">${inv.sup[k]||0}</b><button data-s="${k}" data-d="1" class="w-7 h-7 rounded-full bg-slate-900 text-white font-black">+</button></span></div>`).join('')}
    <div class="flex gap-2 pt-1"><button id="invReset" class="flex-1 py-2 rounded-full bg-slate-100 font-bold">Reset</button><button id="invDone" class="flex-1 py-2 rounded-full bg-emerald-500 text-white font-bold">Done</button></div>`;
    const sync=()=>{if(invTpl)S.tplInv=(inv.wep||Object.values(inv.sup).some(v=>v>0))?JSON.parse(JSON.stringify(inv)):null;else BD.engine.applyInv(invT);renderInv();};
    ib.querySelectorAll('[data-w]').forEach(x=>x.onclick=()=>{inv.wep=x.dataset.w||null;sync();});
    ib.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>{const k=x.dataset.s;inv.sup[k]=Math.max(0,Math.min(9,(inv.sup[k]||0)+(+x.dataset.d)));sync();});
    document.getElementById('invReset').onclick=()=>{inv.wep=null;inv.sup={};sync();};
    document.getElementById('invDone').onclick=document.getElementById('invX').onclick=()=>ip.classList.add('hidden');}
  function openInv(t,tpl){invT=t;invTpl=tpl;renderInv();ip.classList.remove('hidden');}
  tplB.onclick=()=>{if(!BY[S.sel])return;openInv({id:S.sel,inv:S.tplInv?JSON.parse(JSON.stringify(S.tplInv)):{wep:null,sup:{}}},true);};
  inG.onclick=()=>{if(S.inspected&&!S.inspected.dead)openInv(S.inspected,false);};
  function refreshGearBtns(){const it=BY[S.sel];tplB.classList.toggle('hidden',!(it&&BD.engine.canGear(it)&&S.tool!=='inspect'));tplB.textContent=S.tplInv?'🎒 Spawn Gear ●':'🎒 Spawn Gear';inG.classList.toggle('hidden',!(S.inspected&&!S.inspected.dead&&BD.engine.canGear(BY[S.inspected.id])));}
  function resize() {
    syncViewportHeight();
    const rc = stage.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const nW = Math.max(280, Math.floor(rc.width));
    const nH = Math.max(170, Math.floor(rc.height));
    const had = masks.water.width > 0;
    const bak = {};
    if (had) {
      LKS.forEach(k => {
        bak[k] = document.createElement('canvas');
        bak[k].width = masks[k].width;
        bak[k].height = masks[k].height;
        bak[k].getContext('2d').drawImage(masks[k], 0, 0);
      });
    }
    S.W = nW; S.H = nH;
    S.gw = Math.max(1, Math.ceil(S.W / LC));
    S.gh = Math.max(1, Math.ceil(S.H / LC));
    S.liqGrid = new Uint8Array(S.gw * S.gh);
    [[bgCv, bgCtx], [lqCv, lqCtx], [gmCv, gmCtx], [uiCv, uiCtx]].forEach(([c, x]) => {
      c.width = S.W * dpr;
      c.height = S.H * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    tmpCv.width = S.W * dpr;
    tmpCv.height = S.H * dpr;
    LKS.forEach(k => {
      masks[k].width = S.W * dpr;
      masks[k].height = S.H * dpr;
      const g = masks[k].getContext('2d');
      if (had && bak[k].width > 0) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(bak[k], 0, 0);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    if (had) syncGrid();
    S.liqDirty = true;
    drawBg();
    bakeLiq();
  }

  let lastT = performance.now(), hudT = 0;
  function loop(now) {
    const dt = Math.min(.05, (now - lastT) / 1000);
    lastT = now;
    stepFX(dt);
    if (S.running) {
      const tot = dt * S.spd, st = Math.max(1, Math.ceil(S.spd));
      for (let i = 0; i < st; i++) step(tot / st);
    }
    drawGame(now);
    drawUI();
    hudT += dt;
    if (hudT > .12) {
      hudT = 0;
      updateHUD();
      refreshGearBtns();
      if (!grPop.classList.contains('hidden')) drawGraph();
    }
    requestAnimationFrame(loop);
  }

  function init() {
    new ResizeObserver(resize).observe(stage);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', resize);
      window.visualViewport.addEventListener('scroll', syncViewportHeight);
    }
    window.addEventListener('orientationchange', () => setTimeout(resize, 80));
    bakePatterns();
    resize();
    renderTeamBtns();
    renderCards();
    loadPreset('blank');
    requestAnimationFrame(loop);
  }

  BD.ui = {
    drawUI, setTool, setErMode, renderTeamBtns, renderCards,
    updateHUD, openStats, renderCodex, syncViewportHeight, resize, init
  };

  init();
})();
