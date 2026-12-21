// Verify the gameplay path on the shipped D4 meshes, without a film director.
function checkWingFall({draw,expect,stand}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);
 const find=()=>houses.find(o=>o.name==='软件园 D4'),b=find(),d=b.framePlan;
 const point=(x,y,z)=>{const [X,Z]=worldPair(b,x,z);return V(X,y,Z)};
 const alive=o=>!o.dead&&!o.falling;
 const intact=b.all.filter(o=>o.z>b.z+20&&o.y>5&&['floor','wall','core'].includes(o.type)&&alive(o));
 const settle=()=>{
   for(let i=0;i<135;i++){
     sim+=1/30;Interior.flush();updateFalls(1/30);runDebris(1/30);runEffects(1/30)
   }
   expect(!cascades.some(a=>a.b===b),'Unfinished drop')
 };
 const hit=(x,y,z,r)=>{strain(point(x,y,z),r,12.3,false);Interior.flush()};
 const amount=()=>b.all.filter(o=>!alive(o)).length;
 expect(d.jointed&&b.active===5&&intact.length>40,'No courtyard supports');
 hit(-31,10.4,-20.2,6.45);
 const start=amount(),falling=cascades.filter(a=>a.b===b&&a.local).flatMap(a=>a.list);
 expect(falling.length>0&&start>falling.length&&!b.fall,'First breach has to shed its own panels');
 const wasY=falling.map(o=>o.y);
 for(let j=0;j<32;j++)updateFalls(.03);
 expect(falling.some((o,i)=>o.y<wasY[i]-.04),'Panels failed to descend');
 hit(-27,7.2,-24.6,8.3);hit(-20,8.44,-14,9.7);
 const later=amount(),active=cascades.filter(q=>q.b===b).flatMap(q=>q.list);
 expect(!b.fall&&b.active===5&&later>start,'Adjacent damage did not stay local');
 expect(new Set(active).size===active.length,'A falling object is in more than one active group');
 expect(active.some(o=>o.type==='floor'||o.type==='wall'),'No structural fragments');
 settle();
 expect(intact.every(alive)&&b.active===5&&!b.fall,'The opposite arm must stay intact');
 for(let j=0;j<8;j++){b.hit[1]=100;testSupport(b,point(-30,5,-16))}
 expect(!b.fall&&intact.every(alive),'Repeated damage score detached the intact wing');
 const rest=d.byFloor[0].anchors.filter(a=>alive(a.o));
 for(const {o} of rest)explodePiece(o,V(o.x,o.y,o.z),4,false,true);
 testSupport(b,point(-12,2,10));
 expect(b.active===0&&b.fall&&!b.fall.local,'Disconnected building remained floating');
 settle();
 beginGame(false,0,true);closeSheet(false);leaveLook(false);
 const other=find();
 expect(other.active===5&&other.framePlan.jointed&&!other.framePlan.failed.size&&
   other.framePlan.original.every(alive),'Damage persisted across a fresh city');
 draw();
 return {start,later,retained:intact.length,fullLoss:rest.length}
}
