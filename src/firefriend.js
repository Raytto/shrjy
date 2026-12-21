// Legacy pacts and solo cheats retain their mounts. A kill never grants one.
const Firefriend=(()=>{
 const name='烬羽 · 天龙',ruby=0xff7845;
 const ready=(g=guard)=>!!(g&&(g.emberPact||g.rushMode));
 function card(g){
    const has=ready(g),active=vehicle?.wyrm;
    const can=has&&!active;
    return '<button class="ride skyPact" data-go="ride4" '+(can?'':'disabled')+'><div class="rideIcon"><svg viewBox="0 0 32 32"><use href="#i-wave"/></svg></div><div><b>5　'+name+'</b><p>'+
      (has?(padActive?'召唤到身边 · Y 骑乘 · 按住 RT 喷火':touchUI?'召唤后靠近骑乘 · 按住攻击喷火':'召唤到身边 · 靠近骑乘 · 按住左键喷火'):'爽打模式开启作弊后可召唤')+
      '</p></div><span>'+(active?'骑乘中':has?'召唤 →':'未解锁')+'</span></button>'
 }
 function bestSpot(){
    let best=null,cost=Infinity;
    for(const r of [7.02,5.11,3.87,2.84])for(let j=0;j<20;j++){
       const u=(j%2?1:-1)*ceil(j*.5)*.314159,a=player.a+u;
       const x=player.x+r*sin(a),z=player.z-r*cos(a);
       if(x<CDTerrain.left+3||x>CDTerrain.right-3||z<CDTerrain.top+3||z>CDTerrain.bottom-3)continue;
       const y=RigRide.surfaceAt(x,z,player.y+1.66);
       if(!isFinite(y)||abs(y-player.y)>2.52||obAt(x,y+.092,z,1.39,4.52))continue;
       let dir=V(x-player.x,y-player.y,z-player.z),l=dir.length();
       if(scanRay(V(player.x,player.y+1.44,player.z),dir.normalize(),l,false).d<l-.69)continue;
       let p=abs(u)*2.3+abs(y-player.y)+abs(r-7.02)*.39;
       if(cars.some(o=>!o.dead&&hypot(o.x-x,o.z-z)<3.08))p+=7;
       if(obAt(x,y+.68,z,2.5,5.5))p+=1.3;
       // A folded wing still has a tall wrist. Prefer a clear patch to a
       // spot under a tree or awning without forbidding tight summons.
       if(obAt(x,y+.19,z,3.32,7.39))p+=3.24;
       if(p>=cost)continue;
       region(x,z,5.28,o=>{
         if(o.type==='tree'&&o.y+o.h>y+2.8&&o.y<y+8)p+=max(0,5.28-hypot(x-o.x,z-o.z))*1.86
       });
       if(p>=cost)continue;
       let launch=a,bestLine=1e4;
       for(let angle of [0,.55,-.55,1.2,-1.2,1.57,-1.57,2.17,-2.17,PI]){
         const heading=a+angle;
         const len=scanRay(V(x,y+2.62,z),forward(heading,.14),83,false).d;
         let penalty=abs(angle)*.72+max(0,78-len)*.44;
         if(penalty>=bestLine)continue;
         const clear=scanRay(V(x,y+5.68,z),forward(heading,-.08),11,false).d;
         penalty+=max(0,10-clear)*1.12;
         if(penalty<bestLine){launch=heading;bestLine=penalty}
         if(penalty<.06)break
       }
       p+=bestLine;
       if(p<cost){best={x,z,y,a,launch};cost=p}
       if(p<.14)return best
    }
    return best
 }
 function summon(){
   const g=guard;
   if(!ready(g)||!['fleet','pack',''].includes(gate)||vehicle?.wyrm||director)return;
   if(vehicle)returnRig();
   standUp(true);
   const drop=bestSpot();
   if(!drop){closeSheet(true);toast('天龙需要一片空地 · 到开阔处再按 G 召唤',2.9);return}
   for(let j=parkedRigs.length-1;j>=0;j--)if(parkedRigs[j].wyrm)parkedRigs.splice(j,1);
   const {x,y,z,a}=drop;
   const c={x,y:y+.64,z,a:a+PI-.27,rig:true,type:'rig',support:2,park:true,wyrm:true,hull:232,hullMax:232,
     sp:0,turn:0,roll:0,pitch:0,vx:0,vy:0,vz:0,slip:0,door:0,bot:false,drive:0,step:0,trip:0,shot:0,dmg:0,light:0,locked:0,
     drawIn:sim,airMix:0,initial:drop.launch,fireEnd:-1,roar:-1,side:0,heat:0,burst:0,flap:-1,pts:0,encounter:0,
     invOrigin:g.rushMode?'cheat':'pact',body:{mount:true,ridden:false,height:DragonArt.groundSize,phase:1}};
   RigRide.mount(c);parkedRigs.push(c);g.newRide=c;g.rideHold=9;
   player.a=a;player.p=.278;driveCam=a;g.tipLeft=0;
   g.safe=max(g.safe,3.2);g.emberCalls=(g.emberCalls||0)+1;
   closeSheet(true);cancelInput();closestActors();viewCamera(.031);
   ring(V(x,y+.21,z),6.1,0xffb332,.82);glow(V(x,y+1.41,z),3.23,0xff7338,.73);
   for(let j=0;j<19;j++){let q=TAU*j/19;spark(V(x+cos(q)*1.94,y+.27,z+sin(q)*1.94),3.54,ruby)}
   tone(82,41,.88,.132,'triangle');hiss(712,155,.47,.28);
   [330,494,659].forEach((v,i)=>tone(v,v*1.007,.43,.055,'sine',i*.139));
   toast(touchUI?'烬羽已回应 · 点骑乘':'烬羽已回应 · 靠近后按提示骑乘',2.81);syncUI()
 }
 function mount(c){
   c.a=c.initial??c.a;c.initial=null;c.airMix=0;c.body.flight=null;c.riseStart=sim;until=0;guard.rideHold=0;guard.newRide=null;
   driveCam=player.a=c.a;player.p=modeCam?-.199:-.305;guard.reload=0;
   tone(181,64,.63,.107,'triangle');hiss(170,830,.41,.18);
   guard.lastSupport=touchUI?'上推起飞 · 按住攻击释放龙息':'W 起飞　空格振翅　W+C 滑翔　C 下降　按住左键喷火';
   guard.tipLeft=4.55;guard.riddenSky=true
 }
 function pose(c){
   const n=c.body,riding=vehicle===c,s=RigRide.read(c);
   n.ridden=riding||!!c.motorPeople?.[0];n.first=riding&&!!modeCam;n.airborne=n.ridden?c.airMix:0;n.speed=clamp(abs(c.sp)/60);
   n.age=sim;n.bank=c.motorRemote?c.roll||0:s?.bank||0;n.clearance=riding?max(0,(s?.agl||0)-.2):0;
   n.spawn=riding?0:clamp(1-(sim-c.drawIn)/.61);
   n.height=mix(DragonArt.groundSize,DragonArt.flightSize,n.airborne)*(1-.43*n.spawn);
   n.x=c.x;n.z=c.z;n.y=c.y-.59+1.38*n.spawn;n.a=PI-c.a;
   n.breath=clamp((c.fireEnd-sim)/.164)*.72;
   n.fireYaw=c.fireTurn||0;n.firePitch=c.fireTilt||0;
   n.phase=n.breath>.014?2:1;
   return n
 }
 function update(c,t){
    const s=RigRide.read(c);
    c.airMix=damp(c.airMix,clamp((s.agl-.22)/4.35),s.agl<2?6.2:3.18,t);
    // Let the dragon move under the rider without pumping the horizon or
    // changing the camera distance on every stroke.
    const coast=s.wing?.coast;
    // Ease the offset back to zero on a manual climb, dive or stop. An
    // absolute eye reset here would jump by the full stroke in one frame.
    s.eyeLag=coast?clamp(damp(s.eye??c.y,c.y,1.48,t)-c.y,-1.76,1.76):
                      damp(s.eyeLag||0,0,6.55,t);
    s.eye=c.y+s.eyeLag;
    s.liftView=damp(s.liftView||0,coast?0:clamp(c.vy/15),4.5,t);
    if(DragonArt.advance(c.body,t,abs(c.sp)/60,c.vy,s.bank,c.airMix,s.wing)){
       const load=.8+.32*clamp(c.vy/18);
       hiss(203,53,.52,.153*load);tone(71,31,.275,.047*load,'sine')
    }
    if(c.fireEnd<sim){c.fireTurn=damp(c.fireTurn||0,0,5,t);c.fireTilt=damp(c.fireTilt||0,0,6,t)}
 }
 function lens(c,t){
   const n=pose(c),h=n.height,pitch=clamp(player.p,-1.29,.84),f=forward(driveCam,pitch);
   viewChanged=false;
   c.leanFire=damp(c.leanFire||0,c.fireEnd>sim?1:0,6,max(.001,t));
   const state=RigRide.read(c);
   const rise=state?.liftView||0,settle=state?.eyeLag||0;
   const off=forward(driveCam),p=V(c.x,n.y+settle+h*(.806+.158*c.leanFire-.265*rise),c.z);
   p.addScaledVector(forward(driveCam+HPI),h*c.leanFire*(W<H?.42:.66));
   p.addScaledVector(off,h*.291);
   // Start at the support volume the flight controller actually checked.
   // The rider and the camera can otherwise continue into an office when
   // the dragon stops at the facade, particularly while looking down.
   const root=V(c.x,c.y+.832,c.z);
   function clear(point){
     const v=point.clone().sub(root),len=v.length();
     if(len<.01)return point;
     const hit=scanRay(root,v.multiplyScalar(1/len),len+.31,false);
     if(hit.d<len+.29)point.copy(root).addScaledVector(v,max(.03,hit.d-.302));
     return point
   }
   if(modeCam){
     const dive=clamp((-pitch-.239)/.816),lean=dive*dive*(3-2*dive);
     const lift=1.105+.056*n.airborne+.111*rise+.14*dive+.034*c.leanFire;
     const eye=clear(V(c.x,n.y+.48*settle+h*lift,c.z).addScaledVector(forward(c.a),h*(-.134+.13*n.airborne+1.164*lean)));
     const front=scanRay(eye,f,h*.58,false);
     if(front.o?.b&&pitch>-.84){
       const back=eye.clone().addScaledVector(f,front.d-h*.58);
       if(clear(back).y>=eye.y-.45)eye.copy(back)
     }
     camera.position.copy(eye);camera.rotation.set(pitch,-driveCam,-c.roll*.22,'YXZ')
   }else{
     clear(p);
     const stroke=.218*n.airborne;
     const d=h*(clamp(4.63/max(.565,camera.aspect),3.264,7.68)+stroke),test=scanRay(p,f.clone().negate(),d+.26,false);
     const reach=max(.03,min(d,test.d-.28));
     camera.position.copy(p).addScaledVector(f,-reach);
     // After a window breaks the saddle may be under the next slab.
     // Check the direct path out through the opening as well.
     if(reach<h*1.38){
       const back=clear(root.clone().addScaledVector(f,-d));
       if(back.distanceTo(root)>max(h,reach+.46))camera.position.copy(back)
     }
     camera.position.y=max(camera.position.y,currentAt(camera.position.x,camera.position.z).h+.53,.56);
     camera.lookAt(p.copy(camera.position).add(f));
     camera.rotateZ(-c.roll*.08)
   }
   camera.fov=damp(camera.fov,aiming?51:65+min(11,abs(c.sp)*.18),9,max(.002,t));
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function mouthBlock(c,n){
   const p=DragonArt.muzzle(n),root=V(c.x,c.y+.832,c.z);
   const dir=p.clone().sub(root),len=dir.length(),hit=scanRay(root,dir.normalize(),len,false);
   return hit.o?{p:hit.p,hit}:{p,hit:null}
 }
 function breathe(c,x,y){
   if(SchoolGuard.banned(c))return;
   const n=pose(c),g=guard;
   const dir=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(camera.position).normalize();
   const ahead=scanRay(camera.position,dir,151,false);
   const actors=hitRay(camera.position,dir,ahead.d,1.24);
   const aim=actors[0]?.p||ahead.p||camera.position.clone().addScaledVector(dir,151);
   c.fireEnd=sim+.224;c.burst++;
   const head=V(n.x,n.y+n.height*.73,n.z);
   const delta=aim.clone().sub(head);
   c.fireTurn=clamp(ang(n.a,atan2(delta.x,delta.z)),-.92,.92);
   c.fireTilt=clamp(atan2(delta.y,hypot(delta.x,delta.z)),-1.12,.67);
   // Keep a long muzzle from emitting fire on the far side of a facade.
   const {p:src,hit}=mouthBlock(c,pose(c)),ray=aim.clone().sub(src);
   c.fireBlocked=!!hit;
   const length=min(ray.length()+2.41,115);ray.normalize();
   const block=hit||scanRay(src,ray,length,true),front=!hit&&hitRay(src,ray,block.d,1.68)[0];
   c.end=(front?.p||block.p||src.clone().addScaledVector(ray,length)).clone();
   const p=c.end;
   g.shots++;afterShot();cool=.108;
   if(sim>=c.roar){
      c.roar=sim+.267;hiss(1594,206,.401,.29);tone(98,42,.33,.106,'triangle');StreetRelations.report(g,true)
   }
   const struck=!!(front||block.o);
   const edge=SchoolGuard.intercept(src,p,front?.n||block.o,c);
   if(edge){
     c.end=edge.p;c.fireBlocked=true;
     trace(edge.from,edge.p,0xff8627,.135,.042);return
   }
   if(!struck)return;
   const r=4.35+sin(sim*8.12)*.32;
   let caught=0;
   for(const m of monsters){
     if(m.dead||m.spawn>.24||SchoolGuard.target(m))continue;
     const q=enemyCenter(m),d=max(0,p.distanceTo(q)-m.radius);
     if(d<r||m===front?.n){
        wound(m,round((168+g.level*4.7)*(1-.38*clamp(d/r))),'dragonFire',false,p);caught++
     }
   }
   if(caught)c.pts+=caught;
   const obj=block.o;
   if(!front&&obj){
      if(obj.type==='car'&&obj!==c)StreetDamage.strike(obj,p,35);
       if(obj.type==='citizen')StreetDamage.knock(obj,{x:obj.x-c.x,z:obj.z-c.z},true);
      if(!overWater(p.x,p.z)&&obj.type!=='citizen'&&c.burst%2===1){
         const count=strain(p,3.35,5.36,true);
         if(count)award(count*11,'天龙吐焰');
         if(c.burst%4===1&&p.y>.45)kindle(p,true)
      }
   }
   if(c.burst%2===1)glow(p,4.1,ruby,.19);
   for(let j=0;j<4;j++)spark(p,rr(3.18,8.21),j===0?0xfff6a1:0xff8627);
   smoke(p.x,p.y+.22,p.z,rr(-1,1),rr(1.88,4.66),rr(-1,1),rr(1.14,3.7),rr(.36,.74),c.burst%3===1?0x584147:0xff8d2a,.68,3)
 }
 function stream(c,n){
    const p=c.end;if(!p||c.fireEnd<=sim||c.fireBlocked)return;
    const start=mouthBlock(c,n).p,s=clamp((c.fireEnd-sim)/.093),length=p.distanceTo(start);
    if(length<.21)return;
    const N=clamp(ceil(length/.68),14,74);
    for(let i=0;i<=N;i++){
       const t=i/N,spin=i*.51-sim*23.36,d=(.35+t*1.68)*(.9+.16*sin(i*2.41-sim*12))*s;
       const x=mix(start.x,p.x,t)+cos(spin)*d*.32,y=mix(start.y,p.y,t)+sin(PI*t)*.55+sin(spin)*d*.36,z=mix(start.z,p.z,t)+sin(spin*1.44)*.26*d;
       const fade=clamp((hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z)-.65)*.55);
       const w=max(.011,d*fade);
       const col=i%5===1?0xfff4b7:i%2===0?0xff9520:0xff4615;
       ridges.add(trs(m1,x,y,z,1.14*w,w,1.34*w,spin,sim*3,t*8),col,7);
       billboard(x,y,z,w*(i%3?4.13:3.6),i%3?0xff6721:0xffda52,.47*fade,3);
       if(i%2===0)drops.add(trs(m1,x+w*sin(spin*2.4),y+.89*w,z+cos(spin)*w,.154*w,.31*w,.124*w,spin,i),0xffcb43,7)
    }
 }
 function show(c){
   const n=pose(c);
   const outside=n.first?camera.position.y>n.y+n.height*1.012:
      camera.position.distanceTo(V(n.x,n.y+n.height*.61,n.z))>n.height*.59;
   if(!n.ridden||outside)DragonArt.draw(n);
   if(n.ridden)stream(c,n);
   else if(sim-c.drawIn<1.06){
      const v=clamp((sim-c.drawIn)/1.06);
      for(let k=0;k<24;k++){
        const a=k*2.399+sim*2.21,d=1.81+v*.48,b=.154*(1-v);
        drops.add(trs(m1,c.x+d*sin(a),c.y+.53+v*(3.17+1.71*sin(k)),c.z+d*cos(a),b,b*1.46,b,a,a*2),k%2?0xffb033:0xff7044,7)
      }
   }
 }
 function mark(){
   if(vehicle)return;
   const c=parkedRigs.find(c=>c.wyrm&&!c.dead&&(!c.motorId||c.motorOwner===Online.me?.id));
   if(!c||blip(player,c)>71)return;
   const p=projected(c.x,c.y+DragonArt.groundSize,c.z),txt=c===nearCar?(touchUI?'骑乘 · 烬羽':(typeof SceneKeys==='undefined'?'F':SceneKeys.label('ride','F'))+' 骑乘 · 烬羽'):'烬羽　'+round(blip(player,c))+' m';
   if(p.in&&p.y>58)worldText(txt,clamp(p.x,85,W-85),p.y,'#ffdb72',15);
   else offPin(c,player,'#ffb54a',.89,txt)
 }
 return {ready,card,summon,mount,pose,lens,update,breathe,show,mark,name}
})();
