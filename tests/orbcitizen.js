// Use the same crowd dressing, street camera, pointer action and flight
// settlement as play. Do not fabricate a second actor for a captured person.
function checkOrbCitizen({draw,expect,stand,tap}){
  beginGame(false,0,true);closeSheet(false);leaveLook(false);
  tap('Digit3');
  expect(OrbTeam.held(),'Equip the orb');
  const slots=OrbTeam.slots,random=Math.random;
  OrbTeam.supply.length=0;
  const signature=n=>[n.id,n.name,n.role,n.work,n.courier,n.palette,n.variant,n.hair,n.skin,n.pants,n.card,n.carry,n.vital].join('/');
  const settle=(roll=.12)=>{
    try{
      Math.random=()=>roll;
      for(let i=0;i<82;i++)OrbTeam.tick(1/60)
    }finally{Math.random=random}
    cool=0;draw()
  };
  const fire=(roll=.12)=>{useAt(W/2,H/2);settle(roll)};
  const face=(x,y,z,a,p,third=false)=>{
    stand(x,y,z,a);player.p=p;modeCam=Number(third);followBack=third;cool=kick=0;
    viewCamera(1/30);draw()
  };
  // A real ambient slot on its twelfth dressing has the original badge,
  // shoulder bag and job. The permanent namesake is a different citizen.
  const n=locals.people.find(p=>p.id===50);
  const car=cars.find(c=>c.style===7&&!c.driver&&!c.bot);
  expect(n&&car,'Find the ambient actor and parked TF-08 SUV');
  const f=forward(car.a),a=car.a+PI,u=cos(a),v=sin(a);
  const x=car.x+f.x*(car.def.d*.5+.18)-1.31*u,z=car.z+f.z*(car.def.d*.5+.18)-1.31*v;
  Object.assign(n,{x,z,y:terrainDeck(x,z,1.3),pooled:false,seated:false,a:atan2(f.x,f.z),path:null,wait:8});
  const serial=locals.serial;
  try{locals.serial=12;dress(n)}finally{locals.serial=serial}
  expect(n.name==='阿楠'&&n.work&&n.role===2&&n.carry===3&&n.card&&n.extra,'Reproduce the artist from street dressing');
  const identity=signature(n),alias=crowd.find(p=>p!==n&&p.name===n.name),poolSize=locals.people.length;
  expect(alias&&alias.role!==n.role,'Keep the permanent namesake distinct');
  face(x+f.x*4.32-u*.14,n.y,z+f.z*4.32-v*.14,a,atan2(.635-1.727,4.32));
  const start=OrbTeam.count;
  fire(.99);
  expect(OrbTeam.count===start-1&&!slots[0]&&!n.captured&&locals.people.includes(n)&&signature(n)===identity,'Unsuccessful throw leaves the real actor in its pool');
  fire();
  const item=slots[0];
  expect(item?.group==='person'&&item.n===n&&item.name==='美术 阿楠'&&item.color===n.palette,'Aim at the artist beside the car');
  expect(n.captured&&n.seated&&!n.pooled&&!locals.people.includes(n)&&!alias.captured,'Transfer the correct person out of recycling');
  expect(cars.includes(car)&&!car.captured&&OrbTeam.count===start-2,'Do not catch the neighboring car or charge twice');
  expect(!Partners.capture(n)&&signature(n)===identity,'No double capture or wardrobe change');
  reserveCommuters(poolSize);
  const reserve=locals.people.at(-1);
  expect(reserve!==n&&reserve.id!==n.id&&reserve.pooled&&reserve.seated,'Only an empty, separately owned pool slot can replace a captured commuter');
  expect(OrbTeam.fish('fish1',0x29aaff)&&OrbTeam.fish('fish2',0xff9900),'Fill remaining slots');
  const kept=slots.slice();
  fire();
  expect(slots.length===3&&kept.every((p,i)=>p===slots[i])&&OrbTeam.count===start-2,'Full roster blocks a throw without charging');
  face(-167,0,134,PI,-.21);
  OrbTeam.select(0);useAt(W/2,H/2);
  const obstacle=()=>piece(null,'block',-167,1.11,135.8,3.2,2.22,.22,0x526981);
  const wall=obstacle();settle();
  expect(n.captured&&n.seated&&slots[0]===item,'A new obstruction during flight keeps the original in its slot');
  setHidden(wall);fire();
  expect(!slots[0]&&!n.seated&&!n.captured&&n.partner.out&&blip(n,player)<6&&blip(n,car)>65,'Release at the new street location');
  expect(Partners.title(n)==='美术 阿楠'&&signature(n)===identity&&crowd.filter(p=>p===n).length===1,'Preserve name, profession, clothes, health, and identity');
  expect(!Partners.release(item,n.x,n.y,n.z)&&OrbTeam.count===start-2,'An old slot cannot release twice');
  const screen=obstacle();fire();
  expect(!n.captured&&!slots[0],'A wall in front stops the capture');
  setHidden(screen);
  const beforeWall=OrbTeam.count;
  useAt(W/2,H/2);
  const lateWall=obstacle();settle();
  expect(!n.captured&&!slots[0]&&OrbTeam.count===beforeWall,'A new wall during capture cancels the throw and refunds the orb');
  setHidden(lateWall);
  face(n.x,n.y,n.z-.47,PI,atan2(.71-1.727,.47));
  fire();
  expect(slots[0]?.n===n&&n.captured,'Capture at arm’s length looking down');
  face(-167,0,134,PI,-.21);OrbTeam.select(0);fire();
  expect(!n.captured&&!slots[0]&&signature(n)===identity,'Re-release without duplicating the artist');
  face(-167,0,134,PI,-.21,true);
  const p=projected(n.x,n.y+.74,n.z);
  expect(p.in&&modeCam===1,'Third-person target is on screen');
  useAt(p.x,p.y);settle();
  expect(n.captured&&slots[0]?.n===n&&slots[1]===kept[1]&&slots[2]===kept[2],'Third-person screen ray captures the same person');
  face(-167,0,134,PI,-.21);OrbTeam.select(0);fire();
  const court=crowd.find(p=>p.courtPass&&!p.seated),courier=crowd.find(p=>p.courier&&!p.seated&&!p.partner&&!p.courtPass);
  expect(court&&courier,'Find native courtyard and street commuters');
  let drop=140;
  for(const citizen of [court,courier]){
    const original=signature(citizen),caught=Partners.capture(citizen);
    expect(caught&&caught.n===citizen&&citizen.seated,'Accept a scheduled pedestrian');
    parkCourtyard.tick(.03);
    expect(Partners.release(caught,-167,0,drop)===citizen&&signature(citizen)===original&&!citizen.path&&!citizen.courtPass,'A previous route cannot reclaim or redress the released actor');
    drop+=2
  }
  const pooled=locals.people.find(p=>p.pooled),service=crowd.find(p=>p.vendor);
  expect(pooled&&service&&!Partners.describe(pooled)&&!Partners.describe(service),'Keep dormant slots and active services protected');
  face(-167,0,127,PI,-.3);
  const boss=spawnMob('web',-167,130.56,1);
  boss.captain=true;boss.spawn=0;
  const before=OrbTeam.count;fire();
  expect(!boss.captured&&!slots[0]&&before===OrbTeam.count,'A captain cannot be captured');
  boss.dead=true;
  let crossing;
  for(const [x,z] of Junctions.report().signals.slice(0,4)){
    face(x,.1,z+9,0,-.1);
    for(let k=0;k<3;k++)Junctions.tick(.26);
    crossing=crowd.find(p=>p.roadWalk&&!p.seated);
    if(crossing)break
  }
  expect(crossing,'Generate a live crosswalk pedestrian');
  const pedestrian=Partners.capture(crossing);
  Junctions.tick(.26);
  expect(pedestrian?.n===crossing&&!crossing.roadWalk&&crossing.captured,'Crossing scheduler releases its original actor');
  expect(Partners.release(pedestrian,-167,0,144)===crossing&&!crossing.seated,'A crossing pedestrian can be released elsewhere');
  expect(!n.seated&&!n.pooled&&!locals.people.includes(n)&&signature(n)===identity,'Visiting another district cannot recycle a released artist');
  face(-167,0,134,PI,-.21);
  const vehicleInFront=addCar(-167,137.1,PI,0x37a7c6,0,false,false);
  n.z=140.8;
  fire();
  expect(slots[0]?.c===vehicleInFront&&!n.captured,'A car genuinely in front shields the person behind it');
  expect(signature(n)===identity&&crowd.filter(o=>o===n).length===1,'The artist remains one entity after repeated transfers');
  return {citizen:Partners.title(n),id:n.id,car:car.style,slots:slots.length,remaining:OrbTeam.count};
}
