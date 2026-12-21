// This module is server-only. It is never appended to the browser bundle.
// A round owns its pawns, consumables and projectiles. It does not import
// player field data, the city wallet, vehicles or the regular battle royale.
import {campusField} from './campus-field.mjs';
import {campusRays} from './campus-cs-rays.mjs';
const W=campusField(),{sin,cos,abs,hypot,atan2,min,max,round,PI}=Math;
const q=x=>round(x*100)/100,angle=x=>atan2(sin(x),cos(x));
const distance=W.gap;
let nav;
function navigation(){
 if(nav)return nav;
 const pts=[];
 for(const b of W.blocks)for(const u of [-1,1])for(const v of [-1,1]){
  const x=b.x+u*(b.w+.96),z=b.z+v*(b.d+.96);
  if(W.free(x,z,.73))pts.push({x,z,index:pts.length,edges:[]})
 }
 for(const a of pts)for(let i=a.index+1;i<pts.length;i++){
  const b=pts[i],d=distance(a,b);
  if(d>86||!W.clear(a,b))continue;
  a.edges.push([b.index,d]);b.edges.push([a.index,d])
 }
 return nav=pts
}
function route(p,goal){
 if(W.clear(p,goal))return goal;
 const graph=navigation(),dist=new Float32Array(graph.length).fill(Infinity);
 const first=new Int16Array(graph.length),closed=new Uint8Array(graph.length);
 for(const a of graph){
  const d=distance(p,a);
  if(d<51&&W.clear(p,a)){dist[a.index]=d;first[a.index]=a.index}
 }
 for(let n=0;n<graph.length;n++){
  let best=-1,low=Infinity;
  for(let i=0;i<graph.length;i++){
   if(closed[i]||dist[i]>=low)continue;
   const d=dist[i]+distance(graph[i],goal);if(d<low){low=d;best=i}
  }
  if(best===-1)break;
  const a=graph[best];closed[best]=1;
  if(W.clear(a,goal))return graph[first[best]];
  for(const [j,d] of a.edges){
   const next=dist[best]+d;
   if(!closed[j]&&next<dist[j]){dist[j]=next;first[j]=first[best]}
  }
 }
 return goal
}
export function campusRound(names,seed=1,judges=null){
 let rand=seed>>>0||1;
 const random=()=>((rand=(Math.imul(rand,1664525)+1013904223)>>>0)/4294967296);
 const order=W.starts.slice();
 for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 const side=random()>.5?1:-1;
 const bots=['辣椒面','银杏叶','青羊队长','冰粉师傅','东风骑手','团子','龙门阵','锦江风'];
 const heroes=order.map((spawn,i)=>({...spawn,idx:i,name:names[i]||bots[i],bot:i>=names.length,
  hp:100,armour:0,gun:0,ammo:0,stock:0,med:0,hits:0,kills:0,cool:0,firing:0,pitch:0,
  action:'',until:0,lastHit:-10,lastDmg:-10,source:-1,input:null,seq:-1,think:0,target:-1,rank:0}));
 const supplies=new Set(W.items.map(i=>i.id)),feed=[],ranked=[];
 let time=-3.5,left=heroes.length,done=false,serial=0;
 navigation();
 function eliminate(p,by,cause){
  if(!p||p.rank||done)return;
  p.hp=0;p.rank=left--;p.input=null;p.action='';
  if(by&&by!==p)by.kills++;
  const line=[++serial,p.idx,by?.idx??-1,cause,round(time*10)];
  feed.push(line);if(feed.length>4)feed.shift();
  ranked.push({idx:p.idx,rank:p.rank,kills:p.kills,cause,by:by?.idx??-1});
  if(left<=1){
   done=true;
   const winner=heroes.find(h=>h.hp>0);
   if(winner){winner.rank=1;ranked.push({idx:winner.idx,rank:1,kills:winner.kills,cause:'won',by:-1})}
  }
 }
 function harm(p,n,by=null){
  if(done||p.hp<=0)return;
  if(by){
   const block=min(p.armour,Math.ceil(n*.62));p.armour-=block;n-=block;
   by.hits++;by.lastHit=time
  }
  p.hp=max(0,p.hp-n);p.lastDmg=time;p.source=by?.idx??-1;
  if(!p.hp)eliminate(p,by,by?'hit':'zone')
 }
 function nearest(p,limit=3.25,accept=()=>true){
  let pick=null;
  for(const i of supplies){
   const item=W.items[i],d=distance(item,p);
   if(d<limit&&accept(item)&&W.clear(p,item,.1)){pick=item;limit=d}
  }
  return pick
 }
 const fits=(p,k)=>k<=4||k===5&&p.armour<75||k===6&&p.med<3||k===7&&p.gun>0&&p.stock<220;
 function pickup(p){
  const item=nearest(p,3.25,q=>fits(p,q.k));
  if(!item)return false;
  const k=item.k,g=W.guns[k];
  if(k<=4){
   if(p.gun===k)p.stock=min(220,p.stock+g.reserve);
   else{p.gun=k;p.ammo=g.size;p.stock=g.reserve;p.cool=time+.17}
  }else if(k===5)p.armour=75;
  else if(k===6)p.med++;
  else p.stock=min(220,p.stock+W.guns[p.gun].size*2);
  p.action='';supplies.delete(item.id);return k
 }
 function use(p,op){
  if(done||!p||p.hp<=0||time<0)return false;
  if(op==='pick')return pickup(p);
  if(p.action)return false;
  if(op==='heal'&&p.med&&p.hp<100){p.action='heal';p.until=time+1.68;return true}
  if(op==='reload'&&p.gun&&p.ammo<W.guns[p.gun].size&&p.stock){
   p.action='reload';p.until=time+W.guns[p.gun].reload;return true
  }
  return false
 }
 function trigger(h){
  if(time<h.cool||h.action||done)return;
  const k=h.gun&&(h.ammo||h.stock)?h.gun:0,g=W.guns[k];
  if(k&&h.ammo===0){use(h,'reload');return}
  if(k)h.ammo--;
  h.cool=time+g.wait;h.firing++;
  // Freeze the firing instant. A later vote cannot supply a position,
  // change a weapon, spend another round or hit a newly arrived target.
  const live=heroes.reduce((bits,p)=>p.hp?bits|1<<p.idx:bits,0);
  const board=heroes.map(p=>[q(p.x),q(p.z)]);
  const shot=[0,0,h.idx,k,live,round(Math.tan(h.pitch)*1e6)];
  for(let i=0;i<g.n;i++)shot.push(round((h.a+(random()-.5)*2*g.spread)*1e7));
  function resolve(vote){
   if(!vote||!h.hp||done)return;
   const impact=new Map();
   for(let i=0;i<g.n;i++){
    const j=((vote>>>(4*i))&15)-1,victim=heroes[j];
    if(!victim?.hp||victim===h||!(live&(1<<j)))continue;
    let power=g.power;
    if(k===3){
     const a=shot[6+i]*1e-7,x=board[j][0]-board[h.idx][0],z=board[j][1]-board[h.idx][1];
     if(x*sin(a)-z*cos(a)>13)power*=.55
    }
    impact.set(victim,(impact.get(victim)||0)+round(power*(h.bot?.54:1)))
   }
   for(const [other,power] of impact)harm(other,power,h)
  }
  if(!judges?.submit(shot,board,resolve))resolve(campusRays(W,board,shot))
 }
 function input(idx,data){
  const p=heroes[idx];
  if(!p||p.bot||!p.hp||done||!Number.isSafeInteger(data.seq)||data.seq<=p.seq||
     ![data.u,data.v,data.a,data.pitch].every(Number.isFinite)||
     abs(data.u)>1.01||abs(data.v)>1.01||abs(data.a)>1e5||abs(data.pitch)>.95)return false;
  p.seq=data.seq;p.a=angle(data.a);p.pitch=data.pitch;
  p.input={u:data.u,v:data.v,fast:data.fast===true,fire:data.fire===true,expires:time+.36};
  return true
 }
 function think(p,c){
  if(p.med&&p.hp<54&&distance(p,c)<c.r)use(p,'heal');
  if(!p.gun||!p.ammo&&!p.stock||p.armour<40||!p.med)pickupBot(p);
  let threat=null,d=72;
  for(const victim of heroes){
   if(!victim.hp||victim===p)continue;
   const r=distance(victim,p);
   if(r<d&&W.clear(p,victim,0)){d=r;threat=victim}
  }
  const evade=distance(p,c)>c.r-max(4,c.r*.18),g=W.guns[p.gun];
  const seek=(!p.gun||!p.ammo&&!p.stock)?nearest(p,44,it=>it.k<=4||p.gun&&it.k===7):null;
  let goal=evade?c:seek||threat;
  if(!goal)goal=heroes.filter(v=>v.hp>0&&v!==p).sort((q,r)=>distance(q,p)-distance(r,p))[0]||c;
  const target=route(p,goal),r=distance(p,target)||1;
  let x=(target.x-p.x)/r,z=(target.z-p.z)/r;
  const canHit=threat&&d<g.range&&time>4;
  if(canHit&&!evade&&p.gun&&d<min(g.range*.85,34)){
   const side=sin(p.idx+time*1.17)>0?1:-1,dx=x;
   x=z*side*.45;z=-dx*side*.45
  }
  const aim=canHit?atan2(threat.x-p.x,p.z-threat.z):atan2(x,-z);
  p.a=angle(aim+(canHit?(random()-.5)*.17:0));p.pitch=0;
  p.input={u:x,v:z,fire:!!canHit&&random()>.44,fast:evade,expires:time+.6};
  p.think=time+.19+random()*.18
 }
 function pickupBot(p){
  const empty=!p.ammo&&!p.stock;
  const item=nearest(p,3.25,q=>!p.gun||empty?q.k<=4||p.gun&&q.k===7:q.k===5&&p.armour<40||q.k===6&&!p.med);
  if(!item)return;
  supplies.delete(item.id);
  if(item.k<=4){p.gun=item.k;p.ammo=W.guns[item.k].size;p.stock=W.guns[item.k].reserve}
  else if(item.k===5)p.armour=75;
  else if(item.k===7)p.stock=W.guns[p.gun].size*2;
  else p.med++
 }
 function step(dt){
  if(done||dt<=0)return;
  time+=dt;if(time<0)return;
  const c=W.circle(time,side);
  for(const p of heroes){
   if(done)break;
   if(!p.hp)continue;
   if(p.action&&time>=p.until){
    if(p.action==='heal'){p.med--;p.hp=min(100,p.hp+46)}
    else{
     const amt=min(W.guns[p.gun].size-p.ammo,p.stock);p.ammo+=amt;p.stock-=amt
    }
    p.action=''
   }
   if(p.bot&&p.think<=time)think(p,c);
   const i=p.input;
   if(i&&i.expires>=time){
    W.move(p,i.u,i.v,dt*(p.action==='heal'?.35:1),i.fast&&!i.fire);
    if(i.fire)trigger(p)
   }
   if(c.r<=0||distance(p,c)>c.r)harm(p,dt*c.damage)
  }
 }
 function tick(dt){
  if(!(dt>0)||!Number.isFinite(dt)||done)return;
  const duration=min(.25,dt),n=Math.ceil(duration/.04);
  for(let i=0;i<n&&!done;i++)step(duration/n)
 }
 function frame(){
  return {time:q(time),side,left,items:[...supplies],feed,
   list:heroes.map(h=>[q(h.x),q(h.z),q(h.a),Math.ceil(h.hp),h.armour,h.gun,h.ammo,h.stock,h.med,h.kills,h.firing,
     h.action==='heal'?1:h.action==='reload'?2:0,h.action?q(max(0,h.until-time)):0,q(h.lastHit),q(h.lastDmg),h.source,h.seq])}
 }
 return {heroes,supplies,ranked,side,input,tick,frame,get left(){return left},act:(idx,op)=>use(heroes[idx],op),
  forfeit(idx){eliminate(heroes[idx],null,'quit')},get done(){return done},get time(){return time}}
}
