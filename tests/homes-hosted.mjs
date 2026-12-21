// Isolated loopback script. Test-only hooks stay in a temporary package.
import {build,unpack,pack} from '../build.mjs';
import {hosted} from '../build-hosted.mjs';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
export async function inspectedRoom(url,inspect,instrument=x=>x){
  const harness=fileURLToPath(url);
  if(resolve(process.argv[1])!==harness)return;
  const temp=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'residence-net-')),web=join(temp,'web');
  mkdirSync(web);
  const original=process.env.SHRJY_INSPECT_BUILD;
  const body=instrument(unpack(original?readFileSync(original,'utf8'):build()));
  const pos=body.lastIndexOf('})();</script>');assert(pos>0);
  const {index,asset,file,fingerprint,vista,poster}=hosted(pack(body.slice(0,pos)+'('+inspect+')();\n'+body.slice(pos)));
  writeFileSync(temp+'.json',JSON.stringify({file,vista,fingerprint}));
  writeFileSync(join(web,'index.html'),index);writeFileSync(join(web,file),asset);writeFileSync(join(web,vista),poster);
  process.env.SHRJY_PACKAGE=temp;process.env.SHRJY_FIXTURE=harness;
  process.argv[1]=fileURLToPath(new URL('./online-game.mjs',import.meta.url));process.argv[2]='custom';
  // A separate worker keeps the custom fixture import independent of this
  // module's evaluation while the test server uses the original CLI.
  const {spawnSync}=await import('node:child_process');
  const r=spawnSync(process.execPath,[process.argv[1],'custom'],{env:process.env,stdio:'inherit',timeout:156000,windowsHide:true});
  if(r.error)throw r.error;assert.equal(r.status,0)
}
