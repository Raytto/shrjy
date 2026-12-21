// Offline development aid. No paths or source maps are added to the game.
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, unpack } from '../build.mjs';
import { hosted } from '../build-hosted.mjs';
import { gameSources } from './sources.mjs';

const breaks = text => (text.match(/\n/g) || []).length;
function firstLine(bundle, source) {
  const at = bundle.indexOf(source.slice(0, 256));
  if (at < 0) throw new Error('Cannot locate the start of the game sources');
  return 1 + breaks(bundle.slice(0, at));
}

export function sourceIndex() {
  const parts = [];
  const { body, styles } = gameSources(piece => parts.push(piece));
  const html = unpack(build());
  const { asset, file } = hosted(html);
  let offline, web, previous;
  for (const part of parts) {
    const css = part.file.endsWith('.css');
    if (!previous || css !== previous.endsWith('.css')) {
      offline = firstLine(html, css ? styles : body);
      web = css ? null : firstLine(asset, body);
    } else if (part.entry !== previous) {
      // gameSources inserts one LF between entries, none between parts.
      offline++;
      if (web !== null) web++;
    }
    const count = breaks(part.text);
    part.offline = offline;
    part.web = web;
    part.length = count + Number(!part.text.endsWith('\n'));
    offline += count;
    if (web !== null) web += count;
    previous = part.entry;
  }
  return { parts, file };
}

function hit(part, delta) {
  return {
    file: part.file, entry: part.entry, line: part.line + delta,
    offline: part.offline + delta, web: part.web === null ? null : part.web + delta,
  };
}

export function lookup(index, query) {
  // A stack frame may contain a full URL, including a cache query and column.
  const frame = /\b(city-[\da-f]{16}\.js)(?:\?[^\s():]*)?:(\d+)(?::\d+)?\)?$/.exec(query);
  const address = frame || /^(offline|web):(\d+)(?::\d+)?$/.exec(query);
  if (address) {
    const [, name, line] = address;
    if (name.startsWith('city-') && name !== index.file) {
      throw new Error('脚本版本不一致。当前工作区生成 ' + index.file);
    }
    const key = name === 'offline' ? 'offline' : 'web';
    const part = index.parts.find(p => p[key] !== null && line >= p[key] && line < p[key] + p.length);
    return part ? [hit(part, Number(line) - part[key])] : [];
  }

  // Direct paths and distinctive file names are also useful for handoffs.
  const path = query.replaceAll('\\', '/').replace(/^(?:\.\/)?src\//, '');
  if (/\.(js|css)$/.test(path)) {
    const seen = new Set();
    const files = [];
    for (const part of index.parts) {
      if (seen.has(part.file)) continue;
      if (part.file === path || part.file.endsWith('/' + path)) {
        seen.add(part.file);
        files.push(hit(part, 0));
      }
    }
    if (files.length) return files;
  }
  // Find the declaration before callers. Keep one best match per physical file.
  const matches = new Map(), needle = query.toLowerCase();
  for (const part of index.parts) {
    const lines = part.text.split('\n');
    for (const [i, text] of lines.entries()) {
      const folded = text.toLowerCase();
      if (!folded.includes(needle)) continue;
      const definition = /^(?:export\s+)?(?:async\s+)?(?:function|class|const|let|var)\s+([\w$]+)/.exec(folded.trimStart());
      const rank = definition?.[1] === needle ? 0 : folded.trimStart().startsWith(needle) ? 1 : 2;
      if ((matches.get(part.file)?.rank ?? Infinity) > rank) {
        matches.set(part.file, {...hit(part, i), rank});
      }
    }
  }
  return [...matches.values()].sort((a,b) => a.rank - b.rank);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const query = process.argv.slice(2).join(' ').trim();
  if (!query) {
    console.log('node tools/locate.mjs <函数名、文件名、选择器、中文关键词、web:行号、city-指纹.js:行号 或 offline:行号>');
  } else {
    try {
      const index = sourceIndex();
      const results = lookup(index, query);
      if (!results.length) throw new Error('未匹配到游戏脚本或样式。当前主脚本 ' + index.file);
      for (const item of results.slice(0, 20)) {
        const owner = item.entry === item.file ? '' : '  ← src/' + item.entry;
        console.log('src/' + item.file + ':' + item.line + owner);
      }
      if (results.length > 20) console.log('共 ' + results.length + ' 个文件，请用更具体的关键词缩小范围。');
    } catch (e) {
      console.error(e.message);
      process.exitCode = 1;
    }
  }
}
