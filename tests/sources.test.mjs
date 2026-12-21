import hospitals from '../hosting/online/hospitals.mjs';
import motorStops from '../hosting/online/motor-stops.mjs';
import { gearCatalog, emptyPackSize,guns,vests } from '../hosting/online/gear-catalog.mjs';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Script } from 'node:vm';
import { build, unpack } from '../build.mjs';
import { foodMenu, riverMenu } from '../hosting/online/river-menu.mjs';
import { stallCatalog } from '../hosting/online/chengdu-checkout.mjs';
import { hosted } from '../build-hosted.mjs';
import { characterFields } from '../hosting/online/character.mjs';
import { sceneDamage } from '../hosting/online/scene-damage.mjs';
import { gameSources, sourceReader } from '../tools/sources.mjs';
import { sourceIndex, lookup } from '../tools/locate.mjs';

const root = new URL('../src/', import.meta.url);
const paths = dir => readdirSync(dir, { recursive: true }).map(file => file.replaceAll('\\','/'));

test('an include preserves private scope, whitespace and replacement characters', t => {
  const dir = mkdtempSync(join(tmpdir(), 'park-source-'));
  t.after(() => rmSync(dir, { recursive:true, force:true }));
  const url = pathToFileURL(dir + '/');
  mkdirSync(join(dir, 'feature'));
  const write = (file,text) => writeFileSync(join(dir, file), text);
  const part = 'function read(){ return value + "$&" }\r\n';
  write('feature/read.js', part);
  write('entry.js', '(() => {\r\nconst value = 42;\r\n  /* @include feature/read.js */\r\nreturn read()\r\n})()');
  const text = sourceReader(url).read('entry.js');
  assert.equal(text, '(() => {\r\nconst value = 42;\r\n' + part + 'return read()\r\n})()');
  assert.equal(new Script(text).runInNewContext(), '42$&');
  write('feature/read.js', part.replaceAll('\r\n','\n'));
  assert.equal(sourceReader(url).read('entry.js'), text);
  write('feature/read.js', part.trimEnd());
  assert.equal(sourceReader(url).read('entry.js'), text);
});

test('source reader rejects missing, repeated, nested and out-of-scope references', t => {
  const dir = mkdtempSync(join(tmpdir(), 'park-bad-source-'));
  t.after(() => rmSync(dir, { recursive:true, force:true }));
  const url = pathToFileURL(dir + '/');
  mkdirSync(join(dir, 'parts'));
  const include = path => '/* @include ' + path + ' */\n';
  const fixture = (body, code='let counter = 0;\n') => {
    writeFileSync(join(dir,'entry.js'), body);
    writeFileSync(join(dir,'parts/item.js'), code);
    return () => sourceReader(url).read('entry.js');
  };
  const part = include('parts/item.js');
  assert.throws(fixture(part + part), /twice/);
  assert.throws(fixture(part, part), /Nested/);
  for (const path of ['parts/not-found.js','../other.js','/outside.js','parts/item.css','parts/../item.js','parts\\item.js']) {
    assert.throws(fixture(include(path)));
  }
  const input = sourceReader(url);
  assert.throws(() => input.read('../entry.js'), /Invalid entry/);
});

test('every game file is accounted for and each part contains complete code', () => {
  const { files, body, styles } = gameSources();
  const all = paths(root).filter(name => /\.(js|css)$/.test(name) && name !== 'boot.js');
  assert.deepEqual([...files.keys()].sort(), all.sort());
  assert.doesNotMatch(body, /\/\*\s*@include\b/);
  assert.doesNotMatch(styles, /\/\*\s*@include\b|@import\b/);
  for (const [file, entry] of files) {
    if (file === entry || !file.endsWith('.js')) continue;
    new Script(readFileSync(new URL(file, root),'utf8'), { filename: file });
  }
  const testRoot = new URL('./',import.meta.url);
  const tests = sourceReader(testRoot);
  new Script(tests.read('scenarios.js'));
  const used = [...tests.files.keys()].filter(name => name.startsWith('scenarios/'));
  assert.deepEqual(used.sort(), paths(testRoot).filter(name => /^scenarios\/.*\.js$/.test(name)).sort());
});

test('code lookup agrees with the actual offline and web lines, including CRLF sources', () => {
  const index = sourceIndex();
  const html = unpack(build()), site = hosted(html);
  const offline = html.split(/\r?\n/), online = site.asset.split(/\r?\n/);
  assert.equal(index.file,site.file);
  const source = new Map();
  let menuSlots = 0, stallSlots = 0, gearSlots = 0, serviceSlots = 0, sceneSlots = 0, characterSlots = 0;
  for (const block of index.parts) {
    if (!source.has(block.file)) source.set(block.file, readFileSync(new URL(block.file, root),'utf8').split(/\r?\n/));
    const original = source.get(block.file);
    const lines = block.text.split(/\r?\n/);
    for (let i = 0; i < block.length; i++) {
      const line = lines[i];
      assert.equal(line, original[block.line+i-1], block.file + ':' + (block.line+i));
      if (!line.trim() || line.includes('__PARK_VISTA__')) continue;
      // Public catalogs replace single-line literals in the game.
      const emitted = line.trimStart().replace('/*@river-menu*/[]', () => {
        menuSlots++;
        assert.equal(block.file, 'daylife.js');
        assert.deepEqual(foodMenu.slice(0,riverMenu.length),riverMenu);
        return JSON.stringify(foodMenu);
      }).replace('/*@chengdu-stalls*/{}', () => {
        stallSlots++;
        assert.equal(block.file,'daylife.js');
        return JSON.stringify(stallCatalog);
      }).replace('/*@avenue-services*/{}', () => {
        serviceSlots++;
        assert.equal(block.file,'city/metro/road-services.js');
        return JSON.stringify({clinics:hospitals,bays:motorStops.filter(q=>q.bay)});
      }).replace('/*@scene-damage*/{}', () => {
        sceneSlots++;
        assert.equal(block.file,'gameplay/combat/street-impact.js');
        return JSON.stringify(sceneDamage);
      }).replace('/*@character-fields*/{}', () => {
        characterSlots++;
        assert.equal(block.file, 'people/catalog.js');
        return JSON.stringify(characterFields);
      }).replace('/*@gear-catalog*/{}', () => {
        gearSlots++;
        assert.equal(block.file, 'pack.js');
        return JSON.stringify({catalog:gearCatalog,base:emptyPackSize,guns,vests});
      });
      assert.ok(offline[block.offline+i-1].includes(emitted), block.file + ' offline ' + (block.offline+i));
      if (block.web !== null) assert.ok(online[block.web+i-1].includes(emitted), block.file + ' web ' + (block.web+i));
    }
  }
  assert.equal(menuSlots, 1);
  assert.equal(stallSlots, 1);
  assert.equal(gearSlots, 1);
  assert.equal(serviceSlots, 1);
  assert.equal(sceneSlots, 1);
  assert.equal(characterSlots, 1);
  for (const symbol of ['d4Window', 'drawBattleHUD', 'carInstruments']) {
    const hit = lookup(index,symbol)[0];
    for (const address of [site.file+':'+hit.web+':5','web:'+hit.web,'offline:'+hit.offline,
      '    at x (https://game.test/'+site.file+'?cache=ok:'+hit.web+':5)']) {
      const result = lookup(index,address)[0];
      assert.equal(result.file,hit.file);
      assert.equal(result.line,hit.line);
      assert.equal(result.web,hit.web);
      assert.equal(result.offline,hit.offline);
    }
  }
  const sample = lookup(index, 'd4Window')[0];
  assert.equal(lookup(index, 'src/' + sample.file)[0].entry, sample.entry);
  assert.ok(lookup(index, sample.file.split('/').at(-1)).some(p=>p.file===sample.file));
  assert.throws(() => lookup(index,'city-0000000000000000.js:42'), /版本不一致/);
  assert.deepEqual(lookup(index, 'web:0'), []);
});
