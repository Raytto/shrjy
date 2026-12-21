// Real rank → back seat → map quote → skip. Pass "rob" after "custom"
// for the separate PC driver route. Only placement and wallet funding are
// fixtures. The vehicle, seat, fare and driver change all use the real room.
import assert from 'node:assert/strict';
import {skipFee} from '../hosting/online/motor-market.mjs';

export default async function({srv,origin,auth,launch,wait,snap,until,at,click,fill,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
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
 const press=(letter,repeat=false,target='body')=>'(()=>{const el='+at(target)+';for(const type of ["keydown","keyup"])el.dispatchEvent(new KeyboardEvent(type,{code:"Key'+letter+'",key:"'+letter.toLowerCase()+'",repeat:type==="keydown"&&'+repeat+',bubbles:true,cancelable:true}));return true})()';
 const world='#streetAction:not([hidden])[data-action="ride"]';
 const readKeys='({ride:'+at(btn('ride'))+'.innerText.replace(/[·\\s]/g,""),rob:'+at(btn('rob'))+'.innerText.replace(/[·\\s]/g,""),action:'+at(world)+'.dataset.action,letter:'+at(world)+'.dataset.key,button:'+at('#streetButton')+'.innerText,verb:'+at('#streetVerb')+'.innerText})';
 const list='document.querySelector("#guideOpen:not([hidden]),#guideList:not([hidden])")?.click()||true';
 const ready='#atlasFare[data-state="ready"]:not([hidden])';
 const unlock='document.querySelector(\'[data-go="unlocked"]\')?.click()||true';
 const opts=process.argv.slice(3).map(Number).filter(s=>s===1||s===37);
 const rob=process.argv.slice(3).includes('rob');
 try{
   for(const kind of opts.length?opts:rob?[1]:[37,1]){
     style=kind;rider=car=null;staged=false;events=[];bill=[];
     const prefix='curb'+kind+(rob?'-rob':''),desktop=rob||kind===1;
     const steps=[...auth(kind===37?1:2),wait(650),unlock,wait(250),snap(prefix+'-start'),
       shown(btn('rob')),shown(btn('ride'))];
     if(desktop)steps.push(
       shown(world),readKeys,snap(prefix+'-choice'),
       // The same letters in chat or a held key from an earlier prompt
       // must not buy a ride or begin a takeover. Don't send the draft.
       shown('#streetChat'),click('#streetChat'),shown('#chatText'),fill('#chatText','ef'),
       press('E',false,'#chatText'),press('F',false,'#chatText'),
       until('document.activeElement==='+at('#chatText')+'&&'+at('#chatText')+'.value==="ef"'),
       click('#nearChat [data-close]'),until(at('#nearChat')+'.hidden'),wait(220),unlock,
       shown(btn('ride')),shown(btn('rob')),press('E',true),press('F',true),wait(400),
       shown(btn('ride')),shown(btn('rob')),shown(world),readKeys,press(rob?'F':'E')
     );
     else steps.push(snap(prefix+'-choice'),click(btn('ride')));
     if(rob)steps.push(
       until(at('#mn-dash')+'?.innerText.includes("驾驶")'),wait(400),snap(prefix+'-driver')
     );
     else steps.push(
       shown(btn('map')),wait(350),snap(prefix+'-where'),click(btn('map')),shown('#atlasCanvas'),
       list,wait(140),click('[data-site="86002"]'),shown(ready),wait(185),at(ready)+'.innerText',snap(prefix+'-fare'),
       '(()=>{const b='+at(ready)+';b.click();b.click();return true})()',
       until('!'+at('#atlasCanvas')),wait(490),unlock,shown('#mn-dash [data-mn="skip"]'),wait(1500),snap(prefix+'-moving'),
       click('#mn-dash [data-mn="skip"]'),shown(btn('back')),click(btn('back')),wait(180),
       click('#mn-dash [data-mn="skip"]'),shown(btn('pay')),at('#streetRide')+'.innerText',snap(prefix+'-confirm'),
       click(btn('pay')),until('!'+at('#mn-dash [data-mn="skip"]')),wait(520),snap(prefix+'-end'));
     const log=await launch(prefix,[...steps,faults,...exit],desktop?1280:844,desktop?720:390);
     if(desktop){
       const shownKeys={ride:'E坐车',rob:'F抢车',action:'ride',letter:'E',button:'E',verb:'坐车'};
       const snapshots=[...log.matchAll(/\{[^{}\n]*"letter":[^{}\n]*\}/g)].map(row=>JSON.parse(row[0]));
       assert.deepEqual(snapshots,[shownKeys,shownKeys],'Expected E ride and F takeover before and after chat and repeat');
     }
     if(rob){
       assert.deepEqual(events.filter(([t])=>t!=='motor.exit').map(([t,id,s,,seat,r])=>[t,id,s,seat,r]),
         [['motor.claim',car,kind,0,car]],'Only the selected street taxi should change driver');
       assert.deepEqual(bill,[],'No passenger fare for taking the wheel');
       console.log('PASS driver',kind,car);continue
     }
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
 }finally{clearInterval(timer);motor.handle=handle;motor.join=join;ctx.pay=pay}
}

