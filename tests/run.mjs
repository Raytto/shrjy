// No test code is written to the shipped HTML or to src/order.txt.
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { Script } from 'node:vm';
import { build, unpack, pack, version } from '../build.mjs';
import { sourceReader } from '../tools/sources.mjs';

const names = ['startup', 'trafficShadows', 'ahead', 'reflections', 'slopes', 'comfort', 'entrance', 'camera', 'occlusion', 'controls', 'cockpit', 'courtyard', 'metro', 'placement', 'street', 'structure', 'pebblespots', 'pack', 'drops', 'challenge', 'clock', 'water', 'campus', 'leisure', 'streetMeal', 'jinjiang', 'languages', 'angling', 'cup', 'companions', 'arc', 'takeover', 'characters', 'gait', 'racedrive', 'routecup', 'pitgarage', 'venueaccess', 'motorsport', 'tyreforces', 'wheelpad', 'planters', 'teahouse', 'retailwest', 'fracture', 'landscape', 'bodies','sourcecut', 'solidroad', 'roadload', 'citymap', 'chengdu', 'citydrive', 'cityclear', 'southernRenewal', 'vehiclepieces', 'scenery', 'wingfall', 'orbcitizen', 'gamepad', 'padride', 'padactivities', 'ridejobs', 'crashimpact', 'fallimpact', 'touch'];
const { values, positionals } = parseArgs({
  options: { host: {type: 'string'}, 'build-only': {type: 'boolean'}, html: {type:'string'}, sha256: {type:'string'} },
  allowPositionals: true,
});
for (const name of positionals) assert.ok(names.includes(name), 'Unknown scenario: ' + name);
const selected = names.filter(n => !positionals.length || positionals.includes(n));
const local = name => fileURLToPath(new URL(name, import.meta.url));
const host = values.host ? resolve(values.host) : local('../tools/film/previewHost.exe');
// Pin the unmodified offline file before adding the in-page regression code.
const frozen = values.html !== undefined;
assert.equal(frozen, values.sha256 !== undefined, 'Use --html and --sha256 together');
const source = frozen ? readFileSync(resolve(values.html)) : build();
const digest = createHash('sha256').update(source).digest('hex');
if (frozen) assert.equal(digest, values.sha256.toLowerCase(), 'Frozen HTML SHA-256 mismatch');
const html = source.toString('utf8');
const end = /\n\}\)\(\);<\/script>/g;
assert.equal(unpack(html).match(end)?.length, 1, 'Expected a single game closure');
const { read } = sourceReader(new URL('./', import.meta.url));
const harness = ['scenarios.js','cockpit.js','arc.js','takeover.js','characters.js','gait.js','racedrive.js','routecup.js','teahouse.js','retailwest.js','fracture.js','landscape.js','bodies.js','sourcecut.js','solidroad.js','southern-renewal.js','vehiclepieces.js','scenery.js','wingfall.js','orbcitizen.js','gamepad.js','motorsport.js','crashimpact.js','fallimpact.js'].map(read).join('\n');
const subject = unpack(html).replace(end, suffix => '\n' + harness + suffix);
const game = [...subject.matchAll(/<script>([\s\S]*?)<\/script>/gi)].at(-1)[1];
new Script(game, {filename: 'regression.js'});
if (frozen) console.log('Frozen HTML', resolve(values.html), digest);
else console.log('Build', version(), digest);
if (values['build-only']) {
  console.log('Compiled test page only. No live scenarios ran.');
} else {
  assert.ok(existsSync(host), 'Missing previewHost.exe. See tests/README.md or use --host.');
  const dir = mkdtempSync(join(tmpdir(), 'shrjy-test-'));
  try {
    writeFileSync(join(dir, 'game.html'), pack(subject));
    const impact = selected.filter(name => name.endsWith('impact'));
    const city = selected.filter(name => name === 'ahead' || name === 'chengdu' || name === 'citydrive' || name === 'cityclear');
    const desktop = selected.filter(name => name !== 'touch' && !impact.includes(name) && !city.includes(name));
    // Bound the lifetime of each WebGL context. Keep order within the
    // groups and run the full list even when earlier scenarios fail.
    const batches = [];
    // The hold/release scenario tests native pointer-lock denial. Start it
    // without a pending capture panel left by the previous menu scenario.
    const ordinary=desktop.filter(n=>n!=='arc');
    for(let i=0;i<ordinary.length;i+=16)batches.push([1152,648,ordinary.slice(i,i+16)]);
    if(desktop.includes('arc'))batches.push([1152,648,['arc']]);
    // Isolate the 325 km closed-loop trial from the original gameplay tests.
    if (city.length) batches.push([1152,648,city]);
    // The collapse trial builds and damages its own city blocks.
    if (impact.length) batches.push([1280,720,impact]);
    if (selected.includes('touch')) {
      // The film host accepts a viewport at launch. Keep each touch run isolated.
      for (const [w,h] of [[320,520],[480,800],[540,720],[740,360]]) batches.push([w,h,['touch']]);
    }
    let total = 0;
    const failures = [];
    for (const [w,h,batch] of batches) {
      const steps = batch.map(name => 'window.runRegression(' + JSON.stringify(name) + ')');
      writeFileSync(join(dir, 'cases.txt'), steps.join('\n') + '\n');
      const child = spawnSync(host, [join(dir,'game.html'), join(dir,'cases.txt'), String(w), String(h), join(dir,'profile-'+w+'-'+h+'-'+batch[0])],
        { encoding: 'utf8', windowsHide: true, timeout: 360000});
      const diagnostic=process.env.SHRJY_REGRESSION_LOG;
      if(diagnostic){
        mkdirSync(diagnostic,{recursive:true});
        writeFileSync(join(diagnostic,batch[0]+'-'+w+'x'+h+'.log'),(child.stdout||'')+'\n'+(child.stderr||'')+'\n'+(child.error?.message||''))
      }
      if (child.error) throw child.error;
      const rows = child.stdout.trim().split(/\r?\n/).filter(Boolean);
      if (child.status !== 0) throw Error(child.stderr || rows.slice(-3).join('\n') || 'Preview host failed');
      const [title, ready, width, height, errors] = JSON.parse(rows.shift());
      assert.ok(title && ready && width === w && height === h && !errors.length, 'Startup failed or wrong viewport: ' + width + 'x' + height);
      assert.equal(rows.pop(), 'Check [[],0]', 'Page errors or unexpected resource requests');
      // The host can exit 0 even if a JS expression threw or returned null.
      assert.equal(rows.length, batch.length, 'Missing or extra case results in '+batch[0]+': '+rows.map(row=>row.slice(0,100)).join(' / '));
      for (const [i, row] of rows.entries()) {
        const result = JSON.parse(row);
        assert.equal(result?.name, batch[i], 'Unexpected result: ' + row.slice(0, 500));
        if (result.failure) { console.error('FAIL',batch[i],result.failure.slice(0,600)); failures.push(result.name + ' ' + w + 'x' + h + ': ' + result.failure); continue; }
        assert.ok(Number.isInteger(result.checks) && result.checks > 0, result.name + ' ran no assertions');
        total += result.checks;
        console.log('PASS', result.name, result.checks, JSON.stringify(result.summary));
      }
    }
    if (failures.length) throw Error(failures.join('\n'));
    console.log('PASS', selected.length, 'scenarios,', total, 'checks');
  } finally {
    // The WebView2 GPU process may release its profile just after the host exits.
    await rm(dir, {recursive:true, force:true, maxRetries:12, retryDelay:140}).catch(e => {
      console.error('Profile cleanup failed:',e.code,dir);
      process.exitCode = 1;
    });
  }
}
