// SHRJY_FIXTURE=tests/longquan-online.mjs node tests/online-game.mjs custom
// Add SHRJY_ATLAS_RACE=1 to enter via the map and preserve compatibility
// controls across both races. Only wages and SMS use test data.
// SHRJY_ATLAS_RACE=ring uses the same two-way drive test at the shared Ring pin.
// The controller reads the rendered minimap and dispatches ordinary keys.
// No edits to the clock, car, grid, crossing sequence or drive packets.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import tracks from '../hosting/online/race-tracks.mjs';

function follow(length,ring=false){
 const get=k=>document.querySelector('#cupView [data-ref="'+k+'"]');
 const path=get('path'),arrow=get('arrow'),speed=get('speed');
 const scale=path.getTotalLength()/length;
 const points=Array.from({length:201},(_,s)=>path.getPointAtLength(s*scale));
 let keys=new Set(),torque=0;
 function key(c,on){
   if(keys.has(c)===on)return;
   document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:'Key'+c,key:c.toLowerCase(),bubbles:true,cancelable:true}));
   if(on)keys.add(c);else keys.delete(c)
 }
 const state=window._mountain={dist:0,top:0,started:performance.now(),done:false};
 function frame(t){
   if(!arrow.isConnected||state.dist>=(ring?148:129)||t-state.started>(ring?26500:17000)){
     for(const c of [...keys])key(c,false);
     state.done=true;return
   }
   const v=arrow.getAttribute('transform')?.match(/-?[0-9]+(?:\.[0-9]+)?/g);
   if(v){
     const [x,z,d]=v.map(Number);
     let best=Infinity;
     for(let i=0;i<points.length;i++){
       const r=(points[i].x-x)**2+(points[i].y-z)**2;
       if(r<best){best=r;state.dist=i}
     }
     const p=points[Math.min(200,state.dist+12)];
     const angle=Math.atan2(p.x-x,z-p.y)-d*Math.PI/180;
     const kph=Number(speed.textContent);
     state.top=Math.max(state.top,kph);
     torque+=Math.max(-1,Math.min(1,2*Math.sin(angle)));
     const dir=Math.round(torque);
     torque-=dir;
     key('A',dir<0);key('D',dir>0);key('W',kph<(ring?76:45))
   }
   requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame);return 'active'
}

export default async function longquan({srv,work,launch,auth,key,click,at,until,sheet,wait,snap,faults,exit}){
 const {ctx}=srv.r,club=ctx.modules.activity,motor=ctx.modules.motor,zone=ctx.modules.zone;
 const {handle}=club,{join:enter}=motor,{send}=ctx;
 const {handle:zoneHandle}=zone;
 const stats=[];
 let stage;
 const seen=new Map(),moving=new Set();
 function observeTraffic(m){
   const path=tracks[stage.track].line;
   // The opening straight only. Count accepted ambient cars, not the roster,
   // a parked car, a vehicle under the bridge or an approaching headlight.
   ctx.modules.zone.nearbyCars(m.x,m.z,186,r=>{
     if(r[17]!==1||!(r[10]&1)||Math.hypot(r[1]-m.x,r[3]-m.z)>186)return;
     const [id,x,y,z,a]=r;
     let match=false;
     for(let i=0;i<200;i++){
       const p=path[i];
       if(Math.abs(y-p[1])<2.2&&Math.hypot(x-p[0],z-p[2])<6.75&&Math.cos(a-p[3])>.88){match=true;break}
     }
     if(!match)return;
     const last=seen.get(id);
     if(!last)seen.set(id,[x,z]);
     else if(Math.hypot(x-last[0],z-last[1])>3)moving.add(id)
   });
   stage.cars=seen.size;stage.moving=moving.size
 }
 const xyz=p=>[p.x,p.y,p.z];
 const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 motor.join=p=>{enter(p);ctx.earn(p,500,'本地山路测试');p.nextSpawn=Date.now()+125000};
 club.handle=(p,m)=>{
   if(m.t==='activity.create'){
     stage={track:m.track,solo:m.solo,from:xyz(p),wallet:p.cash,drives:0,gates:0,progress:0};
     seen.clear();moving.clear();
     stats.push(stage)
   }
   if(m.t==='activity.drive'){
     if(ring)observeTraffic(m);
     stage.drives++;stage.gates+=m.gates?.length||0
   }
   const result=handle(p,m);
   if(m.t==='activity.leave'){
     stage.to=xyz(p);stage.remaining=p.cash;stage.left=!p.activity
   }
   return result
 };
 ctx.send=(p,m,...args)=>{
   if(m.t==='activity.race')Object.assign(stage,{grid:xyz(p),city:m.city===1,track:m.track,fee:m.fee,stations:m.stations,roster:m.members.length});
   if(m.t==='activity.field'&&stage)stage.progress=Math.max(stage.progress,m.rows[0][8]);
   return send(p,m,...args)
 };
 const hit=s=>[until(at(s)+'&&!'+at(s)+'.disabled'),click(s)];
 const press=v=>hit('[data-act="'+v+'"]');
 const tap=k=>[key(k),key(k).replace('keydown','keyup')];
 const start=until(at('#cupView')+'&&!'+at('#cupView')+'.hidden');
 // Detached WebView cannot grant pointer lock. Follow the client's own
 // explicit keep-playing-without-lock prompt after a teleport and on exit.
 const resume=[wait(500),at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(340),
   at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(150),until(at('#sheet')+'.hidden')];
 const ring=process.env.SHRJY_ATLAS_RACE==='ring';
 if(ring)zone.handle=(p,m)=>{
   const result=zoneHandle(p,m);
   if(stage&&!stage.left&&m.t==='zone.push')observeTraffic(p);
   return result
 };
 const rounds=ring?['ringse','ringsw']:['up','down'];
 const atlas=ring||process.env.SHRJY_ATLAS_RACE==='1';
 const name=ring?'ring-sprint':'shanquan';
 const signup=track=>{
   if(!atlas)return [...tap('P'),...hit('[data-app="race"]'),...press('single'),...press('track'+track)];
   const title=ring?'二环街头赛':track==='up'?'欧鹏大道山口':'山泉镇折返场';
   const row='[...document.querySelectorAll(".placeRow")].find(e=>e.innerText.includes("'+title+'"))';
   return [...tap('M'),...hit('[data-kind="race"]'),until(row),row+'.click()',wait(190),snap(track+'-atlas'),
     ...hit('[data-race-signup="'+(ring?'ringse':track)+'"]'),
     ...(ring?[...press('track'+track),wait(180),snap(track+'-choice')]:[]),...press('single')]
 };
 const playing=atlas?[wait(760),until(at('#sheet')+'.hidden')]:resume;
 const race=track=>[
   ...signup(track),sheet,snap(track+'-price'),...press('create'),start,...playing,
   '('+follow.toString().replace(/\r?\n/g,' ')+')('+tracks[track].length+','+ring+')',
   wait(1200),snap(track+'-grid'),wait(10300),snap(track+'-road'),
   // A solitary city participant can send a gate report on a five-second
   // heartbeat. Leave a full interval for the official field response.
   ...(ring?[until('window._mountain.done'),wait(6100)]:[wait(7850)]),'window._mountain',
   ...tap('U'),until(at('#clubStandings')),sheet,snap(track+'-standings'),
   ...hit('[data-netrace="leave"]'),...playing,wait(1000),snap(track+'-return'),faults
 ];
 try{
   const compact=ring&&process.env.WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS?.includes('warp');
   await launch(name,[...auth(1),...rounds.flatMap(race),...exit],compact?960:1366,compact?540:768);
   assert.deepEqual(stats.map(r=>r.track),rounds);
   for(const r of stats){
     const q=tracks[r.track];
     assert.ok(r.solo&&r.city&&r.roster>1&&r.stations===q.stations.length);
     assert.ok(distance(r.grid,q.grid[0])<.1&&distance(r.from,r.grid)>1000);
     assert.ok(r.drives>=2&&r.gates>0&&r.progress>0);
     if(ring)assert.ok(r.moving>0,'ordinary traffic must move on '+r.track);
     assert.ok(r.left&&distance(r.from,r.to)<.1);
     assert.equal(r.remaining,r.wallet-r.fee)
   }
   assert.equal(srv.r.players.size,0)
 }finally{
   motor.join=enter;club.handle=handle;ctx.send=send;zone.handle=zoneHandle;
   console.log(name.toUpperCase(),JSON.stringify(stats));
   writeFileSync(join(work,name+'.json'),JSON.stringify(stats,null,2))
 }
}
