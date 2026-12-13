# SodiumPvP-BE ❄

![SodiumPvP Logo](docs/sodiumpvp-logo.png)

Christmas-themed Bedrock duels addon for the **SodiumPvP** server. Target: **Minecraft 26.70**.

> **Developer - FlyChoppa127** · Created by Lemon Code, an AI agent, on behalf of the SodiumPvP server team.

## Install

Use **one** file depending on where you host:

| Host | File |
|---|---|
| Local world / BDS (now) | `dist/SodiumPvP-World.mcaddon` |
| Realm (when ready) | `dist/SodiumPvP-Realm.mcaddon` |
| Dedicated server (BDS) | `dist/SodiumPvP-Dedicated.zip` (loose pack folders + `INSTALL-DEDICATED.txt`) or `dist/SodiumPvP-Dedicated.mcaddon` |

Identical gameplay — only the packaging/host differs. Double-click the `.mcaddon` to import, then activate **both** packs (Behavior + Resources) on your world: *World → Edit → Behavior Packs / Resource Packs*. Turn on **Beta APIs / Holiday Creator features** if your version asks (scripting needs experimental toggles on some builds).

### First setup (admin, in-game)
1. Join as OP (or tag yourself `sodium_admin`).
2. Chat **`!sodium`** → **🏗 Build / Rebuild Lobby**, then **⚔ Build / Rebuild Arenas**.
3. Players spawn in the lobby with the hotbar below. Done — everything else is hotbar items.

## Lobby hotbar (players use items, no commands)

| Slot | Item |
|---|---|
| 1 | ❄ Unranked Duels |
| 2 | 🏆 Ranked Duels (Ranked Queue) |
| 3 | ⚔ FFA |
| 4 | ❄ branded filler |
| 5 | 📊 Rankings (center) |
| 6 | ❄ branded filler |
| 7 | ⚙ Settings |
| 8 | ❄ branded filler |
| 9 | 🎒 Edit Kit Layouts |

In a match: kit items + **Forfeit** in slot 9. Dead players spectate with a rematch/spectate item. Queue leave item appears in slot 9 while waiting.

## Kits (12 McTier, Subtier ladder empty)

Sword · Pot · DiaPot (steak) · NethPot (gaps) · MoneySMP · UHC · DiaSMP · Axe · Mace · Spear Mace · Crystal PvP · Cart (red shulker boxes of TNT minecarts)

Contents are locked in `docs/KITS-AND-ZEN.md` from researched templates + admin screenshots. **Sword = armor + sword only.** Saved kit layouts change slot order only — never items.

## Ranks & rankings
Per-kit McTier points → **LT5 → HT5 → LT4 → HT4 → LT3 → HT3 → LT2 → HT2 → LT1 → HT1**, shown as `[LT5]` by your name (nametag + actionbar + title on tier-up). Rankings item = per-kit leaderboards (W/L, streak, recent matches). Ranked wins add points; unranked wins don't move tiers.

## Admin — everything in one UI
Chat **`!sodium`** (staff only): build lobby/arenas, freeze players, set/reset tiers & stats, broadcast, anti-cheat-lite toggles (reach / pearl-spam / kill-aura log / auto-freeze), scoreboard on/off, clear queues, add admins, server status. Players never need commands.

## Christmas everywhere
Snowy lobby island with giant tree, market, ice rink, Santa's cabin, candy pillars; floating **SODIUMPVP** logo in the air; arenas Frostbite Peaks, Candyland, Gingerbread Village, North Pole (FFA/BR with shrinking border); 18 custom Christmas decor blocks; gingerbread-cookie logo (`docs/sodiumpvp-logo.png`, also the FINAL scoreboard header art); branded pause-menu labels via language keys (*Keep Having fun on SodiumPvP* / *Leave SodiumPvP :)* — verify keys against your 26.70 build).

## Layout
- `behavior_pack/scripts/main.js` — hotbar menus, queues, matches, ranks, admin UI, scoreboard, events
- `behavior_pack/scripts/kits.js` — all 12 kit contents/arenas/tiers
- `behavior_pack/scripts/arenas.js` — lobby + arena builder + floating logo
- `docs/KITS-AND-ZEN.md` — full kit spec, Zen compatibility notes, build list

## Not verified in-game
This was built and syntax-validated in a workspace (no Minecraft client). First launch checklist: activate packs → `!sodium` build → join a 1v1 → check kit delivery, spectate item, and pause-menu labels in 26.70; adjust lang keys / API versions if your build differs.

## Dedicated server (BDS) build

`tools/build_dedicated.py` builds it from the same source packs: own UUIDs, lobby + arenas auto-build on first start, and BDS folder layout (`worlds/<world>/behavior_packs` + `resource_packs`). Gameplay/scripts identical to World/Realm.

## Latest features (Dec 2026 batch)
- 🏁 **Best-of-3 Series** queue option in Unranked/Ranked Duels (first to 2 rounds; points count once at the end)
- 👤 **Player Profile** (in Rankings menu) with per-kit tiers + progress to next tier; 🎨 **LT3+ cosmetics**: nickname colour, kill effect, sprint trail, aura, custom kill message
- 👥 **Party item** (hotbar slot 6): create/invite/accept, queue with party · 🎵 **Lobby Music item** (slot 8) + Settings toggle
- 🚫 **Block Player** (in Profile) · ❄ **Match Recap Card** after every duel (kills/damage/hits/time)
- ⛄ **Build-the-Snowman** host NPC + 🎄 **Monthly Podium** NPCs at spawn (most wins this month) · 🎅 **Christmas Day Midnight Event**
- 🎄 **All I Want For Christmas Is You** looped in the lobby for everyone (starts on entering the lobby, stops in matches), also playable from the 🎵 Music item and during the Christmas Day Midnight Event
- 🎵 Lobby song-loop playlist (planned): All I Want For Christmas Is You ✅ · Snowman – Sia ✅ · Last Christmas – Wham! ✅ · Santa Tell Me – Ariana Grande ✅

## Latest batch (Dec 2026)
- ⛄ **Build-the-Snowman zone** — snow pad in the south-west lobby (candy-cane border). Admin UI toggle **Snowman Zone on/off**; step on the pad → Survival + snow blocks/pumpkin/carrot, step off → Adventure.
- 🏆 **Tournament mode** — Admin UI **Start Tournament (Sword)**: takes up to 8 lobby players, single-elimination bracket, winner advances automatically, champion announced server-wide with fireworks + bonus kills.
- 🍪 **Gingerbread logo LOCKED** — final version is `docs/scoreboard-gingerbread-logo-FINAL.png` / `docs/sodiumpvp-logo.png`: pixel gingerbread SODIUM PVP letters (white icing outline, sprinkles, sword/shield/cube icons), knight on top, gem frame, black background. Also set as both packs' `pack_icon.png`. No more logo revisions.
- 💎 **Crystal PvP confirmed McTier** — ranked-eligible kit in the McTier list (final call locked).
- 🎅🎁 **Rank cosmetics (wearable items)** — earned by overall tier in Profile → Cosmetics: 🎅 **Santa Hat at HT3+**, 🎁 **Present Backpack at HT1** (wearable armour-slot items). LT3+ menu cosmetics unchanged.
