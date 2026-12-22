// Vehicle damage lives on each actor in local coordinates. The same hit record
// drives the instanced paint, glass, lights and the short-lived loose pieces.
const StreetDamage=(()=>{
 const marks=new WeakMap(),fall=new WeakMap(),toLocal=M(),p=V(),d=V(),stars=M();
 const rigid=c=>!!(c&&c.def&&!c.rig&&!c.dead&&c.style<15);
 const reserved=c=>c===vehicle||c.response||c.passenger||race?.car===c||RideEvents.busy(c);
 function inverse(c){
   return trs(toLocal,c.x,c.y+(c.heave||0),c.z,1,1,1,-c.a,c.pitch||0,c.roll||0).invert()
 }
 // Retain the broad phase and refine only cars which can beat the known hit.
 // Local -Z is the bonnet. The roof narrows above the belt line.
 function carRay(c,origin,dir,limit,clearance=0){
   if(!c?.def||c.dead)return null;
   const f=c.def,dx=c.x-origin.x,dz=c.z-origin.z,s=sin(c.a),k=cos(c.a);
   const rx=abs(k)*f.w*.5+abs(s)*f.d*.5+.48,rz=abs(k)*f.d*.5+abs(s)*f.w*.5+.48;
   if(abs(dx)>rx+abs(dir.x)*limit||abs(dz)>rz+abs(dir.z)*limit)return null;
   const x=1/(dir.x||1e-10),z=1/(dir.z||1e-10);
   if(max((dx-Math.sign(x)*rx)*x,(dz-Math.sign(z)*rz)*z,0)>min((dx+Math.sign(x)*rx)*x,(dz+Math.sign(z)*rz)*z,limit))return null;
   const m=inverse(c);
   p.copy(origin).applyMatrix4(m);d.copy(dir).transformDirection(m);
   let axis=0,sign=0;
   function test(w,y0,y1,z0,z1,x0=-w,x1=w){
      x0-=clearance;x1+=clearance;y0-=clearance;y1+=clearance;z0-=clearance;z1+=clearance;
      const ax=1/(d.x||1e-10),ay=1/(d.y||1e-10),az=1/(d.z||1e-10);
      const X=(x0-p.x)*ax,A=(x1-p.x)*ax,Y=(y0-p.y)*ay,B=(y1-p.y)*ay,Z=(z0-p.z)*az,C=(z1-p.z)*az;
      const x=min(X,A),y=min(Y,B),z=min(Z,C),lo=max(x,y,z),hi=min(max(X,A),max(Y,B),max(Z,C));
      if(clearance&&lo<.045&&hi>=0){limit=0;axis=2;sign=1;return}
      if(lo<.045||lo>=limit||hi<lo)return;
      limit=lo;axis=lo===x?1:lo===y?2:3;sign=-Math.sign(axis===1?ax:axis===2?ay:az)
   }
   const w=f.w*.5,l=f.d*.5,sedan=c.style<=7||c.style===12,belt=sedan?f.h*.568:f.h;
   const end=l*([0,3,4,7].includes(c.style) ? .833 : .685);
   const dent=c.hull<c.hullMax&&GarageWear.compression(c);
   if(!dent){
      test(w,.065,belt,-l,l);
      if(sedan)test(w*.881,belt-.015,f.h,-l*.464,end)
   }else{
      // Match the packed roof fields of the shell shader. Only a buckled
      // vehicle needs this stepped approximation, with two sides and six
      // sections. Keep the chassis and the uncompressed end solid.
      const pack=k=>round(15*k*dent.fade)/15;
      const centre=pack(dent.middle),nose=pack(dent.nose),tail=pack(dent.tail);
      const offset=round((dent.x+1)*2)*.5-1;
      for(let i=0;i<6;i++){
         const z0=(i/3-1)*l,z1=((i+1)/3-1)*l,z=(z0+z1)*.5/l;
         const q=clamp((abs(z)-.04)/.73),depth=mix(centre,z<0?nose:tail,q*q*(3-2*q));
         for(let side=-1;side<=1;side+=2){
            const force=depth*clamp(.915+.13*offset*side*w,.59,1);
            const top=height=>height-force*(.148+.615*max(0,height-.507));
            const roof=top(f.h);
            const edge=w*(1+.117*force)*side+.072*offset*force;
            test(w,.065,top(belt),z0,z1,min(0,edge),max(0,edge));
            if(sedan&&z1>-l*.464&&z0<end)test(w,top(belt)-.015,roof,max(z0,-l*.464),min(z1,end),min(0,edge*.881),max(0,edge*.881))
         }
      }
   }
   if(!axis)return null;
   const normal=V(axis===1?sign:0,axis===2?sign:0,axis===3?sign:0).transformDirection(toLocal.invert());
   return {d:limit,n:normal}
 }
 const sporty=c=>c.style===2||c.style===5||c.style===6;
 function panel(c,at){
   p.copy(at).applyMatrix4(inverse(c));
   const x=clamp(p.x*2/c.def.w,-1,1),z=clamp(p.z*2/c.def.d,-1,1);
   const row=z<-.49?0:z>.507?3:z>(sporty(c) ? .215 : .096)?2:1;
   return {x:at.x,y:at.y,z:at.z,panel:row*2+(x>0?1:0),center:(row===0||row===3)&&abs(x)<.216,
      lx:p.x,ly:p.y,lz:p.z}
 }
 function refresh(c){
   const rec=marks.get(c);
   if(!rec)return null;
   if(c.hull>=c.hullMax){marks.delete(c);return null}
   if(rec.hull===c.hull)return rec;
   if(c.hull>rec.hull){
     const fade=clamp((c.hullMax-c.hull)/max(.00001,c.hullMax-rec.hull));
     for(let i=0;i<8;i++)rec.wear[i]*=fade
   }
   rec.hull=c.hull;rec.mask=rec.lamps=0;
   for(let i=0;i<8;i++){
      const h=rec.wear[i],v=h<.004?0:h<.166?1:h<.312?2:3;
      rec.mask|=v<<(i*2);
      if(i<2||i>=6)rec.lamps|=v<<((i<2?i:i-4)*2)
   }
   return rec
 }
 function record(c,spot,amount,heavy){
   let rec=refresh(c);
   if(!rec){
     rec={wear:new Float32Array(8),hull:c.hull,mask:0,lamps:0,burst:false};
     marks.set(c,rec)
   }
   const h=amount/c.hullMax;
   rec.wear[spot.panel]+=h;
   if(spot.center)rec.wear[spot.panel^1]+=h;
   rec.burst=heavy||c.hull<=amount+.001;
   rec.last=spot;rec.time=sim;
 }
 function strike(c,at,amount,heavy=false){
   if(c&&(RaceProtection.inside(c)||SchoolGuard.target(c,at)))return;
   if(!rigid(c)){if(c&&c!==vehicle&&!c.dead&&!c.rig)hitCar(c,amount,true,at);return}
   if(c===vehicle)return;
   const limit=reserved(c)?max(0,c.hull-1):c.hull;
   amount=min(limit,heavy?c.hull:amount);
   if(!(amount>0))return;
   const spot=panel(c,at);
   record(c,spot,amount,heavy&&amount>=c.hull);
   hitCar(c,amount,false,spot);
   if(!c.dead)refresh(c);
   hitTick=now+.099;
   for(let i=0;i<4;i++)spark(at,1.844+i*.651,i&1?0xffdc86:0xa7e6ff)
 }
 // A direct heavy hit has its own readable breakup rather than excavating
 // the ground under the vehicle and hiding the pieces in terrain debris.
 function direct(a){
   const c=a.hit,at=a.p;
   if(c?.type==='citizen'&&hypot(c.x-at.x,c.z-at.z)<1.36&&abs(c.y+.9-at.y)<1.6){
      // The nova cast already checked line of sight and protected actors.
      // Its delayed impact must not repeat or override that decision.
      if(!a.nova&&!c.streetDown)knock(c,{x:c.x-a.origin.x,z:c.z-a.origin.z},true);
      return true
   }
   if(!rigid(c)||c===vehicle)return false;
   const f=c.def,q=p.copy(at).applyMatrix4(inverse(c));
   const travel=min(1.87,abs(c.sp||0)*(a.travel||0));
   if(abs(q.x)>f.w*.5+.18||abs(q.z)>f.d*.5+travel+.22||q.y<-.29||q.y>f.h+.37)return false;
   strike(c,at,c.hull,true);
   hitActors(at,min(6.7,(a.shot?shellReach(a.force,a.shot):a.force)*.72),6.45,c);
   glow(at,3.14,0xffc157,.192);shaking=max(shaking,.098);sfx('impact',.83);
   StreetRelations.alarm(at,6.2,17,true);
   return true
 }
 function splash(c,at,amount,intended){
   if(c===vehicle||c.dead||c.rig||intended===c)return;
   if(c.style>=15){hitCar(c,amount,true,at);return}
   // Glancing impacts affect the nearest panel. Reserve an instant
   // complete breakup for a confirmed direct hit or accumulated damage.
   strike(c,at,min(c.hullMax*.59,amount))
 }
 const stamp=c=>c.breakSource?marks.get(c.breakSource):refresh(c);
 const mask=c=>stamp(c)?.mask||0;
 function pack(c,fallback){
   const m=mask(c);return m?65536+m+(sporty(c)?65536:0):fallback
 }
 function split(c){return marks.get(c)?.burst===true&&c.hull<=0}
 // Civilians keep their existing identity, conversations and job state.
 // Nobody is removed or entered into the monster rescue timer by this event.
 function canFall(n){
   return !n.streetDown&&!n.seated&&!n.pooled&&!n.vendor&&!n.courtSit&&!n.courtPass&&!n.streetTask&&
      !n.guest&&!n.mate&&!(n.rescuedDown>0)&&n.down<=0&&((n.walkId?n.walkStun:fall.get(n))||0)<=sim
 }
 function knock(n,dir,hard=false){
   if(SchoolGuard.target(n))return;
   if(n.walkId)return canFall(n)&&WalkNet.knock(n,dir,hard);
   knockLocal(n,dir,hard)
 }
 function knockLocal(n,dir,hard=false){
   if(!canFall(n))return;
   const h=hypot(dir.x,dir.z),x=h>.05?dir.x/h:sin(n.a),z=h>.05?dir.z/h:cos(n.a);
   const strength=hard?2.21:1.368;
   n.down=hard?1.73:1.34;
   n.vx=x*strength;n.vz=z*strength;n.vy=hard?2.08:1.37;
   n.wait=n.look=n.angry=n.wave=n.strike=0;
   n.heading=atan2(x,z);n.panic=n.follow||n===buddy?0:n.down+1.32;
   fall.set(n,sim+n.down+.69);
   const center=V(n.x,n.y+1.13,n.z);
   ring(center,.766,0xffdd74,.203);hitTick=now+.091;sfx('bonk',.35)
 }
 function dizzy(n){
   if(!(n.down>.09)||((n.walkId?n.walkStun:fall.get(n))||0)<=sim+.64||dyn.mesh.count>dyn.cap-12)return;
   if((camera.position.x-n.x)**2+(camera.position.z-n.z)**2>28*28)return;
   const t=sim*4.97+n.id,r=.34*n.tilt;
   const x=n.x-sin(n.a)*.48*n.tilt,z=n.z-cos(n.a)*.48*n.tilt;
   const y=n.y+2.043-1.083*n.tilt;
   for(let j=0;j<3;j++){
     const a=t+TAU*j/3,s=.081*clamp(n.down*4);
     trs(stars,x+r*cos(a),y+.071*sin(a*2),z+r*sin(a),1,1,1,a,0,.23*sin(a));
     model(stars,0,0,0,s*.578,s*2.123,s*.58,0xffd14b,7);
     model(stars,0,0,0,s*1.92,s*.52,s*.52,0xffed99,7)
   }
 }
 return {carRay,panel,mask,pack,stamp,strike,direct,splash,split,knock,knockLocal,canFall,dizzy}
})();
