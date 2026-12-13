# SodiumPvP-BE ❄

![SodiumPvP Logo](docs/sodiumpvp-logo.png)

Christmas-themed Bedrock duels addon for the **SodiumPvP** server. Target: **Minecraft 26.70**.

> **Developer - FlyChoppa127** · Created by Lemon Code, an AI agent, on behalf of the SodiumPvP server team.

> **Version:** **v1.1.0** — this is the BIG update. Headline: the **Custom UI Rebuild**. Bedrock
> script addons cannot draw their own screens, so every menu is now also a big Christmas panel on
> the **Menu Wall** in the lobby (north of spawn): 10 textured panels — Unranked, Ranked, FFA, PvB,
> Rankings, Settings, Edit Kit Layouts, Party, Music, Admin. Click/tap a panel to open that menu;
> the hotbar items still work exactly as before. Also in v1.1.0: menus now always report errors
> instead of failing silently, `/sodium:admin` answers every time (staff or why-not), and the
> auto-build retries until the lobby + arenas are actually built.

## Install

Use **one** file depending on where you host:

| Host | File |
|---|---|
| Local world (now) | `dist/SodiumPvP-World.mcaddon` (Releases → v1.1.0) |
| Realm (when ready) | `dist/SodiumPvP-Realm.mcaddon` |
| Dedicated server (BDS) | `dist/SodiumPvP-Dedicated.zip` (loose pack folders + `INSTALL-DEDICATED.txt`) or `dist/SodiumPvP-Dedicated.mcaddon` |

Identical gameplay — only the packaging/host differs. Double-click the `.mcaddon` to import, then
activate **both** packs (Behavior + Resources) on your world: *World → Edit → Behavior Packs /
Resource Packs*. Turn on **Beta APIs / Holiday Creator features** if your version asks (the script
needs the experimental toggles on some builds).

### First setup (admin, in-game)

1. Join as OP (or tag yourself `sodium_admin`).
2. Type **`/sodium:admin`** (registered via the Custom Command Registry — it appears in command suggestions; `!sodium` chat still works as a fallback) → **🏗 Build / Rebuild Lobby**, then **⚔ Build / Rebuild Arenas**.
   (On a fresh world the lobby + arenas also auto-build on first load, and ticking areas +
   keepInventory are set automatically. Existing worlds get the Parkour / Bow Range structures
   added automatically on the next load — no rebuild needed for those.)
3. Players spawn in the lobby with the hotbar below. Done — everything else is hotbar items.

## Lobby hotbar (players use items, no commands)

Professionally spaced, duels first:

| Slot | Item |
|---|---|
| 1 | ❄ Unranked Duels |
| 2 | 🏆 Ranked Duels (Ranked Queue) |
| 3 | ⚔ FFA |
| 4 | ❄ PvB Practice (player vs bots, pick a difficulty) |
| 5 | 📊 Rankings (center) |
| 6 | 👥 Party |
| 7 | ⚙ Settings |
| 8 | 🎵 Lobby Music |
| 9 | 🎒 Edit Kit Layouts |

In a match: kit items + **Forfeit** in slot 9. Dead players spectate with rematch/spectate items.
A queue-leave item appears in slot 9 while waiting.

## 🎄 Lobby Activities (new)

Open **Rankings (slot 5) → 👤 My Profile → 🎄 Lobby Activities**:

- **⛷ Parkour Course** — 9 floating ice platforms zig-zagging west of the lobby (follow the
  snow-golem host). Hit every checkpoint, finish on the **gold platform**. Falling sends you back
  to your last checkpoint. Your best time is saved; beating it earns a cookie + golden carrot.
  Leave any time with the **Leave** item in slot 9.
- **🏹 Bow Target Range** — east of the lobby (snow-golem host, aim east). 45 seconds: gold
  bullseye = **3 pts**, side targets = **2 pts**. Best score is saved; 27+ pts is a perfect range
  (+cookie). Leave any time with the **Leave** item in slot 9.
- **🥊 Combo Trainer** — pick any kit, 60 seconds unloading on a regen dummy bot (Zen Java PvP:
  raw damage, no cooldowns). Tracks damage, hits, best combo (hits within 1s chain) and DPS.
  Grades S/A/B/C with cookie prizes; best damage saved per kit. Slot 9 stops early.
- **🎩 Hat Changer** — rank-earned wearable hats (see Cosmetics below), applied instantly with
  `setEquipment` and **re-applied automatically every time you return to the lobby**. Remove them
  any time from the same menu.

## Kits (12 McTier, Subtier ladder empty)

Sword · Pot · DiaPot · NethPot · Axe · Mace · UHC · DiaSMP · MoneySMP · Spear Mace · Crystal PvP · Cart.
All Subtier kits were deleted except **Cart**, which moved up to
McTier. Saved layouts are just how *you* organize your kit — pro preset layouts are built in too.

## Ranks & rankings

- Tiers **LT5 → HT1**, shown by your name (nametag/chat), on the sidebar, and in kill messages.
- Unranked queue uses McTier kits; **Ranked Queue is McTier-only**. FFA is its own mode.
- **Rankings** item = per-kit leaderboards with W/L records, your profile, tier progress bars,
  match history/recap, monthly podium, and profile/cosmetics/block-list access.

## Cosmetics (earn by rank)

Via **Rankings → My Profile → 🎨 Cosmetics (LT3+)** — settings-tier cosmetics need overall **LT3+**:

| Cosmetic | Requirement |
|---|---|
| Nickname colour, kill effect, sprint trail, aura, custom kill message | LT3+ |
| ⛄ Snow Cap Hat, 🎄 Ornament Tree-Topper Hat | LT3+ (wear instantly, auto re-equipped in lobby) |
| 🎅 Santa Hat (item) | HT3+ |
| 🎁 Gift Box Hat | HT2+ (wear instantly) |
| 🎁 Present Backpack (item) | HT1+ |

## Admin — everything in one UI

Players never type commands. Staff run **`/sodium:admin`** (Custom Command Registry; `!sodium` fallback) for the single Admin UI: rebuild
lobby/arenas, broadcast, clear, freeze, kit/queue controls, anti-cheat-lite toggles
(reach / pearl-spam / killaura-suspect + staff log), tournament bracket, and server settings —
it customizes everything.

## Christmas everywhere

Snowy lobby island with giant tree, market, ice rink and cabins, a huge floating **SODIUMPVP**
logo in the air, candy-cane pillars, garland lights, NPC hosts (Build-the-Snowman pad, monthly
podium, Parkour + Bow Range hosts), snowfall, Christmas kill messages, kill-streak announcer (x3 On Ice! / x5 BLIZZARD! / x8+ Snowstorm), ranked-win fireworks,
days-till-Christmas countdown, and a **looping 4-song lobby playlist**:

1. 🎄 *All I Want For Christmas Is You* · 2. ⛄ *Snowman — Sia* ·
3. 🎅 *Last Christmas — Wham!* · 4. 💌 *Santa Tell Me — Ariana Grande*

Pause menu is branded too: **Keep Having fun on SodiumPvP** / **Leave SodiumPvP :)**

### Scoreboard (sidebar)

SodiumPvP logo · Player · Online · Kills · Deaths · In Queue · FFA ·
**Owner - FlyChoppa127** · **Developer - FlyChoppa127** · days till Christmas · Merry Christmas!

## Layout

```
behavior_pack/   scripts (main.js, kits.js, arenas.js), items, blocks, entities
resource_pack/   textures (items, UI icons incl. logo + activity icons), UI defs, sounds/music (4 OGGs), texts
docs/            logo, UI mockups, texture previews
tools/           build_all.py, build_dedicated.py (+ texture generators)
dist/            SodiumPvP-World.mcaddon · SodiumPvP-Realm.mcaddon · SodiumPvP-Dedicated.zip/.mcaddon
```

Rebuild the packs after any source change:

```bash
python3 tools/build_all.py && python3 tools/build_dedicated.py
```

## Not verified in-game (please test on 26.70)

- Parkour checkpoints/fall-respawn, Bow Range target scoring (armor-stand hits), and hat
  equip/re-equip in Survival↔Adventure lobby switching.
- Lobby song loop playback, pause-menu wording, potion gives, PvB bot behavior, and the
  wearable-slot limits for block-based hats (Snow Cap / Tree-Topper / Gift Box are full blocks
  worn on the head — they render as cubes by design).

## Dedicated server (BDS) build

Use `dist/SodiumPvP-Dedicated.zip`: copy `behavior_pack/` + `resource_pack/` into the BDS
`behavior_packs/` / `resource_packs/` folders, add both to your world/server.properties pack list,
restart, then run the First setup steps above. See `INSTALL-DEDICATED.txt` inside the zip.
