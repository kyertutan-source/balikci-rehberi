#!/usr/bin/env python3
"""Harita altlığının ham verisini Overture Maps'ten (OpenStreetMap kökenli, ODbL) indirir.

Kullanım: python indir.py <çıktı klasörü> [sürüm]
Gerekenler: pip install pyarrow
"""
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlparse

import pyarrow.compute as pc
import pyarrow.dataset as ds
import pyarrow.parquet as pq
from pyarrow import fs

SURUM = "2026-12-16.0"
TR = (25.5, 35.7, 44.9, 42.3)
ANTALYA = (29.25, 35.95, 32.65, 37.15)
KOLON = ["id", "geometry", "names", "subtype", "class"]
ALT = pc.field("subtype")
SINIF = pc.field("class")

ISLER = {
    "tr_kara": ("base", "land", TR, KOLON, ALT == "land"),
    "tr_su": ("base", "water", TR, KOLON, ALT.isin(["lake", "reservoir", "river"])),
    "tr_yer": ("divisions", "division", TR, KOLON + ["population", "country"], ALT.isin(["locality", "neighborhood"])),
    "an_kara": ("base", "land", ANTALYA, KOLON, SINIF.isin(["land", "island", "islet", "beach", "cliff"])),
    "an_su": ("base", "water", ANTALYA, KOLON, ALT != "human_made"),
    "an_yapi": ("base", "infrastructure", ANTALYA, KOLON, SINIF.isin(["pier", "breakwater", "groyne", "quay"])),
    "an_yol": ("transportation", "segment", ANTALYA, KOLON, ALT == "road"),
}


def baglan():
    u = urlparse(os.environ.get("HTTPS_PROXY", ""))
    ek = {}
    if u.hostname:
        ek["proxy_options"] = {"scheme": u.scheme, "host": u.hostname, "port": u.port}
        if u.username:
            ek["proxy_options"].update(username=u.username, password=u.password)
    return fs.S3FileSystem(anonymous=True, region="us-west-2", **ek)


def main():
    out, surum = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else SURUM
    os.makedirs(out, exist_ok=True)
    s3 = baglan()

    def al(ad):
        tema, tip, (x0, y0, x1, y1), kolon, suz = ISLER[ad]
        d = ds.dataset(f"overturemaps-us-west-2/release/{surum}/theme={tema}/type={tip}/", filesystem=s3, format="parquet")
        b = lambda k: pc.field("bbox", k)
        kutu = (b("xmin") < x1) & (b("xmax") > x0) & (b("ymin") < y1) & (b("ymax") > y0)
        t = d.to_table(filter=kutu & suz, columns=kolon)
        pq.write_table(t, os.path.join(out, ad + ".parquet"))
        print(ad, t.num_rows, flush=True)

    with ThreadPoolExecutor(4) as p:
        list(p.map(al, ISLER))


if __name__ == "__main__":
    main()
