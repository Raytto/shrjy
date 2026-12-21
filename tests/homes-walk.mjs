// Physical paths, apertures and stable room recipes on live Chengdu data.
// No renderer or test-only geometry is substituted for the floor functions.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const quick=process.argv.includes('--quick');
const all=process.argv.includes('--all'),microAll=process.argv.includes('--micro-all');
import {coverage} from './homes-coverage.mjs';
const R=await onlineRoads(src=>`
function V(x,y,z){return {x,y,z,clone(){return V(this.x,this.y,this.z)},
  multiplyScalar(a){this.x*=a;this.y*=a;this.z*=a;return this},
  addScaledVector(o,a){this.x+=o.x*a;this.y+=o.y*a;this.z+=o.z*a;return this}}}
`+src.replace('qa:{fine,cell,','qa:{CDPlaces,A:WalkUpPlan,OldHomes,OldShops,Survey,lotRay,lotHit,forest,V,fine,cell,')
  .replace('return {update,retire,room:A.room,stats', 'return {grilles,floorMesh,fixtures,furniture,update,retire,room:A.room,stats'));
const {A,OldHomes,OldShops,Survey,lotRay,lotHit,forest,Batch,V}=R.qa;
const omissions=coverage(R);
const out={surveyed:0,homes:0,admitted:0,old:0,oldAdmitted:0,open:0,oldShopHomes:0,double:0,
  layouts:0,flats:0,access:0,walks:0,rays:0,reentries:0,seeded:0,polygon:0,checks:0,doors:0,
  residential:0,single:0,singleOpen:0,multi:0,multiOpen:0,studio:0,compact:0,
  excluded:{height:0,footprint:0,fitOrStreet:0},micro:0,thin:0,shallow:0,microKeys:{},studioKey:null,small:0,stats:[],examples:[],earlierMissing:[],moved:[]};
const oldIndex=join(process.env.CWW_JOB_RUNTIME||'.','old-shop-index.json');
const old=existsSync(oldIndex)?new Map(JSON.parse(readFileSync(oldIndex)).map(r=>[r[0],r])):null;
const original=old?.size||0;
if(old)assert.equal(createHash('sha256').update([...old.values()].map(r=>r[1]).sort().join('|')).digest('hex'),
  'def1f5f06837b21b18222f327a3c32ef2c5a2f57a62fd2830ae28c2a39decb3a','3.1.0 shop ID baseline');
const isTrue=(v,...m)=>{out.checks++;if(!v)throw Error(m.join(' '))};
const inside=(p,u,d,y)=>V(...A.point(p,u,y,d));
const signature=f=>JSON.stringify([f.boxes,f.plates,f.flats]);
const q3=(x)=>Math.round(x*1000)/1000;
function geom(g,label){
  isTrue(g.xyz.every(Number.isFinite)&&g.attr.every(Number.isFinite),label,'finite geometry');
  isTrue(g.xyz.length/3===g.attr.length/4&&g.index.every(i=>Number.isInteger(i)&&i>=0&&i<g.xyz.length/3),label,'indices');
  return g.index.length/3
}
function exercise(b,p,mesh){
  const q={lots:[b]},label=p.key;
  const hit=(u,d,y=0,h=1.72,r=.319)=>{
    const a=inside(p,u,d,y);return lotHit(q,a.x,y,a.z,r,h,.39)
  };
  const ray=(u,d,y,du,dd,dy=0,limit=16)=>{
    out.rays++;
    return lotRay(b,inside(p,u,d,y),V(du*p.ux-dd*p.uz,dy,du*p.uz+dd*p.ux),limit)
  };
  const walk=(a,c,d,e,y,why)=>{
    const distance=Math.hypot(c-a,e-d),N=Math.max(1,Math.ceil(distance/.092));
    for(let i=0;i<=N;i++){
      const u=a+(c-a)*i/N,v=d+(e-d)*i/N,o=inside(p,u,v,y);
      isTrue(!lotHit(q,o.x,y,o.z,.319,1.7,.39),label,why,'blocked at',q3(u),q3(v),q3(y));
      const h=A.floorAt(b,o.x,y,o.z);
      const next=Math.max(0,h);
      isTrue(Math.abs(next-y)<.09,label,why,'discontinuous step',q3(u),q3(v),q3(y),q3(next));
      y=next;out.walks++
    }
    return y
  };
  isTrue(hit(1.08,.02),label,'entry jamb');
  isTrue(hit(0,.02,.82),label,'lintel');
  isTrue(!hit(0,.06),label,'entry');
  const entry=inside(p,0,.09,0);
  isTrue(lotHit(q,entry.x,0,entry.z,.319,1.71,.39,true),label,'no street furniture in lobby');
  isTrue(!ray(0,-.83,1.4,0,1,0,1.74),label,'line of sight through door');
  isTrue(ray(1.135,-1.22,1.4,0,1)?.o.parcel===b,label,'front wall ray');
  isTrue(!ray(0,.89,1.31,0,-1,0,2.12),label,'outward door ray');
  let y=walk(-.25,-.25,-1.2,1.21,0,'entrance');
  y=walk(-.25,p.studio?0:-.784,1.21,1.21,y,'entrance landing');
  const end=p.turn+(p.short?.438:p.micro?.487:.654);
  // Traverse both flights including the half-landing and change direction
  // at the end. Do not inject a target floor height into the traversal.
  for(let k=0;k<p.count;k++){
    if(k){
      y=walk(-.784,-.784,1.21,end,y,'left/up');
      y=walk(-.784,.784,end,end,y,'landing/up');
      y=walk(.784,.784,end,1.21,y,'right/up')
    }
    isTrue(Math.abs(y-k*p.h)<.001,label,'floor',k,q3(y));
    const f=A.level(p,k),recipe=signature(f);
    isTrue(f.flats.length===(k?p.sides:p.ground).length,label,'unit count');
    for(const room of f.flats){
      const X=u=>p.studio?u-p.half:room.side*(p.half+u),mid=X(room.w*.5);
      walk(p.studio?0:.784,mid,1.21,1.21,y,'flat');
      const aisle=room.split-.464;
      walk(mid,mid,1.21,aisle,y,'lounge');
      for(const [i,door] of room.doors.entries()){
        const x=X(door),name=i===room.bed?'bedroom':'bathroom';
        walk(mid,x,aisle,aisle,y,name+' approach');
        const crossing=room.rear&&i===room.bed?room.rear:room.split;
        walk(x,x,aisle,crossing+.455,y,name+' doorway');
        if(room.rear)walk(x,x,crossing+.455,aisle,y,name+' return');
        out.doors++
      }
      isTrue(hit(X(room.edge),room.split+.55,y),label,'partition');
      for(const kind of ['sofa','tv','bed','wc','sink']){
        const item=f.boxes.find(q=>q.kind===kind&&q.flat===room);
        isTrue(item&&hit((item.l+item.r)/2,(item.d+item.e)/2,y),label,'missing furniture collider',kind);
        const test=ray((item.l+item.r)/2,(item.d+item.e)/2,y+1.923,0,0,-1);
        isTrue(test?.o?.parcel===b&&Math.abs(test.p.y-item.t)<.003,label,'missed ray',kind,test?.p.y,item.t)
      }
      isTrue(hit(mid,1.38,y+p.h-1.69),label,'ceiling');
      isTrue(ray(mid,1.38,y+1.62,0,0,1)?.o.parcel===b,label,'ceiling ray');
      out.flats++
    }
    if(mesh&&k===Math.min(1,p.count-1)){
      const a=new Batch(),c=new Batch(),m=new Batch();
      R.walkUps.floorMesh(a,p,f);R.walkUps.fixtures(c,p,f);R.walkUps.furniture(c,p,f,false);
      R.walkUps.grilles(m,b,false);
      const tris=[geom(a,label),geom(c,label),geom(m,label)];
      isTrue(tris[0]>150&&tris[1]>110&&tris[2]<18000,label,'budget',...tris);
      if(tris[2]){
        const depth=Math.max(...m.attr.filter((_,i)=>i%4===0).map((v,i)=>Math.hypot(v,m.attr[4*i+1])));
        isTrue(depth>.301&&depth<1,label,'cage depth',q3(depth))
      }
      out.stats.push([label,...tris])
    }
    A.release(p);
    isTrue(p.floors.size===0&&signature(A.level(p,k))===recipe,label,'same recipe after eviction');
    const second=A.plan({...b});
    isTrue(second.key===p.key&&second.face===p.face&&signature(A.level(second,k))===recipe,label,'peer recipe');
    A.release(second);
    out.layouts++;out.reentries++;
    if(k&&k<p.count-1)y=walk(.784,-.784,1.21,1.21,y,'landing turn')
  }
  for(let k=p.count-1;k>0;k--){
    y=walk(.784,.784,1.21,end,y,'right/down');
    y=walk(.784,-.784,end,end,y,'landing/down');
    y=walk(-.784,-.784,end,1.21,y,'left/down');
    if(k>1)y=walk(-.784,.784,1.21,1.21,y,'landing turn/down')
  }
  y=walk(p.studio?0:-.784,0,1.21,1.21,y,'turn out');
  walk(0,0,1.21,-1.31,y,'exit');
  isTrue(!y,label,'street datum');
  b.down=true;
  isTrue(!hit(1.08,.02)&&ray(1.13,-1.22,1.4,0,1)===null,label,'stale debris');
  b.down=false;isTrue(hit(1.08,.02),label,'repair');
  A.release(p);out.access++
}
const started=performance.now();
for(const t of R.tiles.values())if(t.footprints)Survey.decode(t.footprints,b=>{
  out.surveyed++;
  if(b.variant>3)return;
  out.residential++;
  if(b.levels===1)out.single++;else out.multi++;
  if(!A.home(b)){out.excluded.height++;return}
  out.homes++;
  if(quick&&out.homes%83!==0)return;
  const oldHome=OldHomes.select(b),shop=OldShops.plan(b);
  if(oldHome)out.old++;
  if(shop?.open){
    out.open++;
    const prior=old?.get(b.key);
    if(prior){
      isTrue(prior[1]===shop.id,'renumbered shop',prior[1],shop.id);
      if(Math.hypot(shop.x-prior[2],shop.z-prior[3])>.02)
        out.moved.push([b.key,prior[1],shop.id,shop.x,shop.z]);
      old.delete(b.key)
    }
  }
  const p=A.plan(b);
  if(!p){
    out.small++;
    const heights=b.h/b.levels;
    const span=Math.min(b.w,b.d)*2,length=Math.max(b.w,b.d)*2;
    if(heights<2.4-1e-6||heights>(b.levels===1?6:4.25))out.excluded.height++;
    else if(!b.rings&&(b.levels===1?!(span>=3.96&&length>4.01||span>=2.91&&length>5.81):
      span<=2.599+Math.max(1.451,heights*.517)||length<7.04))out.excluded.footprint++;
    else out.excluded.fitOrStreet++;
    return
  }
  out.admitted++;
  if(p.micro){
    out.micro++;if(p.narrow)out.thin++;else if(!p.studio)out.shallow++;
    const tag=p.narrow?'alley':p.studio?'small':'walkup';
    out.microKeys[tag]??=p.key;
  }
  if(p.count===1)out.singleOpen++;else out.multiOpen++;
  if(p.studio){out.studio++;out.studioKey??=p.key}
  if(p.compact)out.compact++;
  if(b.rings)out.polygon++;
  if(p.sides.length===2)out.double++;
  if(oldHome)out.oldAdmitted++;
  if(shop?.open)out.oldShopHomes++;
  if(p.count>=3&&p.sides.length===2&&oldHome&&shop?.open&&out.examples.length<12){
    out.examples.push([b.key,p.x,p.z,p.ux,p.uz,p.h,p.count,p.sides.length,shop.id,!!b.rings])
  }
  if(all||p.micro&&(microAll||out.micro<=12||out.micro%75===1)||out.admitted%(quick?59:631)===1||
    out.access<3||p.studio&&out.studio<5)exercise(b,p,out.access<38||p.micro&&out.micro<=12)
});
for(let j=0;j<60;j++){
  const a=j*.231,b={x:204+j*33,z:-12058+j*41,w:8.3,d:7.5,co:Math.cos(a),si:Math.sin(a),a,h:12.96,c:0xadad93};
  const p=A.plan(b);if(!p)continue;
  exercise(b,p,j%6===0);out.seeded++
}
if(!quick&&old)out.earlierMissing=[...old.keys()];
out.ms=Math.round(performance.now()-started);
out.archived=omissions.size;
const {stats,examples,earlierMissing,moved,...counts}=out;
report('homes-walk',out);
console.log(counts,examples.slice(0,2),{original,missing:earlierMissing.length,moved:moved.length});
assert.ok(out.access>=20&&out.oldAdmitted>200&&out.earlierMissing.length===0);
if(!quick){
  assert.ok(out.open>=7594&&out.studio>0);
  if(all)assert.equal(out.admitted+out.seeded,out.access);
  assert.equal(out.residential,out.admitted+Object.values(out.excluded).reduce((s,n)=>s+n,0))
}
