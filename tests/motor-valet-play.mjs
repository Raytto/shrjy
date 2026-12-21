// Windows WebView2 and a private localhost room. Use an actual signed-in
// street driver and passenger transfer. Only seed the garage and pickup pad.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import sites from '../hosting/online/motor-stops.mjs';
import {bay,approach} from '../hosting/online/workshop-bays.mjs';
import {skipFee} from '../hosting/online/motor-market.mjs';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,faults,exit,sheet}){
 const ctx=srv.r.ctx,svc=ctx.modules.motor,enter=svc.join,handle=svc.handle,pay=ctx.pay,tick=svc.tick;
 let style,actor,events,charges,origin,positions;
 svc.join=p=>{
   actor=p;p.data.motor={garage:{[style]:{hp:92,fuel:83}}};enter(p);
   p.nextSpawn=Date.now()+180000;ctx.earn(p,5000,'本地代驾测试');
   ctx.teleport(p,origin.x,origin.y,origin.z,origin.a)
 };
 svc.handle=(p,m)=>{
   if(m.t==='motor.deliver')Object.assign(m,origin);
   const v=handle(p,m);
   if(m.t==='motor.deliver')ctx.teleport(p,m.x-1.9*Math.cos(m.a),m.y,m.z-1.9*Math.sin(m.a),m.a+Math.PI/2);
   events.push([m.t,m.id,m.site,m.price,p.ride?.seat,p.data.motor.garage[style].fuel,p.cash,m.route]);return v
 };
 svc.tick=(dt,now)=>{
   tick(dt,now);
   const p=actor;
   if(p?.ride)positions.push([now,p.ride.seat,p.x,p.y,p.z,p.ride.id])
 };
 ctx.pay=(p,n,...rest)=>{const ok=pay(p,n,...rest);if(ok)charges.push(n);return ok};
 const unlock=[at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(290),
   at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(150)];
 const shown=sel=>until('!!'+at(sel)+'?.offsetWidth');
 const press=k=>[key(k),'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))'];
 const mn=(op,id)=>click('[data-mn="'+op+'"]'+(id?'[data-ref="'+id+'"]':''));
 const garage=[...press('P'),shown('#onContent'),click('[data-app="garage"]'),wait(150)];
 const dash=at('#mn-dash')+'.innerText';
 const modes=process.argv.slice(3);
 for(const trip of modes.length?modes:['skip','drive']){
    const skip=trip==='skip',site=sites[trip==='park'?0:17],q=approach(site),target=bay(site);
    style=skip?3:28;actor=null;events=[];charges=[];positions=[];
    origin=skip?{x:-734.7,z:-6112.6,y:10.05,a:-.025}:
      {x:q.x-50*Math.sin(q.a),y:0,z:q.z+50*Math.cos(q.a),a:q.a};
    try{
      const log=await launch(trip,[...auth(skip?5:trip==='drive'?6:2),wait(260),
        ...garage,mn('inspect',style),mn('order'),wait(720),...unlock,...rideSteps(until,'驾驶'),wait(660),snap(trip+'-road'),
        ...garage,shown('[data-mn="current"]'),sheet,snap(trip+'-current'),mn('valetPlan'),wait(480),
        sheet,snap(trip+'-quote'),shown('[data-mn="valet"]'),mn('valet'),wait(350),...unlock,
        wait(870),dash,at('#mn-dash')+'.dataset.approach||"waiting"',snap(trip+'-scooter'),
        shown('#mn-dash [data-mn="skip"]'),wait(1950),dash,snap(trip+'-route'),
        ...(skip?[mn('skip'),wait(250),sheet,snap(trip+'-fare'),mn('pay')]:[wait(3650),dash,snap(trip+'-door'),wait(920),dash,snap(trip+'-turn'),wait(870),dash,snap(trip+'-enter')]),
        wait(550),sheet,snap(trip+'-state'),shown('#bayRoom'),wait(380),at('#bayShow header')+'.innerText',at('#bayTotal')+'.innerText',
        snap(trip+'-bay'),wait(2600),click('[data-bay="exit"]'),wait(480),...unlock,dash,snap(trip+'-wheel'),faults,...exit],1160,705);
      const req=events.filter(e=>e[0]==='motor.valet'),end=events.filter(e=>e[0]==='motor.workshop');
      assert.equal(req.length,1);assert.equal(end.length,1);
      // WebView serializes each innerText as a JSON string, including the
      // line break between the dashboard button and its price.
      const visible=log.split(/\r?\n/).filter(line=>line.startsWith('"')).map(line=>JSON.parse(line));
      assert(visible.some(text=>/途中跳过另付\s*¥\s*100(?!\d)/.test(text)),'Wrong quote for the skip fee');
      assert(visible.some(text=>/跳过行驶过程\s*\+\s*¥\s*100(?!\d)/.test(text)),'Wrong dashboard skip fee');
      assert.equal(end[0][1],req[0][1]);assert.equal(end[0][2],site.id);assert.equal(end[0][4],0);
      assert.ok(log.includes('可用 ¥'+end[0][6].toLocaleString('zh-CN')));
      assert(end[0][5]<83&&end[0][5]>0);
      assert.deepEqual(charges.slice(1),[req[0][3],...(skip?[skipFee]:[])]);
      const moving=positions.filter(p=>p[1]===1),last=moving.at(-1);
      assert(moving.length>10&&Math.hypot(last[2]-origin.x,last[4]-origin.z)>2);
      assert.deepEqual([...new Set(positions.map(p=>p[5]))],[req[0][1]]);
      const parked=positions.at(-1);
      assert.equal(parked[1],0);assert(Math.hypot(parked[2]-target.x,parked[4]-target.z)<1.2);
      assert.match(log,/导航洗车店/);assert.match(log,/"bike"/);
      console.log('PASS',trip,{site:site.name,style,charges,samples:moving.length,parked:parked.slice(1)});
    }finally{
      writeFileSync(join(work,trip+'-valet.json'),JSON.stringify({positions,events,charges,origin,target}));
      console.log('valet history',trip,events.filter(e=>e[0]!=='motor.clearance').map(e=>e.slice(0,7)),charges,positions.at(-1))
    }
 }
}
