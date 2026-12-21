// Exercise the real street collision, sleeping bodies, culling and a full rebuild.
// All temporary scene mutations live in the regression page only.
function checkFracture({draw,expect,stand}){
 const tier=budget.tier,dt=1/60;
 beginGame(false,0,true);closeSheet(false);leaveLook(false);adjustBudget(3,'test',true);
 const advance=(n,drive=false)=>{
   for(let j=0;j<n;j++){
     sim+=dt;if(drive)carMotion(dt);
     GarageWear.step(dt);Streetscape.tick(dt);runDebris(dt);runEffects(dt)
   }
 };
 const summary={};
 try{
   const x0=avenueX(0);
   const source=parts.filter(o=>o.type==='tree'&&o.solid&&!o.dead&&!o.b&&o.h>4.3&&
      o.draw[0]?.t===51&&o.draw.some(r=>r.t===52)&&hypot(o.x-x0,o.z)<152);
   source.sort((a,b)=>hypot(a.x-x0,a.z)-hypot(b.x-x0,b.z));
   const tree=source.find(o=>{
     if(groundAt(o.x,o.z)!==0||cars.some(c=>blip(o,c)<8))return false;
     for(let dz=1.7;dz<8;dz+=.5)if(obAt(o.x,0,o.z+dz,1,1.7))return false;
     return true
   });
   expect(tree,'No unobstructed boulevard tree');
   const {x,z}=tree;
   stand(x,0,z+4.8,0);
   const c=addCar(x,z+4.8,0,0xe33022,6,false,false);
   board(c);expect(vehicle===c,'Failed to board the test coupe');
   c.sp=23;c.locked=0;
   for(let i=0;i<16&&!tree.dead;i++)advance(1,true);
   expect(tree.dead,'The moving car did not break the street tree');
   const bits=rubble.filter(b=>b.rigid&&blip(b,tree)<5);
   const logs=bits.filter(b=>b.kind==='log'),crowns=bits.filter(b=>b.kind==='crown');
   const before=logs.map(b=>b.q.clone());
   expect(logs.length>=3&&bits.some(b=>b.kind==='stump'),'No distinct trunk sections and stump');
   expect(crowns.length>=2&&crowns.some(b=>tree.draw.some(r=>r.t===52&&r.c===b.col)),'Missing original crown colours');
   expect(bits.filter(b=>b.kind==='splinter').length>=2,'Missing wood splinters');
   expect(logs.every(b=>b.vz<0)&&logs.some(b=>b.vx<0)&&logs.some(b=>b.vx>0),'Lost forward momentum or lateral spread');
   advance(19,true);draw();
   expect(logs.every((b,i)=>abs(before[i].dot(b.q))<.99),'Trunk did not rotate in flight');
   const beforeGround=logs.map(b=>b.q.clone());
   advance(46,true);draw();
   expect(logs.some((b,i)=>b.bounce>0&&abs(beforeGround[i].dot(b.q))<.95),'No rolling ground contact');
   advance(230);draw();
   expect(bits.every(b=>b.rest&&b.vy===0&&Number.isFinite(b.x+b.y+b.z+b.q.w)),'A tree fragment never came to rest');
   expect(logs.every(b=>abs(V(0,1,0).applyQuaternion(b.q).y)<.025),'Log balanced on its tip');
   expect(logs.every(b=>b.y>=groundAt(b.x,b.z,b.y+.4)+b.extent-.012),'Buried trunk after contact');
   const pose=bits.map(b=>[b.x,b.y,b.z,b.q.clone()]);
   const lamp=parts.find(p=>p.streetTag?.kind==='lamp'&&!p.dead&&blip(p,tree)<98);
   const furniture=parts.find(p=>p.streetTag&&!p.dead&&['bench','bin','stop'].includes(p.streetTag.kind)&&blip(p,tree)<122);
   expect(lamp&&furniture,'No local street fixtures');
   for(const o of [lamp,furniture])explodePiece(o,V(o.x,o.y,o.z+1),11,false,true);
   advance(204);
   const count=Streetscape.debrisCount();
   expect(count>=3&&Streetscape.report().settled>0,'No detached street fixture models');
   advance(60*60);
   expect(Streetscape.debrisCount()===count,'Nearby street props expired on a timer');
   expect(bits.every((b,i)=>rubble.includes(b)&&b.x===pose[i][0]&&b.y===pose[i][1]&&b.z===pose[i][2]&&
       abs(b.q.dot(pose[i][3]))>.99999),'A nearby sleeping tree disappeared or drifted');
   Object.assign(summary,{logs:logs.length,crowns:crowns.length,retained:bits.length,fixtures:count});
   const moved=logs[0],oldX=moved.x;
   Object.assign(c,{x:moved.x-1.48,y:moved.y-moved.extent,z:moved.z,a:HPI,sp:10});
   advance(15);
   expect(!moved.rest&&moved.x>oldX,'A second vehicle contact did not move the sleeping log');
   board();stand(x0+510,0,0);advance(46);
   expect(bits.every(b=>!rubble.includes(b))&&!Streetscape.debrisCount(),'Remote rubble was never reclaimed');

   const reverse=source.find(o=>{
     if(o.dead||groundAt(o.x,o.z)!==0||cars.some(car=>blip(o,car)<9))return false;
     for(let dz=1.7;dz<8;dz+=.5)if(obAt(o.x,0,o.z-dz,1,1.7))return false;
     return true
   });
   expect(reverse,'No unobstructed tree for the reversing car');
   stand(reverse.x,0,reverse.z-4.5,0);
   // At the same reverse speed the coupe is below the trunk's mounting
   // limit. A heavy SUV can still uproot it and must throw wood rearwards.
   const coupe=addCar(player.x,player.z,0,0x3266ca,6,false,false);
   board(coupe);coupe.sp=-11;coupe.locked=0;
   for(let j=0;j<30&&coupe.sp<0&&!reverse.dead;j++)advance(1,true);
   expect(!reverse.dead&&coupe.sp>=0&&coupe.hull<coupe.hullMax&&GarageWear.stamp(coupe)?.end===1,
      'Light reverse contact should damage the rear bumper without felling the tree');
   board();cars.splice(cars.indexOf(coupe),1);
   stand(reverse.x,0,reverse.z-4.5,0);
   const back=addCar(player.x,player.z,0,0x3266ca,26,false,false);
   board(back);back.sp=-11;back.locked=0;
   for(let j=0;j<30&&!reverse.dead;j++)advance(1,true);
   const rear=rubble.filter(b=>b.kind==='log'&&blip(b,reverse)<3);
   expect(reverse.dead&&rear.length>=3&&rear.every(b=>b.vz>0),'Reverse collision or rearward wood impulse '+[reverse.dead,back.hull,back.sp,rear.length]);
   board();stand(x0,0,0);viewCamera(dt);draw();
   const car=addCar(x0,4,0,0xfaad22,2,false,false);
   wreck(car);advance(360);
   const carParts=()=>rubble.filter(q=>q.vehiclePart);
   const panels=carParts();
   expect(panels.length>=4&&panels.every(q=>q.vehicleStyle===2&&q.source&&q.rigid&&q.part.g&&q.rest),
      'Original car parts did not survive and settle');
   expect(panels.some(q=>q.material==='glass')&&panels.some(q=>q.material==='metal'),'Missing car panel or glazing');
   advance(60*20);draw();
   expect(carParts().length===panels.length&&panels.every(q=>rubble.includes(q)),'A nearby wreck expired on a timer');
   summary.carParts=panels.length;
   for(let j=0;j<12;j++)wreck(addCar(x0+3*(j%4),3+5*floor(j/4),0,0x2767a7,2,false,false));
   advance(16);
   // There is no longer a second pool. Check the actual actors, every group
   // and the shared limit, including the original car already on the ground.
   const countByCar=new Map();
   for(const q of carParts())countByCar.set(q.vehiclePart,(countByCar.get(q.vehiclePart)||0)+1);
   expect(countByCar.size===13&&[...countByCar.values()].every(n=>n>=4&&n<=104)&&
      !VehiclePieces.report().pending,'Missing or unbounded car sections');
   expect(!GarageWear.debrisCount()&&rubble.length<=debrisMaximum(),'Car wrecks exceeded the shared cap');
   summary.fleet=carParts().length;
   stand(x0+510,0,0);advance(44);
   expect(!carParts().length&&!VehiclePieces.report().pending,'Far car wrecks were not reclaimed');

   stand(x0,0,0);
   const bench=parts.find(o=>!o.dead&&o.type==='bench'&&!o.streetTag&&!o.b&&blip(o,player)<143&&o.draw.length>1);
   expect(bench,'No independent bench to fracture');
   const saved=seed;
   explodePiece(bench,V(bench.x,bench.y,bench.z+1),9,false,true);
   expect(seed===saved,'Visual debris changed the simulation random stream');
   expect(rubble.some(b=>b.kind==='part'&&b.priority&&blip(b,bench)<4),'Missing material-aware bench pieces');
   adjustBudget(2,'test',true);
   for(const o of source)if(!o.dead)explodePiece(o,V(o.x,.72,o.z+1),12,false,true);
   expect(rubble.length===budget.debris,'Dense impacts did not fill and respect the live limit');
   summary.peak=rubble.length;
   adjustBudget(0,'test',true);
   advance(5);
   for(let i=0;i<100;i++)chip(x0,1,0,1,0,1,.09,0x223344);
   advance(40);draw();
   expect(rubble.length+Streetscape.debrisCount()+GarageWear.debrisCount()<=budget.debris,'Tier change lost reserved retirement slots');
   expect(rubble.some(b=>b.kind==='log')&&rubble.every(b=>Number.isFinite(b.x+b.y+b.z+b.life)),'Corrupt or empty dense debris pool');
   summary.reduced=rubble.length;
   return summary
 }finally{
   adjustBudget(tier,'test',true);restart(true);draw();
   expect(!rubble.length&&!Streetscape.debrisCount()&&!GarageWear.debrisCount()&&!VehiclePieces.report().pending&&
      !usedPiles.length,'Rebuild retained stale rubble or contacts')
 }
}
