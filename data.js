/* Battle Draw v1.0.0 — data.js (Roster, Constants & Shared State) */
(() => {
  const BD = window.BattleDraw = window.BattleDraw || {};
  BD.VERSION = '1.0.0';

  const INK='#1e293b',T_ORD=['red','blue','green','gold'],WS=22,LC=6,LKS=['water','lava','ice'],LCODE={water:1,lava:2,ice:3};
const TEAMS={red:{n:'Red',c:'#ef4444',b:'bg-red-500 text-white shadow-sm',t:'text-red-600'},blue:{n:'Blue',c:'#3b82f6',b:'bg-blue-500 text-white shadow-sm',t:'text-blue-600'},green:{n:'Green',c:'#10b981',b:'bg-emerald-500 text-white shadow-sm',t:'text-emerald-600'},gold:{n:'Gold',c:'#f59e0b',b:'bg-amber-500 text-white shadow-sm',t:'text-amber-600'}};
const TIERS={iron:{hp:240,m:1,arm:.24,c:'#e2e8f0',lv:0},diamond:{hp:330,m:1.28,arm:.38,c:'#22d3ee',lv:0},netherite:{hp:430,m:1.55,arm:.5,c:'#52525b',lv:1}};
const ITEMS=[
  {id:'knight',n:'Knight',cat:'medieval',hp:235,dmg:28,rng:22,spd:56,cd:.75,r:9.5,arm:.32,clv:1,hum:1,bc:'#cbd5e1',hd:'helm',wp:'sword',sh:'#94a3b8',d:'Greathelm, shield & broadsword cleave'},
  {id:'horseman',n:'Horseman',cat:'medieval',hp:275,dmg:35,rng:28,spd:120,cd:.8,r:12,cav:1,kb:135,bc:'#cbd5e1',hd:'helm',wp:'lance',mnt:'#78350f',d:'Armored warhorse & charging lance'},
  {id:'archer',n:'Archer',cat:'medieval',hp:80,dmg:18,rng:240,spd:56,cd:1,r:8.6,prj:'arrow',hum:1,bc:'#15803d',hd:'hood',wp:'bow',d:'Green hood & recurve longbow'},
  {id:'crossbow',n:'Crossbow',cat:'medieval',hp:100,dmg:42,rng:265,spd:46,cd:1.65,r:8.8,prj:'bolt',ap:1,hum:1,bc:'#78350f',hd:'kettle',wp:'xbow',d:'Kettle helm & armor-piercing bolts'},
  {id:'assassin',n:'Assassin',cat:'medieval',hp:95,dmg:52,rng:19,spd:108,cd:.5,r:8.4,clk:1,hum:1,bc:'#1e293b',sk:'#475569',hd:'mask',wp:'dagger',d:'Stealth cloak & 2.4x ambush daggers'},
  {id:'ninja',n:'Ninja',cat:'medieval',hp:115,dmg:26,rng:155,spd:118,cd:.48,r:8.4,ddg:.38,prj:'star',mel:24,hum:1,bc:'#0f172a',hd:'ninja',wp:'sword',d:'Katana dash, dodge & shurikens'},
  {id:'spartan',n:'Spartan',cat:'medieval',hp:310,dmg:35,rng:28,spd:58,cd:.78,r:9.8,arm:.42,kb:140,hum:1,bc:'#b45309',hd:'crest',wp:'lance',sh:'#eab308',d:'Bronze crested helm, shield & spear'},
  {id:'spearman',n:'Spearman',cat:'medieval',hp:138,dmg:22,rng:36,spd:58,cd:.75,r:8.6,acv:1,hum:1,bc:'#64748b',hd:'kettle',wp:'lance',d:'Long pike (2.5x vs cavalry)'},
  {id:'peasant',n:'Peasant',cat:'medieval',hp:58,dmg:10,rng:21,spd:66,cd:.7,r:8,hum:1,bc:'#d6d3d1',hd:'straw',wp:'fork',d:'Straw hat & pitchfork'},
  {id:'soldier',n:'Soldier',cat:'modern',hp:120,dmg:14,rng:225,spd:66,cd:.35,r:8.8,prj:'bullet',hum:1,bc:'#4d7c0f',hd:'tac',wp:'rifle',d:'Tactical helmet & assault rifle'},
  {id:'grenadier',n:'Grenadier',cat:'modern',hp:135,dmg:54,rng:195,spd:58,cd:1.7,r:9.2,prj:'gren',aoe:52,hum:1,bc:'#365314',hd:'tac',wp:'gl',d:'Drum launcher & frag grenades'},
  {id:'dronePilot',n:'Drone Pilot',cat:'modern',hp:95,dmg:0,rng:375,spd:46,cd:2.2,r:8.8,spw:'drone',kite:1,hum:1,bc:'#1d4ed8',hd:'cap',wp:'pad',d:'Deploys explosive quad-drones'},
  {id:'sniper',n:'Sniper',cat:'modern',hp:84,dmg:105,rng:430,spd:46,cd:2.3,r:8.6,prj:'sniper',ap:1,hum:1,bc:'#3f6212',hd:'ghillie',wp:'sniper',d:'Leafy ghillie hood & AP rifle'},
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
  const WEAPONS={
    none:{n:'Fists',e:'👊',dmg:7,rng:17,cd:.7},
    dagger:{n:'Dagger',e:'🗡️',dmg:18,rng:20,cd:.38},
    sword:{n:'Sword',e:'⚔️',dmg:34,rng:26,cd:.75},
    lance:{n:'Spear',e:'🔱',dmg:42,rng:40,cd:.95},
    axe:{n:'Axe',e:'🪓',dmg:55,rng:27,cd:1.15},
    hammer:{n:'Warhammer',e:'🔨',dmg:72,rng:29,cd:1.5},
    club:{n:'Spiked Club',e:'🏏',dmg:38,rng:25,cd:.9},
    fork:{n:'Pitchfork',e:'🔱',dmg:24,rng:36,cd:.8},
    staff:{n:'Magic Staff',e:'🪄',dmg:34,rng:200,cd:1.1,prj:'soul'},
    bow:{n:'Bow',e:'🏹',dmg:18,rng:240,cd:1,prj:'arrow'},
    xbow:{n:'Crossbow',e:'🎯',dmg:34,rng:260,cd:1.4,prj:'bolt'},
    pistol:{n:'Pistol',e:'🔫',dmg:16,rng:165,cd:.5,prj:'bullet'},
    rifle:{n:'Rifle',e:'🔫',dmg:14,rng:225,cd:.35,prj:'bullet'},
    lmg:{n:'Machine Gun',e:'💥',dmg:9.5,rng:205,cd:.12,prj:'bullet',spr:.18},
    sniper:{n:'Sniper Rifle',e:'🎯',dmg:105,rng:430,cd:2.3,prj:'sniper',ap:1},
    gl:{n:'Grenade Launcher',e:'💣',dmg:54,rng:195,cd:1.7,prj:'gren',aoe:52},
    rpg:{n:'RPG',e:'🚀',dmg:100,rng:290,cd:2.3,prj:'rocket',aoe:58,ap:1}
  };
  const SUPPLIES={
    bandage:{n:'Bandage',e:'🩹',heal:45,t:4,use:.8},
    stim:{n:'Stimpack',e:'💉',heal:70,t:2.5,use:.5},
    potion:{n:'Health Potion',e:'🧪',heal:90,t:3,use:.6},
    apple:{n:'Golden Apple',e:'🍎',heal:110,t:6,use:1.2},
    medkit:{n:'Medkit',e:'🧰',heal:150,t:8,use:2}
  };
  BD.WEAPONS=WEAPONS;BD.SUPPLIES=SUPPLIES;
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
