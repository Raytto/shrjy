// CPU-only pass over the real measured city and a rotation sweep of seeded
// homes. The companion old-shops-views.mjs runs actual movement in WebView2.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';

const R=await onlineRoads(s=>`
 function V(x,y,z){return {x,y,z,clone(){return V(this.x,this.y,this.z)},
   multiplyScalar(k){this.x*=k;this.y*=k;this.z*=k;return this},
   addScaledVector(q,k){this.x+=q.x*k;this.y+=q.y*k;this.z+=q.z*k;return this}}}
`+s.replace('qa:{fine,cell,','qa:{V,OldHomes,OldShops,ShopTrim,Survey,streetSides,forest,lotHit,lotRay,fine,cell,'));
const {V,OldHomes,OldShops,ShopTrim,Survey,forest,lotHit,lotRay,Batch}=R.qa;
const out={plots:0,walkups:0,shops:0,open:0,rings:0,seeded:0,seedOpen:0,ids:0,
  paths:0,rays:0,rebuild:0,detail:0,peak:[0,0],avg:[0,0],examples:[],obstructed:0,conflicts:[]};
const ids=new Set();
function measure(b,p){
  assert.ok(p.w>p.door&&p.door>.94&&p.ceiling>=p.height&&p.height>2);
  const at=(u,d,y=0)=>V(...OldShops.point(p,u,y,d)),q={lots:[b]};
  const test=(u,d,y=0,r=.32,h=1.72,reserve=false)=>{
    const v=at(u,d,y);
    return lotHit(q,v.x,v.y,v.z,r,h,.39,reserve)
  };
  if(b.survey)for(let d=-1.27;d<2.34;d+=.24){
    const a=at(0,d);
    if(R.blocked(a.x,.014,a.z,.32,1.72,.39)){
      out.obstructed++;
      if(out.conflicts.length<6)out.conflicts.push([p.id,d,a.x,a.z]);
      break
    }
  }
  for(const offset of [-.35,0,.35])for(let j=-5;j<23;j++){
    assert.equal(test(offset,j*.1),false,p.id+' blocked aisle '+[offset,j]);
    out.paths++
  }
  assert.ok(test(0,1,0,.32,1.72,true),'keep tree/prop reservations');
  assert.ok(test(0,.04,p.height-1.66),'lintel');
  assert.ok(test(0,1.31,p.ceiling-1.6),'ceiling');
  assert.ok(test(p.door+.14,.06),'jamb');
  assert.ok(test(p.w-.13,1),'side shelf');
  assert.ok(test(0,p.depth-.36),'back shelf');
  const wing=at(0,-6);
  assert.equal(OldShops.clear(b,wing.x,0,wing.z,.32,1.72),false,'opposite wing remains solid');
  const ray=(u,d,y,x,z,dy=0,l=11)=>{
    out.rays++;
    const from=at(u,d,y),axis=V(p.ux*x-p.uz*z,dy,p.uz*x+p.ux*z);
    return lotRay(b,from,axis,l)
  };
  const nearly=(hit,t,label)=>{
    assert.ok(hit?.o.parcel===b&&Math.abs(hit.d-t)<.00001,p.id+' '+label+' '+[hit?.d,t])
  };
  nearly(ray(0,-.83,1.3,0,1),.83+p.depth-.47,'through aperture');
  nearly(ray(0,-.022,1.3,0,1),.022+p.depth-.47,'near the sill');
  nearly(ray(0,1.14,1.2,0,1),p.depth-.47-1.14,'inside to stock');
  nearly(ray(0,1.65,1,0,0,1),p.ceiling-1,'inside to ceiling');
  nearly(ray(0,1.65,1,0,0,-1),1,'inside to floor');
  nearly(ray(0,-.72,p.height+.12,0,1),.72,'above door');
  nearly(ray(p.door+.072,-.8,1.41,0,1),.8,'beside door');
  assert.equal(ray(0,1.75,1.32,0,-1,0,2.6),null,'exit '+p.id);
  assert.equal(ray(0,-.66,1.32,0,1,0,2.1),null);
  b.down=true;
  assert.equal(test(0,p.depth-.22),false);
  assert.equal(ray(0,-.7,1.3,0,1),null);
  b.down=false;
  assert.ok(test(0,p.depth-.22),'rebuilt contact');
  const copy={...b},other=OldShops.plan(copy);
  assert.deepEqual([p.id,p.ux,p.uz,p.shelves],[other.id,other.ux,other.uz,other.shelves]);
  out.rebuild++
}
function checkBatch(g){
  assert.ok(g.xyz.every(Number.isFinite)&&g.attr.every(Number.isFinite));
  assert.equal(g.xyz.length/3,g.attr.length/4);
  assert.ok(g.index.every(i=>i>=0&&i<g.xyz.length/3));
}
function view(b,p){
  const shot=lod=>{
    const g=new Batch();
    forest(g,{lots:[b]},lod);
    checkBatch(g);return g
  };
  const geometry=shot(3);
  const middle=shot(2);
  assert.ok(middle.attr.every((v,i)=>i%4!==3||v>-55),'no shop geometry in the mid LOD');
  assert.deepEqual(shot(3),geometry,'rebuild must be deterministic');
  if(p.open){
    assert.ok(geometry.attr.some((v,i)=>i%4===3&&v===-55),'shop sign is missing');
    // Test the actual aperture in the indexed wall, including the moving
    // vertex offset caused by its frontage paving and the previous walls.
    const {ux,uz}=p,pos=geometry.xyz;
    for(let i=0;i<geometry.index.length;i+=3){
      const points=geometry.index.slice(i,i+3).map(j=>{
        const x=pos[3*j]-p.x,z=pos[3*j+2]-p.z;
        return [x*ux+z*uz,pos[j*3+1]-1.31,z*ux-x*uz]
      });
      if(points.some(a=>Math.abs(a[2])>.0001))continue;
      const signs=points.map(([x,y],j)=>x*points[(j+1)%3][1]-y*points[(j+1)%3][0]);
      assert.ok(signs.some(v=>v<0)&&signs.some(v=>v>0),'sealed facade '+p.id)
    }
  }
  for(const tier of [0,1]){
    const g=new Batch();
    ShopTrim.draw(g,p,tier===0);checkBatch(g);
    const tris=g.index.length/3;
    assert.ok(tris>0&&tris<4500,p.id+' detail budget '+tris);
    out.peak[tier]=Math.max(out.peak[tier],tris);out.avg[tier]+=tris
  }
  out.detail++
}
for(const t of R.tiles.values())if(t.footprints)Survey.decode(t.footprints,b=>{
  out.plots++;
  if(!OldHomes.select(b)){assert.equal(OldShops.plan(b),null);return}
  out.walkups++;
  const p=OldShops.plan(b);
  if(!p)return;
  out.shops++;
  assert.equal(ids.has(p.id),false,p.id);ids.add(p.id);
  if(!p.open){
    if(out.shops%87===0)view(b,p);
    return
  }
  out.open++;if(b.rings)out.rings++;
  measure(b,p);
  if(out.open%23===1)view(b,p);
  if(p.bays>=5&&p.w>2.4&&p.faces[0].gap>6&&p.faces[0].gap<13&&
     Math.abs(p.x)<2500&&Math.abs(p.z+8000)<6600)
     out.examples.push([b.key,p.id,p.style,b.levels,p.bays,p.x,p.z,p.ux,p.uz,p.faces[0].gap,!!b.rings])
});
for(let i=0;i<2050;i++){
  const a=i*.198;
  const b={x:204+i*5,z:-12058+i*4,w:8,d:7.5,co:Math.cos(a),si:Math.sin(a),a,h:12.96,c:0xadad93};
  out.seeded++;
  const p=OldShops.plan(b);
  if(!p?.open)continue;
  measure(b,p);out.seedOpen++;
  if(out.seedOpen%7===0)view(b,p)
}
out.avg=out.avg.map(x=>Math.round(x/out.detail));
out.ids=ids.size;
const {examples,...counts}=out;
console.log(counts,examples.slice(0,2));report('old-shops',out);
assert.ok(out.open>2500&&out.rings>230&&out.seedOpen>40&&out.detail>300);
assert.equal(out.obstructed,0,'a neighbouring lot, wall or pier blocks the entrance');
