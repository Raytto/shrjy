// One local passer-by, owned by the current bottle visit. Never inserted
// into the traffic, combat, inventory, save or replication arrays.
const BottleWitness=(()=>{
 let guest=null,last=null;
 function clear(){
   if(!guest)return;
   if(voice?.n===guest){voice=null;voices.hidden=true}
   heard.delete(guest);applause.delete(guest);
   guest.dead=true;guest=null
 }
 function blocked(x,y,z){
   if(obAt(x,y+.03,z,.319,1.95,.04)||overWater(x,z)&&bridgeTop(x,z)<y-.22||
      abs(floorAt(x,y,z,.22)-y)>.118||currentAt(x,z).h>y+.14||
      typeof SportsHalls!=='undefined'&&SportsHalls.near(x,z,.76))return true;
   for(const g of groups)if(!g.gone&&spotDistance(g,{x,z})<(g.r+.4)**2)return true;
   for(const c of cars)if(!c.dead&&abs(c.y-y)<2&&spotDistance(c,{x,z})<3.15**2)return true;
   return false
 }
 function entrance(pos,q){
   const {co,si,base}=q;
   for(const d of [2.56,3.25,1.76,4.23,1.07,5.4])for(const u of [1.26,-1.26,.72,-.72]){
     const x=q.x+u*co-d*si,z=q.z-u*si-d*co;
     const y=floorAt(x,base,z,.22);
     if(!Number.isFinite(y)||abs(y-base)>.46||blocked(x,y,z)||roadOrWater(x,z))continue;
     const eye=V(q.x,base+.46,q.z),line=V(x,y+1.33,z).sub(eye),r=line.length();
     if(scanRay(eye,line.normalize(),r,false).d<r-.33)continue;
     // Check the entire walk-in, including its swept shoulder space.
     for(const span of [1.16,.67,.32]){
       const dx=span*Math.sign(u)*co,dz=-span*Math.sign(u)*si;
       let free=true;
       for(let i=1;i<=3;i++)if(blocked(x+dx*i/3,y,z+dz*i/3)||roadOrWater(x+dx*i/3,z+dz*i/3)){free=false;break}
       if(!free)continue;
       const id=109501+floor(unit(round(x*91+z*131))*71);
       return {x:x+dx,z:z+dz,x0:x,z0:z,y,dx,dz,pos,type:'citizen',id,styleId:id,
         a:atan2(-dx,-dz),variant:id%6,palette:tints[id%tints.length],jobStyle:id%3,
         step:0,speed:0,tilt:0,phase:TAU*unit(id),down:0,wave:0,look:0,pose:'watch',
         start:sim,end:sim+6.8}
     }
   }
   return null
 }
 function room(q){
   const pos={x:q.x,y:q.base,z:q.z};
   return !!bottleViewers(pos).length||!!entrance(pos,q)
 }
 function watch(pos,q,win){
   if(!alive()||gate!=='bottle'||!pos||!q)return;
   // Real spectators get first pick. A new attempt can prompt an
   // existing onlooker, but only a settled throw can bring someone in.
   const k=win===true?'bottle':win===false?'bottleMiss':'bottleWatch';
   const local=win===true?null:bottleViewers(pos)[0]?.n;
   if(local){
     if(speak(local,bestLine(k),k,4))reaction(local,pos,false);
     return
   }
   if(!guest){
     if(win==null)return;
     if(last&&sim-last.at<6&&spotDistance(last,pos)<11**2)return;
     guest=entrance(pos,q);
     if(!guest)return;
     last={...pos,at:sim}
   }
   const n=guest;
   n.end=sim+6.8;n.pos=pos;
   if(speak(n,bestLine(k),k,4)){
     reaction(n,pos,win===true);
     if(win===true)cheers++
   }
   return n
 }
 function update(){
   const n=guest;if(!n)return;
   if(gate!=='bottle'||sim>=n.end||spotDistance(player,n)>11**2){clear();return}
   const start=sim-n.start,left=n.end-sim;
   const m=clamp(min(start,left)/.7),u=1-m*m*(3-2*m);
   n.x=n.x0+u*n.dx;n.z=n.z0+u*n.dz;
   n.speed=m<1?hypot(n.dx,n.dz)*6*m*(1-m)/.7:0;
   n.step=(1-u)*7.15;
   const face=atan2(n.pos.x-n.x,n.pos.z-n.z),enter=atan2(-n.dx,-n.dz)+(left<.7?PI:0);
   n.a=face+ang(face,enter)*u
 }
 return {watch,room,update,person:()=>guest,clear,reset(){clear();last=null}}
})();
