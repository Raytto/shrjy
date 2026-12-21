// Exercise the real survey, not a small second copy of a street. There is
// no renderer in this run. The matching WebView2 test exercises the shader.
import {onlineRoads,report} from './chengdu-fixture.mjs';
import assert from 'node:assert/strict';
const c=await onlineRoads(s=>'const V=(x=0,y=0,z=0)=>({x,y,z,normalize(){return this}}),terrainSolid={terrain:true};\n'+s);
const {earth}=c;
const apply=(a,i)=>!!earth.apply(a.x,a.z,a.slot,i,a);
const e=(x,y,z,size=.8,quiet=true)=>earth.scan({x,y,z},size,quiet,apply);
const close=(v,b)=>assert(Math.abs(v-b)<.001,[v,b].join(' vs '));
const coord=x=>Math.floor(x*.5)*2+1;
const totals={grade:0,bridge:0,tunnel:0,ramp:0,aux:0,checked:0,inside:0};
let maxDecks=0;
const start=performance.now();
for(const s of c.segments){
 if(s.k<0)continue;
 const x=(s.a[0]+s.b[0])*.5,z=(s.a[1]+s.b[1])*.5,y=s.y+s.dy*.5;
 if(s.inside){totals.inside++;continue}
 const kind=y>=1.5?'bridge':y<=-.63?'tunnel':y===0?'grade':'ramp';
 const layers=earth.layers(coord(x),coord(z));
 maxDecks=Math.max(maxDecks,layers.length);
 const count=e(x,y,z);
 if(!count||!earth.cut(x,z,y))assert.fail(JSON.stringify({x,y,z,name:s.r.name,layers}));
 if(s.r.name?.includes('南三环路五段辅'))totals.aux++;
 totals[kind]++;totals.checked++;earth.reset()
}
const elapsed=performance.now()-start;
assert(totals.checked>150000&&totals.bridge>30000&&totals.tunnel>4000&&totals.aux>50);
assert(maxDecks<=4,'check RGBA mask for >4 superimposed elevations');
const x=-5629,z=-8295,vec=(x,y,z)=>({x,y,z});
const ray=(a,b,h,dx,dy,dz)=>earth.ray(c.qa.cell(a,b),vec(a,h,b),vec(dx,dy,dz),12);
close(c.ground(x,z),0);
let y=0;
for(const next of [-1.11,-2,-3,-4]){
 assert.equal(e(x,y,z),1);
 close(c.ground(x,z),next);
 close(ray(x,z,.8,0,-1,0).p.y,next);
 close(ray(x,z,next+.23,1,0,0).d,1);
 assert(earth.blocked(x+.94,next,z,.3,1.8,.36));
 assert(!earth.blocked(x,next,z,.3,1.8,.36));
 y=next
}
assert(!e(x,y,z));
// Traversal through a lower neighbour must hit the remaining riser,
// while a shot above that riser crosses both cells before hitting soil.
assert(e(x+2,0,z));
close(ray(x,z,-2.3,1,0,0).d,1);
close(ray(x,z,-.6,1,0,0).d,3);
close(ray(x,z,-.6,0,0,1).d,1);
close(ray(x,z,-.6,0,0,-1).d,1);
close(ray(x,z,-.6,-1,0,0).d,1);
earth.release(earth.cut(x+2,z,0));
const a=earth.cut(x,z,0);
assert(!earth.apply(x,z,0,3));
assert(a&&a.level===3);
earth.release(a);earth.release(a);
assert(!earth.active);
close(c.ground(x,z),0);
assert(!ray(x,z,.8,0,-1,0));
const [u,v]=[-5808.8,-8446.75],deck=c.deck(u,v);
assert(deck>5);
assert(e(u,deck,v));
assert(!c.deck(u,v));close(c.ground(u,v),0);
const upper=earth.cut(u,v,deck);
assert(e(u,0,v));close(c.ground(u,v),-1.11);
earth.release(upper);
close(c.deck(u,v),deck);close(c.ground(u,v),-1.11);
earth.reset();
const [p,r]=[-4340.65,-8412.75],h=c.ground(p,r,-6);
assert(h< -6);
close(c.ground(p,r),0);
assert(e(p,h,r));close(c.ground(p,r,-6),h-1.11);close(c.ground(p,r),0);
assert(c.inTube(p,h-1.11,r));
assert(e(p,0,r));close(c.ground(p,r),-1.11);close(c.ground(p,r,-6),h-1.11);
earth.reset();
const [a1,b1]=[180.25,-4947.7];
assert(c.water(a1,b1));
assert(e(a1,-7.6,b1,5.35,false));
close(c.ground(a1,b1,-7.6),-11.6);
assert(c.inTube(a1,-11.6,b1)&&!c.inTube(a1,-1.4,b1));
earth.reset();
assert.deepEqual(earth.stats(),{columns:0,buckets:0,drawn:0,bytes:0});
const summary={totals,maxDecks,milliseconds:Math.round(elapsed)};
report('city-cut',summary);console.log('PASS',summary)
