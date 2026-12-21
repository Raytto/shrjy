// SHRJY_FIXTURE=tests/motor-city.mjs node tests/online-game.mjs custom
// Real hosted WebView2, localhost OTP + websocket. The fixture moves only
// the starting point and funds the optional skip. All pickup, motion,
// fare and dismount actions go through normal controls and server logic.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {fare,skipFee} from '../hosting/online/motor-market.mjs';
import {cabStopBusy} from '../hosting/online/cab-traffic.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
// Atlas entrances (x,z,deck), independently checked against the map and
// the unoccupied route in motor-city-stop.test.mjs. A POI is not a cab bay.
export const cases=[
 {name:'station',i:3,from:[-744,-7154.65,0,1.55],id:1615,goal:[-663.68,-7183.33,0],gap:54,low:-1.18},
 {name:'deck',i:4,from:[-734.7,-6112.6,10,-.025],id:1700,goal:[-738.45,-6253.6,15.3],gap:6},
 {name:'tube',i:5,from:[364.72,-12460.29,-7.6,.552],id:1708,goal:[413.2,-12539.05,-7.6],gap:6},
 {name:'mall',i:6,from:[-735,-6124.6,10.16,-.025],id:1627,goal:[454.81,-12580.54,0],gap:46,skip:true}
];
const metres=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=([x,y,z])=>({x,y,z});
// Only in this isolated WebView. The local fleet can be several metres
// ahead of its last transmitted pose. Observe the actual map clearance
// checks, not the server's later copy. Call the original exactly once.
// Restore immediately at the first available stop, or on timeout.
export function scanMapCars([x,z,y]){
 const native=Array.prototype.some,scans=[];
 function sample(test){
   const blocked=native.apply(this,arguments);
   if(typeof test==='function'&&Function.prototype.toString.call(test).replace(/\s+/g,'').includes('c!==vehicle&&!c.dead&&abs(c.y-p.y)<2.3&&blip(c,p)<4.9')){
     const rows=[];
     for(const c of this)if(!c.dead&&Math.abs(c.y-y)<4&&Math.hypot(c.x-x,c.z-z)<132)rows.push([c.x,c.y,c.z]);
     scans.push({blocked,rows});
     if(!blocked)finish()
   }
   return blocked
 }
 function finish(){
   clearTimeout(timer);
   if(Array.prototype.some===sample)Array.prototype.some=native;
   return scans
 }
 const timer=setTimeout(finish,8000);
 Array.prototype.some=sample;
 return finish
}
// previewHost evaluates a single expression inside "return (...)". Keep
// the installation and its check in that same expression before selection.
export function installCabScan(goal){
 const code=scanMapCars.toString().replace(/\r?\n/g,' ');
 return 'typeof (window.finishCabScan=('+code+')('+JSON.stringify(goal)+'))==="function"'
}
// Freeze the original local traffic before the quote. Capture only the
// requested reply. Vehicles observed later cannot justify a moved bay.
function observePlan(p,m,zone,run){
 const last=point(m.route.at(-1)),rows=[];
 zone.nearbyCars(last.x,last.z,132,row=>{
   if(row[7]>0&&Math.abs(row[2]-last.y)<3)rows.push(row.slice(1,6))
 });
 const ws=p.ws,own=Object.hasOwn(ws,'send'),send=ws.send;
 let result,quote;
 ws.send=function(packet,...args){
   if(typeof packet==='string'&&packet.includes('"motor.fares"')){
     const msg=JSON.parse(packet);
     if(msg.t==='motor.fares'&&msg.mapRef===m.mapRef)quote=msg
   }
   return send.call(this,packet,...args)
 };
 try{result=run(p,m)}finally{if(own)ws.send=send;else delete ws.send}
 return {result,rows,quote}
}
// Reconstruct the first available stop from the submitted polyline and
// the original traffic. The server backs up 6 m at a time, at most 120 m.
export function checkStop({goal,gap:limit,route,plan},end,display){
 const [gx,gz,h]=goal,pin={x:gx,y:h,z:gz},anchor=point(plan.goal),stop=plan.stop;
 assert(metres(pin,anchor)<.02&&Math.abs(anchor.y-h)<.09,'map entrance changed');
 const chain=[];
 let length=0;
 for(const p of route.map(point)){
   const q=chain.at(-1);
   if(q){const d=metres(q,p);if(d<.35)continue;length+=d}
   chain.push(p)
 }
 const tail=chain.at(-1),front=chain.at(-2);
 const zone={nearbyCars(x,z,r,visit){for(const row of plan.rows)visit(['traffic',...row,0,1])}};
 const busy=p=>cabStopBusy({},p,new Map(),zone);
 function retreat(step){
   for(let i=chain.length-1;i>0;i--){
     const a=chain[i-1],b=chain[i],d=metres(a,b);
     if(step>d){step-=d;continue}
     const f=step/d;
     return {x:b.x+f*(a.x-b.x),y:b.y+f*(a.y-b.y),z:b.z+f*(a.z-b.z),a:Math.atan2(b.x-a.x,a.z-b.z)}
   }
   throw Error('stop precedes route')
 }
 let server=0;
 while(server<=120&&busy(retreat(server)))server+=6;
 assert(server<=120,'no clear stop');
 const expected=retreat(server);
 assert(metres(expected,stop)<.02&&Math.abs(expected.y-stop.y)<.02&&!busy(stop),'quote skipped an available bay or chose an occupied one');
 assert.equal(plan.distance,Math.round(length-server));
 assert.equal(plan.price,fare(0,length-server));
 // For the two road markers the unobstructed lane ends ON the pin.
 // Backtracking on the client needs a car at every rejected 4 m point.
 let client=0;
 if(limit===6){
   client=Math.round(metres(tail,pin)/4)*4;
   const d=metres(front,pin);
   assert(client<=90&&d>client);
   assert.equal(plan.local?.length,client/4+1,'missing client clearance sample');
   for(let i=0;i<=client;i+=4){
     const f=i/d,x=pin.x+(front.x-pin.x)*f,z=pin.z+(front.z-pin.z)*f,y=h+(front.y-h)*f;
     const {blocked,rows}=plan.local[i/4];
     assert.equal(blocked,i<client,'wrong client stop order');
     assert.equal(rows.some(([u,v,w])=>Math.abs(v-y)<2.3&&Math.hypot(x-u,z-w)<4.9),blocked,'client occupancy mismatch at '+i);
     if(!blocked)assert(metres(tail,{x,z})<.08&&Math.abs(tail.y-y)<.08,'off the approach lane')
   }
 }
 const walk=Math.round(metres(anchor,stop)),shown=display.match(/距目标\s*(\d+)\s*m/);
 if(walk>=16||client||server||shown)assert.equal(Number(shown?.[1]),walk,'undisclosed or inaccurate walking distance');
 const offset=metres(end,stop);
 assert(offset<=6&&Math.abs(end.y-stop.y)<.65,'missed quoted stop');
 if(limit!==6||!client&&!server)assert(metres(end,pin)<=limit,'missed original destination');
 return {client,server,walk,offset}
}
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 const {ctx,players}=srv.r,svc=ctx.modules.motor;
 const run=svc.handle,step=svc.tick,hello=svc.join,all=[];
 let current,token;
 svc.join=p=>{
   hello(p);
   const [x,z,y,a]=current.from;
   if(current.skip)ctx.earn(p,800,'跳过行驶过程验收');
   assert(ctx.teleport(p,x,y+.05,z,a));
 };
 svc.handle=(p,m)=>{
   let out;
   if(m.t==='motor.plan'){
     const {result,quote,rows}=observePlan(p,m,ctx.modules.zone,run);out=result;
     current.route=m.route;token=quote?.token;
     if(quote)current.plan={goal:m.goal,stop:quote.stop,distance:quote.distance,price:quote.fares[0],rows}
   }else{
     if(m.t==='motor.book'){current.tier=m.tier;current.quoted=token!=null&&m.token===token}
     out=run(p,m)
   }
   current.actions.push([m.t,p.x,p.y,p.z,p.ride?.seat??-1,p.cash]);
   return out
 };
 svc.tick=(dt,t)=>{
   step(dt,t);
   const p=[...players.values()][0];
   if(p&&current)current.samples.push([t,p.x,p.y,p.z,p.ride?.seat??-1,p.cash])
 };
 const up=c=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+c+'",key:"'+c.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const press=c=>[key(c),up(c)];
 const tap=(cmd,id)=>click('[data-mn="'+cmd+'"]'+(id==null?'':'[data-ref="'+id+'"]'));
 const has=sel=>until('Boolean('+at(sel)+')');
 const hud=at('#mn-dash')+'.innerText';
 const turn=x=>'(()=>{const canvas=document.getElementById("world");for(const clientX of '+JSON.stringify(x)+')canvas.dispatchEvent(new MouseEvent("mousemove",{bubbles:true,clientX,clientY:340}))})()';
 const ride=at('#mn-dash [data-mn="skip"]');
 try{
   for(const spec of cases){
     if(process.env.MOTOR_CITY&&!process.env.MOTOR_CITY.split(',').includes(spec.name))continue;
     current={...spec,actions:[],samples:[]};token=null;all.push(current);
     const {i,name,id,goal,skip}=current,capture=step=>snap(name+'-'+step);
     const select='[data-site="'+id+'"]';
     const tests=[
       ...auth(i),wait(630),capture('street'),...press('P'),has('#onContent'),click('[data-app="taxi"]'),tap('map'),
       has('#atlasCanvas'),has(select),
       installCabScan(goal),until('typeof window.finishCabScan==="function"'),
       click(select),wait(350),capture('map'),at('#placeTitle')+'.innerText',
       has('#atlasFare[data-ride="taxi"][data-state="ready"]:not([disabled]):not([hidden])'),
       '({cabQuote:'+at('#atlasFare')+'.innerText,local:window.finishCabScan()})','delete window.finishCabScan',
       capture('fare'),click('#atlasFare'),
       wait(890),capture('pickup'),hud,...rideSteps(until,'坐车'),wait(850),hud,capture('cab'),until('Boolean('+ride+')'),
       until(hud+'.includes("司机送往")&&'+ride+'.innerText.includes("跳过行驶过程")'),
       turn([560,235]),wait(270),capture('driver'),turn([235,560]),wait(320),
       ...press('X'),wait(5060),capture('driving'),hud,
       ...(skip?[...press('K'),has('[data-mn="pay"]'),capture('skip'),tap('pay')]:[]),
       until('!'+ride),wait(920),capture('arrived'),hud,faults,...exit
     ];
     const log=await launch(name,tests,1140,665);
     const view=JSON.parse(log.split(/\r?\n/).find(s=>s.startsWith('{"cabQuote":')));
     current.display=view.cabQuote;
     current.plan.local=view.local;
     const {samples,actions,route}=current,end=samples.at(-1);
     const seated=samples.filter(s=>s[4]===1),low=Math.min(...seated.map(s=>s[2]));
     const gap=Math.hypot(end[1]-goal[0],end[3]-goal[1]),dy=Math.abs(end[2]-goal[2]);
     const start=seated[0],len=route.slice(1).reduce((v,[x,y,z],i)=>v+Math.hypot(x-route[i][0],z-route[i][2]),0);
     console.log('City',name,{len,gap,dy,low,seat:seated.length,end,actions:actions.map(i=>i[0])});
     assert.equal(actions.filter(a=>a[0]==='motor.book').length,1);assert.equal(current.tier,0);
     assert(current.quoted&&current.plan&&seated.length>30&&end[4]===-1&&dy<.65);
     current.arrival=checkStop(current,point(end.slice(1,4)),current.display);
     console.log('Verified curb',name,current.arrival);
     assert.equal(start[5],(skip?850:50)-current.plan.price);
     assert(start[5]<(skip?850:50)&&end[5]===start[5]-(skip?skipFee:0));
     if(spec.low)assert(low<spec.low);
     if(skip)assert(len>5000)
   }
 }finally{writeFileSync(join(work,'city-cabs.json'),JSON.stringify(all))}
}
