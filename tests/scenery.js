// Actual street, coastline and upper-floor props. Use the normal ray, region,
// fracture and rendering paths so an invisible leftover blocker fails the test.
function checkScenery({draw,expect,stand}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(12.5,true);
 const advance=n=>{
   for(let i=0;i<n;i++){
     sim+=1/60;Interior.flush();GarageWear.step(1/60);Streetscape.tick(1/60);runDebris(1/60);runEffects(1/60)
   }
 };
 const at=(x,y,z,to)=>{
   stand(x,y-1.45,z,0);
   director={cam:V(x,y,z),tar:to,cinema:true,label:'',fov:56,t:0};
   viewCamera(.016);draw()
 };
 try{
   const lights=parts.filter(o=>o.type==='pathLight'&&!o.dead);
   const shrubs=parts.filter(o=>o.type==='shrub'&&!o.dead);
   const dry=shrubs.filter(o=>!o.gxWet&&o.h>=.27),wet=shrubs.filter(o=>o.gxWet);
   expect(lights.length>80&&lights.every(o=>o.solid&&o.litTrack&&o.draw.length),'Incomplete path-light contacts');
   expect(dry.length>250&&dry.every(o=>o.solid&&o.lowSolid&&o.draw.length),'Incomplete park foliage');
   expect(wet.length>10&&wet.every(o=>!o.solid&&!o.lowSolid),'Pond leaves obstruct the water');
   const lamp=lights.find(o=>obAt(o.x,.01,o.z,.09,1,.16)===o);
   expect(lamp,'No unobstructed path light');
   at(lamp.x,1.74,lamp.z+2,V(lamp.x,.67,lamp.z));
   const lightHit=scanRay(V(lamp.x,.63,lamp.z+.84),V(0,0,-1),1,false);
   expect(lightHit.o===lamp,'Path light can be walked into but not hit');
   const before=AvenueLights.report()[5];
   strain(lightHit.p,.15,4,true);
   expect(lamp.dead&&AvenueLights.report()[5]===before+1&&obAt(lamp.x,0,lamp.z,.1,1)!==lamp,'A broken light still emits or blocks');
   expect(rubble.some(b=>b.material==='metal'&&blip(b,lamp)<1),'Missing path-light pieces');
   const bush=dry.find(o=>o.fracture==='foliage'&&o.h>.65&&obAt(o.x,0,o.z,.083,1.3)===o);
   expect(bush,'No dry park shrub contacts');
   at(bush.x,1.61,bush.z+3,V(bush.x,bush.y,bush.z));
   explodePiece(bush,V(bush.x,bush.y,bush.z+.59),5,false,true);
   expect(bush.dead&&rubble.some(b=>b.kind==='crown'&&blip(b,bush)<1.4),'Bush did not scatter its foliage');
   const hull=parts.find(o=>o.type==='sailboat'&&o.footRails?.some(s=>s.type==='mast'));
   const mast=hull?.footRails.find(o=>o.type==='mast');
   expect(mast&&mast.draw.length>3&&mast.solid,'Sailboat mast is an empty blocker');
   const marks=parts.filter(o=>o.type==='buoy'&&!o.dead);
   expect(marks.length>25&&marks.every(o=>o.solid&&o.draw.length),'Missing harbour markers');
   at(mast.x+3.18,6,mast.z,V(mast.x,6,mast.z));
   const mastHit=scanRay(V(mast.x+.7,6,mast.z),V(-1,0,0),1,false);
   expect(mastHit.o===mast,'Mast did not receive a contact');
   strain(mastHit.p,.12,6,true);
   expect(mast.dead&&!hull.dead&&obAt(mast.x,5,mast.z,.13,1.3)!==mast,'A mast hit removed the hull or left a hidden obstruction');
   const desk=parts.find(o=>o.b?.name==='软件园 D4'&&o.type==='wallInner'&&o.l===1&&abs(o.h-1.254)<.004&&o.d>5.7);
   expect(desk?.fixture,'Missing second-floor D4 workstation');
   const y=desk.y-.627,z=desk.z+1.875;
   const visit=()=>at(desk.x+2.81,y+1.42,desk.z+2.36,V(desk.x+.88,y+.79,desk.z+1.68));
   visit();
   const seats=()=>parts.filter(o=>o.officeSeat&&o.b===desk.b&&o.l===desk.l);
   const row=seats(),seat=row.find(o=>abs(o.z-z)<.04&&o.x>desk.x+1&&o.x<desk.x+1.45);
   expect(seat&&seat.fixture&&row.length>3,'Missing separate chair at the D4 desk');
   draw();draw();
   expect(seats().length===row.length,'Repeated draw registered duplicate seats');
   expect(obAt(seat.x,y,seat.z,.12,1.37)===seat,'No walking collision against the chair');
   expect(abs(floorAt(seat.x,y+.51,seat.z,.14)-y-.55)<.015,'Chair support should be the cushion, not a platform above the back');
   const below=V(desk.x+1,y+.185,desk.z+1.246);
   const onlyDesk=o=>o!==desk;
   expect(!scanRay(below,V(-1,0,0),2,false,true,onlyDesk).o,'Empty legroom occluded the view');
   const cam=director.cam;
   const aim=V(seat.x+.244,y+.83,seat.z).sub(cam).normalize();
   const hit=scanRay(cam,aim,4,false);
   expect(hit.o===seat,'The desk intercepted a clear seat-back hit');
   const old=rubble.length;
   strain(hit.p,.164,5,true);
   const pieces=rubble.slice(old).filter(b=>b.indoor);
   expect(seat.dead&&!desk.dead&&row.every(o=>o===seat||!o.dead),'A chair hit removed adjacent fittings');
   expect(pieces.length>=4&&obAt(seat.x,y,seat.z,.12,1.37)!==seat,'Invisible chair collision or missing pieces');
   advance(230);draw();
   expect(pieces.every(p=>p.rest&&p.y>y-.08&&p.y<y+.93),'Detached parts fell through the upper floor');
   const saved=pieces.map(p=>p.y);
   advance(60*24);visit();
   expect(pieces.every((p,i)=>rubble.includes(p)&&p.y===saved[i]),'Detached chair parts timed out or drifted');
   expect(seats().length===row.length&&seat.dead,'Broken seat returned on redraw');
   const screen=scanRay(V(desk.x+.9,y+1.19,z),V(-1,0,0),1,false,true,onlyDesk);
   expect(screen.o===desk,'Rendered screen has no owner');
   strain(screen.p,.079,4,true);
   expect(desk.dead&&row.every(o=>o===seat||!o.dead),'Desktop contact removed independent chairs');
   draw();
   return {lights:lights.length,shrubs:dry.length,wet:wet.length,buoys:marks.length,chairs:row.length,parts:pieces.length}
 }finally{
   director=null;restart(true);draw()
 }
}
