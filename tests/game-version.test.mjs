import {test} from 'node:test';
import assert from 'node:assert/strict';
import {version,validateGameVersion} from '../build.mjs';

test('Game releases use the owner-approved major for both build paths',()=>{
  assert.match(version(),/^3\./);
  for(const v of ['3.0.1','3.1.0','3.23.145'])assert.equal(validateGameVersion(v),v);
  for(const v of ['4.0.0','30.0.0','2.9.9'])assert.throws(()=>validateGameVersion(v),/主版本号锁定/);
  for(const v of ['3.0','3.01.0','03.1.1','3.1.0-beta'])assert.throws(()=>validateGameVersion(v),/major.minor.patch/);
});
