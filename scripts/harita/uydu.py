#!/usr/bin/env python3
"""Uygulamanın içindeki uydu görüntüsünü üretir: www/harita/uydu.pmtiles

Kaynak: Copernicus Sentinel-2 L2A gerçek renk görüntüleri (10 m), AWS açık veri deposu "sentinel-cogs".
Lisans ücretsiz ve ticari kullanıma açık; ekranda "Contains modified Copernicus Sentinel data <yıl>" yazılır.
Bulut, tekne ve dalga izleri için en açık günlerin ortancası alınır.

Kullanım: python uydu.py <EMODnet F7_2024.tif.zip> <F8_2024.tif.zip> <çıktı.pmtiles>
Gerekenler: pip install rasterio pillow mgrs pmtiles scipy
"""
import io
import json
import math
import os
import re
import sys
import time
import urllib.request
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

import mgrs
import numpy as np
import rasterio
from PIL import Image
from pmtiles.tile import Compression, TileType, zxy_to_tileid
from pmtiles.writer import Writer
from rasterio.enums import Resampling
from rasterio.vrt import WarpedVRT
from scipy import ndimage

KOK = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/"
TR = (25.6, 35.75, 44.85, 42.2)
ANTALYA = (29.25, 35.95, 32.65, 37.0)
AYLAR = [(2026, 9), (2026, 10), (2026, 8)]  # güneş alçalırken deniz parlaması azdır, bulut da azdır
T = 512          # karo kenarı
Z_TR, Z_ORTA, Z_KIYI = 7, 10, 13  # bütün Türkiye 7'ye, Antalya geneli 10'a, Antalya kıyı şeridi 13'e kadar
KIYI_KM = 3.0    # kıyının iki yanında tutulan şerit
CEVRE = 2 * math.pi * 6378137
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY="4", GDAL_HTTP_RETRY_DELAY="1",
                  CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif", VSI_CACHE="TRUE", GDAL_CACHEMAX="400")


def karo_no(lon, lat, z):
    n = 2 ** z
    return int((lon + 180) / 360 * n), int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)


def merc(x, y, z):
    b = CEVRE / 2 ** z
    return x * b - CEVRE / 2, CEVRE / 2 - y * b


def lonlat(mx, my):
    return math.degrees(mx / 6378137), math.degrees(math.atan(math.sinh(my / 6378137)))


def getir(url):
    for i in range(4):
        try:
            return urllib.request.urlopen(url, timeout=40).read()
        except Exception:
            if i == 3:
                raise


def sahneler(kod, kac, ay):
    """Bir MGRS karesi için en açık günler."""
    b = re.match(r"(\d+)(\w)(\w\w)", kod).groups()
    yollar = []
    for y, a in ay:
        t = getir(f"{KOK}?list-type=2&delimiter=/&prefix=sentinel-s2-l2a-cogs/{int(b[0])}/{b[1]}/{b[2]}/{y}/{a}/").decode()
        yollar += re.findall(r"<Prefix>([^<]+_L2A/)</Prefix>", t)
    L = []

    def bak(p):
        try:
            return json.loads(getir(f"{KOK}{p}{p.split('/')[-2]}.json"))["properties"]
        except Exception:
            return {}

    with ThreadPoolExecutor(6) as h:
        bilgi = list(h.map(bak, yollar))
    for p, o in zip(yollar, bilgi):
        L.append((o.get("eo:cloud_cover", 100) + 0.5 * o.get("s2:nodata_pixel_percentage", 100), p))
    return [KOK + p + "TCI.tif" for _, p in sorted(L)[:kac]]


def kareler(kutu):
    m, s = mgrs.MGRS(), set()
    x0, y0, x1, y1 = kutu
    for lat in np.arange(y0, y1 + .2, .2):
        for lon in np.arange(x0, x1 + .2, .2):
            s.add(m.toMGRS(min(lat, y1), min(lon, x1), MGRSPrecision=0))
    return sorted(s)


def ortanca(sahne, kutu, w, h):
    """Mercator kutusunda, kapsayan sahnelerin ortancası; veri yoksa 0."""
    # Dosyadaki hazır küçük kopyalardan (20, 40, 80, 160 m) yeterli olan en kabası okunur
    m = (kutu[2] - kutu[0]) / w * 0.8
    kopya = {} if m < 20 else {"overview_level": min(3, int(math.log2(m / 20)))}
    x0, y0, x1, y1 = kutu
    tr = rasterio.transform.from_bounds(x0, y0, x1, y1, w, h)

    def oku(u):
        try:
            with rasterio.open(u, **kopya) as d, WarpedVRT(d, crs="EPSG:3857", transform=tr, width=w, height=h, resampling=Resampling.bilinear, nodata=0) as v:
                return v.read()
        except rasterio.errors.RasterioError as e:
            print("okunamadı", u, e, flush=True)
            return None

    with ThreadPoolExecutor(16) as p:
        a = [q for q in p.map(oku, sahne) if q is not None and q.any()]
    if not a:
        return np.zeros((3, h, w), "uint8")
    a = np.stack(a)
    n = a.any(1).sum(0)  # pikselde verisi olan sahne sayısı
    a[np.broadcast_to(~a.any(1, keepdims=True), a.shape)] = 255  # verisizler sıralamada sona gider
    a.sort(axis=0)
    sira = np.broadcast_to((np.maximum(n - 1, 0) * 2 // 5)[None, None], (1, 3, h, w))  # %40'lık değer: ortancadan biraz koyu, ince bulutu dışarıda bırakır
    return np.where(n > 0, np.take_along_axis(a, sira, 0)[0], 0).astype("uint8")


def renk(a):
    """Koyu deniz ve kıyı telefonda seçilsin diye gölgeleri açar."""
    f = a.astype("float32") / 255
    f = np.clip(f * 1.12, 0, 1) ** 0.72
    return (f * 255).astype("uint8")


def blok_yap(is_):
    """Bir blok karoyu üretir; ayrı süreçte çalışır."""
    z, ex, ey, nx, ny, ic, sahne = is_
    x0, y1 = merc(ex, ey, z)
    x1, y0 = merc(ex + nx, ey + ny, z)
    a = ortanca(sahne, (x0, y0, x1, y1), nx * T, ny * T)
    print("  blok", z, ex, ey, time.strftime("%H:%M:%S"), flush=True)
    return [((z, x, y), a[:, (y - ey) * T:(y - ey + 1) * T, (x - ex) * T:(x - ex + 1) * T].copy()) for x, y in ic]


def bloklar(kutu, z, sahne, gerek=None, blok=4):
    xa, ya = karo_no(kutu[0], kutu[3], z)
    xb, yb = karo_no(kutu[2], kutu[1], z)
    for by in range(ya, yb + 1, blok):
        for bx in range(xa, xb + 1, blok):
            ic = [(x, y) for y in range(by, min(by + blok, yb + 1)) for x in range(bx, min(bx + blok, xb + 1)) if gerek is None or (x, y) in gerek]
            if not ic:
                continue
            ex, ey = min(q[0] for q in ic), min(q[1] for q in ic)
            nx, ny = max(q[0] for q in ic) - ex + 1, max(q[1] for q in ic) - ey + 1
            (b, k), (d, g) = lonlat(*merc(ex, ey, z)), lonlat(*merc(ex + nx, ey + ny, z))
            ks = kareler((max(b, kutu[0]), max(g, kutu[1]), min(d, kutu[2]), min(k, kutu[3])))
            yield z, ex, ey, nx, ny, ic, [u for q in ks for u in sahne[q]]


def kiyi_karolari(f7):
    """EMODnet kara/deniz sınırının iki yanındaki en ayrıntılı karolar."""
    d = rasterio.open(f"/vsizip/{os.path.abspath(f7)}")
    w = rasterio.windows.from_bounds(*ANTALYA, d.transform).round_offsets().round_lengths()
    kara, tw = ~(d.read(1, window=w) < 0), d.window_transform(w)
    kiyi = np.zeros_like(kara)
    kiyi[:, 1:] |= kara[:, 1:] != kara[:, :-1]
    kiyi[1:] |= kara[1:] != kara[:-1]
    dl, db = KIYI_KM / 89, KIYI_KM / 111
    return {karo_no(lon + a, lat + b, Z_KIYI) for lon, lat in (tw * (c, r) for r, c in zip(*np.nonzero(kiyi)))
            for a in (-dl, 0, dl) for b in (-db, 0, db)}


def acik_deniz(f7, f8):
    """Karo için saydamlık: karadan 2,5 km açıkta azalmaya başlar, 6 km'de biter. Açık denizde sahneler yamalı durur, bilgi de taşımaz."""
    k, parca, t0 = 4, [], None
    for f in (f7, f8):
        with rasterio.open(f"/vsizip/{os.path.abspath(f)}") as d:
            e = d.read(1, out_shape=(d.height // k, d.width // k), resampling=Resampling.nearest)
            t = d.transform * d.transform.scale(d.width / e.shape[1], d.height / e.shape[0])
        if t0 is None:
            t0 = t
        else:
            e = e[:, max(0, round((t0.c + parca[0].shape[1] * t0.a - t.c) / t.a)):]
        parca.append(e)
    n = min(q.shape[0] for q in parca)
    deniz = np.concatenate([q[:n] for q in parca], 1) < 0
    km = ndimage.distance_transform_edt(deniz, sampling=(-t0.e * 111, t0.a * 87))

    def al(z, x, y):
        x0, y1 = merc(x, y, z)
        r = CEVRE / 2 ** z / T
        lon = np.degrees((x0 + (np.arange(T) + .5) * r) / 6378137)
        lat = np.degrees(np.arctan(np.sinh((y1 - (np.arange(T) + .5) * r) / 6378137)))
        s, u = (lat - t0.f) / t0.e - .5, (lon - t0.c) / t0.a - .5
        q = ndimage.map_coordinates(km, np.meshgrid(s, u, indexing="ij"), order=1, mode="nearest")
        return (np.clip((6 - q) / 3.5, 0, 1) * 255).astype("uint8")
    return al


def main():
    f7, f8, cikti = sys.argv[1:4]
    saydam = acik_deniz(f7, f8)
    ham, webp = {}, {}

    def kucult(z, son):
        """z+1 düzeyindeki ham karolardan z, z-1 … son düzeylerini üretir."""
        for q in range(z, son - 1, -1):
            for x, y in {(a >> 1, b >> 1) for k, a, b in list(ham) if k == q + 1}:
                t = np.zeros((3, T, T), "uint8")
                for i in (0, 1):
                    for j in (0, 1):
                        c = ham.get((q + 1, 2 * x + i, 2 * y + j))
                        if c is not None:
                            c = c.astype("uint16")
                            t[:, j * T // 2:(j + 1) * T // 2, i * T // 2:(i + 1) * T // 2] = (c[:, ::2, ::2] + c[:, 1::2, ::2] + c[:, ::2, 1::2] + c[:, 1::2, 1::2]) // 4
                ham[(q, x, y)] = t

    def sahne_bul(kutu, kac, ay):
        ks = kareler(kutu)
        with ThreadPoolExecutor(8) as h:
            return dict(zip(ks, h.map(lambda q: sahneler(q, kac, ay), ks)))

    gerek = kiyi_karolari(f7)
    tr, an = sahne_bul(TR, 3, AYLAR[:1]), sahne_bul(ANTALYA, 5, AYLAR)
    print("kıyı karosu", len(gerek), "sahneler hazır", time.strftime("%H:%M:%S"), flush=True)
    isler = list(bloklar(TR, Z_TR, tr, blok=1)) + list(bloklar(ANTALYA, Z_ORTA, an, blok=2))
    for z in range(Z_ORTA + 1, Z_KIYI + 1):
        k = Z_KIYI - z
        isler += bloklar(ANTALYA, z, an, {(x >> k, y >> k) for x, y in gerek}, blok=2 if z == 11 else 4)
    print(len(isler), "blok", flush=True)
    with ProcessPoolExecutor(5) as h:
        for L in h.map(blok_yap, isler):
            ham.update(L)
    kucult(Z_TR - 1, 3)
    kucult(Z_ORTA - 1, Z_TR + 1)
    for (z, x, y), a in ham.items():
        if a.any():
            b = io.BytesIO()
            alfa = np.where(a.any(0), saydam(z, x, y), 0).astype("uint8")
            if not alfa.any():
                continue
            Image.fromarray(np.moveaxis(np.concatenate([renk(a), alfa[None]]), 0, -1)).save(b, "WEBP", quality=68, method=5)
            webp[zxy_to_tileid(z, x, y)] = b.getvalue()

    with open(cikti, "wb") as f:
        yz = Writer(f)
        for i in sorted(webp):
            yz.write_tile(i, webp[i])
        yz.finalize({"tile_type": TileType.WEBP, "tile_compression": Compression.NONE, "min_zoom": 3, "max_zoom": Z_KIYI,
                     "min_lon_e7": int(TR[0] * 1e7), "min_lat_e7": int(TR[1] * 1e7), "max_lon_e7": int(TR[2] * 1e7), "max_lat_e7": int(TR[3] * 1e7),
                     "center_zoom": 6, "center_lon_e7": int(30.8 * 1e7), "center_lat_e7": int(36.6 * 1e7)},
                    {"attribution": "Contains modified Copernicus Sentinel data 2026"})
    print(cikti, os.path.getsize(cikti) >> 10, "KB")


if __name__ == "__main__":
    main()
