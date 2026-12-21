// Endpoint positions are fixed only on the isolated loopback test world.
// Booking, seat prompts, the door confirmation and the fare are unmodified.
import assert from 'node:assert/strict';
export default async function({srv,origin,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const {ctx}=srv.r,svc=ctx.modules.motor,handle=svc.handle,server=srv.http;
 const [serve]=server.listeners('request');
 let who,pos;
 const seen=[];
 svc.handle=(p,m)=>{
   if(m.t==='motor.plan'){
     const [[x,y,z],next]=m.route;
     const a=Math.atan2(next[0]-x,z-next[2]);who=p;pos={x,y,z,a};
   }
   const result=handle(p,m);
   if(m.t==='motor.board'||m.t==='motor.book'){
     const row=[m.t,m.driver||false,p.ride?.seat??-1,p.cash];
     console.log('CAB',JSON.stringify(row));seen.push(row)
   }
   return result
 };
 function request(req,res){
   const side={'/qa/right':[1.96,-.72],'/qa/left':[-1.96,-.72],'/qa/rear':[-1.96,1.12]}[req.url];
   if(!side||!pos)return serve(req,res);
   const [s,t]=side,{x,y,z,a}=pos;
   const dx=s*Math.cos(a)-t*Math.sin(a),dz=t*Math.cos(a)+s*Math.sin(a);
   const ok=ctx.teleport(who,x+dx,y+.03,z+dz,Math.atan2(-dx,dz));
   res.writeHead(ok?200:400);res.end()
 }
 server.removeListener('request',serve);server.on('request',request);
 try{
   const visible=s=>until(at(s)+'?.offsetWidth>0');
   const b=at('#mobBoard'),hud=at('#mn-dash'),w=at('#streetVerb'),take='[data-mn="take"]',sit='[data-mn="sit"]';
   const offer=at('#streetAction'),letter=at('#streetButton');
   // An already-booked vehicle has one action at the current door.
   // The street rank with two direct choices is tested by street-cab-play.
   const pc=(where,verb)=>[
     'fetch("/qa/'+where+'")',wait(500),snap('door-pc-'+where+'-context'),
     '({door:"'+where+'",hud:'+hud+'.innerText,other:document.querySelector("#nearbyActions")?.innerText,action:'+offer+'.dataset.action,letter:'+offer+'.dataset.key,verb:'+w+'.innerText})',
     until(offer+'.offsetWidth>0&&'+offer+'.dataset.action==="ride"&&'+offer+'.dataset.key==="E"&&'+letter+'.innerText==="E"&&'+w+'.innerText==="'+verb+'"&&'+hud+'.innerText.includes("E '+verb+'")'),
     snap('door-pc-'+where)
   ];
   const move=(where,verb)=>[
     'fetch("/qa/'+where+'")',wait(500),
     '({button:'+b+'.innerText,hud:'+hud+'.innerText,world:'+w+'.innerText})',
     until(b+'.innerText==="'+verb+'"&&'+hud+'.innerText.includes("'+verb+'")'),
     '(()=>{const b='+b+',r=b.getBoundingClientRect(),node='+offer+';if(!b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))window.faults.push("covered "+b.innerText);if(!node.hidden&&node.dataset.action==="ride"&&('+w+'.innerText!==b.innerText||!'+letter+'.hidden))window.faults.push("ride prompt mismatch");return true})()',
     snap('door-'+where)
   ];
   const steps=[...auth(6),key('M'),visible('#atlasCanvas'),wait(300),
     click('#guideOpen'),visible('[data-site="86005"]'),click('[data-site="86005"]'),
     visible('#atlasFare[data-state="ready"]'),click('#atlasFare'),
     until(hud+'.innerText.includes("接客")'),wait(450),
     'document.querySelector(\'[data-go="unlocked"]\')?.click()||true',wait(250),
     ...pc('right','坐车'),...pc('left','抢车'),
     '(()=>{for(const type of ["pointerdown","pointercancel"])document.getElementById("world").dispatchEvent(new PointerEvent(type,{pointerType:"touch",pointerId:103,clientX:300,clientY:160,bubbles:true,cancelable:true}))})()',
     visible('#mobBoard'),...move('right','坐车'),...move('rear','坐车'),...move('left','抢车'),
     click('#mobBoard'),visible(take),visible(sit),wait(300),snap('driver-choice'),
     '({take:'+at(take)+'.innerText,sit:'+at(sit)+'.innerText})',
     click(take),until(hud+'.innerText.includes("耐久")||'+at('#hullName')+'.offsetWidth>0'),wait(620),
     snap('at-wheel'),faults,...exit];
   const log=await launch('door',steps,844,390);
   assert.match(log,/"take":"抢车"/);assert.match(log,/"sit":"坐车/);
   assert.deepEqual(seen,[['motor.book',false,-1,50],['motor.board',true,0,50]]);
   console.log('PASS cab doors, seat and no fare');
 }finally{server.removeListener('request',request);server.on('request',serve);svc.handle=handle}
}
