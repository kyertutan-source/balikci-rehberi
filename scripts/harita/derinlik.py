#!/usr/bin/env python3
"""Derinlik katmanını üretir: www/harita/derinlik.pmtiles (bütün kıyılar, z3-9) ve derinlik-antalya.pmtiles (z9-11)

Kaynak: EMODnet Bathymetry DTM 2024 (CC BY 4.0, doi.org/10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1), yaklaşık 115 m kare.
Türkiye'de bu verinin büyük bölümü ölçüm değil, GEBCO'nun genel tahminidir. "no_gebco" dosyalarında ölçümü
bulunan kareler olcum=1, geri kalanı olcum=0 olur; uygulama bunu ekranda söyler. Kesin rakam değil aralık taşınır.

Kullanım: python derinlik.py <EMODnet klasörü> <çıktı klasörü>
Klasörde: F7.zip F8.zip (tif) ve F7ng.zip F8ng.zip (no_gebco.emo), https://downloads.emodnet-bathymetry.eu/v12/
Gerekenler: pip install rasterio contourpy shapely scipy tippecanoe==2.72.0
"""
import io
import json
import os
import subprocess
import sys
import tempfile
import zipfile

import contourpy
import numpy as np
import rasterio
import shapely
from rasterio import features
from scipy import ndimage

ESIK = [0, 20, 50, 100, 200, 500, 1000, 2000, 6000]
TR = (23.3, 33.8, 42.95, 43.1)  # iki karonun tamamı; daha dar kesilirse denizde düz bir kenar görünür
ANTALYA = (29.25, 35.95, 32.65, 37.0)


def izgara(kl):
    """İki karoyu yan yana koyar; (derinlik, ölçüm var mı, dönüşüm) verir. Derinlik karada NaN olur."""
    a, o, tr = [], [], None
    for t in ("F7", "F8"):
        with rasterio.open(f"/vsizip/{os.path.abspath(kl)}/{t}.zip") as d:
            w = rasterio.windows.from_bounds(max(TR[0], d.bounds.left), TR[1], min(TR[2], d.bounds.right), TR[3], d.transform).round_offsets().round_lengths()
            e, wt = d.read(1, window=w), d.window_transform(w)
        olc = np.zeros(e.shape, bool)
        with zipfile.ZipFile(f"{kl}/{t}ng.zip") as z, z.open(z.namelist()[0]) as f:
            for satir in io.TextIOWrapper(io.BufferedReader(f, 1 << 22), "ascii"):
                p = satir.split(";", 8)
                if p[6] in ("", "0") or p[7] == "1":  # ölçüm sayısı yok ya da ara değer
                    continue
                c, r = ~wt * (float(p[0]), float(p[1]))
                if 0 <= r < e.shape[0] and 0 <= c < e.shape[1]:
                    olc[int(r), int(c)] = True
        if tr is None:
            tr, sag = wt, wt.c + e.shape[1] * wt.a
        else:  # iki karo birkaç sütun üst üste biner
            k = round((sag - wt.c) / wt.a)
            e, olc = e[:, k:], olc[:, k:]
        a.append(e); o.append(olc)
    n = min(q.shape[0] for q in a)
    e = np.concatenate([q[:n] for q in a], 1)
    return np.where(e < 0, -e, np.nan).astype("float32"), np.concatenate([q[:n] for q in o], 1), tr


def bantlar(d, tr, kat, sade):
    """Derinlik aralıklarının alanları ve aralarındaki eş derinlik çizgileri."""
    if kat > 1:
        n, m = d.shape[0] // kat * kat, d.shape[1] // kat * kat
        with np.errstate(all="ignore"):
            import warnings
            warnings.simplefilter("ignore")
            d = np.nanmean(d[:n, :m].reshape(n // kat, kat, m // kat, kat), (1, 3))
        tr = tr * tr.scale(kat)
    z = np.where(np.isnan(d), 0, d)
    x = tr.c + (np.arange(d.shape[1]) + .5) * tr.a
    y = tr.f + (np.arange(d.shape[0]) + .5) * tr.e
    g = contourpy.contour_generator(x, y, z, fill_type="OuterOffset", line_type="Separate", chunk_size=512)
    for a, b in zip(ESIK, ESIK[1:]):
        noktalar, ofset = g.filled(max(a, 0.5), b)
        P = []
        for n, o in zip(noktalar, ofset):
            if n is None:
                continue
            P.append(shapely.Polygon(n[o[0]:o[1]], [n[i:j] for i, j in zip(o[1:], o[2:])]))
        s = shapely.union_all(shapely.make_valid(np.array(P, object))).simplify(sade)
        for p in shapely.get_parts(s):
            if p.geom_type == "Polygon" and not p.is_empty:
                yield "bant", p, {"a": a, "b": b}
        if a:
            for n in contourpy.contour_generator(x, y, z, line_type="Separate").lines(a):
                L = shapely.LineString(n).simplify(sade)
                if L.length > tr.a * 12:
                    yield "es", L, {"m": a}


def bol(geo, ic):
    """Çizgileri Antalya ayrıntısının içinde ve dışında kalan parçalara ayırır."""
    for s, an in ((geo.intersection(ic), 1), (geo.difference(ic), 0)):
        for p in shapely.get_parts(s):
            if p.geom_type == "LineString" and not p.is_empty:
                yield p, an


def main():
    kl, cikti = sys.argv[1:3]
    d, olc, tr = izgara(kl)
    for a, b in zip(ESIK, ESIK[1:]):
        s = (d > a) & (d <= b)
        print(f"{a}-{b} m: {s.sum()} kare, ölçümlü %{100 * olc[s].mean():.1f}", flush=True)
    isler = [("derinlik", d, olc, tr, 4, .002, 3, 9)]
    w = rasterio.windows.from_bounds(*ANTALYA, tr).round_offsets().round_lengths()
    k = tuple(slice(int(q[0]), int(q[1])) for q in w.toranges())
    isler.append(("derinlik-antalya", d[k], olc[k], rasterio.windows.transform(w, tr), 1, .0003, 9, 11))
    with tempfile.TemporaryDirectory() as g:
        for ad, dd, oo, t, kat, sade, z0, z1 in isler:
            yol = f"{g}/{ad}.geojsonl"
            with open(yol, "w") as f:
                def yaz(kt, geo, oz):
                    f.write(json.dumps({"type": "Feature", "geometry": json.loads(shapely.to_geojson(geo)), "properties": oz, "tippecanoe": {"layer": kt}}) + "\n")
                for kt, geo, oz in bantlar(dd, t, kat, sade):
                    if kt == "es" and ad == "derinlik":
                        for p, an in bol(geo, shapely.box(*ANTALYA)):
                            yaz(kt, p, {**oz, "an": an})
                    else:
                        yaz(kt, geo, oz)
                # Ölçümlü alanlar: 3 kareden dar boşluklar kapatılır, tek kareler atılır
                o = ndimage.binary_opening(ndimage.binary_closing(oo, iterations=2), iterations=1).astype("uint8")
                for geo, _ in features.shapes(o, mask=o.astype(bool), transform=t):
                    s = shapely.geometry.shape(geo)
                    if s.area > t.a ** 2 * 40:
                        yaz("olcum", s.simplify(sade), {})
            p = f"{cikti}/{ad}.pmtiles"
            subprocess.run(["tippecanoe", "-q", "-f", "-o", p, f"-Z{z0}", f"-z{z1}", "-pS", "-pf", "-pk", "--detect-shared-borders", yol], check=True)
            print(p, os.path.getsize(p) >> 10, "KB")


if __name__ == "__main__":
    main()
