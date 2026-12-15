import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { gzipSync } from 'node:zlib';
import { byteDelta } from './hosting/delta.mjs';
import { build, version } from './build.mjs';

const source = name => new URL('hosting/' + name, import.meta.url);
const sha256 = value => createHash('sha256').update(value).digest('hex');
const iconTags = '<link rel="icon" type="image/x-icon" href="/favicon.ico">' +
  '<link rel="icon" type="image/svg+xml" href="/dragon.svg">' +
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png">';
const presence = "window.parkPresence=()=>!!guard&&(!gate&&!paused&&!freeCursor&&!director||Subway.active()||gate==='club');";

// Run the same game in both builds. Hosted startup yields to paint the load bar.
// The visit proof in the shell is supplied at request time by the loopback service.
export function hosted(html = build(), bases = []) {
  const poster = readFileSync(new URL('src/loading.webp', import.meta.url));
  const vista = 'vista-' + sha256(poster).slice(0, 16) + '.webp';
  const icons = iconTags.replace(/href="\/([^"]+)"/g, (_, name) => {
    const key = sha256(readFileSync(source('icons/' + name))).slice(0, 16);
    return 'href="/' + name + '?v=' + key + '"';
  });
  const start = html.lastIndexOf('<script>');
  const end = html.lastIndexOf('</script>');
  const shell = html.slice(0, start).replace(/<link rel="icon"[^>]+>/, icons)
    .replace('data:image/webp;base64,' + poster.toString('base64'), '/' + vista);
  const stages = [];
  const asset = html.slice(start + 8, end)
    .replace(/window\.siegeBoot\((73|82|90|96|100),[^;]*\);/g, (call, stage) => {
      stages.push(stage);
      return (stage === '100' ? presence : '') + call;
    });
  if (start === -1 || end <= start || stages.join() !== '73,82,90,96,100' || !shell.includes(icons) || !shell.includes('/' + vista)) {
    throw new Error('Unrecognized offline build, update startup integration');
  }
  const digest = sha256(asset);
  const file = 'city-' + digest.slice(0, 16) + '.js';
  const updates=[];
  for (const base of bases) {
    const hash=sha256(base);
    if (hash===digest || updates.some(t=>t.base===hash)) continue;
    const bytes=byteDelta(base, Buffer.from(asset));
    if (bytes.length>=Buffer.byteLength(asset)/3) continue;
    const patch=sha256(bytes);
    updates.push({base:hash,patch,len:bytes.length,bytes});
  }
  const manifest=updates.map(({base,patch,len})=>[base.slice(0,16),patch.slice(0,16),len]);
  const tiny=readFileSync(new URL('src/loading-min.webp', import.meta.url));
  const background='url("/'+vista+'")';
  const quick=shell.replace(background,background+' center 34% / cover no-repeat, url("data:image/webp;base64,'+tiny.toString('base64')+'")')
    .replace('<title>', '<link rel="preload" as="image" href="/'+vista+'" fetchpriority="high"><title>');
  const template = readFileSync(source('loader.js'), 'utf8').replace('__CITY_DELTAS__',JSON.stringify(manifest));
  const fingerprint = sha256(quick + digest + template).slice(0, 16);
  const loader = template.replace('__FINGERPRINT__', fingerprint).replace('__SIZE__', String(Buffer.byteLength(asset)))
    .replace('__HASH__', digest).replace('__ASSET__', file);
  const index = quick + '<script>' + loader + '</script>\n</body></html>\n';
  if (index.split('__VISIT_PROOF__').length !== 2 || !index.includes(file) || !index.includes(digest)) {
    throw new Error('Incomplete host loader');
  }
  new Script(asset, { filename: file });
  new Script(loader, { filename: 'loader.js' });
  return { index, asset, file, digest, vista, poster, fingerprint, updates };
}

export function writeSite(output, bases = []) {
  const { index, asset, file, digest, vista, poster, fingerprint, updates } = hosted(build(), bases);
  const web = join(output, 'web');
  const service = join(output, 'service');
  const gz = gzipSync(asset, { level: 9 });
  mkdirSync(web, { recursive: true });
  mkdirSync(service, { recursive: true });
  for (const icon of ['favicon.ico', 'dragon.svg', 'apple-touch-icon.png']) {
    copyFileSync(source('icons/' + icon), join(web, icon));
  }
  copyFileSync(source('visits.py'), join(service, 'visits.py'));
  writeFileSync(join(web, vista), poster);
  writeFileSync(join(web, file), asset);
  writeFileSync(join(web, file + '.gz'), gz);
  const patchFiles=updates.map(({base,patch,len,bytes})=>{
    const name='city-'+patch.slice(0,16)+'.js';
    const packed=gzipSync(bytes,{level:9});
    writeFileSync(join(web,name),bytes);
    writeFileSync(join(web,name+'.gz'),packed);
    return {base:base.slice(0,16),file:name,digest:patch,bytes:len,gzipHash:sha256(packed),compressed:packed.length};
  });
  writeFileSync(join(web, 'index.html'), index);
  return { version: version(), patchFiles, file, digest, vista, fingerprint, posterHash: sha256(poster), bytes: Buffer.byteLength(asset), compressed: gz.length,
    gzipHash: sha256(gz), shellHash: sha256(index), serviceHash: sha256(readFileSync(source('visits.py'))) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(writeSite(resolve(process.argv[2] ?? 'dist/site'), process.argv.slice(3).map(path=>readFileSync(path)))));
}
