// Isolated scene math. Replay the same world cuts before or after a tile
// is measured. No renderer, network module, or test-only collision planes.
import assert from 'node:assert/strict';
import {onlineRoads} from './chengdu-fixture.mjs';
import {coverage} from './homes-coverage.mjs';

const R=await onlineRoads(src=>`
function V(x,y,z){return {x,y,z,clone(){return V(this.x,this.y,this.z)},
 multiplyScalar(a){this.x*=a;this.y*=a;this.z*=a;return this},
 addScaledVector(o,a){this.x+=o.x*a;this.y+=o.y*a;this.z+=o.z*a;return this}}}
`+src.replace('qa:{fine,cell,','qa:{CDPlaces,fine,cell,lotRay,V,OldShops,Survey,A:WalkUpPlan,LotRupture,'));
coverage(R);
const {fine,cell,lotRay,V,OldShops,Survey,A,LotRupture}=R.qa;
let count=0;
function check(ok,s){assert.ok(ok,s);count++}
function eq(a,b,s){check(a===b||Math.abs(a-b)<1e-5,s+' got '+a+' expected '+b)}
function mark(b,...cuts){b.ruptures=cuts.length?cuts:undefined;b.cutRev=(b.cutRev||0)+1}
function at(p,u,y,d){return V(...A.point(p,u,y,d))}
function cut(p,u,y,d,r){const {x,z}=at(p,u,y,d);return {x,y,z,r}}
function cast(b,p,u,y,d,dir=1,limit=42){
 return lotRay(b,at(p,u,y,d),V(-p.uz*dir,0,p.ux*dir),limit)
}
function blocked(b,p,u,y,d,reserve=false,r=.31){
 const c=at(p,u,y,d);return R.lotHit({lots:[b]},c.x,y,c.z,r,1.71,.39,reserve)
}
function support(b,p,u,y,d){
 const c=at(p,u,y,d);
 R.lotFloor(c.x,y,c.z,.27);
 const id=cell(c.x,c.z),prev=fine.get(id);
 try{fine.set(id,{...prev,lots:[b]});return R.lotFloor(c.x,y,c.z,.27)}
 finally{if(prev)fine.set(id,prev);else fine.delete(id)}
}
function facade(b){
 return {x:b.x+b.d*b.si,z:b.z-b.d*b.co,ux:b.co,uz:b.si}
}
for(const angle of [0,.01,.27,Math.PI/4,1.04,1.57,2.5,4.61]){
 const b={x:340.37,z:-14037.32,w:8,d:6,h:15,co:Math.cos(angle),si:Math.sin(angle),office:true};
 const p=facade(b),v=at(p,0,b.h+16,4),down=V(0,-1,0);
 eq(cast(b,p,0,1,-3).d,3,'undamaged');
 mark(b,cut(p,0,1,0,.19));
 eq(cast(b,p,0,1,-3).d,15,'back wall');
 eq(cast(b,p,0,1,-3,1,14),null,'range');
 eq(cast(b,p,0,1,1,-1),null,'out of a hole');
 eq(cast(b,p,0,1,1).d,11,'interior origin');
 eq(cast(b,p,.39,1,-3).d,3,'adjacent wall');
 check(blocked(b,p,0,0,0),'pinhole blocks body');
 mark(b,cut(p,0,.42,0,.68),cut(p,0,1.31,0,.62));
 check(!blocked(b,p,0,0,0),'overlapping cuts clear body');
 check(blocked(b,p,0,0,0,true),'reserve protected');
 check(blocked(b,p,0,0,1.5),'unmodeled shell');
 check(blocked(b,p,0,0,12),'rear retained');
 mark(b,cut(p,0,1,0,.25),cut(p,0,1,12,.25),cut(p,0,b.h,4,.7));
 eq(cast(b,p,0,1,-3),null,'both walls cut');
 eq(lotRay(b,v,down,36).d,31,'roof to ground');
 eq(support(b,p,0,b.h+1,4),b.h-.15,'shallow backstop on an empty shell');
 check(!blocked(b,p,0,b.h-.15,4),'backstop clear');
 eq(support(b,p,2,b.h+1,4),b.h,'roof intact');
 mark(b);
 eq(cast(b,p,0,1,-3).d,3,'restored facade');
 eq(lotRay(b,v,down,36).d,16,'restored roof')
}
const specimens=[];
let distance;
for(const t of R.tiles.values()){
 if(!t.footprints)continue;
 Survey.decode(t.footprints,b=>{
   distance??=b.distance;
   if(specimens.length>=6||b.variant>3||b.levels<3)return;
   const s=OldShops.plan(b);if(!s?.open||s.w-s.door<1.05)return;
   const p=A.plan(b);
   if(!p||p.h<2.81||p.half<1.57||!p.ground.length)return;
   specimens.push({b,p,s})
 });
 if(specimens.length>=6)break
}
check(specimens.length===6,'six real shop + flat parcels');
// Use the survey's point-in-polygon routine on a measured-style courtyard.
const b={x:0,z:0,co:1,si:0,w:10,d:9,h:11,survey:true,variant:7,distance,
 rings:[[[-10,-9],[10,-9],[10,9],[-10,9]],[[-3,-3],[-3,3],[3,3],[3,-3]]]};
const f=facade(b);
mark(b,cut(f,0,1,0,.23));
eq(cast(b,f,0,1,-3).d,9,'inner courtyard near');
mark(b,...b.ruptures,cut(f,0,1,6,.23));
eq(cast(b,f,0,1,-3).d,15,'inner courtyard far');
mark(b,...b.ruptures,cut(f,0,1,12,.23));
eq(cast(b,f,0,1,-3).d,21,'outer rear');
eq(lotRay(b,V(0,18,0),V(0,-1,0),50),null,'courtyard not roofed');
check(!LotRupture.hole({ruptures:[{x:1,y:2,z:3,r:1}]},0,2,3),'exact edge intact');
const lintel={ruptures:[]},straight={x:0,z:0,ux:1,uz:0};
const open=()=>LotRupture.cleared(lintel,straight,0,0,.31,0,1.71,-1,1,0,.125,2.4);
for(const y of [.22,.66,1.10,1.54])for(const x of [-.19,.19])lintel.ruptures.push({x,y,z:.06,r:.255});
check(open(),'multiple adjacent shots admit a person');
lintel.ruptures.pop();
check(!open(),'remaining lintel corner obstructs a person');
for(const {b,p,s} of specimens){
 const {h,count:k}=p,Y=k*h,info=b.key+' ';
 const value=at(p,0,Y+2,.78),v=V(0,-1,0);
 eq(cast(b,p,0,h+1,-1).d,1,info+'upper wall');
 check(blocked(b,p,0,h,0),info+'upper wall solid');
 mark(b,cut(p,0,h+.90,0,1.05));
 check(!blocked(b,p,0,h,0),info+'upper facade removed');
 const inner=cast(b,p,0,h+1,-1);
 check(inner.d>1.5&&inner.d<1+p.depth&&inner.o.parcel===b,info+'interior behind hole');
 eq(cast(b,p,0,h+1,.65,-1),null,info+'looking out');
 eq(support(b,p,0,h+.18,.46),0,info+'missing landing');
 eq(support(b,p,0,h+.18,1.73),h,info+'remaining landing');
 mark(b,cut(p,0,Y,.78,.30));
 eq(support(b,p,0,Y+.05,.78),Y,info+'bullet hole retained footing');
 mark(b,cut(p,0,Y,.78,.55));
 eq(lotRay(b,value,v,40).d,2+h,info+'lower solid landing');
 eq(support(b,p,0,Y+.03,.78),Y-h,info+'support under roof');
 mark(b,...b.ruptures,cut(p,0,Y-h,.78,.55));
 eq(support(b,p,0,Y+.03,.78),Y-2*h,info+'two levels removed');
 eq(lotRay(b,value,v,40).d,2+2*h,info+'ray crosses both');
 mark(b,cut(s,0,1,s.depth-.24,.71));
 const a=cast(b,s,0,1,-1.4,1,2*Math.hypot(b.w,b.d)+3);
 check(a&&a.d>1.4+s.depth&&a.o.parcel===b,info+'counter absent, shell present');
 const u=(s.door+s.w)/2;
 check(blocked(b,s,u,0,0),info+'shop window');
 mark(b,cut(s,u,.91,.03,1.03));
 check(!blocked(b,s,u,0,0),info+'shop window gap');
 check(blocked(b,s,-u,0,0),info+'opposite pane retained');
 const ray=cast(b,s,u,1,-1.3);
 check(ray&&ray.d>1.3+.9&&ray.o.parcel===b,info+'remaining shop fitting');
 const saved=structuredClone(b.ruptures);
 mark(b);A.release(p);
 check(blocked(b,s,u,0,0),info+'window restored');
 eq(support(b,p,0,h+.18,.46),h,info+'home restored');
 mark(b,...saved);eq(cast(b,s,u,1,-1.3).d,ray.d,info+'replay');
 b.down=true;
 eq(cast(b,s,u,1,-1.3),null,info+'collapse ray');
 check(!blocked(b,s,-u,0,0),info+'collapse body');
 eq(support(b,p,0,h+.18,.46),-Infinity,info+'collapse floor');
 b.down=false;mark(b)
}
console.log({count,parcels:specimens.map(({b})=>b.key),rotations:8,courtyard:true});
