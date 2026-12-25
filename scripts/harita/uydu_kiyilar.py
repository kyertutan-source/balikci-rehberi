#!/usr/bin/env python3
"""Antalya dışındaki kıyıların uydu görüntüsünü üretir: uydu-ege, -marmara, -karadeniz ve -dogu .pmtiles

Kaynak, renk ve lisans uydu.py ile aynı (Copernicus Sentinel-2, 10 m). Paket büyümesin diye ayrıntı kademelidir:
kıyı şeridi z8-11 (yaklaşık 30 m), kaynaklı avlakların çevresi z12 (yaklaşık 15 m).
Olmayan karoyu uygulama bir kabasından tamamlar (src/uydu.js), bu yüzden boşluk bırakmak serbesttir.

Kullanım: python uydu_kiyilar.py <EMODnet F7.zip> <F8.zip> <ne_10m_admin_0_countries.geojson> <çıktı klasörü>
"""
import io
import json
import os
import pathlib
import subprocess
import sys
import time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

import numpy as np
import rasterio
import shapely
from PIL import Image
from pmtiles.tile import Compression, TileType, zxy_to_tileid
from pmtiles.writer import Writer

import uydu as U

SERIT = {10: 8.0, 11: 2.0}  # düzey: kıyının iki yanındaki şerit (km)
Z_YAKIN, YAKIN_KM = 12, 2.0
KALITE = 60


def bolge(z, x, y):
    """src/uydu.js içindeki bolge() ile aynı olmalı."""
    lon, lat = U.lonlat(*U.merc(x + .5, y + .5, z))
    if lat >= 39.9:
        return "marmara" if lon < 31.2 else "karadeniz"
    return "ege" if lon < 30.5 else "dogu"


def karolar(lon, lat, z, km):
    n, s = 2 ** z, set()
    for a in (-km, 0, km):
        for b in (-km, 0, km):
            x = (lon + a / 87 + 180) / 360 * n
            y = (1 - np.arcsinh(np.tan(np.radians(lat + b / 111))) / np.pi) / 2 * n
            s |= set(zip(x.astype(int).tolist(), y.astype(int).tolist()))
    return s


def kiyi_noktalari(dosyalar, ulkeler):
    tr = next(shapely.geometry.shape(f["geometry"]) for f in json.load(open(ulkeler))["features"] if f["properties"]["ADM0_A3"] == "TUR").buffer(.03)
    L = []
    for f in dosyalar:
        with rasterio.open(f"/vsizip/{os.path.abspath(f)}") as d:
            w = rasterio.windows.from_bounds(max(25.55, d.bounds.left), 35.75, min(41.7, d.bounds.right), 42.2, d.transform).round_offsets().round_lengths()
            kara, t = ~(d.read(1, window=w) < 0), d.window_transform(w)
        k = np.zeros_like(kara)
        k[:, 1:] |= kara[:, 1:] != kara[:, :-1]
        k[1:] |= kara[1:] != kara[:-1]
        r, c = np.nonzero(k)
        lon, lat = t.c + c * t.a, t.f + r * t.e
        m = shapely.contains_xy(tr, lon, lat)
        L.append((lon[m], lat[m]))
    return tuple(np.concatenate(q) for q in zip(*L))


def main():
    f7, f8, ulkeler, cikti = sys.argv[1:5]
    lon, lat = kiyi_noktalari((f7, f8), ulkeler)
    kok = pathlib.Path(__file__).resolve().parents[2]
    av = np.array(json.loads(subprocess.check_output(["node", "-e", "global.window={};require('./www/data/avlaklar-kaynakli.js');console.log(JSON.stringify(window.BR_KAYNAKLI.map(a=>[a.lon,a.lat])))"], cwd=kok)))
    gerek = {z: karolar(lon, lat, z, km) | karolar(av[:, 0], av[:, 1], z, km) for z, km in SERIT.items()}
    gerek[Z_YAKIN] = karolar(av[:, 0], av[:, 1], Z_YAKIN, YAKIN_KM)

    def antalya(z, x, y):  # uydu.pmtiles içinde zaten var
        (a, u), (b, v) = U.lonlat(*U.merc(x, y, z)), U.lonlat(*U.merc(x + 1, y + 1, z))
        return a >= U.ANTALYA[0] and b <= U.ANTALYA[2] and v >= U.ANTALYA[1] and u <= U.ANTALYA[3]

    gerek = {z: {q for q in s if not antalya(z, *q)} for z, s in gerek.items()}
    kutu, ks = (25.5, 35.7, 44.9, 42.3), set()

    class Kaydet(dict):
        def __missing__(self, q):
            ks.add(q)
            return []
    for z, s in gerek.items():
        list(U.bloklar(kutu, z, Kaydet(), s, blok=2))
    with ThreadPoolExecutor(8) as h:
        sahne = dict(zip(sorted(ks), h.map(lambda q: U.sahneler(q, 5, U.AYLAR), sorted(ks))))
    isler = [i for z, s in gerek.items() for i in U.bloklar(kutu, z, sahne, s, blok=2)]
    print({z: len(s) for z, s in gerek.items()}, len(ks), "kare", len(isler), "blok", time.strftime("%H:%M:%S"), flush=True)
    saydam, ham = U.acik_deniz(f7, f8), {}
    with ProcessPoolExecutor(8) as h:
        for L in h.map(U.blok_yap, isler):
            ham.update(L)
    U.kucult(ham, 9, 8)
    dosya = {}
    for (z, x, y), a in ham.items():
        alfa = np.where(a.any(0), saydam(z, x, y), 0).astype("uint8")
        if not alfa.any():
            continue
        b = io.BytesIO()
        Image.fromarray(np.moveaxis(np.concatenate([U.renk(a), alfa[None]]), 0, -1)).save(b, "WEBP", quality=KALITE, method=5)
        dosya.setdefault(bolge(z, x, y), {})[zxy_to_tileid(z, x, y)] = b.getvalue()
    for ad, T in dosya.items():
        yol = f"{cikti}/uydu-{ad}.pmtiles"
        with open(yol, "wb") as f:
            yz = Writer(f)
            for i in sorted(T):
                yz.write_tile(i, T[i])
            yz.finalize({"tile_type": TileType.WEBP, "tile_compression": Compression.NONE, "min_zoom": 8, "max_zoom": Z_YAKIN,
                         "min_lon_e7": int(kutu[0] * 1e7), "min_lat_e7": int(kutu[1] * 1e7), "max_lon_e7": int(kutu[2] * 1e7), "max_lat_e7": int(kutu[3] * 1e7),
                         "center_zoom": 9, "center_lon_e7": int(30 * 1e7), "center_lat_e7": int(39 * 1e7)},
                        {"attribution": "Contains modified Copernicus Sentinel data 2026"})
        print(yol, len(T), "karo", os.path.getsize(yol) >> 10, "KB", flush=True)


if __name__ == "__main__":
    main()
