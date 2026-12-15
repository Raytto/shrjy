import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { webcrypto, createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { Script } from 'node:vm';
import { gunzipSync } from 'node:zlib';
import { build, version } from '../build.mjs';
import { hosted, writeSite } from '../build-hosted.mjs';

const hash = x => createHash('sha256').update(x).digest('hex');
const html = build();
const site = hosted(html);
const loader = site.index.slice(site.index.lastIndexOf('<script>') + 8, site.index.lastIndexOf('</script>'));
const label = 'V' + version();
const marker = label + '-' + site.fingerprint;

test('the offline game is self-contained and both surfaces display the same release', () => {
  assert.ok(Buffer.byteLength(html) < 5 * 1024 * 1024);
  assert.ok(!/parkPresence|__VISIT_PROOF__|document\.cookie|\/api\/visit|insideQA|__[A-Z_]*PARK[A-Z_]*__/.test(html));
  for (const source of [site.index, html]) {
    for (const id of ['gameVersion', 'loadVersion']) {
      assert.match(source, new RegExp('id="' + id + '"[^>]*>' + label.replaceAll('.', '\\.') + '<'));
    }
    assert.doesNotMatch(source, /本站以匿名浏览器编号/);
  }
  for (const body of [html,site.asset]) {
    assert.match(body, /\(async function\(\)\{\s+"use strict";/);
    const steps=[...body.matchAll(/window\.siegeBoot\((\d+),[^;]*\);await window\.siegePaint\(\);/g)];
    assert.deepEqual(steps.map(m=>Number(m[1])),[73,82,90,96,100]);
  }
  assert.ok(html.includes(site.poster.toString('base64')));
  assert.ok(!site.index.includes(site.poster.toString('base64')));
  assert.ok(site.index.includes('/' + site.vista));
  assert.ok(site.index.includes('href="/dragon.svg?v='));
  assert.ok(site.index.includes('href="/favicon.ico?v='));
  assert.ok(site.index.includes('href="/apple-touch-icon.png?v='));
});

test('website build has reproducible assets and content-based URLs', () => {
  const dir = mkdtempSync(join(tmpdir(), 'park-web-'));
  try {
    const result = writeSite(dir);
    const file = join(dir, 'web', result.file);
    assert.equal(hash(readFileSync(file)), result.digest);
    assert.equal(hash(gunzipSync(readFileSync(file + '.gz'))), result.digest);
    assert.equal(hash(readFileSync(join(dir, 'web', result.vista))), result.posterHash);
    assert.equal(hash(readFileSync(join(dir, 'web', 'index.html'))), result.shellHash);
    assert.equal(hash(readFileSync(join(dir, 'service', 'visits.py'))), result.serviceHash);
    assert.equal(site.digest, result.digest);
    const changed = hosted(html.replace('(async function(){\n\n"use strict";', '(async function(){\n\n"use strict"; /* a change */'));
    assert.notEqual(changed.file, result.file);
    assert.notEqual(changed.fingerprint, result.fingerprint);
    assert.equal(changed.vista, result.vista);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// Execute only the shipped loader, with controlled response bytes, without
// opening ports, writing visitor records, or evaluating the game in Node.
async function boot({ saved, earlier = '', corrupt = 0, stop = false } = {}) {
  const status = { textContent:'', hidden:true };
  const parts = { updating:status, loadVersion:{ textContent:label }, loadRetry:{ hidden:true } };
  const modes = [];
  let resolve, injected = 0;
  const finished = new Promise(r => { resolve = r; });
  const ctx = {
    navigator:{ userAgent:'Desktop', maxTouchPoints:0 }, innerWidth:1280,
    performance, crypto:webcrypto, TextDecoder, AbortController, setInterval, clearInterval,
    setTimeout:() => 0, requestAnimationFrame:cb => cb(), WebGL2RenderingContext:class {},
    siegeBoot:()=>{}, siegeFail:() => resolve('failed'),
    document:{
      cookie:saved ? '__Host-shrjy-build=' + saved : '',
      getElementById:name => parts[name], createElement:() => ({ remove(){} }),
      body:{ appendChild(tag) {
        injected++;
        if (hash(tag.textContent) !== site.digest) return resolve('wrong-asset');
        if (!stop) ctx.siegeBoot(100, 'ready');
        resolve('ok');
      } }
    },
    fetch:async (path, options) => {
      modes.push(options.cache);
      if (path !== '/' + site.file) throw Error('unexpected URL');
      const bytes = new TextEncoder().encode(site.asset);
      if (modes.length <= corrupt) bytes[1] ^= 1;
      return { ok:true, arrayBuffer:async () => bytes.buffer };
    }
  };
  ctx.window = ctx;
  new Script(loader.replace('__EARLIER_GAME__', earlier)).runInNewContext(ctx);
  const result = await finished;
  return { result, modes, notice:status.hidden ? '' : status.textContent, injected, cookie:ctx.document.cookie };
}

test('first visit, returning player, upgrade and changed files at the same version', async () => {
  const first = await boot();
  assert.equal(first.result,'ok');
  assert.equal(first.notice, '');
  assert.ok(first.cookie.includes(marker));
  const hit = await boot({saved:marker});
  assert.equal(hit.notice, '');
  assert.deepEqual(hit.modes, ['default']);
  const legacy = await boot({earlier:'V1.0.0'});
  assert.ok(legacy.notice.includes('正在升级版本') && legacy.notice.includes(label));
  const stale = await boot({saved:label + '-1111111111111111'});
  assert.equal(stale.notice, '正在升级版本');
  const interrupted = await boot({stop:true, saved:'V1.0.0-1111111111111111'});
  assert.ok(!interrupted.cookie.includes(marker));
});

test('a corrupt cache receives exactly one fresh attempt and bad code never runs', async () => {
  const fixed = await boot({corrupt:1});
  assert.deepEqual(fixed.modes, ['default','reload']);
  assert.equal(fixed.injected, 1);
  assert.equal(fixed.result,'ok');
  const broken = await boot({corrupt:2});
  assert.equal(broken.injected,0);
  assert.equal(broken.result,'failed');
  assert.equal(broken.cookie,'');
});

