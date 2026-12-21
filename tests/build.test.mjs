import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { webcrypto, createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { Script } from 'node:vm';
import { gunzipSync } from 'node:zlib';
import { build, unpack, pack, version } from '../build.mjs';
import { hosted, writeSite } from '../build-hosted.mjs';

const hash = x => createHash('sha256').update(x).digest('hex');
const packed = build();
const html = unpack(packed);
const site = hosted(html);
const loaderFor = t=>t.index.slice(t.index.lastIndexOf('<script>') + 8, t.index.lastIndexOf('</script>'));
const label = 'V' + version();
const marker = label + '-' + site.fingerprint;

test('the offline game is self-contained and both surfaces display the same release', () => {
  assert.ok(Buffer.byteLength(packed) <= 20 * 1024 * 1024);
  assert.equal(pack(html) === packed, true);
  assert.equal(hosted(packed).digest,site.digest);
  assert.ok(packed.includes("DecompressionStream('gzip')"));
  assert.ok(!/parkPresence|__VISIT_PROOF__|document\.cookie|\/api\/visit|insideQA|__[A-Z_]*PARK[A-Z_]*__/.test(html));
  assert.doesNotMatch(html, /parkUpdate|X-Park-Build|park-build/);
  assert.ok(site.index.includes('<meta name="park-build" content="' + site.fingerprint + '">'));
  assert.ok(site.index.includes("headers.get('X-Park-Build')"));
  assert.ok(site.asset.includes('本局进度会重置') && site.asset.includes('parkUpdate.frame()'));
  for (const source of [site.index, html]) {
    for (const id of ['gameVersion', 'loadVersion']) {
      assert.match(source, new RegExp('id="' + id + '"[^>]*>' + label.replaceAll('.', '\\.') + '<'));
    }
    assert.doesNotMatch(source, /本站以匿名浏览器编号/);
  }
  for (const body of [html,site.asset]) {
    assert.match(body, /\(async function\(\)\{\s+"use strict";/);
    const steps=[...body.matchAll(/window\.siegeBoot\((\d+),[^;]*\);await window\.siegePaint\(\);/g)];
    assert.deepEqual(steps.map(m=>Number(m[1])),[81,82,90,96,100]);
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
    assert.equal(hash(readFileSync(join(dir, 'web', result.cover))), result.shareHash);
    assert.ok(site.index.includes('name="loveaigame:cover" content="https://tfgta.com/'+result.cover+'"'));
    assert.ok(!html.includes('loveaigame:cover')&&!html.includes(result.cover));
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
async function boot({ saved, earlier = '', corrupt = 0, stop = false, stream=false, target=site, prior=null, badDiff=false, badBase=false, blocked=false } = {}) {
  const status = { textContent:'', hidden:true };
  const parts = { updating:status, loadVersion:{ textContent:label }, loadRetry:{ hidden:true } };
  const modes = [], progress=[], paths=[];
  let resolve, injected = 0;
  const finished = new Promise(r => { resolve = r; });
  const ctx = {
    navigator:{ userAgent:'Desktop', maxTouchPoints:0 }, innerWidth:1280,
    performance, crypto:webcrypto, atob, TextDecoder, TextEncoder, AbortController, setInterval, clearInterval,
    setTimeout:() => 0, requestAnimationFrame:cb => cb(), WebGL2RenderingContext:class {},
    siegeBoot:(n,s)=>progress.push([n,s]), siegeFail:() => resolve('failed'),
    document:{
      cookie:saved ? '__Host-shrjy-build=' + saved : '',
      getElementById:name => parts[name], createElement:() => ({ remove(){} }),
      body:{ appendChild(tag) {
        injected++;
        if (hash(tag.textContent) !== target.digest) return resolve('wrong-asset');
        if (!stop) ctx.siegeBoot(100, 'ready');
        resolve('ok');
      } }
    },
    fetch:async (path, options) => {
      modes.push(options.cache);
      paths.push(path);
      if(options.cache==='only-if-cached'){
        if(blocked)throw new TypeError('restricted');
        if(!prior||path==='/'+target.file)return {ok:false};
        assert.equal(path,'/city-'+hash(prior).slice(0,16)+'.js');
        const data=Uint8Array.from(prior);
        if(badBase)data[1024]^=7;
        return {ok:true,arrayBuffer:async()=>data.buffer};
      }
      const delta=target.updates.find(x=>path==='/city-'+x.patch.slice(0,16)+'.js');
      if(delta){
        const data=Uint8Array.from(delta.bytes);
        if(badDiff)data[1]^=6;
        return {ok:true,arrayBuffer:async()=>data.buffer};
      }
      if (path !== '/' + target.file) throw Error('unexpected URL');
      const bytes = new TextEncoder().encode(target.asset);
      if (modes.length <= corrupt) bytes[1] ^= 1;
      if(stream){
        const parts=[bytes.subarray(0,1024),bytes.subarray(1024,2048),bytes.subarray(2048)];
        return {ok:true,body:{getReader:()=>({read:async()=>parts.length?{done:false,value:parts.shift()}:{done:true}})}};
      }
      return { ok:true, arrayBuffer:async () => bytes.buffer };
    }
  };
  ctx.window = ctx;
  new Script(loaderFor(target).replace('__EARLIER_GAME__', earlier)).runInNewContext(ctx);
  const result = await finished;
  return { result, modes, progress, paths, notice:status.hidden ? '' : status.textContent, injected, cookie:ctx.document.cookie };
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


test('decoded MB counters advance with bytes and finish the download phase at exactly 80%', async () => {
  const x = await boot({ saved:'V1.0.0-1234567890abcdef', stream:true });
  assert.equal(x.result,'ok');
  const readings=x.progress.filter(([,s])=>s.endsWith(' MB'));
  const length=Buffer.byteLength(site.asset),total=(length/1e6).toFixed(3);
  assert.deepEqual(readings.map(([n,s])=>[n,s.split('  ').pop()]),[0,1024,2048,length].map(
    value=>[80*value/length,(value/1e6).toFixed(3)+' / '+total+' MB']));
  assert.ok(x.progress.some(([n,s])=>n===80&&s==='检查游戏文件'));
  assert.ok(x.progress.every(([n],i)=>!i||n>=x.progress[i-1][0]));
  assert.ok(site.poster.length<220000);
  assert.ok(site.index.includes('rel="preload" as="image"'));
  assert.ok(site.index.includes('center 34% / cover no-repeat, url("data:image/webp;base64,'));
});

test('matching HTTP cache uses a small patch, missing or corrupt data falls back to verified full bytes', async () => {
  const prior=Buffer.from(site.asset.replace('await window.siegePaint();','/* prior version 🏎️ */await window.siegePaint();').replace('按键速查','旧快捷键'));
  const patched=hosted(html,[prior,prior,Buffer.from(site.asset)]);
  assert.equal(patched.fingerprint,site.fingerprint,'Changing patch availability alone must not interrupt a session');
  assert.equal(patched.updates.length,1);
  assert.ok(patched.updates[0].len<1024);
  const args={ saved:'V1.0.0-1234567890abcdef', target:patched, prior };
  const ok=await boot(args);
  assert.equal(ok.result,'ok');
  assert.deepEqual(ok.modes,['only-if-cached','only-if-cached','default']);
  assert.equal(ok.paths[2],'/city-'+patched.updates[0].patch.slice(0,16)+'.js');
  assert.ok(ok.progress.some(([,s])=>s.includes('更新差异文件')));
  assert.equal(ok.injected,1);
  for (const change of [{prior:null},{badDiff:true},{badBase:true},{blocked:true}]) {
    const miss=await boot({...args,...change});
    assert.equal(miss.result,'ok');assert.equal(miss.injected,1);
    assert.equal(miss.paths.at(-1),'/'+patched.file);
  }
  const cold=await boot({target:patched,stream:true});
  assert.equal(cold.result,'ok');assert.deepEqual(cold.modes,['default']);
});

test('cached city upgrades mix direct UTF-8 ranges with split-byte literals and verify the exact result',async()=>{
  const prior=Buffer.from(site.asset),target=hosted(html,[prior.subarray(2317)]);
  assert.equal(target.updates.length,1);
  assert(JSON.parse(target.updates[0].bytes).some(v=>typeof v==='string'&&v.startsWith('!')));
  const r=await boot({saved:'V1.0.0-1234567890abcdef',target,prior:prior.subarray(2317)});
  assert.equal(r.result,'ok');assert.equal(r.injected,1);
  assert.equal(r.paths.at(-1),'/city-'+target.updates[0].patch.slice(0,16)+'.js')
});
