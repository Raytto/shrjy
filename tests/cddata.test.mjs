import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { Script } from 'node:vm';
import { sourceReader } from '../tools/sources.mjs';

const reader = sourceReader(new URL('../src/', import.meta.url));
const src = reader.read('cddata.js');
const map = new Script(src + '\nCDData').runInNewContext({
  atob, Blob, DecompressionStream, Response, TextDecoder
});
const pending = map.load();
assert.equal(map.load(), pending);
const roads = await pending;
const cars = roads.filter(r => r.kind !== 'pedestrian');
const ring = cars.filter(r => r.kind === 'motorway' && !r.link && /^四环路[东西南北]段$/u.test(r.name));
const second = cars.filter(r => r.name === '二环高架路');

test('CDR1 loads once, without external resources, in the legacy coordinate frame', async () => {
  assert.equal(await map.load(), map.roads);
  assert.equal(roads, map.roads);
  assert.deepEqual(Array.from(map.xy(104.073, 30.5425)), [0, 0]);
  const [x, z] = map.xy(104.074, 30.5435);
  assert.ok(Math.abs(x - 95.54) < 1e-6 && Math.abs(z + 109.6) < 1e-6);
  assert.ok(Buffer.byteLength(src) < 1250000);
  assert.ok(cars.length > 20000 && roads.length - cars.length > 2800);
  assert.ok(map.rivers.length > 230);
});

test('Roads and water preserve valid geometry, section widths and continuous grades', () => {
  const kinds = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary',
    'unclassified', 'residential', 'service', 'living_street', 'pedestrian']);
  for (const group of [roads, map.rivers]) {
    const river = group === map.rivers;
    group.forEach((r, id) => {
      assert.equal(r.id, id);
      assert.equal(typeof r.name, 'string');
      assert.ok(r.pts.length >= 2 && r.width > 0);
      if (river) {
        assert.ok(['river', 'canal', 'stream'].includes(r.kind));
      } else {
        assert.ok(kinds.has(r.kind));
        assert.ok(r.kind === 'pedestrian' ? r.lanes === 0 : r.lanes >= 1);
        for (const flag of ['bridge', 'tunnel', 'oneway', 'link']) assert.equal(typeof r[flag], 'boolean');
      }
      r.pts.forEach(([x, z, value], i) => {
        assert.ok(Number.isFinite(x + z + value));
        if (river) assert.ok(value > 0 && value <= 146);
        if (i === 0) return;
        const [px, pz, prev] = r.pts[i - 1];
        const run = Math.hypot(x - px, z - pz);
        assert.ok(run > 0, 'Repeated point on ' + id);
        if (!river) {
          const limit = r.kind === 'pedestrian' ? .47 : .1;
          assert.ok(Math.abs(value - prev) <= run * limit, 'Excess grade on ' + id);
        }
      });
    });
  }
});

function graph(rs) {
  const links = new Map();
  function edge(a, b) {
    if (!links.has(a)) links.set(a, []);
    links.get(a).push(b);
  }
  for (const r of rs) {
    for (let i = 1; i < r.pts.length; i++) {
      const a = String(r.pts[i - 1]), b = String(r.pts[i]);
      edge(a, b);
      if (!r.oneway) edge(b, a);
    }
  }
  return links;
}

function reach(links, a) {
  const seen = new Set(), stack = [a];
  while (stack.length) {
    const p = stack.pop();
    if (seen.has(p)) continue;
    seen.add(p);
    for (const q of links.get(p) || []) stack.push(q);
  }
  return seen;
}

test('Each direction of G4202 and Second Ring Expressway is a single closed circuit', () => {
  for (const rs of [ring, second]) {
    assert.ok(rs.length > 80);
    const g = graph(rs), first = g.keys().next().value;
    for (const next of g.values()) {
      assert.equal(next.length, 1);
      assert.ok(g.has(next[0]));
    }
    const a = reach(g, first), other = [...g.keys()].find(p => !a.has(p));
    assert.ok(other);
    const b = reach(g, other);
    assert.equal(a.size + b.size, g.size);
    assert.ok(a.size > 600 && b.size > 600);
  }
});

test('G4202 connects through city streets to both Second Ring decks and the G318 mountain seam', () => {
  const seen = reach(graph(cars), String(ring[0].pts[0]));
  assert.ok(seen.has('21600,-1198.2,0'));
  assert.ok(seen.has('-924.8,-12958.5,-7.6'));
  for (const r of ring.concat(second)) assert.ok(seen.has(String(r.pts[0])));
  const heads = [[-2120, -2994.7, 7.88], [1080, -3018.6, 8.1], [184.2, -4880, 8.25]];
  for (const p of heads) assert.ok(seen.has(String(p)));
  assert.ok(map.rivers.some(r => r.name === '锦江' && r.pts.some(p => String(p) === '226.6,-4880,146')));
});

function closestDeck(name, x, z) {
  let best = Infinity, y = 0;
  for (const r of cars) {
    if (r.name !== name) continue;
    for (let j = 1; j < r.pts.length; j++) {
      const [u, v, h] = r.pts[j - 1], [a, b, k] = r.pts[j];
      const dx = a - u, dz = b - v;
      const t = Math.max(0, Math.min(1, ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz)));
      const d = Math.hypot(u + t * dx - x, v + t * dz - z);
      if (d < best) {
        best = d;
        y = h + t * (k - h);
      }
    }
  }
  assert.ok(best < 6, name);
  return y;
}

test('Elevated merges meet at road level and keep multilevel junction profiles', () => {
  const merges = [
    ['人南立交', '人民南路四段', -818, -8704],
    ['成温立交 · 快速公交专用道', '二环高架路', -5149, -13846],
    ['天府立交', '天府大道北段', -732, -6104]
  ];
  for (const [r, s, x, z] of merges) {
    const a = closestDeck(r, x, z), b = closestDeck(s, x, z);
    assert.ok(a > 8 && Math.abs(a - b) < .15);
  }
  for (const [name, height] of [['成温立交', 31], ['营门口立交', 27], ['人南立交', 14], ['天府立交', 14]]) {
    assert.ok(cars.some(r => r.name.includes(name) && r.pts.some(p => p[2] > height)));
  }
  assert.ok(cars.some(r => r.name === '科华南路' && r.tunnel && r.pts.some(p => p[2] < -7)));
});
