import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('../src/gameplay/bottle-'+name+'.js',import.meta.url),'utf8');
function scene(floorAt=()=>0){
 return runInNewContext(read('physics')+read('sites')+';({F:FlipPhysics,S:FlipSites})',
   {houses:[],floorAt,abs:Math.abs,round:Math.round,rnd(){throw Error('cannot use world seed')}})
}
const batch=Array.from({length:3072},(_,i)=>({
 id:['curb-side-','lawn-','curb-'][i%3]+Math.imul(153731,i),x:i*.5,y:.018,z:i%7,
 kind:['water','cola','can','lime'][i%4]
}));
const summary=(p,s)=>[p.id,p.type,p.x,p.base,p.y,p.z,p.yaw,p.lying,p.initial,s.fill(p)];
test('roadside, lawn and legacy loose sites agree across two clients and out-of-order streaming',()=>{
 const {F,S}=scene(),other=scene().S;
 S.sites(batch);other.sites(batch.slice().reverse());
 const rows=[...S.nearby()],remote=[...other.nearby()].reverse();
 assert.equal(rows.length,batch.length);
 assert.deepEqual(rows.map(p=>summary(p,S)),remote.map(p=>summary(p,other)));
 const totals=[0,0,0,0,0],bins=Array(8).fill(0);
 for(const p of rows){
   assert.equal(p.loose,true);assert.equal(p.base,0);
   assert.equal(p.y,p.lying?F.types[p.type].r:F.types[p.type].h*.56);
   if(p.lying)bins[Math.floor(p.yaw*4/Math.PI)]++;
   totals[S.fill(p)]++
 }
 for(const type of Object.keys(F.types))for(const source of ['curb-side-','lawn-','curb-']){
   const set=rows.filter(p=>p.type===type&&p.id.startsWith('city/'+source)),fraction=set.filter(p=>p.lying).length/set.length;
   assert.ok(fraction>.75&&fraction<.96);
   assert.equal(new Set(set.map(S.fill)).size,5)
 }
 assert.ok(bins.every(n=>n>200&&n<450)&&totals[4]<totals[0]&&totals[0]>120);
 console.log('Sample',rows.length,'lying',bins.reduce((s,v)=>s+v),'quarter counts',totals);
 const mid=rows.find(p=>p.lying&&S.fill(p)===2);
 const t=F.types[mid.type],b=F.launch(mid.type,S.fill(mid),.35);
 assert.equal(b.base.total,t.shell+t.drink*.5);
 S.sip(mid);S.sites([]);S.sites(batch.slice(0,rows.indexOf(mid)+1).reverse());
 const back=[...S.nearby()][0];
 assert.deepEqual(summary(back,S).slice(0,-1),summary(mid,S).slice(0,-1));
 assert.equal(S.fill(back),1);assert.equal(other.fill(remote[rows.indexOf(mid)]),2);
 S.sip(back);S.sip(back);assert.equal(S.fill(back),0);
 S.reset();S.sites(batch);assert.equal(S.fill([...S.nearby()][rows.indexOf(mid)]),2)
});
test('tables, mats, player props and existing empty vending bottles keep their roles',()=>{
 const {S}=scene();
 const clean=['table-1','cafe/3','pavilion/9','market-7','bottle-3','lawnTable-7','curbStand-5'].map((id,i)=>({...batch[i],id,y:1.11}));
 S.sites(clean);const points=[...S.nearby()];
 assert.equal(points.length,clean.length);
 for(const p of points){
   assert.equal(p.loose,false);assert.equal(p.lying,false);assert.equal(p.yaw,p.x+p.z);
   assert.equal(S.fill(p),4);assert.equal(p.base,1.11)
 }
 assert.equal(S.fill({kind:'empty'}),0)
});
test('resting bottles do not bridge a step or hang over a ledge',()=>{
 const {S,F}=scene((x,y,z)=>Math.abs(x)<.04&&Math.abs(z)<.04?0:.12);
 const back=scene().S,ground=batch.slice(0,96).map(p=>({...p,x:0,z:0}));
 S.sites(ground);back.sites(ground);
 assert.ok([...back.nearby()].some(p=>p.lying));
 for(const p of S.nearby()){
   assert.equal(p.lying,false);assert.equal(p.y,F.types[p.type].h*.56);assert.equal(p.base,0)
 }
});
test('horizontal waterline respects the moulded neck volume for each drink',()=>{
 const {F}=scene();
 for(const kind of Object.keys(F.types)){
   const a=[0,1,2,3,4].map(q=>F.sideLevel(kind,q));
   assert.equal(a[0],-1);assert.ok(a.at(-1)<1&&a.at(-1)>.76);
   for(let j=1;j<=4;j++)assert.ok(a[j]>a[j-1]&&a[j]===F.sideLevel(kind,j));
   assert.ok(a[1]<-.36&&a[2]<0&&a[2]>-.05&&a[3]>.30);
   // Independently sample saved profile by a uniform voxel count.
   const can=kind==='can',profile=F.profile(can),cap=can?.957:.839;
   const counts=[0,0,0,0,0];let capacity=0;
   for(let j=0,k=1;j<200;j++){
     const y=.048+(j+.5)/200*((can?.977:.92)-.048);
     while(profile[k][0]<y)k++;
     const [u,w]=profile[k-1],[v,t]=profile[k],f=Math.max(0,Math.min(1,(y-.805)/.079));
     const r=(w+(t-w)*(y-u)/(v-u))*(kind==='lime'?1+.32558*f*f*(3-2*f):1);
     for(let i=-120;i<120;i++){
       const d=(i+.5)/120,area=Math.sqrt(Math.max(0,r*r-d*d));
       if(y<cap)capacity+=area;
       for(let q=0;q<=4;q++)if(d<a[q])counts[q]+=area
     }
   }
   counts.forEach((v,q)=>assert.ok(Math.abs(v/capacity-q/4)<.005,kind+' q'+q+'='+v/capacity))
 }
});
