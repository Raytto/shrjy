// Read a CDR1 database from a source module or the self-contained game.
// Run only this checkout's trusted decoder. The input is never evaluated.
import { readFileSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { gunzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export async function extract(input) {
  let source = readFileSync(input, 'utf8');
  if (source.includes('/*chengdu-gzip-1*/')) {
    const game = /const bytes=atob\('([A-Za-z0-9+/=]+)'\)/.exec(source)?.[1];
    if (!game) throw new Error('Missing game stream');
    source = gunzipSync(Buffer.from(game, 'base64'), { maxOutputLength: 64 << 20 }).toString('utf8');
  }
  const extra = /const extension='([A-Za-z0-9+/=]+)'/.exec(source)?.[1];
  const main = /const payload='([A-Za-z0-9+/=]+)'/.exec(source)?.[1];
  const payload = main || extra, extension = main && extra;
  // The uncompressed shoreline table is an array literal. Decode only
  // its numeric arrays and quoted names, without running any input code.
  const mesh = /const southLakeGeometry=(\[[^;]+\]);/.exec(source)?.[1];
  const lakes = mesh ? JSON.parse(mesh.replace(/,\s*]/g, ']')).map(
    ([name, bounds, vertices, rings, water, land]) => ({name, bounds, vertices, rings, water, land})
  ) : [];
  if (!payload && !mesh) throw new Error('Missing CDR1 stream or lake table');
  const decoder = readFileSync(new URL('../../src/cddata.js', import.meta.url), 'utf8');
  const map = new Script(decoder + '\nCDData').runInNewContext({
    payload, extension, atob, Blob, DecompressionStream, Response, TextDecoder
  });
  if (payload) await map.load();
  return {
    attribution: '© OpenStreetMap contributors, https://www.openstreetmap.org/copyright',
    license: 'ODbL 1.0, https://opendatacommons.org/licenses/odbl/1-0/',
    coordinates: 'x=(WGS84.lon-104.073)*95540, z=(30.5425-WGS84.lat)*109600. Metres. Roads [x,z,model height], rivers [x,z,full width].',
    roads: map.roads || [], rivers: map.rivers || [], lakes
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length !== 4) throw new Error('Usage: node tools/chengdu/extract.mjs INPUT OUTPUT.json');
  const map = await extract(process.argv[2]);
  writeFileSync(process.argv[3], JSON.stringify(map) + '\n', { flag: 'wx' });
  console.log(`Exported ${map.roads.length} roads and paths, ${map.rivers.length} waterways, ${map.lakes.length} lake groups.`);
}
