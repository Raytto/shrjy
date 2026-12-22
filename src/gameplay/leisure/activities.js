 // A press is one rep. Auto-repeat, holding and simultaneous input
 // sources must not finish a stretch or a lift on their own.
 function press(source,down){
   const q=current();
   if(!q)return false;
   if(!down){q.keys.delete(source);return true}
   // A disconnected pad can leave the desktop cursor visible when the
   // player resumes by touch. The dedicated button still owns its tap.
   const touchLift=(q.p.gym||q.p.kind==='flatSeat')&&touchUI&&source.startsWith('finger');
   if(gate||paused||hudPause||freeCursor&&!touchLift||q.keys.has(source))return true;
   if(touchLift&&freeCursor)leaveLook(false);
   const first=!q.keys.size;
   q.keys.add(source);
   if(q.p.kind==='flatSeat'){
     if(first)WalkupLife.press(q);
     return true
   }
   if(q.p.gym){if(first)CityGym.tap(q);return true}
   if(first&&q.reps&&q.stroke===0){
     q.stroke=.001;
     tone(q.mode==='curl'?295:360,430,.08,.034,'sine')
   }
   return true
 }
 function release(){current()?.keys.clear()}
 function settle(q,mode,base,face){
   Object.assign(q,{mode,owner:guard,base,face,age:0,phase:0,speed:0,done:0,stroke:0,
     reps:mode==='curl'||mode==='yoga',effort:0,keys:new Set(),paid:0,notice:'',noticeAt:0,
     enterHeld:abs(inputX())+abs(inputY())>.15,orbit:null});
   if(/^(已取消，金币已退回|精力 \+1|捡起空瓶|回收空瓶)/.test(notice))until=0;
   player.wave=player.strike=waveTime=punchTime=0;
   handFire=fireKey=aiming=false;clearButtons();
   resetMouseDelta()
 }
 function begin(p){
   if(!liveStop(p)||!guard||guard.ended||vehicle||player.stool||player.swim||player.fly||gate||race||shootout)return;
   const k=p.kind,o=player,s=sin(p.a),c=cos(p.a);
   if(k==='vending'&&Mahjong.money(guard)<cost)return toast('买水需要 2 金币，空瓶可到回收桶兑换金币');
   const offset=k==='spin'?.353:k==='tread'?.065:k==='yoga'?-.28:0;
   const fixed=k==='tread'||k==='spin',mat=k==='yoga';
   const x=fixed?p.o.x+s*offset:mat?p.x+s*offset:o.x;
   const z=fixed?p.o.z+c*offset:mat?p.z+c*offset:o.z;
   const face=fixed?p.a+PI:mat?p.a:k==='curl'?p.a+PI:PI-atan2(p.x-o.x,o.z-p.z);
   const base=fixed||mat?p.deck||0:o.y;
   const q=o.stool={p,x,z,back:[o.x,o.z,o.y],yaw:PI-face,look:[o.a,o.p]};
   settle(q,k,base,face);
   Object.assign(o,{x,z,y:base,a:q.yaw,p:-.09,vy:0,vx:0,vz:0,speed:0,ground:true,step:0});
   if(k==='vending'){
     // Reserve the price on dispensing. An interrupted purchase is refunded
     // until the drink is actually consumed.
     guard.teaChips=Mahjong.money(guard)-cost;q.paid=cost;
     tone(622,740,.089,.055,'sine');tone(831,925,.109,.045,'sine',.105)
   }else sfx('click');
   viewCamera(.025)
 }
 function leave(q){
   if(!q.mode)return;
   if(q.p.kind==='ear')EarCare.leave(q);
   if(q.mode==='food')Daylife.interrupt(q);
   if(q.paid){q.owner.teaChips=Mahjong.money(q.owner)+q.paid;q.paid=0}
   if(q.consumed&&!q.dropped){dropBottle(q);q.dropped=true}
   if(q.look&&q.owner===guard&&player&&!vehicle&&hypot(player.x-q.x,player.z-q.z)<.53){
     player.a=q.look[0];player.p=q.look[1]
   }
   q.keys.clear();handFire=fireKey=aiming=false;clearButtons();resetMouseDelta();
   hideCard()
 }
 function awardSet(q){
   const g=guard;
   g.mood=(g.mood||0)+1;
   if(q.mode!=='bench')g.fitness=(g.fitness||0)+1;
   q.done++;q.notice=q.mode==='bench'?'心情 +1':'健康 +1　心情 +1';
   q.noticeAt=q.age+1.65;
   sfx('chime',.52)
 }
 function step(q,t,x,z){
   const g=guard,k=q.mode;
   if(!g||g!==q.owner||g.ended||vehicle||director||!liveStop(q.p)||q.p.floor?.dead||q.p.floor?.falling||
      hypot(player.x-q.x,player.z-q.z)>.5||player.fly||player.swim||player.vy>1.22||
      currentAt(q.x,q.z).h>max(.02,player.y+.45))return false;
   q.age+=t;
   if(q.p.parkTrain)return CDPlaces.coaster.advance(q);
   if(abs(x)+abs(z)<.15)q.enterHeld=false;
   if(q.p.rollSeat){q.p.rollSeat.brake=x;x=0}
   if(k==='bench'&&q.p.streetScene&&!q.enterHeld&&abs(x)>.15&&abs(z)<.33&&!isDown('KeyC')&&
      CityLife.shuffle(q,t,x))x=z=0;
   if(abs(x)+abs(z)>.15&&(!q.enterHeld||q.age>.65)||isDown('KeyC'))return false;
   if(q.p.gym)return CityGym.step(q,t,awardSet);
   if(q.p.kind==='flatSeat')return WalkupLife.step(q,t);
   if(q.p.kind==='classSeat')return ClassroomSeats.step(q);
   if(q.p.kind==='ear')return EarCare.step(q);
   if(k==='bench'){
     if(Online.arena)return true;
     if(sim>=q.next){
       q.next=sim+2;plusLife(g,6,'午休');
       if(!q.done)awardSet(q)
     }
     return true
   }
   if(k==='food')return Daylife.chew(q);
   if(k==='vending')return sip(q);
   if(q.reps){
     if(q.stroke>0){
       q.stroke+=t/(k==='yoga'?.92:.72);
       if(q.stroke>=1){
         q.stroke=0;q.effort++;
         if(q.effort>=3){q.effort=0;awardSet(q)}
         else tone(482+q.effort*65,670,.1,.043,'sine')
       }
     }
   }else{
     const spin=k==='spin',fast=q.keys.size>0;
     q.speed=damp(q.speed,spin?(fast?104:48):(fast?16:6),3.45,t);
     const old=q.phase;
     q.phase+=t*TAU*(spin?q.speed/60:.71+q.speed*.067);
     q.effort+=t*q.speed/(spin?55:8);
     if(q.effort>=5){q.effort-=5;awardSet(q)}
     else if(!spin&&floor((old+.8)/PI)!==floor((q.phase+.8)/PI))tone(97,56,.058,.042,'triangle')
   }
   return true
 }
