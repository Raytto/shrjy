// A temporary ride stays out of the city's motor, impound and damage pools.
// Street copies of the same body use the normal steering and ownership path.
const BumperPark=(()=>{
 const R=bumperRules(),{X,Z}=R;
 let s=R.create(),ride=null,pending=0,watch=0,models=null;
 const offer={kind:'bumper',x:X,y:.55,z:Z+9.67,o:{},verb:'玩碰碰车',title:R.fee+' 币 · '+R.seconds+' 秒'};
 /* @include gameplay/bumper-art.js */
 function near(){
   if(!guard||gate||race||Online.arena||vehicle||!player?.ground||!R.at(player)||!(Online.active||Online.solo))return;
   return offer
 }
 function setup(){
   if(!models)models=s.cars.map((p,i)=>{
     const c=buildCar(X+p.x,Z+p.z,p.a,paintwork[i],38);
     Object.assign(c,{y:.098,parkSlot:i});return c
   })
 }
 function sync(c,alpha=1){
   const m=models[c.i],age=watch?min(.072,max(0,performance.now()-watch)*.001):0;
   const x=X+clamp(c.x+c.vx*age,R.r-R.width,R.width-R.r);
   const z=Z+clamp(c.z+c.vz*age,R.r-R.depth,R.depth-R.r);
   m.x+=(x-m.x)*alpha;m.z+=(z-m.z)*alpha;m.a+=ang(m.a,c.a)*alpha;
   m.vx=c.vx;m.vz=c.vz;
   m.sp=c.vx*sin(c.a)-c.vz*cos(c.a);m.slip=c.vx*cos(c.a)+c.vz*sin(c.a);
   m.parkDriver=!!(ride||watch);m.bumpLight=c.blink>0;
   m.steer=c.steer;m.turn=c.steer*.5;
   return m
 }
 function boardRide(seat,net){
   setup();
   const {x,y,z,a,p}=player,car=s.cars[seat];
   pending=0;
   ride={seat,net,back:{x,y,z,a,p},hit:car.hit,sent:-1};
   for(const c of s.cars)sync(c);
   vehicle=models[seat];vehicle.bumperRide=true;
   driveCam=car.a;cancelInput();syncUI();
   $('nextWave').style.visibility='hidden';
 }
 function join(){
   if(pending||!near())return;
   if(Online.active){
     Online.position(true);
     pending=Date.now();
     if(!Online.send({t:'bumper.join',ticket:pending})){pending=0;toast('网络不稳，请稍后再试')}
     return
   }
   if(!Online.spendSolo(R.fee,'人民公园碰碰车 · '+R.seconds+' 秒'))return toast('游戏币不足');
   s=R.create();watch=0;
   R.seat(s.cars[0],'solo',Online.solo.name);
   boardRide(0,false)
 }
 function release(){
   if(!ride)return;
   const {back}=ride;ride=null;$('nextWave').style.visibility='';
   if(vehicle?.bumperRide){
     vehicle.bumperRide=false;vehicle=null;
     Object.assign(player,back,{vy:0,vx:0,vz:0,ground:true});
     cancelInput();restorePerspective(null);syncUI()
   }
   if(!watch)s=R.create()
 }
 function done(score,gain,end){
   if(!ride)return;
   release();
   if(window.parkLanguage?.en)return toast((end?'Time’s up':'Left early')+' · '+score+' pts'+(gain?' · +'+gain+' coin'+(gain===1?'':'s'):''),4);
   toast((end?'碰碰车时间到':'提前退场')+' · 碰撞 '+score+' 分'+(gain?' · 奖励 '+gain+' 币':''),4)
 }
 function leave(){
   if(!ride)return;
   if(ride.net){
     if(!ride.out||performance.now()-ride.out>700){
       if(Online.send({t:'bumper.leave'}))ride.out=performance.now()
     }
   }else done(s.cars[ride.seat].points,0,false)
 }
 function reset(){
   release();models=null;pending=watch=0;s=R.create()
 }
 function receive(m){
   if(m.t==='bumper.deny'){pending=0;return toast(m.text)}
   if(m.t==='bumper.done'){watch=0;return done(m.score,m.gain,m.end)}
   if(m.t==='bumper.clear'){if(!ride){s=R.create();watch=0}return}
   if(m.t!=='bumper.state')return;
   const init=!watch;watch=performance.now();
   for(const c of s.cars){
     const [id,name,x,z,a,vx,vz,points,time,hit]=m.cars[c.i];
     Object.assign(c,{id,name,x:x/100,z:z/100,a:a/1000,vx:vx/100,vz:vz/100,points,time,
        blink:c.hit!==hit?.2:c.blink,hit})
   }
   if(m.seat!=null){
     if(!pending||vehicle||!player||race||!guard){pending=0;Online.send({t:'bumper.leave'});return}
     boardRide(m.seat,true)
   }else if(init&&models)for(const c of s.cars)sync(c)
 }
 function tick(t){
   if(!ride)return;
   const c=s.cars[ride.seat];
   const silent=ride.out||gate||hudPause||paused;
   const x=silent?0:inputX(),y=silent?0:inputY();
   R.input(c,x,y);
   if(ride.net){
     const time=performance.now();
     if(time-ride.sent>48||ride.sent<0){
       Online.send({t:'bumper.move',x,y});ride.sent=time
     }
     for(const a of s.cars)a.blink=max(0,a.blink-t)
   }else{
     R.step(s,t);
     if(c.time<.000001){
       const gain=R.reward(c);
       if(gain)Online.spendSolo(-gain,'人民公园碰碰车 · 碰撞奖励');
       done(c.points,gain,true);return
     }
   }
   const alpha=ride.net?1-exp(-26*t):1;
   for(const p of s.cars)sync(p,alpha);
   Object.assign(player,{x:vehicle.x,y:vehicle.y,z:vehicle.z,a:vehicle.a});
   if(ride.hit!==c.hit){
     ride.hit=c.hit;tone(142,48,.17,.18,'triangle');tone(625,212,.084,.043,'square')
   }
 }
 function eye(t){
   driveCam+=ang(driveCam,vehicle.a)*min(1,t*8.8);
   const a=sin(driveCam),b=-cos(driveCam);
   const back=H>W?7.2:6;
   camera.position.set(vehicle.x-back*a,6.14,vehicle.z-back*b);
   camera.lookAt(vehicle.x+2.28*a,.2,vehicle.z+2.28*b);
   camera.fov=H>W?71:62;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function draw(t){
   if(pending&&Date.now()-pending>8000)pending=0;
   if(!ride&&watch&&performance.now()-watch>1700){watch=0;s=R.create()}
   if((camera.position.x-X)**2+(camera.position.z-Z)**2>143**2)return;
   setup();
   for(const c of s.cars){
     if(!ride){c.blink=max(0,c.blink-t);sync(c,watch?1-exp(-20*t):1)}
     drawCar(models[c.i])
   }
 }
 function paint(){
   if(!models||!ride&&!watch||gate||viewer||mutedUI)return;
   if(ride){
     const q=s.cars[ride.seat],x=W/2,y=H<500&&W>796?29:82;
     pen.save();pen.fillStyle='#0c2036eb';
     pen.fillRect(x-118,y-21,236,43);pen.fillStyle='#56ebd2';
     pen.fillRect(x-118,y+21,236*q.time/R.seconds,3);
     const en=window.parkLanguage?.en,touch=touchUI&&!padActive;
     worldText(en?'Bumper Cars   '+ceil(q.time)+'s   '+q.points+' pts':
       '闪电碰碰车   '+ceil(q.time)+' 秒   '+q.points+' 分',x,y-3,'#ffdf87',15);
     const key=padActive?'Y':touch?'':typeof SceneKeys==='undefined'?'F':SceneKeys.label('ride','F');
     const exit=touch?(en?'Tap Exit':'点离开退场'):key?key+(en?' Exit':' 退场'):'';
     const drive=padActive?(en?'LS steer · RT gas · Hit to score':'左摇杆转向 · RT 加速 · 撞车得分'):
       touch?(en?'Steer · Tap gas to bump':'滑动转向 · 踩油门碰车'):(en?'WASD · Bump to score':'WASD 驾驶 · 主动撞车得分');
     const help=q.time>R.seconds-4?drive+(exit?' · '+exit:''):
       (exit?exit+' · ':'')+(en?'Finish · 1 coin/4 pts, max 4':'完赛每 4 分奖 1 币，最多 4 币');
     worldText(help,x,y+14,'#fcfaf1',11);
     pen.restore()
   }
   for(const c of s.cars)if(c.name&&ride?.seat!==c.i){
     const m=models[c.i],p=projected(m.x,2.23,m.z);
     if(p.in)worldText(c.name,p.x,p.y,'#8ffff1')
   }
 }
 return {build,drawCar,near,join,reset,leave,receive,tick,draw,paint,eye}
})();
