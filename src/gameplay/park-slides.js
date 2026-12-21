// Walk up the timber side. Only a step over the platform lip starts a ride.
// The visible chute, collision surface and seat use the same sections.
const ParkSlides=(()=>{
 const sites=[],marker=8256;
 const lip=1.04;
 let epoch=0;
 function reset(){sites.length=0;epoch++}
 function point(s,u,v=0){
   return [s.x+u*s.co+v*s.si,s.z+v*s.co-u*s.si]
 }
 function along(s,x,z){return (x-s.x)*s.co-(z-s.z)*s.si}
 function across(s,x,z){return (x-s.x)*s.si+(z-s.z)*s.co}
 const smooth=u=>u*u*(3-2*u);
 function shape(s,u){
   const t=clamp((u-lip)/s.run),a=.14,b=.74;
   const f=t<a?t*t/(2*a):t<b?t-a/2:t-a/2-(t-b)**2/(2*(1-b));
   return s.h-(s.h-s.base-.115)*f/((1+b-a)/2)
 }
 function section(s,u){
   for(const p of s.path)if(u<=p.end)return p;
   return s.path[s.path.length-1]
 }
 function height(s,u){
   const p=section(s,u);
   return p.y+p.grade*clamp(u-p.start,0,p.end-p.start)
 }
 // Use the sloped surface instead of the enclosing bounding box. It is
 // possible to walk underneath the high end without being pulled upward.
 function deck(o,x,z,r){
   const s=o.playRamp,u=along(s,x,z),v=across(s,x,z)-o.playSide;
   const dx=o.playStair?max(0,s.back-u,u+lip):max(0,lip-u,u-s.end),dz=max(0,abs(v)-o.od*.5);
   if(dx*dx+dz*dz>r*r)return -Infinity;
   if(o.playStair)return s.base+.725+s.rise*(.5+clamp(u-s.back,0,-lip-s.back)/s.tread);
   return height(s,u)+(o.playSide ? .405:0)
 }
 function build(name,x,z,rot,h,run,tint,roof,base=0,b=null,small=false){
   // Four registered Guixi slides have room for nine tread addresses.
   // Preserve the total approach length and stair handrail grade.
   const co=cos(rot),si=sin(rot),n=ceil(h/.202),stairs=b?.kind==='parkGX'?9:n;
   const tread=.39*n/stairs,back=-lip-.39*n;
   const s={x,z,rot,co,si,h:h+base,base,run,end:lip+run,name,back,tread,rise:h/stairs,rails:[],parts:[],path:[],b};
   const cedar=0xb7834c,wood=0x7f5132,cream=0xffe6b5;
   const block=(type,u,y,v,w,H,d,c,t=4)=>{
     const [X,Z]=point(s,u,v);
     const o=piece(b,type,X,y,Z,w,H,d,c,t,0,rot);
     if(b&&hitTypes[type]){b.counts[0]+=hitTypes[type];b.left[0]=b.counts[0]}
     if(rot)Object.assign(o,{ow:w,od:d,oc:co,os:si});
     return o
   };
   const part=(o,u,y,v,w,H,d,c,t=4,rx=0,rz=0)=>{
     const [X,Z]=point(s,u,v);form(o,X,y,Z,w,H,d,c,t,rot,rx,rz)
   };
   const top=s.h,roofY=top+2.22;
   s.platform=block('floor',0,top-.102,0,2*lip,.204,1.91,0xe9bc75,51);
   for(const v of [-1,1]){
     for(const u of [-.91,.91]){
       const post=block('core',u,(roofY+base)/2,.898*v,.142,roofY-base,.142,cedar,51);
       part(post,u,base+.14,.898*v,.214,.28,.212,wood);
       part(post,u,roofY-.14,.898*v,.195,.185,.19,tint)
     }
     const side=block('wall',0,top+.534,.898*v,1.816,1.088,.137,roof);
     part(side,0,top+1.094,.898*v,1.943,.092,.157,cream);
     for(const k of [-1,1])part(side,.14,top+.56+k*.13,.986*v,.571,.095,.063,cream,4,0,-k*.569);
     const cap=block('trim',0,roofY,.61*v,2.58,.15,1.21,wood);
     part(cap,0,roofY+.112,.627*v,2.66,.153,1.376,roof,4,.247*v);
     part(cap,0,roofY-.039,1.283*v,2.691,.127,.109,roof)
   }
   for(let i=0;i<stairs;i++){
     const u=back+tread*(i+.5),y=base+h*(i+1)/stairs;
     const board=block('floor',u,y-.104,0,tread+.001,.208,1.59,cedar,51);
     part(board,u-.395*tread,y+.006,0,.063,.014,1.56,cream);
   }
   // The two handrails have their own sloped contacts. A player walking
   // along the timber treads cannot walk sideways through either edge.
   for(const side of [-.768,.768]){
     const w=-lip-back,u=(back-lip)*.5,[X,Z]=point(s,u,side);
     const y=base+h*.5+.682+s.rise*.5,d=.102;
     const o=anchor(b,'guardrail',X,y-.32,Z,abs(co)*w+abs(si)*d,h+.84,abs(si)*w+abs(co)*d,roof);
     Object.assign(o,{playRamp:s,playSide:side,playStair:true,ow:w,od:d,oc:co,os:si,fracture:'wood'});
     s.rails.push(o);
     part(o,u,y,side,hypot(w,h)+.013,.086,d,roof,4,0,atan2(h,w));
     for(let i=0;i<stairs;i+=3){
       part(o,back+tread*(i+.5),base+s.rise*(i+1)+.321,side,.092,.674,.092,wood,51)
     }
   }
   const breaks=[0,.035,.07,.105,.14,.74,.792,.844,.896,.948,1];
   for(let i=1;i<breaks.length;i++){
     const start=lip+breaks[i-1]*run,end=lip+breaks[i]*run;
     const y=shape(s,start),Y=shape(s,end);
     s.path.push({start,end,y,grade:(Y-y)/(end-start)})
   }
   // Each rail owns a separate hit volume. No invisible stair treads
   // remain behind the uninterrupted yellow bed.
   for(const side of [0,-.79,.79]){
     const [X,Z]=point(s,lip+run*.5,side),d=side ? .137:1.556,H=h+.63;
     const o=anchor(b,side?'guardrail':'floor',X,base+h*.5+.145,Z,
       abs(co)*run+abs(si)*d,H,abs(si)*run+abs(co)*d,side?roof:tint);
     Object.assign(o,{playRamp:s,playSide:side,ow:run,od:d,oc:co,os:si,fracture:side?'wood':'metal'});
     s.parts.push(o);
     for(const p of s.path){
       const w=p.end-p.start,a=Math.atan(p.grade),len=w/cos(a);
       const y=p.y+p.grade*w*.5+(side ? .188:-.056);
       part(o,(p.start+p.end)/2,y,side,len+.006,side ? .414:.113,d,side?roof:tint,4,0,a);
       if(side)part(o,(p.start+p.end)/2,y+.209,side,len+.006,.048,d+.013,cream,4,0,a)
     }
   }
   for(const u of [lip+run*.28,lip+run*.6]){
     const H=height(s,u)-base-.104;
     if(H<.31)continue;
     for(const v of [-.526,.526])block('core',u,base+H*.5,v,.123,H,.123,wood,51)
   }
   if(!small){
     const o=s.platform;
     part(o,0,top+.02,0,.61,.019,.13,0xf0a341);
     for(const k of [-1,1]){
       const [X,Z]=point(s,.236,k*.123);
       form(o,X,top+.02,Z,.432,.022,.092,0xf0a341,4,rot+k*.613)
     }
   }
   sites.push(s);
   return s
 }
 // Pre-checked dry clearings, including the full approach and run-out.
 // Do not pick an alternative based on loaded tiles or local destruction.
 const grounds=[
   ['桂龙公园',-154,-377,.18,2.19,7.8,0xffad46,0x297d90],
   ['竹岛公园',-110.13,515.38,-.84,1.68,5.44,0xe1ca5d,0x2c8780],
   ['江滩公园',461.21,-1622.61,-.47,2.42,9.8,0x3ba9c4,0xd76b42],
   ['锦城湖公园',-1770,-2961,.15,1.87,6.9,0xffbb38,0x207561],
   ['柏影公园',4530.21,-1142.61,1.49,2.78,10.96,0xf3ae45,0x328774],
   ['南湖公园',-1996,4533,-1.17,2.3,8.9,0x38a4bc,0xda6442],
   ['天府公园',21,11023,-.23,1.72,6.23,0xfdc543,0x2b8770],
   ['人民公园',-1820,-12862,.72,1.94,7.3,0xffaa34,0xa34437]
 ];
 function parks(){
   for(const args of grounds)build(...args)
 }
 function intact(s){
   return !s.b?.fall&&!s.platform.dead&&!s.platform.falling&&s.parts.every(o=>!o.dead&&!o.falling)
 }
 function leave(o){
   o.playSlide=null;o.vx=o.vy=o.vz=o.speed=0
 }
 function walk(o,x,z){
   if(o.playSlide||o.stool||o.swim||o.fly||!o.ground||vehicle||gate||director||Online.arena||guard?.ended)return;
   for(const s of sites){
     if(abs(s.h-o.y)>.16||abs(s.x-o.x)>2||abs(s.z-o.z)>2)continue;
     const u=along(s,o.x,o.z),v=across(s,o.x,o.z);
     if(u<lip-.17||u>lip+.53||abs(v)>.598||u-along(s,x,z)<.0001||!intact(s))continue;
     o.playSlide={s,epoch,u,v,seat:0,slope:0,t:0,speed:1.34,x:o.x,y:o.y,z:o.z};
     o.vx=o.vy=o.vz=o.speed=o.step=0;
     return true
   }
 }
 function tick(o,dt){
   const r=o.playSlide;if(!r)return false;
   const s=r.s;
   if(r.epoch!==epoch||o.stool||o.fly||o.swim||vehicle||Online.arena||guard?.ended||!intact(s)||
      hypot(r.x-o.x,r.z-o.z,r.y-o.y)>.72){
     leave(o);return false
   }
   r.t+=dt;
   if(r.t<.21){
     r.seat=smooth(r.t/.21)
   }else if(r.u<s.end){
     r.seat=1;
     const grade=section(s,r.u).grade;
     const acc=-9.81*grade/sqrt(1+grade*grade)-.082*r.speed;
     r.speed=clamp(r.speed+dt*acc,1.34,8.15);
     const coast=clamp((s.end-r.u)/.87);
     r.u=min(s.end,r.u+dt*r.speed*(.29+.71*sqrt(coast))/sqrt(1+grade*grade));
     r.slope=damp(r.slope,-Math.atan(grade),24,dt)
   }else{
     r.exit=(r.exit||0)+dt;
     r.seat=1-smooth(clamp(r.exit/.29));
     r.slope=damp(r.slope,0,19,dt)
   }
   const [x,z]=point(s,r.u+(r.exit ? .48*(1-r.seat):0),r.v*(r.t<.21?1-r.seat:0));
   const y=r.exit?mix(s.base+.115,s.base,1-r.seat):height(s,r.u);
   if(obAt(x,y+.01,z,.302,1.72-.63*r.seat,.18)){
     leave(o);return false
   }
   o.x=r.x=x;o.y=r.y=y;o.z=r.z=z;o.a=HPI-s.rot;
   o.vx=o.vy=o.vz=o.speed=0;o.ground=true;
   if(r.exit>=.29){leave(o);o.y=floorAt(x,y,z)}
   return true
 }
 function peer(o){
   for(const s of sites){
     const u=along(s,o.x,o.z);
     if(u<lip-.8||u>s.end+.6||abs(across(s,o.x,o.z))>.95||abs(height(s,u)-o.y)>.56)continue;
     return {seat:1,slope:-Math.atan(section(s,u).grade)}
   }
   return null
 }
 return {marker,reset,build,parks,deck,tick,walk,leave,peer,point,height,sites}
})();
