// SHRJY_FIXTURE=tests/hotpot-online.mjs node tests/online-game.mjs custom
// Production client and local WebSocket room. SMS, player and saves stay
// inside the test host. Entry uses the same E prompt as a real player.
import assert from 'node:assert/strict';

export default async function({srv,launch,auth,wait,snap,until,at,click,key,faults}){
 const {ctx}=srv.r;
 // "room" adds a short trip from the original street counter to a newly
 // opened E5 dining room. Send an exact remote-chair snapshot over the
 // loopback socket. Server validation is exercised in hotpot-rubble.test.
 const visit=process.argv.slice(3).includes('room');
 const dining=[-676.92,.1,178.3,0];
 let who,before,seated,back,inside=false,exits=0,door=0,arrival=0,broken=0,returned;
 const save=p=>JSON.stringify([p.hp,p.cash,p.activity,p.ride,p.data.field,p.data.bag,p.data.equipment]);
 const timer=setInterval(()=>{
   if(!who){
     const p=[...ctx.players.values()].find(p=>p.started);
     if(!p)return;
     who=p;p.nextSpawn=Date.now()+210000;
     ctx.teleport(p,-163,0,266.85,-Math.PI);
     before=save(p)
   }
   const now=Date.now(),at=[who.x,who.y,who.z],sitting=who.stance===8272;
   if(door){
     if(sitting&&Math.hypot(who.x+676.92,who.z-177.212)<.09){
       if(!arrival)arrival=now;
       if(now-arrival>=2400&&!broken){
         broken=now;
         ctx.send(who,{t:'rubble.break',k:'b1956',x:-677,z:179,s:1,v:1,life:180,left:180,pause:0,d:[15*65],initial:true})
       }
     }else if(broken&&!sitting&&Math.hypot(who.x-dining[0],who.z-dining[2])<.12)returned=at;
     return
   }
   if(sitting){
     if(Math.hypot(who.x+163,who.z-268.138)<.07){seated=at;inside=true}
   }else if(inside&&Math.hypot(who.x+163,who.z-266.85)<.07){
     back=at;inside=false;exits++;
     if(visit&&exits===2){door=now;ctx.teleport(who,...dining)}
   }
 },60);
 const release=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",bubbles:true,cancelable:true}))';
 function attachPad(){
   const p={mapping:'standard',index:0,id:'Test Standard Gamepad',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   Object.defineProperty(document,'hasFocus',{value:()=>true,configurable:true});
   window.potPolls=0;
   Object.defineProperty(navigator,'getGamepads',{value:()=>{window.potPolls++;return [p]},configurable:true});
   window.potPad=index=>{window.potPolls=0;p.buttons.forEach((b,i)=>{b.pressed=i===index;b.value=b.pressed?1:0});return true};
   return true
 }
 const control='('+attachPad.toString().replace(/\n/g,' ')+')()';
 // Count actual controller samples. Software WebView2 can take more
 // than 160 ms to present a street frame.
 const sampled=until('window.potPolls>=2');
 const pad=i=>['potPad('+i+')',sampled,'potPad()',sampled];
 const phase=k=>until(at('#potStage[data-state="'+k+'"]'));
 const seat=until(at('#streetAction')+'.offsetWidth&&'+at('#streetVerb')+'.textContent.includes("坐下涮火锅")');
 const cue='["hotpot cue",document.querySelector("#streetButton").textContent,document.querySelector("#promptBar").textContent.includes("坐下涮火锅")]';
 const text='["#potGrade","#potTalk","#potN"].map(s=>document.querySelector(s).textContent).join(" / ")';
 const result=(n,grade)=>until(at('#potMarks i:nth-child('+n+')[data-mark="'+grade+'"]'));
 const act=click('#potAction');
 const script=[...auth(1),wait(620),at('#streetVerb')+'.textContent',snap('street'),seat,cue,
   key('E'),release('E'),phase('ready'),text,snap('restaurant'),
   act,phase('dip'),wait(240),key('P'),release('P'),phase('pause'),wait(460),text,snap('paused'),
   click('#potPause'),phase('dip'),act,phase('lift'),text,click('#potMore'),phase('discard'),result(1,'raw'),phase('ready'),text,
   click('#potBeef'),click('#potHerb'),click('#potOyster'),until(at('#potBeef[aria-pressed="true"]')),
   wait(440),snap('beef'),act,phase('dip'),until(at('#potGrade[data-mark="tender"]')),act,phase('lift'),text,
   act,phase('sauce'),wait(430),snap('sauce'),phase('taste'),text,act,phase('eat'),result(2,'tender'),phase('ready'),text,
   click('#potTripe'),act,phase('dip'),wait(310),snap('simmer'),phase('lift'),text,
   click('#potOil'),click('#potOyster'),act,phase('eat'),result(3,'tough'),phase('done'),text,snap('result'),
   act,phase('ready'),click('#potExit'),until(at('#sheet')+'.hidden'),wait(570),seat,snap('back'),
   control,until('window.potPolls>=9'),...pad(15),
   '[window.potPolls,document.querySelector("#potStage")?.dataset.state,document.querySelector("#streetVerb")?.textContent,document.body.className]',
   phase('ready'),
   '["#potAction kbd","#potExit"].map(s=>document.querySelector(s)).filter(e=>e.offsetWidth&&e.offsetHeight).map(e=>e.textContent).join("/")',
   snap('pad'),...pad(15),until(at('#potBeef[aria-pressed="true"]')),
   ...pad(5),until(at('#potOyster[aria-pressed="true"]')),
   ...pad(0),phase('dip'),...pad(9),phase('pause'),...pad(1),until(at('#sheet')+'.hidden'),
   // Use the same D-pad button to enter. A keyboard takeover on the
   // street first needs pointer capture, whereas a meal accepts it now.
   ...(visit?[until('window.potPolls>=10'),seat,cue,snap('e5-door'),...pad(15),phase('ready'),
     at('#potStage')+'.getAttribute("aria-label")',key('R'),release('R'),until(at('#potBeef[aria-pressed="true"]')),
     snap('e5-meal'),until(at('#sheet')+'.hidden'),wait(700),snap('e5-broken')]:[]),
   wait(5200),faults];
 try{
   const log=await launch('hotpot',script,844,390);
   assert(log.includes('还生')&&log.includes('刚好')&&log.includes('涮老了')&&log.includes('脆嫩 1 / 3'));
   assert(log.includes('A/离席 B'),'missing gamepad button hints');
   assert(log.includes('["hotpot cue","E",false]'),'missing or duplicate keyboard prompt');
   if(visit)assert(log.includes('["hotpot cue","→",false]'),'missing or duplicate gamepad prompt');
   assert(who&&seated&&Math.hypot(seated[0]+163,seated[2]-268.138)<.07,'missing seated stance '+seated);
   assert(back&&who.stance!==8272,'did not return to the pavement '+back);
   assert(before===save(who),'unexpected change to health, wallet, activity or inventory');
   if(visit)assert(door&&arrival&&broken&&returned&&log.includes('软件园 E5'),'remote chair did not eject E5 guest '+JSON.stringify({exits,door,arrival,broken,returned}));
   console.log('Hotpot online',JSON.stringify({seated,back,cash:who.cash,hp:who.hp,returned}))
 }finally{clearInterval(timer)}
}
