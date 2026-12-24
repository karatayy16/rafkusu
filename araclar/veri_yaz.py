"""Uygulama veritabanından alınan dökümü sitenin veri/ klasörüne yazar.

Kullanım: python3 araclar/veri_yaz.py DOKUM.txt
DOKUM.txt: her satırda bir JSON belgesi, {"id": "market" | "hal" | "marketler", "data": {...}}
Hatalı veya eksik veri gelirse hiçbir dosyayı değiştirmez.
"""
import json, sys
from datetime import date, datetime
from pathlib import Path
from zoneinfo import ZoneInfo

KOK = Path(__file__).resolve().parent.parent / "veri"
ALAN = {
    "market": ("c", "g", "s", "n", "p", "q", "un", "d"),
    "hal": ("k", "n", "lo", "hi", "un", "d"),
    "marketler": ("s", "t", "i"),
}
EN_AZ = {"market": 100, "hal": 10, "marketler": 40}


def oku(yol):
    belge = {}
    for satir in Path(yol).read_text(encoding="utf-8").splitlines():
        try:
            b = json.loads(satir)
        except ValueError:
            continue
        if isinstance(b, dict) and b.get("id") in ALAN and isinstance(b.get("data"), dict):
            belge[b["id"]] = b["data"]
    return belge


def denetle(ad, veri):
    kayit = veri.get("items")
    if not isinstance(kayit, list) or len(kayit) < EN_AZ[ad] or not veri.get("updated"):
        sys.exit(f"{ad}: kayıt sayısı veya güncelleme tarihi eksik, yazılmadı")
    for r in kayit:
        eksik = [a for a in ALAN[ad] if a not in r]
        if eksik or (ad == "market" and not (r["p"] > 0 and r["q"] > 0)):
            sys.exit(f"{ad}: hatalı kayıt, yazılmadı: {r}")


def en_uygun(kayit, gun):
    sonuc = {}
    for r in kayit:
        if r.get("f") and r["f"] > gun:
            continue
        if r["u"] < gun if r.get("u") else (date.fromisoformat(gun) - date.fromisoformat(r["d"])).days > 10:
            continue
        v = round(r["p"] / r["q"], 2)
        if r["g"] not in sonuc or v < sonuc[r["g"]][0]:
            sonuc[r["g"]] = [v, r["s"]]
    return sonuc


def yaz(ad, veri):
    (KOK / f"{ad}.json").write_text(json.dumps(veri, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


belge = oku(sys.argv[1])
if "market" not in belge:
    sys.exit("market belgesi dökümde yok, yazılmadı")
for ad, veri in belge.items():
    denetle(ad, veri)
gun = datetime.now(ZoneInfo("Europe/Istanbul")).date().isoformat()
gecmis = json.loads((KOK / "gecmis.json").read_text(encoding="utf-8"))
gecmis[gun] = {"best": en_uygun(belge["market"]["items"], gun)}
for ad, veri in belge.items():
    yaz(ad, veri)
yaz("gecmis", dict(sorted(gecmis.items())[-60:]))
print("yazıldı:", {ad: (len(v["items"]), v["updated"]) for ad, v in belge.items()})
