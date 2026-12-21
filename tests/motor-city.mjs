// SHRJY_FIXTURE=tests/motor-city.mjs node tests/online-game.mjs custom
// Real hosted WebView2, localhost OTP + websocket. The fixture moves only
// the starting point and funds the optional skip. All pickup, motion,
// fare and dismount actions go through normal controls and server logic.
import assert from 'node:assert/strict';
import {skipFee} from '../hosting/online/motor-market.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
const cases=[
 {name:'station',i:3,from:[-744,-7154.65,0,1.55],id:1615,goal:[-663.68,-7183.33,0],gap:54,low:-1.18},
 {name:'deck',i:4,from:[-734.7,-6112.6,10,-.025],id:1700,goal:[-738.45,-6253.6,15.3],gap:6},
 {name:'tube',i:5,from:[364.72,-12460.29,-7.6,.552],id:1708,goal:[413.2,-12539.05,-7.6],gap:6},
 {name:'mall',i:6,from:[-735,-6124.6,10.16,-.025],id:1627,goal:[509.24,-12625.98,0],gap:46,skip:true}
];
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 const {ctx,players}=srv.r,svc=ctx.modules.motor;
 const run=svc.handle,step=svc.tick,hello=svc.join,all=[];
 let current;
 svc.join=p=>{
   hello(p);
   const [x,z,y,a]=current.from;
   if(current.skip)ctx.earn(p,800,'跳过行驶过程验收');
   assert(ctx.teleport(p,x,y+.05,z,a));
 };
 svc.handle=(p,m)=>{
   const out=run(p,m);
   if(m.t==='motor.plan')current.route=m.route;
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
     current={...spec,actions:[],samples:[]};all.push(current);
     const {i,name,id,goal,skip}=current,capture=step=>snap(name+'-'+step);
     const select='[data-site="'+id+'"]';
     const tests=[
       ...auth(i),wait(630),capture('street'),...press('P'),has('#onContent'),click('[data-app="taxi"]'),tap('map'),
       has('#travelBtn'),has(select),click(select),wait(350),capture('map'),at('#placeTitle')+'.innerText',click('#travelBtn'),
       wait(580),sheet,capture('fare'),has('[data-mn="book"]'),tap('book',0),
       wait(890),capture('pickup'),hud,...press('F'),wait(850),hud,capture('cab'),until('Boolean('+ride+')'),
       until(hud+'.includes("司机送往")&&'+ride+'.innerText.includes("跳过行驶过程")'),
       turn([560,235]),wait(270),capture('driver'),turn([235,560]),wait(320),
       ...press('X'),wait(5060),capture('driving'),hud,
       ...(skip?[...press('K'),has('[data-mn="pay"]'),capture('skip'),tap('pay')]:[]),
       until('!'+ride),wait(920),capture('arrived'),hud,faults,...exit
     ];
     await launch(name,tests,1140,665);
     const {samples,actions,route}=current,end=samples.at(-1);
     const seated=samples.filter(s=>s[4]===1),low=Math.min(...seated.map(s=>s[2]));
     const gap=Math.hypot(end[1]-goal[0],end[3]-goal[1]),dy=Math.abs(end[2]-goal[2]);
     const start=seated[0],len=route.slice(1).reduce((v,[x,y,z],i)=>v+Math.hypot(x-route[i][0],z-route[i][2]),0);
     console.log('City',name,{len,gap,dy,low,seat:seated.length,end,actions:actions.map(i=>i[0])});
     assert(seated.length>30&&end[4]===-1&&gap<=spec.gap&&dy<.65);
     assert(start[5]<(skip?850:50)&&end[5]===start[5]-(skip?skipFee:0));
     if(spec.low)assert(low<spec.low);
     if(skip)assert(len>5000)
   }
 }finally{writeFileSync(join(work,'city-cabs.json'),JSON.stringify(all))}
}
