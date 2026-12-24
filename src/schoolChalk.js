// The desk and board share a room, never an input target or a notebook.
const SchoolChalk=(()=>{
 const tr=(zh,en)=>window.parkLanguage?.en?en:zh;
 /* @include gameplay/school-chalk/ink.js */
 /* @include gameplay/school-chalk/world.js */
 /* @include gameplay/school-chalk/panel.js */
 let bounds,hint,shown=null,pressTarget=null,inside=false;
 function campus(){
   if(!guard||!player||guard.awaitStart||guard.ended||director||viewer||
      typeof SchoolRooms==='undefined'||!Online.chalk||Online.arena||
      Online.active&&(!Online.connected||!Online.me?.hp))return false;
   if(SchoolRooms.lectures?.length&&Math.abs(player.x+13600)<210&&Math.abs(player.z+23145)<260)return true;
   if(!bounds){
     const rooms=SchoolRooms.rooms;
     if(!rooms.length)return false;
     const x=rooms.map(r=>r.x),z=rooms.map(r=>r.z);
     bounds=[Math.min(...x)-42,Math.max(...x)+42,Math.min(...z)-42,Math.max(...z)+42]
   }
   return player.x>bounds[0]&&player.x<bounds[1]&&player.z>bounds[2]&&player.z<bounds[3]
 }
 function facing(room){
   if(!room||vehicle||player.stool||player.swim||player.fly||player.down||
      !player.ground||Math.abs(player.y-room.y)>.68||!SchoolRooms.live(room,room.board))return false;
   const b=room.board,x=player.x-b.x,z=player.z-b.z;
   const depth=x*b.nx+z*b.nz,side=x*b.rx+z*b.rz;
   if(depth<.12||depth>2.2||Math.abs(side)>b.w*.5+.18)return false;
   const dx=Math.sin(player.a),dz=-Math.cos(player.a),front=-dx*b.nx-dz*b.nz;
   return front>.2&&Math.abs(side+depth*(dx*b.rx+dz*b.rz)/front)<b.w*.5+.6
 }
 function near(here){
   if(gate||paused||hudPause||race||shootout||!campus()||Online.boards?.placing||
      Online.me?.activity||isPlacing(guard)||Subway.active()||Takeover.active()||
      RiverSport.active()||CampusCS.active())return null;
   const room=here===undefined?SchoolRooms.at(player):here;
   return facing(room)?room:null
 }
 function open(room){
   if(!room||room!==near())return false;
   editor.open(room);show(null);return true
 }
 function sceneKeys(add){
   const room=near();if(!room)return;
   add('chalk',7,()=>open(room),room,null,tr('写黑板','Write on board'))
 }
 function touch(){
   if(!shown||!touchUI&&!padActive)return false;
   open(shown);return true
 }
 function pad(tap,h,l,dt){
   if(gate==='chalk')return editor.pad(tap,h,l,dt);
   return !!(shown&&!gate&&tap(15)&&touch())
 }
 function show(room){
   shown=room;
   if(!room){if(hint)hint.hidden=true;return}
   if(!hint){
     hint=document.createElement('button');hint.type='button';hint.id='chalkHint';hint.translate=false;
     hint.append(document.createElement('kbd'),document.createElement('span'));hint.firstChild.hidden=true;
     hint.onpointerdown=e=>{e.stopPropagation();pressTarget=shown};
     hint.onpointercancel=()=>{pressTarget=null};
     hint.onclick=e=>{
       e.stopPropagation();e.preventDefault();
       const pressed=pressTarget;pressTarget=null;
       if(!shown||hint.hidden||e.detail&&pressed!==shown)return;
       if(touchUI||padActive)touch();else SceneKeys.invoke('chalk')
     };
     document.body.append(hint)
   }
   const label=padActive?'→':touchUI?'':SceneKeys.label('chalk','E');
   if(hint.firstChild.textContent!==label){
     hint.firstChild.textContent=label;hint.firstChild.hidden=!label
   }
   const text=tr('写黑板','Write on board');
   if(hint.lastChild.textContent!==text)hint.lastChild.textContent=text;
   hint.hidden=false
 }
 function draw(){
   if(!campus()){
     if(inside){inside=false;walls.reset();show(null)}
     return
   }
   inside=true;
   const room=SchoolRooms.at(player);
   walls.update(room,performance.now());
   show(mutedUI||cursorPanel?null:near(room))
 }
 return {draw,sceneKeys,near,touch,pad}
})();
