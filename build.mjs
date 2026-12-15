import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const source = path => read('src/' + path);
const hash = text => createHash('sha256').update(text).digest('hex');

export function version() {
  const v = read('VERSION').trim();
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(v)) {
    throw new Error('VERSION must be major.minor.patch');
  }
  return v;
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
  const names = source('order.txt').trim().split(/\s+/);
  if (!names.length || new Set(names).size !== names.length ||
      names.some(key => !/^[a-zA-Z][a-zA-Z_0-9]*$/.test(key))) {
    throw new Error('Invalid or duplicated source name in src/order.txt');
  }
  const icon = read('hosting/icons/dragon.svg').trim();
  const badge = icon.slice(icon.indexOf('>') + 1, icon.lastIndexOf('</svg>'));
  const vista = readFileSync(new URL('src/loading.webp', import.meta.url));
  const sections = new Map([
    ['__PARK_ICON__', 'data:image/svg+xml,' + encodeURIComponent(icon)],
    ['/*styles*/', source('styles.css') + '\n' + source('new.css')],
    ['/*layout*/', insert(source('layout.html'), '__PARK_VERSION__', version())],
    ['__PARK_BADGE__', badge],
    ['__PARK_VISTA__', 'data:image/webp;base64,' + vista.toString('base64')],
    ['__SPLASH_VERSION__', version()],
    ['/*boot*/', source('boot.js')],
    ['__THREE_LICENSE__', read('vendor/three.LICENSE')],
    ['/*three*/', read('vendor/three.min.js')],
    ['/*body*/', names.map(name => source(name + '.js')).join('\n')],
  ]);
  let html = source('base.html');
  for (const [key, text] of sections) html = insert(html, key, text);
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/gi));
  if (scripts.length !== 2) throw new Error('Invalid inline scripts');
  scripts.forEach((match, i) => new Script(match[1], { filename: i ? 'game.js' : 'boot.js' }));
  if (/localStorage|sessionStorage|indexedDB|window\.test\b|chrome\.webview|PPAgentWorker|[a-z]:\\Users\\|sourceMappingURL|<(?:iframe|form)\b|\b(?:WebSocket|EventSource|XMLHttpRequest|fetch|eval)\s*\(|<(?:script|audio|video|img|iframe|link|a|area)\b[^>]*\s(?:src|href)=["'](?!data:|#)/i.test(html)) {
    throw new Error('Offline build contains an external resource, storage, debug code or unapproved API');
  }
  if (Buffer.byteLength(html) > 5 * 1024 * 1024) throw new Error('Offline game exceeds 5 MiB');
  return html;
}

// CLI writes a playable HTML and its companion viewer declaration.
// Importing this module performs no writes.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = resolve(process.argv[2] ?? 'dist/\u5b88\u62a4\u8f6f\u4ef6\u56ed.html');
  if (!output.endsWith('.html')) throw new Error('Expected an output file ending in .html');
  const html = build();
  const sha256 = hash(html);
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, html);
  writeFileSync(output + '.pp-agent.json', JSON.stringify({ presentation_mode: 'web', sha256 }));
  console.log(JSON.stringify({ version: version(), output, bytes: Buffer.byteLength(html), sha256 }));
}
