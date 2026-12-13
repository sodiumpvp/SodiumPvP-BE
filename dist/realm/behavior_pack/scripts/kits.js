// SodiumPvP-BE kit definitions. Contents locked from KITS-AND-ZEN.md (user screenshots + PvP Club templates).
// Entry: {id,count,ench:{type:level}} | {pot:'strong_healing',count} splash potions | {cat:'weapon'|'pearl'|'food'|'pot'|'other'}
// armor: 'diamond'|'netherite'  armorEnch: prot level (4) / 'uhc' special. offhand: entry.
const P4={Protection:4,Unbreaking:3}, P4F={Protection:4,Unbreaking:3,"Feather Falling":4};
export const KITS={
"Sword":{armor:"diamond",armorEnch:P4,items:[{id:"minecraft:diamond_sword",cat:"weapon",ench:{Sharpness:5}}]},
"Pot":{armor:"diamond",armorEnch:P4,items:[
 {id:"minecraft:diamond_sword",cat:"weapon",ench:{Sharpness:5,"Sweeping Edge":3,Unbreaking:3}},
 {pot:"strong_healing",count:18},{pot:"strong_swiftness",count:3},{pot:"strong_strength",count:3},{pot:"regeneration",count:3},
 {id:"minecraft:ender_pearl",count:16,cat:"pearl"},{id:"minecraft:golden_apple",count:64,cat:"food"},{id:"minecraft:cooked_beef",count:64,cat:"food"}]},
"DiaPot":{armor:"diamond",armorEnch:P4,items:[
 {id:"minecraft:diamond_sword",cat:"weapon",ench:{Sharpness:5,"Sweeping Edge":3,Unbreaking:3}},
 {pot:"strong_healing",count:18},{pot:"strong_swiftness",count:3},{pot:"strong_strength",count:3},{pot:"regeneration",count:3},
 {id:"minecraft:ender_pearl",count:16,cat:"pearl"},{id:"minecraft:cooked_beef",count:128,cat:"food"}]},
"NethPot":{armor:"netherite",armorEnch:P4,items:[
 {id:"minecraft:netherite_sword",cat:"weapon",ench:{Sharpness:5,"Sweeping Edge":3,Unbreaking:3}},
 {pot:"strong_healing",count:18},{pot:"strong_swiftness",count:11},{pot:"strong_strength",count:11},
 {id:"minecraft:ender_pearl",count:16,cat:"pearl"},{id:"minecraft:golden_apple",count:64,cat:"food"}],offhand:{id:"minecraft:totem_of_undying"}},
"Axe":{armor:"netherite",armorEnch:P4,items:[
 {id:"minecraft:netherite_axe",cat:"weapon",ench:{Sharpness:5,Unbreaking:3}},
 {id:"minecraft:netherite_sword",ench:{Sharpness:5}},
 {id:"minecraft:ender_pearl",count:16,cat:"pearl"},{id:"minecraft:golden_apple",count:64,cat:"food"},
 {id:"minecraft:shield",ench:{Unbreaking:3,Mending:1}}],offhand:{id:"minecraft:shield",ench:{Unbreaking:3,Mending:1}}},
"Mace":{armor:"netherite",armorEnch:P4F,offhand:{id:"minecraft:shield",ench:{Unbreaking:3,Mending:1}},items:[
 {id:"minecraft:netherite_sword",cat:"weapon",ench:{Sharpness:5}},
 {id:"minecraft:netherite_axe",ench:{Sharpness:5}},
 {id:"minecraft:mace",ench:{Breach:4}},
 {id:"minecraft:mace",ench:{"Wind Burst":1,Density:5}},
 {id:"minecraft:ender_pearl",count:48,cat:"pearl"},{id:"minecraft:golden_apple",count:128,cat:"food"},
 {id:"minecraft:wind_charge",count:128},{id:"minecraft:elytra"},{id:"minecraft:totem_of_undying",count:2},
 {pot:"strong_strength",count:11},{pot:"strong_swiftness",count:10},{id:"minecraft:shulker_box"}]},
"UHC":{armor:"diamond",armorEnch:{Protection:3},offhand:{id:"minecraft:shield"},items:[
 {id:"minecraft:diamond_sword",cat:"weapon",ench:{Sharpness:3}},
 {id:"minecraft:diamond_axe",ench:{Efficiency:3}},
 {id:"minecraft:bow",ench:{Power:1}},{id:"minecraft:crossbow",count:2,ench:{"Piercing":1}},
 {id:"minecraft:arrow",count:16},{id:"minecraft:golden_apple",count:14,cat:"food"},
 {id:"minecraft:water_bucket",count:4},{id:"minecraft:lava_bucket",count:1},
 {id:"minecraft:cobblestone",count:128},{id:"minecraft:oak_planks",count:128},
 {id:"minecraft:cobweb",count:8},{id:"minecraft:diamond_pickaxe",ench:{Efficiency:3}},
 {id:"minecraft:player_head",count:2}]},
"DiaSMP":{armor:"diamond",armorEnch:{Protection:4,Unbreaking:3,Mending:1},offhand:{id:"minecraft:shield",ench:{Unbreaking:3,Mending:1}},items:[
 {id:"minecraft:diamond_sword",cat:"weapon",ench:{Sharpness:5,"Fire Aspect":2}},
 {id:"minecraft:diamond_axe",ench:{Sharpness:5}},{id:"minecraft:diamond_pickaxe",ench:{Efficiency:4,Unbreaking:3}},
 {pot:"strong_strength",count:18},
 {id:"minecraft:golden_carrot",count:128,cat:"food"},{id:"minecraft:ender_pearl",count:80,cat:"pearl"},
 {id:"minecraft:white_wool",count:128},{id:"minecraft:golden_apple",count:128,cat:"food"},
 {id:"minecraft:water_bucket"},{id:"minecraft:bucket",count:16},{id:"minecraft:totem_of_undying",count:2}]},
"MoneySMP":{armor:"diamond",armorEnch:{Protection:4,Unbreaking:3,Mending:1},offhand:{id:"minecraft:shield",ench:{Unbreaking:3,Mending:1}},items:[
 {id:"minecraft:diamond_sword",cat:"weapon",ench:{Sharpness:5}},
 {id:"minecraft:diamond_pickaxe",ench:{Efficiency:4}},
 {pot:"healing",count:23},{id:"minecraft:bucket",count:3},{id:"minecraft:oak_planks",count:256},
 {id:"minecraft:golden_apple",count:128,cat:"food"},{id:"minecraft:enchanted_book",count:1}]},
"Spear Mace":{armor:"netherite",armorEnch:P4,offhand:{id:"minecraft:shield"},items:[
 {id:"minecraft:netherite_sword",cat:"weapon"},{id:"minecraft:mace",count:2},{id:"minecraft:trident",count:2},
 {id:"minecraft:netherite_pickaxe",count:2},{id:"minecraft:netherite_axe"},
 {id:"minecraft:ender_pearl",count:64,cat:"pearl"},{id:"minecraft:golden_apple",count:128,cat:"food"},
 {id:"minecraft:wind_charge",count:192},{id:"minecraft:arrow",count:64},{id:"minecraft:elytra"},
 {id:"minecraft:totem_of_undying",count:2},{pot:"strong_strength",count:9},{pot:"strong_swiftness",count:6}]},
"Crystal PvP":{armor:"netherite",armorEnch:P4,offhand:{id:"minecraft:totem_of_undying"},items:[
 {id:"minecraft:netherite_sword",cat:"weapon"},{id:"minecraft:trident"},
 {id:"minecraft:netherite_pickaxe",count:3},{id:"minecraft:netherite_axe"},
 {id:"minecraft:obsidian",count:384},{id:"minecraft:ender_pearl",count:64,cat:"pearl"},
 {id:"minecraft:golden_apple",count:192,cat:"food"},{id:"minecraft:enchanted_golden_apple",count:3},
 {id:"minecraft:totem_of_undying",count:10},{id:"minecraft:arrow",count:64},{id:"minecraft:spectral_arrow",count:64},
 {id:"minecraft:respawn_anchor",count:128}]},
"Cart":{armor:"netherite",armorEnch:P4,offhand:{id:"minecraft:totem_of_undying"},items:[
 {id:"minecraft:netherite_sword",cat:"weapon"},{id:"minecraft:netherite_axe"},
 {id:"minecraft:tnt",count:384},{id:"minecraft:golden_apple",count:192,cat:"food"},
 {id:"minecraft:cobweb",count:64},{id:"minecraft:bow"},{id:"minecraft:ender_pearl",count:16,cat:"pearl"},
 {id:"minecraft:ladder",count:64},{id:"minecraft:flint_and_steel"},{id:"minecraft:water_bucket"},
 {id:"minecraft:bucket"},{id:"minecraft:totem_of_undying",count:10},{id:"minecraft:red_shulker_box",count:2},
 {pot:"healing",count:9}]}
};
export const KIT_NAMES=Object.keys(KITS);
export const ARENAS=["Frostbite Peaks","Candyland","Gingerbread Village","North Pole"];
export const TIERS=["LT5","HT5","LT4","HT4","LT3","HT3","LT2","HT2","LT1","HT1"];
export function tierForPoints(p){ if(p>=900)return"HT1"; if(p>=700)return"LT1"; if(p>=520)return"HT2"; if(p>=380)return"LT2"; if(p>=270)return"HT3"; if(p>=180)return"LT3"; if(p>=120)return"HT4"; if(p>=70)return"LT4"; if(p>=30)return"HT5"; return"LT5"; }
