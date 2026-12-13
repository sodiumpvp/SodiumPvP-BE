# SodiumPvP — Kit Contents (researched) + ZenPvP Compatibility

> **THEME RULE (per user, locked): EVERYTHING is Christmas-themed** — lobby,
> arenas, floating logo, UI/menus, hotbar items, pause menu, decor blocks,
> textures, sounds/feedback where applicable. Snowy base + candy-cane /
> Christmas accessories. No non-Christmas assets anywhere.


> Planning spec only. Nothing is coded until the user says "start coding".
> Sources: mctiers.net kit list, subtiers.net kit list, and PvP Club's editor
> templates from github.com/tanu-1111/PvPClub-KitEditor (Sword/Pot/Axe/Mace/
> SMP/UHC/NetheriteOp/Vanilla GUI files). Subtier counts below are our spec
> mirroring each gamemode's defining mechanic — exact counts can be tuned in
> Edit Kit Layouts. Enchants marked * are Java-only names; Bedrock equivalents
> are used where Bedrock has no exact match (see Bedrock notes).

**Target Minecraft version: 26.70** (manifests/engine versions set to match 26.70 at build time — earlier 1.21 scaffolds are superseded).

## ⚔️ McTier kits (Ranked Queue + Unranked) — Sword is McTier, NOT Subtier

### Sword — CORRECTED (was wrong in mockups)
Pure sword duels. **No potions, no candy/frostbite custom sword.**
- Full diamond armor — Protection IV chest/helmet, III legs/boots, Unbreaking III
- Diamond Sword (Unbreaking III template)
- **That's it. Nothing else.** (Template sets only armor + sword; slot 6 is
  player-saved layout only — no shield/totem/pearls/gapples/food by default.)
- **Saved loadout = slot organization only.** The kit always gives the same
  items; Edit Kit Layouts only changes *where each item sits* in the hotbar/
  inventory (saved per player, per kit), it never adds/removes kit items.

### Pot
- Full diamond Prot IV / Unbreaking III
- Diamond Sword — Sharpness V, Sweeping Edge* III, Unbreaking III
- Splash potions: Healing II ×18, Speed II ×3, Strength II ×3, Regeneration ×3 (editor rows)
- Cooked Beef ×5, player layout

### DiaPot
*(New McTier kit per user: the POT kit with STEAK as food — diamond
version, distinct from NethPot which uses gapples. Counts from the Pot
editor template below; send a DiaPot screenshot to verify exact
steak/potion counts.)*
- Full diamond Prot IV / Unbreaking III
- Diamond Sword — Sharpness V, Sweeping Edge* III, Unbreaking III
- Splash potions: Healing II ×18, Speed II ×3, Strength II ×3,
  Regeneration ×3 (editor rows)
- **Steak (cooked beef) as the food — no golden apples in DiaPot**
- Food contrast (per user): **DiaPot = steak · NethPot = gapples**

### NethPot (Netherite OP)
- Full netherite Prot IV / Unbreaking III / Mending
- Netherite Sword — Sharpness V, Sweeping* III, Unbreaking III
- Splash Healing II ×21, Strength II ×4, Speed II ×4, XP Bottles ×64
- Totem ×1, **Golden Apples ×64 (NethPot = the gapples one — no steak)**, player layout

### MoneySMP
*(Replaces Vanilla. Contents from user's actual MoneySMP kit screenshot.)*
- Full enchanted diamond armor (helmet/chestplate/leggings/boots)
- Enchanted Shield (offhand)
- Hotbar: enchanted Sword, potion, bucket, Oak Planks ×64, potion,
  enchanted Pickaxe, *(slot 7 empty)*, potion, Golden Apples ×64
- Inventory: Oak Planks ×64 ×3, potions ×20 (rows 1-3, same type), buckets
  ×2 more, Enchanted Book ×1, Golden Apples ×64
- Totals: potions ×23, buckets ×3, planks ×4 stacks, gapples ×2 stacks
- *(To-confirm: potion type, bucket contents, exact enchants — icons small.)*
### UHC
*(From user's UHC screenshot — their organized layout. Enchants/counts where
the shot is ambiguous taken from the UHC template, flagged †.)*
- Full enchanted diamond armor (Prot III helm / II rest †), Shield (offhand)
- Diamond Sword (Sharpness III †), Diamond Axe (Efficiency III †)
- Bow (Power I †), Crossbow ×2 enchanted (Piercing I † — template has ×1 †)
- Diamond Pickaxe (Efficiency III †)
- Arrows ~×16 (template ×10 †)
- Golden Apples ×13 + ×1 (template ×8 †)
- Water Buckets ×4, Lava Bucket ×1 † (not visible in shot — may be used up)
- Cobblestone ×64 ×2, Oak Planks ×64 ×2
- Cobweb(s) ×1 stack visible †, Player Heads ×2 † (template — not visible in shot)

### DiaSMP
- Full enchanted diamond armor; Diamond Sword + Diamond Axe + enchanted
Pickaxe; Splash Potions ×18 (orange/strength-type); Golden Carrots ×64 ×2;
Ender Pearls ×16 (hotbar) + ×64; White Wool ×64 ×2;
Golden Apples ×64 ×2 (2 stacks, regular — no enchanted golden apples);
Water Bucket + Empty Buckets ×16; Totem ×1 (hotbar) + ×1
- *(Replaces the netherite SMP kit — user: no netherite SMP. One diamond kit, named DiaSMP, in the McTier list only (subtier copy deleted with the subtier kits). Contents from user screenshot.)*
### Axe
- Full diamond armor, Shield
- Diamond Sword, Diamond Axe, Bow, Crossbow, Arrows ×6, player layout

### Mace
*(User's screenshot was too blurry to read — verified against PvP Club Mace
template defaults, which match the visible dark netherite armor + enchanted
weapon. Send a clearer shot to override any line.)*
- Full netherite Prot IV (boots + Feather Falling IV), Totem ×2
- Hotbar: Netherite Sword (Sharp V), Netherite Axe (Sharp V), Ender Pearls
  ×16, Golden Apples ×64, Wind Charges ×64, Elytra, Mace (Breach IV),
  Mace (Wind Burst I + Density V), Shield (Unbreaking III + Mending)
- Inventory: Wind Charges ×64, Ender Pearls ×16 ×2, Golden Apples ×64,
  Splash Strength II ×11, Splash Speed II ×10, Shulker Box ×1 (pre-filled
  with speed/strength pots)
- Totals: pearls ×48, gapples ×128, wind charges ×128

### Spear Mace
*(From user's Spear Mace screenshot — their organized layout.)*
- Full enchanted netherite armor, Shield (offhand)
- Hotbar: Netherite Sword, Ender Pearls ×16, Golden Apples ×64, Elytra,
  Wind Charges ×64, Mace, Trident (spear), Wind Charges ×64,
  Netherite Pickaxe
- Inventory row 1: Ender Pearls ×16, splash potions ×3/×2/×1, Totem ×2,
  purple stacks ×64 ×3 †, *(empty)*
- Inventory row 2: Ender Pearls ×16, splash potions ×3/×2/×1, Arrows ×64,
  splash potion stacks ×64 ×2 †, Trident (spear), Netherite Pickaxe
- Inventory row 3: Ender Pearls ×16, Golden Apples ×64, splash potions
  ×1/×3, splash potion stacks ×64 ×2 †, Mace, Wind Charges ×64,
  Netherite Axe
- Totals: pearls ×64, gapples ×128, wind charges ×192, totem ×2, mace ×2,
  trident/spear ×2, pickaxe ×2, arrows ×64, elytra ×1
- † Purple ×64 stacks and ×64 potion stacks to-confirm (item identity at
  this resolution)


### Cart
*(Moved up from Subtier (as Minecart) and renamed Cart per user. Contents
from user's Cart screenshot — their organized layout.)*
- Full enchanted netherite armor, Totem (offhand)
- Hotbar: Netherite Sword, Netherite Axe, Golden Apples (×63 shown †),
  Cobweb ×64, TNT ×64, enchanted Bow, *(empty)*, Ender Pearls ×16,
  Ladders ×64
- Inventory rows 1-2 (identical): Totem ×2, TNT ×64 ×4, pink potions ×2 †,
  Totem
- Inventory row 3: Red Shulker Boxes ×2 (filled with TNT minecarts), Flint and Steel, empty bucket,
  Golden Apples ×64 ×2, Water Bucket, pink potion †, Totem
- Totals: TNT ×576 (9 stacks), totems ×10 (incl. offhand), gapples ×~192,
  pearls ×16, cobwebs ×64, ladders ×64, red shulker boxes ×2 (filled with TNT minecarts)
- † Pink potion type and exact gapple/utility counts to-confirm at this
  resolution

### Crystal PvP
*(New kit — from user's screenshot. Placement (McTier list vs replacing a
kit) to-confirm. Note: no end crystals were identifiable in the shot —
respawn-anchor stacks † to-confirm, may be crystals at this resolution.)*
- Full enchanted netherite armor, Totem (offhand)
- Hotbar: Netherite Sword, Enchanted Golden Apple, Obsidian ×64, Trident,
  Obsidian ×64, Respawn Anchor ×64 †, Totem, Golden Apples ×64,
  Ender Pearls ×16
- Inventory row 1: Totem ×2, Obsidian ×64, Totem ×3, Netherite Pickaxe,
  Netherite Axe, Ender Pearls ×16
- Inventory row 2: Enchanted Golden Apples ×2, Obsidian ×64, Totem ×3,
  Netherite Pickaxes ×2 (enchanted), Ender Pearls ×16
- Inventory row 3: Obsidian ×64 ×2, Respawn Anchor ×64 †, Totem,
  Golden Apples ×64 ×2, Arrows ×64, Spectral Arrows ×64, Ender Pearls ×16
- Totals: totems ×10 (+offhand), obsidian ×384, pearls ×64,
  regular gapples ×192, enchanted gapples ×3, respawn anchors ×128 †,
  pickaxes ×3, arrows ×128

Saved loadouts (all kits): a player's layout only organizes slot order — kit contents are always the fixed lists below.

## ❄️ Subtier kits (Unranked only) — defining mechanic per kit
- *(All subtier kits deleted per user 2026-12-12. Cart (formerly Minecart) moved up to McTier and renamed Cart. No subtier kits currently — Subtier ladder exists but is empty until kits are added.)*

## 🤖 Zen's Java PvP — compatibility plan
What ZenPvP is: a **Java-edition PvP server network** (Paper/Bungee-style;
e.g. its message/portal plugins on GitHub). It is not a Bedrock addon.

Compatibility therefore means three layers:
1. **Same gameplay as Zen Java PvP:** kit contents, enchants, cooldowns
   (pearl/gapple/totem), hit mechanics and rules mirrored 1:1 from the kits
   above (these ARE the Java PvP Club/Zen-style kits), so Java and Bedrock
   players fight the same fight.
2. **Bedrock translation:** Java-only enchants/effects mapped to closest
   Bedrock equivalents (e.g. Sweeping Edge* → none/Sweeping in Bedrock where
   available; Wind Burst/Density/Breach exist in modern Bedrock; splash
   potion IDs and Tunnel/… verified per kit at coding time). Anything with
   no Bedrock equivalent gets the nearest item + a note in Settings.
3. **Hosting caveat (decision needed at coding time):** a `.mcaddon` only
   installs on Bedrock (world / BDS / Realm). Java players cannot join a
   Bedrock world. If ZenPvP runs the server, cross-play needs **Geyser +
   Floodgate** on the Java (Paper) server and our gameplay ported as a
   Paper plugin — OR the ZenPvP Java players connect via a proxy to the
   Bedrock host. The World/Realm `.mcaddon` pair stays the Bedrock deliverable;
   we will match Zen's Java kits/rules exactly either way.

## Builds (images in mockups/builds/)
01 Lobby island · 02 Floating logo · 03 Frostbite Peaks · 04 Candyland ·
05 Gingerbread Village · 06 North Pole FFA/BR — concept renders with labels.

## Audit note (2026-12-12)
Sword extras audited against SwordGui.java: template sets ONLY armor (slots 2-5)
+ diamond sword (slot 45). All other McTier kits' extras confirmed as real
template defaults: Axe (shield/bow/crossbow/arrows), Mace (totem/wind charges/
pearls/gapples/elytra/2 maces), DiaSMP (user screenshot: diamond armor/sword/axe, pots, carrots, pearls, wool, 2 stacks gapples, buckets, totem) — netherite SMP template dropped per user,
UHC (heads/gapples/shield/planks/buckets/bow/pickaxe/cobwebs), NethPot (XP
bottles/gapples/totem/pots), Pot (healing/speed/strength/regen pots + beef).
**Spear and Subtier counts remain proposed specs** (no published template) —
to be tuned/confirmed, not sourced.

## ⏸️ Actual Minecraft pause menu (branded)
- Goal: the REAL pause screen (Esc / pause button) restyled as SodiumPvP —
  snowy background, candy-cane accents, SODIUMPVP branding, server name.
- Method: resource-pack UI override of the vanilla pause screen
  (`ui/pause_screen.json` in the RP) — custom textures/layout/title.
- Button labels (per user): Resume -> **"Keep Having fun on SodiumPvP"**;
  Save & Exit / quit -> **"Leave SodiumPvP :)"**. Done via RP language
  overrides for those pause-screen strings (exact keys vary by Bedrock
  version — target version is **Minecraft 26.70**, verified against
  26.70 vanilla files at build time).
- Honest limits (Bedrock): vanilla pause buttons stay functional and
  can't be replaced with scripted SodiumPvP actions inside that screen. Match
  actions (Forfeit etc.) stay on the in-match hotbar item. What we CAN
  fully control: look, title, background, branding art.

## 🧱 Decor blocks (expanded set)
Core (from scaffold): holiday_light (garland/tree glow), present_block,
candy_block (Candyland).
Added per user ("make those great"):
- sodium:candy_cane_pole — striped pole for Candyland + lobby lamps
- sodium:candy_cane_block — red/white striped solid for Candyland builds
- sodium:gingerbread_block — cookie-brown block, Gingerbread Village walls/roofs
- sodium:gingerbread_trim — white icing trim piece for roofs/edges
- sodium:frosted_glass — pale frosted ice-glass for bridges/windows/lanterns
- sodium:ornament_block — glowing bauble block (trees, logo hangings)
- sodium:garland_block — green garland with lights built in (arches, stalls)
- sodium:wreath_block — spruce wreath with berries/bow (logo "O", doors)
- sodium:present_small / sodium:present_large — size variants for piles/tree base
- sodium:ice_sculpture — packed-ice statue block (fountain/figures/pedestals)
- sodium:snow_cap — snow-topped slab/trim for roofs and the floating logo
- sodium:icicle_block — hanging icicle trim under roofs/logo/bridges
- sodium:lamppost — Christmas lamp post (warm glow, plaza/market lighting)
- sodium:market_stall_trim — striped red/white canopy trim for market row
Vanilla blocks (snow, spruce, packed ice, quartz, glass etc.) still used
for bulk terrain/structure; custom set above is accent/detail only.

## 💬 Admin command UI (single command)
- Players use ITEMS ONLY — no player commands.
- One staff command: `/sodium` (permission-tag checked) opens the
  **Admin UI** form — every admin tool lives inside it:
  - Players: freeze/unfreeze, inspect inventory+armor, reset/set rank
    (overall or per-kit), teleport to player/lobby, message player
  - Matches: end match, force-draw, view live matches, cancel queue
  - Kits editor: every kit's armor/weapons/items/counts/enchants,
    food type (steak vs gapples), Pearl/Gapple/Totem cooldowns,
    saved-layout presets — customize EVERYTHING per kit
  - Arenas: rebuild any arena, rotation order, map-vote on/off,
    build lobby, border size/speed (FFA/BR)
  - Queues/Ranked: queue-dodge penalty, tier band matching (±tiers),
    rematch/best-of settings, pause settings (1 per match, 10s)
  - Anti-cheat: toggle each check (reach/pearl-spam/killaura-sus),
    view flags log, auto-freeze on/off, thresholds
  - Server: broadcast message, MOTD, welcome message, scoreboard
    lines on/off, snowfall particles, live config reload (no restart)
  - Data: export/import player stats (backup), wipe a leaderboard
- Chat fallback `!sodium` opens the same UI if custom commands are
  unavailable on the host (26.70 — verified at build).

## 📊 Christmas scoreboard (sidebar, always on in lobby + match)
- Header: **SodiumPvP logo as a gingerbread cookie** — the sidebar title
  area renders a cookie built from text glyphs + color codes: cookie-brown
  outline (§6), white icing (§f) "SODIUM PVP" lettering, red/green candy
  dot accents (§c/§a), e.g.:
  ```
  §6 .·°•∘❄∘•°·.
  §6/ §fSODIUM §6\
  §6| §fPVP §c● §a● §6|
  §6\ §fDUELS §6/
  §6 `·°•∘🍪∘•°´`   (cookie/icing glyphs finalized for the 26.70 font;
  ASCII-safe fallback if a glyph doesn't render)
  ```
  Body lines use matching gingerbread palette (brown/gold/white/red).
- Lobby lines: player name + [Tier] rank · Unranked/Ranked/FFA queue
  counts · online players · event line (e.g. "☃ 12 Days of Duels")
- In-match lines: kit name · opponent/team score · match timer ·
  kills · your streak · arena name
- Updates live via script; per-player sidebar objectives; toggleable
  in Settings (scoreboard off = clean screen).
- Editable lines from Admin UI (Server section).
