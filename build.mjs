import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { gzipSync, gunzipSync } from 'node:zlib';
import { alphabet, encodeCity, decodeCity } from './tools/offline-codec.mjs';
import { gameSources } from './tools/sources.mjs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const source = path => read('src/' + path);
const hash = text => createHash('sha256').update(text).digest('hex');

// Keep the game version compatible with 3.x.
// Routine releases only edit the minor and patch in VERSION.
const approvedMajor = '3';
export function validateGameVersion(v) {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(v)) {
    throw new Error('VERSION must be major.minor.patch');
  }
  if (v.split('.')[0] !== approvedMajor) {
    throw new Error('主版本号锁定为 ' + approvedMajor + '。此分支只接受兼容的版本号。');
  }
  return v;
}

export function version() {
  return validateGameVersion(read('VERSION').trim());
}

function insert(text, key, content) {
  if (text.indexOf(key) < 0 || text.indexOf(key) !== text.lastIndexOf(key)) {
    throw new Error('Expected exactly one marker: ' + key);
  }
  return text.replace(key, () => content);
}

// Every module shares the same lexical scope in the shipped game.
// Preserve the original order and separator, including mixed source line endings.
export function build() {
  const { styles, body } = gameSources();
  const icon = read('hosting/icons/dragon.svg').trim();
  const badge = icon.slice(icon.indexOf('>') + 1, icon.lastIndexOf('</svg>'));
  const vista = readFileSync(new URL('src/loading.webp', import.meta.url));
  const sections = new Map([
    ['__PARK_ICON__', 'data:image/svg+xml,' + encodeURIComponent(icon)],
    ['/*styles*/', styles],
    ['/*layout*/', insert(source('layout.html'), '__PARK_VERSION__', version())],
    ['__PARK_BADGE__', badge],
    ['__PARK_VISTA__', 'data:image/webp;base64,' + vista.toString('base64')],
    ['__PLAYER_GROUP_QR__', 'data:image/webp;base64,' + readFileSync(new URL('hosting/player-group.webp', import.meta.url),'base64')],
    ['__SPLASH_VERSION__', version()],
    ['/*boot*/', source('boot.js')],
    ['__THREE_LICENSE__', read('vendor/three.LICENSE')],
    ['/*three*/', read('vendor/three.min.js')],
    ['/*body*/', body],
  ]);
  let html = source('base.html');
  for (const [key, text] of sections) html = insert(html, key, text);
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/gi));
  if (scripts.length !== 2) throw new Error('Invalid inline scripts');
  scripts.forEach((match, i) => new Script(match[1], { filename: i ? 'game.js' : 'boot.js' }));
  if (/localStorage|sessionStorage|indexedDB|window\.test\b|chrome\.webview|[a-z0-9_-]+AgentWorker|[a-z]:\\Users\\|sourceMappingURL|<(?:iframe|form)\b|\b(?:WebSocket|EventSource|XMLHttpRequest|fetch|eval)\s*\(|<(?:script|audio|video|img|iframe|link|a|area)\b[^>]*\s(?:src|href)=["'](?!data:|#)/i.test(html)) {
    throw new Error('Offline build contains an external resource, storage, debug code or unapproved API');
  }
  const packed = pack(html);
  if (Buffer.byteLength(packed) > 20 * 1024 * 1024) throw new Error('Offline game exceeds 20 MiB');
  if (unpack(packed) !== html) throw new Error('Game stream failed its round trip');
  return packed;
}

// Only the self-contained file uses this wrapper. The hosted loader already
// negotiates compression. Keep the early loading screen and MIT notice readable.
// No Blob URLs, remote scripts, storage, eval or Function constructor.
const legacy = '/*chengdu-gzip-1*/', signature = '/*chengdu-gzip-2*/';
function replaceGame(html, convert) {
  const begin = html.lastIndexOf('<script>') + 8, end = html.lastIndexOf('</script>');
  if (begin < 8 || end < begin) throw new Error('Missing city script');
  return html.slice(0, begin) + convert(html.slice(begin,end), html.slice(0,begin).split('\n').length-1) + html.slice(end);
}
export function pack(html) {
  return replaceGame(html, (game, lines) => {
    if (game.startsWith(signature) || game.startsWith(legacy)) throw new Error('Duplicate offline wrapper');
    const zipped = gzipSync(Buffer.from(game), {level:9}), data = encodeCity(zipped);
    const loader = signature + '\n/*' + read('vendor/three.LICENSE') + '*/\n' + String.raw`(async function(){
"use strict";
window.siegeBoot(80,'解压离线包 0%');
await window.siegePaint();
${decodeCity.toString()}
const raw=decodeCity('${data}',${zipped.length},'${alphabet}');
const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
const source=new TextDecoder().decode(await window.siegeInflate(stream,${Buffer.byteLength(game)},'解压离线包',80,1));
const code=document.createElement('script');
code.textContent='\n'.repeat(${lines})+source;
document.body.appendChild(code);code.remove();window.siegeWatch?.()
})().catch(e=>{window.siegeFail('无法解压游戏，请使用新版浏览器重新打开。','unpack');throw e});`;
    new Script(loader, {filename:'offline-loader.js'});
    return loader;
  });
}
export function unpack(html) {
  return replaceGame(html, game => {
    if (game.startsWith(signature)) {
      const parts = /const raw=decodeCity\('([^']*)',(\d+),'([^']+)'\);/.exec(game);
      if (!parts || parts[3]!==alphabet) throw new Error('Missing compressed city');
      return gunzipSync(decodeCity(parts[1],Number(parts[2]),alphabet)).toString('utf8');
    }
    if (!game.startsWith(legacy)) return game;
    const data = /const bytes=atob\('([A-Za-z0-9+/=]+)'\)/.exec(game)?.[1];
    if (!data) throw new Error('Missing compressed city');
    return gunzipSync(Buffer.from(data, 'base64')).toString('utf8');
  });
}

// CLI writes a standalone HTML file and prints its digest.
// Importing this module performs no writes.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = resolve(process.argv[2] ?? 'dist/\u5b88\u62a4\u8f6f\u4ef6\u56ed.html');
  if (!output.endsWith('.html')) throw new Error('Expected an output file ending in .html');
  const html = build();
  const sha256 = hash(html);
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, html);
  console.log(JSON.stringify({ version: version(), output, bytes: Buffer.byteLength(html), sha256 }));
}
