// Included in RiverSport. The local player is the street avatar. Online only
// sends stick axes and a serve command; contacts, runners and points live in the room.
const rules=beachRules(),games=new Map(),humans=new Map();
let current=null,queue=null,season=0;
const lang=(cn,en)=>window.parkLanguage?.en?en:cn;
const entry=c=>netOn(c)&&blip(c,player)<2.74;
const valid=()=>guard&&!guard.ended&&!guard.awaitStart&&!Online.arena&&!vehicle&&!shootout&&!race&&
 !player.fly&&!player.swim&&!player.stool&&player.y<1.02&&player.y>-.442&&!director&&
 (!Online.active||Online.me?.hp&&!Online.me.activity&&!Online.me.ride);
function near(){
 if(!valid())return null;
 if(current)return current.c;
 for(const c of sand)if(abs(player.x-c.x)<2.96&&abs(player.z-c.z)<2.96&&entry(c))return c;
 return null
}
function stop(send=true){
 if(current){
   const {cam,s}=current;
   seatsOff();
   document.body.classList.remove('beachPlaying');
   modeCam=cam;player.volley=null;
   player.vx=player.vz=player.speed=0;player.p=-.155;
   handFire=fireKey=aiming=false;cool=.21;
   if(!Online.active)games.delete(s.c);
   current=null
 }
 queue=null;
 if(send&&Online.active)Online.send({t:'beach.leave'})
}
function reset(){
 if(current||queue)stop(false);
 games.clear();humans.clear()
}
function absorb(s){
 const g=games.get(s.c)||{seq:-1};
 const fresh=g.seq!==s.seq;
 if(current?.s.c===s.c){
    const q=current;q.s=s;
    const a=s.team[q.i];
    if(a.id!==Online.me?.id&&Online.active){stop(false);return}
    if(fresh&&s.phase==='rally'){
       sfx('bonk',.65);
       if(s.last===q.i){guard.serves=(guard.serves||0)+1;q.received++;guard.bestServe=max(guard.bestServe||0,min(5,q.received))}
    }
    if(fresh&&s.score>=0&&(s.phase==='point'||s.phase==='finish')){
       if(s.score===rules.side(q.i)){sfx('chime',.63);if(!Online.active)award(165,'沙排 · 得分')}
       else sfx('bonk',.31)
    }
 }
 Object.assign(g,{s,seq:s.seq,at:performance.now()});games.set(s.c,g);
 if(Online.active){
   for(const [id,p] of humans)if(p.c===s.c)humans.delete(id);
   for(const a of s.team)if(a.id!=null)humans.set(a.id,{c:s.c,a})
 }
}
function start(s,i){
 const c=sand[s.c],a=s.team[i];
 if(!c||!netOn(c)||!valid()||gate||!a){stop();return}
 current={c,s,i,cam:modeCam,received:0,confirm:-1,sendAt:0,dx:0,dy:0,local:{...a},calls:new Map()};
 document.body.classList.add('beachPlaying');
 queue=null;modeCam=1;handFire=fireKey=aiming=false;aimBlend=0;
 Object.assign(player,rules.world(c.idx,a.u,a.v),{y:0,vx:0,vy:0,vz:0,ground:true,p:-.17,volley:a});
 absorb(s)
}
function receive(m){
 if(m.t==='beach.joined'){
   if(!queue||m.s.c!==queue.c){if(!current)Online.send({t:'beach.leave'});return}
   return start(m.s,m.i)
 }
 if(m.t==='beach.state')return absorb(m.s);
 if(m.t!=='beach.exit')return;
 if(current?.s.c===m.c)stop(false);
 if(queue?.c===m.c){
    queue=null;
    if(m.why==='full')toast(lang('这场满员了，试试旁边的球网','Full court. Try the next net.'));
    else toast(lang('请到场边的排球旁加入','Stand by the volleyball to join.'))
 }
 games.delete(m.c);
 for(const [id,p] of humans)if(p.c===m.c)humans.delete(id)
}
function serve(){
 if(queue)return true;
 if(current){
   const q=current;
   if(sim<q.confirm){stop();return true}
   if(q.s.phase==='serve'&&q.s.server===q.i){
     if(Online.active)Online.send({t:'beach.serve'});
     else rules.serve(q.s,q.i)
   }else if(q.s.win>=0)stop();
   else q.confirm=sim+1.72;
   return true
 }
 const c=near();if(!c)return false;
 const id=c.idx;
 if(Online.active){
   Online.userInput();
   queue={c:id,at:performance.now()};
   if(!Online.send({t:'beach.join',c:id,open:1}))queue=null
 }else{
   const s=rules.create(id,++season*131+id*7671,true);start(s,rules.join(s,'solo'))
 }
 return true
}
function label(){
 if(!current)return lang('加入沙排','Join');
 if(current.confirm>sim)return lang('确认离场','Confirm');
 return current.s.phase==='serve'&&current.s.server===current.i?lang('发球','Serve'):lang('离场','Leave')
}
function hint(){
 const e=touchUI?'':padActive?'Ⓐ ':typeof SceneKeys==='undefined'?'E ':SceneKeys.label('main','E')+' ';
 if(queue)return lang('正在加入沙滩排球','Joining beach volleyball');
 if(current)return e+label();
 return e+lang('加入沙排 · 等球友或叫路人','Beach 2v2 · Wait for friends or invite a local')
}
function invite(i){
 const q=current;
 if(!q||!valid()||gate||paused||q.s.phase!=='waiting')return false;
 const now=performance.now();
 const open=k=>rules.vacant(q.s.team[k])&&!(q.calls.get(k)>now);
 if(i==null)i=[q.i^2,q.i^1,q.i^3].find(open);
 if(i==null||!open(i))return false;
 q.confirm=-1;
 if(!Online.active)return rules.invite(q.s,i);
 if(!Online.send({t:'beach.call',c:q.s.c,i}))return false;
 q.calls.set(i,now+1500);return true
}
function key(e){
 if(!current||gate||paused||e.altKey||e.metaKey||e.ctrlKey)return false;
 if(e.code!=='KeyF'&&e.code!=='Space')return false;
 e.preventDefault();
 if(!e.repeat){
   if(e.code==='KeyF')invite();
   else if(current.s.phase==='serve'&&current.s.server===current.i)serve()
 }
 return true
}
function control(t){
 const q=current;if(!q)return false;
 if(!valid()||gate&&gate!=='ask'||viewer||!netOn(q.c)||blip(q.c.mid,player)>11.5){
    stop();return false
 }
 const a=q.s.team[q.i],p=Online.active?q.local:a,o=player;
 // Keep the seat while an exit confirmation is on screen. Movement stops,
 // but the network court clock and the other three people keep playing.
 const x=gate?0:inputX(),y=gate?0:inputY();
 if(q.s.phase==='waiting'){
   p.u=a.u;p.v=a.v;p.run=p.dx=p.dy=0;
   o.vx=o.vz=o.speed=0;o.volley=a;modeCam=1;return true
 }
 rules.input(p,x,y);
 if(Online.active){
    const now=performance.now();
    if(now-q.sendAt>=110||(now-q.sendAt>=32&&(abs(x-q.dx)>.05||abs(y-q.dy)>.05))){
       Online.send({t:'beach.move',x:clamp(x,-1,1),y:clamp(y,-1,1)});
       Object.assign(q,{sendAt:now,dx:x,dy:y})
    }
    const dt=clamp((now-games.get(q.s.c).at)*.001,0,.14);
    const host={...a};rules.steer(host,dt);rules.steer(p,t);
    const k=hypot(p.u-host.u,p.v-host.v)>1.5?1:min(1,t*11);
    p.u+=k*(host.u-p.u);p.v+=k*(host.v-p.v)
 }
 const pos=rules.world(q.s.c,p.u,p.v),ox=o.x,oz=o.z;
 Object.assign(o,pos,{y:groundAt(pos.x,pos.z,.28),ground:true,a:q.i<2?-A:PI-A,p:-.12,
    vy:0,vx:(pos.x-ox)/max(.001,t),vz:(pos.z-oz)/max(.001,t),speed:p.run,volley:a});
 Footwork.advance(o,ox,oz,t,true);
 modeCam=1;aiming=handFire=fireKey=false;aimBlend=0;
 return true
}
function tick(dt){
 if(!current||gate||current.s.phase!=='waiting')seatsOff();
 if(queue&&performance.now()-queue.at>5500)stop();
 if(guard?.ended||!guard||gate==='home'||Online.arena){if(games.size||queue)reset();return}
 const q=current;if(!q)return;
 if(!valid()||!netOn(q.c)||gate&&gate!=='ask'||!sand.includes(q.c)){stop();return}
 if(Online.active){
    if(!Online.connected||performance.now()-games.get(q.s.c).at>4200)stop();
    return
 }
 rules.tick(q.s,dt);absorb(q.s);
 if(q.s.win>=0&&q.s.wait<=0)stop(false)
}
function cameraAt(){
 const q=current;
 if(!q||gate&&gate!=='ask'||director||viewer)return false;
 const sg=rules.sign(q.i),o=rules.world(q.s.c,0,14.15*sg),p=q.c.mid;
 camera.position.set(o.x,8.26,o.z);
 camera.lookAt(V(p.x,1.16,p.z));camera.fov=clamp(64/max(.69,camera.aspect),59,87);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
}
function peer(id){
 const p=humans.get(id);
 if(p)return {volley:p.a,handset:false,heldGun:false,strike:0}
}
