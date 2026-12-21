// Structural census counts live world pieces, not paint or pooled draw slots.
function checkBodies({draw,expect,stand}){
 const start=()=>{beginGame(false,0,true);closeSheet(false);leaveLook(false);draw()};
 start();
 const regions=new Map(),types={},exceptions={},models={};
 let total=0,rows=0,zero=0,thin=0,empty=0;
 for(const o of parts){
   if(o.dead)continue;
   total++;types[o.type]=(types[o.type]||0)+1;
   if(!o.draw.length)empty++;
   for(const r of o.draw){
     rows++;
     const g=r.B.g||r.B.drawn?.geometry,key=r.film?'glass':r.B.prism?'prism':r.B===lilyFabric?'canopy':g?.type||'socket';
     models[key]=(models[key]||0)+1;
     const e=r.m.elements;
     if(!(min(hypot(e[0],e[1],e[2]),hypot(e[4],e[5],e[6]),hypot(e[8],e[9],e[10]))>=.001))thin++;
     if(!Number.isFinite(r.m.determinant())||abs(r.m.determinant())<1e-10)zero++
   }
   if(!o.solid&&!o.lowSolid&&!o.roadLow){
     const ramp=o.type==='trim'&&o.b?.entrance&&(o.b.southGate===o||Object.values(o.b.entrance).includes(o));
     const key=ramp?'ramp':o.gxWet?'wet foliage':o.draw[0]?.B.g?.type==='PlaneGeometry'?'water':
       o.h<.11&&['court','span','launch'].includes(o.type)?o.type:'other';
     exceptions[key]=(exceptions[key]||0)+1
   }
   if(o.b&&o.type==='wall'&&o.solid&&o.draw[0]?.B===stat&&o.h>1&&o.y>0&&o.y<39){
     const key=floor(o.x/700)+'/'+floor(o.z/1000);
     if(!regions.has(key))regions.set(key,o)
   }
 }
 expect(!zero&&!thin&&!empty,'Empty or flat static rows '+[zero,thin,empty]);
 expect(!exceptions.other&&exceptions.ramp===5,'No world contact: '+JSON.stringify(exceptions));
 expect(regions.size>=20&&models.glass>500&&models.prism>5000&&types.tree>20000,'Map coverage');
 const b=houses.find(o=>o.name==='软件园 D4'),e=b.entrance;
 const probes=[[e.garage,-40,-27.45],[b.southGate,-24,42.72],[e.north,-34.05,-10],[e.south,-34.05,10],[e.inner,-28,0],[e.top,-34,0],
   ...e.steps.map((s,i)=>[s,-41.425+.785*(i+.5),0])];
 for(const [o,u,v] of probes){
   const [x,z]=worldPair(b,u,v),y=D4Access.surface(x,z,1);
   expect(y!==null&&abs(y)>.025,'Missing approach '+[x,z,y]);
   const rows=rubble.length;
   explodePiece(o,V(x,y,z),4,false,true);
   const after=D4Access.surface(x,z,1);
   expect(o.dead&&rubble.length>rows&&(after===null||after<y-.04),'Stale grade '+[x,z,y,after])
 }
 for(let k=0;k<2;k++)for(let j=0;j<12;j++){
   const x=k?-57.51:-64+(j+.5)*.4,z=k?182+(j+.5)*.4:180.27,y=-(j+1+k*12)*4.44/24;
   const stuck=obAt(x,y+.022,z,.272,1.72,.39);
   expect(!stuck,'Rail crossed stair '+[k,j,x,y,z,stuck?.type])
 }
 const rail=obAt(-61.64,-1.02,182.095,.16,1.62,.18);
 expect(rail?.oriented&&rail.noDeck,'Missing side rail');
 const before=total,treeId=o=>[o.x,o.y,o.z,o.w,o.h,o.d].join(','),allTrees=new Set(parts.filter(o=>o.type==='tree'&&!o.dead).map(treeId));
 let sampled=0;
 for(const o of regions.values()){
   const row=o.draw[0],m=row.m,v=V().setFromMatrixPosition(m);
   Object.assign(player,{x:v.x,y:v.y,z:v.z});camera.position.copy(v);
   explodePiece(o,v,4,false,true);
   const bits=rubble.filter(r=>r.source?.equals(m));
   expect(o.dead&&bits.length>=2&&bits.every(r=>r.rigid&&r.part.caps&&r.id===row.t),'Source loss in '+[o.b.name,o.x,o.z]);
   expect(abs(bits.reduce((t,r)=>t+r.part.vol,0)-1)<.00001,'Volume loss '+o.b.name);
   sampled++
 }
 start();
 const next={};for(const o of parts)if(!o.dead)next[o.type]=(next[o.type]||0)+1;
 const diff=Object.keys({...next,...types}).filter(k=>types[k]!==next[k]).map(k=>[k,types[k],next[k]]);
 const extra=parts.filter(o=>o.type==='tree'&&!o.dead&&!allTrees.has(treeId(o)));
 expect(!diff.length&&!extra.length&&!rubble.length&&parts.filter(o=>!o.dead).length===before&&D4Access.lots[0].entrance.garage.dead===false&&D4Access.lots[0].southGate.dead===false,'Stale world after rebuild '+JSON.stringify([diff,extra.slice(0,4).map(treeId),rubble.length,D4Access.lots[0].entrance.garage.dead,D4Access.lots[0].southGate.dead]));
 return {total,rows,models,types,exceptions,sampled}
}