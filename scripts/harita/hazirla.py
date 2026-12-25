#!/usr/bin/env python3
"""indir.py çıktısından uygulamanın iki harita dosyasını üretir:
www/harita/turkiye.pmtiles (bütün kıyılar, z0-10) ve www/harita/antalya.pmtiles (ayrıntı, z10-14).

Kullanım: python hazirla.py <ham klasör> <çıktı klasörü>
Gerekenler: pip install pyarrow shapely tippecanoe==2.72.0
(Ubuntu paketindeki tippecanoe 2.49 poligonları sessizce düşürüyor, kullanma.)
Yalnızca altlık üretir; avlak üretmez. OpenStreetMap'teki bir iskele avlak kaynağı sayılmaz.
"""
import json
import math
import os
import subprocess
import sys
import tempfile
import urllib.request

import pyarrow.parquet as pq
import shapely
from shapely.geometry import box

ANTALYA = box(29.25, 35.95, 32.65, 37.15)
TR = box(25.5, 35.7, 44.9, 42.3)
GENIS = box(8, 20, 62, 56)  # Türkiye ekrana sığdığında çevrede boş deniz görünmesin diye komşu karalar
KOMSU_URL = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_land.geojson"
KM = 1 / 111.0  # enlem derecesi; kaba uzaklık süzmesi için yeterli


def oku(ham, ad):
    rows = pq.read_table(os.path.join(ham, ad + ".parquet")).to_pylist()
    geo = shapely.from_wkb([r["geometry"] for r in rows])
    return [(r, g) for r, g in zip(rows, geo) if g is not None and not g.is_empty]


def isim(r):
    n = r.get("names") or {}
    ortak = dict(n.get("common") or [])
    return ortak.get("tr") or n.get("primary") or ""


def alan(g):
    return g.geom_type in ("Polygon", "MultiPolygon")


def km2(g):
    return g.area / KM**2 * math.cos(math.radians(g.centroid.y))


def ozellik(katman, g, z, **p):
    return {"type": "Feature", "geometry": json.loads(shapely.to_geojson(g)),
            "properties": {k: v for k, v in p.items() if v not in ("", None)},
            "tippecanoe": {"layer": katman, "minzoom": z}}


def karo(ozellikler, cikti, zmin, zmax, sinir, *ek):
    with tempfile.NamedTemporaryFile("w", suffix=".geojsonl") as f:
        for o in ozellikler:
            f.write(json.dumps(o, ensure_ascii=False, separators=(",", ":")) + "\n")
        f.flush()
        subprocess.run(["tippecanoe", "-q", "-f", "-P", "-o", cikti, f"-Z{zmin}", f"-z{zmax}", "-r1",
                        "--no-tile-size-limit", "--no-feature-limit", "--no-tiny-polygon-reduction",
                        "--clip-bounding-box=" + ",".join(map(str, sinir.bounds)), "-n", "Balikci kiyi altligi",
                        "-A", "© OpenStreetMap, Overture Maps", *ek, f.name], check=True)
    print(cikti, round(os.path.getsize(cikti) / 1e6, 2), "MB")


def parcala(g, adim):
    """Büyük poligonu ızgaraya böler; karolama hızlanır."""
    x0, y0, x1, y1 = g.bounds
    x = x0
    while x < x1:
        y = y0
        while y < y1:
            p = shapely.intersection(g, box(x, y, x + adim, y + adim))
            if not p.is_empty:
                yield p
            y += adim
        x += adim


def kiyi_cizgisi(kara, sinir):
    """Karanın denize bakan kenarı; kesme kutusunun kenarları çizilmez."""
    return shapely.difference(shapely.boundary(kara), shapely.buffer(shapely.boundary(sinir), 0.001))


def turkiye(ham, cikti):
    F = []
    kara = shapely.union_all([shapely.make_valid(g) for r, g in oku(ham, "tr_kara") if alan(g) and r["class"] != "archipelago"])
    kara = shapely.intersection(shapely.simplify(kara, 0.0002), TR)
    F += [ozellik("kara", p, 0) for p in shapely.get_parts(kara) if alan(p)]
    F += [ozellik("kiyi", p, 0) for p in shapely.get_parts(shapely.line_merge(kiyi_cizgisi(kara, TR)))]
    with urllib.request.urlopen(KOMSU_URL) as y:  # Natural Earth, kamu malı
        komsu = shapely.union_all([shapely.make_valid(shapely.geometry.shape(q["geometry"])) for q in json.load(y)["features"]])
    komsu = shapely.difference(shapely.intersection(komsu, GENIS), TR)
    F += [ozellik("kara", p, 0) for p in shapely.get_parts(komsu) if alan(p)]
    for r, g in oku(ham, "tr_su"):
        if r["subtype"] == "river":
            if g.geom_type.endswith("LineString"):
                F.append(ozellik("akarsu", g, 8, ad=isim(r)))
            continue
        if not alan(g) or r["class"] in ("basin", "water_storage"):
            continue
        a = km2(g)
        if a >= 0.3:
            F.append(ozellik("su", g, 3 if a > 300 else 5 if a > 40 else 7 if a > 5 else 9))
            if isim(r) and a > 5:
                F.append(ozellik("suad", g.representative_point(), 6 if a > 300 else 8 if a > 40 else 10, ad=isim(r)))
    for r, g in oku(ham, "tr_yer"):
        if r["country"] != "TR" or r["class"] not in ("city", "town") or not isim(r):
            continue
        n = r["population"] or 0
        F.append(ozellik("yer", g, 5 if n > 1_000_000 else 6 if r["class"] == "city" else 9, ad=isim(r), tur=r["class"], nufus=n))
    karo(F, cikti, 0, 10, GENIS, "--simplification=4")


YOL = {"motorway": 10, "trunk": 10, "primary": 10, "secondary": 11, "tertiary": 12, "unclassified": 13, "residential": 13,
       "living_street": 13, "pedestrian": 13, "unknown": 14, "service": 14, "track": 14, "footway": 14, "path": 14, "steps": 14}


def antalya(ham, cikti):
    F = [ozellik("deniz", ANTALYA, 10)]
    satir = oku(ham, "an_kara")
    kara = shapely.union_all([shapely.make_valid(g) for r, g in satir if alan(g) and r["class"] in ("land", "island", "islet")])
    kara = shapely.intersection(kara, ANTALYA)
    F += [ozellik("kara", p, 10) for q in parcala(kara, 0.1) for p in shapely.get_parts(q) if alan(p)]
    # Ayrıntı yalnızca kıyı şeridinde: kıyı çizgisine yaklaşık 4 km'den yakın yerler
    kiyi = kiyi_cizgisi(kara, ANTALYA)
    F += [ozellik("kiyi", p, 10) for p in shapely.get_parts(shapely.line_merge(kiyi))]
    serit = shapely.buffer(shapely.simplify(kiyi, 0.002), 4 * KM, quad_segs=2)
    shapely.prepare(serit)
    for r, g in satir:
        if r["class"] in ("island", "islet") and isim(r):
            F.append(ozellik("doga", g.representative_point(), 12, ad=isim(r), tur="ada"))
        elif r["class"] in ("beach", "cliff") and serit.intersects(g):
            if alan(g):
                F.append(ozellik("kumsal", g, 11))
            elif r["class"] == "cliff":
                F.append(ozellik("falez", g, 12))
            if isim(r) and r["class"] == "beach":
                F.append(ozellik("doga", g.representative_point(), 13, ad=isim(r), tur="plaj"))
    for r, g in oku(ham, "an_su"):
        c = r["class"]
        if c in ("cape", "bay") and isim(r):
            F.append(ozellik("doga", g if g.geom_type == "Point" else g.representative_point(), 11, ad=isim(r), tur="burun" if c == "cape" else "koy"))
        elif r["subtype"] in ("ocean", "physical", "spring", "wastewater") or c in ("ditch", "drain", "basin", "wastewater"):
            continue
        elif alan(g) and km2(g) > 0.002:
            F.append(ozellik("su", g, 10 if km2(g) > 0.5 else 12))
        elif g.geom_type.endswith("LineString") and (c == "river" or serit.intersects(g)):
            F.append(ozellik("akarsu", g, 10 if c == "river" else 12, ad=isim(r), tur=c))
    for r, g in oku(ham, "an_yapi"):
        F.append(ozellik("yapi", g, 12, ad=isim(r), tur="iskele" if r["class"] == "pier" else "mendirek"))
    for r, g in oku(ham, "an_yol"):
        z = YOL.get(r["class"])
        if z and (z == 10 or serit.intersects(g)):
            s = "ana" if z == 10 else "orta" if z <= 12 else "sokak" if z == 13 or r["class"] in ("unknown", "service") else "patika"
            F.append(ozellik("yol", g, z, tur=s, ad=isim(r) if z <= 13 else ""))
    for r, g in oku(ham, "tr_yer"):
        if r["country"] == "TR" and isim(r) and ANTALYA.contains(g) and r["class"] not in ("city", "town"):
            koy = r["class"] == "village"
            if koy or serit.contains(g):
                F.append(ozellik("yer", g, 12 if koy else 13, ad=isim(r), tur="koy"))
    karo(F, cikti, 10, 14, ANTALYA, "--simplification=2", "--coalesce", "--reorder")


if __name__ == "__main__":
    ham, cikti = sys.argv[1:3]
    os.makedirs(cikti, exist_ok=True)
    turkiye(ham, os.path.join(cikti, "turkiye.pmtiles"))
    antalya(ham, os.path.join(cikti, "antalya.pmtiles"))
