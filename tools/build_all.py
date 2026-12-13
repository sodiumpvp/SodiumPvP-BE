"""Build World + Realm mcaddons (identical packs, different host) into dist/."""
import os, zipfile
ROOT = os.path.normpath(os.path.join(os.path.dirname(__file__), ".."))
def build(name):
    out = os.path.join(ROOT, "dist", name)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for pack in ("behavior_pack", "resource_pack"):
            for dp, _, files in os.walk(os.path.join(ROOT, pack)):
                for f in files:
                    full = os.path.join(dp, f)
                    z.write(full, os.path.relpath(full, ROOT))
    n = len(zipfile.ZipFile(out).namelist()); print(name, n, "files")
build("SodiumPvP-World.mcaddon"); build("SodiumPvP-Realm.mcaddon")
