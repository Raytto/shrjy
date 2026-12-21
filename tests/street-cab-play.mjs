// Real rank → back seat → map quote → skip. Only placement and wallet funding
// are fixtures. Both the vehicle and the fare originate in normal gameplay.
import assert from 'node:assert/strict';
import {skipFee} from '../hosting/online/motor-market.mjs';

export default async function({srv,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 const ctx=srv.r.ctx,motor=ctx.modules.motor,handle=motor.handle,join=motor.join,pay=ctx.pay;
 let style=37,rider=null,car=null,staged=false,events=[],bill=[];
 motor.join=p=>{ctx.earn(p,2000,'本机乘车专项');join(p)};
 motor.handle=(p,m)=>{
   const v=handle(p,m);
   if(['motor.plan','motor.book','motor.skip','motor.hail','motor.claim','motor.exit'].includes(m.t)){
     events.push([m.t,m.street,m.style,m.tier,p.ride?.seat,p.ride?.id,p.cash]);
     console.log('trip',events.at(-1))
   }
   return v
 };
 ctx.pay=(p,n,...args)=>{const ok=pay(p,n,...args);if(ok)bill.push(n);return ok};
 const timer=setInterval(()=>{
   const p=[...ctx.players.values()].find(p=>p.started&&p.ws);
   if(!p||staged)return;
   if(p!==rider){rider=p;p.nextSpawn=Date.now()+180000;ctx.teleport(p,-98,.08,232,Math.PI);return}
   for(const i of [3,0,1]){
     for(let j=0;j<3;j++){
       const id='ctq.'+i+'.'+j,row=ctx.modules.zone.get(id);
       if(!row||row[5]!==style||!(row[10]&1))continue;
       car=id;staged=true;
       const [,x,y,z,a]=row;
       ctx.teleport(p,x+Math.cos(a)*1.92,y+.06,z+Math.sin(a)*1.92,a-Math.PI/2);
       console.log('placed',id,x,y,z,a);return
     }
   }
 },55);
 const btn=op=>'#streetRide:not([hidden]) [data-curb="'+op+'"]';
 const shown=s=>until('!!'+at(s)+'?.offsetWidth');
 const list='document.querySelector("#guideOpen:not([hidden]),#guideList:not([hidden])")?.click()||true';
 const ready='#atlasFare[data-state="ready"]:not([hidden])';
 const unlock='document.querySelector(\'[data-go="unlocked"]\')?.click()||true';
 const opts=process.argv.slice(3).map(Number).filter(s=>s===1||s===37);
 try{
   for(const kind of opts.length?opts:[37,1]){
     style=kind;rider=car=null;staged=false;events=[];bill=[];
     const prefix='curb'+kind;
     const log=await launch(prefix,[...auth(kind===37?1:2),wait(650),unlock,wait(250),snap(prefix+'-start'),
       shown(btn('rob')),shown(btn('ride')),snap(prefix+'-choice'),kind===37?click(btn('ride')):key('F'),
       shown(btn('map')),wait(350),snap(prefix+'-where'),click(btn('map')),shown('#atlasCanvas'),
       list,wait(140),click('[data-site="86002"]'),shown(ready),wait(185),at(ready)+'.innerText',snap(prefix+'-fare'),
       '(()=>{const b='+at(ready)+';b.click();b.click();return true})()',
       until('!'+at('#atlasCanvas')),wait(490),unlock,shown('#mn-dash [data-mn="skip"]'),wait(1500),snap(prefix+'-moving'),
       click('#mn-dash [data-mn="skip"]'),shown(btn('back')),click(btn('back')),wait(180),
       click('#mn-dash [data-mn="skip"]'),shown(btn('pay')),at('#streetRide')+'.innerText',snap(prefix+'-confirm'),
       click(btn('pay')),until('!'+at('#mn-dash [data-mn="skip"]')),wait(520),snap(prefix+'-end'),faults,...exit],
       kind===37?844:1280,kind===37?390:720);
     assert.match(log,/去这里/);assert.match(log,/¥/);
     assert.match(log,/跳过行程，额外支付\s*¥\s*100(?!\d)/);
     assert.equal(events.filter(([t])=>t==='motor.hail').length,1);
     assert.equal(events.find(([t])=>t==='motor.hail')[4],2);
     assert.equal(events.find(([t])=>t==='motor.hail')[2],kind);
     assert.equal(events.filter(([t])=>t==='motor.book').length,1);
     assert.equal(events.find(([t])=>t==='motor.book')[5],car);
     assert.equal(events.filter(([t])=>t==='motor.claim').length,0);
     assert.equal(events.filter(([t])=>t==='motor.skip').length,1);
     assert.equal(bill.length,2);assert.equal(bill[1],skipFee);assert(bill[0]>0);
     console.log('PASS',style,bill)
   }
 }finally{clearInterval(timer)}
}

