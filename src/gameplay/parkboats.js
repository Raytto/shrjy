// Shaocheng pier. One actual rig per hull, including observers. Only the
// pilot integrates motion; the other three send individual paddle strokes.
const ParkBoats=(()=>{
 const water=parkWater(),ships=new Map();
 let owner,pending,until=0;
 const send=(op,c,pull)=>Online.send({t:'field.parkBoat',id:c.parkId,op,pull});
 const present=c=>ships.get(c.parkId)===c;
 function remove(c){
   const i=parkedRigs.indexOf(c);
   if(i>=0)parkedRigs.splice(i,1);
   if(nearCar===c)nearCar=null
 }
 function step(dt,launch){
   const who=vehicle||player;
   const away=!guard||guard.ended||Online.arena||race||director||!CDRoads.active||
       abs(who.x+1600)>273||abs(who.z+12740)>260;
   if(owner!==guard||away){
     if(ships.size){for(const c of ships.values())remove(c);ships.clear()}
     pending=null;
     owner=guard;
     if(away)return
   }
   for(const q of water.docks){
     let c=ships.get(q.id);
     if(!c){
       c=launch(q,q.x,q.z,q.a,q.shore);
       c.parkId=q.id;c.parkSeat=0;c.crew=[];c.pulls=[];c.motorPeople=[];c.arms=[];
       ships.set(q.id,c);parkedRigs.push(c)
     }
     if(c.dead||c.hull<=0){
       if(!c.rebuild){remove(c);c.rebuild=sim+45}
       if(sim<c.rebuild)continue;
       c.dead=false;c.hull=c.hullMax;c.rebuild=0;parkedRigs.push(c)
     }
     if(c!==vehicle&&!Online.active&&c.lastOut&&sim>c.lastOut+60&&
        hypot(who.x-c.x,who.z-c.z)>11&&!parkedRigs.some(o=>o!==c&&hypot(o.x-q.x,o.z-q.z)<4.45)){
       c.x=q.x;c.z=q.z;c.a=q.a;c.lastOut=0
     }
     if(c.goal&&(c!==vehicle||c.parkSeat>0)&&
        (c.crew.length||abs(c.x-c.goal[0])+abs(c.z-c.goal[1])>.0001||abs(c.sp)>.005)){
       const [x,z,a]=c.goal,k=1-Math.exp(-dt*18);
       const d=hypot(c.x-x,c.z-z),da=ang(c.a,a)*k;
       let X=c.x+(x-c.x)*k,Z=c.z+(z-c.z)*k,A=c.a+da;
       if(d>2.4||!water.clear(X,Z,A,q.seats)){X=x;Z=z;A=a}
       c.sp=damp(c.sp,((X-c.x)*sin(A)-(Z-c.z)*cos(A))/max(.002,dt),8,dt);
       if(c===vehicle){driveCam+=da;player.a+=da}
       c.x=X;c.z=Z;c.a=A
     }
     for(let i=0;i<c.crew.length;i++){
       if(c===vehicle&&i===c.parkSeat)continue;
       swing(c,i,c.pulls[i]||0,dt)
     }
     if(q.seats===1&&c!==vehicle){c.stroke=c.arms[0]?.phase||0;c.paddle=c.arms[0]?.power||0}
   }
 }
 function swing(c,i,force,t){
   const o=c.arms[i]??={phase:0};
   if(!o.left&&abs(force)>.04){o.power=force;o.left=.83}
   if(o.left){
     const step=min(o.left,t);o.left-=step;o.phase+=PI*step/.83*(o.power<0?-1:1);
     if(o.left<=0)o.power=0
   }
 }
 function ask(c){
   if(c.crew.length>=c.berth.seats){toast('船已坐满',1.6);return true}
   if(pending&&sim<until)return true;
   pending=c;until=sim+4;
   Online.position(true);
   if(send('in',c))return true;
   pending=null;return false
 }
 function welcome(c){
   if(!Online.active){c.crew=[0];c.parkSeat=0}
   c.signal=-1;c.lastPull=0;
   const en=window.parkLanguage?.en;
   const dismount=typeof SceneKeys==='undefined'?'F':SceneKeys.label('ride','F');
   const input=padActive?PadHud.boatHelp(c):touchUI?(en?'Drag to paddle · Tap Exit':'摇杆划桨 · 点离开下船'):
      c.parkSeat?(en?'W / S Paddle with crew · '+dismount+' Exit':'W / S 一起划桨 · '+dismount+' 下船'):
      en?'W / S Row · A / D Turn · '+dismount+' Exit':'W / S 划桨 · A / D 转向 · '+dismount+' 下船';
   toast((en?c.jinjiang==='raft'?'Raft':'Rowboat':c.name)+' · '+input,2.9)
 }
 function leave(c){
   if(Online.active&&Online.connected)send('out',c);
   c.crew=[];c.pulls=[];c.motorPeople=[];c.arms=[];c.goal=null;c.parkSeat=0
 }
 function pull(c,t,gas,steer){
   const i=c.parkSeat,p=abs(gas)>.05?Math.sign(gas):!i&&abs(steer)>.07?1:0;
   if(Online.active&&sim-c.signal>(p===c.lastPull?.3:.074)){
     if(send('pull',c,p)){c.signal=sim;c.lastPull=p}
   }
   swing(c,i,gas||(!i&&abs(steer)>.07?abs(steer):0),t);
   if(i||c.crew.length<2)return gas;
   let force=gas;
   for(let j=1;j<c.crew.length;j++)force+=.48*(c.pulls[j]||0);
   return clamp(force,-1.34,1.34)
 }
 function sync(m){
   if(!Online.active||!Online.connected||Online.arena||!ships.size)return;
   const me=Online.me?.id;
   for(const [id,c] of ships){
     const r=m.rows.find(row=>row[0]===id),q=c.berth;
     const crew=r?.[4]||[],i=crew.indexOf(me);
     if(i<0&&c===vehicle){returnRig();continue}
     if(i>=0&&c!==vehicle){
       if(c!==pending||sim>until){send('out',c);continue}
       pending=null;c.parkSeat=i;
       if(!JinjiangBoats.board(c,true)){send('out',c);continue}
     }
     if(c===vehicle&&i===0&&c.parkSeat)toast(window.parkLanguage?.en?'You have the helm':'你来掌舵 · 左右转向',1.8);
     if(c===vehicle)c.parkSeat=i;
     c.motorPeople=crew.map(id=>c.motorPeople[c.crew.indexOf(id)]);
     c.arms=crew.map(id=>c.arms[c.crew.indexOf(id)]);
     c.crew=crew;c.pulls=r?.[5]||[];
     c.goal=r?[r[1],r[2],r[3]]:null;
     if(!r){c.x=q.x;c.z=q.z;c.a=q.a;c.sp=0}
   }
 }
 function person(p,look){
   const c=ships.get(floor((p.pose-8400)/4)),i=c?.crew.indexOf(p.id)??-1;
   if(i<0)return false;
   c.motorPeople[i]=look;
   if(c.berth.seats===1)return c;
   const [x,,z]=seat(c,i);
   return {x:c.x+x*cos(c.a)-z*sin(c.a),y:c.y,z:c.z+x*sin(c.a)+z*cos(c.a)}
 }
 function seat(c,i){
   const pair=c.crew.length>(i|1);
   return [pair?(i%2?.47:-.47):0,.66,i>1?.93:-.69]
 }
 return {water,step,present,ask,welcome,leave,pull,sync,person,seat}
})();
