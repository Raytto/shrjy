// Hosted clients, unmodified front end, real PvP event, 30-second clock and
// a socket reconnect. Only the local fixture sets spawn, shield and direction.
import {strict as assert} from 'node:assert';
export default async function({srv,auth,launch,wait,snap,until,at,click,key,exit}){
 const {players,ctx}=srv.r;
 let started=0,hit=0,cut=false,back=false;
 const ticks=setInterval(()=>{
   const [a,b]=['街坊1','街坊2'].map(name=>[...players.values()].find(p=>p.name===name));
   if(!a?.started||!b?.started)return;
   if(!started){
     started=Date.now();
     ctx.teleport(b,a.x+Math.sin(a.a)*8,a.y,a.z-Math.cos(a.a)*8,a.a-Math.PI);
     a.nextSpawn=b.nextSpawn=started+80000;
     a.invuln=b.invuln=0
   }
   if(b.hp<80&&!hit)hit=Date.now();
   if(hit&&Date.now()-hit>=6000&&!cut){cut=true;b.ws?.terminate()}
   if(cut&&b.ws&&!b.disconnected)back=true
 },50);
 const person=(side,n,color)=>{
   const el=at('#onNames>.streetName[data-side='+side+']:not([hidden])');
   return until('((e)=>!!(e&&!e.closest("[hidden]")&&e.textContent==="街坊'+n+'"&&!e.childElementCount&&getComputedStyle(e).color==="'+color+'"&&e.getBoundingClientRect().height<(e.dataset.hp?33:23)))('+el+')')
 };
 const green=n=>person('self',n,'rgb(119, 250, 151)');
 const blue=n=>person('peer',n,'rgb(121, 203, 255)');
 const red=n=>person('hostile',n,'rgb(255, 105, 101)');
 const up='document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"KeyK",key:"k",bubbles:true,cancelable:true}))';
 const first=until(at('#onNames>.streetName[data-side=self][hidden]'));
 const clean=until('!'+at('#onNames>.streetName'));
 const script=n=>[
   ...auth(n),blue(3-n),first,snap('first'+n),key('X'),green(n),wait(500),blue(3-n),snap('nearby'+n),
   ...(n===1?[key('X'),first,wait(1400),key('K'),wait(85),up]:[]),
   red(3-n),...(n===1?[key('X')]:[]),green(n),wait(850),snap('combat'+n),
   key('P'),until(at('#onNames[hidden]')),snap('phone'+n),click('.ios-homebar'),
   wait(8950),red(3-n),green(n),snap('resumed'+n),wait(18400),blue(3-n),green(n),snap('clear'+n),
   wait(1500),...exit,clean
 ];
 try{
   await Promise.all([launch('watch',script(1),1440,810),launch('peer',script(2),1280,720)]);
   assert.ok(started&&hit&&cut&&back&&Date.now()-hit>=30000);
   assert.equal(srv.r.players.size,0);
   console.log('Names',JSON.stringify({hitAt:hit-started,cut,back,duration:Date.now()-hit}))
 }finally{clearInterval(ticks)}
}
