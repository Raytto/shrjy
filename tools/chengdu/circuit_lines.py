"""Generate the two closed racing-line controls from Sichuan OSM ways.

python -B tools/chengdu/circuit_lines.py /path/sichuan.osm.pbf /path/circuit-lines.js
OSM source © OpenStreetMap contributors, ODbL 1.0. Use the same snapshot as east roads.
"""
import argparse
import json
from pathlib import Path

import osmium

# The two starts are on the long pit straights. Pin the end points of those
# straights to a common X so apron, gantry and the pit wall meet exactly.
# Direction follows the OSM traversal (Tianfu counterclockwise on a north-up map).
VENUES = {1265793625: ("tianfuLine", 34409, 5300), 1288845471: ("shilingLine", 8122, -11679)}


def controls(way, ox, oz):
    points = [(round((n.lon - 104.073) * 95540 - ox, 1),
               round((30.5425 - n.lat) * 109600 - oz, 1)) for n in way.nodes]
    if points[0] != points[-1]:
        raise ValueError("Expected a closed line")
    start = next(i for i, ((x, z), (u, v)) in enumerate(zip(points, points[1:]))
                 if abs(x) < 3 and abs(u) < 3 and z < -45 and v > 45)
    points.pop()
    points = points[start + 1:] + points[:start + 1]
    points[0] = (0, points[0][1])
    points[-1] = (0, points[-1][1])
    return [(0, 0), *points, (0, 0)]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("input")
    parser.add_argument("output")
    args = parser.parse_args()
    lines = {}
    for way in osmium.FileProcessor(args.input, osmium.osm.WAY | osmium.osm.NODE).with_locations().with_filter(
            osmium.filter.EntityFilter(osmium.osm.WAY)).with_filter(osmium.filter.IdFilter(list(VENUES))):
        name, x, z = VENUES[way.id]
        lines[way.id] = controls(way, x, z)
    text = ("// © OpenStreetMap contributors · https://www.openstreetmap.org/copyright · ODbL 1.0\n"
            "// Metres relative to the timing line. Generated with tools/chengdu/circuit_lines.py.\n")
    for key, (name, x, z) in VENUES.items():
        values = lines[key]
        text += f"// way {key} · start ({x},{z}) · +Z south\nconst {name}=[\n"
        for start in range(0, len(values), 7):
            text += " " + json.dumps(values[start:start + 7], separators=(",", ":"))[1:-1] + ",\n"
        text += "];\n"
    Path(args.output).write_text(text, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
