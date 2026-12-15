// The second encounter of the fifth wave. Shares the large-boss combat class,
// with a separate flight path, close-up hit volumes, tells and fire sweep.
const Emberwing=(()=>{
 const def=['king','烬羽 · 天龙',1,10600,'抬头看赤焰 · 横移躲开龙息，击中胸口光核'];
 function perch(c){
   const yaw=vehicle?driveCam:player.a;
   let best,bestCost=Infinity;
   for(let j=0;j<42;j++){
     const turn=(j%2?-1:1)*ceil(j/2)*.156,d=j<7?78:70+(j%4)*2.88;
     const x=c.x+sin(yaw+turn)*d,z=c.z-cos(yaw+turn)*d;
     if(x<worldLeft+5||x>east-5||z<north+5||z>south-5)continue;
     const y=max(terrainDeck(x,z)+9,c.y+10.4);
     const a=V(c.x,c.y+1.68,c.z),dir=V(x,y+15.5,z).sub(a),len=dir.length();
     const hit=scanRay(a,dir.normalize(),len,false),cut=max(0,len-8-hit.d);
     const cost=cut*1.2+abs(turn)*2.51+abs(y-c.y)*.099+(obAt(x,y+2,z,8,22)?39:0);
     if(cost<bestCost){bestCost=cost;best=[x,z]}
     if(cost<1.41)break
   }
   return best||championSpot(def,c)
 }
 function wake(g){
   for(const m of monsters)m.dead=true;
   for(const a of cargo)if(!a.local)a.moving=true;
   hazards.length=0;
   g.boss=null;g.alarmTime=g.rest=g.seal=5.46;g.safe=6.35;g.activeChampion=def;
   g.phase='alarm';g.ward=g.maxWard;plusLife(g,32,'巨兽击退');
   g.clip=g.gear.cap;g.pulse=g.reload=0;
   g.bossPos=perch(vehicle||player);g.alarm='沉钟倒下了 · 天空在燃烧';g.alarmDetail=def[4];
   g.dragonWave=true;
   for(let i=0;i<3;i++)tone(154+62*i,46,.85,.12,'triangle',.53*i);
   sfx('fall',.83);shaking=.16;syncGuard()
 }
 function spawn(g,endless=false){
   const c=vehicle||player,spot=g.bossPos;
   let [x,z]=!endless&&spot&&hypot(spot[0]-c.x,spot[1]-c.z)<95&&hypot(spot[0]-c.x,spot[1]-c.z)>39?spot:perch(c);
   const n=spawnMob('king',x,z,1,false,true);
   const hp=round((endless?6100+g.siegePressure*965:def[3])*g.setting.tough);
   Object.assign(n,{dragon:true,captain:true,elite:true,name:def[1],height:DragonArt.adult,radius:DragonArt.adult*.28,hp,top:hp,flying:true,air:10.45,salt:0,
    y:max(terrainDeck(x,z),c.y)+36.14,age:0,a:atan2(c.x-x,c.z-z),spawn:1.09,breath:0,timer:2.41,dir:1,glide:0,sight:.48,veil:0});
   if(!endless)g.phase='duel';
   g.boss=n;g.bossPos=null;g.alarm=n.name;g.alarmDetail=def[4];g.alarmTime=2.15;g.rest=0;
   TownSound.wind(n,true);tone(76,22,2.25,.149,'sawtooth');hiss(155,990,1.47,.56);
   ring(enemyCenter(n),59,0xffaa58,1.47);syncGuard();return n
 }
 function breakShell(n){
   n.phase=2;n.molting=1.27;n.timer=1.66;n.wind=n.breath=0;
   const g=guard;g.alarm='烬羽展翼';g.alarmDetail='龙息将连续横扫 · 快离开火线';g.alarmTime=2.08;
   for(let h of hazards)if(h.n===n)h.dead=true;
   const p=enemyCenter(n);ring(p,52,0xff5b36,1.21);glow(p,24,0xff8132,.47);shaking=.097;
   for(let k=0;k<40;k++)spark(p,rr(9,26),k%2?0xff9945:0xff4159);
   sfx('vortex',.67)
 }
 function mouth(n){return typeof DragonArt!=='undefined'?DragonArt.muzzle(n):V(n.x+sin(n.a)*12,n.y+20,n.z+cos(n.a)*12)}
 function volley(n,c){
   const g=guard,charged=n.phase===2,across=n.atk%2===0,side=n.dir;
   const count=charged?9:7,interval=charged?.146:.163,wide=vehicle?.94:0;
   const f=atan2(c.x-n.x,c.z-n.z);
   n.a=f;
   const p=mouth(n),delay=charged?1.31:1.58;
   windUp(n,delay+interval*(count-1));n.timer=n.wind+(charged?1.81:2.56);n.dir*=-1;
   for(let j=0;j<count;j++){
     const along=across?0:(j-(count-1)*.5)*-4.27,offset=across?(j-(count-1)*.5)*4.19*side:0;
     let x=c.x+cos(f)*offset+sin(f)*along,z=c.z-sin(f)*offset+cos(f)*along;
     const y=max(terrainDeck(x,z),c.y-.08),v=V(x,y+.34,z).sub(p),len=v.length();
     const block=scanRay(p,v.normalize(),len,false);
     const cover=block.d<len-2.3&&block.o?.b;
     if(cover){x=block.p.x;z=block.p.z}
     warnAt(n,x,cover?max(0,block.p.y-.37):y,z,(charged?3.13:2.91)+wide,delay,charged?18:15,'breath',interval*j);
     const h=hazards[hazards.length-1];h.src=p;h.c=0xff6729;h.j=j;h.cover=!!cover
   }
   g.alarm=across?'龙息横扫':'俯冲灼痕';g.alarmDetail=across?'沿火线前后移动，离开落点':'向两侧让开火线';g.alarmTime=1.13;
   tone(127,396,1.18,.102,'triangle');hiss(186,1876,1.3,.33)
 }
 function fly(n,t,c){
   n.age+=t;n.hurt=max(0,n.hurt-t);n.rammed=max(0,n.rammed-t);n.timer-=t;n.smash-=t;
   n.walk+=2.96*t;n.spawn=max(0,n.spawn-t);n.breath=max(0,n.breath-t);n.wind=max(0,n.wind-t);n.molting=max(0,(n.molting||0)-t);
   const dx=c.x-n.x,dz=c.z-n.z,d=n.d=hypot(dx,dz),a=atan2(dx,dz),hot=n.phase===2;
   const aim=hot?58:65,ease=n.wind>0?.075:1;
   const drift=n.dir*(hot?5.6:3.86)*sin(min(1,n.age*.65)*1.57);
   const pull=clamp((d-aim)*.71,-10,16);
   const x=clamp(n.x+(sin(a)*pull+cos(a)*drift)*t*ease,worldLeft+2,east-2);
   const z=clamp(n.z+(cos(a)*pull-sin(a)*drift)*t*ease,north+2,south-2);
   if(n.wind>0&&n.wind<1.68)n.breath=.72;
   const land=max(terrainDeck(x,z),c.y);
   const altitude=land+10.76+2.23*cos(n.age*1.43)+(n.spawn>0?n.spawn*21:0)+(n.molting>0?12:0)-(n.wind>0?4.22:0);
   const oldY=n.y;
   n.y=damp(n.y,altitude,n.age<2?2.88:1.78,t);n.clearance=max(0,n.y-land);
   DragonArt.advance(n,t,abs(pull)*ease/17,(n.y-oldY)/max(.0001,t),-.12*drift*ease);
   n.a+=ang(n.a,a)*min(1,t*(n.wind>0?.85:3.9));
   n.x=x;n.z=z;
   n.sight-=t;
   if(vehicle?.rig&&vehicle.support>=2&&!RigRide.read(vehicle)?.ground&&d>104){
     n.sight=.21;n.veil=0
   }
   if(n.sight<0){
     n.sight=.42;
     const p=enemyCenter(n),dir=V(c.x,c.y+1.52,c.z).sub(p),len=dir.length(),ray=scanRay(p,dir.normalize(),len,false);
     const blocked=ray.d<len-5&&ray.o?.b;
     n.veil=blocked||d>116?n.veil+.42:0;
     if(blocked&&n.smash<=0){
       guard.enemyBreak+=monsterStrike(ray.p,6.58,10);n.smash=.89;glow(ray.p,5.4,0xff9939,.39)
     }
     if(n.veil>4.16&&!n.wind){
       [n.x,n.z]=perch(c);n.y=max(c.y,terrainDeck(n.x,n.z))+27;n.a=atan2(c.x-n.x,c.z-n.z);
       n.veil=0;n.spawn=.72;n.timer=1.86;n.age=0;
       guard.alarm='天龙回旋';guard.alarmDetail='当心头顶';guard.alarmTime=1.56
     }
   }
   if(!n.wind&&n.timer<=0&&!n.spawn&&d<90)volley(n,c)
 }
 function ignite(h,p){
   if(h.j===0){sfx('impact',.72);hiss(545,150,1.68,.92);tone(124,46,1.44,.21,'triangle')}
   glow(p,7.85,0xffbe57,.31);if(h.j%2===1&&!overWater(p.x,p.z))kindle(p,true);
   for(let k=0;k<5;k++)smoke(p.x+rr(-1,1),p.y+.83,p.z+rr(-1,1),rr(-2,2),rr(2,7),rr(-2,2),rr(1.7,4.3),rr(.4,1.4),k<3?0xff8221:0x554753,.71,k===0?3:0)
 }
 function stream(h,u){
   if(h.left>.59)return;
   const p=mouth(h.n),f=clamp(1-h.left/.59),end=clamp(f*1.77),start=max(0,(f-.62)*2.33);
   const key=h.j*1.41;
   for(let j=0;j<=27;j++){
     const b=mix(start,end,j/27),s=(.47+b*1.13)*(.82+.28*cos(j*7+sim*23)),w=j/27*PI;
     const x=mix(p.x,h.x,b)+sin(w)*cos(sim*8+b*9+key)*s*.41,y=mix(p.y,h.y+.4,b)+2.4*sin(b*PI),z=mix(p.z,h.z,b)+sin(w)*sin(sim*9+b*9+key)*s*.45;
     const fade=clamp((hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z)-.73)*.48);
     if(fade<.03)continue;
     const c=j%4===0?0xfffbad:j%2?0xff9631:0xff5622;
     ridges.add(trs(m1,x,y,z,s*1.35*fade,s*fade,s*1.52*fade,b*6,sim*3),c,7);
     billboard(x,y,z,s*(j%3?4.16:6.4),j%4?0xff852a:0xffcf62,.59*fade,3);
     if(j%3===0)drops.add(trs(m1,x+sin(w*6+key)*s,y+s,z+cos(w*7+key)*s,s*.18,s*.47,s*.17,sim,j),0xffc240,7)
   }
 }
 function slain(n){
   if(guard?.phase==='infinite')Firefriend.received(guard);
   const p=enemyCenter(n);
   for(const h of hazards)if(h.n===n)h.dead=true;
   for(let j=0;j<45;j++){
     const b=j*2.399,v=(j%5)*3.5+3;
     smoke(p.x+sin(b)*v,p.y+rr(-4.5,3.41),p.z+cos(b)*v,6.4*sin(b),rr(2,6),6.4*cos(b),rr(2,8.5),rr(.5,1.6),j%3===0?0xff5537:0xffcf65,.83,3)
   }
   glow(p,33,0xffea92,.51);ring(p,71,0xff8a30,1.13);sfx('impact');sfx('fall',.82)
 }
 return {def,perch,wake,spawn,fly,stream,ignite,slain,breakShell}
})();
