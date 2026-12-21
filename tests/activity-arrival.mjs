// Rendezvous without opening an invitation from the phone.
// One player hosts from D4. The other starts at the tea house door,
// walks through the entrance, turns into the aisle and presses E.
// $env:SHRJY_FIXTURE=(Resolve-Path 'tests/activity-arrival.mjs').Path
// node tests/online-game.mjs custom
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
export default async function({srv,work,launch,auth,wait,snap,until,at,key,sheet,faults,click,exit}){
 const {ctx}=srv.r,arrived=new Set(),audit={moves:[],hands:0,left:[],seats:{},exits:{}};
 const {send,teleport}=ctx;
 let guest,door=0,south=false,east=false;
 ctx.send=(p,m,...rest)=>{
   if(m.t==='activity.tiles'){
     audit.hands++;
     if(m.s.ps.filter(s=>s.bot).length===2)audit.seats[p.name]=[m.table,p.x,p.z]
   }
   if(m.t==='activity.exit')audit.left.push([p.name,p.cash]);
   return send(p,m,...rest)
 };
 ctx.teleport=(p,x,y,z,...rest)=>{
   if(!p.activity)audit.exits[p.name]=[x,z];
   return teleport(p,x,y,z,...rest)
 };
 const timer=setInterval(()=>{
   for(const p of ctx.players.values()){
     if(p.started&&!arrived.has(p)){
       arrived.add(p);p.nextSpawn=Date.now()+95000;
       if(p.name==='街坊4'){guest=p;door=Date.now();teleport(p,-700,.14,-715.3,Math.PI)}
     }
   }
   if(!guest||guest.activity||!guest.started||audit.hands)return;
   audit.moves.push([Date.now()-door,guest.x,guest.y,guest.z]);
   if(audit.moves.length>200)audit.moves.shift();
   if(!south&&guest.z>=-708.83){south=true;ctx.notice(guest,'到达过道')}
   if(south&&!east&&guest.x>=-698.09){east=true;ctx.notice(guest,'靠近牌桌')}
 },45);
 const hit=k=>[until(at(k)),click(k)];
 const act=k=>'[data-act="'+k+'"]',ma=k=>'[data-ma="'+k+'"]';
 const up=k=>key(k).replace('keydown','keyup');
 const prompt=v=>until(at('#onToasts')+'.innerText.includes("'+v+'")');
 const leave=[...hit(ma('exit')),...hit(ma('settle')),until(at('#sheet')+'.hidden'),wait(760),faults,...exit];
 const host=[...auth(1),key('P'),...hit('[data-app="mahjong"]'),...hit(act('table2')),...hit(act('free')),...hit(act('pals')),
    ...hit(act('create')),...hit('[data-act^="invite"]'),...hit(act('ready')),
    until(at(act('start'))+'&&!'+at(act('start'))+'.disabled'),sheet,snap('both-arrived'),...hit(act('start')),until(at(ma('suggest'))),wait(1800),...leave];
 const visitor=[...auth(4),until(at('#onMobile[data-club-badge]')),wait(380),snap('door'),key('W'),prompt('到达过道'),up('W'),snap('hall'),
    key('A'),prompt('靠近牌桌'),up('A'),wait(480),snap('seat'),key('E'),wait(470),sheet,snap('walk-up'),...hit(act('join')),
    ...hit(act('ready')),until(at(ma('suggest'))),sheet,snap('walk-in-play'),...hit(ma('rules')),snap('rules'),...hit(ma('back')),...leave];
 try{
   const [a,b]=await Promise.all([launch('host',host,1040,580),launch('walk',visitor,968,555)]);
   assert(a.includes('浣溪茶府 3 号桌')&&b.includes('浣溪茶府 3 号桌'));
   assert.equal(audit.hands>1,true);assert.equal(Object.keys(audit.seats).length,2);
   for(const row of Object.values(audit.seats))assert.equal(row[0],2);
   const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
   try{assert.equal(db.prepare('SELECT count(*) AS n FROM balance_log').get().n,0)}finally{db.close()}
   assert.deepEqual(audit.left.map(x=>x[1]),[50,50]);
   const [,x,,z]=audit.moves.at(-1),[X,Z]=audit.exits['街坊4'];
   assert(Math.hypot(X-x,Z-z)<.8);
   assert.equal(srv.r.players.size,0)
 }finally{
   clearInterval(timer);ctx.send=send;ctx.teleport=teleport;
   console.log('walk-in',JSON.stringify({...audit,moves:audit.moves.filter((_,i)=>i%8===0),end:audit.moves.at(-1)}))
 }
}
