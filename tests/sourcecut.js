// Injected by tests/run.mjs. Volume, transform and contact are measured on
// the shipping meshes and through the ordinary damage pipeline.
function checkSourceCut({stand,draw,expect}){
 const tier=budget.tier,report={},delta=(a,b)=>max(...a.elements.map((v,i)=>abs(v-b.elements[i])));
 const measure=(g)=>{
   const v=g.attributes.position,k=g.index,p=V(),q=V(),r=V();let result=0;
   const point=(a,i)=>a.fromBufferAttribute(v,k?k.getX(i):i);
   for(let i=0;i<(k?k.count:v.count);i+=3)result+=point(p,i).dot(point(q,i+1).cross(point(r,i+2)))/6;
   return abs(result)
 };
 try{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);adjustBudget(3,'test',true);
   const gs=new Set([cube,barrel,orb,boulder,facets.g]);
   for(const o of parts)for(const r of o.draw)if(r.B.prism||r.B===lilyFabric)gs.add(r.B.g);
   let err=0,total=0;
   for(const g of gs){
     const v=measure(g);
     for(let i=0;i<3;i++)for(const flip of [true,false]){
       const cuts=SourceCut.topology(g,i,true,flip);
       let sum=0;
       for(const p of cuts){
         const h=measure(p.g);sum+=h;total++;
         expect(h>0&&p.caps&&p.corners.length>=4&&Number.isFinite(p.center.lengthSq()),'Open or empty cut '+g.id);
         expect(p.g.attributes.uv.array.some(a=>a< -2),'Missing section UV')
       }
       err=max(err,abs(sum-v));
       expect(cuts.length>=2&&abs(sum-v)<.000005,'Volume mismatch '+g.id+' '+[v,sum])
     }
   }
   report.topology=[gs.size,total,err];
   // Rear glazing sits at D4 local x=-26.64, behind the west arches.
   const x=-147.61,z=183.748,at=V(x,2.93,z),d=V(1,0,0);
   const pane=()=>scanRay(at,d,4,false),near=()=>scanRay(V(x,2.93,z+1.18),d,4,false);
   const advance=n=>{const times=[];for(let i=0;i<n;i++){
     const then=performance.now();sim+=1/60;Interior.flush();updateFalls(1/60);runDebris(1/60);runEffects(1/60);
     times.push(performance.now()-then)
   }times.sort((a,b)=>a-b);return [times[floor(n*.5)],times[floor(n*.95)],times.at(-1)]};
   stand(x,0,z);draw();
   const original=pane(),o=original.o,ring=near(),b=o?.b;
   expect(b?.name==='软件园 D4'&&o.solid&&ring.o===o,'D4 glazing fixture missing');
   const M0=o.draw.find(r=>r.film&&abs(r.m.elements[13]-at.y)<.58&&abs(r.m.elements[14]-z)<.59);
   expect(M0&&o.draw.filter(r=>r.film).length>4,'Mullions did not bound individual lights');
   const contact=()=>obAt(original.p.x,2.68,z,.042,.45,.04);
   expect(!!contact(),'Pane did not collide');
   const before=o.draw.length;
   smallHit(o,original.p);
   const bits=rubble.filter(r=>r.film);
   expect(o.draw.length===before-1&&M0.film.o.dead&&!o.dead&&bits.length>=2,'Isolation at contact');
   expect(!pane().o&&!contact()&&near()?.o===o,'Ghost pane or adjacent light missing');
   let vol=0;
   for(const r of bits){
     vol+=r.part.vol;
     expect(r.id===M0.t&&r.col===M0.c&&r.part.caps>0&&r.material==='glass','Glass material mismatch');
     expect(delta(r.source,M0.m)<1e-6&&delta(SourceCut.transform(r,1,M()),M0.m)<1e-6,'Wrong original pose');
   }
   expect(abs(vol-1)<1e-6,'Pane volume loss');
   const n=rubble.length;
   expect(!smallHit(M0.film.o,original.p)&&rubble.length===n,'Dead row emitted again');
   advance(12);draw();
   expect(bits.some(r=>delta(SourceCut.transform(r,1,M()),M0.m)>.07),'No separation');
   advance(270);draw();
   expect(bits.every(r=>r.rest&&rubble.includes(r)&&r.y>=groundAt(r.x,r.z)-.005),'Glass did not settle');
   expect(!pane().o&&near().o===o,'Hole closed on settlement');
   report.pane=[before,bits.length,vol];
   const bar=scanRay(V(x,2.92,184.462),d,4,false);
   expect(bar.o===o,'Missing frame');
   smallHit(bar.o,bar.p);
   expect(rubble.some(r=>r.rigid&&r.material==='metal')&&near().o===o,'Frame / near pane independence');
   const wall=b.all.find(o=>o.type==='wall'&&!o.dead&&o.draw[0]?.B===stat&&o.draw[0].t>=144&&o.draw[0].t%1>0&&o.w+o.d>2.9&&!o.partial&&abs(o.draw[0].m.elements[5])>2);
   expect(wall,'D4 atlas wall sample missing');
   const main=wall.draw[0],p=V().setFromMatrixPosition(main.m),out={},ref=main.B.a;
   const child=chipPanel(wall,p,out);
   expect(child!==wall&&wall.dead&&out.cells.length>1,'Wall stayed monolithic');
   const sourceU=ref.getY(main.k),sourceV=ref.getZ(main.k),src=round((main.t%1)*8192);
   for(const [i,cell] of out.cells.entries()){
     const row=cell.draw[0],code=round((row.t%1)*8192);
     expect(abs(ref.getY(row.k)*floor(code/64)-sourceU*(floor(src/64)+(i%out.nx)/out.nx))<.0001&&
       abs(ref.getZ(row.k)*(code%64)-sourceV*((src%64)+floor(i/out.nx)/out.ny))<.0001,'UV origin changed')
   }
   report.uv=out.cells.length;
   const slab=b.all.find(t=>!t.dead&&t.l===1&&t.type==='floor'&&t.h>.295&&t.w>5&&t.d>5);
   const bins=b.all.filter(t=>t.lockerBin);
   expect(slab&&slab.h>=.299&&b.all.some(t=>t.type==='core'&&t.w>.89&&t.d>.89&&t.h>3),'Plate or column section reverted');
   expect(bins.length===78&&bins.every(t=>t.solid&&t.d>.5&&t.fracture==='metal'),'Missing solid drawer');
   const volumeCheck=(o,r,count)=>{
     const pieces=[];SourceCut.row(o,r,V(o.x,o.y,o.z),2,false,false,false,null,b=>pieces.push(b));
     const vol=pieces.reduce((s,t)=>s+measure(t.part.g),0);
     expect(pieces.length>=count&&abs(vol-1)<.000001&&pieces.every(t=>delta(t.source,r.m)<1e-6),'Section volume / source lost');
     return [pieces.length,vol]
   };
   const shopRow=houses.find(t=>t.brand===590).all.find(t=>t.draw.some(r=>r.t===590));
   report.solids=[volumeCheck(slab,slab.draw[0],9),volumeCheck(shopRow,shopRow.draw.find(t=>t.t===590),6),volumeCheck(bins[0],bins[0].draw[0],1)];
   const one=child.draw[0];explodePiece(child,p,4);
   expect(out.cells.filter(o=>o.dead).length===1,'Neighbour loss on a small hit');
   expect(rubble.some(r=>r.id===one.t&&delta(r.source,one.m)<.001),'D4 source absent');
   // The two sides of a diagonal must agree on UVs, volume, support weight,
   // foot and ray contact even after the exposed half is struck again.
   let halves=0;
   for(const slab of [false,true])for(const sign of [-1,1])for(const turn of [-1,1]){
     const x=b.x+5*halves,z=b.z,y=72,a=.413,base=parts.length;
     const block=piece(b,slab?'floor':'wall',x,y,z,3.32,slab?.282:3.32,slab?3.32:.32,0xf0dec5,71,0,a,.4,.8);
     const at=V(x,y,z),data={},cell=chipPanel(block,at,data);
     const row=cell.draw[0],A=row.m;
     const center=s=>V(.32*s*turn,slab?0:.32*s*sign,slab?-.32*s*sign:0).applyMatrix4(A);
     const near=center(1),far=center(-1);
     const part=BrokenRim.cutCell(cell,near,slab);
     const pair=parts.slice(base).filter(o=>o.edgeHalf),left=pair.find(o=>o!==part);
     expect(part&&left&&pair.length===2&&cell.dead&&part.faceted&&left.faceted,'No diagonal');
     const aim=slab?V(0,-1,0):V(sin(a),0,cos(a));
     const test=(o,t)=>Members.ray(o,t.clone().addScaledVector(aim,-1),aim,1.3);
     expect(test(part,near)&&!test(left,near)&&test(left,far)&&!test(part,far),'Triangular collision');
     const volume=pair.reduce((sum,o)=>sum+measure(o.draw[0].B.g)*abs(o.draw[0].m.determinant()),0);
     expect(abs(volume-abs(A.determinant()))<1e-5&&abs(part.weight+left.weight-cell.weight)<.00001,'Duplication on diagonal');
     expect(pair.every(o=>o.draw[0].t===row.t&&o.draw[0].c===row.c&&abs(o.draw[0].B.a.getY(o.draw[0].k)-row.B.a.getY(row.k))<1e-6),'Half texture');
     explodePiece(part,near,5,false,true);
     const hit=t=>scanRay(t.clone().addScaledVector(aim,-1),aim,1.3,false);
     expect(!hit(near).o&&hit(far).o===left,'Contact clips the hole');
     if(slab)expect(floorAt(far.x,y+.14,far.z,.03)>y&&floorAt(near.x,y+.14,near.z,.03)<y-.25,'Floating step');
     else expect(obAt(far.x,far.y-.11,far.z,.02,.2,0)===left&&!obAt(near.x,near.y-.11,near.z,.02,.2,0),'Invisible wall');
     explodePiece(left,far,4,false,true);
     expect(!hit(far).o&&rubble.some(r=>r.rigid&&r.part.caps&&delta(r.source,left.draw[0].m)<1e-4),'Cannot re-cut rim');
     halves++
   }
   report.rim=halves;
   const road=pavementAt(-574,-59);stand(-574,0,-59);
   expect(road&&smallHit(road,V(road.x,0,road.z))&&!paved(road.x,road.z),'Paving tile remained');
   const stone=rubble.filter(r=>r.id===61);
   expect(stone.length>=2&&stone.every(r=>r.u===road.x&&r.v===road.z&&r.rigid),'Pavement UV was not anchored');
   const shop=houses.find(b=>b.brand===590);
   stand(shop.x-8,0,shop.z);draw();advance(45);
   const beforeCap=debrisMaximum();let peak=0;
   const samples=[];
   for(const [z0,y0,r] of [[-46.42,1.92,2.4],[-49,2.28,2.84],[-51,2,3.72]]){
     strain(V(shop.x,y0,shop.z+z0+49),r,7.5);samples.push(advance(25));peak=max(peak,rubble.length);draw()
   }
   const t=advance(300),keep=rubble.filter(q=>q.rigid&&q.rest&&q.life>=1),on=keep.filter(q=>q.on&&q.on.rest);
   expect(keep.length>16&&on.length&&peak<=beforeCap,'No layered or persistent pile / pool overflow');
   expect(rubble.every(q=>!q.rigid||isFinite(q.x+q.z+q.y+q.q.w)&&q.part.g),'Invalid pose');
   expect(keep.some(q=>floor(q.id)===590),'Shop lettering was replaced');
   report.rubble={peak,limit:beforeCap,rest:keep.length,stacked:on.length,physicsMs:samples.concat([t])};
   stand(512,0,-801);advance(40);
   expect(!rubble.some(q=>keep.includes(q)),'Far parts remained');
   beginGame(false,0,true);closeSheet(false);leaveLook(false);draw();
   expect(pane().o?.b?.name==='软件园 D4'&&paved(road.x,road.z)&&!rubble.length&&houses.find(a=>a.brand===590).active===1,'Incomplete rebuild');
   return report
 }finally{adjustBudget(tier,'test',true)}
}