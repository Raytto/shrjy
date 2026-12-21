// Confirm every streamed parcel uses the generic anonymous building schema.
// An optional private join table is only consulted for counts / coverage.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {asFeature,eachBuilding,models} from '../tools/chengdu/footprints_extract.mjs';

const read=name=>readFileSync(new URL('../src/chengdu-map/'+name+'.js',import.meta.url),'utf8');
const renderer=read('footprints'),surface=read('paving');
const atlas=renderer.slice(renderer.indexOf('function makeFrontAtlas()'));
assert(atlas.includes('new T.CanvasTexture')&&atlas.includes('getContext'));
assert(!/\b(?:fillText|strokeText|measureText|drawImage|Image|ImageBitmap|FontFace)\b/.test(atlas));
const fragment=surface.slice(surface.indexOf('float kind=-22.'),surface.indexOf('float kind=mod('));
assert(fragment.includes('textureGrad(cdFronts'));
assert(!/\b(?:cdPlates|signTexture)\b/.test(fragment));
const group=new Set();
if(process.argv[2]){
  for(const line of readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/)){
    const q=JSON.parse(line);
    assert.deepEqual(Object.keys(q).sort(),['area_id','bounds','code','game_key','id','match','x','z']);
    assert([1,2].includes(q.match)&&Number.isInteger(q.code));
    assert(!group.has(q.game_key));
    group.add(q.game_key)
  }
}
const shape=new Set(['OpenStreetMap','Overture / Shi et al. 2023','CMAB','CBMF']);
const basis=new Set(['height tag','level tag','estimated',...models.map(m=>'estimated / '+m)]);
const fields=['construction','facade','height_basis','height_game_m','shape_source','storeys_game','x','z'];
const report={total:0,reviewed:group.size,checked:0,facades:Array(9).fill(0)};
eachBuilding(b=>{
  report.total++;
  assert(/^l-?\d+\.-?\d+\.[a-z0-9]{2}$/.test(b.key));
  for(const k in b)if(typeof b[k]==='string')assert.equal(k,'key');
  assert.equal(b.look,-22-b.variant);
  assert(b.variant>=0&&b.variant<=8&&Number.isInteger(b.variant));
  if(group.delete(b.key)){
    report.checked++;
    report.facades[b.variant]++
  }
  const f=asFeature(b);
  assert.deepEqual(Object.keys(f).sort(),['geometry','id','properties','type']);
  assert.equal(f.geometry.type,'Polygon');
  assert.equal(f.id,b.key);
  assert.deepEqual(Object.keys(f.properties).sort(),fields);
  assert(shape.has(f.properties.shape_source));
  assert(basis.has(f.properties.height_basis));
  for(const k of ['x','z','height_game_m','storeys_game','facade'])assert(Number.isFinite(f.properties[k]));
  assert.equal(typeof f.properties.construction,'boolean')
});
assert.equal(group.size,0);
assert.equal(report.checked,report.reviewed);
console.log(JSON.stringify(report))
