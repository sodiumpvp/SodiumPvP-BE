// SodiumPvP-BE main script. Created by Lemon Code on behalf of SodiumPvP. Target Minecraft 26.70.
// Players use HOTBAR ITEMS for everything. Staff use the single /sodium:admin (Custom Command Registry) Admin UI; "!sodium" chat is a fallback.
import { world, system, ItemStack, GameMode, EnchantmentType, EnchantmentTypes, CommandPermissionLevel, DisplaySlotId, ObjectiveSortOrder } from "@minecraft/server";
import { ActionFormData, ModalFormData, MessageFormData } from "@minecraft/server-ui";
import { KITS, KIT_NAMES, ARENAS, TIERS, tierForPoints } from "./kits.js";
import { buildLobby, buildArena, buildLobbyAddons, buildUiPanels, UI_PANEL_KEYS, UI_WALL_Z, ARENA_SPOTS, LOBBY_SPOT, SNOW_PAD, PARKOUR_STEPS, PARKOUR_START, BOW_SPOT } from "./arenas.js";

const PREFIX="§6❄ SodiumPvP §7| §f";
const queues=new Map();        // key -> [playerName]
const matches=new Map();       // matchId -> match
const inMatch=new Map();       // playerName -> matchId
const inFFA=new Map();         // playerName -> kitName
const ffaSince=new Map();      // playerName -> tick when they joined FFA (border age)
const frozen=new Set();        // admin-frozen names
const parties=new Map();       // leaderName -> [memberNames]
const partyOf=new Map();       // memberName -> leaderName
const invites=new Map();       // targetName -> [leaderName]
const musicOn=new Set(); // lobby chimes toggle (parkour/bow maps below with Activities)
const snowPadPlayers=new Set(); // names currently in survival on the snowman build pad
let tourney=null; // {round, pairs:[[a,b]...], wins:[names], kit}       // players currently hearing lobby music
const aiwfcNext=new Map();     // playerName -> {tick, idx} lobby song playlist loop state
// 🎵 Lobby song loop playlist — add a song: drop OGG in resource_pack/sounds/music/, register it in sound_definitions.json, add a row here (ticks = seconds x 20).
const LOBBY_SONGS=[
  {def:"sodium.aiwfc", name:"🎄 All I Want For Christmas Is You", ticks:4784},
  {def:"sodium.snowman", name:"⛄ Snowman — Sia", ticks:3322},
  {def:"sodium.last_christmas", name:"🎅 Last Christmas — Wham!", ticks:5347},
  {def:"sodium.santa_tell_me", name:"💌 Santa Tell Me — Ariana Grande", ticks:4073},
];
function lobbySongPlay(p,advance){
  let st=aiwfcNext.get(p.name)||{tick:0,idx:0};
  if(advance) st.idx=(st.idx+1)%LOBBY_SONGS.length;
  const s=LOBBY_SONGS[st.idx%LOBBY_SONGS.length];
  for(const o of LOBBY_SONGS) safe(()=>cmd(p,`stopsound @s ${o.def}`));
  snd(p,s.def); aiwfcNext.set(p.name,{tick:tick+s.ticks,idx:st.idx});
  return s;
}
function lobbySongStop(p){
  for(const s of LOBBY_SONGS) safe(()=>cmd(p,`stopsound @s ${s.def}`));
  aiwfcNext.delete(p.name);
}
let matchSeq=0, tick=0;

function cmd(p,c){ try{ // run FROM SERVER: p.runCommand needs OP perm, so non-OP players silently failed (scoreboard/gives/effects). @s -> "player name".
  const cc=String(c).replace(/@s(?=\s|$)/g,'"'+p.name+'"');
  world.getDimension(p.dimension.id).runCommand(cc); }catch(e){ try{ p.runCommand(c); }catch(e2){} } }
function dimCmd(c){ try{ world.getDimension("overworld").runCommand(c); }catch(e){} }
function tell(p,m){ try{ p.sendMessage(PREFIX+m); }catch(e){} }
function safe(fn){ try{ return fn(); }catch(e){ return undefined; } }

// ---------- player data (world dynamic properties) ----------
const inPvB=new Map();
const streaks=new Map(); // playerName -> current PvP kill streak (duels + FFA)
const trainerSess=new Map(); // Combo Trainer sessions (Zen Java PvP: raw damage tracking, no cooldown changes)
function bumpStreak(killer){
  const n=(streaks.get(killer.name)||0)+1; streaks.set(killer.name,n);
  if(n<3) return;
  const nm=displayName(killer);
  if(n===3){ tell(killer,"§b❄ On Ice! §f"+n+"-kill streak — icy!"); snd(killer,"note.pling"); }
  else if(n===5){ tell(killer,"§6🌨 BLIZZARD! §f"+n+"-kill streak!"); snd(killer,"note.pling"); world.sendMessage(PREFIX+"§6🌨 §f"+nm+" §6is on a "+n+"-kill BLIZZARD streak!"); }
  else if(n>=8){ tell(killer,"§d☃ Unstoppable Snowstorm! §f"+n+"-kill streak!!"); snd(killer,"random.levelup"); if(n%5===0) world.sendMessage(PREFIX+"§d☃ §f"+nm+" §dSnowstorm streak: x"+n+"!"); }
}
const KILL_MSGS=["\u2603 Frostbitten!","\U0001f36c Candy-crushed!","\u2744 Put on ice!","\U0001f384 Sent to the North Pole!","\U0001f99c Reindeer-dashed!","\U0001f36d Lollipop'd!"];
function pickMsg(){ return KILL_MSGS[Math.floor(Math.random()*KILL_MSGS.length)]; }
function cdays(){ const n=new Date(); const t=new Date(n.getFullYear(),11,25); t.setHours(0,0,0,0); const today=new Date(n.getFullYear(),n.getMonth(),n.getDate()); if(today.getTime()===t.getTime()) return 0; let diff=Math.round((t-today)/86400000); if(diff<0){ const t2=new Date(n.getFullYear()+1,11,25); diff=Math.round((t2-today)/86400000); } return diff; }
function stg(p){ try{ return (loadData(p).settings)||{}; }catch(e){ return {}; } }
function snd(p,name){ if(stg(p).sounds===false) return; safe(()=>cmd(p,"playsound "+name+" @s")); }
const EFFECT_PARTICLES={snow:["minecraft:basic_smoke_particle"],candy:["minecraft:endrod"],fire:["minecraft:basic_flame_particle"],bubble:["minecraft:basic_bubble_particle"],crit:["minecraft:basic_crit_particle"]};
function burstAt(dim,loc,eff){ const list=[...(EFFECT_PARTICLES[eff]||[]),"minecraft:basic_smoke_particle","minecraft:endrod","minecraft:basic_bubble_particle"]; for(const id of list){ try{ dim.spawnParticle(id,loc); return; }catch(e){} } }
function burst(p){ if(stg(p).particles===false) return; try{ burstAt(p.dimension,p.location); }catch(e){} }
function burstKill(p){ if(stg(p).particles===false) return; try{ const d=loadData(p),l=p.location; burstAt(p.dimension,{x:l.x,y:l.y+1,z:l.z}, d.killEffect||"snow"); }catch(e){} }
function defaultData(){ return { wins:0, losses:0, kills:0, deaths:0, streak:0, bestStreak:0, kits:{}, settings:{sidebar:true,titles:true,particles:true,sounds:true,autoRequeue:false,music:false}, layouts:{}, history:[], blocked:[], nickColor:"", killEffect:"snow", trail:false, aura:"none", killMsg:"", monthKey:"", monthWins:0, parkBest:0, bowBest:0, hat:"", hatSlot:"Head" }; }
function loadData(p){
  const raw=safe(()=>world.getDynamicProperty("sp_"+p.name));
  if(!raw) return defaultData();
  try{ return Object.assign(defaultData(), JSON.parse(raw)); }catch(e){ return defaultData(); }
}
function saveData(p,d){ safe(()=>world.setDynamicProperty("sp_"+p.name, JSON.stringify(d))); }
function kitRec(d,kit){ if(!d.kits[kit]) d.kits[kit]={w:0,l:0,streak:0}; return d.kits[kit]; }
function pointsOf(d,kit){ const r=kitRec(d,kit); return Math.max(0, r.w*12 - r.l*5 + r.streak*3); }
function overallPoints(d){ return KIT_NAMES.reduce((s,k)=>s+pointsOf(d,k),0); }
function overallTier(d){ return tierForPoints(overallPoints(d)); }
// ---------- LT3+ cosmetics, tier progress, names ----------
const TIER_THRESH={LT5:0,HT5:30,LT4:70,HT4:120,LT3:180,HT3:270,LT2:380,HT2:520,LT1:700,HT1:900};
function hasLT3d(d){ return TIERS.indexOf(overallTier(d))>=TIERS.indexOf("LT3"); }
function hasLT3(p){ try{ return hasLT3d(loadData(p)); }catch(e){ return false; } }
function tierAtLeast(d,t){ return TIERS.indexOf(overallTier(d))>=TIERS.indexOf(t); }
function nextTierInfo(pts){ const cur=tierForPoints(pts), idx=TIERS.indexOf(cur); if(idx>=TIERS.length-1) return null; const next=TIERS[idx+1]; return {next, need:TIER_THRESH[next]-pts}; }
function progressText(pts){ const n=nextTierInfo(pts); return n?`§7(${pts}pts · ${n.need} to ${n.next})`:`§7(${pts}pts · MAX §6HT1§7)`; }
function displayName(p){ try{ const d=loadData(p); if(hasLT3d(d)&&d.nickColor) return d.nickColor+p.name+"§r"; }catch(e){} return p.name; }
function pickMsgFor(p){ try{ const d=loadData(p); if(hasLT3d(d)&&d.killMsg) return d.killMsg; }catch(e){} return pickMsg(); }
function curMonth(){ const n=new Date(); return n.getFullYear()+"-"+(n.getMonth()+1); }
function bumpMonthWin(d){ const mk=curMonth(); if(d.monthKey!==mk){ d.monthKey=mk; d.monthWins=0; } d.monthWins=(d.monthWins||0)+1; }
function allPlayersData(){
  const out=[]; const ids=safe(()=>world.getDynamicPropertyIds())||[];
  for(const id of ids){ if(!id.startsWith("sp_")) continue;
    try{ out.push({name:id.slice(3), data:JSON.parse(world.getDynamicProperty(id))}); }catch(e){} }
  return out;
}

// ---------- rank prefix by name ----------
function rankPrefix(p){ const d=loadData(p); return "§7[§6"+overallTier(d)+"§7] §f"; }
function applyNameTag(p){ safe(()=>{ const d=loadData(p); p.nameTag=rankPrefix(p)+((hasLT3d(d)&&d.nickColor)?d.nickColor+p.name+"§r":p.name); }); }

// ---------- inventory helpers ----------
const ENCH_MAP={Protection:"protection",Unbreaking:"unbreaking",Sharpness:"sharpness","Sweeping Edge":"sweeping_edge",Mending:"mending",Breach:"breach","Wind Burst":"wind_burst",Density:"density",Efficiency:"efficiency",Power:"power",Piercing:"piercing","Fire Aspect":"fire_aspect","Feather Falling":"feather_falling"};
function enchType(name){
  // @minecraft/server 2.x: EnchantmentType has no per-enchant statics; look up via EnchantmentTypes.get("minecraft:<id>").
  const id=ENCH_MAP[name]||name.toLowerCase().replace(/ /g,"_");
  try{ const t=EnchantmentTypes.get("minecraft:"+id); if(t) return t; }catch(e){}
  try{ return new EnchantmentType("minecraft:"+id); }catch(e){}
  return null;
}
function enchant(stack, ench){
  if(!ench) return stack;
  const comp=safe(()=>stack.getComponent("minecraft:enchantable")); if(!comp) return stack;
  for(const [type,level] of Object.entries(ench)){
    const t=enchType(type); if(!t) continue;
    try{ comp.addEnchantment({type:t, level}); }catch(e){}
  }
  return stack;
}
function makeStack(e){
  if(e.pot) return null; // potions delivered by command (correct splash type)
  const s=new ItemStack(e.id, Math.min(e.count||1,64));
  return enchant(s,e.ench);
}
function giveKit(p, kitName, layout){
  const kit=KITS[kitName]; if(!kit) return;
  const inv=p.getComponent("inventory").container;
  inv.clearAll();
  const equ=p.getComponent("equippable");
  const mat=kit.armor||"diamond";
  const armorMap=[[ "Head", mat+"_helmet"],["Chest", mat+"_chestplate"],["Legs", mat+"_leggings"],["Feet", mat+"_boots"]];
  for(const [slot,pid] of armorMap){ try{ const st=enchant(new ItemStack("minecraft:"+pid), kit.armorEnch); equ.setEquipment(slot, st); }catch(e){} }
  if(kit.offhand){ try{ equ.setEquipment("Offhand", makeStack(kit.offhand)); }catch(e){} }
  // Order items: layout preset reorders the hotbar (saved loadout = slot organization only)
  let list=[...kit.items];
  const order={weapon:0,pearl:1,food:2,pot:3,other:4};
  if(layout==="consumables"){ order.food=0; order.pot=1; order.pearl=2; order.weapon=3; }
  if(layout==="pearl"){ order.pearl=0; order.weapon=1; order.food=2; }
  if(layout==="pots"){ order.pot=0; order.weapon=1; order.pearl=2; order.food=3; }
  list.sort((a,b)=>(order[a.cat||"other"]??4)-(order[b.cat||"other"]??4));
  let slot=0;
  for(const e of list){
    if(e.pot){ // Bedrock /give component syntax (NOT Java SNBT brackets)
      cmd(p,`give @s minecraft:splash_potion ${Math.min(e.count||1,64)} 0 {"minecraft:potion_contents":{"potion":"${e.pot}"}}`);
      if((e.count||1)>64) cmd(p,`give @s minecraft:splash_potion ${e.count-64} 0 {"minecraft:potion_contents":{"potion":"${e.pot}"}}`);
      continue; }
    let remaining=e.count||1;
    while(remaining>0){ const n=Math.min(remaining,64);
      const st=new ItemStack(e.id,n); enchant(st,e.ench);
      if(slot>=36){ try{ inv.addItem(st); }catch(err){} } else { try{ inv.setItem(slot,st); }catch(err){ try{ inv.addItem(st);}catch(e2){} } }
      slot++; remaining-=n; }
  }
  safe(()=>inv.setItem(8, new ItemStack("sodium:forfeit")));
}

// ---------- lobby hotbar (slots 1-9 professionally spaced, duels first) ----------
function giveLobbyHotbar(p){
  const inv=p.getComponent("inventory").container; inv.clearAll();
  const eq=p.getComponent("equippable");
  for(const s of ["Head","Chest","Legs","Feet"]) safe(()=>eq.setEquipment(s, undefined));
  const items=["sodium:unranked_duels","sodium:ranked_duels","sodium:ffa","sodium:pvb","sodium:rankings","sodium:party","sodium:settings_menu","sodium:music","sodium:edit_kit_layouts"];
  items.forEach((id,i)=>{ try{ inv.setItem(i,new ItemStack(id)); }catch(e){} });
  const hd=loadData(p); // re-apply saved hat (cosmetic, rank-earned)
  if(hd.hat){ try{ p.getComponent("minecraft:equippable").setEquipment(hd.hatSlot||"Head", new ItemStack(hd.hat)); }catch(e){} }
}
function toLobby(p){ parkour.delete(p.name); if(bowRange.has(p.name)){ const bw2=bowRange.get(p.name); bowRange.delete(p.name); for(const s of bw2.stands){ try{ s.e.remove(); }catch(e){} } }
  inMatch.delete(p.name); inFFA.delete(p.name); ffaSince.delete(p.name); leaveQueue(p.name,false);
  try{ if(p.isDead) p.respawn(); }catch(e){}
  cmd(p,`tp @s ${LOBBY_SPOT.x} ${LOBBY_SPOT.y} ${LOBBY_SPOT.z}`);
  try{ p.setGameMode(GameMode.adventure); }catch(e){}
  giveLobbyHotbar(p); applyNameTag(p);
}

// ---------- queues & matches ----------
function playerByName(n){ return world.getPlayers().find(p=>p.name===n); }
function leaveQueue(name,notify=true){
  for(const [k,q] of queues){ const i=q.indexOf(name); if(i>=0){ q.splice(i,1); if(notify){ const p=playerByName(name); if(p) tell(p,"Left the queue."); } } }
}
function queueKey(mode,kit,size,bo3){ return mode+":"+kit+":"+size+":"+(bo3?1:0); }
function joinQueue(p,mode,kit,size,bo3){
  leaveQueue(p.name,false);
  if(inMatch.has(p.name)){ tell(p,"Finish your match first."); return; }
  const key=queueKey(mode,kit,size,bo3);
  if(!queues.has(key)) queues.set(key,[]);
  queues.get(key).push(p.name);
  tell(p,`In queue: §e${mode} §7· §e${kit} §7· §e${size}v${size}${bo3?" §7· §6🏁 Best-of-3":""} §7(${queues.get(key).length} waiting)`); snd(p,"note.pling");
  try{ p.getComponent("inventory").container.setItem(8,new ItemStack("sodium:queue_leave")); }catch(e){}
}
function tryMatchmake(){
  for(const [key,q] of queues){
    const [mode,kit,sizeS,bo3S]=key.split(":"); const size=parseInt(sizeS);
    const need=size*2;
    while(q.length>=need){
      const names=q.splice(0,need);
      const players=names.map(playerByName).filter(Boolean);
      if(players.length<need){ q.unshift(...players.map(x=>x.name)); break; } // someone went offline: online players keep their queue spot
      startMatch(players,mode,kit,size,bo3S==="1");
    }
  }
}
function startMatch(players,mode,kit,size,bo3){
  const id=++matchSeq;
  const arena=ARENAS[Math.floor(Math.random()*ARENAS.length)];
  const spot=ARENA_SPOTS[arena];
  const m={id,mode,kit,size,arena,teams:[[],[]],alive:new Set(),startTick:tick,over:false,bestOf3:!!bo3,series:[0,0],stats:{}};
  players.forEach(p=>{ m.stats[p.name]={dmg:0,hits:0,kills:0}; });
  players.forEach((p,i)=>{ const t=i<size?0:1; m.teams[t].push(p.name); m.alive.add(p.name); inMatch.set(p.name,id); });
  matches.set(id,m);
  players.forEach((p,i)=>{
    const t=i<size?0:1;
    const base=t===0?spot.a:spot.b;
    cmd(p,`tp @s ${base.x} ${base.y} ${base.z}`);
    try{ p.setGameMode(GameMode.survival); }catch(e){}
    const d=loadData(p);
    giveKit(p,kit,d.layouts[kit]||"default");
    tell(p,`§aMatch start! §f${mode} · ${kit} · ${size}v${size}${m.bestOf3?" §7· §6🏁 Best-of-3":""} · ${arena}`);
    if(stg(p).titles!==false){ cmd(p,"title @s title §6❄ SodiumPvP"); cmd(p,"title @s subtitle §f"+mode+" "+kit); }
    snd(p,"note.pling");
  });
  world.sendMessage(PREFIX+`§e${players.map(x=>x.name).join(" §7vs §e")} §7— §f${kit} ${size}v${size} (${arena})`);
  return id;
}
function resetRound(m){
  const spot=ARENA_SPOTS[m.arena];
  m.alive=new Set([...m.teams[0],...m.teams[1]]); m.startTick=tick;
  m.teams.forEach((team,ti)=>{ const base=ti===0?spot.a:spot.b;
    team.forEach(name=>{ const p=playerByName(name); if(!p) return;
      try{ if(p.isDead) p.respawn(); }catch(e){}
      cmd(p,`tp @s ${base.x} ${base.y} ${base.z}`); cmd(p,"effect @s clear");
      try{ p.setGameMode(GameMode.survival); }catch(e){}
      safe(()=>{ const h=p.getComponent("health"); if(h) h.currentValue=20; });
      safe(()=>{ const hu=p.getComponent("hunger"); if(hu) hu.currentValue=20; });
      const d=loadData(p); giveKit(p,m.kit,d.layouts[m.kit]||"default");
      tell(p,`§eRound reset — series ${m.series[0]}-${m.series[1]}. First to 2!`);
    }); });
}
function endMatch(m,winningTeam,reason){
  if(m.over) return;
  if(m.bestOf3){
    m.series[winningTeam]++;
    if(m.series[winningTeam]<2){ resetRound(m); return; }
  }
  m.over=true;
  const ranked=m.mode==="Ranked";
  m.teams.forEach((team,ti)=>{
    team.forEach(name=>{
      const p=playerByName(name); inMatch.delete(name);
      const d=p?loadData(p):null;
      if(d){ const r=kitRec(d,m.kit); const won=ti===winningTeam;
        if(won){ r.w++; r.streak++; d.wins++; d.bestStreak=Math.max(d.bestStreak,r.streak); bumpMonthWin(d); }
        else { r.l++; r.streak=0; d.losses++; }
        d.history.unshift({kit:m.kit,mode:m.mode,result:won?"W":"L",against:m.teams[1-ti].join(", "),at:Date.now()}); d.history=d.history.slice(0,20);
        if(p) saveData(p,d);
      }
      if(p){ applyNameTag(p);
        const won=ti===winningTeam;
        if(stg(p).titles!==false) cmd(p,`title @s title ${won?"§a🏆 Victory!":"§c💔 Defeat"}`);
        snd(p, won?"random.levelup":"note.bass");
        if(won&&ranked){ burst(p); snd(p,"firework.large_blast"); for(let fi=0;fi<3;fi++) system.runTimeout(()=>{ safe(()=>{ const l=p.location; burstAt(p.dimension,{x:l.x+(Math.random()*4-2),y:l.y+2+fi,z:l.z+(Math.random()*4-2)}); }); }, fi*12); }
        { const st=m.stats[name]||{dmg:0,hits:0,kills:0};
          tell(p,"§6❄ Match Recap §7· "+st.kills+" kills · "+Math.round(st.dmg)+" dmg · "+st.hits+" hits"+(m.bestOf3?" · §eSeries "+m.series[0]+"-"+m.series[1]:"")+" §7· "+Math.round((tick-m.startTick)/20)+"s"); }
        tell(p, won?`§aYou won the ${m.kit} match! ${reason||""}`:`§cYou lost. ${reason||""} Better luck next time!`);
        const inv=p.getComponent("inventory").container;
        try{ inv.setItem(0,new ItemStack("sodium:rematch")); inv.setItem(1,new ItemStack("sodium:spectate_item")); }catch(e){}
        system.runTimeout(()=>{ if(!inMatch.has(p.name)){ toLobby(p); if(stg(p).autoRequeue) joinQueue(p,m.mode,m.kit,m.size,m.bestOf3); } }, 100);
      }
    });
  });
  const tourneyWinner=m.tourney?m.teams[winningTeam][0]:null;
  matches.delete(m.id);
  if(tourneyWinner) system.runTimeout(()=>tourneyAdvance(tourneyWinner),30);
}
function tourneyStart(p){
  if(tourney){ tell(p,"§cA tournament is already running."); return; }
  const entrants=world.getPlayers().filter(x=>!inMatch.has(x.name)&&!inFFA.has(x.name)&&!inPvB.has(x.name)).slice(0,8).map(x=>x.name);
  if(entrants.length<4){ tell(p,"§cTournament needs at least 4 players in the lobby (not in a match). Found: "+entrants.length); return; }
  tourney={round:1,pairs:[],wins:[],kit:"Sword"};
  const list=[...entrants]; for(let i=0;i<3;i++){ const a=list.splice(Math.floor(Math.random()*list.length),1)[0]; list.unshift(a); }
  for(let i=0;i<list.length;i+=2) if(list[i+1]) tourney.pairs.push([list[i],list[i+1]]);
  world.sendMessage(PREFIX+"§6🏆 TOURNAMENT START! §f"+entrants.length+" players · Sword kit · single elimination. Good luck everyone!");
  tourneyNextPair();
}
function tourneyNextPair(){
  if(!tourney.pairs.length){
    if(tourney.wins.length===1){
      const champ=tourney.wins[0]; tourney=null;
      world.sendMessage(PREFIX+"§6🏆🏆 TOURNAMENT CHAMPION: §e"+champ+" §6🏆🏆");
      for(const pl of world.getPlayers()){ burst(pl); snd(pl,"random.levelup"); }
      const cp=playerByName(champ); if(cp){ const d=loadData(cp); d.kills=(d.kills||0)+5; saveData(cp,d); tell(cp,"§6🏆 Tournament Champion reward: +5 kills recorded. Merry Christmas, champ!"); }
      return;
    }
    tourney.round++; tourney.pairs=[];
    for(let i=0;i<tourney.wins.length;i+=2) if(tourney.wins[i+1]) tourney.pairs.push([tourney.wins[i],tourney.wins[i+1]]);
    tourney.wins=[];
    world.sendMessage(PREFIX+"§6🏆 Tournament — Round "+tourney.round+"! Remaining: "+tourney.pairs.flat().join(", "));
  }
  const [a,b]=tourney.pairs.shift();
  const pa=playerByName(a), pb=playerByName(b);
  if(!pa||!pb){ world.sendMessage(PREFIX+"§cTournament: "+(!pa?a:b)+" went offline — opponent advances."); tourneyAdvance(!pa?b:a); return; }
  const id=startMatch([pa,pb],"Tournament","Sword",1,false);
  const mm=matches.get(id); if(mm) mm.tourney=true;
  world.sendMessage(PREFIX+"§e🏆 Tournament R"+tourney.round+": §f"+a+" §7vs §f"+b);
}
function tourneyAdvance(winner){
  if(!tourney) return;
  tourney.wins.push(winner);
  world.sendMessage(PREFIX+"§a🏆 "+winner+" advances! §7(Tournament)");
  system.runTimeout(()=>{ if(tourney) tourneyNextPair(); },40);
}
function forfeit(p){
  streaks.delete(p.name);
  const id=inMatch.get(p.name); if(!id){ tell(p,"Not in a match."); return; }
  const m=matches.get(id); if(!m) return;
  const ti=m.teams.findIndex(t=>t.includes(p.name));
  tell(p,"§cForfeited.");
  endMatch(m, 1-ti, "(forfeit)");
}
function playerDied(p, killer){
  if(trainerSess.has(p.name)){ endTrainer(p,"died"); return; }
  if(inPvB.has(p.name)){ const d=loadData(p); d.deaths=(d.deaths||0)+1; saveData(p,d); endPvB(p,"lose"); return; }
  const id=inMatch.get(p.name);
  if(id && matches.has(id)){
    const m=matches.get(id); m.alive.delete(p.name);
    { const dd=loadData(p); dd.deaths=(dd.deaths||0)+1; saveData(p,dd);
      if(killer){ const kd=loadData(killer); kd.kills=(kd.kills||0)+1; saveData(killer,kd); applyNameTag(killer);
      if(m.stats[killer.name]) m.stats[killer.name].kills++; if(m.stats[p.name]) m.stats[p.name].hits++; }
    streaks.delete(p.name);
    if(killer){ world.sendMessage(PREFIX+`§f${displayName(killer)} §7⚔ §c${displayName(p)} §e${pickMsgFor(killer)}`); burst(killer); burstKill(killer); bumpStreak(killer); } }
    const t0alive=m.teams[0].filter(n=>m.alive.has(n)).length;
    const t1alive=m.teams[1].filter(n=>m.alive.has(n)).length;
    if(t0alive===0||t1alive===0) endMatch(m, t0alive>0?0:1, "");
    return;
  }
  if(inFFA.has(p.name)){
    const kit=inFFA.get(p.name);
    const d=loadData(p); const r=kitRec(d,kit); r.l++; d.losses++; d.deaths=(d.deaths||0)+1; saveData(p,d);
    if(killer){ const kd=loadData(killer); const kr=kitRec(kd,kit); kr.w++; kr.streak++; kd.wins++; kd.kills=(kd.kills||0)+1; bumpMonthWin(kd); saveData(killer,kd); applyNameTag(killer);
      world.sendMessage(PREFIX+`§f${displayName(killer)} §7⚔ §c${displayName(p)} §7(${kit} FFA) §e${pickMsgFor(killer)}`); burst(killer); burstKill(killer); bumpStreak(killer); }
    streaks.delete(p.name);
    inFFA.delete(p.name); ffaSince.delete(p.name);
    system.runTimeout(()=>{ if(!inFFA.has(p.name)&&!inMatch.has(p.name)) toLobby(p); }, 60);
  }
}
function joinFFA(p,kit){
  leaveQueue(p.name,false);
  const d=loadData(p);
  const spot=ARENA_SPOTS["North Pole"];
  cmd(p,`tp @s ${spot.x+(Math.random()*40-20)|0} ${spot.y} ${spot.z+(Math.random()*40-20)|0}`);
  try{ p.setGameMode(GameMode.survival); }catch(e){}
  giveKit(p,kit,d.layouts[kit]||"default"); inFFA.set(p.name,kit); ffaSince.set(p.name,tick);
  tell(p,`§aFFA joined: §f${kit} §7— last one standing wins points. Use Forfeit (slot 9) to leave.`);
}

// ---------- PvB: player vs Christmas bots (custom skin + name above head) ----------
const PVB_BOT_NAMES=["Frosty","Noel","Blitzen","Ginger","Holly","Candy","Tinsel","Rudolph"];
const PVB_DIFF={
 Easy:{label:"Easy",desc:"Barehanded-ish bot, wooden sword. Warm-up.",armor:null,weapon:"minecraft:wooden_sword",ench:null,speed:0,strength:0,health:0},
 Normal:{label:"Normal",desc:"Iron armor + iron sword.",armor:"iron",weapon:"minecraft:iron_sword",ench:null,speed:0,strength:0,health:0},
 Hard:{label:"Hard",desc:"Diamond armor/sword, speed. For grinders.",armor:"diamond",weapon:"minecraft:diamond_sword",ench:{Sharpness:3},speed:1,strength:0,health:2},
 Insane:{label:"Insane",desc:"Netherite EVERYTHING, speed II + strength. Good luck.",armor:"netherite",weapon:"minecraft:netherite_sword",ench:{Sharpness:5},speed:2,strength:1,health:4}};
function pvbEquip(bot,diffName,wave){
  const cfg=PVB_DIFF[diffName]; let mat=cfg.armor;
  if(!mat&&wave>=6) mat="chainmail"; if(mat==="iron"&&wave>=6) mat="diamond"; if(mat==="diamond"&&diffName==="Hard"&&wave>=10) mat="netherite";
  const eq=bot.getComponent("minecraft:equipment"); if(!eq) return;
  safe(()=>eq.setEquipment("Mainhand", enchant(new ItemStack(cfg.weapon), cfg.ench)));
  if(mat){ const pe={Protection: diffName==="Insane"?4:(diffName==="Hard"?3:2)};
    safe(()=>eq.setEquipment("Head", enchant(new ItemStack("minecraft:"+mat+"_helmet"), pe)));
    safe(()=>eq.setEquipment("Chest", enchant(new ItemStack("minecraft:"+mat+"_chestplate"), pe)));
    safe(()=>eq.setEquipment("Legs", enchant(new ItemStack("minecraft:"+mat+"_leggings"), pe)));
    safe(()=>eq.setEquipment("Feet", enchant(new ItemStack("minecraft:"+mat+"_boots"), pe))); }
  if(cfg.speed>0) safe(()=>bot.addEffect("speed",99999,{amplifier:cfg.speed}));
  if(cfg.strength>0) safe(()=>bot.addEffect("strength",99999,{amplifier:cfg.strength}));
  if(cfg.health>0) safe(()=>bot.addEffect("health_boost",99999,{amplifier:cfg.health}));
}
function spawnPvBBot(p){
  const s=inPvB.get(p.name); if(!s) return;
  const spot=ARENA_SPOTS["Gingerbread Village"];
  let bot=null;
  for(let tries=0;tries<3&&!bot;tries++){ try{ bot=p.dimension.spawnEntity("sodium:pvb_bot",{x:spot.b.x+(Math.random()*8-4),y:spot.b.y+1,z:spot.b.z+(Math.random()*8-4)}); }catch(e){} }
  if(!bot){ tell(p,"§cPvB bot failed to spawn — try again in a second."); return; }
  s.botId=bot.id; s.botName=PVB_BOT_NAMES[Math.floor(Math.random()*PVB_BOT_NAMES.length)];
  try{ bot.nameTag="§6❄ "+s.botName+" §7["+s.diff+"] §eWave "+s.wave; }catch(e){}
  pvbEquip(bot,s.diff,s.wave);
  tell(p,"§6❄ Wave "+s.wave+" — §e"+s.botName+" §7("+s.diff+") spawned! Kills: "+s.kills);
}
function startPvB(p,diff,kit){
  leaveQueue(p.name,false); inFFA.delete(p.name);
  const spot=ARENA_SPOTS["Gingerbread Village"];
  cmd(p,`tp @s ${spot.a.x} ${spot.a.y} ${spot.a.z}`);
  try{ p.setGameMode(GameMode.survival); }catch(e){}
  const d=loadData(p); giveKit(p,kit,d.layouts[kit]||"default");
  inPvB.set(p.name,{diff:diff,kit:kit,kills:0,wave:1,botId:null,botName:""});
  tell(p,`§aPvB started: §f${diff} §7· §f${kit} §7— survive the bot waves! Slot 9 (Forfeit) quits.`);
  snd(p,"note.pling"); spawnPvBBot(p);
}
function endPvB(p,reason){
  const s=inPvB.get(p.name); if(!s) return; inPvB.delete(p.name);
  if(s.botId){ try{ const b=p.dimension.getEntity(s.botId); if(b) b.remove(); }catch(e){} }
  tell(p,"§6❄ PvB over ("+s.diff+" · "+s.kit+") — §f"+s.kills+" bot kills §7· reached wave "+s.wave+".");
  snd(p,"note.bass");
  if(reason==="lose") system.runTimeout(()=>toLobby(p),40); else toLobby(p);
}
async function pvbMenu(p){
  if(inMatch.has(p.name)){ tell(p,"Finish your match first."); return; }
  const order=["Easy","Normal","Hard","Insane"];
  const df=new ActionFormData().title("❄ PvB Practice").body(SNOW_HDR+"§7Player vs Bots — pick your difficulty:");
  for(const dn of order) df.button(PVB_DIFF[dn].label+"\n§7"+PVB_DIFF[dn].desc, UI+"icon_kits.png");
  const dr=await df.show(p); if(dr.canceled) return;
  const diff=order[dr.selection];
  const kf=new ActionFormData().title("PvB · "+diff).body(SNOW_HDR+"§7Pick your kit:");
  for(const k of KIT_NAMES) kf.button(k, UI+"icon_kits.png");
  const kr=await kf.show(p); if(kr.canceled) return;
  startPvB(p,diff,KIT_NAMES[kr.selection]);
}

const UI="textures/ui/sodium/"; const SNOW_HDR="§f❄═══ 🍬 §6§lSODIUMPVP §f🍬 ═══❄§r\n"; // custom Christmas UI textures (RP textures/ui/sodium)
// ---------- menus (hotbar item use) ----------
async function duelMenu(p,mode){
  const f=new ActionFormData().title(mode==="Ranked"?"🏆 Ranked Duels":"❄ Unranked Duels")
    .body(SNOW_HDR+(mode==="Ranked"?"§6🏆 Ranked Queue §7— McTier kits only. Wins move your per-kit tier (LT5 → HT1).":"§b❄ Unranked Duels §7— practice any McTier kit, no tier loss.")+"\n§7Pick a kit below — your record loads with it:");
  for(const k of KIT_NAMES){ const d=loadData(p),r=kitRec(d,k); f.button(`${k}\n§7${r.w}W ${r.l}L · ${tierForPoints(pointsOf(d,k))}`, UI+(mode==="Ranked"?"icon_ranked.png":"icon_unranked.png")); }
  const res=await f.show(p); if(res.canceled) return;
  const kit=KIT_NAMES[res.selection];
  const tf=new ActionFormData().title(kit).body(SNOW_HDR+"§7Choose team size:");
  ["1v1","2v2","3v3"].forEach(s=>tf.button(s, UI+"icon_ffa.png"));
  const tr=await tf.show(p); if(tr.canceled) return;
  const size=[1,2,3][tr.selection];
  const bf=new ActionFormData().title(kit+" · "+size+"v"+size).body(SNOW_HDR+"§6🏁 Match type:\n§7Single match, or a Best-of-3 series — first to 2 rounds takes the series (points count once at the end).");
  bf.button("Single Match", UI+"icon_ffa.png"); bf.button("🏁 Best-of-3 Series", UI+"icon_ranked.png");
  const br=await bf.show(p); if(br.canceled) return;
  joinQueue(p,mode,kit,size,br.selection===1);
}
async function ffaMenu(p){
  const f=new ActionFormData().title("⚔ FFA").body(SNOW_HDR+"§c⚔ FFA \n§7Drop into the North Pole FFA arena with a kit. Kills earn points; dying costs you. Battle Royale border shrinks over time.");
  for(const k of KIT_NAMES) f.button("⚔ "+k, UI+"icon_ffa.png");
  const res=await f.show(p); if(res.canceled) return;
  joinFFA(p,KIT_NAMES[res.selection]);
}
async function rankingsMenu(p){
  const all=allPlayersData();
  const f=new ActionFormData().title("📊 Rankings").body(SNOW_HDR+"§e📊 Rankings §7— per-kit McTier leaderboards (top players + tier + record). Pick a kit:");
  f.button("🏅 Overall", UI+"icon_tier.png");
  for(const k of KIT_NAMES) f.button(k, UI+"icon_rankings.png");
  f.button("🎄 Monthly Podium", UI+"icon_ranked.png");
  f.button("👤 My Profile", UI+"icon_tier.png");
  const res=await f.show(p); if(res.canceled) return;
  if(res.selection===1+KIT_NAMES.length){ podiumMenu(p); return; }
  if(res.selection===2+KIT_NAMES.length){ profileMenu(p); return; }
  const kit=res.selection===0?null:KIT_NAMES[res.selection-1];
  const rows=all.map(({name,data})=>({name,data,pts:kit?pointsOf(data,kit):overallPoints(data),
    w:kit?kitRec(data,kit).w:data.wins, l:kit?kitRec(data,kit).l:data.losses})).sort((a,b)=>b.pts-a.pts).slice(0,10);
  const d=loadData(p);
  let body=SNOW_HDR+`§e${kit?kit+" leaderboard":"Overall leaderboard"}§7\n\n`;
  rows.forEach((r,i)=>{ const wp=(r.w+r.l)?Math.round(100*r.w/(r.w+r.l)):0; body+=`§6#${i+1} §f${r.name} §7· [${tierForPoints(r.pts)}] §a${r.w}W §c${r.l}L §7· ${wp}% §e★${r.data.bestStreak||0}\n`; });
  body+=`\n§7You: §f${displayName(p)} §7· Overall [${overallTier(d)}] ${progressText(kit?pointsOf(d,kit):overallPoints(d))} §a${d.wins}W §c${d.losses}L §7· Best streak ${d.bestStreak}`;
  if(d.history.length) body+=`\n\n§eRecent matches:\n`+d.history.slice(0,5).map(h=>`${h.result==="W"?"§aW":"§cL"} §f${h.kit} §7vs ${h.against}`).join("\n");
  const mf=new MessageFormData().title("📊 Rankings").body(body).button1("Back").button2("Close");
  const mr=await mf.show(p); if(!mr.canceled && mr.selection===0) rankingsMenu(p);
}
async function podiumMenu(p){
  const mk=curMonth();
  const rows=allPlayersData().filter(x=>x.data.monthKey===mk).map(x=>({name:x.name,w:x.data.monthWins||0})).filter(x=>x.w>0).sort((a,b)=>b.w-a.w).slice(0,3);
  let body=SNOW_HDR+"§6🎄 Monthly Podium §7("+mk+")\n§7Most wins this month — also shown on NPCs at spawn:\n\n";
  const medals=["§6🥇","§e🥈","§c🥉"];
  if(!rows.length) body+="§7No wins yet this month — be the first on the podium!";
  rows.forEach((r,i)=>{ body+=`${medals[i]} §f${r.name} §7· §a${r.w} wins\n`; });
  const mf=new MessageFormData().title("🎄 Monthly Podium").body(body).button1("Back").button2("Close");
  const mr=await mf.show(p); if(!mr.canceled&&mr.selection===0) rankingsMenu(p);
}

// ============ 🎄 Lobby Activities: Parkour + Bow Target Range + Hat Changer (no version bump) ============
const parkour=new Map();   // name -> {cp, t0}
const bowRange=new Map();  // name -> {score, hits, endTick, stands:[{e,pts}]}
function equipHat(p,itemId,slot,label){
  const d=loadData(p);
  try{ p.getComponent("minecraft:equippable").setEquipment(slot, new ItemStack(itemId)); }catch(e){ tell(p,"§cCouldn't equip that hat here — lotion of Christmas headroom? Try again in the lobby (§7"+e.message+"§c)"); return; }
  d.hat=itemId; d.hatSlot=slot; saveData(p,d);
  tell(p,"§6🎩 Equipped: §f"+label+" §7— looking festive! Remove it any time in Cosmetics.");
  snd(p,"note.bell");
}
function clearHat(p){
  const d=loadData(p);
  try{ p.getComponent("minecraft:equippable").setEquipment(d.hatSlot||"Head", undefined); }catch(e){}
  d.hat=""; saveData(p,d); tell(p,"§7Hat removed."); snd(p,"note.harp");
}
function spawnTrainerBot(p,s){
  const spot=ARENA_SPOTS["Gingerbread Village"];
  let bot=null;
  for(let t=0;t<3&&!bot;t++){ try{ bot=p.dimension.spawnEntity("sodium:pvb_bot",{x:spot.b.x,y:spot.b.y+1,z:spot.b.z}); }catch(e){} }
  if(!bot) return;
  s.botId=bot.id;
  try{ bot.nameTag="§6🥊 Trainer Bot §7(Dummy)"; }catch(e){}
  safe(()=>bot.addEffect("regeneration",99999,{amplifier:3}));
  safe(()=>bot.addEffect("slowness",99999,{amplifier:1}));
}
function startTrainer(p,kit){
  leaveQueue(p.name,false); inFFA.delete(p.name); streaks.delete(p.name);
  const spot=ARENA_SPOTS["Gingerbread Village"];
  cmd(p,`tp @s ${spot.a.x} ${spot.a.y} ${spot.a.z}`);
  try{ p.setGameMode(GameMode.survival); }catch(e){}
  const d=loadData(p); giveKit(p,kit,d.layouts[kit]||"default");
  const s={kit:kit,botId:null,dmg:0,hits:0,combo:0,bestCombo:0,lastHit:-9999,startTick:tick,endTick:tick+1200};
  trainerSess.set(p.name,s); spawnTrainerBot(p,s);
  tell(p,"§6🥊 Combo Trainer: §f"+kit+" §7— 60 seconds, unload on the dummy bot! Slot 9 (Forfeit) stops early. (Zen Java PvP: raw damage, no cooldowns.)");
  snd(p,"note.pling");
}
function endTrainer(p,reason){
  const s=trainerSess.get(p.name); if(!s) return; trainerSess.delete(p.name);
  if(s.botId){ try{ const b=p.dimension.getEntity(s.botId); if(b) b.remove(); }catch(e){} }
  const secs=Math.max(1,Math.round((tick-s.startTick)/20));
  const dps=Math.round(s.dmg/secs*10)/10;
  const grade=s.dmg>=600?"S":s.dmg>=400?"A":s.dmg>=250?"B":"C";
  const d=loadData(p); let newBest=false;
  if(!d.trainerBest) d.trainerBest={};
  if(s.dmg>(d.trainerBest[s.kit]||0)){ d.trainerBest[s.kit]=Math.round(s.dmg); newBest=true; }
  saveData(p,d);
  tell(p,"§6🥊 Combo Trainer done ("+s.kit+", "+reason+") — §f"+Math.round(s.dmg)+" dmg §7· "+s.hits+" hits §7· best combo x"+s.bestCombo+" §7· "+dps+" dps §7· Grade §e"+grade+(newBest?" §aNEW BEST!":""));
  if(reason==="time up"){
    if(grade==="S"){ cmd(p,"give @s minecraft:golden_carrot 8"); cmd(p,"give @s minecraft:cookie 4"); snd(p,"random.levelup"); }
    else if(grade==="A"){ cmd(p,"give @s minecraft:cookie 4"); snd(p,"random.levelup"); }
    else if(grade==="B"){ cmd(p,"give @s minecraft:cookie 2"); snd(p,"note.pling"); }
  }
  if(reason==="died") system.runTimeout(()=>toLobby(p),40); else toLobby(p);
}
function tickTrainer(){
  for(const [nm,s] of trainerSess){
    const p=playerByName(nm); if(!p){ trainerSess.delete(nm); continue; }
    let bot=null; if(s.botId){ try{ bot=p.dimension.getEntity(s.botId); }catch(e){} }
    if(!bot) spawnTrainerBot(p,s);
    if(tick>=s.endTick) endTrainer(p,"time up");
    else if(tick>=s.endTick-200&&tick%200===0) tell(p,"§6🥊 "+Math.ceil((s.endTick-tick)/20)+"s left — dmg "+Math.round(s.dmg)+" · combo x"+s.combo);
  }
}
async function trainerKitMenu(p){
  if(inMatch.has(p.name)){ tell(p,"Finish your match first."); return; }
  const d=loadData(p);
  const kf=new ActionFormData().title("🥊 Combo Trainer").body(SNOW_HDR+"§7Pick a kit — 60s DPS test on the dummy bot. Best damage saved per kit.");
  for(const k of KIT_NAMES) kf.button(k+(d.trainerBest&&d.trainerBest[k]?(" §7(best "+d.trainerBest[k]+")"):""), UI+"icon_kits.png");
  const kr=await kf.show(p); if(kr.canceled) return;
  startTrainer(p,KIT_NAMES[kr.selection]);
}
async function activitiesMenu(p){
  const d=loadData(p);
  const best=d.parkBest?(" §7(best "+d.parkBest+"s)"):"";
  const bowB=d.bowBest?(" §7(best "+d.bowBest+" pts)"):"";
  const f=new ActionFormData().title(SNOW_HDR+"🎄 Lobby Activities")
    .body("§fWarm up between matches — everything Christmas, everything optional.\n§7Parkour: reach the gold finish platform.\n§7Bow Range: 45 seconds — bullseye 3 pts, side targets 2 pts.")
    .button("⛷ Parkour Course"+best, UI+"icon_parkour.png")
    .button("🏹 Bow Target Range"+bowB, UI+"icon_bow.png")
    .button("🎩 Hat Changer", UI+"icon_cosmetics.png")
    .button("🥊 Combo Trainer"+(d.trainerBest?(" §7(best "+Math.max(0,...Object.values(d.trainerBest))+" dmg)"):""), UI+"icon_kits.png");
  const res=await f.show(p); if(!res || res.canceled || res.selection===undefined) return;
  if(res.selection===0) startParkour(p);
  else if(res.selection===1) startBow(p);
  else if(res.selection===2) cosmeticsMenu(p);
  else trainerKitMenu(p);
}
function startParkour(p){
  snowPadPlayers.delete(p.name); lobbySongStop(p);
  parkour.set(p.name,{cp:0,t0:system.currentTick});
  cmd(p,`tp @s ${PARKOUR_START.x} ${PARKOUR_START.y} ${PARKOUR_START.z}`);
  safe(()=>{ const inv=p.getComponent("inventory").container; inv.clearAll(); inv.setItem(8,new ItemStack("sodium:forfeit")); });
  tell(p,"§6⛷ Parkour! §fJump platform to platform to the §6gold finish§f. Fall = back to your last checkpoint. Use the §cLeave item§f to quit.");
  snd(p,"note.bell");
}
function endParkour(p,finished){
  const st=parkour.get(p.name); if(!st) return; parkour.delete(p.name);
  if(finished){
    const secs=Math.max(1,Math.round((system.currentTick-st.t0)/20));
    const d=loadData(p); const isBest=!d.parkBest || secs<d.parkBest;
    if(isBest){ d.parkBest=secs; saveData(p,d); cmd(p,"give @s minecraft:cookie 1"); cmd(p,"give @s minecraft:golden_carrot 1"); }
    tell(p,"§6🏆 Parkour finish in §f"+secs+"s§6!"+(isBest?" §eNew best — cookie + golden carrot prize! 🍪":" §7(best "+d.parkBest+"s)"));
    burst(p); snd(p,"random.levelup");
  } else tell(p,"§7Parkour ended.");
  toLobby(p);
}
function bowSpawnStands(p){
  const out=[];
  for(const [x,y,z,pts,label] of [[51,74,-2,3,"🎯 Bullseye §63pts"],[51,74,-7,2,"🎯 Target §62pts"],[51,74,3,2,"🎯 Target §62pts"]]){
    try{ const e=world.getDimension("overworld").spawnEntity("minecraft:armor_stand",{x,y,z}); e.nameTag=label; out.push({e,pts,x,y,z,label}); }catch(err){}
  }
  return out;
}
function startBow(p){
  snowPadPlayers.delete(p.name); lobbySongStop(p);
  bowRange.set(p.name,{score:0,hits:0,endTick:system.currentTick+900,stands:bowSpawnStands(p)});
  cmd(p,`tp @s ${BOW_SPOT.x} ${BOW_SPOT.y} ${BOW_SPOT.z}`);
  cmd(p,"give @s minecraft:bow 1"); cmd(p,"give @s minecraft:arrow 64");
  safe(()=>{ const inv=p.getComponent("inventory").container; inv.setItem(8,new ItemStack("sodium:forfeit")); });
  tell(p,"§6🏹 Bow Target Range! §f45 seconds — hit the gold bullseye (§63 pts§f) or side targets (§62 pts§f). Aim east!");
  snd(p,"note.bell");
}
function endBow(p,finished){
  const st=bowRange.get(p.name); if(!st) return; bowRange.delete(p.name);
  for(const s of st.stands){ try{ s.e.remove(); }catch(e){} }
  if(finished){
    const d=loadData(p); const isBest=!d.bowBest || st.score>d.bowBest;
    if(isBest){ d.bowBest=st.score; saveData(p,d); }
    tell(p,"§6🏹 Time! §fScore §6"+st.score+" pts §7("+st.hits+" hits)"+(isBest?" §e— new best!":" §7(best "+d.bowBest+" pts)")+(st.score>=27?" §6🎄 PERFECT RANGE! +cookie":""));
    if(st.score>=27) cmd(p,"give @s minecraft:cookie 1");
    burst(p); snd(p,"random.levelup");
  } else tell(p,"§7Bow range ended — score "+st.score+" pts.");
  toLobby(p);
}
function tickTrainerHook(){ tickTrainer(); }
function tickParkourBow(){
  tickTrainerHook();
  const now=system.currentTick;
  for(const p of world.getPlayers()){
    const pk=parkour.get(p.name);
    if(pk){
      const L=p.location;
      if(L.y<65){ const c=PARKOUR_STEPS[pk.cp]; cmd(p,`tp @s ${c.x} ${c.y+1} ${c.z}`); tell(p,"§7❄ Back to your checkpoint!"); continue; }
      const nxt=PARKOUR_STEPS[pk.cp+1];
      if(nxt && Math.abs(L.x-nxt.x)<=1.9 && Math.abs(L.z-nxt.z)<=1.9 && L.y>=nxt.y-1 && L.y<=nxt.y+3){
        pk.cp++;
        if(pk.cp>=PARKOUR_STEPS.length-1){ endParkour(p,true); continue; }
        tell(p,"§a✔ Checkpoint "+pk.cp+" §7— keep going!"); snd(p,"note.pling");
      }
    }
    const bw=bowRange.get(p.name);
    if(bw && now>=bw.endTick){ endBow(p,true); }
  }
}

async function profileMenu(p){
  const d=loadData(p);
  const lines=[SNOW_HDR+"§6👤 "+displayName(p)+" §7profile\n",
    `§7Overall tier §f[${overallTier(d)}] ${progressText(overallPoints(d))}`,
    `§a${d.wins}W §c${d.losses}L §7· Kills §f${d.kills||0} §7Deaths §f${d.deaths||0} §7· Winrate §f${(d.wins+d.losses)?Math.round(100*d.wins/(d.wins+d.losses)):0}%`,
    `§7Best streak §e★${d.bestStreak||0} §7· Party §f${partyOf.has(p.name)?"leader "+partyOf.get(p.name):"none"}`,
    "§eYour kits:"] ;
  for(const k of KIT_NAMES){ const r=kitRec(d,k); if(r.w||r.l) lines.push(`§f${k} §7[${tierForPoints(pointsOf(d,k))}] ${progressText(pointsOf(d,k))} §a${r.w}W §c${r.l}L`); }
  const pf=new ActionFormData().title("👤 Profile").body(lines.join("\n"));
  pf.button("🎨 Cosmetics (LT3+)", UI+"icon_layout.png");
  pf.button("🚫 Block Player", UI+"icon_ffa.png");
  pf.button("🎄 Lobby Activities", UI+"icon_parkour.png");
  const mr=await pf.show(p); if(mr.canceled) return;
  if(mr.selection===0) cosmeticsMenu(p);
  if(mr.selection===1) blockMenu(p);
  if(mr.selection===2) activitiesMenu(p);
}
async function cosmeticsMenu(p){
  const d=loadData(p);
  const lt3=hasLT3d(d), ot=overallTier(d);
  const f=new ActionFormData().title("🎨 Cosmetics · LT3+").body(SNOW_HDR+"§6🎨 Cosmetics — earn by rank!\n§7Your overall tier: §f["+ot+"]§7\n§7LT3+ colour/effects · HT3+ 🎅 Santa Hat · HT1 🎁 Present:");
  f.button("Nickname Colour: "+(d.nickColor?"set":"none"), UI+"icon_layout.png");
  f.button("Kill Effect: "+(d.killEffect||"snow"), UI+"icon_ffa.png");
  f.button("Sprint Trail: "+(d.trail?"ON":"OFF"), UI+"icon_ffa.png");
  f.button("Aura: "+(d.aura||"none"), UI+"icon_ffa.png");
  f.button("Custom Kill Message", UI+"icon_tier.png");
  f.button(tierAtLeast(d,"HT3")?"🎅 Santa Hat — HT3+ (wearable!)":"🔒 🎅 Santa Hat — needs HT3+", UI+"icon_tier.png");
  f.button(tierAtLeast(d,"HT1")?"🎁 Present Backpack — HT1 (wearable!)":"🔒 🎁 Present Backpack — needs HT1", UI+"icon_tier.png");
  f.button("⛄ Snow Cap Hat §7(LT3+)", UI+"icon_cosmetics.png");
  f.button("🎄 Ornament Tree-Topper Hat §7(LT3+)", UI+"icon_cosmetics.png");
  f.button("🎁 Gift Box Hat §7(HT2+)", UI+"icon_cosmetics.png");
  f.button("🚫 Remove Hat", UI+"icon_cosmetics.png");
  const res=await f.show(p); if(res.canceled) return;
  const dd=loadData(p);
  if(res.selection<5&&!lt3){ tell(p,"§c🎨 That cosmetic needs §6LT3+§7. You're §f["+ot+"]§7 — keep winning!"); snd(p,"note.bass"); return; }
  if(res.selection===0){
    const cols=[["Off",""],["§cRed","§c"],["§6Gold","§6"],["§aGreen","§a"],["§bAqua","§b"],["§dPink","§d"],["§fWhite","§f"]];
    const cf=new ActionFormData().title("Nickname Colour");
    cols.forEach(c=>cf.button(c[0], UI+"icon_layout.png"));
    const cr=await cf.show(p); if(cr.canceled) return;
    dd.nickColor=cols[cr.selection][1]; saveData(p,dd); applyNameTag(p); tell(p,"Nickname colour updated."); return;
  }
  if(res.selection===1){
    const effs=Object.keys(EFFECT_PARTICLES);
    const ef=new ActionFormData().title("Kill Effect");
    effs.forEach(e=>ef.button(e, UI+"icon_ffa.png"));
    const er=await ef.show(p); if(er.canceled) return;
    dd.killEffect=effs[er.selection]; saveData(p,dd); tell(p,"Kill effect: "+dd.killEffect); burstKill(p); return;
  }
  if(res.selection===2){ dd.trail=!dd.trail; saveData(p,dd); tell(p,"Sprint trail "+(dd.trail?"ON":"OFF")+" §7(while running, in matches/FFA)."); return; }
  if(res.selection===3){
    const auras=[["none","none"],["snow","snow"],["candy","candy"],["fire","fire"],["bubble","bubble"]];
    const af=new ActionFormData().title("Aura");
    auras.forEach(a=>af.button(a[0], UI+"icon_ffa.png"));
    const ar=await af.show(p); if(ar.canceled) return;
    dd.aura=auras[ar.selection][1]; saveData(p,dd); tell(p,"Aura: "+dd.aura); return;
  }
  if(res.selection>=7&&res.selection<=10){
    if(res.selection===10){ clearHat(p); return; }
    const need=res.selection===9?"HT2":"LT3"; 
    if(!tierAtLeast(loadData(p),need)){ tell(p,"§c🎩 The "+(res.selection===9?"Gift Box Hat":"hat")+" needs §6"+need+"+§c — you are §f["+overallTier(loadData(p))+"]§c."); snd(p,"note.bass"); return; }
    if(res.selection===7) equipHat(p,"minecraft:snow_block","Head","⛄ Snow Cap");
    else if(res.selection===8) equipHat(p,"sodium:ornament_block","Head","🎄 Ornament Tree-Topper");
    else equipHat(p,"sodium:present_block","Head","🎁 Gift Box Hat");
    return;
  }
  if(res.selection===5||res.selection===6){
    const wantTier=res.selection===5?"HT3":"HT1", item=res.selection===5?"sodium:santa_hat":"sodium:present", label=res.selection===5?"Santa Hat":"Present Backpack";
    const dd2=loadData(p);
    if(!tierAtLeast(dd2,wantTier)){ tell(p,"§c🔒 "+label+" needs overall §6"+wantTier+"§7. You're §f["+overallTier(dd2)+"]§7."); snd(p,"note.bass"); return; }
    cmd(p,"give @s "+item+" 1"); tell(p,"§6🎁 "+label+" earned! §7Drag it onto your head/chest armour slot to wear it."); snd(p,"random.levelup"); return;
  }
  const mf=new ModalFormData().title("Custom Kill Message").textField("Shown when you get a kill (e.g. ☃ Frostbitten!)", "Type your kill message...", {defaultValue:dd.killMsg||""});
  const mr=await mf.show(p); if(mr.canceled) return;
  dd.killMsg=String(mr.formValues[0]||"").slice(0,80); saveData(p,dd); tell(p,"Kill message saved: "+(dd.killMsg||"(default)"));
}
async function partyMenu(p){
  const mine=partyOf.get(p.name);
  const list=mine?(parties.get(mine)||[]):[];
  const f=new ActionFormData().title("👥 Party").body(SNOW_HDR+"§6👥 Party\n§7"+(mine?("Leader: §f"+mine+"\nMembers: §f"+list.join(", ")):"You are not in a party. Create one, or accept an invite below."));
  f.button("➕ Create Party", UI+"icon_ffa.png");
  f.button("🚪 Leave Party", UI+"icon_ffa.png");
  f.button("✉ Invites ("+(invites.get(p.name)||[]).length+")", UI+"icon_tier.png");
  f.button("👥 Online Players", UI+"icon_rankings.png");
  f.button("⚔ Queue With Party (1v1)", UI+"icon_ranked.png");
  const res=await f.show(p); if(res.canceled) return;
  if(res.selection===0){
    parties.set(p.name,[p.name]); partyOf.set(p.name,p.name); invites.delete(p.name);
    tell(p,"Party created — invite friends from Online Players."); snd(p,"note.pling"); return;
  }
  if(res.selection===1){
    if(!mine){ tell(p,"Not in a party."); return; }
    const mem=(parties.get(mine)||[]).filter(n=>n!==p.name);
    mem.forEach(n=>partyOf.delete(n));
    parties.delete(mine); tell(p,"Left party."); return;
  }
  if(res.selection===2){
    const inv=invites.get(p.name)||[];
    if(!inv.length){ tell(p,"No pending invites."); return; }
    for(const leader of inv){ if(parties.has(leader)){ const mem=parties.get(leader); if(!mem.includes(p.name)) mem.push(p.name); partyOf.set(p.name,leader);
      mem.forEach(n=>{ const q=playerByName(n); if(q) tell(q,"§a"+p.name+" joined the party!"); }); tell(p,"Joined "+leader+"'s party."); break; } }
    invites.set(p.name,[]); return;
  }
  if(res.selection===3){
    const online=world.getAllPlayers().filter(x=>x.name!==p.name);
    if(!online.length){ tell(p,"Nobody else online."); return; }
    const pf=new ActionFormData().title("Invite to Party");
    online.forEach(x=>pf.button(x.name, UI+"icon_rankings.png"));
    const pr=await pf.show(p); if(pr.canceled) return;
    const target=online[pr.selection]; const leader=mine||p.name;
    if(!mine){ parties.set(p.name,[p.name]); partyOf.set(p.name,p.name); }
    const arr=invites.get(target.name)||[]; if(!arr.includes(leader)) arr.push(leader); invites.set(target.name,arr);
    tell(target,"§eParty invite from §f"+leader+" §7— open your Party item to accept."); tell(p,"Invite sent to "+target.name+"."); return;
  }
  if(res.selection===4){
    const leader=mine||p.name;
    const mem=(parties.get(leader)||[]).map(playerByName).filter(Boolean);
    if(mem.length<2){ tell(p,"Need at least 2 party members online to queue together."); return; }
    // 1v1 with party: leader + first other member queued, rest spectate via queue_leave path is complex — queue pairs sequentially by reusing joinQueue twice.
    const kitMenu=new ActionFormData().title("Party 1v1").body(SNOW_HDR+"§7Pick a kit — pairs from your party queue together:");
    for(const k of KIT_NAMES) kitMenu.button(k, UI+"icon_ranked.png");
    const kr=await kitMenu.show(p); if(kr.canceled) return;
    const kit=KIT_NAMES[kr.selection];
    for(let i=0;i+1<mem.length;i+=2) joinQueue(mem[i+1],"Unranked",kit,1,false), joinQueue(mem[i],"Unranked",kit,1,false);
    tell(p,"Party queued together: "+kit+" 1v1.");
  }
}
async function blockMenu(p){
  const d=loadData(p);
  const f=new ActionFormData().title("🚫 Block Player").body(SNOW_HDR+"§c🚫 Blocked players\n§7Their DMs/chat lines to you are hidden by the server filter where possible.\nBlocked: "+((d.blocked||[]).join(", ")||"none"));
  f.button("➕ Block a player", UI+"icon_ffa.png");
  f.button("➖ Unblock", UI+"icon_layout.png");
  const res=await f.show(p); if(res.canceled) return;
  const online=world.getAllPlayers().filter(x=>x.name!==p.name);
  if(!online.length){ tell(p,"Nobody online to block."); return; }
  const pf=new ActionFormData().title(res.selection===0?"Block player":"Unblock player");
  online.forEach(x=>pf.button(x.name, UI+"icon_rankings.png"));
  const pr=await pf.show(p); if(pr.canceled) return;
  const name=online[pr.selection].name; const dd=loadData(p); dd.blocked=dd.blocked||[];
  if(res.selection===0){ if(!dd.blocked.includes(name)) dd.blocked.push(name); tell(p,"Blocked "+name+"."); }
  else { dd.blocked=dd.blocked.filter(n=>n!==name); tell(p,"Unblocked "+name+"."); }
  saveData(p,dd);
}
async function musicMenu(p){
  const cur=aiwfcNext.get(p.name); const curName=cur?LOBBY_SONGS[cur.idx%LOBBY_SONGS.length].name:"—";
  const f=new ActionFormData().title("🎵 Lobby Music").body(SNOW_HDR+"§6🎵 Lobby Music\n§7The lobby song loop plays automatically for everyone in the lobby.\n♪ Now playing (for you): §e"+curName+"\n§7Playlist: "+LOBBY_SONGS.length+" song(s), loops in order.");
  f.button(musicOn.has(p.name)?"⏸ Stop Chimes":"▶ Play Chimes", UI+"icon_tier.png");
  f.button("🎄 All I Want For Christmas Is You", UI+"icon_tier.png");
  f.button("⏭ Next Song", UI+"icon_tier.png");
  const res=await f.show(p); if(res.canceled) return;
  if(res.selection===2){ const s=lobbySongPlay(p,true); tell(p,"§6⏭ Next song: §e"+s.name); return; }
  if(res.selection===1){ musicOn.delete(p.name); const s=lobbySongPlay(p,false); tell(p,"§6🎄 "+s.name+" — just for you 🎶"); return; }
  if(musicOn.has(p.name)){ musicOn.delete(p.name); tell(p,"Music off."); }
  else { musicOn.add(p.name); snd(p,"note.pling"); tell(p,"Lobby music on 🎵"); }
}
async function settingsMenu(p){
  const d=loadData(p), s=d.settings;
  const f=new ModalFormData().title("❄⚙ SodiumPvP · Settings")
    .toggle("Scoreboard sidebar", {defaultValue:!!s.sidebar})
    .toggle("Title announcements", {defaultValue:!!s.titles})
    .toggle("Snow particles & effects", {defaultValue:!!s.particles})
    .toggle("Hit/kill sounds", {defaultValue:!!s.sounds})
    .toggle("Lobby music", {defaultValue:musicOn.has(p.name)})
    .toggle("Auto-requeue after match", {defaultValue:!!s.autoRequeue});
  const res=await f.show(p); if(res.canceled) return;
  if(res.formValues[4]) musicOn.add(p.name); else musicOn.delete(p.name);
  d.settings={sidebar:res.formValues[0],titles:res.formValues[1],particles:res.formValues[2],sounds:res.formValues[3],music:res.formValues[4],autoRequeue:res.formValues[5]};
  saveData(p,d); tell(p,"Settings saved."); updateSidebar(p,true);
}
const LAYOUTS=[["default","Weapon first (preset)"],["consumables","Consumables first"],["pearl","Pearl first"],["pots","Pots first"]];
async function layoutMenu(p){
  const f=new ActionFormData().title("🎒 Edit Kit Layouts").body(SNOW_HDR+"§d🎒 Edit Kit Layouts\n§7Saved loadout = how your kit is organized. Items never change — only slots.");
  for(const k of KIT_NAMES) f.button(k, UI+"icon_kits.png");
  const res=await f.show(p); if(res.canceled) return;
  const kit=KIT_NAMES[res.selection];
  const d=loadData(p);
  const lf=new ActionFormData().title(kit+" layout").body("Current: "+(d.layouts[kit]||"default"));
  LAYOUTS.forEach(l=>lf.button(l[1], UI+"icon_layout.png"));
  const lr=await lf.show(p); if(lr.canceled) return;
  d.layouts[kit]=LAYOUTS[lr.selection][0]; saveData(p,d);
  tell(p,`Layout for ${kit} set to "${LAYOUTS[lr.selection][1]}". Applies next match.`);
}
function menuFail(p,id,err){ const m=String((err&&err.message)||err||"unknown error"); console.warn("[SodiumPvP-BE] menu error "+id+": "+m); tell(p,"§cThat menu failed to open. §7("+m.slice(0,140)+")"); }
function handleItem(p,item){
  const id=item.typeId;
  try{ handleItemInner(p,id); }catch(err){ menuFail(p,id,err); }
}
function handleItemInner(p,id){
  switch(id){
    case "sodium:unranked_duels": duelMenu(p,"Unranked").catch(e=>menuFail(p,id,e)); break;
    case "sodium:ranked_duels": duelMenu(p,"Ranked").catch(e=>menuFail(p,id,e)); break;
    case "sodium:ffa": ffaMenu(p).catch(e=>menuFail(p,id,e)); break;
    case "sodium:pvb": pvbMenu(p).catch(e=>menuFail(p,id,e)); break;
    case "sodium:rankings": rankingsMenu(p).catch(e=>menuFail(p,id,e)); break;
    case "sodium:settings_menu": settingsMenu(p).catch(e=>menuFail(p,id,e)); break;
    case "sodium:edit_kit_layouts": layoutMenu(p).catch(e=>menuFail(p,id,e)); break;
    case "sodium:party": partyMenu(p).catch(e=>menuFail(p,id,e)); break;
    case "sodium:music": musicMenu(p).catch(e=>menuFail(p,id,e)); break;
    case "sodium:profile": profileMenu(p).catch(e=>menuFail(p,id,e)); break;
    case "sodium:forfeit": if(parkour.has(p.name)){ endParkour(p,false); break; } if(bowRange.has(p.name)){ endBow(p,false); break; } if(trainerSess.has(p.name)){ endTrainer(p,"stopped early"); break; } if(inPvB.has(p.name)){ endPvB(p,"quit"); break; } if(inFFA.has(p.name)){ const d=loadData(p); const r=kitRec(d,inFFA.get(p.name)); r.l++; r.streak=0; d.losses++; d.deaths=(d.deaths||0)+1; saveData(p,d); tell(p,"§cLeft FFA."); toLobby(p); break; } forfeit(p); break;
    case "sodium:queue_leave": leaveQueue(p.name); if(!inMatch.has(p.name)&&!inFFA.has(p.name)) giveLobbyHotbar(p); break;
    case "sodium:rematch": tell(p,"Rematch: rejoin a queue from the lobby hotbar — your kit layout is saved."); system.runTimeout(()=>toLobby(p),20); break;
    case "sodium:spectate_item": tell(p,"Spectating: roam in spectator-friendly adventure mode. Slot 9 (Forfeit) returns you to the lobby."); try{p.setGameMode(GameMode.adventure);}catch(e){} break;
    case "sodium:filler_pane": tell(p,"❄ SodiumPvP — have fun!"); break;
  }
}

// ---------- Christmas scoreboard (per-player sidebar) ----------
const SB_HEADER="§6§l☃ §e§lSODIUM §f§lPVP §6§l☃";
function sbObjective(){ let o=safe(()=>world.scoreboard.getObjective("sodium"));
 if(o && o.displayName!==SB_HEADER){ safe(()=>world.scoreboard.removeObjective("sodium")); o=null; }
 if(!o) o=safe(()=>world.scoreboard.addObjective("sodium",SB_HEADER)); return o; }
function updateSidebar(p,force){
  const d=loadData(p);
  if(!d.settings.sidebar){ safe(()=>{ const o=sbObjective(); if(o && o.displayName!==undefined){} }); safe(()=>world.scoreboard.clearPlayerSidebar?.(p)); return; }
  try{
    const { Scoreboard } = (()=>({})); // dynamic import not needed; use commands fallback below
  }catch(e){}
  sbSet(p,d);
}
let _sbPrev=[], _sbKey="";
let _holoKey="";
function updateHoloBoard(){
 try{
  if(!world.getDynamicProperty("sp_panels_v3")) return;
  let qn=0; queues.forEach(q=>qn+=q.length);
  const linesH=[
   "§fOnline §7- §a"+world.getPlayers().length,
   "§fIn Queue §7- §e"+qn,
   "§fFFA §7- §e"+inFFA.size,
   "§fOwner §7- §6FlyChoppa127",
   "§fDeveloper §7- §6FlyChoppa127",
   "§f❄ Christmas §7- §e"+(cdays()===0?"TODAY!":cdays()+"d"),
   "§6★ §fMerry Christmas!"];
  const key=linesH.join("|"); if(key===_holoKey) return; _holoKey=key;
  const dim=world.getDimension("overworld");
  try{ for(const e of dim.getEntities({type:"sodium:holo_text"})){ if(Math.abs(e.location.x-29)<9) e.remove(); } }catch(e){}
  linesH.forEach((t,i)=>{ dimCmd(`summon sodium:holo_text "${t}" 29 ${(76.55-i*0.62).toFixed(2)} -13.1`); });
 }catch(e){}
}
function sbSet(p,d){
  // Bedrock's sidebar is SERVER-WIDE (scoreboard objectives setdisplay has no per-player selector),
  // so Player/Kills/Deaths (per-player) show in the actionbar below, and the shared sidebar shows
  // the server-wide lines.
  // FIX (post-test): scoreboard commands must run FROM THE SERVER (dimCmd), not as the player —
  // p.runCommand needs OP permission, so non-OP players silently got no sidebar at all.
  // Also: entries whose text changed (Online/In Queue counts) are reset first so ghost lines
  // don't pile up at the same score, and unchanged sidebars are not re-sent every second.
  const obj="sodium";
  let qn=0; queues.forEach(q=>qn+=q.length);
  const sbObj=sbObjective();
  const lines=[
    ["§fOnline §7- §a"+world.getPlayers().length,13],
    ["§fIn Queue §7- §e"+qn,12],
    ["§fFFA §7- §e"+inFFA.size,11],
    ["§6Owner §7- §fFlyChoppa127",5],
    ["§fDeveloper §7- §fFlyChoppa127",4],
    ["❄ §fChristmas §7- §e"+(cdays()===0?"TODAY!":cdays()+"d"),3],
    ["§a★ Merry Christmas!",1]];
  const key=lines.map(l=>l[0]).join("|");
  if(key!==_sbKey){
    const fresh=new Set(lines.map(l=>l[0]));
    for(const old of _sbPrev){ if(!fresh.has(old)){ try{ sbObj && sbObj.removeParticipant(old); }catch(e){} } }
    try{ sbObj && sbObj.removeParticipant("§7Developed by §fFlyChoppa127"); }catch(e){} // clear stale v1 credit line if present
    if(sbObj){ try{ world.scoreboard.setObjectiveAtDisplaySlot(DisplaySlotId.Sidebar,{objective:sbObj,sortOrder:ObjectiveSortOrder.Descending}); }catch(e){}
      for(const [entry,score] of lines){ try{ sbObj.setScore(entry,score); }catch(e){} } }
    _sbPrev=lines.map(l=>l[0]); _sbKey=key;
  }
  try{ p.onScreenDisplay.setActionBar("§6["+overallTier(d)+"] §f"+p.name+"  §a"+(d.kills||0)+"K §c"+(d.deaths||0)+"D §7· §a"+d.wins+"W §c"+d.losses+"L §7· Streak "+d.streak); }catch(e){}
}

// ---------- Admin UI: single command /sodium:admin via Custom Command Registry (staff only) ----------
// Registered properly (appears in command suggestions) instead of only parsing chat text.
// permissionLevel Any + cheatsRequired:false so tagged/config admins work on Realms without
// cheats; adminMenu()/isAdmin() still gate access inside the callback.
try{
  system.beforeEvents.startup.subscribe((ev)=>{
    try{
      ev.customCommandRegistry.registerCommand({
        name: "sodium:admin",
        description: "SodiumPvP Admin UI - staff only",
        permissionLevel: CommandPermissionLevel.Any,
        cheatsRequired: false
      }, (origin)=>{
        const p=origin && origin.sourceEntity;
        if(p && p.typeId==="minecraft:player"){
          if(isAdmin(p)){ tell(p,"§fOpening §6Sodium Admin§f..."); system.runTimeout(()=>{ adminMenu(p).catch(e=>menuFail(p,"sodium:admin",e)); },1); return { status: 0, message: "Opening SodiumPvP Admin..." }; }
          tell(p,"§c§lStaff only.§r §7Make yourself §fOperator§7 (host: Settings → Players → your name → Operator) or add the §fsodium_admin§7 tag, then try again.");
          return { status: 1, message: "Staff only — you need Operator or the sodium_admin tag." };
        }
        return { status: 1, message: "Players only: run /sodium:admin in-game." };
      });
    }catch(err){ console.warn("[SodiumPvP-BE] /sodium:admin register failed: "+err); }
  });
}catch(err){ console.warn("[SodiumPvP-BE] startup hook unavailable: "+err); }
function isAdmin(p){
  try{ if(p.hasTag("sodium_admin")) return true; }catch(e){}
  try{ if(p.commandPermissionLevel>=CommandPermissionLevel.GameDirectors) return true; }catch(e){}
  try{ if(p.isOp && p.isOp()) return true; }catch(e){}
  try{ if(p.isOperator && p.isOperator()) return true; }catch(e){}
  const cfg=safe(()=>JSON.parse(world.getDynamicProperty("sp_config")||"{}"))||{};
  return (cfg.admins||[]).includes(p.name);
}
function adminConfig(){ try{ return JSON.parse(world.getDynamicProperty("sp_config")||"{}"); }catch(e){ return {}; } }
function saveConfig(c){ safe(()=>world.setDynamicProperty("sp_config",JSON.stringify(c))); }
async function adminMenu(p){
  if(!isAdmin(p)){ tell(p,"§cStaff only. (Tag yourself sodium_admin or be OP.)"); return; }
  const cfg=adminConfig();
  const f=new ActionFormData().title("🛡 Sodium Admin")
    .body(SNOW_HDR+"§c🛡 Sodium Admin\n§7Customize EVERYTHING: lobby & arenas, ranks, freeze, broadcast, anti-cheat, scoreboard, queue control.");
  ["🏗 Build / Rebuild Lobby","⚔ Build / Rebuild Arenas","❄ Freeze / Unfreeze player","🏆 Set player tier (kit)","🔄 Reset player stats","📢 Broadcast message","🛡 Anti-cheat lite toggles","📊 Scoreboard lines on/off","🧹 Clear all queues","🏅 Add admin (by name)","📋 Server status","🏆 Start Tournament (Sword)","⛄ Snowman Zone on/off"]
    .forEach((b,i)=>f.button(b, UI+["icon_build.png","icon_build.png","icon_freeze.png","icon_tier.png","icon_rematch.png","icon_broadcast.png","icon_admin.png","icon_rankings.png","icon_clear.png","icon_admin.png","icon_status.png","icon_tier.png","icon_ffa.png"][i]));
  const res=await f.show(p); if(res.canceled) return;
  const pick=res.selection;
  if(pick===0){ buildLobby(); tell(p,"Lobby building… (finished in a few seconds)"); }
  else if(pick===1){ for(const a of ARENAS) buildArena(a); tell(p,"Arenas building…"); }
  else if(pick===2){
    const mf=new ModalFormData().title("❄ SodiumPvP · Freeze player").textField("Player name","name");
    const mr=await mf.show(p); if(mr.canceled) return;
    const name=mr.formValues[0]; const t=playerByName(name); if(!t){ tell(p,"Player not online."); return; }
    if(frozen.has(name)){ frozen.delete(name); tell(p,`Unfroze ${name}.`); } else { frozen.add(name); tell(p,`Froze ${name}.`); }
  }
  else if(pick===3){
    const mf=new ModalFormData().title("❄ SodiumPvP · Set tier").textField("Player name","name").dropdown("Kit",KIT_NAMES).dropdown("Tier",TIERS);
    const mr=await mf.show(p); if(mr.canceled) return;
    const t=playerByName(mr.formValues[0]); if(!t){ tell(p,"Player not online."); return; }
    const d=loadData(t), kit=KIT_NAMES[mr.formValues[1]], tier=TIERS[mr.formValues[2]];
    const r=kitRec(d,kit); const target={LT5:0,HT5:30,LT4:70,HT4:120,LT3:180,HT3:270,LT2:380,HT2:520,LT1:700,HT1:900}[tier];
    r.w=Math.max(0,Math.round((target+r.l*5)/12)); saveData(t,d); applyNameTag(t);
    tell(p,`Set ${t.name} ${kit} tier to ${tier}.`);
  }
  else if(pick===4){
    const mf=new ModalFormData().title("❄ SodiumPvP · Reset stats").textField("Player name","name");
    const mr=await mf.show(p); if(mr.canceled) return;
    const t=playerByName(mr.formValues[0]); if(!t){ tell(p,"Player not online."); return; }
    saveData(t,defaultData()); applyNameTag(t); tell(p,`Reset stats for ${t.name}.`);
  }
  else if(pick===5){
    const mf=new ModalFormData().title("❄ SodiumPvP · Broadcast").textField("Message","Hello SodiumPvP!");
    const mr=await mf.show(p); if(mr.canceled) return;
    world.sendMessage("§6📢 SodiumPvP §7| §f"+mr.formValues[0]);
  }
  else if(pick===6){
    const mf=new ModalFormData().title("❄ SodiumPvP · Anti-cheat lite")
      .toggle("Reach check", {defaultValue:!!cfg.ac_reach}).toggle("Pearl-spam check", {defaultValue:!!cfg.ac_pearl})
      .toggle("Kill-aura suspect log", {defaultValue:!!cfg.ac_aura}).toggle("Auto-freeze on flag", {defaultValue:!!cfg.ac_freeze});
    const mr=await mf.show(p); if(mr.canceled) return;
    cfg.ac_reach=mr.formValues[0]; cfg.ac_pearl=mr.formValues[1]; cfg.ac_aura=mr.formValues[2]; cfg.ac_freeze=mr.formValues[3];
    saveConfig(cfg); tell(p,"Anti-cheat settings saved. Flags are logged to staff chat.");
  }
  else if(pick===7){
    cfg.sidebarEnabled=cfg.sidebarEnabled===false?true:false; saveConfig(cfg);
    tell(p,"Server scoreboard "+(cfg.sidebarEnabled?"ON":"OFF")+" for everyone.");
  }
  else if(pick===8){ queues.clear(); for(const pl of world.getPlayers()) if(!inMatch.has(pl.name)&&!inFFA.has(pl.name)) giveLobbyHotbar(pl); tell(p,"All queues cleared."); }
  else if(pick===9){
    const mf=new ModalFormData().title("❄ SodiumPvP · Add admin").textField("Player name (exact)","name");
    const mr=await mf.show(p); if(mr.canceled) return;
    cfg.admins=cfg.admins||[]; if(!cfg.admins.includes(mr.formValues[0])) cfg.admins.push(mr.formValues[0]);
    saveConfig(cfg); tell(p,"Admin added: "+mr.formValues[0]);
  }
  else if(pick===10){
    let qn=0; queues.forEach(q=>qn+=q.length);
    tell(p,`Online: ${world.getPlayers().length} · In queue: ${qn} · Matches: ${matches.size} · FFA: ${inFFA.size} · Frozen: ${[...frozen].join(", ")||"none"}`);
  }
  else if(pick===11){ tourneyStart(p); }
  else if(pick===12){
    cfg.snowZone=cfg.snowZone!==true; saveConfig(cfg);
    if(!cfg.snowZone){ for(const n of snowPadPlayers){ const pl=playerByName(n); if(pl){ try{ pl.setGameMode(GameMode.adventure); }catch(e){} } } snowPadPlayers.clear(); }
    tell(p,"⛄ Snowman Building Zone "+(cfg.snowZone?"ON — step on the snow pad (south-west lobby) to get Survival + snow blocks!":"OFF."));
  }
}

// ---------- events ----------
// 🎄 v1.1.0 UI REBUILD: clicking a Menu Wall panel opens the same menu as its hotbar item.
const PANEL_ITEM={unranked:"sodium:unranked_duels",ranked:"sodium:ranked_duels",ffa:"sodium:ffa",pvb:"sodium:pvb",rankings:"sodium:rankings",settings:"sodium:settings_menu",layouts:"sodium:edit_kit_layouts",party:"sodium:party",music:"sodium:music",admin:null,scoreboard:"sodium:rankings",scoreboard2:"sodium:rankings"};
world.afterEvents.playerInteractWithEntity.subscribe(e=>{
  try{
    const tid=e.target&&e.target.typeId||"";
    if(!tid.startsWith("sodium:ui_panel_")) return;
    const key=tid.slice("sodium:ui_panel_".length);
    const p=e.player; if(!p) return;
    snd(p,"note.pling",1,1.4);
    if(key==="admin"){
      if(isAdmin(p)){ p.sendMessage(PREFIX+"§fOpening §lSodium Admin§r§f..."); system.runTimeout(()=>{ adminMenu(p).catch(err=>menuFail(p,"sodium:admin",err)); },1); }
      else p.sendMessage(PREFIX+"§cThat panel is staff only.");
      return;
    }
    const id=PANEL_ITEM[key]; if(id) handleItem(p,id);
  }catch(err){}
});
world.afterEvents.playerSpawn.subscribe(e=>{
  const p=e.player; if(!p) return;
  system.runTimeout(()=>{ if(!inMatch.has(p.name)&&!inFFA.has(p.name)) toLobby(p); applyNameTag(p); }, 5);
});
world.afterEvents.playerJoin.subscribe(e=>{ const p=e.player; if(p) applyNameTag(p); });
world.afterEvents.itemUse.subscribe(e=>{
  const p=e.source; if(!p || p.typeId!=="minecraft:player") return;
  const item=e.itemStack; if(!item) return;
  if(item.typeId.startsWith("sodium:")){ handleItem(p,item); }
});
world.afterEvents.entityDie.subscribe(e=>{
  const dead=e.deadEntity; if(!dead) return;
  for(const [pname,s] of inPvB){ if(s.botId===dead.id){ const p=playerByName(pname); s.kills++; s.wave++;
    if(p){ const d=loadData(p); d.kills=(d.kills||0)+1; const r=kitRec(d,s.kit); r.w++; saveData(p,d); burst(p); snd(p,"note.pling");
      tell(p,"\u2603 "+s.botName+" melted! "+pickMsg()+" Kills: "+s.kills+" \u2014 next wave incoming..."); }
    s.botId=null; system.runTimeout(()=>spawnPvBBot(p),40); return; } }
  if(dead.typeId==="minecraft:armor_stand"){
    for(const [nm,st] of bowRange){ const hit=st.stands.find(s=>s.e.id===dead.id); if(hit){ system.runTimeout(()=>{ try{ const ne=world.getDimension("overworld").spawnEntity("minecraft:armor_stand",{x:hit.x,y:hit.y,z:hit.z}); ne.nameTag=hit.label; hit.e=ne; }catch(err){} },15); break; } }
    return;
  }
  if(dead.typeId!=="minecraft:player") return;
  const killer=(e.damageSource && e.damageSource.damagingEntity && e.damageSource.damagingEntity.typeId==="minecraft:player")?e.damageSource.damagingEntity:null;
  playerDied(e.deadEntity, killer);
});
world.afterEvents.entityHurt.subscribe(e=>{
  try{ const src=e.damageSource&&e.damageSource.damagingEntity; const vic=e.hurtEntity;
    if(vic&&vic.typeId==="minecraft:armor_stand"&&src&&src.typeId==="minecraft:player"){ const st=bowRange.get(src.name); if(st){ const hit=st.stands.find(s=>s.e.id===vic.id); if(hit){ st.score+=hit.pts; st.hits++; tell(src,"§6🎯 +"+hit.pts+" pts! §7Score "+st.score); snd(src,"note.pling"); return; } } }
    if(src&&src.typeId==="minecraft:player"&&vic&&vic.typeId==="minecraft:player"){
      const ts=trainerSess.get(src.name);
      if(ts && e.entity && ts.botId && e.entity.id===ts.botId){
        ts.dmg+=(e.damage||0); ts.hits++;
        ts.combo=(tick-ts.lastHit<=20)?ts.combo+1:1; ts.lastHit=tick;
        if(ts.combo>ts.bestCombo) ts.bestCombo=ts.combo;
      }
      const mid=inMatch.get(src.name); if(mid&&matches.has(mid)){ const m=matches.get(mid); const st=m.stats[src.name]; if(st){ st.dmg+=(e.damage||0); st.hits++; } }
    } }catch(err){}
});
world.beforeEvents.chatSend.subscribe(e=>{
  try{ const sender=e.sender; for(const other of world.getPlayers()){ if(other.name===sender.name) continue;
    const od=loadData(other); if((od.blocked||[]).includes(sender.name)){ e.cancel=true; tell(sender,"§cYour message was blocked — "+other.name+" has blocked you."); return; } } }catch(err){}
  const msg=(e.message||"").trim();
  if(msg===" !sodium"||msg==="!sodium"||msg.toLowerCase()==="/sodium"||msg.toLowerCase()==="!sodium"||msg.toLowerCase()==="/sodium:admin"){ // fallback if the registry command is unavailable
    e.cancel=true; system.runTimeout(()=>{ adminMenu(e.sender).catch(e2=>menuFail(e.sender,"sodium:admin",e2)); },1);
  }
  // rank prefix in chat is handled by nameTag; camp protection: lobby players can't break/place (adventure mode set in toLobby)
});
world.afterEvents.playerLeave.subscribe(e=>{ const n=e.playerName; leaveQueue(n,false); frozen.delete(n); aiwfcNext.delete(n); musicOn.delete(n); parkour.delete(n); streaks.delete(n); if(trainerSess.has(n)){ const ts=trainerSess.get(n); trainerSess.delete(n); if(ts.botId) safe(()=>{ const b=world.getDimension("overworld").getEntity(ts.botId); if(b) b.remove(); }); } if(bowRange.has(n)){ const bw3=bowRange.get(n); bowRange.delete(n); for(const s2 of bw3.stands){ try{ s2.e.remove(); }catch(err){} } }
  if(inFFA.has(n)){ inFFA.delete(n); ffaSince.delete(n); }
  const id=inMatch.get(n); if(id && matches.has(id)){ const m=matches.get(id); const ti=m.teams.findIndex(t=>t.includes(n)); endMatch(m,1-ti,"(left)"); }
});

// ---------- per-second tick: matchmaking, freeze, FFA border, scoreboards ----------
let _xmasFired="";
system.runInterval(()=>{ tickParkourBow(); },10);
system.runInterval(()=>{
  tick+=20;
  tryMatchmake();
  { const n=new Date(); const key=n.getFullYear()+"-"+n.getMonth()+"-"+n.getDate();
    if(n.getMonth()===11&&n.getDate()===25&&n.getHours()===0&&n.getMinutes()<5&&_xmasFired!==key){ _xmasFired=key;
      world.sendMessage(PREFIX+"§6🎄 MERRY CHRISTMAS! §fThe Christmas Day Midnight Event has begun — everyone gets a cookie + golden apple!");
      for(const p of world.getPlayers()){ cmd(p,"give @s minecraft:cookie 1"); cmd(p,"give @s minecraft:golden_apple 1"); burst(p); snd(p,"sodium.aiwfc"); } } }
  const cfg=adminConfig();
  for(const p of world.getPlayers()){
    if(frozen.has(p.name)){ try{ p.teleport(p.location); }catch(e){} cmd(p,"effect @s slowness 2 255 true"); }
    { const ll=p.location, dl=Math.sqrt(Math.pow(ll.x-LOBBY_SPOT.x,2)+Math.pow(ll.z-LOBBY_SPOT.z,2)); if(dl<110&&stg(p).particles!==false){ for(let si=0;si<3;si++) burstAt(p.dimension,{x:ll.x+Math.random()*18-9,y:ll.y+9,z:ll.z+Math.random()*18-9}); } }
    if(inFFA.has(p.name)){
      const s=ARENA_SPOTS["North Pole"]; const loc=p.location;
      const dx=loc.x-s.x, dz=loc.z-s.z; const dist=Math.sqrt(dx*dx+dz*dz);
      const age=((tick-(ffaSince.get(p.name)??tick))/20); const radius=Math.max(18, 90-age*0.35);
      if(dist>radius){ cmd(p,"effect @s wither 2 1"); if(tick%100===0) tell(p,"§cBorder closing in! Get to the center!"); }
    }
    updateHoloBoard();
    if(cfg.sidebarEnabled!==false){ const d=loadData(p); if(d.settings.sidebar) sbSet(p,d); }
    { const dd=loadData(p); const inPlay=inMatch.has(p.name)||inFFA.has(p.name);
      { try{ const cfgNow=adminConfig(); const loc2=p.location;
          const onPad=cfgNow.snowZone&&!inMatch.has(p.name)&&!inFFA.has(p.name)&&!inPvB.has(p.name)&&loc2.x>=SNOW_PAD.x1&&loc2.x<=SNOW_PAD.x2&&loc2.z>=SNOW_PAD.z1&&loc2.z<=SNOW_PAD.z2&&loc2.y>=SNOW_PAD.y&&loc2.y<SNOW_PAD.y+8;
          if(onPad&&!snowPadPlayers.has(p.name)){ snowPadPlayers.add(p.name); try{ p.setGameMode(GameMode.survival); }catch(e){} cmd(p,"give @s minecraft:snow_block 64"); cmd(p,"give @s minecraft:pumpkin 1"); cmd(p,"give @s minecraft:carrot 1"); tell(p,"§6\u26c4 Snowman Zone! §fBuild your snowman \u2014 step off the pad when done."); snd(p,"note.pling"); }
          else if(!onPad&&snowPadPlayers.has(p.name)){ snowPadPlayers.delete(p.name); try{ p.setGameMode(GameMode.adventure); }catch(e){} }
        }catch(e){} }
      if(inPlay&&dd.aura&&dd.aura!=="none"&&stg(p).particles!==false){ const l=p.location; burstAt(p.dimension,{x:l.x,y:l.y+1,z:l.z},dd.aura); }
      if(inPlay&&dd.trail&&hasLT3d(dd)&&stg(p).particles!==false){ const v=safe(()=>p.getVelocity()); if(v){ const sp=Math.sqrt(v.x*v.x+v.z*v.z); if(sp>0.12){ const l=p.location; burstAt(p.dimension,{x:l.x,y:l.y+0.3,z:l.z},"snow"); } } }
      // 🎵 Lobby song loop — playlist loops in the lobby for everyone (per-player, respects the Sounds setting)
      const inLobby=!inMatch.has(p.name)&&!inFFA.has(p.name)&&!inPvB.has(p.name);
      if(inLobby){
        const st=aiwfcNext.get(p.name);
        if(!st) lobbySongPlay(p,false);
        else if(tick>=st.tick) lobbySongPlay(p,true); // next song in the loop
      } else if(aiwfcNext.has(p.name)){ lobbySongStop(p); }
      if(musicOn.has(p.name)&&!inPlay&&!inLobby&&tick%80===0){ snd(p,["note.pling","note.harp","note.bell"][Math.floor(Math.random()*3)]); }
    }
    // anti-cheat lite (light): pearl-spam flag
    if(cfg.ac_pearl && tick%20===0){
      const inv=safe(()=>p.getComponent("inventory").container);
      if(inv){ let pearls=0; for(let i=0;i<36;i++){ const it=safe(()=>inv.getItem(i)); if(it&&it.typeId==="minecraft:ender_pearl") pearls+=it.amount; }
        if(pearls>256 && inMatch.has(p.name)) world.sendMessage(PREFIX+`§c[Anti-cheat] ${p.name} has ${pearls} pearls in match — possible pearl-spam/dupe.`); }
    }
  }
}, 20);

// Auto-build lobby + arenas on first start (all hosts: World, Realm, Dedicated).
// Ticking areas keep lobby/arenas loaded; keepInventory keeps kits on death (PvP standard).
let _spAutoBuilt = false;
function spBuildNow(){
  try {
    const spots=[LOBBY_SPOT, ...ARENAS.map(a=>ARENA_SPOTS[a])];
    spots.forEach((s,i)=>dimCmd(`tickingarea add ${s.x-80} ${Math.max(0,s.y-10)} ${s.z-80} ${s.x+80} ${s.y+40} ${s.z+80} sodium_${i}`));
    dimCmd("gamerule keepInventory true");
    if (!world.getDynamicProperty("sp_built")) {
      buildLobby();
      for (const a of ARENAS) buildArena(a);
      world.setDynamicProperty("sp_built", "1");
      world.sendMessage(PREFIX+"§6§lLobby + arenas built! §fWelcome to §lSodiumPvP§r§f \u2014 duels are hotbar slots 1-3. Merry Christmas! \ud83c\udf84");
    }
    if(!world.getDynamicProperty("sp_addons_v2")){
      try{ buildLobbyAddons(); }catch(e){}
      try{ const dim2=world.getDimension("overworld");
        const g1=dim2.spawnEntity("minecraft:snow_golem",{x:-43,y:73,z:-13}); g1.nameTag="⛷ Parkour — jump to the gold!";
        const g2=dim2.spawnEntity("minecraft:snow_golem",{x:38,y:73,z:4}); g2.nameTag="🏹 Bow Range — aim east!";
      }catch(e){}
      world.setDynamicProperty("sp_addons_v2","1");
    }
    if(!world.getDynamicProperty("sp_panels_v3")){
      try{ buildUiPanels(); }catch(e){}
      world.setDynamicProperty("sp_panels_v3","1");
      world.setDynamicProperty("sp_panels_v1","1");
    }
    if(!world.getDynamicProperty("sp_npcs")){
      world.setDynamicProperty("sp_npcs","1");
      const dim=world.getDimension("overworld");
      safe(()=>{ const g=dim.spawnEntity("minecraft:snow_golem",{x:LOBBY_SPOT.x+6,y:LOBBY_SPOT.y+1,z:LOBBY_SPOT.z-4}); g.nameTag="⛄ Build-the-Snowman"; });
      ["§6🥇 Monthly #1","§e🥈 Monthly #2","§c🥉 Monthly #3"].forEach((label,i)=>{
        safe(()=>{ const v=dim.spawnEntity("minecraft:villager_v2",{x:LOBBY_SPOT.x-6+i*2,y:LOBBY_SPOT.y+1,z:LOBBY_SPOT.z-8}); v.nameTag=label; });
      });
    }
  } catch (e) { console.warn("[SodiumPvP-BE] auto-build error: "+(e&&e.message||e)+"; will retry."); }
}
system.runInterval(() => {
  if (_spAutoBuilt) return;
  _spAutoBuilt = true;
  try{ const spots=[LOBBY_SPOT, ...ARENAS.map(a=>ARENA_SPOTS[a])];
    spots.forEach((s,i)=>dimCmd(`tickingarea add ${s.x-80} ${Math.max(0,s.y-10)} ${s.z-80} ${s.x+80} ${s.y+40} ${s.z+80} sodium_${i}`));
  }catch(e){}
  system.runTimeout(()=>spBuildNow(), 120);
  system.runInterval(()=>{ if(!_spAutoBuilt) return; if(!world.getDynamicProperty("sp_built")) spBuildNow(); }, 200);
}, 40);

console.warn("[SodiumPvP-BE] Loaded. Hotbar-item menus active. Staff: /sodium:admin (fallback !sodium)");
