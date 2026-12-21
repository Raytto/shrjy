 // The bottle is attached to the gripping hand up to the release frame.
 // After that it is a small, short-lived item in world space, not a HUD icon.
 const looseBottles=[],flask=M(),stand=M();
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 function drinkPose(t){
   const raise=smooth((t-.26)/.56)-smooth((t-1.48)/.48);
   const tilt=smooth((t-.77)/.32)-smooth((t-1.48)/.32);
   const reach=smooth(t/.24),flick=smooth((t-1.92)/.24);
   const pitch=-(.16+1.18*raise+.65*tilt+.42*flick);
   const x=mix(-.29-.18*flick,-.057,raise);
   const y=mix(.77+.23*reach-.083*flick,1.454+.097*tilt,raise)-cos(pitch)*.218;
   const z=mix(.23+.158*reach,.203-.018*tilt,raise)-sin(pitch)*.218;
   return {x,y,z,pitch,tilt,raise,full:1-smooth((t-.87)/.63)}
 }
 function bottle(root,u,y,v,angle,full,roll=0){
   const b=flask.multiplyMatrices(root,trs(stand,u,y,v,1,1,1,0,angle,roll));
   const band=(Y,d,h,c,t=4)=>model(b,0,Y,0,d,h,d,c,t,0,0,0,wheel);
   band(0,.14,.29,0xa2dbec);band(-.139,.149,.04,0x4191ad);
   band(.146,.122,.047,0xbce7ed);band(.185,.062,.044,0xbbebff);
   band(.216,.072,.033,0x056fa3);
   if(full>.02)band(-.133+full*.128,.143,.256*full,0x29bcf3);
   band(.019,.15,.095,0xf8fbff);band(.057,.153,.026,0x0873ad);
   model(b,0,.006,.076,.082,.031,.009,0x047e9e);
   model(b,0,.007,-.076,.086,.027,.009,0x047e9e)
 }
 function dropBottle(q){
   const b=drinkPose(2.16),s=sin(q.face),c=cos(q.face);
   const x=q.x+b.x*c+b.z*s,z=q.z-b.x*s+b.z*c;
   let dx=0,dz=0;
   // Keep it on this floor and on the player's side of the machine.
   for(const [u,v] of [[-.73,-.39],[-.46,-.58],[.11,-.55],[.38,-.32]]){
     const X=c*u+s*v,Z=-s*u+c*v;
     if(!obAt(x+X,q.base+.04,z+Z,.17,.86,.04)&&abs(floorAt(x+X,q.base,z+Z,.08)-q.base)<.22){dx=X;dz=Z;break}
   }
   const o={x,y:q.base+b.y,z,face:q.face,pitch:b.pitch,roll:0,t:0,owner:q.owner,
     vx:dx*1.72,vy:.86,vz:dz*1.72,bounces:0,settled:false};
   o.stop={kind:'empty',title:'饮用水空瓶',o,x,y:o.y,z,reach:1.97};
   if(looseBottles.length>=24)looseBottles.shift();
   looseBottles.push(o)
 }
 function sip(q){
   const g=q.owner;
   if(q.age>=1.51&&!q.consumed){
     q.paid=0;q.consumed=true;
     g.energy=(g.energy||0)+1;
     const hp=plusLife(g,12,'喝水'),ward=min(22,max(0,g.maxWard-g.ward));
     g.ward+=ward;g.drink=g.time+(hp||ward?14:3);
     q.notice='精力 +1'+(hp?'　生命 +'+hp:'')+(ward?'　护盾 +'+ceil(ward):'');
     q.noticeAt=4;
     tone(330,210,.12,.07,'sine');tone(380,250,.11,.05,'sine',.14)
   }
   if(q.age>=2.16&&!q.dropped){dropBottle(q);q.dropped=true}
   if(q.age<3.1)return true;
   toast(q.notice+'　空瓶可捡起回收',2.35);return false
 }
 function stepBottles(t){
   for(let i=looseBottles.length-1;i>=0;i--){
     const b=looseBottles[i];
     if(b.dead||(b.t+=t)>105||b.y< -45){looseBottles.splice(i,1);continue}
     if(b.settled&&b.t<b.check)continue;
     const floor=floorAt(b.x,b.y,b.z,.074)+.08;
     b.check=b.t+.35;
     if(b.settled&&abs(floor-b.y)<.025)continue;
     b.settled=false;b.vy-=9.81*t;
     b.x+=b.vx*t;b.y+=b.vy*t;b.z+=b.vz*t;
     b.pitch-=t*5.8;b.roll+=t*2.42;
     if(b.y<=floor){
       b.y=floor;b.vy=abs(b.vy)*.29;b.vx*=.32;b.vz*=.32;b.bounces++;
       if(b.bounces===1&&blip(player,b)<6)sfx('click',.36);
       if(b.bounces>=2||b.vy<.35){
         b.settled=true;b.pitch=-HPI;b.roll=0;b.vx=b.vy=b.vz=0
       }
     }
     Object.assign(b.stop,{x:b.x,y:b.y,z:b.z})
   }
 }
 const groundFrame=M();
 function drawBottles(){
   for(const b of looseBottles){
     if(b.dead||b.owner!==guard||BottleFlip.holding?.(b)||abs(b.x-camera.position.x)+abs(b.z-camera.position.z)>48)continue;
     bottle(trs(groundFrame,b.x,b.y,b.z,1,1,1,b.face+.47*b.roll),0,0,0,b.pitch,0,b.roll)
   }
 }
 function nearestBottle(best,score,extra){
   let picked=null;
   for(const b of looseBottles){
     if(b.dead||b.owner!==guard||!b.settled||abs(b.y-player.y)>.8)continue;
     const p=b.stop,d=blip(b,player);
     if(d>p.reach+extra)continue;
     const dot=((b.x-player.x)*sin(player.a)-(b.z-player.z)*cos(player.a))/max(.01,d);
     // Right after drinking, E should pick up the bottle beside your foot
     // instead of buying another drink. A bin within reach can take it directly.
     const byFoot=b.t<6.2&&d<1.64&&(!best||best.kind==='vending');
     const rank=byFoot?8-d:dot*2.3-d+(player.p<-.42?2.2:.3);
     if(!byFoot&&dot<.23&&d>.76||(best||picked)&&rank<score||!stationClear(p))continue;
     score=rank;picked=p
   }
   return picked
 }
 function pick(p){
   if(!p.o.settled||p.o.owner!==guard||p.o.dead)return;
   p.o.dead=true;
   guard.emptyBottles=(guard.emptyBottles||0)+1;
   sfx('click');toast('捡起空瓶 × '+guard.emptyBottles+'　送到回收桶可换金币')
 }
 function recycle(p){
   const g=guard;
   let n=g.emptyBottles||0;
   for(const b of looseBottles){
     if(b.dead||!b.settled||b.owner!==g||abs(b.y-p.y)>1.5||blip(b,p)>3.6||!stationClear(b.stop))continue;
     b.dead=true;n++
   }
   if(!n)return toast('可回收物　捡起空瓶带来，每个换 1 金币');
   g.emptyBottles=0;g.teaChips=Mahjong.money(g)+n;
   player.wave=.65;sfx('chime');toast('回收空瓶 × '+n+'　金币 +'+n)
 }
 function reset(){
   looseBottles.length=0;
   hideCard()
 }
