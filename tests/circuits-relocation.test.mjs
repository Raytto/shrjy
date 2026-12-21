// The prior lines are the actual 3.1.0 decks, independent of the new grid.
import test from 'node:test';
import assert from 'node:assert/strict';
import {relocateCircuit} from '../hosting/online/circuit-relocation.mjs';
import prior from '../hosting/online/circuit-prior.mjs';
import tracks from '../hosting/online/race-tracks.mjs';
import ward from '../hosting/online/race-ward.mjs';
import {clubs} from '../hosting/online/activity-race.mjs';

const pose=(x,y,z,a=1.3)=>({x,y,z,a,style:4,items:[{name:'accessory'}]});
const {abs,hypot,PI}=Math;
for(const [id,line] of Object.entries(prior)){
 const q=tracks[id],protection=ward.from(q);
 test('3.1.0 '+id+' maps to the same fraction of the new drive, once',()=>{
   let worst=0;
   for(let i=0;i<line.length;i++){
     const [x,y,z,u]=line[i],p=pose(x,y+.046,z),copy=structuredClone(p);
     const point=relocateCircuit(p);
     assert.notEqual(point,p);assert.deepEqual(p,copy);assert.equal(point.style,p.style);
     assert.equal(point.items,p.items);assert(abs(point.a)<=PI);
     const [X,Y,Z]=q.line[Math.round(u*(q.line.length-1))];
     worst=Math.max(worst,hypot(point.x-X,point.y-Y,point.z-Z));
     assert(protection.inside(point.x,point.y,point.z),[id,i,JSON.stringify(point)].join(' '));
     assert.equal(relocateCircuit(point),point)
   }
   assert(worst<1.65,id+' worst location deviation '+worst)
 });
 test('3.1.0 '+id+' never moves unrelated traffic, players below the deck or flyers',()=>{
   for(const [x,y,z] of line){
     for(const h of [y-1.1,y+6.2]){
       const p=pose(x,h,z);assert.equal(relocateCircuit(p),p)
     }
   }
 })
}
test('both former paddocks and service ramps hand existing saves to the new entrance',()=>{
 for(const [id,p] of [
   ['kart',pose(-210,.752,342)],['kart',pose(-204,.442,304)],
   ['gp',pose(-799,16,1942)],['gp',pose(-632,8.12,1772)],['gp',pose(-700,15.99,2004)]
 ]){
   const q=relocateCircuit(p),[x,y,z]=tracks[id].zones[1];
   assert.deepEqual([q.x,q.y,q.z],[x,y+.046,z]);assert.equal(q.a,p.a+PI/2);
   assert(!ward.from(tracks[id]).inside(q.x,q.y,q.z,.68))
 }
});
test('no old blue-ring or D4 zone, surviving residents keep their position',()=>{
 for(const pt of [pose(-204,0,271),pose(-188,0,353),pose(-188,-.72,353),pose(-708,0,1974),
   pose(-632,.046,1621),pose(4454,.046,-1226),pose(4635,18,580),pose(-420,.046,2033),null,{},pose(NaN,.01,34)]){
    assert.equal(relocateCircuit(pt),pt)
 }
 for(const v of clubs){
   if(v.id==='gp'||v.id==='kart'||v.id==='up'||v.id==='down')
      assert(v.zones.every(([x])=>x>7800),v.id);
   if(v.id==='gp')assert([22,2,5,6,28,29,0,3,4,20,21].every(i=>v.styles.includes(i)));
   if(v.id==='kart')assert.deepEqual(v.styles,[23,32,33])
 }
});
test('heading and lane side survive migration, including descending drivers',()=>{
 const r=prior.up,i=Math.floor(r.length/2),p=r[i],q=r[i+1],d=Math.atan2(q[0]-p[0],p[2]-q[2]);
 const old=pose((p[0]+q[0])*.5+Math.cos(d)*2,(p[1]+q[1])*.5+.046,(p[2]+q[2])*.5+Math.sin(d)*2,d+PI);
 const v=relocateCircuit(old),line=tracks.up.line;
 const [x,,z,a]=line[Math.round((p[3]+q[3])*.5*(line.length-1))];
 assert(Math.cos(v.a-a)<-.98);
 assert((v.x-x)*Math.cos(a)+(v.z-z)*Math.sin(a)>1.8)
});
