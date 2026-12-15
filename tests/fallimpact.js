// Dedicated temporary game-page test. The ordinary tower builder supplies all
// meshes, grid entries and support counts on the empty riverside parcel.
function setupFallImpactCase(){
 const x=-110,z=1111;
 const house=(dx,dz,w,d,h,tex,rot=0)=>towerAt(x+dx,z+dz,w,d,h,tex,'结构试验',{rot,detail:2,roof:false});
 const tower=house(0,0,10.4,9.2,60,64),low=house(18,4,12,11,8.2,68),weak=house(30,-4,9,10,7.2,69);
 const miss=house(44,13,9,9,7.5,71,.22);
 const car=(dx,dz,c,a=0)=>addCar(x+dx,z+dz,a,c,0,false,false);
 const direct=car(43,0,0xe72629),graze=car(51,5,0xffce2f,-HPI),clear=car(51,8.5,0x48ac78,-HPI),far=car(76,0,0x297bdd),above=car(54,0,0x447abd);
 above.y=90;
 const person=civilian(x+39,z),safe=civilian(x+42,z-9);
 for(let i=0;i<weak.levels;i++)weak.left[i]=weak.counts[i]*.72;
 tower.hit[0]=1;
 // Align the normal support check towards +X, with no test-only fall path.
 seed=681;
 testSupport(tower,V(x+4,2,z));
 const mode=tower.fall;
 return {x,z,tower,low,weak,miss,direct,graze,clear,far,above,person,safe,mode}
}

function checkFallImpact({draw,expect}){
 const saved=seed;
 const {tower,low,weak,miss,direct,graze,clear,far,above,person,safe,mode}=setupFallImpactCase();
 expect(mode?.mast&&mode.list.length>100,'Missing full-height tower');
 const dt=1/60;
 let next=false,hit=0,peak=0;
 function step(t){
   sim+=t;Interior.flush();updateFalls(t);runDebris(t);runEffects(t)
 }
 for(let i=0;i<420;i++){
   const prev=mode.impacts;
   step(dt);
   peak=max(peak,mode.impacts-prev);
   if(weak.fall?.secondary)next=true;
   if(!hit&&direct.hull<direct.hullMax)hit=direct.hull
 }
 expect(!tower.fall&&!weak.fall&&!cascades.some(a=>a.b===tower||a.b===weak),'Collapse did not finish');
 const holes=low.all.filter(o=>o.dead);
 expect(holes.some(o=>o.type==='wall')&&low.active===low.levels,'A healthy neighbour should lose local panels only');
 expect(low.left.every((n,i)=>n>=low.counts[i]*.65),'Too much support removed on one floor');
 expect(next&&weak.active===1,'Only the weakened upper floor should fail secondarily');
 expect(!miss.all.some(o=>o.dead||o.falling),'Intact house outside the swept volume');
 expect(hit>0&&hit===direct.hull&&direct.hull<direct.hullMax*.4,'Direct impact should cause one large dent');
 expect(graze.hull>direct.hull&&graze.hull<graze.hullMax,'Corner strike should be lighter');
 expect(StreetDamage.mask(direct)&&StreetDamage.mask(graze),'No vehicle panel damage');
 const press=GarageWear.compression(direct),edge=GarageWear.compression(graze);
 expect(press?.middle>.65&&press.middle>press.nose&&press.middle>press.tail,'Missing direct roof compression');
 expect(edge?.tail>edge?.middle&&!GarageWear.compression(clear),'Rear corner compression is misplaced');
 expect([clear,far,above].every(c=>c.hull===c.hullMax&&!c.dead),'A near miss, distant or elevated vehicle took damage');
 expect(person.down>0&&!safe.down,'Pedestrian contact should be local');
 expect(peak<=8&&mode.impacts<=64,'Unbounded structural damage');

 // One remaining panel hangs high above the car even at full tilt. Its
 // subsequent vertical travel, with no further rotation, must still collide.
 const x=-109,z=1048,b=site('尾板试验',x,z,26,12,60);
 const wall=blockAt(b,0,'wall',-12,44,0,.4,7,6,0xbdb8af,48);
 const car=addCar(x+53,z,0,0xff661c,0,false,false),nearby=addCar(x+35,z,0,0x216ecc,0,false,false);
 seed=681;b.hit[0]=1;testSupport(b,V(x+2,2,z));
 const tail=b.fall;
 let flat=0,first=0;
 for(let i=1;i<=140&&b.fall;i++){
   step(1/18);
   if(!flat&&tail.angle>=1.554)flat=i;
   if(!first&&car.hull<car.hullMax)first=i
 }
 expect(flat>0&&first>flat&&wall.dead&&!b.fall,'Missed a late, fast vertical contact');
 expect(nearby.hull===nearby.hullMax,'Landing dust caused phantom damage');
 repairCar(car,car.hullMax);
 expect(!GarageWear.compression(car),'Full repair failed to clear the crushed roof');
 seed=saved;
 draw();
 return {holes:holes.length,left:low.left,secondaryFloors:weak.active,peak,impacts:mode.impacts,
   hull:[direct,graze,clear,far,above].map(c=>+c.hull.toFixed(1)),flat,first}
}
