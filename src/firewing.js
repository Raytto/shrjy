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
     if(x<CDTerrain.left+5||x>CDTerrain.right-5||z<CDTerrain.top+5||z>CDTerrain.bottom-5)continue;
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
    y:max(terrainDeck(x,z),c.y)+36.14,age:0,a:atan2(c.x-x,c.z-z),spawn:1.09,breath:0,timer:2.41,dir:1,glide:0,sight:.48,veil:0,
    flyby:null,swoop:0,nextPass:4.88,afterVolley:Infinity});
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
   n.afterVolley=n.age+n.wind;
   for(let j=0;j<count;j++){
     const along=across?0:(j-(count-1)*.5)*-4.27,offset=across?(j-(count-1)*.5)*4.19*side:0;
     let x=c.x+cos(f)*offset+sin(f)*along,z=c.z-sin(f)*offset+cos(f)*along;
     const y=max(terrainDeck(x,z),c.y-.08),v=V(x,y+.34,z).sub(p),len=v.length();
     const block=scanRay(p,v.normalize(),len,false);
     const lot=!Online.active&&block.o?.parcel?.creatureCover?block.o.parcel:null;
     const cover=block.d<len-2.3&&(block.o?.b||lot);
     if(cover){x=block.p.x;z=block.p.z}
     warnAt(n,x,cover?max(0,block.p.y-.37):y,z,(charged?3.13:2.91)+wide,delay,charged?18:15,'breath',interval*j);
     const h=hazards[hazards.length-1];h.src=p;h.c=0xff6729;h.j=j;h.cover=!!cover;
     if(cover&&lot)h.coverLot=lot
   }
   g.alarm=across?'龙息横扫':'俯冲灼痕';g.alarmDetail=across?'沿火线前后移动，离开落点':'向两侧让开火线';g.alarmTime=1.13;
   tone(127,396,1.18,.102,'triangle');hiss(186,1876,1.3,.33)
 }
 // Between breath attacks cross the street once, then bank back to face
 // the player. The line is fixed at takeoff so running aside still works.
 function beginRun(n,c,d){
   const u=(c.x-n.x)/d,v=(c.z-n.z)/d;
   let chosen=null;
   for(const side of [n.dir,-n.dir]){
     let cost=0,high=0,inside=true;
     for(const [along,across] of [[-32,7],[0,10],[34,8],[54,-13],[53,-36]]){
       const x=c.x+u*along+v*side*across,z=c.z+v*along-u*side*across;
       if(x<CDTerrain.left+7||z<CDTerrain.top+7||x>CDTerrain.right-7||z>CDTerrain.bottom-7){inside=false;break}
       const ground=max(terrainDeck(x,z),c.y);
       const obstruction=obAt(x,ground+13,z,8,26);
       if(obstruction){
         cost+=along<42?3:1;
         high=max(high,min(35,max(7,(obstruction.b?.H||ground+19)-ground-8)))
       }
     }
     if(inside&&(!chosen||cost<chosen.cost))chosen={t:0,side,u,v,d,cost,high,x:c.x,z:c.z,a:atan2(u,v),duration:n.phase===2?4.56:5.07}
   }
   n.nextPass=n.age+(chosen?15.3:3.48);
   if(!chosen)return;
   n.flyby=chosen;n.veil=0;
   guard.alarm='烬羽低空掠过';guard.alarmDetail='留意头顶 · 回身追踪胸口光核';guard.alarmTime=1.51;
   hiss(187,632,.81,.15);tone(79,46,.87,.079,'triangle')
 }
 function run(n,t,c){
   const p=n.flyby;
   const u=clamp((p.t+=t)/p.duration),v=clamp((u-.74)/.26),w=clamp((u-.535)/.435);
   const ease=k=>k*k*(3-2*k);
   const lead=-p.d+(p.d+77)*ease(u)-24*ease(v);
   const side=p.side*(10.66*sin(PI*u)**2-36*ease(w));
   const x=p.x+p.u*lead+p.v*side,z=p.z+p.v*lead-p.u*side;
   const dz=(p.d+77)*6*u*(1-u)-24*6*v*(1-v)/.26;
   const dx=p.side*(10.66*PI*sin(TAU*u)-36*6*w*(1-w)/.435);
   const tangent=p.a+atan2(dx,dz),toward=atan2(c.x-x,c.z-z);
   const goal=u>.959?toward:tangent+ang(tangent,toward)*ease(clamp((u-.726)/.231));
   n.a+=ang(n.a,goal)*min(1,6.12*t);
   n.swoop=ease(clamp(u/.283))*(1-ease(clamp((u-.636)/.31)));
   const bank=p.side*sin(PI*clamp((u-.558)/.428)),land=max(c.y,terrainDeck(x,z));
   const oldY=n.y,altitude=land+11.4-5.03*n.swoop+21.35*abs(bank)+p.high*sin(PI*u);
   n.y=damp(n.y,altitude,3.17,t);n.clearance=max(0,n.y-land);n.x=x;n.z=z;
   n.d=hypot(x-c.x,z-c.z);
   const speed=clamp(hypot(dx,dz)/(p.duration*34));
   DragonArt.advance(n,t,speed,(n.y-oldY)/max(t,.0001),-bank*.96);
   if(!p.gust&&lead> -13){
     p.gust=true;
     const near=clamp(1-hypot(n.d,n.y-c.y)/79);
     if(near>.02){
       hiss(867,108,1.27,.38*near);tone(94,29,.94,.136*near,'sine');
       shaking=max(shaking,.092*near)
     }
   }
   if(u>=1){
     n.flyby=null;n.swoop=0;n.timer=max(n.timer,.47);n.sight=.23;n.veil=0
   }
 }
 function fly(n,t,c){
   n.age+=t;n.hurt=max(0,n.hurt-t);n.rammed=max(0,n.rammed-t);n.timer-=t;n.smash-=t;
   n.walk+=2.96*t;n.spawn=max(0,n.spawn-t);n.breath=max(0,n.breath-t);n.wind=max(0,n.wind-t);n.molting=max(0,(n.molting||0)-t);
   const dx=c.x-n.x,dz=c.z-n.z,d=n.d=hypot(dx,dz),a=atan2(dx,dz),hot=n.phase===2;
   if(!n.flyby&&!n.wind&&!n.spawn&&!n.molting&&n.age>=n.nextPass&&n.age>=n.afterVolley&&n.timer>.43&&d>38&&d<91)beginRun(n,c,d);
   if(n.flyby)return run(n,t,c);
   const aim=hot?58:65,ease=n.wind>0?.075:1;
   const drift=n.dir*(hot?5.6:3.86)*sin(min(1,n.age*.65)*1.57);
   const pull=clamp((d-aim)*.71,-10,16);
   const x=clamp(n.x+(sin(a)*pull+cos(a)*drift)*t*ease,CDTerrain.left+2,CDTerrain.right-2);
   const z=clamp(n.z+(cos(a)*pull-sin(a)*drift)*t*ease,CDTerrain.top+2,CDTerrain.bottom-2);
   if(n.wind>0&&n.wind<1.68)n.breath=.72;
   const land=max(terrainDeck(x,z),c.y);
   const altitude=land+11.49+2.23*cos(n.age*1.43)+(n.spawn>0?n.spawn*21:0)+(n.molting>0?12:0)-(n.wind>0?4.22:0);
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
       n.veil=0;n.spawn=.72;n.timer=1.86;n.age=0;n.nextPass=4.88;n.afterVolley=Infinity;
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
 const flameFront=left=>clamp((1-left/.59)*1.77);
 const flameY=(p,h,b)=>mix(p.y,h.y+.4,b)+2.4*sin(b*PI);
 // Sweep just the advancing hot core. Use the same arc as the visible
 // flame and stop at the first solid. Ground and facade hits stay on
 // their existing warning timer and may never be applied by this pass.
 function sweep(h){
   if(Online.active||h.left>.59||h.n.frozen>0||h.n.dead||h.scanned>=8)return;
   const last=floor(flameFront(h.left)*8);
   if(last<=(h.scanned||0))return;
   const p=mouth(h.n);
   if(SchoolGuard.crossing(p,h)){h.scanned=8;return}
   const at=b=>V(mix(p.x,h.x,b),flameY(p,h,b),mix(p.z,h.z,b));
   let from=at((h.scanned||0)/8);
   for(let i=(h.scanned||0)+1;i<=last;i++){
     const to=at(i/8),d=to.clone().sub(from),length=d.length();
     const hit=length>.045&&scanRay(from,d.normalize(),length+.045,false);
     if(hit.o){
       h.scanned=8;
       if(hit.o.type==='tree'&&!hit.o.dead&&!RaceProtection.absorb(hit.p,0)){
         explodePiece(hit.o,hit.p,12,false,false,true);
         if(hit.o.dead)guard.enemyBreak++
       }
       return
     }
     from=to
   }
   h.scanned=last
 }
 function stream(h,u){
   if(h.left>.59)return;
   const p=mouth(h.n),f=clamp(1-h.left/.59),end=flameFront(h.left),start=max(0,(f-.62)*2.33);
   const key=h.j*1.41;
   for(let j=0;j<=27;j++){
     const b=mix(start,end,j/27),s=(.47+b*1.13)*(.82+.28*cos(j*7+sim*23)),w=j/27*PI;
     const x=mix(p.x,h.x,b)+sin(w)*cos(sim*8+b*9+key)*s*.41,y=flameY(p,h,b),z=mix(p.z,h.z,b)+sin(w)*sin(sim*9+b*9+key)*s*.45;
     const fade=clamp((hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z)-.73)*.48);
     if(fade<.03)continue;
     const c=j%4===0?0xfffbad:j%2?0xff9631:0xff5622;
     ridges.add(trs(m1,x,y,z,s*1.35*fade,s*fade,s*1.52*fade,b*6,sim*3),c,7);
     billboard(x,y,z,s*(j%3?4.16:6.4),j%4?0xff852a:0xffcf62,.59*fade,3);
     if(j%3===0)drops.add(trs(m1,x+sin(w*6+key)*s,y+s,z+cos(w*7+key)*s,s*.18,s*.47,s*.17,sim,j),0xffc240,7)
   }
 }
 function slain(n){
   const p=enemyCenter(n);
   for(const h of hazards)if(h.n===n)h.dead=true;
   for(let j=0;j<45;j++){
     const b=j*2.399,v=(j%5)*3.5+3;
     smoke(p.x+sin(b)*v,p.y+rr(-4.5,3.41),p.z+cos(b)*v,6.4*sin(b),rr(2,6),6.4*cos(b),rr(2,8.5),rr(.5,1.6),j%3===0?0xff5537:0xffcf65,.83,3)
   }
   glow(p,33,0xffea92,.51);ring(p,71,0xff8a30,1.13);sfx('impact');sfx('fall',.82)
 }
 return {def,perch,wake,spawn,fly,stream,sweep,ignite,slain,breakShell}
})();
