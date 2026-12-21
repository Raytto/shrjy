// Confirm map entrances, actual ground contacts and the visible aperture
// after the ordinary reset path. No special movement or cheat game build.
function checkLandscape({stand,draw,expect}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);
 expect(!houses[0].all.some(o=>o.type==='wall'&&o.dead),'Start walls already destroyed');
 const report={},pins=districts.filter(d=>d.highland||d.retailAvenue);
 expect(pins.length===7&&new Set(districts.map(d=>d.id)).size===districts.length,'Unindexed destination');
 report.travel=[];
 for(const d of pins){
   if(guard)guard.tripCD=0;
   openAtlas(d.id);$('travelBtn').click();draw();
   const gap=hypot(player.x-d.a,player.z-d.b),h=floorAt(player.x,player.y,player.z);
   expect(gap<4&&abs(player.y-h)<.54&&isFinite(player.p),'Inaccessible '+d.name+' '+[gap,player.y,h]);
   expect(!obAt(player.x,player.y,player.z,.28,1.68),'Destination blocked '+d.short);
   report.travel.push([d.short,round(player.y*10)/10])
 }
 const stores=houses.filter(b=>b.kind==='shopfront');
 expect(stores.length===15,'Missing street stores');
 for(const b of stores){
   const q=b.all.find(o=>o.draw.some(r=>r.t===b.brand));
   const host=b.hostBlock,face=q?.draw.find(r=>r.t===b.brand)?.m.elements;
   expect(!host.all.some(o=>o.type==='wall'&&o.dead),'Pre-broken facade '+host.name);
   expect(host?.levels>1&&host.shops.includes(b)&&host.bridges.some(link=>link.bridge===b),'Detached '+b.name);
   expect(face&&hypot(face[8],face[10])>=.299,'Thin fascia '+b.name);
   const [u,v]=b.bay;
   expect(abs(u)<host.w*.5&&abs(v)<host.d*.5,'Outside block '+b.name);
   stand(b.x,.071,b.z);draw();
   for(const offset of [-.45,0,.45]){
     let free=true;
     for(let step=0;step<=126;step++){
       const [x,z]=worldPair(b,offset,6.5-step*.05);
       if(obAt(x,.18,z,.321,1.73)){free=false;break}
     }
     expect(free,'Door collision '+b.name+' '+offset)
   }
   expect(q&&q.y+q.h*.5<4.16&&q.y-q.h*.5>2.5&&q.l===0,'Not a ground-floor fascia '+b.name);
   for(let i=0;i<10;i++){
     const [x,z]=worldPair(b,0,4.35-i*.517);
     expect(!obAt(x,.071,z,.294,1.79)&&abs(floorAt(x,.1,z))<.16,'Store entrance obstruction '+b.name+' '+i)
   }
   expect(b.all.some(o=>o.ceiling&&o.draw.some(r=>r.t===7)),'Unlit shop '+b.name);
   expect(b.all.some(o=>o.draw.some(r=>r.film)),'Opaque shop '+b.name)
 }
 report.stores=stores.length;
 for(const name of ['D5 · 导视','保利时光里 · 时光圆环','保利时光里 · 玻璃金字塔','保利时光里 · 时光翎','蓝润置地广场 · 天府里','东方希望 · 天府店街']){
   const b=houses.find(q=>q.name===name);
   expect(b?.all.some(o=>o.solid&&o.draw.length&&!o.dead),'No solid landmark '+name)
 }
 let floors=0;
 for(const [x,s] of [[-497,-1],[-516.67,1],[-477.33,1]]){
   let y=0;
   for(let i=0;i<=158;i++){
     const z=-3252+s*(56-.35*(i<80?i:158-i)),h=floorAt(x,y,z);
     expect(abs(h-y)<.38&&!obAt(x,y,z),'Steps '+[i,x,z,h,y]);
     if(i===36)expect(abs(h+3.22)<.03,'B1 landing');
     if(i===77)expect(abs(h+7.2)<.03&&!paved(x,z)&&!overWater(x,z)&&!inBreak({x,y:h,z}),'B2 gap or flooding');
     if(i===158)expect(abs(h)<.02,'Stair return');
     y=h;floors++
   }
 }
 report.stairs=floors;
 for(let x=-543;x<=-451;x+=2){
   const h=floorAt(x,-3.22,-3295.4,.23);
   expect(abs(h+3.22)<.018,'B1 loop broken '+[x,h])
 }
 const gap=scanRay(V(-511,6,-3250),V(0,-1,0),22,false);
 expect(gap.o&&gap.p.y< -7&&gap.p.y> -7.45,'Invisible SKP roof '+gap.p.y);
 report.hills=[];
 for(const [x,z,w,d,h] of ParkRelief.hills){
   const y=groundAt(x,z),hit=Peak.ray(V(x,35,z),V(0,-1,0),55);
   expect(hit&&abs(y-hit.y)<.008&&abs(y-h)<.04,'Mound mismatch');
   report.hills.push(round(y*100)/100);
   for(let i=0;i<26;i++){
     const u=x+.5*w*sin(i*.241),v=z+.5*d*cos(i*.241),t=groundAt(u,v);
     expect(t>0&&abs(groundAt(u+.42,v)-t)<.195&&abs(groundAt(u,v+.42)-t)<.195,'Steep or open turf')
   }
 }
 for(const o of parts)if(o.b&&ParkRelief.get(o.x,o.z))expect(groundAt(o.x,o.z)<.07,'Terrain raised through '+o.b.name);
 const [x,z]=ParkRelief.hills[0],g=groundAt(x,z);
 stand(x,g,z);draw();
 expect(cutStone(V(x,g,z),2.87)>0&&groundAt(x,z)<g-1.5,'Hill could not be dug');draw();
 const roads=Longquan.route(),length=Longquan.length;
 expect(length>7500&&length<7700&&abs(roads.at(-1).y-304.9)<.1,'G318 length or summit relief');
 const full=Longquan.route(true);
 expect(full[0].x===19744&&full[0].z===-1395&&full[0].y===0&&
   hypot(full.at(-1).x-23541,full.at(-1).z-112)<1,'G318 endpoints outside Longquanyi / Shanquan');
 const rails=parts.filter(o=>o.via==='longquan'&&o.raceRail&&!o.dead);
 expect(rails.length>1750&&rails.every(o=>o.solid&&o.ow>0&&o.od>0&&abs(o.y-groundAt(o.x,o.z)-.48)<.85),'Pass railing coverage or detached support');
 report.pass={length:round(length),height:roads.at(-1).y,rails:rails.length};
 let maxDelta=0;
 for(const p of roads)maxDelta=max(maxDelta,abs(Longquan.ground(p.x,p.z)-p.y));
 expect(maxDelta<.125,'Missing road elevation '+maxDelta);
 const bend=roads[floor(roads.length*.37)],target=V(bend.x,Longquan.ground(bend.x,bend.z),bend.z);
 stand(target.x,target.y,target.z);draw();
 const debris=rubble.length;
 expect(cutStone(target,3.6)>0&&groundAt(target.x,target.z)<target.y-1,'Mountain cut');
 const contact=Longquan.ray(target.clone().add(V(0,8,0)),V(0,-1,0),30);
 expect(contact&&abs(contact.p.y-groundAt(target.x,target.z))<.01,'Mountain contact');
 expect(rubble.length>debris&&rubble.slice(debris).every(b=>b.rigid&&b.source),'Unrelated hill rubble');
 draw();
 const marks=parts.filter(o=>o.chevrons);report.signs=marks.length;
 expect(marks.length>90&&marks.some(o=>o.chevrons[0]===1)&&marks.some(o=>o.chevrons[0]===-1)&&marks.some(o=>o.chevrons.every(k=>!k)),'Bend signs');
 report.capacity=[stat.size,greens.size,pillars.size,facets.mesh.count];
 expect(!stat.loss&&!greens.loss&&!pillars.loss&&facets.mesh.count<facets.cap,'Batch overflow');
 beginGame(false,0,true);closeSheet(false);leaveLook(false);draw();
 expect(abs(groundAt(target.x,target.z)-target.y)<.001&&abs(groundAt(x,z)-g)<.001&&pins.every(d=>districts[d.id]===d)&&districts.filter(d=>d.retailAvenue).length===4,'Map reset');
 // Head-on cover should take the hit before anything behind it.
 const testFace=(a,z)=>{
   const q=anchor(null,'wall',a,171,z,1.16,4,.48,0xddddee);
   form(q,a,171,z,1.16,4,.48,0xddddee,48);return q
 };
 const attack=(k,a,scale)=>{
   const n=spawnMob(k,a,55,scale);Object.assign(n,{y:171-.55*n.height,spawn:0,timer:0});
   const target={x:a,y:171,z:59},o=testFace(a,56.4),side=testFace(a+1.19,56.4);
   const before=guard.enemyBreak;beginAttack(n,target);
   const h=hazards.at(-1);
   expect(h?.block===o&&h.damage===0&&!o.dead,'No cover wind-up '+k);
   expect(!strikeObstacle(n,target),'Bypassed swing cooldown');
   tickHazards(h.life+.02,player);
   expect(o.dead&&guard.enemyBreak>before,'Missing physical contact '+k);
   return [h.r,side.dead,guard.enemyBreak-before]
 };
 const tiny=attack('web',-180,1),large=attack('ram',-196,1.67);
 expect(!tiny[1]&&tiny[2]===1&&large[1]&&large[0]>tiny[0],'Impact did not scale with the actor');
 const repelled=spawnMob('pup',-215,55),wall=testFace(-215,56.4);
 Object.assign(repelled,{y:170.2,spawn:0,timer:0});
 expect(strikeObstacle(repelled,{x:-215,z:62}),'Cover not found');
 repelled.x+=7;tickHazards(2,player);
 expect(!wall.dead,'Distant attacker still hit original obstacle');
 const ram=spawnMob('ram',-229,55),stop=testFace(-229,56.4);
 Object.assign(ram,{y:169.6,spawn:0,a:0,turn:.69,timer:2.6});
 expect(strikeObstacle(ram,{x:-229,z:62},false,true)&&!ram.turn,'Charge passed through a wall');
 tickHazards(.12,player);expect(stop.dead,'Ram failed to breach obstacle');
 expect(stores.every(b=>b.hostBlock.name!=='软件园 D4'),'Retail bay overwritten arcade');
 report.blocker={tiny,large};
 beginGame(false,0,true);closeSheet(false);leaveLook(false);draw();
 return report
}