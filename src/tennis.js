// Racket sports stay in the city. Real nets, tables and their damage anchors
// own entry and exit. The room and offline play use the same metre-scale rules.
const Tennis=(()=>{
 const r=racketRules(),shuttle=badmintonRules(),courts=[],held=new Set(),right=new Set(['KeyD','ArrowRight']),left=new Set(['KeyA','ArrowLeft']);
 const tr=(zh,en)=>window.parkLanguage.en?en:zh;
 let game=null,swipe=null,mouse=null,serial=0;
 function reset(){
   if(game)leave();
   courts.length=0;releasePad()
 }
 function site(x,z){return r.sites.find(o=>hypot(o.x-x,o.z-z)<.06)}
 function add(x,z,a,title,net){
   const c={id:site(x,z)?.id,x,z,a,title,net,C:cos(a),S:sin(a),table:false};
   courts.push(c);return c
 }
 const alive=c=>c.stop?liveStop(c.stop):c.net.every(o=>!o.dead&&!o.falling);
 function available(){
   return guard&&!guard.ended&&!vehicle&&!gate&&!player.stool&&!player.fly&&!player.swim&&!director&&
     !viewer&&!race&&!shootout&&!RiverSport.active()
 }
 function near(){
   if(!available())return null;
   let found=null,d=Infinity;
   for(const c of courts){
     if(!r.inside(c,player)||!alive(c))continue;
     const q=blip(player,c);if(q<d){found=c;d=q}
   }
   return found
 }
 function markers(){
   if(!available()||abs(player.y)>.94||isPlacing(guard))return;
   const focus=near();
   if(touchUI&&(focus||StreetPlay.active('e'))){
     const target=touchTarget();
     if(target&&target.kind!=='ping')for(const p of target.points){
       if(!p.spare)continue;
       const {x,y,z,ringY,ringR}=p;
       if(target.kind==='shuttle')badminton.spare(x,y,z);
       else frag.add(trs(matrix,x,y,z,.137,.137,.137),0xeaff31,7);
       if(blip(player,p)<=4.2)InteractFX.spot(x,ringY,z,0,ringR,true,1,true)
     }
   }
   for(const c of courts){
     const d=blip(player,c);if(d>28||!alive(c))continue;
     const side=(player.x-c.x)*c.S+(player.z-c.z)*c.C>0?1:-1;
     const z=side*10.4;
     InteractFX.spot(c.x+c.S*z,.01+(c.floorY||0),c.z+c.C*z,-c.a+(side===1?0:PI),.83,focus===c,clamp((28-d)/7))
   }
 }
 // Keep the ball and its tap target on the exact surface that owns E.
 function touchTarget(){
   if(!touchUI||padActive||!available()||player.down||Online.arena||isPlacing(guard))return null;
   const q=StreetPlay.active('e')&&StreetPlay.inspect().selected;
   if(q&&!q.shuttleCourt)return null;
   let c=q?.shuttleCourt||near(),stop;
   if(!c){
     stop=nearestStop();
     if(stop?.kind!=='ping'||!liveStop(stop)||stationCD(stop)>0)return null;
     c=site(stop.o.x,stop.o.z);
     if(!c?.table)return null
   }
   if(!r.inside(c,player)||!stop&&!alive(c))return null;
   const S=sin(c.a),C=cos(c.a),side=(player.x-c.x)*S+(player.z-c.z)*C<0?-1:1;
   const at=(u,y,v,r)=>({x:c.x+C*u+S*v,y:y+(c.floorY||0),z:c.z-S*u+C*v,r});
   const kind=q?'shuttle':stop?'ping':'tennis';
   const title=q?tr('打羽毛球','Play badminton'):stop?tr('打乒乓球','Play table tennis'):tr('打网球','Play tennis');
   const points=[];
   if(stop){
     points.push({...at(...(c.id===10?[.078,.789,.826]:c.id<13?[.114,.811,.783]:[.211,.802,.789]),.11),o:stop.o});
     points.push({x:stop.px,y:stop.py||.01,z:stop.pz,r:.1,ringY:stop.py||.01,ringR:.53})
   }else{
     // Leave the middle clear for the existing action caption. Mark a
     // spare on either sideline so a right-handed HUD cannot cover both.
     for(const edge of [-1,1]){
       const p=at(edge*2.26*side,q?.257:.079,(q?3.6:3.84)*side,.15);
       points.push({...p,spare:true,ringY:q?.169:.01+(c.floorY||0),ringR:.46});
       if(!q)points.push({...at(edge*2.26*side,.079,10.46*side,.15),spare:true,ringY:.01+(c.floorY||0),ringR:.46})
     }
     if(!q)points.push({...at(0,.046,10.4*side,.1),ringY:.01+(c.floorY||0),ringR:.83})
   }
   const id='racket-'+c.id;
   function act(){
     if(touchTarget()?.id!==id)return false;
     return q?StreetPlay.tap('e'):stop?table(stop):open(c)
   }
   return {id,title,kind,points,act,rev:stop?.o||c.net[0]}
 }
 function index(){
    if(districts.some(d=>d.sportsSpot))return;
    for(const [id,u,v,dx,dz,name,short,hint] of [
      [27,1608,692,0,5.4,'软件园 D7 南侧 · 篮球场','D7 篮球场','南北向球场，走进场内按提示开球'],
      [48,1596,931,0,9.1,'桂溪公园东园 · 球场','桂溪球场','按提示打网球，北边还有篮球和乒乓球']
    ]){
      const [x,z]=gp(id,u,v);
      districts.push({id:districts.length,sportsSpot:true,name,short,x,z,a:x+dx,b:z+dz,h:1.6,side:1,u:invU(x),v:invV(z),shot:[x+15,z+17,19,x,.6,z-5,55],hint})
    }
 }
 // Each group has a local walking route even when background commuters
 // are reduced. These are regular citizens, still present outside matches.
 function walkers(){
   const seen=new Set(),keep=seed;
   for(const c of courts){
     if(seen.has(c.title))continue;
     const path=[2.2,13.34].map(z=>[c.x-6.77*c.C+z*c.S,c.z+z*c.C+6.77*c.S]);
     if(path.some(([x,z])=>obAt(x,.03,z,.38,1.72)))continue;
     civilian(...path[0],path);
     seen.add(c.title)
   }
   seed=keep
 }
 function opponent(c){
   let best,d=Infinity;
   for(const n of crowd){
     if(n.seated||n.streetDown||n.down||n.dead||n.captured||n.pooled||n.rescuedDown||n.vendor||n.courtSit||n.follow||n.streetTask||n.mate||n.swim||n.guest)continue;
     const q=blip(n,c)+abs(n.y)*4;
     if(q<d){d=q;best=n}
   }
   return best
 }
 function localGuest(c){
   if(c.shuttle)return {id:1960+c.number,name:tr('街坊球友','Local player'),type:'citizen',
     jobStyle:4,variant:0,palette:0xe65e34,pants:0x1a456d};
   if(c.table){
     const id=682+c.id,name=['黄大爷','陈大爷','邓大爷','钟大爷','罗大爷'][id%5];
     return {id,name:tr(name,'Uncle '+['Huang','Chen','Deng','Zhong','Luo'][id%5]),type:'citizen',
       folk:'uncle',palette:[0x195c73,0xc4472e,0x295f5a][id%3]}
   }
   return opponent(c)||{id:364+c.id,name:tr('街坊球友','Local player'),type:'citizen',palette:0xce5645}
 }
 function body(src){
    return {...src,courtSelf:src===player,id:src.id??0,role:null,partner:null,gathering:null,streetTask:null,handset:false,heldGun:null,seated:false,
      stool:null,courtSit:false,gait:null,down:0,wave:0,panic:0,fly:false,swim:false,strike:0,angry:0,overtime:0,tilt:0,speed:0,step:0}
 }
 // Resting paddles and the spare ball are attached to each real tabletop.
 // Preserve the underlying draw matrices and never resurrect a dead table.
 function equipment(c,hide){
   if(!c.table||!alive(c))return;
   const zero=M().makeScale(0,0,0);
   for(const a of c.stop.o.draw){
     const v=a.m.elements;
     if(v[13]<.777||v[13]>.816||abs((v[12]-c.x)*c.S+(v[14]-c.z)*c.C)<.6)continue;
     a.B.mesh.setMatrixAt(a.k,hide?zero:a.m);a.B.dirty=true
   }
 }
 function table(p){
   if(!available()||!liveStop(p))return false;
   const c=site(p.o.x,p.o.z);
   if(!c?.table||!r.inside(c,player))return false;
   return open({...c,C:cos(c.a),S:sin(c.a),title:p.title,stop:p})
 }
 const facing=(c,flip)=>flip?{...c,C:-c.C,S:-c.S,a:c.a+PI}:c;
 const fresh=(m,cpu)=>m.badminton?shuttle.create(cpu):r.create(m.c.table,0,cpu);
 function open(c=near()){
   if(game||!c||!available()||!alive(c)||!r.inside(c,player))return false;
   const flip=(player.x-c.x)*c.S+(player.z-c.z)*c.C<0;
   const m=game={origin:c,c:facing(c,flip),visit:++serial,badminton:!!c.shuttle,mode:'waiting',
     n:0,i:0,trail:[],bodies:[body(player),null],net:Online.active&&!Online.arena,since:performance.now(),
     get you(){return this.s.p[this.i]},get other(){return this.s.p[1-this.i]}};
   m.s=fresh(m,false);releasePad();equipment(c,true);
   document.body.classList.add('playingTennis');
   openSheet('tennis',markup());install();waiting(m);
   if(m.net&&!request(m,'enter'))return false;
   if(m.badminton)badminton.paint(m);else paint(m);
   return true
 }
 function begin(m,s,i=0,peer=null){
   releasePad();
   m.s=s;m.i=i;m.mode='play';m.paidWins=0;m.peer=peer;m.trail.length=0;
   m.guest=peer?{...People.profile(peer.look,peer.avatar),name:peer.name,id:peer.slot+101,outfit:peer.outfit||Online.peers?.get(peer.id)?.outfit||{}}:localGuest(m.c);
   m.bodies=[body(player),body(m.guest)];if(i)m.bodies.reverse();
   m.hits=m.bounce=m.next=m.score=m.lastDir=0;
   $('tcSolo').hidden=true;$('tennisCourt').classList.remove('tcWaiting');
   $('tcName').textContent=m.guest.name;$('tcReset').hidden=m.net;
   if(m.badminton)badminton.step(m,0,true);
   else {ui(m);paint(m)}
 }
 function leave(send=true){
   const m=game;if(!m)return;
   if(send&&m.net)Online.send({t:'racket.leave',c:m.c.id,key:m.key,visit:m.visit});
   equipment(m.c,false);releasePad();game=null;document.body.classList.remove('playingTennis');
   if(gate==='tennis')closeSheet(true);
   shadowDirty=reflectDirty=true;prev=performance.now()
 }
 if(typeof MiniExit!=='undefined')MiniExit.bind('tennis',()=>{
   const m=game;
   if(!m)return;
   return {title:m.badminton?['退出羽毛球？','Leave badminton?']:m.c.table?
     ['退出乒乓球？','Leave table tennis?']:['退出网球？','Leave tennis?'],
     detail:m.net&&m.mode==='play'?['联机对局仍在进行。','The online match keeps running.']:null,
     valid:()=>game===m&&!player.down&&(!m.net||Online.connected&&Online.active),pause:releasePad,leave:()=>leave()}
 });
 function sound(m){
   const s=m.s;
   if(s.hits&&s.hits!==m.hits){m.trail.length=0;FieldAudio.play('knock',1.13,s.table?1.94:1.43,0,0,.048,'table')}
   const bounce=(s.b?.own?1:0)+(s.b?.bounces||0);
   if(bounce>m.bounce)FieldAudio.play('knock',.53,s.table?2.16:1.69,0,0,.048,'table');
   if(m.hits&&!s.b&&s.reason)FieldAudio.play('tile',.55,s.last===m.you.side?1.45:.81,0,0,.048,'table');
   m.hits=s.b?s.hits:0;m.bounce=bounce
 }
 // Only a confirmed game can grant its street achievement. Several
 // snapshots of the same score, including predictions, count once.
 function settle(m){
   if(m.badminton||m.s.games[m.i]<=m.paidWins)return;
   m.paidWins=m.s.games[m.i];
   if(m.s.table){cityFeat('rally5');award(180,'今天的球王是你！')}
   else {guard.tennisWins=(guard.tennisWins||0)+1;award(185,'网球胜利')}
 }
 function step(dt,paintFrame=true){
   const m=game;if(!m||document.hidden&&!capturing)return;
   if(m.net&&(!Online.connected||!Online.active)){leave(false);return}
   if(!alive(m.c)||guard?.ended||player.down||gate!=='tennis'){leave();return}
   const confirming=typeof MiniExit!=='undefined'&&MiniExit.active('tennis');
   if(confirming&&!m.net)return;
   if(m.mode==='waiting'){
     if(m.net&&(!m.key||m.calling)&&performance.now()-m.since>8000){
       leave();toast(tr('未收到球场回复','No reply from court'));return
     }
     waiting(m);
     if(paintFrame){if(m.badminton)badminton.paint(m);else paint(m)}
     return
   }
   const s=m.s,p=m.you,dir=confirming?0:direction(m)*p.side;
   if(m.net){transmit(m,dir);if(game!==m)return}
   if(m.badminton){shuttle.input(p,dir);return badminton.step(m,dt,paintFrame)}
   r.input(p,dir);r.tick(s,dt);
   if(s.b&&dt>0){
     m.trail.unshift({x:s.b.x,y:s.b.y,z:s.b.z});
     if(m.trail.length>7)m.trail.pop()
   }
   sound(m);if(!m.net)settle(m);ui(m);
   if(paintFrame)paint(m)
 }
 /* @include gameplay/racket-controls.js */
 /* @include gameplay/racket-ui.js */
 /* @include gameplay/racket-view.js */
 /* @include gameplay/badminton.js */
 return {add,reset,near,markers,touchTarget,open,table,key,step,arm,index,releasePad,walkers,receive,netReset,peer:id=>game?.peer?.id===id,
   guest:()=>game?.guest,state:()=>game,courts,badminton}
})();
