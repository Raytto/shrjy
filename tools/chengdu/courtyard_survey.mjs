// Snapshot the fixed 2 m grid, generated homes, protected geometry and route
// mask in a test-only WebView. Never add a QA function to the normal game.
import {build,pack,unpack} from '../../build.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {bays} from '../../hosting/online/transit-map.mjs';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const [host,work,stage='baseline']=process.argv.slice(2);
assert(host&&work&&/^(baseline|current)$/.test(stage),'Pass host, scratch directory and baseline|current');
mkdirSync(work,{recursive:true});
const dir=mkdtempSync(join(resolve(work),'grid-'));
const snapshot=()=>{
  capturing=true;soundOn=false;
  window.getGrid=()=>{
    const cells=[];
    for(let n=0;n<cityMask.length;){
      const m=cityMask[n];
      let end=n+1;
      while(end<cityMask.length&&cityMask[end]===m)end++;
      cells.push((end-n)*4+m);
      n=end
    }
    const grid=houses.map((b,i)=>{
      const p=b.framePlan;
      // Count addressable parts independently of decorative face density.
      const parts=b.all.filter(o=>!o.interior&&!o.openingParent);
      let hash=183;
      for(const o of parts){
        for(const ch of o.type)hash=Math.imul(hash,31)+ch.charCodeAt(0)|0;
        hash=Math.imul(hash,31)+(o.level||0)|0
      }
      return [i,b.name,b.x,b.z,b.w,b.d,b.co,b.si,b.rot,b.H,b.levels,parts.length,b.storeys,
        b.kind,b.tex,b.indoorStops?.length||0,p?.nx||0,p?.nz||0,p?.floors?.length||0,
        Boolean(p?.store||p?.hotel||b.shops||b.stairStops||b.bridges),hash]
    });
    const streets=streetLots.map(b=>[b.x,b.z,b.w,b.d,b.co,b.si]);
    const safe=[];
    const spot=(x,z,r)=>{if(Number.isFinite(x+z))safe.push([x,z,r])};
    for(const m of districts){spot(m[2],m[3],10);spot(m[4],m[5],9)}
    for(const m of parkDestinations.concat(CDPlaces.marks)){spot(m.a,m.b,10);spot(m.x,m.z,8)}
    for(const p of guiStops.concat(parkStops,Daylife.food)){spot(p.x,p.z,5);spot(p.px,p.pz,6)}
    for(const station of MetroMap.stops)for(const p of station.exits)spot(p.x,p.z,15);
    return {grid,streets,safe,bounds:[west,north,east,coast],cells,counts:[UrbanBlocks.stats(),EastBank.stats()]}
  };
};
let page=unpack(build());
if(stage==='baseline')page=page.replace('const enableCourtyardSurvey=true;','const enableCourtyardSurvey=false;');
page=page.replace('\n})();</script>','\n('+snapshot+')();\n})();</script>');
const file=join(dir,'world.html'),steps=join(dir,'steps.txt');
writeFileSync(file,pack(page));
writeFileSync(steps,'getGrid()\n');
const proc=spawnSync(resolve(host),[file,steps,'960','540',join(dir,'profile')],{
  encoding:'utf8',windowsHide:true,maxBuffer:18*1024*1024,timeout:145000});
if(proc.error)throw proc.error;
const rows=proc.stdout.trim().split(/\r?\n/);
assert.equal(proc.status,0,proc.stderr);
assert.equal(rows.at(-1),'Check [[],0]');
assert(JSON.parse(rows[0])[1]);
const data=JSON.parse(rows[1]);
assert(data.grid.length>1800&&data.safe.length>60&&data.streets.length>900);
const [x,z,u,v]=data.bounds;
assert.equal(data.cells.reduce((s,n)=>s+(n>>>2),0),(u-x)*(v-z)/4);
writeFileSync(join(work,stage+'.json'),rows[1]);
if(stage==='baseline')writeFileSync(join(work,'lifts.json'),JSON.stringify(bays.map(r=>[r[0],r[3],r[4]])));
console.log(stage,dir,data.grid.length,'buildings',data.streets.length,'routes',data.safe.length,'reserved',data.bounds);
