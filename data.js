/* Battle Draw v1.0.0 — data.js (Roster, Constants & Shared State) */
(() => {
  const BD = window.BattleDraw = window.BattleDraw || {};
  BD.VERSION = '1.0.0';

  const INK='#1e293b',T_ORD=['red','blue','green','gold'],WS=22,LC=6,LKS=['water','lava','ice'],LCODE={water:1,lava:2,ice:3};
const TEAMS={red:{n:'Red',c:'#ef4444',b:'bg-red-500 text-white shadow-sm',t:'text-red-600'},blue:{n:'Blue',c:'#3b82f6',b:'bg-blue-500 text-white shadow-sm',t:'text-blue-600'},green:{n:'Green',c:'#10b981',b:'bg-emerald-500 text-white shadow-sm',t:'text-emerald-600'},gold:{n:'Gold',c:'#f59e0b',b:'bg-amber-500 text-white shadow-sm',t:'text-amber-600'}};
const TIERS={iron:{hp:240,m:1,arm:.24,c:'#e2e8f0',lv:0},diamond:{hp:330,m:1.28,arm:.38,c:'#22d3ee',lv:0},netherite:{hp:430,m:1.55,arm:.5,c:'#52525b',lv:1}};
const ITEMS=[
  {id:'knight',n:'Knight',cat:'medieval',hp:235,dmg:28,rng:22,spd:56,cd:.75,r:9.5,arm:.32,clv:1,hum:1,bc:'#cbd5e1',hd:'helm',wp:'sword',sh:'#94a3b8',d:'Greathelm, shield & broadsword cleave'},
  {id:'horseman',n:'Horseman',cat:'medieval',hp:275,dmg:35,rng:28,spd:120,cd:.8,r:12,cav:1,kb:135,bc:'#cbd5e1',hd:'helm',wp:'chargelance',mnt:'#78350f',d:'Armored warhorse & charging lance'},
  {id:'archer',n:'Archer',cat:'medieval',hp:80,dmg:18,rng:240,spd:56,cd:1,r:8.6,prj:'arrow',hum:1,bc:'#15803d',hd:'hood',wp:'bow',d:'Green hood & recurve longbow'},
  {id:'crossbow',n:'Crossbow',cat:'medieval',hp:100,dmg:42,rng:265,spd:46,cd:1.65,r:8.8,prj:'bolt',ap:1,hum:1,bc:'#78350f',hd:'kettle',wp:'xbow',d:'Kettle helm & armor-piercing bolts'},
  {id:'assassin',n:'Assassin',cat:'medieval',hp:95,dmg:52,rng:19,spd:108,cd:.5,r:8.4,clk:1,hum:1,bc:'#1e293b',sk:'#475569',hd:'mask',wp:'dagger',d:'Stealth cloak & 2.4x ambush daggers'},
  {id:'ninja',n:'Ninja',cat:'medieval',hp:115,dmg:26,rng:155,spd:118,cd:.48,r:8.4,ddg:.38,prj:'star',mel:24,hum:1,bc:'#0f172a',hd:'ninja',wp:'sword',d:'Katana dash, dodge & shurikens'},
  {id:'spartan',n:'Spartan',cat:'medieval',hp:310,dmg:35,rng:28,spd:58,cd:.78,r:9.8,arm:.42,kb:140,hum:1,bc:'#b45309',hd:'crest',wp:'lance',sh:'#eab308',d:'Bronze crested helm, shield & spear'},
  {id:'spearman',n:'Spearman',cat:'medieval',hp:138,dmg:22,rng:36,spd:58,cd:.75,r:8.6,acv:1,hum:1,bc:'#64748b',hd:'kettle',wp:'lance',d:'Long pike (2.5x vs cavalry)'},
  {id:'peasant',n:'Peasant',cat:'medieval',hp:58,dmg:10,rng:21,spd:66,cd:.7,r:8,hum:1,bc:'#d6d3d1',hd:'straw',wp:'fork',d:'Straw hat & pitchfork'},
  {id:'soldier',n:'Soldier',cat:'modern',hp:120,dmg:14,rng:225,spd:66,cd:.35,r:8.8,prj:'bullet',hum:1,bc:'#4d7c0f',hd:'tac',wp:'rifle',d:'Tactical helmet & assault rifle'},
  {id:'grenadier',n:'Grenadier',cat:'modern',hp:135,dmg:54,rng:195,spd:58,cd:1.7,r:9.2,prj:'gren',aoe:52,hum:1,bc:'#365314',hd:'tac',wp:'gl',d:'Drum launcher & frag grenades'},
  {id:'dronePilot',n:'Drone Pilot',cat:'modern',hp:95,dmg:16,rng:165,spd:46,cd:.5,r:8.8,prj:'bullet',kite:1,hum:1,bc:'#1d4ed8',hd:'cap',wp:'pistol',d:'Pistol + drone controller that deploys explosive quad-drones'},
  {id:'sniper',n:'Sniper',cat:'modern',hp:84,dmg:105,rng:430,spd:46,cd:2.3,r:8.6,prj:'sniper',ap:1,hum:1,bc:'#3f6212',hd:'ghillie',wp:'sniper',d:'Leafy ghillie hood & AP rifle'},
  {id:'minigunner',n:'Minigunner',cat:'modern',hp:230,dmg:5.5,rng:200,spd:38,cd:.045,r:10,prj:'bullet',spr:.3,hum:1,bc:'#374151',hd:'band',wp:'minigun',d:'Heavy rotary minigun with a huge ammo drum'},
  {id:'mgunner',n:'Machine Gunner',cat:'modern',hp:165,dmg:9.5,rng:205,spd:45,cd:.12,r:9.4,prj:'bullet',spr:.18,hum:1,bc:'#b45309',hd:'band',wp:'lmg',d:'Red bandana & rapid-fire LMG'},
  {id:'shotgunner',n:'Shotgunner',cat:'modern',hp:148,dmg:12,rng:120,spd:68,cd:.98,r:9,prj:'pellet',hum:1,bc:'#334155',hd:'cap',wp:'rifle',d:'6-pellet spread pump shotgun'},
  {id:'sapper',n:'Barrel Runner',cat:'modern',hp:125,dmg:135,rng:135,spd:86,cd:2,r:9,prj:'tnt',aoe:68,hum:1,bc:'#b91c1c',hd:'tnt',wp:'none',d:'Carries & hurls sparking TNT barrels'},
  {id:'rpg',n:'RPG',cat:'modern',hp:115,dmg:100,rng:290,spd:50,cd:2.3,r:9,prj:'rocket',aoe:58,ap:1,hum:1,bc:'#65a30d',hd:'tac',wp:'rpg',d:'Anti-tank rocket launcher'},
  {id:'tank',n:'Tank',cat:'modern',hp:1050,dmg:135,rng:310,spd:42,cd:2.1,r:17.5,arm:.65,veh:1,prj:'rocket',aoe:65,d:'Shells + coaxial machine gun'},
  {id:'heli',n:'Helicopter',cat:'modern',hp:480,dmg:18,rng:275,spd:95,cd:.24,r:15,fly:1,veh:1,prj:'bullet',d:'Spinning-rotor attack gunship'},
  {id:'jet',n:'Fighter Jet',cat:'modern',hp:400,dmg:62,rng:330,spd:220,cd:.85,r:15,fly:1,jet:1,veh:1,prj:'rocket',aoe:50,d:'Supersonic missile strafing jet'},
  {id:'bomber',n:'Stealth Bomber',cat:'modern',hp:550,dmg:95,rng:175,spd:140,cd:.38,r:17.5,fly:1,jet:1,bmb:1,veh:1,aoe:62,d:'Flies over the biggest enemy mass, drops 3 bombs, rearms at Runway/Base'},
  {id:'orc',n:'Orc',cat:'fantasy',hp:335,dmg:39,rng:24,spd:68,cd:.82,r:11,clv:1,hum:1,bc:'#65a30d',sk:'#65a30d',hd:'horns',wp:'axe',d:'Tusks & heavy double battleaxe'},
  {id:'dwarf',n:'Dwarf',cat:'fantasy',hp:300,dmg:34,rng:21,spd:48,cd:.78,r:9.2,arm:.38,hum:1,bc:'#475569',hd:'horns',brd:'#ea580c',wp:'hammer',d:'Horned helm, beard & warhammer'},
  {id:'zombie',n:'Zombie',cat:'fantasy',hp:140,dmg:19,rng:19,spd:50,cd:.72,r:8.6,inf:1,bc:'#713f12',sk:'#86efac',wp:'none',d:'Infects defeated organic troops'},
  {id:'wizard',n:'Wizard',cat:'fantasy',hp:110,dmg:58,rng:265,spd:50,cd:1.28,r:9,prj:'fire',aoe:52,hum:1,bc:'#2563eb',hd:'wiz',brd:'#fff',wp:'staff',d:'Pointed hat & AoE fireball staff'},
  {id:'dragon',n:'Dragon',cat:'fantasy',hp:1600,dmg:44,rng:195,spd:82,cd:.25,r:20,fly:1,boss:1,prj:'fire',aoe:42,d:'Fireballs, flame breath & dive-bomb'},
  {id:'golem',n:'Golem',cat:'fantasy',hp:1500,dmg:78,rng:34,spd:36,cd:1.4,r:16.5,arm:.7,aRes:1,slam:62,kb:185,d:'Melee, rock throws & hides as a healing boulder'},
  {id:'giant',n:'Giant',cat:'fantasy',hp:1750,dmg:100,rng:45,spd:42,cd:1.55,r:19,hvy:1,slam:72,kb:250,bc:'#92400e',wp:'club',d:'Towering brute with spiked club'},
  {id:'slime',n:'Slime',cat:'fantasy',hp:175,dmg:18,rng:19,spd:65,cd:.7,r:10.2,split:2,d:'Splits into smaller slimes on KO'},
  {id:'skeleton',n:'Skeleton',cat:'fantasy',hp:80,dmg:18,rng:19,spd:78,cd:.58,r:8.2,aRes:1,hum:1,bc:'#f8fafc',sk:'#f8fafc',wp:'sword',d:'Undead warrior; resists arrows'},
  {id:'centaur',n:'Centaur',cat:'fantasy',hp:260,dmg:26,rng:220,spd:115,cd:.85,r:11.8,cav:1,prj:'arrow',bc:'#b45309',wp:'bow',mnt:'#9a3412',d:'Fast horse-body mobile archer'},
  {id:'ant',n:'Ant',cat:'animals',hp:26,dmg:7,rng:13,spd:120,cd:.4,r:5.4,swm:3,d:'Fast 3x swarm insect'},
  {id:'cat',n:'Cat',cat:'animals',hp:90,dmg:20,rng:18,spd:132,cd:.34,r:7.8,ddg:.45,d:'Agile tabby (45% dodge)'},
  {id:'boar',n:'Boar',cat:'animals',hp:185,dmg:27,rng:20,spd:106,cd:.7,r:9.6,kb:120,d:'Charging tusker'},
  {id:'rhino',n:'Rhino',cat:'animals',hp:680,dmg:60,rng:28,spd:108,cd:.8,r:14,arm:.35,hvy:1,kb:195,d:'Armored horn charger'},
  {id:'elephant',n:'Elephant',cat:'animals',hp:1350,dmg:78,rng:36,spd:62,cd:1.2,r:18,hvy:1,slam:55,kb:215,d:'Ivory tusks & trample shockwave'},
  {id:'trex',n:'T. Rex',cat:'animals',hp:1850,dmg:125,rng:40,spd:86,cd:1.05,r:20,boss:1,hvy:1,clv:1,roar:1,d:'Apex jaws & fear roar'},
  {id:'beehive',n:'Bee Hive',cat:'animals',hp:280,dmg:0,rng:420,spd:0,cd:1.15,r:11.5,spw:'bee',stat:1,d:'Spawns angry bee swarms'},
  {id:'sheep',n:'Sheep',cat:'animals',hp:90,dmg:2,rng:14,spd:38,cd:2,r:8.8,wnd:1,d:'Fluffy wool snack for CaseOh'},
  {id:'steve',n:'Minecraft Steve',cat:'special',hp:330,dmg:36,rng:245,spd:88,cd:1.2,r:9.8,hum:1,sp:'steve',d:'Armor tiers, returning Trident, Golden Apple & Totem'},
  {id:'creeper',n:'Creeper',cat:'special',hp:165,dmg:275,rng:32,spd:78,cd:.5,r:9.2,sp:'creeper',d:'Hisses, swells & explodes (Charged by lightning!)'},
  {id:'warden',n:'Warden',cat:'special',hp:1450,dmg:142,rng:38,spd:60,cd:1.05,r:18.5,arm:.46,boss:1,hvy:1,kb:240,sp:'warden',d:'Sniffs stealth, fires Sonic Booms & slams'},
  {id:'vessel',n:'The Vessel',cat:'special',hp:510,dmg:46,rng:27,spd:126,cd:.38,r:9,ddg:.35,hum:1,sp:'vessel',bc:'#0f172a',sk:'#fff',hd:'vessel',wp:'sword',d:'Nail slash & Shade Soul blast'},
  {id:'hornet',n:'Hornet',cat:'special',hp:530,dmg:44,rng:34,spd:135,cd:.42,r:9.2,ddg:.35,hum:1,sp:'hornet',bc:'#dc2626',sk:'#fff',hd:'vessel',wp:'lance',d:'Needle lunge & Gossamer Silk storm'},
  {id:'mario',n:'Mario',cat:'special',hp:490,dmg:42,rng:185,spd:94,cd:.62,r:9.2,prj:'fire',hum:1,sp:'mario',bc:'#2563eb',hd:'capR',wp:'none',d:'Jump-stomp slam & bouncing fireballs'},
  {id:'link',n:'Link',cat:'special',hp:540,dmg:46,rng:195,spd:90,cd:.58,r:9.2,prj:'arrow',mel:32,hum:1,sp:'link',bc:'#16a34a',hd:'hood',wp:'sword',sh:'#2563eb',d:'Spin attack, bombs & bow'},
  {id:'zeus',n:'Zeus',cat:'special',hp:1200,dmg:85,rng:345,spd:72,cd:1.05,r:13.5,fly:1,boss:1,hum:1,sp:'zeus',bc:'#f8fafc',brd:'#fff',wp:'bolt',d:'Chain lightning, thrown bolts that strike & shockwaves'},
  {id:'rocketeer',n:'Mega Rocketeer',cat:'special',hp:170,dmg:620,rng:385,spd:42,cd:6.4,r:9.8,prj:'mega',aoe:175,hum:1,bc:'#facc15',hd:'tac',wp:'rpg',d:'Hazmat trooper firing mushroom-cloud warheads'},
  {id:'ironMan',n:'Iron Man',cat:'special',hp:880,dmg:55,rng:315,spd:120,cd:.62,r:9.8,fly:1,arm:.38,hum:1,sp:'ironman',bc:'#dc2626',sk:'#facc15',hd:'ironman',kite:1,d:'Piercing laser, 5 homing missiles & Unibeam'},
  {id:'capAmerica',n:'Captain America',cat:'special',hp:820,dmg:58,rng:225,spd:108,cd:.72,r:9.6,arm:.5,blk:1,mel:28,hum:1,sp:'cap',bc:'#1d4ed8',hd:'capB',sh:'#dc2626',d:'Front block + 5-bounce Vibranium shield'},
  {id:'thor',n:'Thor',cat:'special',hp:1280,dmg:82,rng:235,spd:110,cd:.7,r:11,fly:1,clv:1,mel:36,hum:1,sp:'thor',bc:'#334155',hd:'wing',wp:'axe',d:'Boomerang Stormbreaker, Bifrost slam & lightning'},
  {id:'hulk',n:'Hulk',cat:'special',hp:2050,dmg:100,rng:40,spd:102,cd:.72,r:15.5,reg:36,hvy:1,slam:72,kb:265,hum:1,sp:'hulk',bc:'#22c55e',sk:'#22c55e',d:'Rage growth/regen, Thunderclap & leap'},
  {id:'blackWidow',n:'Black Widow',cat:'special',hp:530,dmg:30,rng:215,spd:126,cd:.26,r:8.8,ddg:.5,hum:1,sp:'widow',bc:'#0f172a',wp:'pistol',d:'Dodge roll, dual pistols & stun zap'},
  {id:'hawkeye',n:'Hawkeye',cat:'special',hp:510,dmg:48,rng:345,spd:94,cd:.55,r:8.8,hum:1,sp:'hawkeye',bc:'#4c1d95',wp:'bow',d:'Explosive, Cryo, Tether & 5x Scatter arrows'},
  {id:'caseoh',n:'CaseOh',cat:'special',hp:2750,dmg:128,rng:54,spd:56,cd:.86,r:23,boss:1,hvy:1,sp:'caseoh',d:'Inhales foes/sheep/trees to grow + quake slam'},
  {id:'water',n:'Water',cat:'terrain',env:'liq',r:26,d:'Zero-lag river — slows ground units 55% & douses fire'},
  {id:'lava',n:'Lava',cat:'terrain',env:'liq',r:25,d:'Zero-lag magma sea — paint & carve freely at 60 FPS'},
  {id:'ice',n:'Ice',cat:'terrain',env:'liq',r:26,d:'Slippery glacier — heavy blasts shatter into water'},
  {id:'tree',n:'Tree',cat:'terrain',env:'prop',r:28,hp:220,bm:1,bs:1,d:'Large biome tree (Oak, Pine, Cactus, or Deadwood)'},
  {id:'bush',n:'Bush',cat:'terrain',env:'zone',r:13,d:'Low stealth shrub — hides troops (half tree size)'},
  {id:'boulder',n:'Boulder',cat:'terrain',env:'prop',r:22,hp:1450,bm:1,bs:1,d:'Craggy multi-plane 3D granite boulder'},
  {id:'trench',n:'Trench',cat:'terrain',env:'zone',r:22,d:'Earth berm & duckboard planks (65% ranged cover)'},
  {id:'geyser',n:'Geyser',cat:'terrain',env:'zone',r:22,d:'Mineral crater & cyan thermal vent — erupts steam!'},
  {id:'mgnest',n:'MG Nest',cat:'structures',env:'prop',r:20,hp:920,ts:1,low:1,d:'ONLY shoots when manned by an allied humanoid!'},
  {id:'autoturret',n:'Auto Turret',cat:'structures',env:'prop',r:16,hp:680,bm:1,ts:1,d:'Robotic sentry turret with laser sight'},
  {id:'cwall',n:'Castle Wall',cat:'structures',env:'prop',r:13,hp:1450,bm:1,bs:1,wall:1,d:'45°/90° snapped battlements (connects to Towers!)'},
  {id:'wall',n:'Stone Wall',cat:'structures',env:'prop',r:12,hp:580,bm:1,bs:1,wall:1,d:'45°/90° snapped cobble wall'},
  {id:'castleTower',n:'Castle Tower',cat:'structures',env:'prop',r:33,hp:950,bm:1,ts:1,d:'1.5x Fortress Tower — sockets Castle Walls + buff aura'},
  {id:'milBase',n:'Military Base',cat:'structures',env:'prop',r:44,hp:2050,bm:1,ts:1,d:'Radar bunker spawning allied Soldiers'},
  {id:'runway',n:'Runway',cat:'structures',env:'prop',r:44,hp:1700,ts:1,d:'Airstrip scrambling Fighter Jets'},
  {id:'aa',n:'AA Missiles',cat:'structures',env:'prop',r:20,hp:760,bm:1,ts:1,d:'Homing anti-aircraft missile launcher (air only)'},
  {id:'helipad',n:'Helipad',cat:'structures',env:'prop',r:32,hp:900,ts:1,d:'Landing pad — repairs allied helicopters'},
  {id:'c4',n:'Remote C4',cat:'structures',env:'prop',r:13,hp:80,d:'Twin C4 bricks — detonate anytime via 💥 C4 button'},
  {id:'mine',n:'Landmine',cat:'structures',env:'prop',r:7,hp:40,d:'Steel proximity pressure-plate blast trap'},
  {id:'barrel',n:'Oil Barrel',cat:'structures',env:'prop',r:14,hp:45,bm:1,bs:1,d:'Red steel drum — explodes into burning oil pool'},
  {id:'hedgehog',n:'Tank Hedgehog',cat:'structures',env:'prop',r:18,hp:650,bh:1,d:'3D crossed steel girders blocking vehicles & cavalry'},
  {id:'sandbag',n:'Sandbags',cat:'structures',env:'prop',r:10,hp:320,bm:1,low:1,line:1,d:'Line tool — drag in ANY direction to lay a sandbag wall'}
];
ITEMS.forEach(x=>{if(x.cat==='special'){x.hp=Math.round(x.hp*1.15);x.dmg=Math.round(x.dmg*1.12);}});
const SUBS={drone:{id:'drone',n:'Drone',hp:32,dmg:58,rng:18,spd:170,cd:.2,r:6,fly:1,kami:42},bee:{id:'bee',n:'Bee',hp:16,dmg:9,rng:14,spd:160,cd:.45,r:4.5,fly:1}};
  const BY = {};
  ITEMS.forEach(x => BY[x.id] = x);
  Object.assign(BY, SUBS);
  const CUSTOM_ENV = new Set(['tree','bush','boulder','geyser','sandbag','hedgehog','c4','mine','barrel','trench']);

  BD.CONST = { INK, T_ORD, WS, LC, LKS, LCODE, CELL: 64 };
  BD.TEAMS = TEAMS;
  BD.TIERS = TIERS;
  BD.ITEMS = ITEMS;
  BD.SUBS = SUBS;
const W=(n,e,g,wp,dmg,rng,cd,x={})=>({n,e,g,wp,dmg,rng,cd,...x});
  const WEAPONS={
    none:W('Fists','👊','Melee','none',7,17,.7),
    knife:W('Combat Knife','🔪','Daggers','dagger',16,19,.32,{col:'#94a3b8',sc:.9}),
    dagger:W('Dagger','🗡️','Daggers','dagger',18,20,.38),
    stiletto:W('Stiletto','🗡️','Daggers','dagger',22,22,.45,{col:'#cbd5e1',sc:.95}),
    kunai:W('Kunai','🗡️','Daggers','dagger',15,18,.3,{col:'#475569',sc:.85}),
    shortsword:W('Shortsword','⚔️','Swords','sword',28,23,.6,{sc:.85}),
    sword:W('Arming Sword','⚔️','Swords','sword',34,26,.75),
    broadsword:W('Broadsword','⚔️','Swords','sword',44,28,.95,{sc:1.1,col:'#cbd5e1'}),
    longsword:W('Longsword','⚔️','Swords','sword',40,29,.85,{sc:1.2}),
    katana:W('Katana','🗡️','Swords','sword',42,28,.55,{sc:1.1,col:'#f8fafc'}),
    rapier:W('Rapier','🤺','Swords','sword',30,34,.5,{sc:1.2,col:'#e5e7eb'}),
    greatsword:W('Greatsword','⚔️','Swords','sword',72,36,1.4,{sc:1.4}),
    claymore:W('Claymore','⚔️','Swords','sword',66,35,1.3,{sc:1.35,col:'#d1d5db'}),
    lance:W('Spear','🔱','Polearms','lance',42,40,.95),
    pike:W('Pike','🔱','Polearms','lance',48,54,1.25,{sc:.95}),
    fork:W('Pitchfork','🔱','Polearms','fork',24,36,.8),
    handaxe:W('Hand Axe','🪓','Axes & Blunt','axe',34,22,.6,{sc:.8}),
    axe:W('Axe','🪓','Axes & Blunt','axe',55,27,1.15),
    battleaxe:W('Battle Axe','🪓','Axes & Blunt','axe',72,31,1.3,{sc:1.25}),
    club:W('Spiked Club','🏏','Axes & Blunt','club',38,25,.9),
    hammer:W('Warhammer','🔨','Axes & Blunt','hammer',72,29,1.5),
    shortbow:W('Shortbow','🏹','Bows','bow',14,200,.7,{sc:.85}),
    bow:W('Recurve Bow','🏹','Bows','bow',18,240,1,{prj:'arrow'}),
    longbow:W('Longbow','🏹','Bows','bow',26,300,1.2,{sc:1.15}),
    xbow:W('Windlass Crossbow','🎯','Bows','xbow',34,260,1.4,{prj:'bolt'}),
    heavyxbow:W('Heavy Arbalest','🎯','Bows','xbow',54,285,2.1,{prj:'bolt',sc:1.1}),
    staff:W('Magic Staff','🪄','Magic','staff',34,200,1.1,{prj:'soul'}),
    repulsor:W('Repulsor Gauntlet','⚡','Magic','pistol',46,300,1,{prj:'soul',col:'#38bdf8'}),
    pistol:W('Glock 17','🔫','Pistols','pistol',16,165,.5,{prj:'bullet'}),
    revolver:W('Colt Python','🔫','Pistols','pistol',28,175,.8,{prj:'bullet',col:'#64748b'}),
    deagle:W('Desert Eagle','🔫','Pistols','pistol',38,190,1,{prj:'bullet',col:'#cbd5e1',sc:1.1}),
    mp5:W('H&K MP5','🔫','SMGs & Shotguns','rifle',9,165,.09,{prj:'bullet',spr:.22,sc:.85}),
    shotgun:W('Mossberg 500','🔫','SMGs & Shotguns','rifle',46,115,.9,{prj:'bullet',spr:.3,col:'#44403c'}),
    rifle:W('M4 Carbine','🔫','Rifles','rifle',14,225,.35,{prj:'bullet'}),
    m16:W('M16A4','🔫','Rifles','rifle',16,235,.3,{prj:'bullet',col:'#0f172a'}),
    m14:W('M14A1','🔫','Rifles','rifle',30,275,.55,{prj:'bullet',col:'#44403c',sc:1.1}),
    ak47:W('AK-47','🔫','Rifles','rifle',20,215,.2,{prj:'bullet',col:'#451a03'}),
    lmg:W('M60','💥','Machine Guns','lmg',9.5,205,.12,{prj:'bullet',spr:.18}),
    m249:W('M249 SAW','💥','Machine Guns','lmg',8.5,215,.1,{prj:'bullet',spr:.2,sc:1.05,col:'#0f172a'}),
    sniper:W('M24 SWS','🎯','Snipers','sniper',105,430,2.3,{prj:'sniper',ap:1}),
    svd:W('SVD Dragunov','🎯','Snipers','sniper',85,400,1.7,{prj:'sniper',ap:1,col:'#44403c'}),
    barrett:W('Barrett M82','🎯','Snipers','sniper',170,470,3.4,{prj:'sniper',ap:1,sc:1.1,col:'#111827'}),
    gl:W('M79 Thumper','💣','Launchers','gl',54,195,1.7,{prj:'gren',aoe:52}),
    minigun:W('M134 Minigun','💥','Machine Guns','minigun',5.5,200,.045,{prj:'bullet',spr:.3}),
    chargelance:W('Charging Lance','🔱','Polearms','lance',55,48,1.1,{sc:.95,col:'#e5e7eb'}),
    fireflower:W('Fire Flower','🌼','Gadgets','flower',34,200,.6,{prj:'fire'}),
    dronectl:W('Drone Controller','🎮','Gadgets','ctl',0,375,2.2,{spw:'drone'}),
    mjolnir:W('Mjölnir','🔨','Hero Weapons','hammer',88,30,1.1,{sc:1.1}),
    stormbreaker:W('Stormbreaker','🪓','Hero Weapons','axe',95,34,1.3,{sc:1.2}),
    widowbite:W("Widow's Bite",'🔫','Hero Weapons','pistol',14,175,.26,{prj:'bullet',col:'#1d4ed8'}),
    batons:W('Electro Batons','⚡','Hero Weapons','club',26,22,.35,{sc:.7}),
    compbow:W('Compound Bow','🏹','Hero Weapons','bow',36,330,.55,{prj:'arrow',sc:1.1}),
    rpg:W('RPG-7','🚀','Launchers','rpg',100,290,2.3,{prj:'rocket',aoe:58,ap:1})
  };
  const AR=(slot,n,e,prot,arm,hp,x={})=>({slot,n,e,prot,arm,hp,...x});
  const ARMOR={
    wizhat:AR('head','Wizard Hat','🧙',0,0,0,{hd:'wiz'}),straw:AR('head','Straw Hat','👒',0,0,0,{hd:'straw'}),bandana:AR('head','Bandana','🏴',0,0,0,{hd:'band'}),
    ninjahood:AR('head','Ninja Hood','🥷',0,0,0,{hd:'ninja'}),cap:AR('head','Cap','🧢',0,0,0,{hd:'cap'}),hood:AR('head','Hood','🧥',0,.01,0,{hd:'hood'}),mask:AR('head','Mask','🎭',0,0,0,{hd:'mask'}),
    kettle:AR('head','Kettle Hat','⛑️',1,.06,10,{hd:'kettle'}),tachelm:AR('head','Combat Helmet','🪖',1,.1,20,{hd:'tac'}),vikinghelm:AR('head','Horned Helm','🐂',1,.1,20,{hd:'horns'}),
    winghelm:AR('head','Winged Helm','🪽',1,.12,22,{hd:'wing'}),greathelm:AR('head','Great Helm','🛡️',1,.14,25,{hd:'helm'}),crest:AR('head','Crested Helm','🏛️',1,.16,28,{hd:'crest'}),
    ironhelm:AR('head','Iron Man Helmet','🤖',1,.2,40,{hd:'ironman'}),
    tshirt:AR('chest','T-Shirt','👕',0,0,0,{bc:'#e5e7eb'}),tunic:AR('chest','Tunic','👘',0,0,0,{bc:'#65a30d'}),robe:AR('chest','Robe','🥻',0,0,0,{bc:'#7c3aed'}),
    leather:AR('chest','Leather Armor','🦺',1,.08,15,{bc:'#92400e'}),chain:AR('chest','Chainmail','⛓️',1,.18,30,{bc:'#9ca3af'}),kevlar:AR('chest','Kevlar Vest','🦺',1,.2,30,{bc:'#1f2937'}),
    carrier:AR('chest','Plate Carrier','🎽',1,.26,45,{bc:'#4d5d3b'}),plate:AR('chest','Plate Armor','🛡️',1,.3,55,{bc:'#cbd5e1',spd:.95}),
    ironsuit:AR('chest','Iron Man Suit','🦾',1,.42,130,{bc:'#dc2626',fly:1,spd:1.08,hd2:'ironman'}),
    sandals:AR('legs','Sandals','🩴',0,0,0,{bt:'#a16207'}),sneakers:AR('legs','Sneakers','👟',0,0,0,{bt:'#f8fafc'}),
    boots:AR('legs','Leather Boots','🥾',1,.04,8,{bt:'#78350f'}),combat:AR('legs','Combat Boots','🥾',1,.07,12,{bt:'#1c1917'}),greaves:AR('legs','Greaves','🦿',1,.1,20,{bt:'#cbd5e1',spd:.97}),
    platelegs:AR('legs','Plate Leggings','🦿',1,.16,30,{bt:'#9ca3af',spd:.95}),jetboots:AR('legs','Jet Boots','🚀',1,.05,8,{bt:'#38bdf8',spd:1.25})
  };
  const SPECIALS={
    bandage:{k:'heal',n:'Bandage',e:'🩹',heal:45,t:4,use:.8,q:3},stim:{k:'heal',n:'Stimpack',e:'💉',heal:70,t:2.5,use:.5,q:2},
    potion:{k:'heal',n:'Health Potion',e:'🧪',heal:90,t:3,use:.6,q:2},apple:{k:'heal',n:'Golden Apple',e:'🍎',heal:110,t:6,use:1.2,q:2},medkit:{k:'heal',n:'Medkit',e:'🧰',heal:150,t:8,use:2,q:1},
    ammoS:{k:'ammo',n:'Ammo Box',e:'📦',amt:.5,use:.9,q:2},ammoL:{k:'ammo',n:'Ammo Crate',e:'🧱',amt:1.2,use:1.6,q:1},
    buckler:{k:'shield',n:'Buckler',e:'🥏',arm:.1,sh:'#a16207',q:1},round:{k:'shield',n:'Round Shield',e:'🛡️',arm:.16,sh:'#b45309',q:1},kite:{k:'shield',n:'Kite Shield',e:'🛡️',arm:.2,sh:'#475569',q:1},
    riot:{k:'shield',n:'Riot Shield',e:'🛡️',arm:.25,sh:'#1e3a8a',spd:.93,q:1},energy:{k:'shield',n:'Energy Shield',e:'🔷',arm:.28,sh:'#38bdf8',q:1},vibshield:{k:'shield',n:'Vibranium Shield',e:'🛡️',arm:.34,sh:'#dc2626',q:1},
    tower:{k:'shield',n:'Tower Shield',e:'🛡️',arm:.32,sh:'#64748b',spd:.88,q:1}
  };
  BD.DEFINV={knight:{head:'greathelm',chest:'plate',legs:'greaves'},horseman:{head:'greathelm',chest:'chain'},spartan:{head:'crest',chest:'chain',legs:'greaves'},
    soldier:{head:'tachelm',chest:'kevlar',legs:'combat'},grenadier:{head:'tachelm',chest:'kevlar'},rpg:{head:'tachelm',chest:'kevlar'},mgunner:{head:'bandana',chest:'carrier'},minigunner:{head:'bandana',chest:'carrier'},
    archer:{head:'hood',chest:'leather'},wizard:{head:'wizhat',chest:'robe'},ninja:{head:'ninjahood'},crossbow:{head:'kettle',chest:'leather'},ironMan:{head:'ironhelm',chest:'ironsuit'},thor:{head:'winghelm'},
    dronePilot:{head:'cap',w:[null,'dronectl',null]},mario:{}};
  BD.WEAPONS=WEAPONS;BD.ARMOR=ARMOR;BD.SPECIALS=SPECIALS;BD.AMMO={bullet:1,arrow:1,bolt:1,sniper:1,gren:1,rocket:1};
  BD.BY = BY;
  BD.CUSTOM_ENV = CUSTOM_ENV;

  BD.state = {
    W: 800, H: 500, gw: 1, gh: 1,
    liqGrid: new Uint8Array(1), liqDirty: true, hasLiq: { water: 0, lava: 0, ice: 0 },
    running: false, spd: 1, biome: 'plains', tc: 2, team: 'red',
    tool: 'paint', erMode: 'all', bSz: 2, cat: 'all', sel: 'knight', searchQ: '',
    stGear: 'diamond', stWep: 'totem', showBorders: true, sfxOn: true,
    inspected: null, winDone: false, uid: 1, shake: 0, wallDrag: null,
    units: [], zones: [], props: [], projs: [], parts: [], bolts: [], beams: [], fires: [], sonics: [], texts: [],
    snap: null,
    stats: { dmg: { red: 0, blue: 0, green: 0, gold: 0 }, ko: { red: 0, blue: 0, green: 0, gold: 0 } },
    cur: { x: -999, y: -999, inside: false, down: false }
  };
})();
