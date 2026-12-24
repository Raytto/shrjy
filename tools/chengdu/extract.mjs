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
  const pidu = /const piduData='([A-Za-z0-9+/=]+)'/.exec(source)?.[1];
  const payload = main || extra || pidu, extension = main && extra;
  // The uncompressed shoreline table is an array literal. Decode only
  // its numeric arrays and quoted names, without running any input code.
  const mesh = /const southLakeGeometry=(\[[^;]+\]);/.exec(source)?.[1];
  const lakes = mesh ? JSON.parse(mesh.replace(/,\s*]/g, ']')).map(
    ([name, bounds, vertices, rings, water, land]) => ({name, bounds, vertices, rings, water, land})
  ) : [];
  const campus = /const qingshuiWater=(\[[^;]+\]);/.exec(source)?.[1];
  if (campus) {
    const [name,bounds,vertices,rings,water,land]=JSON.parse(campus);
    lakes.push({name,bounds,vertices,rings,water,land});
  }
  const cover = /const piduGround='([A-Za-z0-9+/=]+)'/.exec(source)?.[1];
  let ground;
  if (cover) {
    const bytes = Buffer.from(cover,'base64'), cells = Buffer.alloc(1024*1024);
    let n=0;
    for (let i=0;i<bytes.length;i++) {
      const key = bytes[i], count = (key&15) || 16+bytes[++i];
      if (key>>4>12 || !count || n+count>cells.length) throw Error('Invalid ground cover');
      cells.fill(key>>4,n,n+count);
      n+=count;
    }
    if (n!==cells.length) throw Error('Incomplete ground cover');
    ground = {x:-24576,z:-32768,cellMetres:16,width:1024,height:1024,
      attribution:'© OpenStreetMap contributors, Shi et al. via Overture Maps, CMAB v2 and CBMF v2. Modified for the game. See tools/chengdu/footprints.md.',
      codes:['unchanged','fields','grass','parks','construction','residential','school',
        'low-rise','commercial','apartments','industrial','office or retail roof','factory roof'],
      cells:Array.from(cells)};
  }
  if (!payload && !lakes.length && !ground) throw new Error('Missing CDR1 stream, ground grid or lake table');
  const decoder = readFileSync(new URL('../../src/cddata.js', import.meta.url), 'utf8');
  const map = new Script(decoder + '\nCDData').runInNewContext({
    payload, extension, piduData: main && pidu, atob, Blob, DecompressionStream, Response, TextDecoder
  });
  if (payload) await map.load();
  return {
    attribution: '© OpenStreetMap contributors, https://www.openstreetmap.org/copyright',
    license: 'ODbL 1.0, https://opendatacommons.org/licenses/odbl/1-0/',
    coordinates: 'x=(WGS84.lon-104.073)*95540, z=(30.5425-WGS84.lat)*109600. Metres. Roads [x,z,model height], rivers [x,z,full width].',
    roads: map.roads.concat(map.pidu.roads), rivers: map.rivers.concat(map.pidu.rivers), lakes, ...(ground?{ground}:{})
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length !== 4) throw new Error('Usage: node tools/chengdu/extract.mjs INPUT OUTPUT.json');
  const map = await extract(process.argv[2]);
  writeFileSync(process.argv[3], JSON.stringify(map) + '\n', { flag: 'wx' });
  console.log(`Exported ${map.roads.length} roads and paths, ${map.rivers.length} waterways, ${map.lakes.length} lake groups.`);
}
