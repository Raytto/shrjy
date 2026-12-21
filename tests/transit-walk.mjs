// The only admin move in this fixture is to the pavement outside the
// entrance. Walk through the canopy and both train doors with W/A/D.
import {stationPath} from './metro-path.mjs';
import assert from 'node:assert/strict';
import {metro} from '../hosting/online/transit-map.mjs';
export default async function({srv,auth,launch,wait,snap,until,at,key,faults,exit}){
 const ctx=srv.r.ctx,app=ctx.modules.transit,{handle}=app,events=[];
 const north=!process.argv.includes('south'),i=north?3:2,to=north?2:3;
 const [,,,x,y,z,a]=metro[i][0];
 const into=north?'D':'A',out=north?'A':'D',up=k=>key(k).replace('keydown','keyup');
 const {descend,ascend}=stationPath({at,key,until,snap});
 const on=at('#metroExit'),name=at('#metroName');
 // Observe the public surface only. Count rendered frames through both
 // stairs and the train and reject a canvas/HUD swap or a cursor prompt.
 function monitor(){
   const byId=id=>document.getElementById(id);
   const nodes=['world','hud','battle','camToggle','map','onMobile'].map(byId);
   let active=true,last=0;const delays=[],changes=new Set(),areas={},high={},stalls=[];
   const caption=byId('camToggle').textContent;
   function record(t){
     if(!active)return;
     const zone=document.body.classList.contains('underground')?byId('metroPanel').dataset.zone:'street';
     areas[zone]=(areas[zone]||0)+1;
     if(last){
       const dt=t-last;
       delays.push(dt);high[zone]=Math.max(high[zone]||0,Math.round(dt));
       if(dt>47&&stalls.length<32)stalls.push([zone,delays.length,Math.round(dt)])
     }
     last=t;
     if(!byId('sheet').hidden||!byId('splash').hidden)changes.add('overlay');
     if(byId('releaseGuide').dataset.captured!=='compatible')changes.add('compatibility');
     if(byId('camToggle').textContent!==caption)changes.add('perspective');
     for(const node of nodes)if(!node||byId(node.id)!==node||node.hidden||getComputedStyle(node).visibility==='hidden'||getComputedStyle(node).display==='none')changes.add(node?.id||'missing');
     requestAnimationFrame(record)
   }
   requestAnimationFrame(record);
   window.metroResult=()=>{
     active=false;delays.sort((a,b)=>a-b);
     const p=f=>Math.round(delays[Math.floor((delays.length-1)*f)]);
     return {areas,changes:[...changes],caption,frames:delays.length,ms:[p(.5),p(.95),p(.99),p(1)],high,stalls}
   };
   return caption
 }
 let placed;
 const timer=setInterval(()=>{
   for(const p of ctx.players.values()){
     if(!p.started||placed)continue;
     placed=p;p.nextSpawn=Date.now()+90000;
     ctx.teleport(p,x+2.15*Math.sin(a),y,z-2.15*Math.cos(a),a+Math.PI)
   }
 },40);
 app.handle=(p,m)=>{
   handle(p,m);
   events.push([m.t,m.i,m.dir,Date.now(),p.x,p.z]);
 };
 try{
   const log=await launch('metro-walk',[...auth(1),wait(1300),...(north?[key('X'),up('X'),wait(200)]:[]),
     '('+monitor.toString().replaceAll('\n',' ')+')()',snap('street'),
     key('W'),until('document.body.classList.contains("underground")'),snap('stairs'),
     ...descend,key(into),until(on+'.hidden'),up(into),wait(260),snap('aboard'),
     until(name+'.textContent.includes("'+(north?'世纪城':'天府三街')+'")'),snap('moving'),
     key(out),until('!'+on+'.hidden'),up(out),wait(250),snap('arrived'),
     name+'.textContent',...ascend,wait(850),
     snap('destination'),'window.metroResult()',faults,...exit],1180,700);
   const result=JSON.parse(log.split(/\r?\n/).find(row=>row.startsWith('{')&&row.includes('"areas"')));
   assert.deepEqual(result.changes,[]);
   for(const zone of ['street','stairs','security','gates','down','platform','train'])assert(result.areas[zone]>0,zone);
   console.log('Continuous HUD',result);
   assert(log.includes(north?'世纪城':'天府三街'));
   assert.deepEqual(events.map(v=>v[0]),['transit.enter','transit.board','transit.alight','transit.exit']);
   assert.deepEqual(events.map(v=>v[1]),[i,i,to,to]);
   assert.equal(events[1][2],to-i);
   const [,,,tx,,tz]=metro[to][0];
   assert(Math.hypot(events[3][4]-tx,events[3][5]-tz)<.02);
   assert.equal(ctx.players.size,0)
 }finally{
   clearInterval(timer);app.handle=handle;
   console.log('Walked',JSON.stringify({north,events}))
 }
}
