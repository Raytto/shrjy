// node tests/world-boss-balance.mjs [number of seeds]
// Shadow clients only choose targets, move and issue ordinary field messages.
// Damage, timing gates, collision, gear costs, ammo, aggro, casts, damage taken,
// regeneration, evacuation and payout all run in the live field module.
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {runInNewContext} from 'node:vm';
import field from '../hosting/online/field.mjs';
import {streets} from '../hosting/online/streets.mjs';

const loot=readFileSync(new URL('../src/loot.js',import.meta.url),'utf8');
const stats=runInNewContext(loot.slice(0,loot.indexOf('function equip('))+';gearStats',{
 ...Object.fromEntries(['ceil','round','floor','max','min'].map(k=>[k,Math[k]])),
 guard:{streetAK:true,power:1,rate:1,holster:1,mag:1},clamp:(v,l,h)=>Math.max(l,Math.min(v,h))
});
const motion=readFileSync(new URL('../src/motion.js',import.meta.url),'utf8');
const pace=Number(motion.match(/footPace=running=>running\?([.\d]+)/)[1]);
const profiles={
 still:{aim:.89,delay:Infinity},
 casual:{aim:.69,delay:560},
 sharp:{aim:.86,delay:300},
 ace:{aim:.95,delay:215}
};
const dist=(p,n)=>Math.hypot(p.x-n.x,p.z-n.z);
function fight(level,count,gun,skill,seed){
 let now=1800000000000,catalog,winner,damage=0,shots=0,hits=0,casts=0;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const ctx={players:new Map(),clock:()=>now,modules:{},save(){},broadcast(){},
   pay(p,n){if(p.cash<n)return false;p.cash-=n;return true},
   earn(p,n){p.cash+=n;return true},
   teleport(p,x,y,z){Object.assign(p,{x,y,z,out:true});return true},
   notice(p,text){if(!p.out)throw Error(text)},
   send(p,m){
     if(m.t==='field.init')catalog=m.bounties;
     if(m.t==='field.ammo'){assert(!m.refused);shots++}
     if(m.t==='field.hit')hits++;
     if(m.t==='field.hurt')damage+=m.amount;
     if(m.t==='field.blast'&&m.aims&&p.slot===0)casts++;
     if(m.t==='field.bag'&&m.kills)winner=p
   }};
 const net=ctx.modules.field=field(ctx),road=streets(ctx),gear=stats(gun,1);
 function buy(p,opts){net.handle(p,{t:'field.buy',order:p.data.field.order,...opts})}
 for(let slot=0;slot<count;slot++){
   const p={id:slot+1,slot,started:true,x:0,z:0,a:0,y:.09,cash:6000,data:{},nextSpawn:Infinity,
     clip:gear.cap,ready:0,seq:0,runFrom:Infinity,side:slot%2?1:-1};
   ctx.players.set(p.id,p);net.prepare(p);net.start(p);net.join(p)
 }
 const s=catalog[level-1],team=[...ctx.players.values()],dx=(s.a-s.x)/115,dz=(s.b-s.z)/115;
 const style=profiles[skill],spacing=12;
 for(const p of team){
   const offset=(p.slot-(count-1)*.5)*spacing;
   p.x=s.x+dx*52+dz*offset;p.z=s.z+dz*52-dx*offset;
   assert(!road.blocked(p.x,p.z,0));assert(road.visible(p,{...s,y:1}));
   if(gun!=='pulse')buy(p,{kind:'gun',gun});
   now+=400;buy(p,{kind:'ammo',gun,packs:6});
   now+=400;buy(p,{kind:'vest',id:1});
   assert.equal(p.data.field.armor,50);assert(p.data.field.ammo[gun]>=140)
 }
 now+=500;net.tick(.1,now);
 const lead=[...net.creatures.values()].find(n=>n.role===1);
 assert(lead);const start=now;
 let lowest=lead.hp;
 for(let frame=0;frame<60*78&&!winner&&team.some(p=>!p.out);frame++){
   now=start+Math.round(frame*1000/60);
   for(const p of team){
     if(p.out)continue;
     const q=lead.cast;
     if(q&&p.seen!==q){
       p.seen=q;
       p.runFrom=now+style.delay+random()*240;
       p.runUntil=q.at+110;
       p.side*=-1
     }
     const moving=now>=p.runFrom&&now<p.runUntil;
     if(moving){
       const x=p.x+p.side*pace/60*dz,z=p.z-p.side*pace/60*dx;
       if(!road.blocked(x,z,0,.42)){p.x=x;p.z=z}
     }
     if(p.ready>now||!p.data.field.ammo[gun])continue;
     const close=[...net.creatures.values()].find(n=>!n.role&&dist(p,n)<11);
     const target=close||lead,hit=random()<style.aim-(moving?.075:0);
     p.a=Math.atan2(target.x-p.x,p.z-target.z);
     const aim=hit?{hit:target.id,x:target.x,y:target.y+target.air+target.height*.5,z:target.z}:{x:p.x,y:45,z:p.z};
     net.handle(p,{t:'field.shot',gun,seq:++p.seq,...aim});
     const reload=!--p.clip;
     if(reload)p.clip=gear.cap;
     p.ready=now+1000*(reload?Math.max(gear.interval,gear.reload):gear.interval);
     if(winner)break
   }
   net.tick(1/60,now);
   lowest=Math.min(lowest,lead.hp)
 }
 return {won:!!winner,seconds:(now-start)/1000,down:team.filter(p=>p.out).length,damage,shots,hits,casts,lowest}
}
const N=Number(process.argv[2]||12);
assert(Number.isInteger(N)&&N>=1&&N<=200);
const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
for(const gun of ['pulse','storm']){
 const {name,interval,cap,reload}=stats(gun,1);console.log({name,interval,cap,reload,pace})
}
const rows=[];
for(const [level,players,gun,skill] of [
 [1,1,'pulse','casual'],[2,1,'pulse','casual'],[3,1,'pulse','sharp'],[4,1,'pulse','sharp'],
 [5,2,'pulse','ace'],[5,1,'storm','sharp'],[5,1,'storm','ace'],[5,2,'storm','casual'],[5,2,'storm','sharp'],
 [6,3,'pulse','ace'],[6,2,'storm','sharp'],[6,3,'storm','still'],[6,3,'storm','casual'],[6,3,'storm','sharp'],[6,3,'storm','ace']
]){
 const runs=Array.from({length:N},(_,i)=>fight(level,players,gun,skill,i+731));
 const won=runs.filter(r=>r.won);
 const summary={level,players,gun,skill,wins:won.length+'/'+runs.length};
 for(const k of ['seconds','down','damage','shots','hits','casts','lowest'])summary[k]=median(runs.map(r=>r[k]));
 summary.ttk=won.length?median(won.map(r=>r.seconds)):null;
 rows.push(summary)
}
console.table(rows);
