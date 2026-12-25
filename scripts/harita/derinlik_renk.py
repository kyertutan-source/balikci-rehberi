#!/usr/bin/env python3
"""Renkli derinlik katmanının verisini üretir: www/harita/derinlik-renk.pmtiles (z3-10)

Kaynak ve lisans derinlik.py ile aynı: EMODnet Bathymetry DTM 2024, CC BY 4.0.
Her karo 260 x 780 gri bir WebP'dir; üst üste üç kat, her yanda 2 piksel pay:
  1. derinlik  kod = 255 * ln(1 + m/12) / ln(1 + 5000/12)
  2. kıyıya uzaklık  0-800 m
  3. deniz tabanının gölgesi, 128 düz
Rengi src/derinlik-isci.js verir. z10 yalnız Türkiye kıyısının 12 km çevresinde vardır, ötesi z9'dan büyütülür.

Kullanım: python derinlik_renk.py <F7.zip> <F8.zip> <ne_10m_admin_0_countries.geojson> <çıktı.pmtiles>
"""
import io
import os
import sys

import numpy as np
import rasterio
from PIL import Image
from pmtiles.tile import Compression, TileType, zxy_to_tileid
from pmtiles.writer import Writer
from scipy import ndimage

import uydu as U
from uydu_kiyilar import karolar, kiyi_noktalari

KUTU = (23.3, 33.8, 42.95, 43.1)
T, PAY = 256, 2


def oku(dosyalar):
    a, t0, sag = [], None, 0
    for f in dosyalar:
        with rasterio.open(f"/vsizip/{os.path.abspath(f)}") as d:
            e, t = d.read(1), d.transform
        if t0 is None:
            t0, sag = t, t.c + e.shape[1] * t.a
        else:
            e = e[:, round((sag - t.c) / t.a):]
        a.append(e)
    return np.concatenate(a, 1), t0


def serit(e, deniz):
    """Bir şeridin üç katı: derinlik kodu, kıyıya uzaklık, gölge (hepsi 0-255)."""
    # Karanın içine en yakın deniz karesinin değeri yazılır ki kıyı çizgisine kadar renk olsun
    d = np.where(deniz, -e, 0).astype("float32")
    if deniz.any():
        i, j = ndimage.distance_transform_edt(~deniz, return_distances=False, return_indices=True)
        d = d[i, j]
        del i, j
        d = np.where(deniz, d, ndimage.gaussian_filter(d, 1.5))
    kiyi = np.clip(ndimage.distance_transform_edt(deniz, sampling=(115.6, 115.6 * .79)), 0, 800).astype("float32")
    kod = (np.log1p(d / 12) / np.log1p(5000 / 12) * 255).astype("float32")
    # Gölge: ışık kuzeybatıdan. Eğim büyük derinlikte abartısız kalsın diye logaritmik derinlikten alınır.
    gy, gx = np.gradient(ndimage.gaussian_filter(kod, 1.6))
    return kod, kiyi / 800 * 255, 128 + 127 * np.tanh((gx / .79 + gy) * -.16)  # kuzeybatıya bakan yamaç açık


def main():
    f7, f8, ulkeler, cikti = sys.argv[1:5]
    e, t = oku((f7, f8))
    deniz, N, PAYS = e < 0, 1024, 72
    katlar = [np.empty(e.shape, "float16") for _ in range(3)]
    for a in range(0, e.shape[0], N):  # bellek için şerit şerit; paylar komşu şeritten gelir
        u, b = max(a - PAYS, 0), min(a + N, e.shape[0])
        ic = slice(a - u, b - u)
        for hedef, k in zip(katlar, serit(e[u:b + PAYS], deniz[u:b + PAYS])):
            hedef[a:b] = k[ic]
    del e
    lon, lat = kiyi_noktalari((f7, f8), ulkeler)
    gerek10 = karolar(lon, lat, 10, 12)
    yaz = {}
    for z in range(10, 2, -1):
        if z < 9:  # küçülen düzeyler: kaynak iki kat kabalaştırılır
            n, m = (katlar[0].shape[0] // 2) * 2, (katlar[0].shape[1] // 2) * 2
            katlar = [((k[:n:2, :m:2] / 4 + k[1:n:2, :m:2] / 4) + (k[:n:2, 1:m:2] / 4 + k[1:n:2, 1:m:2] / 4)) for k in katlar]
            t = t * t.scale(2)
            deniz = deniz[:n:2, :m:2] | deniz[1:n:2, :m:2] | deniz[:n:2, 1:m:2] | deniz[1:n:2, 1:m:2]
        xa, ya = U.karo_no(KUTU[0], KUTU[3], z)
        xb, yb = U.karo_no(KUTU[2], KUTU[1], z)
        say = 0
        for y in range(ya, yb + 1):
            for x in range(xa, xb + 1):
                if z == 10 and (x, y) not in gerek10:
                    continue
                x0, y1 = U.merc(x, y, z)
                r = U.CEVRE / 2 ** z / T
                q = np.arange(-PAY, T + PAY) + .5
                lo = np.degrees((x0 + q * r) / 6378137)
                la = np.degrees(np.arctan(np.sinh((y1 - q * r) / 6378137)))
                kr = np.meshgrid((la - t.f) / t.e - .5, (lo - t.c) / t.a - .5, indexing="ij")
                a, b = kr[0].min(), kr[1].min()
                k = (slice(max(int(a) - 1, 0), max(int(kr[0].max()) + 3, 1)), slice(max(int(b) - 1, 0), max(int(kr[1].max()) + 3, 1)))
                if not deniz[k].any():
                    continue
                kr = [kr[0] - k[0].start, kr[1] - k[1].start]
                g = np.concatenate([ndimage.map_coordinates(w[k].astype("float32"), kr, order=1, mode="nearest") for w in katlar])
                b = io.BytesIO()
                Image.fromarray(np.clip(g + .5, 0, 255).astype("uint8")).convert("RGB").save(b, "WEBP", quality=82, method=6)
                yaz[zxy_to_tileid(z, x, y)] = b.getvalue()
                say += len(b.getvalue())
        print(z, say >> 10, "KB", flush=True)
    with open(cikti, "wb") as f:
        yz = Writer(f)
        for i in sorted(yaz):
            yz.write_tile(i, yaz[i])
        yz.finalize({"tile_type": TileType.WEBP, "tile_compression": Compression.NONE, "min_zoom": 3, "max_zoom": 10,
                     **{k: int(v * 1e7) for k, v in zip(("min_lon_e7", "min_lat_e7", "max_lon_e7", "max_lat_e7"), KUTU)},
                     "center_zoom": 6, "center_lon_e7": int(30.8 * 1e7), "center_lat_e7": int(36.6 * 1e7)},
                    {"attribution": "EMODnet Bathymetry 2024, CC BY 4.0"})
    print(cikti, len(yaz), "karo", os.path.getsize(cikti) >> 10, "KB")


if __name__ == "__main__":
    main()
