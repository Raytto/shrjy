 // Home TVs, lunch scenes and office desks own their close-ups. A bench
 // keeps separate look directions for the seated head and the orbit.
 const benchView=q=>q?.mode==='bench'&&!q.office&&!q.p.home&&!q.p.lunchSeat&&q.p.kind!=='ear'&&q.p.fixture!=='bed';
 const seatFirst=()=>!modeCam&&benchView(current());
 function seatLook(q,dx=0,dy=0){
   if(!benchView(q))return false;
   if(!q.views)q.views=[{a:q.yaw,p:-.044},{a:q.yaw,p:-.044}];
   const i=modeCam?1:0;
   if(q.view!==i){
     if(q.view!=null)Object.assign(q.views[q.view],{a:player.a,p:player.p});
     q.view=i;
     player.a=q.views[i].a;player.p=q.views[i].p
   }
   if(i)return false;
   // Limit the delta *before* wrapping it. A fast swipe that moves more
   // than half a turn must stop at the near shoulder, not flip across it.
   const limit=78*PI/180;
   player.a=q.yaw+clamp(player.a-q.yaw+dx,-limit,limit);
   player.p=clamp(player.p-dy,-1.08,.86);
   return true
 }
 // Pick an unobstructed side once on entry, then let the ordinary look
 // controls orbit the stationary character. Never overwrite the user's POV.
 function eye(q){
   if(q.parkSeat!=null)return CDPlaces.coaster.eye(q,seatLook(q));
   if(q.p.home&&ChengduHomes.watch(q))return;
   if(seatLook(q)){
     // Use the same torso frame as the seated mesh, including recline,
     // settling and shuffling. Only the eyes turn, never the seat anchor.
     const pose=body(player,q);
     camera.position.set(0,.713,0).applyMatrix4(pose.matrix);
     camera.position.addScaledVector(forward(player.a,player.p),.096);
     camera.rotation.set(player.p,-player.a,0,'YXZ');
     camera.fov=q.p.kind==='flatSeat'?WalkupLife.frameTV(q):64;
     camera.updateProjectionMatrix();camera.updateMatrixWorld();
     viewChanged=false;return
   }
   const k=q.mode,spin=k==='spin',belt=k==='tread',mat=k==='yoga',sitting=k==='bench',water=k==='vending'||k==='food';
   const ear=q.p.kind==='ear',bed=q.p.kind==='flatSeat'&&q.p.fixture==='bed';
   const height=q.p.heji?1.32:bed?1.105+(q.p.bunkLift||0):q.p.kind==='classSeat'?1.14:ear?1.113:q.p.machine==='press'?.747:spin?1.21:belt?1.025:mat?.428:sitting?.786:water?1.002:.945;
   const counter=k==='food'&&(q.p.laneSite||q.p.heji);
   const lead=bed?0:ear?-.28:counter?min(1.07,blip(q,q.p)*.51)*(W<H?.47:1):spin?.263:belt?.164:mat?.31:sitting?.19:water?.166:.085;
   const group=sitting&&q.p.streetScene?.kind!=='bench'?q.p.streetScene:null;
   const focus=group?V(mix(q.x,group.x,.79),q.base+.876,mix(q.z,group.z,.79)):
     V(q.x+sin(q.face)*lead,q.base+height,q.z+cos(q.face)*lead);
   const needed=(q.p.gym?3.28:group?3.86:counter?2.86:water?2.41:spin?3.13:belt?3.02:mat?2.18:ear?2.69:sitting?2.41:2.85)*max(1,min(1.36,.67*H/W));
   const direction=V();
   const space=(alpha,tilt)=>{
     const a=q.face+alpha;
     direction.set(sin(a)*cos(tilt),sin(tilt),cos(a)*cos(tilt));
     let gap=scanRay(focus,direction,needed+.22,false,true,o=>o===q.p.o&&k!=='vending'&&k!=='food'&&k!=='curl'&&k!=='yoga').d;
     for(const c of cars){
       if(c.dead||!c.def||abs(c.x-q.x)>8||abs(c.z-q.z)>8)continue;
       const hit=StreetDamage.carRay(c,focus,direction,gap,.13);if(hit)gap=hit.d
     }
     return max(.53,gap-.22)
   };
   if(!q.orbit){
     // The river chair is offset by -1.33 from the open side. Start behind
     // the anglers, looking across the water. Still yield to trees and cars.
     const bank=group?.kind==='river';
     const angles=q.p.bunkLift?[-1.51,1.51,-1.07,1.07]:q.p.heji?[-2.36,2.36,-2.66,2.66,-1.89,1.89]:q.p.kind==='classSeat'?[PI,2.96,-2.96,2.72,-2.72]:ear?[-.72,-.94,-.41,-1.26,.41]:bank?[-1.82,-2.13,-1.49,-2.49,-1.17,2.48]:group?[-2.48,2.48,-1.96,1.96,-2.89,2.89]:q.office?[-2.22,2.22,-1.77,1.77,-2.64,2.64,3.07]:water?[-1.41,-1.66,-1.88,-1.19,1.65,1.94]:
       q.p.gym&&q.p.machine==='squat'?[-.175,.175,-.31,.31,-1.54,1.54]:
       q.p.gym?[-1.02,1.02,-1.41,1.41,-1.88,1.88,-2.11,2.11]:
       k==='curl'?[-1.29,1.29,-1.55,1.55,-1.87,1.87]:
       spin||belt?[-1.81,1.81,-2.11,2.11,-2.42,2.42,-1.38,1.38,2.9]:
       mat?[-1.27,1.27,-1.66,1.66,-.84,.84]:[-.79,.79,-1.18,1.18,-.41,.41,0];
     let score=-Infinity;
     for(const [i,a] of angles.entries()){
       for(const pitch of q.p.heji?[.36,.49]:q.p.bunkLift?[.21,.13,.28]:bed?[.49,.62,.815]:[ear?.456:bank?.261:group?.413:water?.17:mat?.353:spin?.34:.232,.464,.624]){
       const d=space(a,pitch),weight=d-i*.045-pitch*.23;
         if(weight>score){score=weight;q.orbit={a,pitch}}
       }
     }
   }
   const a=q.orbit.a-ang(q.yaw,player.a),tilt=clamp(q.orbit.pitch-player.p-.09,.05,.89);
   const gap=space(a,tilt);
   camera.position.copy(focus).addScaledVector(direction,gap);
   camera.lookAt(focus);
   camera.fov=clamp(2*atan2(needed*(sitting?.56:water?.575:.594),gap)*180/PI,48,89);
   camera.updateProjectionMatrix();camera.updateMatrixWorld();viewChanged=false
 }
