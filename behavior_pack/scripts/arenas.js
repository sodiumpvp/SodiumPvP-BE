// SodiumPvP-BE world builder. Admin builds once via !sodium Admin UI. Christmas theme everywhere.
import { world } from "@minecraft/server";
function dc(c){ try{ world.getDimension("overworld").runCommand(c); }catch(e){} }
function fill(x1,y1,z1,x2,y2,z2,b){ dc(`fill ${x1} ${y1} ${z1} ${x2} ${y2} ${z2} ${b}`); }
function setb(x,y,z,b){ dc(`setblock ${x} ${y} ${z} ${b}`); }
export const LOBBY_SPOT={x:0,y:72,z:8};
export const SNOW_PAD={x1:-36,x2:-21,z1:20,z2:35,y:72}; // Build-the-Snowman building zone (south-west lobby)
// 🎄 Lobby Activities (added without version bump): Parkour course (west, over the rink) + Bow Target Range (east).
export const PARKOUR_STEPS=[{x:-40,y:74,z:-12},{x:-36,y:75,z:-7},{x:-32,y:76,z:-2},{x:-28,y:77,z:3},{x:-32,y:79,z:8},{x:-36,y:80,z:3},{x:-40,y:81,z:-2},{x:-36,y:83,z:-7},{x:-32,y:84,z:-12}];
export const PARKOUR_START={x:-40,y:75,z:-12};
export const BOW_SPOT={x:40,y:73,z:-2};
export function buildLobbyAddons(){
  // ---- Parkour: floating packed-ice platforms zig-zagging west, gold finish ----
  for(const st of PARKOUR_STEPS){
    const fin = st===PARKOUR_STEPS[PARKOUR_STEPS.length-1];
    fill(st.x-1,st.y,st.z-1, st.x+1,st.y,st.z+1, fin?"minecraft:gold_block":"minecraft:packed_ice");
    fill(st.x,st.y-1,st.z, st.x,st.y-1,st.z, "minecraft:candy_cane_block");
    for(let y=72;y<st.y;y++) setb(st.x,y,st.z,"minecraft:packed_ice");
    if(fin){ for(const dx of [-2,2]) for(const dz of [-2,2]) setb(st.x+dx,st.y,st.z+dz,"minecraft:red_concrete"); }
    else setb(st.x+2,st.y,st.z,"minecraft:red_concrete");
  }
  // ---- Bow Target Range: firing platform east, target wall with rings ----
  fill(36,72,-6, 44,72,2, "minecraft:packed_ice");
  fill(45,72,-3, 50,72,-1, "minecraft:red_concrete"); // lane marking
  for(const [cx,cz] of [[36,-6],[36,2],[44,-6],[44,2]]){ for(let y=73;y<=77;y++) setb(cx,y,cz,"minecraft:candy_cane_block"); setb(cx,78,cz,"minecraft:ornament_block"); }
  fill(52,72,-10, 52,80,6, "minecraft:white_concrete"); // back wall
  const ring=(cy,cz,r,mat)=>{ for(let dy=-r;dy<=r;dy++) for(let dz=-r;dz<=r;dz++){ const d=Math.round(Math.hypot(dy,dz)); if(d===r) setb(52,cy+dy,cz+dz,mat); } };
  ring(76,-2,3,"minecraft:white_concrete"); ring(76,-2,2,"minecraft:red_concrete"); setb(52,76,-2,"minecraft:gold_block"); // bullseye = 3 pts
  ring(75,-7,2,"minecraft:red_concrete"); setb(52,75,-7,"minecraft:gold_block"); // side = 2 pts
  ring(75,3,2,"minecraft:red_concrete"); setb(52,75,3,"minecraft:gold_block");   // side = 2 pts
  fill(51,73,-3, 51,73,-1, "minecraft:oak_planks"); // target shelves (stands sit at y=74)
  fill(51,73,-8, 51,73,-6, "minecraft:oak_planks");
  fill(51,73,2, 51,73,4, "minecraft:oak_planks");
  buildUiPanels();
}
// 🎄 v1.1.0 CUSTOM UI REBUILD: in-world Menu Wall north of lobby spawn. 10 textured panels (6x4.5 blocks),
// 5 per row x 2 rows at z=-14, facing spawn (+z). Clicking a panel opens the same menu as its hotbar item
// (wired in main.js via playerInteractWithEntity). Wall: gingerbread backing, candy pillars, garland top.
export const UI_PANEL_KEYS=["unranked","ranked","ffa","pvb","rankings","settings","layouts","party","music","admin"];
export const UI_WALL_Z=-14;
export function buildUiPanels(){
  const dim=world.getDimension("overworld");
  // backing wall + frame
  fill(-22,72,-16, 22,82,-16, "minecraft:gingerbread_block");
  fill(-22,72,-15, 22,72,-15, "minecraft:candy_cane_block");
  fill(-22,82,-15, 22,82,-15, "minecraft:candy_cane_block");
  fill(-22,77,-15, 22,77,-15, "minecraft:candy_cane_block");
  for(const px of [-22,-11,0,11,22]){ fill(px,72,-15, px,82,-15, "minecraft:candy_cane_pole"); }
  for(let x=-21;x<=21;x+=2){ setb(x,83,-15,"minecraft:holiday_light"); }
  fill(-22,71,-14, 22,71,-14, "minecraft:snow_block");
  // clear old panels then spawn fresh
  for(const k of UI_PANEL_KEYS.concat(["scoreboard","scoreboard2"])){ try{ for(const e of dim.getEntities({type:`sodium:ui_panel_${k}`})) e.remove(); }catch(e){} }
  try{ for(const e of dim.getEntities({type:"sodium:holo_text"})) e.remove(); }catch(e){}
  // 🎄 custom UI scoreboard board east of the Menu Wall: backing + 2 stacked panels (title + live hologram lines)
  fill(24,72,-16, 34,82,-16, "minecraft:gingerbread_block");
  fill(24,72,-15, 34,72,-15, "minecraft:candy_cane_block");
  fill(24,82,-15, 34,82,-15, "minecraft:candy_cane_block");
  fill(24,77,-15, 34,77,-15, "minecraft:candy_cane_block");
  fill(34,72,-15, 34,82,-15, "minecraft:candy_cane_pole");
  fill(24,71,-14, 34,71,-14, "minecraft:snow_block");
  for(let x=25;x<=33;x+=2){ setb(x,83,-15,"minecraft:holiday_light"); }
  try{ dim.spawnEntity("sodium:ui_panel_scoreboard",{x:29,y:77.2,z:UI_WALL_Z},{}); }catch(e){}
  try{ dim.spawnEntity("sodium:ui_panel_scoreboard2",{x:29,y:72.2,z:UI_WALL_Z},{}); }catch(e){}
  const xs=[-16,-8,0,8,16];
  UI_PANEL_KEYS.forEach((k,i)=>{
    const row = i<5 ? 0 : 1, col = i%5;
    const y = row===1 ? 77.2 : 72.2; // entity origin = bottom center of panel
    try{ dim.spawnEntity(`sodium:ui_panel_${k}`, {x:xs[col], y:y, z:UI_WALL_Z}, {}); }catch(e){}
  });
}
// Arena anchor points (well away from lobby island). a/b = team spawns; x/z/y = arena center reference.
export const ARENA_SPOTS={
 "Frostbite Peaks":{x:600,y:70,z:0, a:{x:585,y:72,z:0}, b:{x:615,y:72,z:0}},
 "Candyland":{x:800,y:70,z:0, a:{x:785,y:72,z:0}, b:{x:815,y:72,z:0}},
 "Gingerbread Village":{x:1000,y:70,z:0, a:{x:985,y:72,z:0}, b:{x:1015,y:72,z:0}},
 "North Pole":{x:1200,y:70,z:0, a:{x:1200,y:72,z:0}, b:{x:1200,y:72,z:0}}
};
// 5x7 pixel font for the floating logo (letters needed for SODIUMPVP)
const FONT={
S:["01110","10001","10000","01110","00001","10001","01110"],
O:["01110","10001","10001","10001","10001","10001","01110"],
D:["11110","10001","10001","10001","10001","10001","11110"],
I:["01110","00100","00100","00100","00100","00100","01110"],
U:["10001","10001","10001","10001","10001","10001","01110"],
M:["10001","11011","10101","10101","10001","10001","10001"],
P:["11110","10001","10001","11110","10000","10000","10000"],
V:["10001","10001","10001","10001","10001","01010","00100"]
};
function buildLogo(cx,cy,cz,scale,material,depth){
  const word="SODIUMPVP"; const cw=6*scale;
  const totalW=word.length*cw;
  let x=cx-(totalW>>1);
  for(const ch of word){
    const g=FONT[ch]; if(!g){ x+=cw; continue; }
    for(let r=0;r<7;r++) for(let c=0;c<5;c++){
      if(g[r][c]!=="1") continue;
      for(let sx=0;sx<scale;sx++) for(let sy=0;sy<scale;sy++) for(let dz=0;dz<depth;dz++){
        const bx=x+c*scale+sx, by=cy-r*scale-sy, bz=cz+dz;
        setb(bx,by,bz, bx===x+c*scale||sy===0||r===0?"minecraft:glowstone":material);
      }
    }
    // snow cap on top of each letter column
    for(let c=0;c<5;c++){ let topY=cy+1; for(let r=0;r<7;r++){ if(g[r][c]==="1"){ topY=cy-r*scale+1; break; } }
      setb(x+c*scale,topY,cz,"minecraft:snow_block"); }
    x+=cw;
  }
  // candy-cane underline
  for(let ux=cx-(totalW>>1); ux<cx+(totalW>>1); ux+=2) setb(ux,cy-8*scale,cz, ((ux>>1)%2===0)?"sodium:candy_cane_pole":"minecraft:red_concrete");
  // wreath O: spruce ring accent is intrinsic; add ornaments under letters
  for(let ox=cx-(totalW>>1); ox<cx+(totalW>>1); ox+=12){ setb(ox,cy-10*scale,cz,"sodium:ornament_block"); setb(ox,cy-9*scale,cz,"minecraft:chain"); }
}
export function buildLobby(){
  dc("gamemode adventure @a");
  // Floating island: layered discs (approx with boxes)
  const layers=[[70,68,"minecraft:stone"],[66,69,"minecraft:dirt"],[62,70,"minecraft:snow_block"],[58,71,"minecraft:snow_block"]];
  for(const [r,y,b] of layers) fill(-r,y,-r,r,y,r,b);
  // plaza
  fill(-14,72,-14,14,72,14,"minecraft:snow_block");
  fill(-8,73,-8,8,73,8,"minecraft:packed_ice");
  // entrance arch (south, +z)
  for(const x of [-6,6]) fill(x,73,16,x,78,16,"sodium:gingerbread_block");
  fill(-6,79,16,6,79,16,"sodium:candy_cane_block");
  fill(-6,80,16,6,80,16,"sodium:snow_cap");
  // giant tree (north-west of plaza)
  const tx=-26,tz=-30;
  fill(tx-1,72,tz-1,tx+1,82,tz+1,"minecraft:spruce_log");
  for(let y=78;y<=92;y+=3){ const r=Math.max(2, 10-(y-78)); fill(tx-r,y,tz-r,tx+r,y,tz+r,"minecraft:spruce_leaves"); }
  setb(tx,96,tz,"sodium:ornament_block"); setb(tx,97,tz,"minecraft:gold_block");
  // garland rings + ornaments
  for(let a=0;a<12;a++){ const ang=a*Math.PI/6; const gx=tx+Math.round(Math.cos(ang)*7), gz=tz+Math.round(Math.sin(ang)*7);
    setb(gx,86,gz,"sodium:holiday_light"); setb(gx,90,gz,"sodium:ornament_block"); }
  // Christmas market row (east): stalls = gingerbread posts + striped trim + counter
  for(let i=0;i<5;i++){ const sx=24, sz=-24+i*12;
    fill(sx,72,sz-3,sx,75,sz-3,"sodium:gingerbread_block"); fill(sx,72,sz+3,sx,75,sz+3,"sodium:gingerbread_block");
    fill(sx,76,sz-4,sx,76,sz+4,"sodium:market_stall_trim"); fill(sx,77,sz-4,sx,77,sz+4,"sodium:snow_cap");
    fill(sx,72,sz-2,sx+2,73,sz+2,"minecraft:oak_planks"); setb(sx,74,sz,"sodium:present_small"); }
  // ice rink (west)
  fill(-44,72,-14,-24,72,10,"minecraft:packed_ice");
  fill(-44,73,-14,-24,73,-14,"sodium:ice_sculpture"); fill(-44,73,10,-24,73,10,"sodium:ice_sculpture");
  // Santa's cabin (south-east)
  fill(26,72,24,38,77,34,"sodium:gingerbread_block"); fill(25,78,23,39,78,35,"sodium:snow_cap");
  fill(26,72,34,28,74,34,"minecraft:dark_oak_door"); fill(32,74,34,34,75,34,"sodium:frosted_glass");
  // candy pillars around plaza
  for(const [px,pz] of [[-16,-16],[16,-16],[-16,16],[16,16],[0,-20],[0,20],[-20,0],[20,0]]){
    fill(px,72,pz,px,80,pz,"sodium:candy_cane_pole"); setb(px,81,pz,"sodium:ornament_block"); setb(px,82,pz,"sodium:snow_cap"); }
  // lampposts + presents
  for(const [lx,lz] of [[-10,-10],[10,-10],[-10,10],[10,10],[-34,18],[34,-34]]){ fill(lx,72,lz,lx,76,lz,"sodium:lamppost"); setb(lx,77,lz,"minecraft:glowstone"); }
  for(const [px,pz] of [[-12,14],[12,-14],[-18,-6],[18,6],[30,18],[-30,-22]]) setb(px,72,pz,"sodium:present_block");
  // frozen fountain (center-north plaza edge)
  fill(-3,72,-18,3,72,-12,"minecraft:packed_ice"); fill(-2,73,-17,2,74,-13,"sodium:ice_sculpture"); setb(0,75,-15,"sodium:icicle_block");
  // spruce forest edge
  for(let i=0;i<24;i++){ const ang=i*Math.PI/12; const fx=Math.round(Math.cos(ang)*50), fz=Math.round(Math.sin(ang)*50);
    fill(fx,72,fz,fx,76,fz,"minecraft:spruce_log"); fill(fx-2,76,fz-2,fx+2,78,fz+2,"minecraft:spruce_leaves"); setb(fx,79,fz,"minecraft:snow_block"); }
  // clouds ring
  for(let i=0;i<16;i++){ const ang=i*Math.PI/8; const cx2=Math.round(Math.cos(ang)*68), cz2=Math.round(Math.sin(ang)*68);
    fill(cx2-3,86,cz2-2,cx2+3,86,cz2+2,"minecraft:white_concrete"); }
  // ⛄ Build-the-Snowman building pad (south-west): Survival + snow blocks when the Admin toggle is ON
  fill(SNOW_PAD.x1,72,SNOW_PAD.z1,SNOW_PAD.x2,72,SNOW_PAD.z2,"minecraft:snow_block");
  for(let x=SNOW_PAD.x1;x<=SNOW_PAD.x2;x++){ setb(x,72,SNOW_PAD.z1,"sodium:candy_cane_block"); setb(x,72,SNOW_PAD.z2,"sodium:candy_cane_block"); }
  for(let z=SNOW_PAD.z1;z<=SNOW_PAD.z2;z++){ setb(SNOW_PAD.x1,72,z,"sodium:candy_cane_block"); setb(SNOW_PAD.x2,72,z,"sodium:candy_cane_block"); }
  for(const [cx,cz] of [[SNOW_PAD.x1,SNOW_PAD.z1],[SNOW_PAD.x2,SNOW_PAD.z1],[SNOW_PAD.x1,SNOW_PAD.z2],[SNOW_PAD.x2,SNOW_PAD.z2]]){ fill(cx,73,cz,cx,76,cz,"sodium:candy_cane_pole"); setb(cx,77,cz,"sodium:ornament_block"); }
  // floating SODIUMPVP logo in the air above the plaza
  buildLogo(0,118,0,1,"minecraft:packed_ice",2);
  buildLobbyAddons();
  dc("setworldspawn 0 72 8");
  dc("tellraw @a {\"rawtext\":[{\"text\":\"§6❄ SodiumPvP Lobby built! Merry Christmas!\"}]}");
}
function flatArena(s,themeBlock,accent){
  const {x,y,z}=s;
  fill(x-35,y-2,z-35,x+35,y-2,z+35,"minecraft:stone");
  fill(x-35,y-1,z-35,x+35,y-1,z+35,"minecraft:snow_block");
  fill(x-35,y,z-35,x+35,y,z+35,themeBlock);
  // border walls
  fill(x-36,y,z-36,x-36,y+4,z+36,accent); fill(x+36,y,z-36,x+36,y+4,z+36,accent);
  fill(x-36,y,z-36,x+36,y+4,z-36,accent); fill(x-36,y,z+36,x+36,y+4,z+36,accent);
  // centerpiece + cover blocks
  fill(x-8,y+1,z-8,x+8,y+1,z+8,accent); setb(x,y+2,z,"sodium:ornament_block");
  for(const [ox,oz,h] of [[-18,-12,5],[18,-12,5],[-18,12,5],[18,12,5],[0,-20,7],[0,20,7],[-20,0,6],[20,0,6]]){
    fill(x+ox,y+1,z+oz,x+ox,y+h,z+oz,themeBlock); setb(x+ox,y+h+1,z+oz,"sodium:snow_cap"); }
}
export function buildArena(name){
  const s=ARENA_SPOTS[name]; if(!s) return;
  if(name==="Frostbite Peaks"){
    flatArena(s,"minecraft:packed_ice","minecraft:blue_ice");
    // ice bridges over a gorge cut
    fill(s.x-20,s.y+3,s.z,s.x+20,s.y+3,s.z,"minecraft:blue_ice");
    fill(s.x-6,s.y+1,s.z-18,s.x+6,s.y+1,s.z+18,"minecraft:snow_block");
  } else if(name==="Candyland"){
    flatArena(s,"minecraft:white_concrete","sodium:candy_cane_block");
    for(const [ox,oz] of [[-24,-24],[24,-24],[-24,24],[24,24],[0,-28],[0,28]]){
      fill(s.x+ox,s.y+1,s.z+oz,s.x+ox,s.y+8,s.z+oz,"sodium:candy_cane_pole"); setb(s.x+ox,s.y+9,s.z+oz,"sodium:ornament_block"); }
  } else if(name==="Gingerbread Village"){
    flatArena(s,"sodium:gingerbread_block","minecraft:oak_planks");
    // rooftop platforms
    for(const [ox,oz] of [[-16,-14],[16,-14],[-16,14],[16,14]]){
      fill(s.x+ox-5,s.y+1,s.z+oz-5,s.x+ox+5,s.y+5,s.z+oz+5,"sodium:gingerbread_block");
      fill(s.x+ox-6,s.y+6,s.z+oz-6,s.x+ox+6,s.y+6,s.z+oz+6,"sodium:snow_cap"); }
  } else { // North Pole FFA/BR
    flatArena(s,"minecraft:snow_block","minecraft:spruce_leaves");
    fill(s.x-20,s.y+1,s.z+14,s.x+20,s.y+1,s.z+24,"minecraft:packed_ice"); // frozen lake
    for(let i=0;i<14;i++){ const px=s.x-30+((i*13)%60), pz=s.z-30+((i*17)%60);
      fill(px,s.y+1,pz,px,s.y+4,pz,"minecraft:spruce_log"); setb(px,s.y+5,pz,"minecraft:snow_block"); }
    for(const [ox,oz] of [[-26,-26],[26,-26],[-26,26],[26,26]]) setb(s.x+ox,s.y+1,s.z+oz,"sodium:present_block");
  }
  dc(`tellraw @a {"rawtext":[{"text":"§6❄ Arena built: ${name}"}]}`);
}
