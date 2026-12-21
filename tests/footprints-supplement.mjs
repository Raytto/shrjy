// Compare the shipping layer with a saved client table for any previous
// revision. Run without --calibration to require identical facade heights too.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {tiles,survey,credits} from '../tools/chengdu/footprints_extract.mjs';
import lookup from '../hosting/online/rubble-footprints.mjs';

const load=name=>readFileSync(new URL('../src/chengdu-map/'+name+'.js',import.meta.url),'utf8');
const current=load('footprints-data'),previous=readFileSync(process.argv[2],'utf8');
const calibration=process.argv.includes('--calibration');
function table(text,key){
  const prefix='const '+key+'=',k=text.indexOf(prefix);
  assert(k>=0,key);
  return JSON.parse(text.slice(k+prefix.length,text.indexOf(';',k)))
}
for(const k of ['footprintShade','footprintWalk']){
  assert.deepEqual(table(current,k),table(previous,k),k)
}
const source=new Script(load('footprints')+'\nSurvey');
const before=source.runInNewContext({atob,footprintCodes:table(previous,'footprintCodes')});
const prior=new Map(table(previous,'footprintTiles').map(row=>[row[0]+','+row[1],row]));
const stats={unchangedAddress:0,unchangedShape:0,changedEstimate:0,added:0,addedByOrigin:[0,0,0],
  vertices:0,models:0,visibleTiles:0,frontages:0};
const shape=b=>JSON.stringify([b.x,b.z,b.source,b.origin,b.seed,b.outline()]);
const other=b=>JSON.stringify([b.h,b.model,b.levels,b.style,b.variant]);
for(const row of tiles){
  const name=row[0]+','+row[1],old=prior.get(name);
  const records=new Map();
  let additional=0;
  if(old){
    before.decode(old,b=>records.set(b.key,b));
    assert.equal(records.size,old[4]);
    prior.delete(name)
  }
  survey.decode(row,b=>{
    const was=records.get(b.key);
    if(was){
      stats.unchangedAddress++;
      assert.equal(shape(was),shape(b),b.key);
      assert.deepEqual(Array.from(before.anchor(was)),lookup(b.key),b.key);
      stats.unchangedShape++;
      if(calibration&&b.source>=2){
        if(other(was)!==other(b))stats.changedEstimate++
      }else assert.equal(other(was),other(b),b.key);
      records.delete(b.key)
    }else{
      assert([1,2].includes(b.origin)&&b.source===3&&b.model>0,b.key);
      assert.deepEqual(Array.from(survey.anchor(b)),lookup(b.key),b.key);
      assert(credits.includes(b.origin===1?'CMAB':'CBMF'));
      additional++;
      stats.added++;
      stats.addedByOrigin[b.origin]++;
      stats.models+=+(b.model>0);
      stats.vertices+=b.wallCount;
      for(const loop of b.outline()){
        for(let k=0;k<loop.length;k++){
          const [x,z]=loop[k],[X,Z]=loop[(k+1)%loop.length];
          assert(b.distance((x+X)/2,(z+Z)/2)<1e-5,b.key);
          stats.frontages++
        }
      }
    }
  });
  if(additional)stats.visibleTiles++;
  assert.equal(records.size,0,name)
}
assert.equal(prior.size,0);
assert(stats.unchangedAddress>240000&&stats.models===stats.added);
assert(stats.added>0||calibration);
assert.equal(stats.frontages,stats.vertices);
console.log(JSON.stringify(stats))
