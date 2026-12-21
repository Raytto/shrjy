// The client animates the line. The room chooses the catch, validates the
// same 90 Hz controls, and commits exactly one award or one placed table.
import {fishingWater} from './fishing-water.mjs';
import {noSpace,space} from './gear.mjs';
const health=[0,13,25,21,15,20,16,23,19,17,18,24,18,22];
const all=(1<<health.length)-1;
const {min,max,hypot,sin,exp,abs}=Math;
const clamp=(v,a,b)=>min(b,max(a,v));
const point=m=>[m.x,m.y,m.z].every(Number.isFinite);
const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z);
function verify(c,inputs){
 if(typeof inputs!=='string'||inputs.length>2611||/[^01]/.test(inputs))return false;
 const t=1/90,half=c.easy?.174:.147;
 let time=0,dy=0,zone=.41,score=.27;
 for(let i=0;i<inputs.length;i++){
   time+=t;
   const v=time*(c.easy?.98:1.2+c.id%4*.078);
   const fish=clamp(.493+sin(v*1.93)*.225+sin(v*.99+c.seed)*.122+sin(v*4.65+c.seed)*.058,.063,.937);
   dy=clamp(dy*exp(-4.32*t)+(inputs[i]==='1'?4.75:-3.88)*t,-.769,.873);
   zone=clamp(zone+dy*t,half,1-half);
   if(zone===half||zone===1-half)dy*=-.28;
   score+=t*(abs(zone-fish)<=half?(c.easy?.316:.264):time<1?-.071:-.176);
   if(score>=1)return i===inputs.length-1;
   if(score<=0||time>=29)return false
 }
 return false
}
function species(p,f,m){
 const seen=f.species||0;
 if(!(seen&1)&&distance(p,{x:144.416,z:350.285})<12&&m.x<p.x-3&&p.y>3.4)return 0;
 if(!seen)return 1;
 if(!(seen&1))return 0;
 const deck=health.map((_,i)=>i).filter(i=>seen===all||!(seen&1<<i));
 return deck[Math.floor(Math.random()*deck.length)]
}
export function fishing(ctx,{status,maxHp}){
 const casts=new WeakMap(),rays=new WeakMap();
 let sequence=0;
 // Diving uses moving client-side shoals. Each claim must lie in water
 // along a paid, unshielded shot, and still be in reach of its owner.
 // Retain only a small bounded history near the surface. No account data.
 function shot(p,m,radius,t){
   if(p.y>12||p.y< -23||m.rival)return;
   let history=rays.get(p);
   if(!history)rays.set(p,history=new Map());
   if(history.size>=48)history.delete(history.keys().next().value);
   const x=p.x,y=p.y+1.45,z=p.z;
   history.set(m.seq,{x,y,z,u:m.x-x,v:m.y-y,w:m.z-z,t,area:radius||0,claimed:0})
 }
 function fresh(p,f,m,t){
   const q=rays.get(p)?.get(m.seq),i=m.index;
   if(!Number.isSafeInteger(m.seq)||!Number.isInteger(i)||i<0||i>2)return;
   const reply=(result,heal=0)=>ctx.send(p,{t:'field.freshResult',seq:m.seq,index:i,result,heal});
   if(!q||t-q.t>50000||(q.claimed&1<<i)||i&&!q.area||!point(m)||m.y< -20||m.y>.12||
      p.y>5.5||hypot(m.x-p.x,m.y-p.y-1,m.z-p.z)>14||!fishingWater(m.x,m.z))return reply('miss');
   const x=m.x-q.x,y=m.y-q.y,z=m.z-q.z;
   const k=clamp((x*q.u+y*q.v+z*q.w)/max(.001,q.u*q.u+q.v*q.v+q.w*q.w),0,1);
   const line=!i&&hypot(x,y,z)<58&&hypot(x-q.u*k,y-q.v*k,z-q.w*k)<4;
   const blast=q.area>0&&hypot(x-q.u,y-q.v,z-q.w)<=q.area+1;
   if(!line&&!blast)return reply('miss');
   const heal=min(maxHp-p.hp,9);
   if(!heal&&(!f.fishMeals&&!space(f)||f.fishMeals>=9)){
     noSpace(ctx,p,t);return reply('full')
   }
   q.claimed|=1<<i;
   if(heal)p.hp+=heal;
   else{f.fishMeals=(f.fishMeals||0)+1;f.fishRev=(f.fishRev||0)+1}
   status(p,false,heal?undefined:'meal-0');reply('taken',heal)
 }
 function cast(p,f,m,t){
   const d=distance(p,m);
   const refuse=()=>ctx.send(p,{t:'field.float',req:m.req,error:'请走近水边重新抛竿'});
   if(!Number.isSafeInteger(m.req)||!point(m)||p.ride||d<2||d>25||m.y< -6||m.y>.5||
     p.y-m.y<-.5||p.y-m.y>12||!fishingWater(m.x,m.z))return refuse();
   const prev=casts.get(p);
   if(prev&&t-prev.start<350)return refuse();
   const c={x:p.x,y:p.y,z:p.z,id:species(p,f,m),seq:++sequence,start:t,seed:Math.random()*2*Math.PI,easy:!f.species};
   casts.set(p,c);
   ctx.send(p,{t:'field.float',req:m.req,id:c.id,seq:c.seq,seed:c.seed,easy:c.easy})
 }
 function caught(p,f,m,t){
   const c=casts.get(p);
   if(!c||m.seq!==c.seq)return;
   casts.delete(p);
   const report=q=>ctx.send(p,{t:'field.catchResult',seq:c.seq,id:c.id,...q});
   const elapsed=t-c.start;
   if(p.ride||distance(p,c)>2.5||abs(p.y-c.y)>1.6||elapsed>48000||!verify(c,m.inputs)||
      elapsed<710+m.inputs.length*1000/90)return report({error:'这条鱼溜走了，再试一次'});
   const id=c.id,heal=min(health[id],maxHp-p.hp);
   const item=id?'meal-0':'plan-2',key=id?'fishMeals':'mahjong';
   const partner=id>=12;
   // Reserve the last free place for the rare partner. A food stack
   // already in the bag can still grow without using another place.
   const reserve=partner&&!f.fishMeals&&!space(f,2);
   let stored=false,joined=false;
   if(!heal&&!f[key]&&!space(f)){
     noSpace(ctx,p,t);return report({error:'背包已满，整理后再试'})
   }
   if(heal)p.hp+=heal;
   else if(!reserve&&(f[key]||0)<(id?9:99)){f[key]=(f[key]||0)+1;stored=true}
   else if(!partner)return report({error:id?'鱼干已满':'麻将桌已满'});
   const fresh=!(f.species&1<<id);
   f.species=(f.species||0)|1<<id;
   f.fishRev=(f.fishRev||0)+1;
   if(partner)joined=ctx.modules?.orbs?.addFish?.(p,id===12?'fish1':'fish2')||false;
   if(!joined)status(p,false,stored?item:undefined);
   if(partner&&(!joined||!heal&&reserve))noSpace(ctx,p,t);
   report({fresh,heal,stored,joined})
 }
 function table(p,f,m,t){
   if(p.ride||m.rev!==(f.fishRev||0))return;
   const list=f.tables||[];
   if(m.action==='place'){
     if(!f.mahjong||!point(m)||!Number.isInteger(m.rot)||m.rot<0||m.rot>3)return;
     if(distance(p,m)>12.4||abs(m.y-p.y)>3||distance(p,m)<1.02||
       list.some(q=>distance(q,m)<1.31&&abs(q.y-m.y)<1))return ctx.notice(p,'请在身边找一处空地');
     if(list.length>=20)return ctx.notice(p,'已放置 20 桌，请先收回一桌');
     f.tables=[...list,{id:m.rev+1,x:m.x,y:m.y,z:m.z,rot:m.rot}];
     f.mahjong--
   }else if(m.action==='retrieve'){
     const q=list.find(v=>v.id===m.id);
     if(!q||distance(p,q)>4.9||abs(p.y-q.y)>1.45)return;
     if(!f.mahjong&&!space(f))return noSpace(ctx,p,t);
     f.tables=list.filter(v=>v!==q);
     f.mahjong=(f.mahjong||0)+1
   }else return;
   f.fishRev=m.rev+1;
   status(p,false,m.action==='retrieve'?'plan-2':undefined)
 }
 function handle(p,f,m,t){
   if(m.t==='field.fresh')return fresh(p,f,m,t);
   if(m.t==='field.cast')return cast(p,f,m,t);
   if(m.t==='field.caught')return caught(p,f,m,t);
   if(m.t==='field.table')return table(p,f,m,t);
   if(m.t!=='field.snack'||m.rev!==f.fishRev||!f.fishMeals||p.hp>=maxHp||t<(p.nextSnack||0))return;
   p.nextSnack=t+1800;
   p.hp=min(maxHp,p.hp+9);f.fishMeals--;f.fishRev++;
   status(p)
 }
 return {handle,shot}
}
