"""Regenerate the two survey data modules to a review directory.

python -s tests/longquan-source.py sichuan.osm.pbf Copernicus_DSM_COG_10_N30_00_E104_00_DEM.tif review/
Uses OSM via pyosmium, NumPy, SciPy and tifffile + imagecodecs.
Inputs, attribution and the local vertical datum are in longquan-survey.md.
No network requests and no writes to the game tree by default.
"""

import argparse
import base64
from hashlib import sha256
from pathlib import Path

import numpy as np
import osmium
import tifffile
from scipy.ndimage import gaussian_filter1d, map_coordinates
from scipy.interpolate import CubicSpline

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("osm", type=Path)
parser.add_argument("tif", type=Path)
parser.add_argument("output", type=Path)
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
ways = [
    1056370693,
    1056370694,
    1319794134,
    1379229833,
    1379229832,
    1379229824,
    1379229823,
    845790147,
]
survey = {}


class Roads(osmium.SimpleHandler):
    def way(self, way):
        if way.id in ways:
            survey[way.id] = [(node.lon, node.lat) for node in way.nodes]


Roads().apply_file(str(args.osm), locations=True, idx="flex_mem")
for a, b in zip(ways, ways[1:]):
    if survey[a][-1] != survey[b][0]:
        raise ValueError(f"Road gap after way {a}. Review the OSM snapshot.")
lonlat = np.vstack([survey[w][:-1] for w in ways])
line = lonlat * [95540, -109600] + [-104.073 * 95540, 30.5425 * 109600]
x, z = line.T
chainage = np.r_[0, np.linalg.norm(np.diff(line, axis=0), axis=1).cumsum()]

# The 1 arcsecond, pixel-is-point sheet starts at 104°E, 31°N. Only
# two adjacent compressed blocks intersect the test and game rectangle.
blocks = []
hashes = {
    4: "1ac3ac7a60bfbf972639073cc76e05fcceb4ababa9844c7664a80b6a3053da03",
    5: "62926abe24482162c1dbb3bf1776cb2da8080867577a951b14f19174c77f2606",
}
with tifffile.TiffFile(args.tif) as tif, args.tif.open("rb") as src:
    page = tif.pages[0]
    for i, digest in hashes.items():
        src.seek(page.dataoffsets[i])
        data = src.read(page.databytecounts[i])
        if sha256(data).hexdigest() != digest:
            raise ValueError(f"Unexpected DEM block {i}. Verify the input version.")
        blocks.append(page.decode(data, i)[0][0, :, :, 0])
raster = np.hstack(blocks).astype(float)


def sample(x, z):
    return map_coordinates(
        raster, [(31 - 30.5425 + z / 109600) * 3600 - 1024, (0.073 + x / 95540) * 3600], order=1
    )


def course(length=8085, sigma=11):
    # Smooth the measured road without unravelling the hairpins.
    t = np.arange(0, length + 1)
    r = np.array([np.interp(t, chainage, y) for y in (x, z)]).T
    r = gaussian_filter1d(r, sigma, axis=0, mode="nearest")
    # Flat approach and a straight line for two standing starts.
    for a, b, start, delta in [
        (0, 134, np.array([19744, -1395]), np.array([0.86, -0.12])),
        (-1, -163, r[-1], (r[-1] - r[-101]) / 100),
    ]:
        u = np.arange(abs(a - b))
        weight = np.clip((u - 42) / (u[-1] - 42), 0, 1)
        weight = weight * weight * (3 - 2 * weight)
        idx = u if a == 0 else -u - 1
        r[idx] = weight[:, None] * r[idx] + (1 - weight[:, None]) * (
            start + (u if a == 0 else -u)[:, None] * delta
        )
    d = np.r_[0, np.linalg.norm(np.diff(r, axis=0), axis=1).cumsum()]
    st = np.linspace(0, d[-1], int(d[-1] / 4) + 1)
    q = CubicSpline(d, r)(st)
    return st, q


s, xy = course(sigma=11, length=7685)
elev = sample(*xy.T)
full, extended = course(sigma=11, length=9510)
y = np.interp(s, full, gaussian_filter1d(sample(*extended.T), 30))


def fade(a, b, t):
    t = np.clip((t - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


road = (y - 540.16) * fade(121, 516, s)
finish = round(y.max() - 540.16, 1)
road = finish + (road - finish) * fade(122, 463, s[-1] - s)
platform = np.argmin(np.linalg.norm(xy - [21888, -1434], axis=1))
shelf = round(road[platform], 1)
road = shelf + (road - shelf) * fade(22, 126, np.abs(s - s[platform]))
q = np.linspace(0, s[-1], round(s[-1] / 8) + 1)
sm = CubicSpline(s, np.c_[xy, road])(q)
pts = np.rint((sm - [19744, -1395, 0]) * [100, 100, 100]).astype("int32")
diff = np.vstack([pts[0], np.diff(pts, axis=0)])
print(
    "s",
    s[-1],
    "max",
    finish,
    "maxgrade",
    np.max(abs(np.gradient(road, s))),
    "shelf",
    shelf,
    s[platform],
    sm[-1],
    len(q),
)
with open(args.output / "longquan-road.js", "w", encoding="utf8", newline="\n") as out:
    print(" // G318 · Oupeng Avenue to Shanquan. Delta centimetres [east, south, rise].", file=out)
    print(
        " // Centre line © OpenStreetMap contributors, ODbL 1.0 · openstreetmap.org/copyright.",
        file=out,
    )
    print(" // Vertical profile from the same Copernicus DSM as longquan-relief.js.", file=out)
    print(
        " // Rebuild with tests/longquan-source.py. These are playable game coordinates.", file=out
    )
    print(" const roadSurvey=[", file=out)
    for i in range(0, len(diff), 9):
        print("   " + ",".join(map(str, diff[i : i + 9].ravel())) + ",", file=out)
    print(" ];", file=out)
x, z = np.meshgrid(np.arange(19744, 24545, 32), np.arange(-2688, 1153, 32))
r = sample(x, z)
with open(args.output / "longquan-relief.js", "w", encoding="utf8", newline="\n") as out:
    print(" // 151 × 121, 32 m step from NW; height in two-metre units above 510 m.", file=out)
    print(
        " // produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.",
        file=out,
    )
    print(" const reliefSurvey=", file=out)
    raw = base64.b64encode(np.rint((r - 510) / 2).astype("u1").tobytes()).decode()
    for i in range(0, len(raw), 120):
        print("   '" + raw[i : i + 120] + ("'" + "+" if i + 120 < len(raw) else "';"), file=out)
print(
    "elevation",
    r.min(),
    r.max(),
    "start",
    elev[0],
    "end",
    elev[-1],
    "peak",
    y.max(),
    "mean error",
    np.mean(abs(road - elev + 540.16)),
)
