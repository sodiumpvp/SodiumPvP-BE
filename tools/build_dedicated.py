"""Build the Dedicated Server (BDS) variant of SodiumPvP-BE from source packs.
Same gameplay/scripts as World/Realm; differs only in packaging + host tuning:
 - new pack UUIDs (never clashes with World/Realm installs)
 - lobby + arenas auto-build on first server start (headless-friendly)
 - loose-folder .zip layout for worlds/<world>/{behavior,resource}_packs + server.properties snippet
"""
import json, os, shutil, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STAGE = "/tmp/sodiumpvp_dedicated_stage"
BP_UUID   = "cd9c8c66-6989-4a4d-93e0-2fe14fe025ca"  # header
BP_DATA   = "c385084f-b9dd-4ea9-a391-2a941e7d6c3d"
BP_SCRIPT = "e7311f60-2df4-440c-bf89-43ec6e00730c"
RP_UUID   = "f56b12cc-8278-418c-ab15-d1cd0d00b0a1"

INSTALL = """SodiumPvP-BE - DEDICATED SERVER (BDS) INSTALL
Target: Minecraft Bedrock Dedicated Server, Minecraft 26.70

1. Unzip SodiumPvP-Dedicated.zip.
2. Copy folders into your server:
     behavior_pack  ->  worlds/<your-world>/behavior_packs/SodiumPvP-BE
     resource_pack  ->  worlds/<your-world>/resource_packs/SodiumPvP-BE
   (You can rename folders, keep the names inside manifest.json intact.)
3. In server.properties make sure these lines exist (the snippet file has them ready):
     - scripting is on by default on BDS; no extra toggle needed on current builds.
   Restart the server.
4. FIRST START: the lobby and all 4 arenas auto-build once (look for "Lobby built"
   in the console/log). This only runs the first time - delete the sp_built flag
   in Admin UI terms is not exposed; to rebuild anytime use !sodium in-game.
5. Players join with the hotbar (Unranked, Ranked, FFA, Rankings, Settings,
   Edit Kit Layouts). Staff: chat !sodium.

updating: stop server, replace the two pack folders, start. Player ranks/layouts
live in world dynamic properties and are kept.
"""

PROPS = """# --- SodiumPvP-BE recommended server.properties additions ---
# (folder names must match what you used under worlds/<world>/)
# behavior-pack packs are loaded from worlds/<world>/behavior_packs automatically
# on BDS when listed in world_behavior_packs.json; if your build uses
# server.properties pack lists, add:
#   behavior-pack-default    = SodiumPvP-BE Dedicated (Behavior)
#   resource-pack-default    = SodiumPvP-BE Dedicated (Resources)
gamemode=adventure
difficulty=normal
allow-cheats=true
"""

def patch_bp(dst):
    mf = json.load(open(os.path.join(dst, "manifest.json")))
    mf["header"]["uuid"] = BP_UUID
    mf["header"]["name"] = "SodiumPvP-BE Dedicated (Behavior)"
    mf["header"]["description"] = ("SodiumPvP Bedrock Christmas Duels - DEDICATED SERVER build. "
        "Created by Lemon Code, an AI agent, on behalf of the SodiumPvP server team. Target: Minecraft 26.70.")
    for m in mf["modules"]:
        if m["type"] == "data": m["uuid"] = BP_DATA
        if m["type"] == "script": m["uuid"] = BP_SCRIPT
    for d in mf["dependencies"]:
        if "module_name" not in d: d["uuid"] = RP_UUID
    json.dump(mf, open(os.path.join(dst, "manifest.json"), "w"), indent=2)

def patch_rp(dst):
    mf = json.load(open(os.path.join(dst, "manifest.json")))
    mf["header"]["uuid"] = RP_UUID
    mf["header"]["name"] = "SodiumPvP-BE Dedicated (Resources)"
    mf["header"]["description"] = ("SodiumPvP Bedrock Christmas Duels resources - DEDICATED SERVER build. "
        "Created by Lemon Code, an AI agent, on behalf of the SodiumPvP server team. Target: Minecraft 26.70.")
    mf["dependencies"][0]["uuid"] = BP_UUID
    json.dump(mf, open(os.path.join(dst, "manifest.json"), "w"), indent=2)

def patch_main(dst):
    p = os.path.join(dst, "scripts/main.js")
    s = open(p).read()
    auto = """
// [Dedicated build only] Auto-build lobby + arenas on first server start.
let _spAutoBuilt = false;
system.runInterval(() => {
  if (_spAutoBuilt) return; _spAutoBuilt = true;
  try {
    if (!world.getDynamicProperty("sp_built")) {
      buildLobby();
      for (const a of ARENAS) buildArena(a);
      world.setDynamicProperty("sp_built", "1");
    }
  } catch (e) {}
}, 40);
"""
    marker = 'console.warn("[SodiumPvP-BE] Loaded.'
    assert marker in s
    if "sp_built" not in s:
        s = s.replace(marker, auto + '\n' + marker)
    open(p, "w").write(s)

def main():
    if os.path.exists(STAGE): shutil.rmtree(STAGE)
    os.makedirs(STAGE)
    bp = os.path.join(STAGE, "behavior_pack"); rp = os.path.join(STAGE, "resource_pack")
    shutil.copytree(os.path.join(ROOT, "behavior_pack"), bp)
    shutil.copytree(os.path.join(ROOT, "resource_pack"), rp)
    patch_bp(bp); patch_rp(rp); patch_main(bp)
    open(os.path.join(STAGE, "INSTALL-DEDICATED.txt"), "w").write(INSTALL)
    open(os.path.join(STAGE, "server.properties.snippet"), "w").write(PROPS)
    dist = os.path.join(ROOT, "dist"); os.makedirs(dist, exist_ok=True)
    for name in ("SodiumPvP-Dedicated.zip", "SodiumPvP-Dedicated.mcaddon"):
        out = os.path.join(dist, name)
        with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
            for root, _, files in os.walk(STAGE):
                for f in files:
                    full = os.path.join(root, f)
                    z.write(full, os.path.relpath(full, STAGE))
        print(name, os.path.getsize(out))
    shutil.rmtree(STAGE)

if __name__ == "__main__":
    main()
