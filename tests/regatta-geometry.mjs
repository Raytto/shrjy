// Run directly for the room chart and all AI passages. The WebView2
// fixture also injects regattaSurvey() after beginGame to test the live
// collision field and water mask, including all nine overhead spans.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {regattaTracks} from '../hosting/online/regatta-tracks.mjs';
import {regattaRules} from '../hosting/online/regatta-rules.mjs';
import {racePace} from '../hosting/online/activity-pace.mjs';

export function regattaSurvey(){
 const tracks=Regatta.courses,body={jinjiang:'speed',w:2.6,h:1.74,d:5.7};
 const errors=[],checks={land:0,kiosk:0,stall:0,berth:0,departure:0,grid:0,turn:0,lane:0,gate:0,edge:0,edgeMisses:0};
 const launches=[];
 const decks=new Set(),detail=[],edges=[];
 const record=(q,label,i,t)=>{
   if(errors.length<9)errors.push([q.id,label,i,+t.toFixed(2)])
 };
 function hull(q,k,i,x,y,z,a,d){
   x+=cos(a)*d;z+=sin(a)*d;checks[k]++;
   if(abs(currentAt(x,z).h+.059-y)>.015||!JinjiangBoats.clear(x,z,a,body)){
     if(k==='edge'){
       checks.edgeMisses++;
       if(edges.length<12)edges.push([q.id,i,+d.toFixed(2),+x.toFixed(2),+z.toFixed(2)])
     }
     else record(q,k,i,d)
   }
 }
 for(const q of tracks){
   let base=checks.edgeMisses;
   for(const [i,[x,y,z]] of [q.zones[0],q.exit].entries()){
     for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
       const u=x+j*.72,v=z+k*.72;
       checks.land++;
       if(overWater(u,v)||abs(groundAt(u,v,1.2)-y)>.15||obAt(u,y+.05,v,.42,1.77)||
          CDRoads.onRoad(u,v,y))record(q,'bank',i,j*3+k)
     }
   }
   for(const [i,[x,y,z,a]] of q.grid.entries())hull(q,'grid',i,x,y,z,a,0);
   // Follow the actual map marker to the counter, including both relays.
   const m=districts[q.pin],o=q.origin;
   for(let i=0;i<=9;i++){
     const x=m.a+(o.x-m.a)*i/9,z=m.b+(o.z-m.b)*i/9;
     checks.kiosk++;
     if(overWater(x,z)||abs(groundAt(x,z,1.2)-o.y)>.15||obAt(x,o.y+.05,z,.4,1.77))
       record(q,'kiosk',i,0)
   }
   if(q.id==='river1'){
     // Include the whole rear of the turn, not just lateral edge samples.
     // Sweep along and across the radius with the actual collision hull.
     const [x,y,z,a]=q.line[0];
     for(let i=-36;i<=36;i++){
       const angle=a+i*Math.PI/72;
       for(const r of [10,20,28.9])for(const yaw of [angle,angle+Math.PI/2])
         hull(q,'turn',i,x-sin(angle)*r,y,z+cos(angle)*r,yaw,0)
     }
     // Check the map arrival and walk-up lane of the two relocated carts.
     for(const id of [0,1]){
       const p=Daylife.food.find(p=>p.mealId===id);
       if(!p?.o||p.o.dead){record(q,'cart',id,0);continue}
       for(let d=0;d<=2;d+=.25){
         const x=p.px+sin(p.a)*d,z=p.pz+cos(p.a)*d;
         checks.stall++;
         if(overWater(x,z)||abs(groundAt(x,z,1.2))>.15||obAt(x,.05,z,.4,1.77))
           record(q,'stall',id,d)
       }
     }
     // Inspect the actual landing and water mask of the three berths near
     // the ramp. Reuse any already spawned ship. Do not add one to play.
     const planner=JinjiangBoats.qa;
     if(planner){
       if(!planner.berths.length)planner.plan();
       const slots=planner.berths.filter(p=>p.departure!=null);
       if(slots.length!==3)record(q,'berths',slots.length,3);
       for(const slot of slots){
         const c=planner.active.get(slot)||planner.make(slot);
         if(!c){record(q,'berth',slot.kind,slot.x);continue}
         launches.push([slot.kind,c.x,c.z,c.a,c.shore.x,c.shore.z]);
         checks.berth++;
         const b=c.shore;
         if(overWater(b.x,b.z)||obAt(b.x,b.y+.05,b.z,.4,1.77)||hypot(c.x-b.x,c.z-b.z)>7.52)
           record(q,'landing',slot.kind,b.x);
         for(let d=0;d<=26;d+=.5){
           checks.departure++;
           const x=c.x+sin(c.a)*d,z=c.z-cos(c.a)*d;
           if(!JinjiangBoats.clear(x,z,c.a,c))record(q,'departure',slot.kind,d)
         }
       }
     }
   }
   for(const [i,[x,y,z,a,,w]] of q.stations.entries()){
     for(const d of [-w+1.45,0,w-1.45])hull(q,'gate',i,x,y,z,a,d);
     for(const d of [-w,w])if(obAt(x+cos(a)*d,y,z+sin(a)*d,.46,3.72))record(q,'pole',i,d)
   }
   for(let i=0;i<q.line.length;i++){
     const [x,y,z,a,l,r]=q.line[i];
     for(const d of [-3.91,-1.44,0,1.44,3.91])hull(q,'lane',i,x,y,z,a,d);
     for(const d of [-l+.1,r-.1])hull(q,'edge',i,x,y,z,a,d);
     if(i){
       const p=q.line[i-1],heading=p[3]+ang(p[3],a)*.5;
       for(const d of [-3.91,0,3.91]){
         hull(q,'lane',i-.5,(x+p[0])*.5,y,(z+p[2])*.5,heading,d)
       }
     }
   }
   // Record actual deck interiors crossed by the sampled centreline.
   for(const link of viaRoutes){
     const {id,kind}=link.route;
     if(decks.has(id)||kind==='tunnel')continue;
     for(const {x,z,y,co,si,half,width} of link.steps){
       if(y<2.1)continue;
       if(q.line.some(p=>{
         const u=p[0]-x,v=p[2]-z;
         return abs(u*co+v*si)<=half+.01&&abs(-u*si+v*co)<=width*.5
       })){decks.add(id);break}
     }
   }
   detail.push([q.id,q.line.length,q.stations.length,checks.edgeMisses-base])
 }
 const expected=['magnolia','guilong','kehua','butterfly','expo','ring','island','jincheng','jinshang'];
 for(const id of expected)if(!decks.has(id))errors.push(['missing deck',id]);
 return {ok:tracks.length===3&&!errors.length&&!checks.edgeMisses,errors,checks,edges,tracks:detail,bridges:[...decks],launches}
}

export function regattaPreflight(){
 const race=racePace(),rules=regattaRules(),courses=regattaTracks(),results=[];
 assert.equal(courses.length,3);
 for(const [i,q] of courses.entries()){
   const key=q.id,ds=q.length/(q.line.length-1),n=q.stations.length;
   assert.equal(key,'river'+(i+1));
   assert.ok(q.water&&q.route&&q.length>1800&&q.length<2800&&ds>1.96&&ds<=2.001,key);
   assert.equal(q.grid.length,5);
   assert.deepEqual(q.grid.map(row=>row[4]),[10,18,18,2,2]);
   assert.equal(q.stations.at(-1)[4],q.length);
   assert.equal(q.exit[1],0);
   if(courses[i+1]){
     const [x,,z]=courses[i+1].zones[0],d=Math.hypot(q.exit[0]-x,q.exit[2]-z);
     assert.ok(d>4&&d<5,key+' next booth');
     assert.equal(courses[i+1].booth,q.exit[3],key+' disembark facing the registration counter');
     assert.ok(Math.hypot(q.stations.at(-1)[0]-x,q.stations.at(-1)[2]-z)<103,key+' shared bank')
   }
   for(const [j,[x,y,z,a,s]] of q.grid.entries()){
     assert.ok(rules.water(q,{x,y,z},0));
     for(const [u,,v] of q.grid.slice(0,j))assert.ok(Math.hypot(x-u,z-v)>5.3);
     assert.ok(Number.isFinite(a)&&s>=0&&s<24)
   }
   let peak=0,straight=0,changes=0,sign=0,prev=q.grid[0][4];
   for(let j=1;j<q.line.length;j++){
     const [x,,z,a,l,r]=q.line[j],[u,,v,b]=q.line[j-1];
     const dist=Math.hypot(x-u,z-v),delta=Math.atan2(Math.sin(a-b),Math.cos(a-b));
     assert.ok(Math.abs(dist-ds)<.025&&Number.isFinite(a),key+' spacing '+j);
     assert.ok(l>=5.4&&r>=5.4,key+' channel '+j);
     peak=Math.max(peak,Math.abs(delta)/ds);
     if(Math.abs(delta)<.003)straight+=ds;
     // Count meaningful changes of bank on both broad and tight bends.
     if(Math.abs(delta)/ds>1/150){
       if(sign&&sign!==Math.sign(delta))changes++;
       sign=Math.sign(delta)
     }
   }
   assert.ok(peak<=1/29&&straight>120&&changes>=7,key+' slalom');
   for(const [j,g] of q.stations.entries()){
     const [x,y,z,a,s,width]=g,p=q.line[Math.round(s/ds)];
     assert.ok(width>=5.5&&s-prev>=40&&s-prev<=125,key+' gate spacing '+j);
     assert.deepEqual(p.slice(0,4),g.slice(0,4));
     const boat=(h,d=0)=>({x:x+h*Math.sin(a)+d*Math.cos(a),y,z:z-h*Math.cos(a)+d*Math.sin(a),a,speed:22});
     assert.ok(rules.cross(boat(-1),boat(1),g));
     assert.ok(!rules.cross(boat(1),boat(-1),g));
     assert.ok(!rules.cross(boat(-1,width-1),boat(1,width-1),g));
     prev=s
   }
   const times=[];
   for(let j=1;j<=4;j++){
     const room={id:'34af-river',laps:1,members:[{style:0}]},bot=race.pilot(q,room,j);
     assert.ok(bot.finish<race.raceLimits(q)[0]);
     let v=bot.sample(0),passed=0;
     for(let ms=100;ms<bot.finish+100;ms+=100){
       const t=bot.sample(ms);
       assert.ok(rules.segment(q,v,t,passed),key+' pilot '+j+' sector '+passed);
       const forward=Math.hypot(t.x-v.x,t.z-v.z)*10;
       if(passed<n&&rules.cross(v,{...t,speed:forward},q.stations[passed]))passed++;
       v=t
     }
     assert.equal(passed,n,key+' pilot '+j);
     times.push(bot.finish)
   }
   results.push({id:key,length:q.length,gates:n,slalom:changes,straight:Math.round(straight),
     minRadius:+(1/peak).toFixed(2),aiFinishMs:times})
 }
 return results
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 console.log('PASS',JSON.stringify(regattaPreflight()))
}
