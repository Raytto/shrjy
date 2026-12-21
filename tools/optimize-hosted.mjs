// Optional release pass. Keep the decoded JS (and thus its immutable URL,
// peer chunks, patch bases and digest) byte-for-byte identical.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';

const hash = data => createHash('sha256').update(data).digest('hex');

export function optimizeHosted(dir, meta, binary, iterations = 5) {
  if (!Number.isInteger(iterations) || iterations < 1 || iterations > 30) throw Error('Invalid iteration count');
  const gains = [];
  const records = [meta, ...meta.patchFiles];
  for (const item of records) {
    if (!/^city-[a-f0-9]{16}\.js$/.test(item.file)) throw Error('Unexpected asset name');
    const file = join(dir, 'web', item.file);
    const source = readFileSync(file);
    const before = readFileSync(file + '.gz');
    if (hash(source) !== item.digest || hash(before) !== item.gzipHash ||
        !gunzipSync(before).equals(source)) throw Error('Inconsistent build: ' + item.file);
    if (source.length < 4096) continue;
    const result = spawnSync(binary, ['--gzip', '--i' + iterations, '-c', file], {
      windowsHide: true, timeout: 420000, maxBuffer: source.length * 2
    });
    if (result.error || result.status !== 0) throw result.error || Error('Zopfli failed on ' + item.file);
    const bytes = result.stdout;
    if (!gunzipSync(bytes, {maxOutputLength:source.length}).equals(source)) throw Error('Invalid compressed stream');
    if (bytes.length >= before.length) continue;
    writeFileSync(file + '.gz', bytes);
    item.gzipHash = hash(bytes);
    item.compressed = bytes.length;
    gains.push({file:item.file, before:before.length, after:bytes.length});
  }
  return gains;
}
