// A private driver turns the current street or garage vehicle into one short-lived,
// prepaid journey. The server owns the price, destination, seats and fuel.
// The client only supplies the same proposed public-road itinerary as a taxi.
import sites from './motor-stops.mjs';
import {partsFor} from './motor-tuning.mjs';
import {byStyle} from './motor-market.mjs';
import {waypoints} from './workshop-bays.mjs';

// The taxi's normal forward buffer points along the road. When turning off
// it, that ray can hit a rack on the far side of a perfectly clear driveway.
// Sweep the remaining bends instead. The longitudinal gap is along the
// actual trajectory, not a straight extension beyond the end of a link.
export function drivewayTraffic(c,v,cars,zone){
 const side=v.offset||0;
 let room=Infinity,blocker=null;
 function check(x,y,z,a,style,other){
   if(Math.abs(c.y-y)>2.2||Math.abs(c.x-x)>30||Math.abs(c.z-z)>30)return;
   const bike=style===15||style===16||style===20||style===21;
   const truck=style>=8&&style<=14;
   const width=bike?.48:truck?1.38:1.04,half=bike?1.19:truck?4.3:2.61;
   let from=c,distance=0;
   for(let i=v.step+1;i<v.path.length&&distance<room;i++){
     const to=v.path[i],dx=to.x-from.x,dz=to.z-from.z,len=Math.hypot(dx,dz);
     if(len<.001){from=to;continue}
     const sx=dx/len,sz=dz/len,rx=x-from.x,rz=z-from.z;
     const co=Math.abs(sx*Math.sin(a)-sz*Math.cos(a)),si=Math.abs(sx*Math.cos(a)+sz*Math.sin(a));
     const across=Math.abs(rx*sz-rz*sx);
     if(across<1.25+width*co+half*si){
       const along=rx*sx+rz*sz,front=2.91+half*co+width*si;
       if(along>(distance? -front:0)&&along<len+front){
         const gap=distance+Math.max(0,along-front);
         if(gap<room){room=gap;blocker=other}
         break
       }
     }
     distance+=len;from=to
   }
 }
 for(const o of cars.values())if(o!==c&&o.hp>0)check(o.x,o.y,o.z,o.a,o.style,o);
 zone?.nearbyCars?.(c.x,c.z,30,r=>{if(r[0]!==c.id&&r[7]>0)check(r[1],r[2],r[3],r[4],r[5],null)});
 const offset=side-Math.sign(side)*Math.min(.18,Math.abs(side));
 return {room,blocker,offset,limit:Math.sqrt(8*room)}
}

export function valetService({players,cars,clock,send,teleport,notice,near,dist,pose,
    buy,veto,road,store,sit,publish,jobs,rideShift,visits,serial}){
 const plans=new WeakMap();
 const shops=sites.filter(o=>o.kind==='shop');
 const nearest=c=>shops.reduce((a,b)=>dist(a,c)<=dist(b,c)?a:b);
 const occupied=(c,q)=>[...cars.values()].some(v=>v!==c&&v.hp&&near(v,q,4.9));
 function check(p,c){
   if(!p?.started||p.disconnected||p.hidden||p.transit||p.activity||!p.hp||p.data.field?.job||jobs.driving(p))
     return '请回到街区并结束当前订单或活动';
   if(!c||c.weekend||p.ride?.id!==c.id||p.ride.seat!==0||c.people[0]!==p.id||
      c.owner!=null&&(c.owner!==p.id||!p.data.motor.garage[c.style])||c.cab||rideShift.get(p)!==p.shift)
     return '请在当前车辆的驾驶位预约代驾';
   if(!partsFor(c.style,true))return '仅限街区陆地载具';
   if(c.people.slice(1).some(Boolean))return '请等乘客下车后预约代驾';
   if(c.owner==null&&[...cars.values()].some(v=>v.owner===p.id&&v.people.some(Boolean)))
     return '原车仍有乘客，等乘客下车后再预约';
   if(!c.hp||!c.fuel&&byStyle.get(c.style).range||c.coast||Math.abs(c.roll||0)>1||Math.abs(c.speed)>1.6||c.rescue&&!c.rescue.done)
     return '请先完成补能或维修，停好车后再呼叫代驾';
   return ''
 }
 function request(p,c,m){
   const issue=check(p,c);
   if(issue)return veto(p,issue);
   if(c.valet||c.id!==m.id)return veto(p,'车辆状态已变化，请核对当前载具');
   const map=m.site===null&&Number.isSafeInteger(m.mapRef)&&m.mapRef>0;
   const shop=map?null:nearest(c),now=clock();
   if(!map&&m.site!==shop.id)return veto(p,'最近的改装店已变化，请重新选择');
   const stops=map?[]:waypoints(shop),enter=stops[0],bay=stops.at(-1);
   if(!map&&occupied(c,bay))return veto(p,'附近工位有车，稍后再试或自行前往');
   if(m.t==='motor.valetPlan'){
     const prior=plans.get(p);
     if(prior&&now-prior.at<360)return veto(p,'已在查询代驾报价');
     plans.delete(p);
     const end=Array.isArray(m.route)&&m.route.at(-1);
     if(!Array.isArray(end)||end.length!==3||!map&&(!near(enter,{x:end[0],y:end[1],z:end[2]},1)||Math.abs((enter.y||0)-end[1])>.5))
       return veto(p,'请重新选择最近改装店的入口');
     const r=road(c,map?m:{route:[...m.route,...stops.slice(1).map(q=>[q.x,q.y||0,q.z])]},true);
     if(!r||!near(c,r.path[0],.7)||Math.abs(r.path[0].y-c.y)>.55||!map&&!near(bay,r.path.at(-1),.5))
       return veto(p,'没有找到可通行的路线，请在道路旁重新预约');
     const spec=byStyle.get(c.style),escort=spec.seats===1;
     const cost=spec.range?100*r.length/spec.range:0;
     if(cost&&!(cost+.03<=c.fuel))return map?veto(p,'剩余续航不足，改为打车','range'):veto(p,'剩余续航不足以抵达改装店，请先补能');
     const token=serial(),fee=r.fare[0];
     if(!map)r.path.at(-1).a=bay.a;
     const ticket={id:c.id,token,site:m.site,name:map?r.name:shop.name,fee,escort,
       ...(map?{mapRef:m.mapRef,stop:pose(r.path.at(-1))}:{})};
     const plan={at:now,...ticket,path:r.path,length:r.length,cost};
     plans.set(p,plan);
     send(p,{t:'motor.valetQuote',...ticket,distance:Math.round(r.length)});
     return
   }
   const plan=plans.get(p);
   if(!plan||plan.token!==m.token||plan.id!==c.id||m.price!==plan.fee||plan.site!==m.site||map&&plan.mapRef!==m.mapRef||
      now-plan.at>90000||!near(c,plan.path[0],.8)||plan.cost&&c.fuel<plan.cost+.03)
     return veto(p,'代驾报价已失效，请重新预约');
   if(map&&occupied(c,plan.path.at(-1)))return veto(p,'落客点已有车辆，请重新选点');
   if(p.cash<plan.fee)return veto(p,'余额不足，请核对费用');
   plans.delete(p);visits.delete(p);
   c.speed=0;c.coast=null;c.rescue=null;
   c.valet={...plan,for:p.id,at:now,take:now+3800,...pose(c)};
   publish(c);send(p,{t:'motor.ok',text:'代驾师傅已接单，骑电动车赶来。上车后扣款。'})
 }
 function meet(c,now){
   const r=c.valet,p=players.get(r.for);
   const issue=check(p,c);
   if(issue||occupied(c,r.path.at(-1))||!near(c,r,1)){
     c.valet=null;publish(c);
     if(p&&!p.disconnected)notice(p,'代驾已取消，未扣款 · '+(issue||(r.site===null?'落客点或车辆状态发生变化':'工位或车辆状态发生变化')));
     return
   }
   if(now<r.take)return;
   c.valet=null;
   if(!buy(p,r.fee,(r.site===null?'地图代驾 · ':'改装店代驾 · ')+r.name)){publish(c);return}
   c.people[0]=null;
   c.cab={paid:true,for:p.id,fee:r.fee,tier:0,step:0,into:0,start:now+520,
     name:r.name+(r.site===null?'':'改装店'),path:r.path,remaining:r.length,
     valet:{site:r.site,initial:c.fuel,rate:r.cost/r.length,length:r.length,escort:r.escort}};
   // A one-seater retains its real capacity. Seat 1 is an itinerary link
   // to the accompanying scooter, removed as soon as this trip ends.
   sit(p,c,1);
   notice(p,(r.escort?'师傅已接手单座车，您乘电动车随行':'师傅已收好电动车，您已坐在副驾驶')+' · 代驾费 ¥'+r.fee)
 }
 function consume(c){
   const v=c.cab,k=v.valet;
   c.fuel=Math.max(0,k.initial-(k.length-v.remaining)*k.rate)
 }
 function finish(c,skip){
   const v=c.cab,p=players.get(v.for),site=v.valet.site;
   if(!p||p.ride?.id!==c.id||p.ride.seat!==1)return false;
   const bay=v.path.at(-1),clear=!occupied(c,bay);
   // A blocked bay must not swallow another owner's car or take a skip fee.
   if(skip&&!clear)return veto(p,site===null?'落客点正被占用，请稍后再试':'工位正被占用，请稍后再试');
   if(skip&&!buy(p,skip,'跳过代驾过程 · '+v.name))return false;
   if(clear&&near(c,bay,.6)||skip){
     Object.assign(c,pose(bay));v.remaining=0
   }
   consume(c);
   c.speed=0;c.cab=null;c.coast=null;c.roll=c.pitch=0;c.people[1]=null;
   if(v.valet.escort)c.people.length=1;
   teleport(p,c.x,c.y,c.z,c.a,true);
   Object.assign(c,pose(p));
   sit(p,c,0);store(c,true);
   const ready=clear&&near(c,bay,1);
   // The driver alone needs an up-to-date spendable amount before the
   // workshop opens. The ordinary batched ledger still carries the entries.
   send(p,{t:'motor.valetEnd',id:c.id,site,ready,style:c.style,skip:!!skip,cash:p.cash});
   return true
 }
 return {request,meet,consume,finish}
}

