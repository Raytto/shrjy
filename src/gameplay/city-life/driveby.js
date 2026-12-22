// Long stretches of the avenue have no safe space for pedestrians. Only
// speak for a real nearby driver. This file never spawns or steers a car.
function taxiHello(c){
 const n=c.motorPeople?.[0];
 if(!n?.paidCab||vehicle!==c||n.hailed||!alive()||voice&&sim<voice.end&&voice.priority>=3)return;
 const dark=inGameTime()>=20||inGameTime()<5.5,rain=uniforms.shower.value.x>.04||BasinRain.mode()===2;
 const k=rain?'taxiWet':dark?'taxiLate':n.folk==='uncle'?'taxiUncle':n.folk==='sis'?'taxiSis':'taxiBoard';
 const pair=NeighTalk.addressed(bestLine(k),n);
 if(speak(n,pair,k,2,false,c))n.hailed=true
}
function cabVisible(c,n){
 if(c.def?.trike&&!n?.paidCab)return TrikeCall.covers(c,n);
 if(n?.paidCab)return c===vehicle&&c.motorPeople?.[0]===n&&!c.dead&&c.motorSeat>0;
 return !!vehicle&&c!==vehicle&&c.driver===n&&n?.seated&&!n.dead&&!n.pooled&&!n.captured&&!n.down&&
   !c.dead&&!c.cupDone&&!c.streetMirror&&!c.tagged&&c.hull===c.hullMax&&
   (c.autoFlow?.l&&AutoFlow.owns(c)||c.metroLane?.s&&CDRoads.traffic.owns(c))&&
   spotDistance(c,camera.position)<(budget.carRange+55)**2
}
function cabHead(c){
 // The driver is in the left front seat. Attach the pointer just above
 // the roof here, independent of the biped standing pose.
 const s=sin(c.a),r=cos(c.a);
 if(c.def?.trike)return V(c.x+.395*s,c.y+c.def.h+.145,c.z-.395*r);
 return V(c.x-.423*r+.16*s,c.y+c.def.h+.145,c.z-.423*s-.16*r)
}
function cabTopic(c){
 const {z,x}=c,slow=abs(c.sp)<1.6&&abs(vehicle.sp)<1.6;
 const options=[];
 if(abs(x)<1800){
   if(z>-8100&&z< -6640)options.push('cabStation');
   if(z>=-5600&&z< -3640)options.push('cabFinance');
   if(z>=-3620&&z< -2120)options.push('cabMall');
   if(z>=-1950&&z<1020)options.push('cabPark');
   if(z>=7710&&z<9450||z>=14200&&z<16100)options.push('cabWater')
 }
 if(c.y>3.8)options.unshift('cabBridge');
 if(c.y< -1.35)options.unshift('cabTunnel');
 if(slow)options.unshift('cabStop');
 if(season==='rain'&&abs(c.y)<6.5)options.push('cabRain');
 if(inGameTime()>=21||inGameTime()<5)options.push('cabNight');
 const which=options.find(k=>!lastTopics.slice(-2).includes(k)&&fresh(k,true));
 return which||options.find(k=>fresh(k,true))||(fresh('cab',true)?'cab':null)
}
let previousRide=-1,nextRide=0;
function rideBy(p){
 if(!vehicle||vehicle!==p||vehicle.dead||!vehicle.grounded||vehicle.sp<-.5||abs(vehicle.sp)>22||
    sim<nextRide||sim-lastHail<15.4||voice&&sim<voice.end||answer)return;
 if(previousRide<0){previousRide=sim;return}
 if(sim-previousRide<14.7)return;
 nextRide=sim+.68;
 const r=cos(p.a),s=sin(p.a);
 let best=null,cost=Infinity;
 for(const c of cars){
   const d=spotDistance(c,p);
   if(d<7.84||d>27**2||abs(c.y-p.y)>1.72||!c.grounded||
      cos(c.a-p.a)<.836||abs(c.sp-p.sp)>8.1||!cabVisible(c,c.driver)||heard.get(c.driver)>sim)continue;
   const dx=c.x-p.x,dz=c.z-p.z,along=dx*s-dz*r,side=abs(dx*r+dz*s);
   if(along< -5||side>15.8)continue;
   const rank=sqrt(d)+abs(c.sp-p.sp)*1.04+(along<0?4:0)+(side<1.6?6:0);
   if(rank>=cost||!visibleFrom(p,c.driver))continue;
   cost=rank;best=c
 }
 if(!best)return;
 const k=cabTopic(best);
 if(!k||!speak(best.driver,bestLine(k,true),k,1,false,best))return;
 heard.set(best.driver,sim+51);
 nextRide=sim+16.4+unit(topicSeed+130)*4.17
}
