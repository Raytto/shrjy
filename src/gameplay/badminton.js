// The school owns the physical nets. Their order is shared with the
// room's immutable list of courts, after all tennis and ping-pong sites.
const badminton=(()=>{
 const rules=shuttle,floorY=.193;
 function wire(register,onReady){
   onReady(()=>{
     if(typeof CDPlaces==='undefined')return;
     let swunNumber=0;
     for(const site of CDPlaces.sites){
      const west=site.avenue===83,swun=site.avenue===2100;
      if(!west&&!swun&&site.avenue!==69)continue;
      let number=0;
      for(const b of site.hit){
       if(!b.shuttle||!b.accessory)continue;
       const n=swun?++swunNumber:++number;
       const a=-site.angle-atan2(b.t,b.c);
       const c={x:site.x+b.x*site.c-b.z*site.t,z:site.z+b.z*site.c+b.x*site.t,
         a,C:cos(a),S:sin(a),net:[b.accessory],number:n,shuttle:true,id:(west?52:swun?81000520:26)+n};
       const title=west?['清水河羽毛球 · '+n+' 号场','UESTC badminton · Court '+n]:swun?['西南民大羽毛球 · '+n+' 号场','SMU badminton · Court '+n]:
         ['四中羽毛球 · '+n+' 号场','Shishi badminton · Court '+n];
       register({id:(west?'uestc-shuttle-':swun?'swun-shuttle-':'shuttle-')+n,title,shuttleCourt:c,x:c.x,z:c.z,r:8.2,height:.86,allSides:true,
         enabled:()=>alive(c)&&!shootout,
         near:(_,p)=>r.inside(c,p)?{e:['打羽毛球','Play badminton']}:null,
         act:()=>open(c)})
      }
     }
   })
 }
 function step(m,dt,draw){
   const s=m.s;
   rules.tick(s,dt);
   if(s.hits&&s.b&&m.hits!==s.hits)FieldAudio.play('knock',.82,s.b.from===m.you.side?2.05:1.74,0,0,.047,'table');
   if(s.score[0]+s.score[1]>m.score)FieldAudio.play('tile',.49,s.last===m.you.side?1.62:.91,0,0,.061,'table');
   m.score=s.score[0]+s.score[1];m.hits=s.hits;
   ui(m);
   if(draw)paint(m)
 }
 function ui(m){
   const s=m.s,p=m.you,q=rules.cue(s,p),key=padActive?'A':touchUI?tr('点按','Tap'):tr('空格','Space');
   const label=s.phase==='ready'&&s.serve===p.side?tr('发球','Serve'):tr('挥拍','Swing');
   const reason=s.reason==='net'?tr('下网','Net'):s.reason==='out'?tr('出界','Out'):tr('落地','Down');
   const mine=s.last===p.side;
   const status=s.phase==='game'?mine?tr('你拿下本局','You won the game'):tr('对方拿下本局','Opponent won the game'):
     s.phase==='point'?reason+(mine?tr(' · 你得分',' · Your point'):tr(' · 对方得分',' · Opponent scores')):
     s.phase==='ready'?s.serve===p.side?key+' '+label:tr('对方发球','Opponent serves'):
     q&&!q.reachable?(q.delta>0?tr('向右移动 →','Move right →'):tr('← 向左移动','← Move left')):
     q?.armed?tr('准备回球','Swing ready'):q?.close?key+' '+label+'!':tr('第 '+s.hits+' 拍','Rally '+s.hits);
   const hint=padActive?tr('左摇杆移动 · A 挥拍','Move with stick · A to swing'):
     touchUI?tr('左右移动 · 绿圈挥拍','Move · Swing on green'):tr('A / D 移动 · 绿圈时点击或按空格','A / D to move · Click or Space on green');
   const pair=a=>[a[m.i],a[1-m.i]].join(' ∶ ');
   const title=tr('羽毛球 · 第 '+s.round+' 局 · 局分 ','Badminton · Game '+s.round+' · Games ')+pair(s.games);
   for(const [id,txt] of [['tcGames',title],['tcScore',pair(s.score)],['tcTip',status],['tcHelp',hint],['tcHit',label]]){
     if($(id).textContent!==txt)$(id).textContent=txt
   }
   $('tcTip').classList.toggle('strike',!!q?.close&&q.reachable)
 }
 function ring(q){
   const el=$('tcRing');
   if(!q||q.t>.91||q.t<-.14){el.hidden=true;return}
   const a=world(q.x,q.y,q.z).project(camera);
   if(abs(a.x)>.97||abs(a.y)>.98||a.z>=1){el.hidden=true;return}
   el.hidden=false;el.classList.toggle('tcNow',q.close&&q.reachable);el.classList.toggle('tcFar',!q.reachable);
   el.style.transform='translate('+round((a.x+1)*.5*innerWidth)+'px,'+round((1-a.y)*.5*innerHeight)+'px) translate(-50%,-50%)';
   el.firstElementChild.style.transform='scale('+(1+1.09*clamp((q.t-.23)/.68))+')';
   el.lastElementChild.textContent=q.reachable?(q.armed?'✓':q.close?tr('挥拍','Swing'):tr('接球点','Here')):q.delta>0?'→':'←'
 }
 function ease(v){v=clamp(v);return v*v*(3-2*v)}
 function limit(v,origin,span){
   const d=v.distanceTo(origin);
   if(d>span)v.lerp(origin,1-span/d)
 }
 // Thread a visible shaft and string bed into the standard right hand.
 // The non-playing hand holds the shuttle only until the serve.
 function arm(o,side,body){
   const p=o.racket,{s,c}=game,i=p.side;
   const shoulder=V(side*.319,.356,0).applyMatrix4(body);
   const limb=(grip)=>{
     const elbow=shoulder.clone().lerp(grip,.51);
     const flex=sqrt(max(.001,.26**2-.25*grip.distanceToSquared(shoulder)));
     elbow.y-=flex*.88;elbow.x-=i*side*flex*.45*c.C;elbow.z+=i*side*flex*.45*c.S;
     People.art.arm(People.of(o,p===game.you),null,side,shoulder,elbow,grip,0,true,o.a)
   };
   if(side===1){
     if(s.phase!=='ready'||s.serve!==i)return false;
     const b=rules.onHand(p);limb(world(b.x,b.y-.052,b.z));return true
   }
   const serve=s.phase==='ready'&&s.serve===i;
   const hit=p.hit,b=s.b,k=clamp(p.swing/(hit ? .32 : .24));
   const t=b&&b.from!==i&&s.phase==='live'?b.time-b.age:2;
   // Prepare across the body before a backhand instead of switching
   // sides in one frame. The head meets the incoming shuttle on the beat.
   const prep=ease((.55-t)/.29)*ease((t+.25)/.22);
   const back=b?prep*clamp((p.x-b.tx)*i*1.21+.36):0;
   const sweep=sin(PI*k);
   const tip=world(p.x+i*(.71-1.19*back-.88*sweep),
     1.79+.23*prep+.27*sweep+.025*sin(s.clock*4),p.z-i*(.51-.23*prep+.18*sweep));
   if(serve)tip.copy(world(p.x+i*.71,1.68,p.z-.36*i));
   else if(k&&hit)tip.lerp(world(hit.x,hit.y,hit.z),k*k);
   else if(t<.23&&(s.cpu&&i<0||p.wind>0)){
     const contact=world(b.tx,b.ty,b.tz);tip.lerp(contact,ease((.23-t)/.23))
   }
   // Limit the hand through a late correction or a miss. Preserve a rigid
   // shaft and an arm's reach, even with a wide ball or a very slow frame.
   const last=o.racketFrame;
   const dt=last?.p===p?s.clock-last.clock:1;
   if(dt<.1)limit(tip,last.tip,dt*15);
   const axis=tip.clone().sub(shoulder).normalize();
   const d=max(.001,tip.distanceTo(shoulder)),span=clamp(.51*d,.32,.565);
   const along=(span*span+d*d-.535**2)/(2*d);
   const grip=V(i*(.19*c.C-.73*c.S),-.42,-i*(.19*c.S+.73*c.C));
   grip.addScaledVector(axis,-axis.dot(grip)).normalize().multiplyScalar(sqrt(max(0,span*span-along*along)));
   grip.add(shoulder).addScaledVector(axis,along);
   if(dt<.1)limit(grip,last.grip,dt*7.5);
   limit(grip,shoulder,.565);
   axis.subVectors(tip,grip).normalize();
   tip.copy(grip).addScaledVector(axis,.535);
   o.racketFrame={p,tip,grip,clock:s.clock};
   limb(grip);
   const accent=i>0?0x2de7ce:0xffbc3d;
   beam(grip.clone().addScaledVector(axis,-.081),grip.clone().addScaledVector(axis,.113),.044,0x102437);
   beam(grip.clone().addScaledVector(axis,.109),tip.clone().addScaledVector(axis,-.158),.024,accent);
   const width=V().crossVectors(axis,V(c.S,.23,c.C));
   if(width.lengthSq()<.01)width.set(c.C,0,-c.S);
   width.normalize();
   const oval=(u,v)=>tip.clone().addScaledVector(width,.133*u).addScaledVector(axis,.183*v);
   let prev=oval(1,0);
   for(let j=1;j<=18;j++){
     const next=oval(cos(TAU*j/18),sin(TAU*j/18));
     beam(prev,next,.019,j%5?accent:0x153146);prev=next
   }
   for(let j=-2;j<=2;j++){
     const v=j*.33,u=sqrt(1-v*v);
     beam(oval(u,v),oval(-u,v),.007,0xfffbee);beam(oval(v,u),oval(v,-u),.007,0xfffbee)
   }
   return true
 }
 // The cork leads the flight. The feather skirt follows the velocity,
 // including the steep final descent, and rests on its side after landing.
 function feathers(s,c){
   const b=s.b||rules.onHand(s.p[s.serve===1?0:1]);
   const n=world(b.x,b.y,b.z),fly=s.phase==='live';
   const axis=fly?V(-b.vx*c.C-b.vz*c.S,-b.vy,b.vx*c.S-b.vz*c.C).normalize():
     s.phase==='ready'?V(0,1,0):V(c.C,.25,-c.S).normalize();
   const u=V().crossVectors(axis,V(c.S,.12,c.C));
   if(u.lengthSq()<.002)u.set(c.C,0,-c.S);
   u.normalize();
   const v=V().crossVectors(axis,u);
   const tail=n.clone().addScaledVector(axis,.169);
   const root=n.clone().addScaledVector(axis,.031);
   frag.add(trs(matrix,n.x,n.y,n.z,.074,.074,.074),0xffcc3a,7);
   beam(root,n.clone().addScaledVector(axis,.061),.05,0x1576a3);
   for(let j=0;j<10;j++){
     const f=j*TAU/10,d=u.clone().multiplyScalar(.074*cos(f)).addScaledVector(v,.074*sin(f));
     beam(root.clone().addScaledVector(d,.28),tail.clone().add(d),.022,j%2?0xffffff:0xfff3cb)
   }
   if(fly){
     const px=max(.0001,2*camera.position.distanceTo(n)*Math.tan(camera.fov*PI/360)/H);
     rim.add(matrix,0xffffff,max(3.1,.034/px),px)
   }
   wheel.add(trs(matrix,n.x,floorY+.014,n.z,.19,.006,.113,c.a),0x183750)
 }
 function paint(m){
   const {s,c,you}=m,f=you.side;
   camera.position.copy(world(you.x*.51,3.18,f*(9.14+max(0,you.z*f-4.18)*.49)));
   camera.lookAt(world(you.x*.22,1.75,.54*f));
   camera.fov=clamp(64+max(0,1.18-camera.aspect)*34,64,91);
   camera.updateProjectionMatrix();camera.updateMatrixWorld();daylight();
   CDPlaces.update(camera.position.x,camera.position.z,camera.position.y);
   for(const g of moving)g.mesh.count=0;
   drawGarden();renderTown();shadowsUnder();lampHalos();
   for(let j=0;j<2;j++){
     const p=s.p[j],a=world(p.x,floorY,p.z),o=m.bodies[j];
     if(!o)continue;
     const turn=p.hit&&p.swing?(p.hit.x-p.x)*.41*clamp(p.swing/.32):clamp(p.v*.083,-.28,.28);
     o.turn=damp(o.turn||0,turn,18,max(0,s.clock-(o.racketFrame?.clock||0)));
     Object.assign(o,{x:a.x,y:a.y,z:a.z,a:c.a+(p.side===1?PI:0)-o.turn*p.side,
       step:p.step,speed:hypot(p.v,p.vz),tilt:p.swing*.1,racket:p});
     personMesh(o);
     wheel.add(trs(matrix,a.x,floorY+.009,a.z,.73,.011,.414,c.a),0x24465b)
   }
   feathers(s,c);courtView(m);render();ring(rules.cue(s,you));
   if(m.mode==='waiting')vacancy(m,m.other.x,1.16,m.other.z)
 }
 function spare(x,y,z){
   const cork=V(x-.089,y-.02,z),root=V(x-.038,y-.014,z);
   frag.add(trs(matrix,cork.x,cork.y,cork.z,.079,.079,.079),0xffc22b,7);
   beam(cork,root,.053,0x1476a0);
   const tip=a=>V(x+.113,y+.033+.083*cos(a),z+.083*sin(a));
   for(let i=0;i<9;i++){
     const end=tip(i*TAU/9);
     beam(root,end,.029,0xfffbef);beam(end,tip((i+1)*TAU/9),.015,0xffffff)
   }
 }
 return {wire,step,ui,paint,arm,spare,cue:rules.cue}
})();
