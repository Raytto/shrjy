// A desk has two places facing the board. Its collision box remains intact.
// Only the seated pose may use the inside of that box.
const ClassroomSeats=(()=>{
 const text=(cn,en)=>window.parkLanguage.en?en:cn;
 const taken=new Map(),visits=new Map(),places=new WeakMap(),sight=new WeakMap();
 let sequence=0,pending=null;
 const ready=()=>guard&&!guard.ended&&!guard.awaitStart&&!Online.arena&&!vehicle&&!viewer&&!director&&
   !race&&!shootout&&!Subway.active()&&!Takeover.active()&&!CampusCS.active()&&
   (!Online.active||Online.connected&&Online.me.hp>0&&!Online.me.ride&&!Online.me.activity);
 function place(room,seat){
   let p=places.get(seat);
   if(!p){
     p={kind:'classSeat',id:room.id+'/'+seat.id,room,o:seat,x:seat.x,y:seat.seatY,z:seat.z,reach:1.59,
       get title(){return text('教室 · 第'+(seat.row+1)+'排 '+(seat.col+1)+'座','Classroom · Row '+(seat.row+1)+', seat '+(seat.col+1))},
       get verb(){return text('坐下','Sit')}};
     places.set(seat,p)
   }
   return p
 }
 function near(){
   const r=SchoolRooms.at(player);
   if(!r||!player.ground||player.stool||player.fly||player.swim||player.down||stun>0||
      gate||paused||hudPause||!ready())return;
   if(!r.lecture&&abs(r.y-player.y)>.31||(touchUI||padActive)&&typeof SchoolChalk!=='undefined'&&SchoolChalk.near(r))return;
   const X=sin(player.a),Z=-cos(player.a);
   let best,high=-Infinity;
   for(const s of r.seats){
     const x=player.x-s.x,z=player.z-s.z,d=hypot(x,z);
     if(abs(s.y-player.y)>.31||d>=1.59||abs(x*r.board.nx+z*r.board.nz)>.74||
        x*(s.exit.x-s.x)+z*(s.exit.z-s.z)<.49)continue;
     const dot=-(x*X+z*Z)/d,score=dot*2.3-d;
     if(dot<.32||score<high||!SchoolRooms.live(r,s))continue;
     best=s;high=score
   }
   // The next row must not inherit a press aimed at an occupied seat.
   return best&&!taken.has(best)&&place(r,best)
 }
 function sceneKeys(add){
   const p=near();
   if(p)add('classSeat',10,()=>start(p),p.o,null,p.verb)
 }
 function prompt(p){
   const node=$('streetAction');
   if(!node.hidden&&node.dataset.action==='classSeat')return '';
   const key=touchUI?'':padActive?'→':SceneKeys.label('classSeat','E');
   return (key?key+' ':'')+p.verb+' · '+p.title
 }
 function hint(){
   const key=touchUI?text('点起身','Tap Stand'):padActive?'→':'E';
   return text(key+' 或走动起身',key+' or move to stand')
 }
 function location(q){
   const {school,k}=q.p.room;
   if(school===83)return text('品学楼 · '+(k+1)+'楼','Pinxue · Floor '+(k+1));
   return text((school===69?'四中':'十四中')+' · '+(k+1)+'楼',
     'No. '+(school===69?4:14)+' · Floor '+(k+1))
 }
 function visibleDrop(o){
   const room=SchoolRooms.at(player);
   if(!room||!SchoolRooms.live(room))return true;
   // Labels for ground loot on the other side of a wall or floor can
   // otherwise appear on the writing surface. Probe the loot itself.
   const a=camera.position,y=o.floor+.58,last=sight.get(o);
   if(last&&last.room===room&&sim<last.until&&abs(last.x-a.x)+abs(last.y-a.y)+abs(last.z-a.z)<.3&&
      last.floor===o.floor&&last.u===o.x&&last.v===o.z)return last.ok;
   const ray=V(o.x,y,o.z).sub(a),d=ray.length();
   const ok=d<.3||scanRay(a,ray.normalize(),d,false).d>=d-.12;
   sight.set(o,{room,until:sim+.16,x:a.x,y:a.y,z:a.z,u:o.x,v:o.z,floor:o.floor,ok});
   return ok
 }
 function down(p,req){
   const {x,z,seatY,y,a}=p.o;
   const q=player.stool={p,x,z,yaw:a,back:[player.x,player.z,player.y],look:[player.a,player.p],
     online:Online.active,req,hp:guard.hp,hits:guard.received};
   Leisure.settle(q,'bench',y,PI-a);
   q.views=[{a,p:atan2(p.room.board.y-seatY-.94,blip(p,p.room.board))},{a,p:-.044}];
   Object.assign(player,{x,z,y,a,p:q.views[0].p,vy:0,vx:0,vz:0,speed:0,ground:true,step:0});
   if(q.online)Online.position(true);
   viewCamera(.025)
 }
 function stop(req){if(Online.connected)Online.send({t:'classSeats.stop',req})}
 function start(p){
   if(!p||near()!==p)return;
   if(!Online.active)return down(p,0);
   if(pending){
     const prev=pending;pending=null;stop(prev.req);
     if(prev.p===p&&performance.now()-prev.at<4000)return
   }
   const req=++sequence;
   Online.position(true);
   pending={p,req,guard,me:Online.me,at:performance.now()};
   if(!Online.send({t:'classSeats.start',room:p.room.id,seat:p.o.id,req}))pending=null
 }
 function step(q){
   if(!ready()||q.online!==Online.active||!SchoolRooms.live(q.p.room,q.p.o)||stun>0)return false;
   if(!q.online)return !(guard.hp<q.hp||guard.received>q.hits);
   const v=taken.get(q.p.o);
   return v?.slot===Online.me.slot&&v.req===q.req
 }
 function exit(q){
   const [x,z,y]=q.back,s=q.p.o,r=q.p.room;
   const choices=[{x,y,z},...s.exits];
   // A classmate may have moved into the original aisle position.
   for(const d of [-.61,.61,-1.67,1.67])
     choices.push({x:s.exit.x+d*r.board.nx,y:s.y,z:s.exit.z+d*r.board.nz});
   let fallback;
   for(const spot of choices){
     const {x,z}=spot;
     if(SchoolRooms.at(spot)!==r)continue;
     const Y=floorAt(x,s.y+.06,z,.32);
     if(!Number.isFinite(Y)||abs(Y-s.y)>.22||obAt(x,Y+.028,z,.32,1.76))continue;
     const a={x,y:Y+.01,z};
     fallback??=a;
     if(Online.active&&Array.from(Online.peers.values()).some(p=>p.hp>0&&!p.offline&&abs(p.y-Y)<1.8&&blip(a,p)<.61))continue;
     if(cars.some(c=>!c.dead&&abs(c.y-Y)<1.96&&blip(c,a)<1.39))continue;
     return a
   }
   // If the floor has disappeared, let normal gravity take over here.
   return fallback||{x,y,z,ground:false}
 }
 function leave(q){
   if(!vehicle&&blip(player,q)<.53&&abs(player.y-q.base)<.52)
     Object.assign(player,{ground:true,vy:0},exit(q));
   if(q.online&&Online.active&&Online.connected){
     Online.position(true);stop(q.req)
   }
 }
 function receive(m){
   if(m.t==='classSeats.denied'){
     if(m.req!==pending?.req)return;
     pending=null;
     return toast(m.why==='busy'?text('这一座有人了，换个空位嘛。','Taken. Try another seat.'):
       m.why==='slow'?text('稍等一下再坐。','Try again in a moment.'):text('请站到座位旁。','Stand beside the chair.'))
   }
   if(m.t!=='classSeats.state'||!Online.me)return;
   taken.clear();visits.clear();
   for(const [id,index,slot,req] of m.rows){
     const r=SchoolRooms.byId.get(id),s=r?.seats[index];
     if(!s)continue;
     const p=place(r,s),v={slot,req,p};
     if(slot===Online.me.slot&&pending?.req===req){
       const prev=pending;pending=null;
       if(prev.p===p&&prev.guard===guard&&prev.me===Online.me&&performance.now()-prev.at<4000&&
          !document.hidden&&near()===p)down(p,req);
       else{stop(req);continue}
     }
     taken.set(s,v);visits.set(slot,v)
   }
   const q=player?.stool;
   if(q?.p?.kind==='classSeat'&&q.online&&!step(q))standUp(true)
 }
 function peer(o){
   const p=visits.get(o.slot)?.p;
   if(!p||abs(o.y-p.o.y)>.54||blip(o,p)>1.74||!SchoolRooms.live(p.room,p.o))return;
   const {x,y,z,a}=p.o,face=PI-a;
   return {x,y,z,a:face,stool:{p,x,z,base:y,face,mode:'bench',age:sim,phase:0,speed:0,stroke:0}}
 }
 function reset(){
   pending=null;taken.clear();visits.clear();
   const q=player?.stool;
   if(q?.p?.kind==='classSeat'&&q.online){q.online=false;standUp(true)}
 }
 return {occupied:o=>taken.has(o)||player.stool?.p?.o===o,near,sceneKeys,prompt,hint,location,visibleDrop,start,step,leave,receive,peer,reset}
})();
