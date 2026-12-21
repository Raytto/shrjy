// Check the previous downhill interruption on the real Calla Lily footbridge.
// Measure the four transformed bottom corners of the existing shoe mesh,
// including both ankle axes. Comparing just the avatar origin misses roll.
function checkRampGait({expect,stand,draw}){
 const link=viaRoutes.find(l=>l.route.id==='magnolia'),row=link.steps[8];
 const angle=atan2(row.co,-row.si),o=player,frame=M(),foot=V();
 const original=People.art.leg;
 let corners=0,worst=0,probes=0;
 function place(a){
   pressed.clear();stand(row.x,row.y,row.z,a);o.gait=null
 }
 function verify(){
   const g=o.gait,heading=PI-o.a;
   trs(frame,o.x,o.y+.84+g.rise,o.z,1,1,1,heading,.19*clamp(g.speed/4));
   try{
     People.art.leg=(s,m,q,hip,knee,ankle,sole)=>{
       for(const x of [-.114,.114])for(const z of [-.129,.237]){
         foot.set(x,-.1215,z).applyMatrix4(sole);
         const d=foot.y-floorAt(foot.x,o.y,foot.z,.04);
         worst=max(worst,abs(d));corners++
       }
     };
     for(let i=0;i<2;i++)if(!g.speed||g.feet[i].planted)
       expect(Footwork.leg(o,i?1:-1,frame,heading,null,0),'Lost slope contact')
   }finally{People.art.leg=original}
 }
 function walk(a,hz,run){
   place(a);pressed.add('KeyW');if(run)pressed.add('ShiftLeft');
   let breaks=0,slip=0,prior=null;
   for(let n=0;n<hz;n++){
     controlHero(1/hz);
     if(!o.ground||!o.gait){breaks++;continue}
     const feet=o.gait.feet;
     for(let i=0;i<2;i++){
       const f=feet[i],b=prior?.[i];
       if(b?.planted&&f.planted)slip=max(slip,hypot(b.x-f.x,b.y-f.y,b.z-f.z))
     }
     prior=feet.map(f=>({...f}));
     if(n%3===0)verify()
   }
   pressed.clear();
   expect(!breaks&&slip<1e-5,'Broken ground contact '+[a,hz,run,breaks,slip]);
   return o.step/PI
 }
 const cadence=[];
 for(const hz of [30,60,120])for(const run of [false,true]){
   const ascent=walk(angle,hz,run),descent=walk(angle+PI,hz,run);
   expect(abs(ascent-descent)<.04&&descent>(run?3.65:1.8),'Uneven slope gait '+[hz,ascent,descent]);
   cadence.push(+descent.toFixed(3))
 }
 walk(angle+HPI,60,false);walk(angle-HPI,60,false);
 // Idle facing across the bridge, with the uphill shoe slightly higher.
 place(angle+HPI);controlHero(1/60);verify();
 expect(abs(o.gait.feet[0].y-o.gait.feet[1].y)>.01,'Cross-slope stance is level');
 const floorQuery=floorAt;
 try{
   floorAt=(...args)=>{probes++;return floorQuery(...args)};
   for(let i=0;i<60;i++)controlHero(1/60)
 }finally{floorAt=floorQuery}
 expect(!o.step&&!o.speed&&probes===60,'Idle made redundant terrain queries '+probes);
 expect(corners>250&&worst<.006,'Sole contact '+[corners,worst]);
 lastJump=-10;jump();controlHero(1/60);
 expect(!o.ground&&!o.gait&&o.vy>0,'Jump pinned to the ramp');
 for(let i=0;i<94&&!o.ground;i++)controlHero(1/60);
 expect(o.ground&&o.gait&&abs(o.y-row.y)<.003,'Failed to land back on the bridge');
 verify();draw();
 // A real drop must not be treated as another segment of the ramp.
 place(angle);o.y+=.72;pressed.add('KeyW');controlHero(1/60);pressed.clear();
 expect(!o.ground&&o.vy<0&&!o.gait,'Walked into mid-air');
 // A bicycle uses its own riding rig; the walking solver stays idle.
 const x=RoadReal.avenueX(155)+7.935,bike=addCar(x,155,.08,0x1b9dd5,15,false,false);
 try{
   stand(x-1.15,bike.y,155,HPI);o.gait=null;board(bike);
   expect(vehicle===bike,'Unable to board a bicycle');
   const step=o.step;
   pressed.add('KeyW');for(let i=0;i<15;i++)controlHero(1/60);pressed.clear();draw();
   expect(!o.gait&&step===o.step,'Bicycle advances the walk cycle')
 }finally{
   pressed.clear();if(vehicle===bike)board();
   const j=cars.indexOf(bike);if(j>=0)cars.splice(j,1)
 }
 return {cadence,corners,worst,probes}
}
