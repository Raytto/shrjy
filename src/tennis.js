// Both sports stay in the city. Real nets, tables and their damage anchors
// own entry and exit. The room and offline play use the same metre-scale rules.
const Tennis=(()=>{
 const r=racketRules(),courts=[],held=new Set(),right=new Set(['KeyD','ArrowRight']),left=new Set(['KeyA','ArrowLeft']);
 const tr=(zh,en)=>window.parkLanguage.en?en:zh;
 let game=null,swipe=null,mouse=null;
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
   for(const c of courts){
     const d=blip(player,c);if(d>28||!alive(c))continue;
     const side=(player.x-c.x)*c.S+(player.z-c.z)*c.C>0?1:-1;
     const z=side*10.4;
     InteractFX.spot(c.x+c.S*z,.01,c.z+c.C*z,-c.a+(side===1?0:PI),.83,focus===c,clamp((28-d)/7))
   }
 }
 function index(){
    if(districts.some(d=>d.sportsSpot))return;
    for(const [id,u,v,dx,dz,name,short,hint] of [
      [27,1608,692,0,5.4,'软件园 D7 南侧 · 篮球场','D7 篮球场','南北向球场，走进场内按 E 开球'],
      [48,1596,931,0,9.1,'桂溪公园东园 · 球场','桂溪球场','按 E 打网球，北边还有篮球和乒乓球']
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
     if(n.seated||n.down||n.dead||n.captured||n.pooled||n.rescuedDown||n.vendor||n.courtSit||n.follow||n.streetTask||n.mate||n.swim||n.guest)continue;
     const q=blip(n,c)+abs(n.y)*4;
     if(q<d){d=q;best=n}
   }
   return best
 }
 function localGuest(c){
   if(c.table){
     const id=682+c.id,name=['黄大爷','陈大爷','邓大爷','钟大爷','罗大爷'][id%5];
     return {id,name:tr(name,'Uncle '+['Huang','Chen','Deng','Zhong','Luo'][id%5]),type:'citizen',
       folk:'uncle',palette:[0x195c73,0xc4472e,0x295f5a][id%3]}
   }
   return opponent(c)||{id:364+c.id,name:tr('街坊球友','Local player'),type:'citizen',palette:0xce5645}
 }
 function body(src){
    return {...src,id:src.id??0,role:null,partner:null,gathering:null,streetTask:null,handset:false,heldGun:null,seated:false,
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
 function open(c=near()){
   if(!c||!available())return false;
   const guest=localGuest(c);
   const m=game={c,guest,n:1,s:null,localGuest:guest,i:0,trail:[],net:Online.active&&!Online.arena,
     get you(){return this.s?.p[this.i]},get other(){return this.s?.p[1-this.i]}};
   document.body.classList.add('playingTennis');
   openSheet('tennis',markup());
   install();lobby(m);return true
 }
 function begin(m,s,i=0,peer=null){
   releasePad();equipment(m.c,true);
   m.s=s;m.i=i;m.n=s.n;m.mode='play';m.final=false;m.paid=false;m.peer=peer;m.trail.length=0;
   m.guest=peer?{...People.profile(peer.look,peer.avatar),name:peer.name,id:peer.slot+101}:m.localGuest;
   m.bodies=[body(player),body(m.guest)];if(i)m.bodies.reverse();
   m.hits=0;m.bounce=0;m.next=0;m.spoken='';m.dialog='';m.lastDir=0;
   $('tcMenu').hidden=true;$('tennisCourt').classList.remove('tcLobby');
   $('tcName').textContent=m.guest.name;$('tcReset').hidden=m.net;
   ui(m);paint(m)
 }
 function leave(send=true){
   const m=game;if(!m)return;
   if(send&&m.net&&!m.final)Online.send({t:'racket.leave',c:m.c.id,key:m.key});
   equipment(m.c,false);releasePad();game=null;document.body.classList.remove('playingTennis');
   if(gate==='tennis')closeSheet(true);
   shadowDirty=reflectDirty=true;prev=performance.now()
 }
 function sound(m){
   const s=m.s;
   if(s.hits&&s.hits!==m.hits){m.trail.length=0;FieldAudio.play('knock',1.13,s.table?1.94:1.43,0,0,.048,'table')}
   const bounce=(s.b?.own?1:0)+(s.b?.bounces||0);
   if(bounce>m.bounce)FieldAudio.play('knock',.53,s.table?2.16:1.69,0,0,.048,'table');
   if(m.hits&&!s.b&&s.reason)FieldAudio.play('tile',.55,s.last===m.you.side?1.45:.81,0,0,.048,'table');
   m.hits=s.b?s.hits:0;m.bounce=bounce
 }
 function settle(m){
   if(m.paid||m.s.phase!=='over'||m.net&&!m.final)return;
   m.paid=true;
   if(m.s.result===m.you.side){
     if(m.s.table){cityFeat('rally5');award(180,'今天的球王是你！')}
     else {guard.tennisWins=(guard.tennisWins||0)+1;award(185,'网球胜利')}
   }
   $('tcReset').hidden=false
 }
 function step(dt,paintFrame=true){
   const m=game;if(!m||document.hidden&&!capturing)return;
   if(!alive(m.c)){leave();return}
   if(m.badminton)return badminton.step(m,dt,paintFrame);
   if(m.mode!=='play'){menu(m);if(m.net)poll(m);return}
   const s=m.s,p=m.you;
   const dir=direction(m)*p.side;
   if(m.net&&!m.final)transmit(m,dir);
   r.input(p,dir);
   if(!m.net||!m.final)r.tick(s,dt);
   if(s.b&&dt>0){
     m.trail.unshift({x:s.b.x,y:s.b.y,z:s.b.z});
     if(m.trail.length>7)m.trail.pop()
   }
   sound(m);settle(m);ui(m);
   if(paintFrame)paint(m)
 }
 /* @include gameplay/racket-controls.js */
 /* @include gameplay/racket-ui.js */
 /* @include gameplay/racket-view.js */
 /* @include gameplay/badminton-rules.js */
 /* @include gameplay/badminton.js */
 return {add,reset,near,markers,open,table,key,step,arm,index,releasePad,walkers,receive,netReset,peer:id=>game?.peer?.id===id,
   guest:()=>game?.guest,state:()=>game,courts,badminton}
})();
