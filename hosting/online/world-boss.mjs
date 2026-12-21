// A camp is a single room-owned encounter, including its escorts and timed attacks.
// Static markers are sent on join. Only nearby players receive the moving rigs.
const catalog=[
 [1,'绒夜蛛后','软件园 D 区 · 锦江绿道',64,278,-47,248,180,'arc','web',3,['web']],
 [2,'金翅 · 短路','世纪城 · 会议中心',-101,-2067,-101,-2182,300,'storm','moth',3,['moth']],
 [3,'铁蹄 · 路障','环球中心 · 东广场',-814,-3184,-814,-3299,450,'shell','pup',4,['ram']],
 [4,'炽钳 · 岩炉','金融城 · 天府双塔',-873,-4595,-758,-4595,600,'rift','glob',4,['shell']],
 [5,'渊冠 · 沉钟','锦江宾馆 · 滨江路',-975,-11808,-860,-11808,850,'orbit','ram',4,['king']],
 [6,'烬羽 · 天龙','天府广场 · 东南角',-857,-12758,-857,-12873,1000,'rift','moth',4,['dragon']],
 [1,'斑点蛛','软件园 A 区 · 绿道',-551,-1090,-551,-975,10,'pulse',null,0,['web']],
 [2,'电翅蜂','成都南站 · 站前广场',-629,-7183,-514,-7183,45,'rapid',null,0,['moth']],
 [3,'棘背兽','太古里 · 东街',703,-12485,703,-12600,80,'bolt',null,0,['pup']]
].map(([lv,name,place,x,z,a,b,base,drop,escort,count,waves],id)=>({id,lv,name,place,x,z,a,b,base,drop,escort,count,waves}));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// Height, elevation, speed, reach, hit radius, damage, telegraph, recovery.
const moves={
 web:[5.8,0,4.3,6.6,3.4,12,900,2100],
 moth:[6.8,3.2,5.1,23,2.25,15,1050,2350],
 ram:[8,0,5.8,19,2.55,18,1140,2300],
 shell:[9,0,4.3,10,5.1,20,1280,2500],
 king:[12,0,5.3,18,5,21,1250,2200],
 dragon:[11,4,6.7,27,3.45,22,1340,2300]
};
const hp=[240,420,650,860,4600,11600];
const bossRespawnMs=600000,roamerRespawnMs=240000;
// Timed pressure is per encounter, never per player. Power, armour, healing
// and casts never inspect party size. A stronger weapon can beat the clock.
const elites={
 5:{rage:55,heal:118,light:.54,heavy:1,wind:1570,delay:2220,radius:4.6,damage:27},
 6:{rage:42,heal:320,light:.4,heavy:.92,wind:1470,delay:1860,radius:4.9,damage:32}
};
for(const s of catalog){
 const elite=elites[s.lv];
 if(elite)Object.assign(s,{rage:elite.rage,heal:elite.heal})
}
export function worldBoss(ctx,{kinds,creatures,life,street,serial,reward}){
 const camps=catalog.map(site=>({site,units:new Set(),contributors:new Map(),round:1,wave:0,until:0,mode:0,stamp:0}));
 const dirty=new Set(),pending=new Map();
 let previous=0,nextBlast=0;
 // 0 idle, 1 attacking scenery, 2 engaged, 3 respawning.
 function row(c){
   return [c.site.id,c.mode,c.stamp,c.until,c.wave,c.round];
 }
 function state(c,mode,t){
   if(c.mode===mode)return;
   c.mode=mode;c.stamp=t;dirty.add(c)
 }
 function available(c,t){
   if(!c.until)return true;
   if(t<c.until)return false;
   const due=c.until;
   c.until=0;c.round++;state(c,0,due);
   return true
 }
 function states(){
   // Empty rooms skip field ticks. Resolve elapsed cooldowns before the
   // very first join/resume snapshot, without spawning distant actors.
   const t=ctx.clock();
   for(const c of camps)available(c,t);
   // The sole listener already gets this snapshot in field.init. Preserve
   // pending changes for existing observers when others are still here.
   if(ctx.players.size===1)dirty.clear();
   return camps.map(row)
 }
 function flush(){
   if(!dirty.size)return;
   ctx.broadcast({t:'field.boss',states:Array.from(dirty,row)});
   dirty.clear()
 }
 function make(c,t,index){
   const s=c.site,lead=index===0,role=lead?(s.count?1:2):0;
   const type=lead?s.waves[c.wave]:s.escort,kind=type==='dragon'?'king':type;
   const giant=role===1,stats=moves[type];
   const height=giant?stats[0]:kinds[kind][2],air=giant?stats[1]:kind==='moth'?2.4:0;
   const health=giant?hp[s.lv-1]:kinds[kind][0];
   const phi=2*Math.PI*index/(s.count||1)+.35,reach=lead?0:8;
   const id=serial(),x=s.x+Math.sin(phi)*reach,z=s.z+Math.cos(phi)*reach;
   const n={id,camp:s.id,role,kind,type,x,z,y:0,home:{x,z,y:0},a:Math.atan2(s.a-s.x,s.b-s.z),hp:health,top:health,
      hit:0,swing:t+1050+index*290,height,air,speed:giant?stats[2]:kinds[kind][1]*1.34};
   if(giant&&elites[s.lv])n.elite=elites[s.lv];
   c.units.add(n);creatures.set(id,n);
   if(lead)c.lead=n
 }
 function clear(c){
   for(const n of c.units)creatures.delete(n.id);
   c.units.clear();c.lead=null;c.contributors.clear();c.wave=0;c.focus=null;c.hit=0
 }
 function engage(c,p,t){
   c.focus=p.id;c.hit=t;state(c,2,t)
 }
 function scale(n,gun){
   if(!n.elite)return 1;
   return ['pulse','rapid','fist'].includes(gun)?n.elite.light:n.elite.heavy
 }
 function hit(n,p,t){
   const c=camps[n.camp];
   if(!c||!c.units.has(n)||c.until)return;
   engage(c,p,t);
   c.contributors.set(p.id,t);
   if(n.hp>0)return;
   if(!creatures.delete(n.id))return;
   c.units.delete(n);
   ctx.broadcast({t:'field.kill',id:n.id,slot:p.slot});
   if(!n.role)return;
   const s=c.site;
   if(c.wave+1<s.waves.length){
     c.wave++;make(c,t,0);dirty.add(c);return
   }
   // Consume this generation before crediting one final blow. Replays and
   // radial hits queued against stale ids cannot produce another drop.
   c.until=t+(n.role===1?bossRespawnMs:roamerRespawnMs);
   state(c,3,t);
   reward(n,p,t,s,c.contributors);
   clear(c)
 }
 function warn(n,p,t,near){
   const e=n.elite;
   if(e&&n.swing<=t&&(distance(n,p)>moves[n.type][3]||!n.strike||n.raging)){
     // Mark the ground once. The fixed targets are sent to every observer.
     // A group member taking another player's path can be hit, but not twice.
     const aims=[];
     for(const a of [p,...near]){
       if(aims.length===6)break;
       if(a.ride||a.hp<=0||Math.abs(a.y)>3.6||distance(a,n)>140||life.protectedNow(a,t)
         ||ctx.ward?.hit(n,a)||ctx.school?.hit(n,a)||!street.visible(n,a)||aims.some(([x,z])=>Math.hypot(a.x-x,a.z-z)<1.2))continue;
       aims.push([a.x,a.z])
     }
     if(aims.length){
       const [x,z]=aims[0],wind=e.wind-(n.hp<n.top*.5?100:0);
       n.cast={x,z,y:0,radius:e.radius,at:t+wind,wind,damage:e.damage+(n.raging?10:0),aims};
       n.swing=t+wind+(n.raging?940:n.hp<n.top*.5?e.delay*.74:e.delay);
       n.strike=true
     }
     return
   }
   const giant=n.role===1,skill=giant?moves[n.type]:null;
   const reach=giant?skill[3]:1.7+n.height*.44;
   const r=distance(n,p);
   if(r>reach||n.swing>t||Math.abs(p.y)>4||!street.visible(n,p)||ctx.ward?.hit(n,p)||ctx.school?.hit(n,p))return;
   const wind=giant?skill[6]:520;
   const radius=giant?skill[4]:1.58;
   n.cast={x:p.x,y:p.y,z:p.z,radius,at:t+wind,wind,damage:giant?skill[5]:n.role?12:8};
   // Freeze the attack's actual footprint when the wind-up begins. Walking
   // out before impact works even when the group changes its primary target.
   if(giant&&(n.type==='ram'||n.type==='dragon')){
     n.cast.line=[n.x,n.z,p.x,p.z]
   }else if(giant&&n.type==='moth'){
     const u=Math.cos(n.a)*6,v=-Math.sin(n.a)*6;
     n.cast.line=[p.x-u,p.z-v,p.x+u,p.z+v]
   }
   n.strike=false;n.swing=t+wind+(giant?skill[7]:1840)
 }
 function lineContact(q,p){
   const [x,z,b,d]=q.line,dx=b-x,dz=d-z;
   const k=Math.min(1,Math.max(0,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz||1)));
   return {x:x+dx*k,z:z+dz*k}
 }
 function inside(q,p){
   if(q.aims)return q.aims.some(([x,z])=>Math.hypot(x-p.x,z-p.z)<=q.radius);
   return distance(q.line?lineContact(q,p):q,p)<=q.radius
 }
 // Evaluate the frozen source and the ground mark at release and again at
 // settlement. Overlapping circles can hit through any unobstructed mark.
 // Outside every circle, keep the peer's motion-history verdict and check
 // the nearest mark for obstruction instead of imposing a second range test.
 function schoolStops(n,q,p){
   const s=ctx.school;
   if(!s)return false;
   if(s.hit(n,p))return true;
   if(!q.aims){
     if(s.hit(n,q)||s.hit(q,p))return true;
     if(!q.line)return false;
     // The moth's lateral sweep can clip a corner even when both direct
     // rays are clear. Check only the part leading to this contact.
     const a=lineContact(q,p);
     return s.hit(q,a)||s.hit(a,p)
   }
   let nearest=Infinity,blocked=false;
   for(const [x,z] of q.aims){
     const d=(x-p.x)**2+(z-p.z)**2;
     if(d>=nearest&&d>q.radius**2)continue;
     const a={x,z},stop=s.hit(n,a)||s.hit(a,p);
     if(!stop&&d<=q.radius**2)return false;
     if(d<nearest){nearest=d;blocked=!!stop}
   }
   return blocked
 }
 // Only a released cast can grant a receiver a single yes/no decision.
 // The room owns the source, damage, order and grace interval. Keep the
 // original socket and warp generation even when the same account resumes.
 function eligible(p,t){
   return p.nodeHits===true&&p.ws&&!p.disconnected&&p.started&&!p.hidden&&!p.activity&&!p.transit&&
     !p.ride&&p.hp>0&&ctx.players.get(p.id)===p&&!life.protectedNow(p,t)
 }
 function settle(p,t){
   const list=pending.get(p);if(!list)return;
   while(list.length){
     const v=list[0];
     if(v.ws!==p.ws||v.shift!==p.shift||t>=v.at+1200||v.at<(p.mobGrace||0)||!eligible(p,t)){
       list.shift();continue
     }
     if(v.hit==null)break;
     list.shift();
     if(v.hit&&!schoolStops(v.source,v.cast,p)){
       p.mobGrace=v.at+700;
       life.hurt(p,v.damage,v.source,t)
     }
   }
   if(!list.length){pending.delete(p);return}
   // On a busy socket the first reply may not have entered the queue.
   // Ask for the recorded verdict once, never for a second collision test.
   for(const v of list)if(v.hit==null&&!v.retried&&t>=v.at+420){
     v.retried=true;
     ctx.send(p,{t:'field.blast',event:v.event,unit:v.unit,retry:1})
   }
 }
 function ack(p,m,t){
   if(!Number.isSafeInteger(m.event)||m.hit!==0&&m.hit!==1)return;
   const v=pending.get(p)?.find(o=>o.event===m.event);
   if(!v||v.hit!=null||t<v.at)return;
   v.hit=m.hit;settle(p,t)
 }
 function impact(n,near,t){
   const q=n.cast;
   if(t<q.at)return;
   n.cast=null;
   if(ctx.ward?.inside(q)||ctx.ward?.hit(n,q))return;
   if(q.aims&&ctx.school){
     // The event can open during wind-up. Cancel only affected marks.
     q.aims=q.aims.filter(([x,z])=>!ctx.school.hit(n,{x,z}));
     if(!q.aims.length)return;
     [q.x,q.z]=q.aims[0]
   }else if(ctx.school?.hit(n,q))return;
   const blast={t:'field.blast',unit:n.id,x:q.x,z:q.z,y:q.y,r:q.radius,line:q.line,aims:q.aims};
   const source={x:n.x,y:n.y,z:n.z};
   for(const p of near){
     if(p.nodeHits===true){
       if(t<(p.mobGrace||0)||!eligible(p,t)||schoolStops(source,q,p)){ctx.send(p,blast);continue}
       const event=++nextBlast;
       if(!pending.has(p))pending.set(p,[]);
       pending.get(p).push({event,unit:n.id,at:t,source,cast:q,damage:q.damage,ws:p.ws,shift:p.shift});
       ctx.send(p,{...blast,event,at:t,origin:[source.x,source.y,source.z]});
       continue
     }
     if(distance(n,p)<165)ctx.send(p,blast);
     if(p.ride||p.hp<=0||life.protectedNow(p,t)||t<(p.mobGrace||0)||Math.abs(q.y-p.y)>3.6||!inside(q,p)||
       ctx.ward?.hit(n,p)||schoolStops(n,q,p)||street.blocked(p.x,p.z,p.y,-.05)||!street.visible(n,p))continue;
     p.mobGrace=t+700;
     life.hurt(p,q.damage,n,t)
   }
   if(n.role===1&&n.type==='ram')n.dash={x:q.x,z:q.z,until:t+650}
 }
 function move(n,target,step){
   const before={x:n.x,y:n.y,z:n.z};
   street.move(n,{x:target.x,y:0,z:target.z},step);
   if(ctx.ward?.inside(n)||ctx.ward?.hit(before,n))Object.assign(n,before)
 }
 function update(c,near,t,dt){
   const s=c.site;
   if(!available(c,t))return;
   if(!near.length){
     if(c.mode===2&&t-c.hit<8000)return;
     state(c,0,t);
     if(c.units.size)clear(c);
     return
   }
   if(!c.units.size)for(let i=0;i<=s.count;i++)make(c,t,i);
   let target=null,best=Infinity,active=false;
   for(const p of near){
     const d=distance(p,s);
     if(d<90&&s.count)active=true;
     // Opening a floating inventory cannot erase a live pack or reset its
     // health. Keep pursuing while read-only. Fire and melee stay gated by
     // field.mjs, and spawn / track protection is always respected.
     const reading=p.reading&&c.mode===2&&!(p.invuln>t)&&!ctx.ward?.inside(p)&&!ctx.school?.inside(p);
     if(p.ride||!reading&&life.protectedNow(p,t)||Math.abs(p.y)>5||street.blocked(p.x,p.z,p.y,-.05))continue;
     const pursuit=c.mode===2,provoked=pursuit&&p.id===c.focus&&t-c.hit<8000;
     if(d>(provoked?220:pursuit?110:s.count?28:13))continue;
     if(!pursuit&&(!street.visible(c.lead,p)||ctx.ward?.hit(c.lead,p)||ctx.school?.hit(c.lead,p)))continue;
     const rank=provoked?-1:d;
     if(rank<best){best=rank;target=p}
   }
   if(target&&c.mode!==2)engage(c,target,t);
   if(!target&&c.mode===2&&t-c.hit>=8000){
     clear(c);state(c,active?1:0,t);return
   }
   if(c.mode!==2)state(c,active?1:0,t);
   for(const n of c.units){
     if(n.elite&&c.mode===2&&t>=c.stamp+n.elite.rage*1000){
       n.raging=true;
       n.regen=(n.regen||0)+dt*n.elite.heal;
       const restored=Math.floor(n.regen);
       n.hp=Math.min(n.top,n.hp+restored);n.regen-=restored
     }
     if(n.stop>t){n.cast=null;n.dash=null;continue}
     if(n.dash){
       const gap=distance(n,n.dash);
       if(t<n.dash.until&&gap>2.5){
         move(n,n.dash,Math.min(dt*34,gap-2.5));continue
       }
       n.dash=null
     }
     if(n.cast){impact(n,near,t);continue}
     if(!target){
       if(n.role===1)continue;
       const angle=t*.00036+n.id*1.7,r=n.role?5:1.72;
       const to={x:n.home.x+r*Math.sin(angle),z:n.home.z+r*Math.cos(angle)};
       if(distance(n,to)>.39)move(n,to,dt*n.speed*.48);
       continue
     }
     n.a=Math.atan2(target.x-n.x,target.z-n.z);
     const d=distance(n,target),stop=n.role===1?moves[n.type][3]*.74:1+n.height*.35;
     if(d>stop&&(distance(n,s)<110||distance(target,s)<100))move(n,target,Math.min(dt*n.speed,d-stop));
     warn(n,target,t,near)
   }
 }
 function tick(active,t){
   for(const p of pending.keys())settle(p,t);
   const dt=Math.min(.22,Math.max(0,(t-previous)/1000));previous=t;
   for(const c of camps){
     const r=c.mode===2?220:158;
     update(c,active.filter(p=>Math.abs(p.z-c.site.z)<r&&distance(p,c.site)<r),t,dt)
   }
   flush()
 }
 function pose(n){
   const q=n.cast;
   const meta=[n.camp,n.role,n.top,n.height,n.air];
   if(q)meta.push(q.at,q.wind,q.x,q.z,q.radius,q.line,q.aims);
   return meta
 }
 return {tick,hit,pose,catalog,scale,states,ack,
   reserved:p=>catalog.some(s=>Math.abs(s.z-p.z)<184&&distance(s,p)<184)}
}
