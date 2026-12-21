import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
export default async function({srv,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 const ctx=srv.r.ctx,svc=ctx.modules.motor,enter=svc.join,handle=svc.handle,pay=ctx.pay;
 const origin={x:-734.7,z:-6112.6,y:10.05,a:-.025};
 let style=3,actor,events=[],charges=[];
 svc.join=p=>{actor=p;p.data.motor={garage:{[style]:{hp:100,fuel:0}}};enter(p);p.nextSpawn=Date.now()+180000;ctx.earn(p,5000,'本地测试');ctx.teleport(p,origin.x,origin.y,origin.z,origin.a)};
 svc.handle=(p,m)=>{if(m.t==='motor.deliver')Object.assign(m,origin); const v=handle(p,m);if(m.t==='motor.deliver')ctx.teleport(p,m.x-1.9*Math.cos(m.a),m.y,m.z-1.9*Math.sin(m.a),m.a+Math.PI/2);events.push(m.t);return v};
 ctx.pay=(p,n,...rest)=>{const ok=pay(p,n,...rest);if(ok)charges.push(n);return ok};
 const unlock=[at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(290),at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(150)];
 const shown=sel=>until('!!'+at(sel)+'?.offsetWidth');
 const press=k=>[key(k),'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))'];
 const mn=(op,id)=>click('[data-mn="'+op+'"]'+(id?'[data-ref="'+id+'"]':''));
 const styles=process.argv.slice(3).map(Number);
 for(const k of styles.length?styles:[3,28]){
 style=k;events=[];charges=[];
 const trip=k===3?'gas':'ev',n=k===3?5:6;
 const offer='#roadside[data-stage="offer"]:not([hidden])',arriving='#roadside[data-stage="arriving"]',work='#roadside[data-stage="service"]',done='#roadside[data-stage="departing"]';
 const log=await launch(trip,[...auth(n),wait(430),...press('P'),shown('#onContent'),click('[data-app="garage"]'),mn('inspect',k),mn('order'),wait(850),...unlock,...rideSteps(until,'驾驶'),wait(650),snap(trip+'-before'),shown(offer),at(offer)+'.innerText',snap(trip+'-offer'),
 ...k===3?[click(offer)]:[...press('P'),shown('#onContent'),click('[data-app="garage"]'),shown('[data-mn="current"]'),at('#onContent')+'.innerText',snap(trip+'-current'),mn('services'),shown('[data-mn="rescue"]'),at('#onContent')+'.innerText',snap(trip+'-phone'),mn('rescue'),wait(320),...unlock],
 shown(arriving),wait(950),at('#roadside')+'.dataset.unit',snap(trip+'-approach'),shown(work),wait(1400),at('#roadside')+'.innerText',snap(trip+'-pump'),wait(1700),at('#roadside')+'.innerText',shown(done),at('#roadside')+'.innerText',snap(trip+'-leaving'),wait(3500),until(at('#roadside')+'.hidden'),faults,...exit],1160,705);
 console.log('test',k,charges,events.filter(e=>e==='motor.rescue').length,actor.data.motor.garage[k].fuel);
 assert.equal(events.filter(e=>e==='motor.rescue').length,1);assert.equal(charges.length,2);assert.equal(charges.at(-1),k===3?769:323);assert.equal(actor.data.motor.garage[k].fuel,100);assert.match(log,/100%/);console.log('PASS',k,charges)
 }
}
