// Open-world encounters stay outside monsters: a wandering animal never
// counts against a challenge's quota, and a companion can never be captured.
const OrbWild=(()=>{
 const list=[],allies=[],limit=3;
 const dens=[
   ['slime',-516,-2582],['web',-479,-2460],['moth',-370,-2547],
   ['slime',-908,-2516],['web',-1018,-2415],['moth',-820,-2614],
   ['web',-148,-352],['slime',-95,-388],
   ['moth',542,-1448],['slime',478,-1372],
   ['slime',-1750,-2818],['web',-1868,-2698],
   ['moth',74,460],['web',-250,524],['slime',-131,1083]
 ];
 const species={
   slime:['果冻史莱姆',32,2.47,1.12,.62,1.66,5,0,0x099887,0x23d7b2,0xb6fff3],
   fish1:['泡泡鳐',30,4,.65,.55,7,7,0,0x2366bd,0x68d9ff,0x9ef9fa],
   fish2:['灯笼团子',35,4,1.03,.46,8,8,0,0xe34e47,0xffac47,0xffe06d]
 };
 const icon={web:'spider',moth:'bee'};
 const def=k=>species[k]||fauna[k];
 const skin=M();
 let serial=0,rounds=null,bell=null;
 /* @include gameplay/combat/wild-online.js */
 function describe(n){
   if(!n||n.captain||n.giant||n.dragon||n.kind==='king'||n.ally||!def(n.kind))return null;
   const d=def(n.kind);
   return {id:icon[n.kind]||n.kind,kind:n.kind,name:n.name||d[0],color:d[9],n}
 }
 function creature(kind,x,y,z,wild){
   const d=def(kind),scale=wild?1:min(1.03,1.18/d[3]);
   const id=++serial,air=kind==='moth'?1.18:kind==='seer'?.76:kind==='fish1'?.89:kind==='fish2'?.69:0;
   return {id,kind,name:d[0],color:d[9],wild,ally:!wild,x,y:y+air,z,a:id*2.4,air,flying:air>0,
     size:scale,height:d[3]*scale,radius:d[4]*scale,hp:d[1],top:d[1],dead:false,
     spawn:wild?0:.41,hurt:0,wind:0,windTotal:.54,walk:id,phase:1,frozen:0,age:0,
     tx:x,tz:z,homeX:x,homeZ:z,think:0,cool:.74,alert:0,jam:0,pace:0,hit:0}
 }
 function setup(){
   disconnect();
   serial=0;list.length=allies.length=0;
   // A bounded, deterministic search keeps new trees and park fixtures clear
   // without touching the random sequence that generates the rest of the city.
   for(const [kind,cx,cz] of dens)for(let i=0;i<75;i++){
     const a=i*2.39996,r=1.8*sqrt(i),x=cx+r*sin(a),z=cz+r*cos(a);
     if(ranStep(x,z)!==0||!RoadReal.clearLane(x,z,3.7)||bridgeTop(x,z)>0||overWater(x,z))continue;
     const y=groundAt(x,z,1.5);
     if(y<-.11||y>1.2||obAt(x,y+.05,z,1.26,2.8))continue;
     list.push(creature(kind,x,y,z,true));break
   }
 }
 function capture(n){
   const i=list.indexOf(n);if(i<0||n.dead)return false;
   n.captured=n.dead=true;n.wind=0;list.splice(i,1);return true
 }
 function release(item,x,y,z){
   const key=item?.kind||item?.id,k=key==='spider'?'web':key==='bee'?'moth':key;
   if(!def(k)||k==='king'||![x,y,z].every(Number.isFinite))return null;
   if(Online.active&&(!Number.isSafeInteger(item.allyId)||Online.arena))return null;
   // A duplicate release receipt must not create another companion.
   const idx=allies.findIndex(n=>n.item===item||item.allyId&&n.item.allyId===item.allyId);
   if(idx!==-1)allies.splice(idx,1)[0].dead=true;
   if(allies.length>=limit){
     const out=allies.shift();out.dead=true;
     ring(enemyCenter(out),.95,0x77ffdd,.28)
   }
   const level=floorAt(x,y+.18,z,.245);
   const n=creature(k,x,Number.isFinite(level)?level:terrainDeck(x,z,y+1.5),z,false);
   n.item=item;n.name=item.name||n.name;n.a=atan2(player.x-x,player.z-z);
   allies.push(n);ring(enemyCenter(n),1.34,n.color,.3);return n
 }
 function hurt(n,amount,source='ally'){
   if(!n?.wild||n.dead||!(amount>0))return false;
   if(Online.active&&activeWild){
     if(Online.arena||!n.den||!Online.connected)return false;
     if(source==='fist')return Online.send({t:'field.punch',mainWild:n.den,seq:++actionSerial});
     return false
   }
   const p=enemyCenter(n),hit=min(n.hp,max(1,round(amount)));
   n.hp-=hit;n.hurt=.14;n.alert=12.8;n.provoked=true;
   if(source!=='ally'){hitTick=now+.17;guard.lastTarget=n;guard.tag=1.8}
   impactNumber(n,hit,0,{down:!n.hp,color:'#fff6c1'});
   spark(p,2.9,n.color);spark(p,2,0xfff6c1);
   if(n.hp>0)return true;
   n.dead=true;n.wind=0;
   if(typeof OrbTeam!=='undefined')OrbTeam.reward(n);
   ring(p,n.height*1.8,n.color,.39);
   for(let i=0;i<6;i++)spark(p,2+i*.45,i%2?n.color:0xeaffb5);
   return true
 }
 function sight(from,to){
   const ray=to.clone().sub(from),d=ray.length();
   return d<.36||scanRay(from,ray.normalize(),d,false).d>=d-.24
 }
 function exposed(n,from){
   if(n.dead||n.captured||n.ally||Online.arena||Online.me?.activity||race)return false;
   const c=vehicle||player,to=enemyCenter(n);
   return sight(V(c.x,c.y+1.42,c.z),to)&&(!from||sight(from,to))
 }
 function move(n,x,z,pace,dt,reference){
   const dx=x-n.x,dz=z-n.z,d=hypot(dx,dz),angle=atan2(dx,dz),step=min(d,pace*dt);
   let moved=false;
   if(d>.08&&step>0){
     const r=min(n.radius*.65,.45),eye=n.y-n.air;
     for(const offset of [0,.84,-.84]){
       const a=angle+offset,X=n.x+step*sin(a),Z=n.z+step*cos(a);
       if(n.wild&&(ranStep(X,Z)!==0||overWater(X,Z)))continue;
       const h=floorAt(X,eye+.07,Z,r);
       if(h<eye-.63||h>eye+.51||obAt(X,h+n.air+.045,Z,r,n.height,.33))continue;
       n.x=X;n.z=Z;n.a+=ang(n.a,a)*min(1,dt*10);moved=true;break
     }
   }
   n.jam=d>1.28&&!moved?n.jam+dt:0;
   n.pace=damp(n.pace,moved?min(1,pace*.49):0,11,dt);
   n.walk+=dt*(.88+8.4*n.pace);
   const deck=floorAt(n.x,n.y-n.air+.08,n.z,.23);
   const float=n.air?sin(n.age*3.53+n.id)*.086:0;
   let y=deck;
   if(!n.wild&&(overWater(n.x,n.z)||reference?.swim))y=max(y,currentAt(n.x,n.z).h);
   n.y=damp(n.y,y+n.air+float,17,dt)
 }
 function wander(n,c,dt){
   const d=blip(n,c),home=hypot(n.x-n.homeX,n.z-n.homeZ);
   if(n.alert<=0)n.provoked=false;
   const canSee=!vehicle&&!player.fly&&!player.swim&&abs(c.y-n.y)<2.64&&
     hypot(c.x-n.homeX,c.z-n.homeZ)<(n.provoked?36:15);
   if(playing(guard)&&canSee&&d<7.2&&n.alert<=0&&sight(enemyCenter(n),V(c.x,c.y+1,c.z)))n.alert=2.9;
   const hunt=canSee&&n.alert>0&&d<(n.provoked?38:13.4);
   const range=def(n.kind)[5],reach=n.kind==='moth'?4.4:range;
   if(n.wind>0){
     n.wind=max(0,n.wind-dt);
     if(!n.wind){
       const from=enemyCenter(n),p=V(n.tx,n.ty+.67,n.tz);
       n.hit=.29;n.cool=2.45;n.think=0;
       if(SchoolGuard.crossing(from,p))return;
       if(n.air)trace(from,p,0xffb04e,.21,.064);
       ring(p,1.08,0xffc369,.22);
       if(canSee&&hypot(c.x-n.tx,c.z-n.tz)<1.38&&d<reach+.87&&sight(from,p)){
         hurtHero(def(n.kind)[6],n.x,n.z,n.kind);
         if(!guard||guard.free){shaking=max(shaking,.038);sfx('bonk',.33)}
       }
     }
     return
   }
   if(hunt){
     if(d<6.7&&playing(guard))n.alert=max(n.alert,1.33);
     if(d<reach&&n.cool<=0&&sight(enemyCenter(n),V(c.x,c.y+.78,c.z))){
       n.tx=c.x;n.ty=c.y;n.tz=c.z;n.wind=n.windTotal;return
     }
     move(n,c.x,c.z,d>reach*.75?def(n.kind)[2]:0,dt);
     if(d>0)n.a+=ang(n.a,atan2(c.x-n.x,c.z-n.z))*min(1,dt*7)
   }else{
     if(n.think<=0||n.jam>.41||home>8){
       const a=2.4*n.id+n.age*1.92,r=home>7?0:2.72+1.78*sin(n.age+n.id);
       n.tx=n.homeX+r*sin(a);n.tz=n.homeZ+r*cos(a);n.think=3.7+sin(a);n.jam=0
     }
     move(n,n.tx,n.tz,canSee&&d<6.8?0:.94,dt);
     if(canSee&&d<6.8)n.a+=ang(n.a,atan2(c.x-n.x,c.z-n.z))*min(1,dt*5)
   }
 }
 function closest(n,c){
   let best=null,weight=1e4;
   function consider(a){
     if(a.dead||a.spawn>.24||a.captured||a.ally||a.bounty||a.hp<=0)return;
     const toHero=blip(a,c)-a.radius,toPet=blip(a,n)-a.radius;
     if(toHero>49||toPet>16||hypot(a.x-n.homeX,a.z-n.homeZ)>17.3||abs(a.y-n.y)>3.91)return;
     const cost=toPet+.28*toHero+(a.wild&&!a.alert?2:0);
     if(cost<weight&&sight(enemyCenter(n),enemyCenter(a))){weight=cost;best=a}
   }
   if(Online.active){
     for(const a of FieldNet.units)consider(a)
   }else if(guard)for(const a of monsters)consider(a);
   for(const a of list)consider(a);
   return best
 }
 // Defend the release area. A departing car, train or teleport never
 // drags a companion across the map or through a blocked passage.
 function defend(n,i,c,dt){
   const side=i===0?-1:i===1?1:0;
   if(n.think<=0||n.target?.dead){
     n.target=vehicle||player.fly||player.swim?null:closest(n,c);
     n.think=.205+.034*i
   }
   const t=n.target;
   if(!t||t.dead||t.captured||t.ally||t.net&&!FieldNet.units.includes(t)||blip(t,c)>50){
     const phase=.87*n.id+.61*n.age;
     const x=n.homeX+1.28*cos(phase),z=n.homeZ+1.28*sin(phase);
     const d=hypot(n.x-x,n.z-z);
     move(n,x,z,d>.31?min(5.74,.92+d*.55):0,dt);
     return
   }
   const dx=t.x-n.x,dz=t.z-n.z,d=hypot(dx,dz),yaw=atan2(dx,dz);
   const ranged=!!n.air,range=t.radius+(ranged?8.4:1.61);
   const approach=t.radius+(ranged?4.2:.87);
   move(n,t.x-approach*sin(yaw)+.31*side*cos(yaw),t.z-approach*cos(yaw)-.31*side*sin(yaw),d>approach+.15?5.9:0,dt,c);
   n.a+=ang(n.a,yaw)*min(1,dt*11);
   if(d>range||n.cool>0||n.spawn>.08)return;
   const from=enemyCenter(n),to=enemyCenter(t);
   if(!sight(from,to)||SchoolGuard.crossing(from,to)){n.target=null;n.cool=.32;return}
   n.hit=.28;n.cool=ranged?1.41:1.12;
   const damage=n.kind==='fish2'?11:ranged?8:n.kind==='slime'?7:9;
   if(ranged)trace(from,to,n.color,.18,.052);
   else ring(to,.79,n.color,.23);
   if(Online.active)assistTarget(n,t);
   else if(t.wild)hurt(t,damage);
   else if(guard&&!t.net)wound(t,damage,'ally',false,to)
 }
 function tick(dt){
   if(!player||guard?.ended||Online.arena||Online.active&&(!Online.connected||!Online.me?.hp)){
     allies.length=0;return
   }
   const c=vehicle||player;
   for(let i=allies.length-1;i>=0;i--){
     const n=allies[i];
     if(hypot(c.x-n.x,c.y-(n.y-n.air),c.z-n.z)<=50)continue;
     if(activeWild&&n.item?.allyId)Online.send({t:'field.wildPose',gone:n.item.allyId});
     n.dead=true;allies.splice(i,1);ring(enemyCenter(n),.95,0x77ffdd,.28)
   }
   if(director||race||Online.me?.activity)return;
   for(let i=list.length-1;i>=0;i--){
     const n=list[i];
     if(n.dead){list.splice(i,1);continue}
     if(abs(n.x-c.x)>96||abs(n.z-c.z)>96){n.alert=n.wind=n.hit=n.hurt=0;continue}
     n.age+=dt;n.think-=dt;n.cool-=dt;n.hurt=max(0,n.hurt-dt);n.hit=max(0,n.hit-dt);
     n.alert=max(0,n.alert-dt);n.frozen=max(0,n.frozen-dt);
     if(n.peer)animate(n,c,dt);
     else if(!n.frozen)wander(n,c,dt)
   }
   for(let i=0;i<allies.length;i++){
     const n=allies[i];
     n.age+=dt;n.think-=dt;n.cool-=dt;n.spawn=max(0,n.spawn-dt);n.hit=max(0,n.hit-dt);
     defend(n,i,c,dt)
   }
   watchPeers(dt)
 }
 // A pear-shaped bell, pulled slightly to one side at the tip. Closing each
 // ring by index keeps the normals continuous as the jelly squashes and hops.
 function makeBell(){
   const profile=[[0,.001],[.02,.317],[.056,.446],[.134,.531],[.229,.566],[.328,.558],
     [.438,.521],[.536,.458],[.627,.368],[.714,.265],[.808,.177],[.895,.108],[.974,.047],[1.008,.001]];
   const positions=[],uv=[],indices=[],N=28;
   for(let i=0;i<profile.length;i++)for(let j=0;j<N;j++){
     const [y,r]=profile[i],q=j*TAU/N;
     positions.push(r*cos(q)+.158*y**4,y,.944*r*sin(q)-.038*y*y);
     uv.push(j/N,y);
     if(!i)continue;
     const a=(i-1)*N+j,b=(i-1)*N+(j+1)%N;
     indices.push(a,a+N,b,b,a+N,b+N)
   }
   const mesh=new T.BufferGeometry();
   mesh.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
   mesh.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
   mesh.setIndex(indices);mesh.computeVertexNormals();
   return new Batch(mesh,dens.length+limit,true)
 }
 // Three small original silhouettes share one instanced surface pass.
 // Positive local Z is forward, matching the existing beast() rigs.
 function little(n){
   if(!rounds)rounds=new Batch(new T.IcosahedronGeometry(.5,2),304,true);
   const time=n.age+n.id*.87,beat=sin(4.32*time),jump=sin(n.hit/.28*PI),hurt=n.hurt>.06;
   const rise=n.kind==='slime'?max(0,sin(n.walk))**2*(.024+.19*n.pace):0;
   const h=n.height*clamp(1-n.spawn*2,.08,1),charge=sin((n.wind/n.windTotal)*PI);
   const squeeze=1+.13*charge-.09*rise-.054*beat+.09*jump;
   trs(skin,n.x+sin(n.a)*jump*.15,n.y+rise+jump*.08,n.z+cos(n.a)*jump*.15,
         h*squeeze,h/squeeze,h*squeeze,n.a,-jump*.26+charge*.15-n.hurt,.037*beat);
   function ball(x,y,z,w,u,d,c,r=0,p=0,lit=false,yaw=0){
     model(skin,x,y,z,w,u,d,c,lit?7:0,yaw,p,r,rounds)
   }
   const white=0xf2fffc,ink=0x10344b,cheek=0xff87a9;
   function smile(x,y,z,s,mouth=.041,blush=-.027){
     const blink=sin(time*1.85)>.989?.13:1;
     for(const side of [-1,1]){
       const X=side*x;
       ball(X,y,z,.109*s,.153*s*blink,.067*s,ink);
       if(blink>.6)ball(X-.017*s,y+.036*s,z+.025*s,.037*s,.047*s,.026*s,white,0,0,true);
       ball(X*1.38,y-.092*s,z+blush*s,.112*s,.041*s,.054*s,cheek,side*.12);
       ball(side*.034*s,y-.104*s,z+mouth*s,.097*s,.029*s,.038*s,ink,side*.43)
     }
   }
   if(n.kind==='slime'){
     if(!bell)bell=makeBell();
     const main=hurt?0xffb9b1:0x1dd4b4;
     model(skin,0,0,0,1,1,1,main,0,0,0,0,bell);
     ball(-.18,.646,.277,.088,.192,.056,0xcefff3,-.656,-.75,true);
     ball(-.318,.537,.307,.071,.071,.071,white);
     ball(.158,.823,.137,.044,.062,.045,0x99ffef,.56,0,true);
     for(const s of [-1,1]){
       ball(.438*s,.134,.087,.304,.226,.405,main,s*.19);
       ball(s*.367,.39,.369,.071,.05,.061,0x98fbe4);
       ball(s*.412,.334,.351,.038,.04,.047,0x93f5e3)
     }
     smile(.179,.386,.481,1.016,.056,.002)
   }else if(n.kind==='fish1'){
     const aqua=0x47c9f8,edge=0x2b72bd,light=0xa3fbff;
     // Each paired fin has its own root and a trailing, slower wingtip.
     const roll=sin(time*5.8)*.44;
     for(const s of [-1,1]){
       const x=.81*s,y=.53+sin(roll)*.39;
       ball(x,y,-.039,1.61,.28,1.09,edge,s*roll,.12,false,.22*s);
       ball(x,y+.087,-.014,1.52,.251,1.046,aqua,s*roll,.12,false,.22*s);
       const f=sin(time*5.8-.71)*.72;
       ball(s*1.484,y+.34*sin(roll)+.24*sin(f),-.298,.81,.174,.64,edge,s*f,.14,false,.53*s);
       for(let i=0;i<3;i++)ball(s*(.71+i*.23),y+.205+(i-.5)*.23*sin(roll),.186-.118*i,.119,.085,.173,light,s*roll,0,true);
       ball(.389*s,.432,.597,.235,.316,.727,white,0,-.26,false,.3*s)
     }
     ball(0,.364,.037,1.216,.51,1.596,white);
     ball(0,.594,-.051,1.278,.664,1.627,edge);
     ball(0,.621,.079,1.212,.629,1.473,aqua);
     for(let i=0;i<6;i++){
       const x=.186*sin(time*5-i*.49)*i/6,y=.512+.14*sin(time*5-i*.35),z=-.66-.204*i;
       ball(x,y,z,.24-.023*i,.18-.013*i,.4,edge,0,.19*cos(time*5-i*.35));
       if(i===5)ball(x,y,z-.116,.221,.221,.221,light,0,0,true)
     }
     for(let s of [-1,1])ball(.24*s,.835,.333,.128,.143,.128,light,0,0,true);
     smile(.234,.526,.763,1.21)
   }else{
     const coral=0xe95342,orange=0xffa544,glow=0xffed82;
     ball(0,.424,-.035,.943,.841,.899,coral);
     ball(0,.454,.041,.916,.773,.892,orange);
     ball(0,.318,.154,.731,.475,.692,0xffdf90);
     for(const s of [-1,1]){
       ball(.437*s,.402,.066,.419,.159,.313,coral,s*beat*.5);
       ball(.56*s,.418+.077*beat,.117,.223,.093,.203,orange,s*beat*.5);
       ball(.164*s,.546,-.481,.39,.403,.204,coral,s*.47,0,false,s*beat*.5);
       for(let j=0;j<2;j++)ball(s*(.294+j*.096),.482,.191-.083*j,.087,.57-j*.138,.58,0xffca58,-s*.2)
     }
     ball(0,.829,0,.062,.265,.081,coral,0,.33);
     ball(0,.939,.154,.061,.3,.065,coral,0,1.42);
     ball(0,.921,.309,.057,.163,.065,coral,0,-.44);
     ball(0,.855,.36,.182,.186,.182,glow,0,0,true);
     ball(0,.044,-.054,.14,.157,.133,glow,0,0,true);
     smile(.145,.474,.476,.91)
   }
 }
 function drawOne(n){
   const p=camera.position;
   if(n.dead||(n.x-p.x)**2+(n.z-p.z)**2+(n.y-p.y)**2>112*112)return;
   if(species[n.kind])little(n);else beast(n);
   // The contact pass has already placed people and cars for this frame.
   // Append to its remaining slots so airborne companions still read as such.
   if(contact.count<contact.instanceMatrix.count&&abs(n.x-p.x)<58&&abs(n.z-p.z)<58){
     const h=floorAt(n.x,n.y-n.air+.06,n.z,.17);
     if(n.y-h<2&&!overWater(n.x,n.z)){
       const w=n.radius*2.22*clamp(1-n.spawn*2);
       contact.setMatrixAt(contact.count++,trs(m1,n.x,h+.031,n.z,w,w*.86,1,-n.a,-HPI));
       contact.instanceMatrix.needsUpdate=true
     }
   }
   if(n.ally){
     const y=n.y+n.height*1.19+.174+.048*sin(n.age*4.2);
     for(const s of [-1,1])dyn.add(trs(m1,n.x+.053*s*cos(n.a),y,n.z-.053*s*sin(n.a),.169,.056,.059,n.a,0,s*.59),0x6bffe1,7)
   }
   if(n.wild&&n.wind>0){
     const t=1-n.wind/n.windTotal;
     for(let j=0;j<14;j++){
       const a=TAU*j/14+t*.77;
       dyn.add(trs(m1,n.tx+sin(a)*1.23,n.ty+.052,n.tz+cos(a)*1.23,.38,.065,.079+t*.05,a),0xff6643,7)
     }
   }
 }
 function draw(){
   if(director||race||gate==='home'||Online.arena||Online.me?.activity)return;
   for(const n of list)drawOne(n);
   for(const n of visitors.values())drawOne(n);
   for(const n of allies)drawOne(n)
 }
 function hud(){
   if(!player||director||race||mutedUI||gate||Online.arena||Online.me?.activity)return;
   const c=vehicle||player;
   for(const n of list){
     if(n.dead||blip(n,c)>24||abs(c.y-n.y)>8)continue;
     const p=projected(n.x,n.y+n.height*1.24+.23,n.z);
     if(!p.in||p.y<46||p.y>H-60||!sight(camera.position,enemyCenter(n)))continue;
     const color=n.wind>0?'#ff8d65':n.alert>0?'#ffd080':'#a9ffcf';
     healthMark(p.x,p.y,clamp(H*.95/(blip(n,c)+2),46,78),n.hp/n.top,color,
       (n.wind>0?'！':'野生 · ')+n.name,n.wind>0)
   }
   for(const n of allies){
     if(n.dead||n.age>3.25)continue;
     const p=projected(n.x,n.y+n.height*1.28+.4,n.z);
     if(p.in)worldText(n.name,p.x,p.y,'#81ffe2',12)
   }
 }
 return {list,allies,setup,tick,draw,hud,hurt,describe,capture,release,exposed,
   connect,disconnect,apply,peers,proposal,get shared(){return activeWild}}
})();
