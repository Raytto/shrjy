// Use the actual map and walk in from each street. The screen test checks
// the recovered face, collision, UV slot and remaining metal backplate.
function checkRetailWest({draw,expect,tap,click,point}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(12.25,true);
 const shops=new Map(),aisles=[],panel=s=>!s.dead&&s.draw.some(r=>floor(r.t)===626);
 const all=houses.filter(b=>/^银泰城 · |^远大购物中心 · [AB]馆/.test(b.name));
 const pick=k=>all.find(b=>b.name==='远大购物中心 · '+k+'馆');
 const d=districts.find(v=>v.retailWest),a=pick('A'),b=pick('B');
 expect(d&&a&&b&&districts.filter(e=>e.retailWest).length===1,'One Intime pin and two Grand halls');
 for(const house of all)for(const o of house.all)for(const r of o.draw){
   const id=floor(r.t);
   if(id<613||id>628)continue;
   if(!shops.has(id))shops.set(id,[]);
   shops.get(id).push({o,r})
 }
 expect(shops.size===16&&!stat.loss,'Missing facade atlas tiles or over capacity');
 for(const [id,material] of [[615,'glass'],[616,'glass'],[617,'metal'],[624,'stone'],[625,'glass']]){
    const {o,r}=shops.get(id).find(e=>e.o.type==='wall');
    expect(o.solid&&SourceCut.substance(o,r)===material,'Wrong material for '+id)
 }
 const signs=[];
 for(const id of [614,621,622]){
   const q=shops.get(id);
   expect(q.length===({614:7,621:3,622:4})[id],'Wrong number of ground entrance signs '+id);
   for(const {o,r} of q){
      expect(o.solid&&o.multi&&o.l===0&&o.y+o.h*.5<5.94&&o.y-o.h*.5>3.54,'Misplaced entrance sign '+id);
      const p=V().setFromMatrixPosition(r.m),v=V().setFromMatrixColumn(r.m,2).normalize();
      expect(scanRay(p.clone().addScaledVector(v,.54),v.negate(),.76,false,true).o===o,'Door sign has no collision '+id)
   }
   signs.push(q.length)
 }
 // Target the same physical depth in each hall at the pedestrian pace.
 const visits=[[d,31.6],[districts[24],49.65],[districts[25],66.54]];
 for(const [site,distance] of visits){
   tap('KeyM');expect(gate==='map','Open atlas from street');click(document.querySelector('[data-filter="1"]'));
   const row=i=>$('siteRows').querySelector('[data-site="'+i+'"]');
   for(const q of districts.filter(v=>v.retailWest||v.retailAvenue))expect(!row(q.id).hidden,'Missing shopping pin '+q.name);
   const r=row(site.id);r.scrollIntoView({block:'center'});click(point(r).el);
   expect($('placeTitle').textContent===site.name,'Wrong landmark');
   click(point($('travelBtn')).el);draw();stepGame(.125);
   expect(!gate&&!paused&&!vehicle&&!player.fly&&hypot(player.x-site.a,player.z-site.b)<.4,'Missed travel start '+site.name);
   const angle=player.a;
   pressed.add('ShiftLeft');pressed.add('KeyW');stepGame(distance/footPace(true));pressed.delete('KeyW');pressed.delete('ShiftLeft');stepGame(.22);draw();
   const dx=player.x-site.x,dz=player.z-site.z,depth=dx*sin(angle)-dz*cos(angle);
   expect(depth>8.9&&abs(dx*cos(angle)+dz*sin(angle))<.96&&abs(player.y)<.14,'Blocked entry '+site.name+' '+[player.x,player.y,player.z]);
   aisles.push(+depth.toFixed(2))
 }
 const displays=b.all.filter(panel);
 expect(displays.length===2&&[626,627,628].every(i=>shops.get(i).length===2),'Each LED column spans two cabinets');
 const o=displays.find(e=>e.l===1),r=o.draw.find(v=>v.t===626);
 const p=V().setFromMatrixPosition(r.m),normal=V().setFromMatrixColumn(r.m,2).normalize();
 const ray=()=>scanRay(p.clone().addScaledVector(normal,1.66),normal.clone().multiplyScalar(-1),2,false,true);
 const initial=ray(),original=o.draw.length;
 expect(initial.o===o,'Missing LED face');
 smallHit(o,initial.p);
 // A single shot cuts one textured cell of the display. The fractional
 // part of a tile encodes the column and row, not a different material.
 const cells=b.all.filter(k=>k.partial&&k.l===1&&k.draw.some(e=>floor(e.t)===626));
 const gone=cells.filter(k=>k.dead);
 expect(cells.length===32&&gone.length===1,'Exactly one of 8 by 4 LED cells is gone '+[cells.length,gone.length]);
 const target=gone[0].draw.find(e=>floor(e.t)===626),clips=rubble.filter(e=>e.id===target.t),sum=clips.reduce((s,e)=>s+e.part.vol,0);
 const volume=cells.reduce((s,k)=>s+abs(k.draw[0].m.determinant()),0);
 expect(abs(volume/abs(r.m.determinant())-1)<.000001,'All cells preserve the original cabinet face volume');
 expect(clips.length>=2&&abs(sum-1)<.000001,'LED panel source volume');
 for(const e of clips)expect(e.material==='metal'&&e.rigid&&e.part.caps>0&&e.source.elements.every((n,i)=>abs(n-target.m.elements[i])<.000001),'Incorrect LED cut face');
 const depth=ray().p.distanceTo(initial.p);
 expect(o.draw.length===original-1&&ray().o===o&&abs(depth-.172)<.0005,'Backplate depth');
 expect(b.all.filter(panel).length===32&&displays.find(s=>s!==o).draw.some(e=>floor(e.t)===626)&&shops.get(627).every(({o})=>!o.dead),'Unstruck screen altered');
 for(let i=0;i<310;i++){
    sim+=1/60;Interior.flush();updateFalls(1/60);runDebris(1/60);runEffects(1/60)
 }
 const rest=clips.filter(e=>e.rest&&rubble.includes(e)).length;
 expect(rest===clips.length&&ray().o===o,'Panel settlement and exposed cabinet');
 beginGame(false,0,true);closeSheet(false);leaveLook(false);draw();
 expect(!rubble.length&&houses.find(h=>h.name===b.name).all.filter(panel).length===2&&districts.filter(v=>v.retailWest).length===1,'Rebuild screen, fragments and marker');
 return {signs,aisles,screen:{pieces:clips.length,volume:sum,depth:+depth.toFixed(3),rest},staticRows:stat.size}
}
