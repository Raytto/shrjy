// Staged camera plates use personMesh with real wardrobe rows. The street
// sequence uses keyboard input, current ride labels and the normal cameras.
function animalWorld(env){
 const {expect,same,looks}=env,ids=[4,5,6],dt=1/60;
 touchUI=touchPinned=mouseMode=false;window.parkLanguage.set(false);
 beginGame(false,0,true);closeSheet(false);leaveLook(false);resumeUnlocked();
 guard.touring=true;guard.learn=false;guard.nextIn=1800;guard.kit.wear={};
 paused=hudPause=mutedUI=false;followBack=true;restorePerspective(null);
 BasinRain.choose(1);adjustBudget(3,'wardrobe check',true);setHour(13.13,true);
 const key=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const tap=code=>{key(code,true);key(code,false)};
 const sample=n=>round(n*1e4)/1e4;
 const lens=()=>camera.position.toArray().map(sample);
 const pose=(x,y,z,a)=>({x,y,z,a,p:0,step:1.32,tilt:0,swim:false,fly:false,ground:true,
    vy:0,vx:0,vz:0,speed:0,strike:0,down:0,panic:0,wave:0,gait:null});
 function npcSample(){
   const start=crowd.length,serial=locals.serial,prev=seed,collected=new Map();
   let n=0;
   try{
     for(;n<3200&&collected.size<3;n++){
       const o=civilian(3000,-7000,[[3002,-7000],[3000,-7000]]);
       o.extra=true;o.life=o.vital=64;locals.serial++;dress(o,true);
       const id=People.of(o).hat;
       if(!ids.includes(id)||collected.has(id))continue;
       expect(!o.work&&!o.courier&&!o.seated&&!o.guest,'Unexpected animal worker '+id);
       for(const role of ['student','driver','police','medic','pooled']){
         o[role]=true;expect(People.of(o).hat<4,'Duty costume '+role);
         delete o[role];expect(People.of(o).hat===id,'Return from duty '+role)
       }
       collected.set(id,o)
     }
   }finally{crowd.length=start;locals.serial=serial;seed=prev}
   if(collected.size!==3)throw Error('No eligible model in pedestrian sample '+[...collected.keys()]);
   env.npcs={sampled:n,found:ids.map(id=>({id,actor:collected.get(id).id,role:collected.get(id).role}))};
   return collected
 }
 const people=npcSample();
 // Find a level stretch for every pass. The same parked sedan provides a
 // real, repeatable point of contact and remains available for a real ride.
 function findSite(){
   for(const z of [184.4,181,190,196,176,202]){
     for(const x of [-170.2,-165,-174,-160,-181,-155,-189,-152]){
       const y=floorAt(x,.58,z);
       if(!Number.isFinite(y)||cars.some(c=>!c.dead&&abs(c.x-x)<4&&abs(c.z-z-1.5)<8))continue;
       let ok=true;
       for(let d=-5;d<=8&&ok;d+=.5){
         for(const u of [-1.55,0,1.55]){
           const floor=floorAt(x+u,y+.18,z+d);
           if(abs(floor-y)>.22||overWater(x+u,z+d)||obAt(x+u,floor+.04,z+d,.61,1.78)){ok=false;break}
         }
       }
       if(ok)return {x,y,z}
     }
   }
   throw Error('Missing clear street for controlled stop')
 }
 const site=findSite();
 const {x,y,z}=site;
 let sedan,trial;
 function redraw(){
   closestActors();syncUI();display(.03);display(.03)
 }
 function setHero(id){
   const row=looks.get(id);
   if(!row)throw Error('No editor row '+id);
   Object.assign(player,pose(x,floorAt(x,y+.2,z+5.71)+.01,z+5.71,0),People.profile(row,4),
     {p:-.158,stool:null,seated:false,walking:true});
   followBack=true;restorePerspective(null);walkingView.reset();
   guard.slot=4;guard.orbMode=false;tool=3;
   expect(People.of(player,true,{}).hat===WardrobeB.decode(row).hat,'Local player profile '+id)
 }
 function spawn(){
   if(sedan){
     const i=cars.indexOf(sedan);if(i>=0)cars.splice(i,1)
   }
   sedan=addCar(x,z,0,0x236da3,0,false,false);sedan.y=y
 }
 function travel(start,run,ticks){
   if(run)key('ShiftLeft',true);
   key('KeyW',true);
   let peak=0,first=0,slow=0;
   try{
     for(let j=0;j<ticks;j++){
       controlHero(dt);
       if(j===14)first=start-player.z;
       peak=max(peak,abs(player.vz));
       if(j>25&&abs(player.z-sedan.z-sedan.def.d*.5-.286)<.012)slow++
     }
   }finally{key('KeyW',false);if(run)key('ShiftLeft',false)}
   return [first,peak,start-player.z,player.z-sedan.z-sedan.def.d*.5,slow].map(sample)
 }
 function compare(){
   spawn();const rows=[];
   for(const id of [0,...ids]){
     setHero(id);const walk=travel(player.z,false,41);
     setHero(id);const run=travel(player.z,true,58);
     expect(walk[0]>.1&&walk[2]>.8&&run[1]>walk[1]*3,'Walking and sprinting '+id);
     expect(run[3]>.27&&run[3]<.30&&run[4]>=12,'Real bumper contact '+id+' '+run);
     if(rows.length){same(walk,rows[0].walk,'Walking changed '+id);same(run,rows[0].run,'Running or collision changed '+id)}
     rows.push({id,walk,run})
   }
   env.walk={site,fields:['at15','peak','distance','clearance','contactFrames'],rows};
   return rows
 }
 function plate(view){
   const npc=view==='npc',mid=view==='middle',far=view==='far',rear=view==='rear';
   const range=far?94:mid?46:6.35,lookY=y+1.03,eye=lookY+(mid||far?range*.32:.35);
   const level=far?2:mid?1:0;
   const posed=ids.map((id,i)=>{
     const px=x+(i-1)*1.41;
     const p=pose(px,floorAt(px,y+.2,z)+.01,z,view==='profile'?1.49:rear?PI+.24:-.32);
     if(npc)return {...people.get(id),...p,speed:1.47,step:[.97,3.01,5.22][i],wave:i===1?1:0};
     return {...p,...People.profile(looks.get(id),4),streetPeer:true,role:null,id:101+i,
       outfit:rear&&i!==1?{bag:'trail'}:{},wave:view==='front'&&i===2?1:0}
   });
   const town=renderTown,viewFn=viewCamera,originalFov=camera.fov;
   // Vary the optical focal length so LOD comparisons stay legible.
   // No LOD, clothing or geometry functions are substituted.
   try{
     mutedUI=true;syncUI();
     viewCamera=()=>{
       camera.position.set(x,eye,z+range);camera.lookAt(x,lookY,z);
       camera.fov=2*Math.atan(1.38/hypot(range,eye-lookY))*180/PI;
       camera.updateProjectionMatrix();camera.updateMatrixWorld()
     };
     renderTown=()=>{for(const p of posed)personMesh(p)};
     shadowDirty=reflectDirty=true;display(.016);display(.016);
     const actual=posed.map(p=>People.of(p).hat),lod=posed.map(p=>People.detail(p));
     same(actual,ids,'Group costumes '+view);same(lod,[level,level,level],'LOD '+view);
     expect(People.count().some(Boolean),'Missing plate geometry '+view);
     return {view,actual,lod,actors:posed.map(p=>p.id),eye:lens(),fov:sample(camera.fov),batches:People.count()}
   }finally{
     renderTown=town;viewCamera=viewFn;camera.fov=originalFov;camera.updateProjectionMatrix()
   }
 }
 function ride(){
   redraw();
   if(!vehicle&&boardingTarget()!==sedan)throw Error('Wrong target near the parked sedan');
   const letter=SceneKeys.label('ride','F');
   if(!/^[EFRTG]$/.test(letter))throw Error('No ride action on the HUD');
   tap('Key'+letter);return letter
 }
 function change(first){
   if(followBack===first)tap('KeyX');
   expect(followBack!==first&&modeCam===(vehicle?+first:+!first),'Perspective switch')
 }
 function street(view,id){
   mutedUI=false;
   let letter='';
   if(view==='walk'){
     if(vehicle){ride();expect(!vehicle,'Released the previous vehicle')}
     if(!trial)trial=compare();
     spawn();setHero(id);redraw();
     key('KeyW',true);stepGame(.45,false);key('KeyW',false);
     expect(player.speed>1&&player.ground,'Walking in the live street '+id)
   }
   if(view==='eyes'||view==='cab')change(true);
   if(view==='ride'){
     change(false);letter=ride();
     if(vehicle!==sedan)throw Error('Did not enter the sedan');
     key('KeyW',true);stepGame(.45,false);key('KeyW',false);
     expect(abs(sedan.sp)>.3&&sedan.trip>0,'Car moved under keyboard control '+id);
     key('Space',true);stepGame(.69,false);key('Space',false);
     driveCam=sedan.a-2.29;lookFree=3;player.p=-.143
   }
   if(view==='out'){
     letter=ride();stepGame(.49,false);
     expect(!vehicle&&player.ground,'On foot after getting out')
   }
   const mesh=personMesh,seat=People.chair;
   let body=0,driver=0;
   try{
     personMesh=function(o,...args){if(o===player)body++;return mesh(o,...args)};
     People.chair=function(o,...args){if(o===player)driver++;return seat(o,...args)};
     for(let i=0;i<8;i++)viewCamera(.052);
     redraw()
   }finally{personMesh=mesh;People.chair=seat}
   same(player.character,looks.get(id),'Outfit during '+view);
   expect(People.of(player,true).hat===id,'Active costume during '+view);
   if(view==='eyes')expect(!vehicle&&!body&&modeCam===0,'First person must hide the local head');
   if(view==='walk')expect(body>0&&modeCam===1,'Third-person player body');
   if(view==='ride')expect(driver>0&&modeCam===0,'Costumed driver in the car');
   if(view==='cab')expect(vehicle===sedan&&modeCam===1,'Cab camera');
   return {view,id,letter,body,driver,modeCam,eye:lens(),onFoot:!vehicle,
     speed:sample(vehicle?vehicle.sp:player.speed),trip:sample(sedan.trip),batches:People.count()}
 }
 function finish(){
   expect(!gate&&!vehicle&&!Online.active,'Back on foot, no external session');
   expect(looks.size===4&&!!trial,'Complete set of fittings and street trials')
 }
 return {plate,street,finish}
}
