// Geometry only. The host's damage, membership and expiry policies have
// separate integration tests. Never open a socket or connect to a room.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Circuits,GlobalTrack,RouteCup,rallyRoutes} from './activity-assets.mjs';
import tracks from '../hosting/online/race-tracks.mjs';
import server from '../hosting/online/race-ward.mjs';
const client=Function(readFileSync(new URL('../src/raceward.js',import.meta.url),'utf8')+'\nreturn RaceWard;')();
const {sin,cos,hypot,abs}=Math;
const guard={kart:6.72,legou:5.27,gp:14.0,global:8.5,park:5.6,twins:5.6,up:8.47,down:8.47,ringse:6.79,ringsw:6.79};
const close=(a,b)=>assert(abs(a-b)<1e-7,[a,b].join(' / '));
for(const q of [...Circuits.venues,GlobalTrack,...RouteCup.courses]){
 const id=q.key||q.id||'global',t=tracks[id],r=guard[id],w=server.from(t);
 test('shared line, continuous rail coverage and clear exits · '+id,()=>{
   assert.equal(server.from(t),w);
   assert.equal(client.local(q),client.local(q));
   assert.deepEqual(client.line(q),t.line);
   assert.deepEqual(client.local(q).boxes,w.boxes);
   assert.equal(w.boxes[0].i,0);
   assert.equal(w.boxes.at(-1).j,t.line.length-1);
   for(const [i,b] of w.boxes.entries()){
     if(i)assert.equal(b.i,w.boxes[i-1].j);
     close(hypot(b.co,b.si),1);
     assert(b.wide>r&&b.wide<r+2.2&&b.half<17);
     assert(b.low<b.y&&b.y<b.high&&b.high-b.low<9.3);
   }
   for(const [x,y,z] of [...t.grid,...t.stations])assert(w.inside(x,y,z));
   // Include intermediate positions, not just rounded timing samples.
   for(let i=1;i<t.line.length;i++){
     const [x,y,z,a]=t.line[i-1],[X,Y,Z,A]=t.line[i];
     const turn=Math.atan2(sin(A-a),cos(A-a));
     for(let j=0;j<=4;j++)for(const side of [-1,1]){
       const u=j/4,h=y+(Y-y)*u;
       const U=x+(X-x)*u+side*r*cos(a+turn*u),V=z+(Z-z)*u+side*r*sin(a+turn*u);
       assert(w.inside(U,h-.56,V)&&w.inside(U,h+2.8,V),id+' guard '+i);
     }
   }
   for(const [x,y,z] of t.line){
     const p=w.out(x,y,z);
     assert.equal(p.y,y);
     assert(!w.inside(p.x,p.y,p.z,3));
     assert(hypot(p.x-x,p.z-z)<r+10);
     assert.deepEqual(w.out(p.x,p.y,p.z),p);
     const h=w.hit({x,y:y+2700,z},{x:0,y:-11,z:0},2700);
     assert(h&&h.n.y===1&&w.inside(h.p.x,h.p.y,h.p.z));
     assert(h.d>2670&&h.d<2695);
     assert.equal(w.hit({x,y:y+2700,z},{x:0,y:-11,z:0},h.d-.001),null);
   }
 });
}
test('stacked Global Centre decks and the city below the GP',()=>{
 const w=server.from(tracks.global),x=-809,z=-2976;
 assert(w.inside(x,.24,z)&&w.inside(x,6.69,z));
 assert(!w.inside(x,5.6,z));
 const above=w.hit({x,y:900,z},{x:0,y:-3,z:0},920);
 close(above.p.y,11.89);assert.equal(above.n.y,1);
 const below=w.hit({x,y:5.6,z},{x:0,y:1,z:0},1);
 assert(abs(below.p.y-5.84)<.12);assert.equal(below.n.y,-1);
 close(w.hit({x,y:5.6,z},{x:0,y:-1,z:0},1).p.y,5.44);
 const gp=server.from(tracks.gp);
 assert(!gp.inside(34409,1.5,5064));assert(gp.inside(34409,12.9,5064));
 assert.equal(gp.hit({x:34346,y:1.5,z:5064},{x:1,y:0,z:0},113),null);
 assert(!gp.inside(...tracks.gp.zones[1].slice(0,3)));
 assert(!gp.inside(-708,22.9,1974));
 const kart=server.from(tracks.kart);
 assert(!kart.inside(...tracks.kart.zones[1].slice(0,3))&&!kart.inside(-188,.72,353));
 assert(!w.inside(-896,.24,-3009))
});
// Independent linear scan of all six face intersections. This also catches
// a missing span in the acceleration tree and a wrong first contact at a bend.
function brute(boxes,o,v,margin){
 const len=hypot(v.x,v.y,v.z),dx=v.x/len,dy=v.y/len,dz=v.z/len;
 let best=len+1;
 for(const b of boxes){
   const x=o.x-b.x,z=o.z-b.z;
   const p=[x*b.co+z*b.si,z*b.co-x*b.si,o.y];
   const d=[dx*b.co+dz*b.si,dz*b.co-dx*b.si,dy];
   const lo=[-b.half-margin,-b.wide-margin,b.low-margin],hi=[b.half+margin,b.wide+margin,b.high+margin];
   const valid=(k,t)=>p[k]+t*d[k]>=lo[k]-1e-8&&p[k]+t*d[k]<=hi[k]+1e-8;
   if(valid(0,0)&&valid(1,0)&&valid(2,0))return 0;
   for(let i=0;i<3;i++)if(d[i]){
     const t=((d[i]>0?lo[i]:hi[i])-p[i])/d[i];
     if(t>=0&&t<best&&valid((i+1)%3,t)&&valid((i+2)%3,t))best=t
   }
 }
 return best<=len?best:null
}
test('nearest ray entry, bounded displacement and explosive radius',()=>{
 let state=7011;
 const rng=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
 for(const t of Object.values(tracks)){
   const w=server.from(t);
   for(let j=0;j<300;j++){
     const [x,y,z]=t.line[Math.floor(rng()*t.line.length)],angle=rng()*Math.PI*2;
     const o={x:x+cos(angle)*67,y:y+111*rng()-55,z:z+sin(angle)*67};
     const v={x:x-o.x+rng()*26-13,y:y-o.y+rng()*12-4,z:z-o.z+rng()*26-13};
     const r=j%3===0?1.8:0,len=hypot(v.x,v.y,v.z);
     const hit=w.hit(o,v,len,r),d=brute(w.boxes,o,v,r);
     if(d===null){assert.equal(hit,null);continue}
     assert(hit);close(hit.d,d);
     assert(w.inside(hit.p.x,hit.p.y,hit.p.z,r));
     close(hypot(hit.n.x,hit.n.y,hit.n.z),1);
     assert(hit.n.x*v.x+hit.n.y*v.y+hit.n.z*v.z<0);
   }
 }
});
test('custom line, collisions at t=0 and the six solo rallies',()=>{
 const w=server.from({w:4,line:[[0,0,0],[10,0,0],[10,0,10]]});
 assert(w.inside(11,.1,-1));assert(!w.inside(42,.1,-1));
 assert.equal(w.hit({x:0,y:0,z:0},{x:4,y:0,z:0},0).d,0);
 assert.equal(w.hit({x:0,y:0,z:0},{x:0,y:0,z:0},30),null);
 assert.equal(w.hit({x:0,y:0,z:0},{x:1,y:0,z:0},-1),null);
 assert(w.inside(0,6.1,0,1));assert(!w.inside(0,6.1,0));
 assert.equal(rallyRoutes.length,6);
 for(const row of rallyRoutes){
   const w=client.rally(row);
   assert.equal(client.rally(row),w);
   for(const [x,z,,h] of row.points)assert(w.inside(x,h+.1,z),row.id+' gate');
   if(row.jump){
     const {x,z,water}=row.jump;
     assert(row.start[1]>18000&&z>row.start[1]);
     // Blue launch lip, ballistic maximum and splashdown are one sequence.
     for(let dz=0;dz<=130;dz++){
       assert(w.inside(x,water-.14,z+dz)&&w.inside(x,8.8,z+dz));
       assert(!w.inside(x,14,z+dz));
     }
     assert(!w.inside(x+28,1,z+40))
   }
   const deck=()=>row.points[0][3]+7;
   const real=client.rally(row,deck);
   assert.equal(client.rally(row,deck),real);
   assert(real.inside(row.start[0],deck(),row.start[1]));
 }
});

// Optional fixed corpus. Report timings instead of requiring a particular
// processor speed or a quiet desktop. Run the file directly with --bench.
if(process.argv.includes('--bench'))test('ward query corpus',t=>{
 const probes=[];
 for(const track of Object.values(tracks)){
   const w=server.from(track);
   for(const [x,y,z,a] of track.line){
     const dx=90*cos(a),dz=90*sin(a);
     probes.push({w,x,y,z,o:{x:x+dx,y:y+24,z:z+dz},v:{x:-dx,y:-24,z:-dz}})
   }
 }
 const times=[];
 for(let pass=0;pass<5;pass++){
   let hits=0;
   const start=performance.now();
   for(let k=0;k<10;k++)for(const p of probes)hits+=p.w.inside(p.x,p.y,p.z);
   const edge=performance.now();
   for(let k=0;k<10;k++)for(const p of probes)hits+=!!p.w.hit(p.o,p.v,94);
   const exit=performance.now();
   for(const p of probes){
     const q=p.w.out(p.x,p.y,p.z,3);
     hits+=!p.w.inside(q.x,q.y,q.z,3)
   }
   times.push([edge-start,exit-edge,performance.now()-exit]);
   assert.equal(hits,probes.length*21)
 }
 const median=i=>+times.map(row=>row[i]).sort((a,b)=>a-b)[2].toFixed(3);
 t.diagnostic(JSON.stringify({node:process.version,points:probes.length,insideMs:median(0),hitMs:median(1),outMs:median(2)}))
});
