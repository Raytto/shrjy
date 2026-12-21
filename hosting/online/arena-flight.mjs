// One route per match. Clients predict their own glide against actual rooftops,
// while the room owns the jump clock, deployment deadline and circle damage.
export const parkCircle=Object.freeze({x:-390,z:-375,r:860});
export const landingSites=Object.freeze([
 [-170,191],[-172,4],[-58,87],[-106,190], // D
 [-405,93],[-397,-34],[-327,50],[-407,-68], // C
 [-613,239],[-615,51], // E
 [-436,-547],[-535,-601],[-534,-470], // B
 [-536,-1068],[-450,-990] // A
].map(([x,z])=>Object.freeze({x,z})));
// Additional surveyed open ground for guided jumps. No bot is assigned the
// same seat on the ground. No generated player starts at a random wall height.
export const botSites=Object.freeze([...landingSites,...[
 [-372,-1041],[-454,-1074],[-509,-802],[-424,-684],[-500,-543],
 [-310,-479],[-425,-268],[-352,-206],[-534,-181],[-569,-21],
 [-276,62],[-598,145],[-663,154],[-489,177],[-241,153],[-197,232],[-72,138]
].map(([x,z])=>Object.freeze({x,z}))]);
const heart=landingSites.filter(p=>p.z>=-610&&p.z<=120);
// Every ring, including sudden death, drains 2% of the 100 HP maximum
// per second. The boundary moves faster in late rounds without a damage spike.
export const arenaMaxHp=100,stormCost=arenaMaxHp*.02;
const stages=[
 // Start and end in seconds, radius in metres.
 [100,228,625],[304,410,434],[488,583,288],[661,747,180],
 [825,899,106],[966,1029,61],[1087,1131,36],[1166,1200,20],[1212,1260,0]
];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,q)=>a+(b-a)*q;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const maximumFall=5.65;
export function makeFlight(seed,t){
 let s=2166136261;
 for(const c of String(seed))s=Math.imul(s^c.charCodeAt(0),16777619);
 const random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 const heading=(random()-.5)*.23;
 const route={x:parkCircle.x,z:parkCircle.z,span:810,heading,y:316,start:t,until:t+41000};
 const pool=random()<.69?heart:landingSites;
 const finish=pool[Math.floor(random()*pool.length)];
 let from=parkCircle;
 const zones=stages.map(([begin,end,r],i)=>{
   // Keep the final point reserved inside every ring. Use the spare width
   // to vary the intermediate centres, so the first hint isn't the finish.
   const f=i===stages.length-1?1:Math.min(1,(from.r-r)/(from.r-20));
   const x=mix(from.x,finish.x,f),z=mix(from.z,finish.z,f);
   const slack=Math.max(0,Math.min(from.r-r-Math.hypot(x-from.x,z-from.z),r-20-Math.hypot(x-finish.x,z-finish.z)));
   const a=random()*Math.PI*2,gap=slack*(.22+.61*random());
   const to={x:x+Math.cos(a)*gap,z:z+Math.sin(a)*gap,r};
   const out={index:i+1,begin:t+begin*1000,end:t+end*1000,from,to,dmg:stormCost};
   from=to;return out
 });
 const goals=botSites.slice();
 for(let i=goals.length-1;i>0;i--){
   const j=Math.floor(random()*(i+1));[goals[i],goals[j]]=[goals[j],goals[i]]
 }
 const guides=goals.map(goal=>{
   const along=(goal.x-route.x)*Math.sin(heading)-(goal.z-route.z)*Math.cos(heading);
   const at=t+Math.round(clamp((along/route.span+1)/2+(random()-.5)*.033,.03,.964)*(route.until-t));
   const origin=overPark(route,at),length=dist(goal,origin);
   const open=at+Math.round(1000*(length>295?1.25+random()*1.25:2.9+random()*2.5));
   let l=at+10000,h=at+39000;
   for(let k=0;k<16;k++){
     const mid=(l+h)/2;
     if(altitude(route,at,open,mid)>.08)l=mid;else h=mid
   }
   return {at,origin,goal,open,land:Math.round(h),roll:(random()-.5)*Math.min(length*.44,67)}
 });
 return {route,zones,guides}
}
export function overPark(route,t){
 const d=route.span*(2*clamp((t-route.start)/(route.until-route.start))-1);
 return {x:route.x+Math.sin(route.heading)*d,y:route.y,z:route.z-Math.cos(route.heading)*d,a:route.heading}
}
export function altitude(route,jump,open,t){
 const age=Math.max(0,(t-jump)/1000);
 const fall=Math.min(age,clamp((open-jump)/1000,0,maximumFall));
 const v=4+9.8*fall;
 const glide=age-fall,brake=Math.min(glide,.85);
 return route.y-4*fall-4.9*fall*fall-v*brake+(v-9.4)*brake*brake/1.7-9.4*(glide-brake)
}
export function interpolateRing(stage,t){
 const p=clamp((t-stage.begin)/(stage.end-stage.begin));
 const a=stage.from,b=stage.to;
 return {x:mix(a.x,b.x,p),z:mix(a.z,b.z,p),r:mix(a.r,b.r,p)}
}
export default function flight(ctx,{damage,alive,landed,stormOut}){
 const roster=new Map();
 let plan=null,zone=null,nextHurt=0;
 const phase=t=>plan.zones.find(a=>a.end>t)||plan.zones.at(-1);
 const airborne=p=>roster.get(p.slot)?.p===p;
 const circle=t=>plan?interpolateRing(phase(t),t):{...parkCircle};
 const owners=()=>[...roster.values()].map(({p,jump,open})=>({slot:p.slot,jump,open}));
 function sync(p){
   if(!plan)return;
   const t=ctx.clock();
   ctx.send(p,{t:'arena.flight.sync',route:plan.route,zone:phase(t),crew:owners(),at:t,
     self:airborne(p)?{x:p.x,y:p.y,z:p.z,a:p.a}:null})
 }
 function clear(){
   for(const {p} of roster.values())p.arenaPlane=false;
   roster.clear();plan=null;zone=null;nextHurt=0
 }
 function start(seed,t=ctx.clock()){
   clear();plan=makeFlight(seed,t);zone=plan.zones[0];nextHurt=t+1000;
   const pos=overPark(plan.route,t);
   let i=0;
   for(const p of ctx.players.values()){
     const row={p,jump:null,open:0,credit:0,stamp:t,fix:0};
     if(p.bot)row.guide=plan.guides[i++];
     roster.set(p.slot,row);p.arenaPlane=true;
     ctx.teleport(p,pos.x,pos.y,pos.z,pos.a)
   }
   for(const {p} of roster.values())if(!p.bot)sync(p)
 }
 function jump(row,t){
   if(row.jump!==null||!plan)return;
   const {p}=row;
   t=clamp(t,plan.route.start,plan.route.until);
   row.stamp=row.jump=t;row.open=row.guide?.open??t+maximumFall*1000;row.credit=5;
   const pos=overPark(plan.route,t);
   Object.assign(p,pos);
   ctx.broadcast({t:'arena.flight.jump',slot:p.slot,jump:t,open:row.open,...pos})
 }
 function down(row,x,y,z,a){
   const {p}=row;
   roster.delete(p.slot);p.arenaPlane=false;
   p.lastSafe={x,y,z,a};
   ctx.teleport(p,x,y,z,a);
   ctx.broadcast({t:'arena.flight.land',slot:p.slot});
   landed(p)
 }
 function guide(row,t){
   const {p,guide:g}=row;
   if(t>=g.land){down(row,g.goal.x,.08,g.goal.z,p.a);return}
   // Flare, then descend vertically over the surveyed patch for the last
   // 49 m. A diagonal approach here would clip nearby office roofs.
   const k=clamp((t-g.at)/(g.land-g.at-5250));
   const u=k<.81?k/.905:1-(1-k)**2/(.38*.905);
   const x=g.goal.x-g.origin.x,z=g.goal.z-g.origin.z;
   const len=Math.max(1,Math.hypot(x,z)),curve=g.roll*Math.sin(Math.PI*u)/len;
   const w=g.roll*Math.PI*Math.cos(Math.PI*u)/len;
   p.x=g.origin.x+x*u-z*curve;p.z=g.origin.z+z*u+x*curve;
   p.a=Math.atan2(x-z*w,-z-x*w)
 }
 function rescue(row){
   // A closed or frozen client cannot remain airborne to avoid combat. An
   // untrusted last Y would put the character inside a tower on reconnection.
   const {p}=row;
   const best=landingSites.reduce((a,b)=>dist(p,a)<dist(p,b)?a:b);
   down(row,best.x,.08,best.z,p.a)
 }
 function handle(p,m,t=ctx.clock()){
   const row=roster.get(p.slot);
   if(!plan||row?.p!==p||p.bot||!alive(p)||typeof m!=='object'||!m)return;
   if(row.jump===null){
     if(m.op==='jump'&&t>=plan.route.start)jump(row,t);
     return
   }
   // If an acknowledgement was missed, replay the original timestamp
   // privately. Never start another fall, move the pilot or reopen a canopy.
   if(m.retry===1&&t>=(row.replyAt||0)){
     if(m.op==='jump'){
       row.replyAt=t+650;
       ctx.send(p,{t:'arena.flight.jump',slot:p.slot,jump:row.jump,open:row.open,x:p.x,y:p.y,z:p.z,a:p.a});
       return
     }
     if(m.op==='open'&&row.open<row.jump+maximumFall*1000){
       row.replyAt=t+650;
       ctx.send(p,{t:'arena.flight.open',slot:p.slot,open:row.open});
       return
     }
   }
   if(m.op==='open'){
     if(t<row.open&&row.open===row.jump+maximumFall*1000){
       row.open=Math.max(row.jump+350,t);
       ctx.broadcast({t:'arena.flight.open',slot:p.slot,open:row.open})
     }
     return
   }
   if(m.op!=='drift'&&m.op!=='land')return;
   const {x,z,a}=m;
   if(![x,z,a].every(Number.isFinite)||Math.abs(a)>1e4)return;
   const cap=t<row.open+1000?45:26;
   const dt=clamp(t-row.stamp,0,2000)*.001;
   row.credit=Math.min(2*cap,row.credit+dt*cap);
   row.stamp=t;
   const d=Math.hypot(x-p.x,z-p.z);
   if(d>row.credit+.25||dist(m,parkCircle)>parkCircle.r+7){
     if(t>=row.fix){
       row.fix=t+500;
       ctx.send(p,{t:'arena.flight.fix',x:p.x,z:p.z})
     }
     return
   }
   row.credit-=d;
   Object.assign(p,{x,z,a});
   if(m.op==='land'){
     const y=m.y,actual=altitude(plan.route,row.jump,row.open,t);
     if(t<row.open||!Number.isFinite(y)||y< -5||y>255||Math.abs(y-Math.max(0,actual))>15)return;
     down(row,x,y,z,a)
   }
 }
 function tick(dt,t=ctx.clock()){
   if(!plan)return;
   const stage=phase(t);
   if(zone!==stage){zone=stage;ctx.broadcast({t:'arena.flight.zone',zone})}
   for(const row of roster.values()){
     const {p}=row;
     if(!alive(p)||ctx.players.get(p.id)!==p){
       roster.delete(p.slot);p.arenaPlane=false;
       ctx.broadcast({t:'arena.flight.land',slot:p.slot});continue
     }
     const at=row.guide?.at??plan.route.until;
     if(row.jump===null&&t>=at)jump(row,at);
     if(row.jump===null){Object.assign(p,overPark(plan.route,t));continue}
     const y=altitude(plan.route,row.jump,row.open,t);
     p.y=Math.max(y,0);
     if(row.guide)guide(row,t);
     else if(y< -22)rescue(row)
   }
   if(!plan||t<nextHurt)return;
   nextHurt=Math.max(nextHurt+1000,t+500);
   const c=interpolateRing(stage,t),fallen=[];
   for(const p of ctx.players.values()){
     if(!alive(p)||airborne(p))continue;
     if(!c.r||dist(p,c)>c.r+.1){
       damage(p,stage.dmg);
       if(!p.hp)fallen.push(p)
     }
   }
   // The match may clear the flight. Only let it settle after this whole pulse.
   if(fallen.length)stormOut?.(fallen)
 }
 return {start,clear,sync,tick,handle,airborne,circle}
}
