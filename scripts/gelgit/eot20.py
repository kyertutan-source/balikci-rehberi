"""EOT20 gelgit modelinden Ege ve Akdeniz bölgelerinin harmonik sabitlerini çıkarır.
Kaynak: https://www.seanoe.org/data/00683/79489/ (85762.zip içindeki ocean_tides.zip), CC BY 4.0.
Marmara ve Karadeniz alınmaz: gelgit orada birkaç cm, modelin hatasıyla aynı büyüklükte.
Kullanım: pip install netCDF4 numpy && python3 scripts/gelgit/eot20.py ocean_tides.zip  (www/data/gelgit-model.js dosyasını yazar)"""
import json, re, sys, zipfile
from pathlib import Path
import netCDF4, numpy as np

KOK = Path(__file__).resolve().parents[2]
SATIR = re.compile(r'\["(\w+)", "[^"]+", "[^"]+", ([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+), \[[^\]]*\], \[([^\]]*)\]\]')
bolge = [(i, float(a), float(b)) for i, _, _, a, b, dz in SATIR.findall((KOK / "www/data/bolgeler.js").read_text("utf-8"))
         if dz.strip() and set(dz.split(", ")) <= {"E", "AK"}]
z, cikti = zipfile.ZipFile(sys.argv[1]), {i: {"km": 0, "sabit": []} for i, *_ in bolge}
for ad in ["M2", "S2", "K1", "O1", "K2", "N2", "P1", "Q1", "2N2"]:
    d = netCDF4.Dataset("x", memory=z.read(f"ocean_tides/{ad}_ocean_eot20.nc"))
    la, lo = d["lat"][:].data, d["lon"][:].data
    R, I = (np.ma.filled(d[k][:], np.nan).astype(float) for k in ("real", "imag"))
    for i, a, b in bolge:
        y, x = abs(la - a).argmin(), abs(lo - b).argmin()
        L = [(float(np.hypot((la[p] - a) * 111, (lo[q] - b) * 111 * np.cos(np.radians(a)))), p, q)
             for p in range(y - 4, y + 5) for q in range(x - 4, x + 5) if np.isfinite(R[p, q]) and (R[p, q] or I[p, q])]
        km, p, q = min(L)
        c = complex(R[p, q], I[p, q])
        cikti[i]["km"] = round(km)
        cikti[i]["sabit"].append([ad, round(abs(c), 2), round(float(np.degrees(np.angle(c))) % 360, 1)])
govde = ",\n".join(f"  {k}: {json.dumps(v)}" for k, v in cikti.items())
(KOK / "www/data/gelgit-model.js").write_text(
    "// scripts/gelgit/eot20.py üretir, elle değiştirme. EOT20 (Hart-Davis ve diğerleri, 2021), CC BY 4.0.\n"
    "// km: bölgeye en yakın model noktasının uzaklığı; sabit: [bileşen, genlik cm, Greenwich fazı °]\n"
    f"window.BR_GELGIT_MODEL = {{\n{govde}\n}};\n", "utf-8")
print(len(cikti), "bölge, en uzak nokta", max(v["km"] for v in cikti.values()), "km")
