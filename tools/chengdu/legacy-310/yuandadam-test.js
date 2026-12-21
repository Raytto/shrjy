// Follow one real source panel all the way to a new, dry city.
function checkYuandaDam({draw,expect,stand}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(12.5,true);
 const current=()=>YuandaDam.report(),dt=1/30,X=441,Z=2015;
 const panels=()=>parts.filter(o=>o.type==='weir'&&!o.dead);
 const site=(x,y,z,a,b,c)=>{
   director={cam:V(x,y,z),tar:V(a,b,c),cinema:true,label:'',fov:56,t:0};
   viewCamera(.016);draw()
 };
 const update=(dt,fragments=false)=>{
   sim+=dt;now+=dt;simulateFlow(dt);
   if(fragments){Streetscape.tick(dt);runDebris(dt);runEffects(dt)}
 };
 try{
   const original=panels(),crest=original.find(o=>o.l===12&&o.x<X-32&&o.x>X-70);
   const transfer=districts.find(o=>o.short==='远大坝');
   expect(transfer&&abs(floorAt(transfer.a,55.45,transfer.b)-55.4)<.02&&
     !obAt(transfer.a,55.45,transfer.b,.319,1.72),'Blocked dam-top arrival');
   warpDistrict(transfer.id);for(let j=0;j<6;j++)controlHero(dt);
   expect(abs(player.x-transfer.a)<.05&&abs(player.z-Z)<.05&&player.ground&&
     !player.swim&&abs(player.y-55.4)<.11,'Dam-top warp missed the crest');
   const top=original.filter(o=>o.l===12),span=max(...top.map(o=>o.x+o.w/2))-min(...top.map(o=>o.x-o.w/2));
   expect(top.length===45&&abs(span-216)<.01&&top.every(o=>abs(o.y+o.h/2-55.4)<.01),'Broken or narrow crest');
   const ends=[X-107,X+107];
   for(const x of ends)for(const z of [Z-4,Z,Z+4]){
     expect(groundAt(x,z)>55.4&&!YuandaDam.water(x,z),'Unsealed abutment '+[x,z,groundAt(x,z)])
   }
   const toe=original.find(o=>o.x===X&&o.l===0);
   expect(toe&&toe.y-toe.h/2<0,'Bottom course not embedded in the plain');
   let apron=0;
   for(let s=11;s<135;s+=4)for(let u=-51;u<=51;u+=3){
     const q=groundAt(X-114*(1-cos(PI*clamp((s-14)/162)))*.5+u,Z-s);
     apron=max(apron,q)
   }
   expect(apron<.65,'Downstream platform still hides the toe '+apron);
   const low=scanRay(V(X,1.4,1909),V(0,0,1),118,false);
   expect(low.o===toe,'The lowest course is not visible from the plain');
   let area=0,volume=0,highest=0,shore=0;
   for(let z=2016;z<=2452;z+=4)for(let x=332;x<=1036;x+=4){
     const g=Longquan.ground(x,z),w=YuandaDam.water(x,z);
     if(g!=null)highest=max(highest,g);
     if(!w)continue;
     area+=16;volume+=16*w.depth;
     if(g==null||abs(w.h-w.depth-g)>.05)shore++
   }
   expect(!shore&&area>132000&&volume>4400000&&highest>175,'Inadequate or suspended water '+[area,volume,shore,highest]);
   for(let i=-70;i<=70;i+=7)expect(currentAt(X+i,Z+18).yuanda,'Narrow pool behind dam');
   expect(original.length>=460&&original.every(o=>o.solid&&o.draw.length&&o.d>=8),'Missing volume on the south dam');
   expect(current().woods>150&&!greens.loss&&!pillars.loss,'The reservoir trees exceeded the city batches');
   const rocks=parts.filter(o=>!o.dead&&o.z>=seaStart&&o.x<east&&['pier','buoy','sailboat','shore'].includes(o.type)&&
      Longquan.land(o.x,o.z)&&o.y+o.h*.5<Longquan.ground(o.x,o.z));
   expect(!rocks.length,'Existing bay features are buried on the new coast: '+rocks.length);
   expect(oceanPath.every(([x,z])=>!Longquan.land(x,z)),'The existing boat course crosses new land');
   for(const [x,z] of [[18,1896],[-1771,2947],[0,2690]])
     expect(!CDTerrain.sea(x,z)&&!CoastLife.land(x,z)&&groundAt(x,z)>=0,'Stray old coast '+[x,z]);
   expect(oceanPath.every(([x,z])=>CDTerrain.sea(x,z)&&overWater(x,z)&&currentAt(x,z).h<-.8),'Submerged gate or raised sea');
   for(const [x,z] of [[543,seaStart+612],[188,seaStart+282],[833,seaStart+1352]])
     expect(!Longquan.land(x,z)&&groundAt(x,z)>.3,'Lost an existing island at '+x+','+z);
   let level=Infinity;
   for(const [x,z] of [[877,2310],[768,2261],[726,2224],[693,2169],[636,2133],[583,2132],[520,2142],[461,2113],[437,2065],[441,2026]]){
     const w=currentAt(x,z);
     expect(w.yuanda&&w.h<=level+.01&&w.h-groundAt(x,z)>20&&overWater(x,z),'Broken watercourse '+[x,z,w.h,level]);
     level=w.h
   }
   expect(currentAt(877,2310).h===107&&abs(StreamEffects.seaLevel(877,2310)-107)<.1,'The lake became seawater');
   const surface=waterContact(V(877,112,2310),V(0,-1,0),8);
   expect(surface&&abs(surface.p.y-107)<.01,'Short placement probe missed the high lake');
   const [bx,bz,by]=floodLaunch(481,2015);
   expect(by>50&&by<52&&overWater(bx,bz)&&!obAt(bx,by,bz,1.1,1.64),'A boat summoned on the crest appeared inside the dam');
   expect(currentAt(636,2133).vx<-.9&&currentAt(437,2065).vz<-.9,'Headwater current runs uphill');
   stand(877,106.23,2310);controlHero(dt);expect(player.swim,'Lake swimming');
   expect(YuandaDam.label(player).includes('53.0'),'Lake depth mistaken for elevation');
   const sites=houses.filter(o=>o.name.includes('远大')).map(o=>({name:o.name,x:o.x,z:o.z,peak:0,first:null}));
   expect(sites.length>=60&&sites.every(o=>!currentAt(o.x,o.z).yuanda),'District flooded with intact gates');
   const northGrade=currentAt(0,-4910).h;
   const dry={x:crest.x,y:crest.y,z:crest.z},above=crest.footRails;
   site(393,60,1937,X,37,Z);
   explodePiece(crest,V(dry.x,dry.y,dry.z),4.6,false,true);
   for(let i=0;i<24;i++)update(dt,true);
   expect(crest.dead&&above.every(o=>o.dead)&&!current().active&&current().level===51,'Dry crest damage released water');
   const trace=()=>scanRay(V(X,34,1975),V(0,0,1),70,false),hit=trace(),o=hit.o;
   expect(o?.type==='weir'&&o.l===8,'Dam face not targetable');
   const body=o.draw[0].m;
   strain(hit.p,2.2,8,false);
   const pieces=rubble.filter(r=>r.source?.equals(body));
   expect(o.dead&&pieces.length>=2&&pieces.every(b=>b.rigid&&b.part&&b.material==='stone'),'No matching cuts from the struck panel');
   expect(trace()?.o!==o&&!obAt(X,34,2014,.18,1.1),'Dam hole is still solid');
   const old=stats.broken;explodePiece(o,hit.p,8);
   expect(stats.broken===old,'Repeated panel generated duplicate breaks');
   for(let i=0;i<33;i++)update(dt,true);
   draw();
   expect(current().active&&current().jets>0&&current().level<51&&current().stored>0,'Mouth not open');
   expect(sites.every(o=>!currentAt(o.x,o.z).yuanda),'Water teleported to streets');
   // Park a normal car on a flat stretch in the flood path before the front arrives.
   let lane;
   for(let z=1040;z<1280;z+=9){
      const x=avenueX(z)-7.95;
      if(!overWater(x,z)&&abs(groundAt(x,z))<.04&&bridgeTop(x,z,8)<=0&&
         !obAt(x,.02,z,1.32,1.86)&&!obAt(x,.02,z-3,1.32,1.86)){lane={x,z};break}
   }
   expect(lane,'No dry road beside the shopping centre');
   const {x,z}=lane,car=addCar(x,z,0,0xe49d42,0,false,false);
   expect(car.y<.3,'Car did not start on dry ground');
   const heroX=x+4.1;
   let peak=0,walk=0,lift=0,drift=0,wet=false,actor=false,begun=false;
   const sample=()=>{
     for(const a of sites){
       const h=YuandaDam.water(a.x,a.z)?.h||0;
       if(h>a.peak)a.peak=h;
       if(h>.3&&a.first==null)a.first=current().elapsed
     }
   };
   const start=performance.now();
   for(let i=0;i<60*30;i++){
     update(dt,i<12*30);
     peak=max(peak,current().stored);
     if(i%6===0)sample();
     if(i===225){
        draw();
        expect(current().holes>=4&&panels().length>15&&panels().length<original.length-32,'No local erosion or the entire wall vanished');
        expect(current().fog>0&&current().jets>=4,'No splash at the foot of the jets');
        expect(currentAt(877,2310).h<105,'High lake did not feed the flood');
        site(-561,51,1157,-434,13,1300)
     }
     if(i===630)draw();
     if(i===813)site(-533,15,988,-407,7,1040);
     if(i===1160)site(92,71,508,181,10,652);
     if(i<12*30)continue;
     if(!begun&&currentAt(heroX,z).h>.49){stand(heroX,.03,z);begun=true}
     stepRoadCar(car,dt,false,0);
     if(begun){
       controlHero(dt);
       if(player.swim){
         actor=true;walk=max(walk,hypot(heroX-player.x,z-player.z))
       }
     }
     if(carWater(car)){
       wet=true;lift=max(lift,car.y);drift=max(drift,hypot(car.x-x,car.z-z))
     }
   }
   const cost=performance.now()-start;
   const missed=sites.filter(o=>o.peak<1);
   const a=sites.find(o=>o.name.endsWith('A馆')),b=sites.find(o=>o.name.endsWith('B馆')),home=sites.find(o=>o.name.includes('海湾云锦一期'));
   expect(!missed.length,'Dry streets '+JSON.stringify(missed.slice(0,3)));
   expect(b.first<a.first&&a.first<home.first&&a.peak>2.5&&b.peak>3&&home.peak>2,'The flood did not pass B, A, then the estates');
   expect(wet&&lift>1.27&&drift>2,'Parked car did not float or drift '+JSON.stringify({x,z,wet,lift,drift}));
   expect(actor&&walk>1.35,'Street swimming did not carry the player '+JSON.stringify({heroX,z,actor,walk}));
   expect(!player.swim&&car.y<.7&&!carWater(car),'Buoyancy persisted after drawdown');
   for(let i=0;i<1500&&current().active;i++)update(.05);
   draw();
   expect(current().complete&&!current().active&&!current().jets&&!current().stored&&
     sites.every(o=>!currentAt(o.x,o.z).yuanda),'The surge did not recede');
   expect(currentAt(0,-4910).h===northGrade&&northGrade<.48,'Southern flood modified the northern street bed');
   const done=current(),lowest=min(...sites.map(o=>o.peak));
   director=null;restart(true);draw();
   expect(panels().length===original.length&&!current().active&&!current().holes&&current().level===51&&
     currentAt(877,2310).h===107&&trace()?.o?.type==='weir','Restart failed to recreate the reservoir and dam');
   // The teaser uses the same live breach and car simulation. Inspect the
   // actual ride, including the transfer back to the player's camera mode.
   const pref=followBack;
   demoStart(false,true);director.t=director.last=26.28;
   let demoDepth=0,startedDry=false;
   for(let i=0;i<970&&director&&director.t<demoLength-.04;i++){
     simulate(1/60);viewCamera(1/60);
     if(i%60===0)draw();
     if(!vehicle)continue;
     const d=YuandaDam.water(vehicle.x,vehicle.z)?.depth||0;
     if(!demoDepth&&d<.04)startedDry=true;
     demoDepth=max(demoDepth,d)
   }
   expect(director&&vehicle&&startedDry&&demoDepth>.2&&modeCam===0&&$('battle').hidden,
     'The tour missed the wave, chase shot or clean HUD '+[startedDry,demoDepth,modeCam]);
   endDemo();draw();
   expect(!director&&!mutedUI&&followBack===pref&&modeCam===Number(!pref)&&!$('battle').hidden,
     'Tour did not restore the player camera and controls');
   const f=n=>+n.toFixed(2);
   return {span:f(span),crest:55.4,apron:f(apron),area,volume:round(volume),highest:f(highest),panels:original.length,cuts:pieces.length,woods:done.woods,peak:round(peak),sites:sites.length,
     minPeak:f(lowest),B:[f(b.first),f(b.peak)],A:[f(a.first),f(a.peak)],estate:[f(home.first),f(home.peak)],
     car:[f(lift),f(drift)],swim:f(walk),dry:f(done.elapsed),demoDepth:f(demoDepth),simAndDrawMs:f(cost)}
 }finally{
   if(director){director=null;restart(true);draw()}
 }
}
