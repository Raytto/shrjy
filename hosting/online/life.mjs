// Street-only services. The account JSON and its ledger are flushed in one SQLite
// transaction by room.mjs. No addresses, coordinates, time or prices come from a UI.
import {randomUUID} from 'node:crypto';
import {callMS,callState,companyCalls} from './company-calls.mjs';
import {cakeStall} from './cake-stall.mjs';
import {fare} from './motor-market.mjs';
import blocks from './rubble-map.mjs';

// id, name, price, top floor, flat, lift top, bottom yaw. Ground vestibule
// shares the upper landing's horizontal coordinates. Anyone may visit on foot.
export const residences=[
 ['fuqin','抚琴北一巷',400000,8,[-2905,22.886,-14482.25,-2.45],[-2901.5,22.886,-14477.2,-1.570796],2.84],
 ['xiangnian','香年广场',614304,35,[-903.13,132.806,-523.2,1.570796],[-903.8,132.806,-518.5,0],-1.872389],
 ['yuanda','远大海湾云锦',5841000,39,[184,127.886,620.25,.691593],[180.5,127.886,615.2,1.570796],-.301593],
 ['yintai','银泰中心 · 华悦府',10890000,46,[-472.55,168.956,-4933.8,2.649204],[-470.2,168.956,-4953.5,-3.141593],1.269204],
 ['luhu','麓湖 · 鸿鹄岸',11970000,27,[425,89.126,8657.75,-2.45],[428.5,89.126,8662.8,-1.570796],2.84],
 ['parkc','园区公寓 · C 区',58800,8,[-422,25.406,76.75,-2.45],[-418.5,25.406,81.8,-1.570796],2.84,0],
 ['xidun','希顿公馆 · 城景套间',168000,20,[-690,71.906,-1026.25,-2.45],[-686.5,71.906,-1021.2,-1.570796],2.84,1],
 ['royal','皇庭国际 · 观景公寓',498000,25,[-899.75,84.206,-1690,-.879204],[-904.8,84.206,-1686.5,0],-1.872389,2]
].map(([id,name,price,floor,home,up,a,legacy],index)=>({
 id,name,price,floor,home,up,legacy,down:[up[0],.206,up[2],a],parcel:'a'+(7501+index)
}));
const directory=residences.map(({id,name,price,floor})=>({id,name,price,floor}));
// Surveyed D4 3F desk centres, in rendering order. A negative orientation
// faces the other bank. The seat seed mirrors detailOffices, down to the mm.
// Quotes include the centres for a client-side integrity check, never a warp target.
const outer=[-145.642,-141.322,-136.984,-132.823,-128.316,-123.813,-119.377,-115.387,-111.043,-106.666,-102.547,-97.909,-93.529,-89.188];
const inner=[-126.475,-121.639,-116.803,-111.967,-107.131,-102.295];
const bank=(xs,z,a=1)=>xs.map(x=>[x,z,a]);
const layout=[
 ...bank(outer.filter(x=>x!==-102.547),158.752),...bank(inner,172.771),[-135.55,187.939,1],
 ...bank(outer,223.648,-1),...bank(inner,209.629),[-135.55,194.461,1]
];
export const officeStops=layout.flatMap(([x,z,a],row)=>Array.from({length:6},(_,i)=>{
 const column=i>>1,side=i%2?1:-1,seed=((266+row)*11+column*3+(side===1?0:4))%16;
 return [x+a*side*(1.14+seed*.013),8.293,z-a*(column-1)*1.875,-(a+(side<0?2:0))*Math.PI/2]
}));
const gap=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
function assign(ctx,p,blocked){
 if(!Array.isArray(blocked)||blocked.length>officeStops.length||blocked.some(i=>!Number.isInteger(i)||!officeStops[i]))return null;
 const skip=new Set(blocked),others=[];
 for(const q of ctx.players.values()){
   if(q!==p&&q.started&&!q.disconnected&&q.hp>0&&Math.abs(q.y-8.293)<1.6)others.push([q.x,q.y,q.z])
 }
 // Stable preference per account. Prefer one empty chair of elbow room.
 let key=0;
 for(const c of String(p.id))key=(Math.imul(key,31)+c.charCodeAt(0))>>>0;
 const own=key%officeStops.length;
 let best=null,score=Infinity;
 for(const [i,at] of officeStops.entries()){
   if(skip.has(i)||others.some(q=>gap(at,q)<1.38))continue;
   const d=gap(at,officeStops[own])+(others.some(q=>gap(at,q)<2.45)?3.9:0);
   if(d<score){best={seat:i,reassigned:i!==own};score=d}
 }
 return best
}
const rank=2,entrance=[-158.1,.12,191.3];
export const stepMS=[4600,5400,5600];
const arrive=(p,pos,h=3.3)=>Math.hypot(p.x-pos[0],p.z-pos[2])<=h&&Math.abs(p.y-pos[1])<2.2;
const available=p=>p.started&&p.hp>0&&!p.ride&&!p.activity&&!p.transit&&!p.disconnected&&!p.hidden;
// First 31 catalogue entries retain their persisted bit indices. Newer
// entries use a flag on the receipt and can only be read after delivery.
const lastInvitation=38;
const state=p=>p.data.life??={homes:[],read:0,called:0,round:0,shifts:0,work:null};
const groundOK=(ctx,k,l)=>Number.isInteger(k)&&blocks[k]&&l>=0&&l<(ctx.modules.rubble?.levels?.(k)??blocks[k][3]);
// Validate the physical building, oriented footprint and storey at the last
// accepted player position. D4 uses the actual 4.125 m articulated floor grid.
function inOffice(ctx,p,i){
 if(!Number.isInteger(i)||i<0||i>=blocks.length||!blocks[i])return false;
 const [x,z,,n,,,w,d,c,s,h]=blocks[i],dx=p.x-x,dz=p.z-z;
 if(!n||!w||!d||!h||p.y<-.2||p.y>h+1.3||Math.abs(dx*c-dz*s)>w*.5+1.4||Math.abs(dx*s+dz*c)>d*.5+1.4)return false;
 const step=i<3?4.125:i<6?3.956:h/n;
 if(i<6&&Math.abs(p.y-Math.round(p.y/step)*step)>1.2)return false;
 return groundOK(ctx,i,Math.max(0,Math.floor((p.y+.6)/step)))
}
export default function life(ctx){
 const {send,save,clock,teleport,earn,pay}=ctx;
 const sessions=new WeakMap(),calls=companyCalls(ctx),stall=cakeStall(ctx);
 // A collapse is originated by the room, never a claimed client hit.
 // Record only accepted positions, cancel on warp or when leaving active play.
 const falling=new Map();
 const standing=r=>!ctx.modules.rubble?.wingDown?.(r.parcel);
 function collapse(key,boxes){
   if(!residences.some(r=>r.parcel===key))return;
   for(const p of ctx.players.values()){
     if(!available(p)||p.y<4||p.fly)continue;
     const onDeck=boxes.some(([x,z,w,d,c,s,,top])=>{
       const a=p.x-x,b=p.z-z;
       return Math.abs(p.y-top)<1.06&&Math.abs(a*c+b*s)<=w+.38&&Math.abs(b*c-a*s)<=d+.38
     });
     if(onDeck)falling.set(p,{shift:p.shift,start:p.y,y:p.y,time:clock(),moved:clock()})
   }
 }
 function tick(dt,now){
   calls.tick(dt,now);
   for(const [p,v] of falling){
     if(!available(p)||p.fly||v.shift!==p.shift||now-v.time>20000){falling.delete(p);continue}
     if(Math.abs(v.y-p.y)>.22){v.moved=now;v.y=p.y}
     const drop=v.start-p.y;
     if(drop<3.5||p.y>.8&&now-v.moved<430)continue;
     falling.delete(p);
     ctx.modules.field?.estateFall?.(p,drop,now)
   }
 }
 function registerLegacy(p,id,notify=true){
   const r=residences.find(o=>Number.isInteger(id)&&o.legacy===id);
   if(!r)return;
   const v=state(p);
   if(v.homes.includes(r.id))return;
   v.homes.push(r.id);save(p);
   if(notify)reply(p,'init','',{directory,stepMS,callMS})
 }
 function session(p){
   if(!sessions.has(p))sessions.set(p,{key:randomUUID(),call:null,quote:null});
   return sessions.get(p)
 }
 function reply(p,action='',text='',extra={}){
   const s=session(p),v=state(p);
   send(p,{t:'life.state',now:clock(),key:s.key,action,text,read:v.read,...(action==='init'?{post:v.post||[]}:{}),...callState(v),shifts:v.shifts,
     homes:v.homes,work:v.work,call:s.call,...extra})
 }
 function join(p){
   const s=session(p);s.key=randomUUID();s.quote=null;
   calls.join(p,s,state(p));
   // Fold a 2.8.0 shift into the three new deliverables once. A pending
   // verification keeps its original deadline and can still be paid once.
   const v=state(p),w=v.work;
   registerLegacy(p,p.data.field?.home,false);
   if(w&&!w.version){
     w.version=2;w.step=Math.ceil(w.step/2);
     w.side=(w.side&12)|(w.side&1?4:0)|(w.side&2?1:0);
     if(w.until>clock())w.until=Math.min(w.until,clock()+stepMS[w.step-1]);
     save(p)
   }
   reply(p,'init','',{directory,stepMS,callMS})
 }
 function end(p){calls.pause(p,sessions.get(p));sessions.delete(p)}
 const freeTrip=p=>available(p)&&!p.data.field?.job&&!ctx.modules.motor?.driving?.(p)&&!ctx.modules.motor?.hasCab?.(p);
 function handle(p,m){
   const v=state(p),s=session(p),now=clock();
   calls.expire(p,s,now);
   const bad=text=>reply(p,'error',text);
   if(m.t==='life.sync')return reply(p,'init','',{directory,stepMS,callMS,cake:stall.view(s)});
   // A local discovery is a bounded, private bookmark. It never awards a
   // prize, starts an activity or sends a message to another account.
   if(m.t==='life.inbox'){
     if(m.key!==s.key||!p.started||p.hidden||p.disconnected||
        !Number.isInteger(m.i)||m.i<0||m.i>lastInvitation||!Number.isInteger(m.minute)||m.minute<0||m.minute>=1440||
        m.pin!==null&&(!Number.isInteger(m.pin)||m.pin<0||m.pin>99999))return;
     if((m.i<31&&(v.read&(1<<m.i)))||v.post?.some(d=>d.i===m.i))return;
     (v.post??=[]).push({i:m.i,minute:m.minute,pin:m.pin});save(p);
     return
   }
   if(m.t==='life.read'){
     if(!Number.isInteger(m.i)||m.i<0||m.i>lastInvitation)return;
     const d=v.post?.find(d=>d.i===m.i);
     if(m.i>=8&&!d)return;
     if(m.i>=31){
       if(!d.opened){d.opened=true;save(p)}
       return reply(p,'read','',{opened:m.i})
     }
     if(!(v.read&(1<<m.i))){v.read|=1<<m.i;save(p)}
     return reply(p,'read')
   }
   if(!p.started||p.hp<=0||p.hidden||p.disconnected||p.activity||p.transit)return bad('当前状态不能办理');
   if(m.t==='life.lift'){
     const r=residences.find(r=>r.id===m.id);
     if(!r||!available(p)||typeof m.top!=='boolean'||!arrive(p,m.top?r.down:r.up,3.05))return bad('请靠近本层电梯');
     if(!standing(r))return bad('这栋楼正在抢修，电梯暂停使用');
     if(ctx.modules.motor?.driving?.(p))return bad('请先完成网约车订单');
     teleport(p,...(m.top?r.up:r.down));return reply(p,'lift',r.name+' · '+(m.top?r.floor:1)+'F')
   }
   if(m.key!==s.key)return bad('清单已更新，请核对后再操作');
   s.key=randomUUID();
   if(m.t==='life.cake')return stall.handle(p,s,m,now,reply,freeTrip(p));
   if(['life.buy','life.home','life.tour'].includes(m.t)){
     const r=residences.find(o=>o.id===m.id);
     if(!r)return bad('房源不存在');
     if(!standing(r))return bad('楼栋正在抢修，请稍后来访');
     const owned=v.homes.includes(r.id);
     if(m.t==='life.buy'){
       if(owned)return bad('已拥有，无需重复购买');
       if(p.cash<r.price||!pay(p,r.price,'购置 · '+r.name))return bad('余额不足，未扣款');
       v.homes.push(r.id);
       if(Number.isInteger(r.legacy))ctx.modules.field?.bindEstate?.(p,r.legacy);
       save(p);return reply(p,'buy','已购入 '+r.name,{id:r.id})
     }
     if(!owned&&m.t!=='life.tour')return bad('购入后可以直接回家，也可以先请中介带看');
     if(!freeTrip(p))return bad('请先下车并完成正在进行的订单');
     if(m.t==='life.tour'){
       if(s.call)return bad('请先结束通话');
       teleport(p,...r.home);return reply(p,'tour','',{id:r.id})
     }
     teleport(p,...r.home);return reply(p,'home','欢迎回家 · '+r.name+' '+r.floor+'F')
   }
   if(m.t==='life.quote'||m.t==='life.ride'){
     if(!freeTrip(p)||s.call)return bad('请先下车并结束当前订单或通话');
     if(!groundOK(ctx,rank,2))return bad('乐狗三楼正在抢修，暂不能到岗');
     if(m.t==='life.quote'){
       const distance=Math.round(Math.hypot(p.x-entrance[0],p.z-entrance[2]));
       const fee=inOffice(ctx,p,rank)?0:fare(0,distance);
       s.quote={distance,fee,at:[p.x,p.y,p.z],expires:now+45000};
       return reply(p,'quote','',{distance,fee,layout})
     }
     const q=s.quote;s.quote=null;
     if(!q||now>q.expires||!arrive(p,q.at,12)||(q.fee===0)!==inOffice(ctx,p,rank))return bad('位置已变化，请重新估价');
     // No curb phase: choose, debit and reserve the seat in the same turn.
     // This connection can veto missing furniture but cannot choose coordinates.
     const desk=assign(ctx,p,m.blocked);
     if(!desk)return bad('暂时没有完好空位，未扣款');
     if(q.fee&&!pay(p,q.fee,'打车上班 · 乐狗 D4'))return bad('余额不足，未叫车');
     teleport(p,...officeStops[desk.seat]);
     return reply(p,'arrive','',{...desk,fee:q.fee})
   }
   if(['life.call','life.finish','life.hang','life.batch'].includes(m.t))return calls.handle(p,s,m,now,reply);
   if(!['life.order','life.side','life.wage'].includes(m.t))return;
   if(!available(p)||!inOffice(ctx,p,m.building)||s.call)return bad('请回到完好的工位，结束通话再继续');
   const w=v.work||{version:2,step:0,side:0,start:now,until:0,choice:0};
   if(m.step!==w.step)return bad('请查看最新进度');
   if(m.t==='life.side'){
     if(!v.work||![0,1,2,3].includes(m.i))return bad('先安排一项开发工作');
     if(w.side&(1<<m.i))return bad('这件事已经办过了');
     if(m.i<2&&((w.side&3)||w.step===1&&now<w.until))return bad('请查看最新的策划消息');
     w.side|=1<<m.i;save(p);return reply(p,'side','',{i:m.i})
   }
   if(now<w.until)return bad('AI 还在写，先喝口水吧');
   if(w.step>=2&&!(w.side&3))return bad('先回复 GD 的新需求，再安排修复');
   if(m.t==='life.order'){
     if(w.step>=stepMS.length||![0,1,2].includes(m.i))return bad('先核对待办');
     w.choice=m.i;w.at=now;w.until=now+stepMS[w.step];w.step++;
     v.work=w;save(p);return reply(p,'order')
   }
   if(!v.work||w.step!==stepMS.length)return bad('验证尚未完成');
   if(!earn(p,100,'游戏开发 · 本班已结'))return bad('钱包已满');
   v.work=null;v.shifts++;save(p);reply(p,'wage','工资已到账 +¥100',{elapsed:now-w.start})
 }
 return {join,resume:join,leave:end,disconnect:end,tick,handle,registerLegacy,collapse}
}
