// The metre-scale street kit and the existing destruction path share these same anchors.
const Streetscape=(()=>{
 const all=[],active=[],scatter=[],crossings=[],added=[];
 const transform=M(),matrix=M(),zero=M().makeScale(0,0,0);
 const lampKind=new Set(['lamp','signal','sign']);
 let hidden=0,snaps=0,flicks=0,settled=0,bumped=0,limitSound=0,impact=null,nextCross=0,items=0;
 const height=r=>r.m.elements[13],soft=(x)=>{x=clamp(x);return x*x*(3-2*x)};
 const unit=(p,q)=>{const r=hypot(p,q)||1;return [p/r,q/r]};
 const iron=0x203841,post=0x3d535a,cream=0xf3f4dd,cyan=0x087b83,orange=0xf07125;
 function enroll(o,kind,fresh=false){
    const tag=o.streetTag={o,kind,serial:all.length,y0:o.y-o.h*.5,live:null,local:fresh,knocks:0,last:-99};
    all.push(tag);if(fresh)added.push(tag);return tag
 }
 function reset(){
    hidden=snaps=flicks=settled=bumped=limitSound=nextCross=items=0;impact=null;
    all.length=active.length=scatter.length=crossings.length=added.length=0;
    for(const o of parts){
       if(o.b||o.dead||o.falling)continue;
       if(o.roadKind)enroll(o,o.roadKind,true);
       else if(o.type==='pole'&&o.color===0x23313a&&o.w===.34)enroll(o,abs(o.h-5.87)<.03?'signal':'lamp');
       else if(o.type==='pole'&&o.color===0x3b555b&&o.h===5.18)enroll(o,'sign');
       else if(o.type==='bench'&&o.color===0xbc8050&&o.h===.187)enroll(o,'bench')
    }
 }

 // Rotate around a horizontal hinge. The contact direction, not a single preset axis,
 // determines where a pole tips, regardless of which side of the vehicle touches it.
 function hinge(m,u,v,a,ox,oy,oz,x,y,z,k=1){
    const c=cos(a),s=sin(a),b=1-c,A=(1-u*u*b)*k,B=u*s*k,C=-u*v*b*k,D=c*k,E=v*s*k,F=(1-v*v*b)*k;
    return m.set(A,B,C,x-A*ox-B*oy-C*oz,
                -B,D,-E,y+B*ox-D*oy+E*oz,
                 C,E,F,z-C*ox-E*oy-F*oz,0,0,0,1)
 }
 function mask(o,hide){
   // Touch static buffers only when a low speed bend starts and ends.
   for(const r of o.draw){r.B.mesh.setMatrixAt(r.k,hide?zero:r.m);r.B.dirty=true}
   shadowDirty=reflectDirty=true
 }
 function rows(list,m,dark){
   for(const r of list){
      const out=r.B===pillars?wheel:r.B===greens?frag:dyn;
      const black=dark&&(r.t===7||r.t===153||r.t===255);
      matrix.multiplyMatrices(m,r.m);
      out.add(matrix,black?0x3a464a:dark&&r.t>=80?0x707a7c:r.c,black?4:r.t)
   }
 }
 function pocket(list){
   const lo=[1e5,1e5,1e5],hi=[-1e5,-1e5,-1e5];
   for(const r of list){
      const e=r.m.elements;
      for(let i=0;i<3;i++){
         const d=.5*(abs(e[i])+abs(e[i+4])+abs(e[i+8]));
         lo[i]=min(lo[i],e[12+i]-d);hi[i]=max(hi[i],e[12+i]+d)
      }
   }
   return {x:(lo[0]+hi[0])*.5,y:(lo[1]+hi[1])*.5,z:(lo[2]+hi[2])*.5,
      w:(hi[0]-lo[0])*.5,h:(hi[1]-lo[1])*.5,d:(hi[2]-lo[2])*.5}
 }
 function makeGroup(t,list,base,x,y,z,dx,dz,a,spin,push,lift,ttl,goal=0){
    if(!list.length)return;
    const b=pocket(list),p=V(b.x,b.y,b.z);
    if(base)p.applyMatrix4(base);
    const f={t,list,b,x:p.x+x,y:p.y+y,z:p.z+z,dx,dz,a,spin,goal,
      vx:push*dx,vz:push*dz,vy:lift,ttl,life:0,bounces:0,rest:false};
    if(scatter.length>65)scatter.shift();
    scatter.push(f);items++
 }
 function swing(t,m,k=1){
   const {o}=t.tag;
   return hinge(m,t.dx,t.dz,t.angle,o.x,t.pivot,o.z,o.x+t.sx,t.pivot+t.dip,o.z+t.sz,k)
 }
 function freeSide(o,u,v){
    let best=0,r=[u,v];
    const d=min(12.8,o.h+.18);
    for(let a of [0,.34,-.34,.76,-.76,1.17,-1.17,1.52,-1.52,2.2,-2.2,PI]){
       const dx=u*cos(a)+v*sin(a),dz=v*cos(a)-u*sin(a);
       let space=0;
       for(let m=1.08;m<=d+.45;m+=.76){
          const x=o.x+dx*m,z=o.z+dz*m;
          const q=obAt(x,o.y-o.h*.5+.05,z,.221,1.84,.29);
          if(q&&q!==o)break;
          space=m
       }
       const value=space-abs(a)*.59;
       if(value>best){best=value;r=[dx,dz]}
       if(space>d-.78)break
    }
    return r
 }
 function split(tag){
   const o=tag.o,k=tag.kind,base=[],body=[],head=[],secondary=[],arm=[];
   for(let i=0;i<o.draw.length;i++){
      const r=o.draw[i],h=height(r)-tag.y0,e=r.m.elements;
      if(i===0){body.push(r);continue}
      if(h<1.181){base.push(r);continue}
      if(k==='signal'){
         if(i===4||i===5||i===6||h>=5.22&&abs(e[12]-o.x)<1.5&&abs(e[14]-o.z)<2.3){arm.push(r);continue}
         if(h>3.85&&abs(e[12]-o.x)>2.42){head.push(r);continue}
         if(h>3.85&&abs(e[14]-o.z)>1.5){secondary.push(r);continue}
         if(r.t>=30){arm.push(r);continue}
         body.push(r)
      }else if(k==='lamp'){
         if(i===4||i===5)arm.push(r);else head.push(r)
      }else if(h>3.7)head.push(r);else body.push(r)
   }
   return {base,body,head,secondary,arm}
 }
 // Decouple the extra visual effects from the game's encounter and reward random streams.
 function burst(t,x,y,z,kind,n,loud){
   const eye=vehicle||player||camera.position;
   const cpos=camera.position;
   if(min((x-eye.x)**2+(z-eye.z)**2,(x-cpos.x)**2+(z-cpos.z)**2)>max(76,budget.liveDistance)**2)return;
   const old=seed;
   seed=Math.imul(t.tag.serial+1,97889)^floor(t.age*720+899);
   const k=t.tag.kind,fx=kind==='electric',dense=kind==='glass',paper=kind==='paper',ground=kind==='ground';
   const palette=fx?[0xfff4bb,0xf99746,0xcdeaff]:paper?[0xefe8d6,0xbaddd6,0xffba36,0xd4e7e8,0xf5f9eb]:
     dense?[0x657878,0xc1e8ed,0x293c46,0xe1dfc1]:k==='barrier'?[orange,cream,iron]:[post,0x677779,0x313d42];
   try{
      const p=V(x,y,z),count=max(2,round(n*(.48+budget.amount*.52)));
      if(fx)glow(p,1.66,0xbbe7ff,.12);
      for(let i=0;i<count;i++){
         const c=palette[i%palette.length];
         if((fx||ground||k==='sign')&&i<12)spark(p,rr(1.7,fx?8.31:4.69),c);
         if(!fx||i%3===0){
            const a=rr(0,TAU),s=rr(.91,3.72),u=rr(.053,.145),d=t.power*.84;
            const bit=chip(x+rr(-.1,.1),y+.09,z+rr(-.1,.1),sin(a)*s+t.dx*d*3.58,rr(.88,4.3),cos(a)*s+t.dz*d*3.58,
               u,c,0,0,paper?1.41:.85,paper?.15:.73,paper?1.58:1.11,rr(3.9,7.5));
            if(paper)bit.s*=1.6
         }
      }
      if(!paper)for(let j=0;j<(ground?4:2);j++){
        smoke(x,y,z,rr(-.69,.69),rr(.82,1.92),rr(-.53,.53),ground?1.62:.91,rr(.29,.64),
           fx?0xacbbbe:0xbcb7a5,ground?.36:.29)
      }
      if(loud&&sim>=limitSound&&(x-eye.x)**2+(z-eye.z)**2<49*49){
         limitSound=sim+.082;
         const gain=clamp(.58-hypot(x-eye.x,z-eye.z)/104,.08,.58);
         if(fx){tone(851,172,.096,.082*gain,'triangle');hiss(5230,1070,.217,.39*gain)}
         else if(dense){hiss(5380,1051,.33,.64*gain);tone(1412,772,.179,gain*.095,'sine')}
         else if(ground){tone(142,41,.36,gain*.42);tone(510,186,.317,gain*.11,'triangle');hiss(1308,106,.213,gain*.62)}
         else hiss(913,351,.154,gain*.21)
      }
   }finally{seed=old}
 }
 function react(t,strength){
    const tag=t.tag;
    if(typeof streetReaction==='function'&&sim-tag.last>.4){
       tag.last=sim;streetReaction(tag.o.x,tag.o.z,tag.kind,clamp(strength,.2,1))
    }
 }
 function furniture(t){
    const {tag,dx,dz,power}=t,{o,kind,y0}=tag,L=o.draw,n=power*3.24+1.36,side=dx*dz>0?1:-1;
    if(kind==='stop'){
       // The base is retained. Independent posts, seat, slats, route display and canopy
       // have different inertia and do not leave empty floating assemblies.
       const base=[L[0]];
       makeGroup(t,base,null,0,0,0,dx,dz,0,0,0,0,16,0);
       for(let i=0;i<3;i++){
          const a=(i-1)*.57;
          makeGroup(t,L.slice(1+2*i,3+2*i),null,0,.01,0,cos(a)*dx+sin(a)*dz,cos(a)*dz-sin(a)*dx,
             0,3.64,n*.79,.46+i*.27,13.1,HPI)
       }
       makeGroup(t,L.slice(7,13),null,0,.08,0,dx,dz,0,1.45,n*.73,2.46,12.5,0);
       makeGroup(t,L.slice(13,15),null,0,.04,0,dx,dz,0,1.99,n*.63,1.8,12.9,0);
       const signDir=dx<0?-1:1;
       makeGroup(t,L.slice(15,33),null,0,.06,0,signDir,0,0,3.27,n*.58,1.53,13.6,HPI);
       makeGroup(t,L.slice(33),null,0,.03,0,dx,dz,0,.573,n*.33,.49,14.26,0)
    }else{
       const groups=kind==='bin'?[L.slice(0,-2),L.slice(-2)]:[L];
       for(let i=0;i<groups.length;i++){
          const lid=kind==='bin'&&i===1,angle=lid?1.17*side:0;
          const u=cos(angle)*dx+sin(angle)*dz,v=cos(angle)*dz-sin(angle)*dx;
          const goal=kind==='bin'&&!lid||kind==='barrier'?HPI:0;
          makeGroup(t,groups[i],null,0,.016,0,u,v,0,lid?7.7:5.31,
              n*(lid?1.21:.89),lid?4.78:1.91+power*1.57,11.62,goal)
       }
    }
    burst(t,o.x,y0+min(1.44,o.h*.54),o.z,kind==='bin'?'paper':kind==='stop'?'glass':'wood',kind==='bin'?16:kind==='stop'?19:9,true);
    if(kind==='bin'){
       // Light litter has a longer flight than the metal case.
       smoke(o.x,o.y+.44,o.z,dx,1.46,dz,.76,.55,0xdddec6,.29)
    }
 }
 function separate(t){
    const {tag,dx,dz,power,parts:p}=t,o=tag.o;
    const k=tag.kind;
    swing(t,transform);
    const speed=1.11+power*2.27;
    for(const [list,u,goal] of [[p.head,1,k==='lamp'?0:HPI],[p.secondary,.83,0],[p.arm,.49,0]]){
       if(!list.length)continue;
       makeGroup(t,list,transform,0,.02,0,dx,dz,t.angle,t.vel*u,speed*u,.4*power,13.84,goal)
    }
    const h=p.head.length?pocket(p.head):{x:o.x,y:o.y+o.h*.49,z:o.z};
    let q=V(h.x,h.y,h.z).applyMatrix4(transform);
    burst(t,q.x,q.y,q.z,k==='sign'?'glass':'electric',k==='signal'?11:8,true);
    t.loose=true;snaps++
 }
 function poleTick(t,dt){
    const {tag}=t,o=tag.o;
    if(t.age>t.ttl)return false;
    if(t.lean){
       if(o.dead||t.age>.91){
          if(!o.dead)mask(o,false);
          return false
       }
       // A springy tap leaves the collision and lamp anchor in place.
       t.angle=sin(t.age*13.46)*exp(-t.age*5.42)*t.amplitude;
       return true
    }
    if(!t.rest){
       const d=groundAt(o.x,o.z,tag.y0+.54)-tag.y0;
       if(d<-.37)t.dip=max(d,t.dip-dt*(2.5+t.age*10));
       t.vel+=dt*(2.31+4.39*sin(t.angle));
       t.angle+=t.vel*dt;
       if(!t.loose&&t.angle>(tag.kind==='signal'?.37:.598))separate(t);
       if(t.angle>1.522){
          t.angle=1.522;t.vel*=-.19;t.bounces++;
          if(t.bounces===1){
             const distance=o.h*.774;
             burst(t,o.x+t.dx*distance,tag.y0+t.dip+.29,o.z+t.dz*distance,'ground',8,true)
          }
          if(t.bounces>1||abs(t.vel)<.17){t.rest=true;settled++}
       }
    }
    return true
 }
 function scatterTick(g,dt){
    g.life+=dt;
    if(g.life>g.ttl||g.y<Peak.floorY-1.24)return false;
    const q=g.b;
    if(g.rest){
       if(g.life<g.next)return true;
       g.next=g.life+.27;
       if(groundAt(g.x,g.z,g.y+.64)>g.floor-.21)return true;
       g.rest=false;g.bounces=1
    }
    const oldY=g.y;
    g.vy-=17.2*dt;
    const nx=g.x+g.vx*dt,nz=g.z+g.vz*dt;
    if(obAt(nx,g.y,nz,.124,.23,.067)){
       g.vx*=-.31;g.vz*=-.31
    }else{g.x=nx;g.z=nz}
    g.y+=g.vy*dt;
    if(!g.bounces){
       g.a+=g.spin*dt;
       if((g.goal===0&&g.list.length>6||g.t.tag.kind==='lamp')&&g.a>.58)g.spin*=exp(-dt*6)
    }else{
       const final=g.goal+PI*round((g.a-g.goal)/PI);
       g.a=damp(g.a,final,8.92,dt)
    }
    const a=abs(sin(g.a)),b=abs(cos(g.a)),thick=q.h*b+(abs(g.dx)*q.w+abs(g.dz)*q.d)*a;
    const floor=groundAt(g.x,g.z,max(g.y,oldY)+.49);
    const y=floor+thick+.023;
    if(g.y<=y&&g.vy<=0){
       g.y=y;g.vy*=-.316;g.vx*=.59;g.vz*=.59;
       g.bounces++;
       if(g.bounces===1&&(g.t.tag.kind==='lamp'||g.t.tag.kind==='signal'||g.t.tag.kind==='stop')){
          burst(g.t,g.x,g.y,g.z,g.list.length>3?'glass':'ground',5,true)
       }
       if(g.bounces>=4||abs(g.vy)<.25&&g.bounces>=2){
          const final=g.goal+PI*round((g.a-g.goal)/PI);
          if(abs(final-g.a)<.087||g.bounces>=28){
             g.a=final;g.y=floor+.022+(g.goal===0?q.h:abs(g.dx)*q.w+abs(g.dz)*q.d);
             g.rest=true;g.floor=floor;g.next=g.life+.3
          }
       }
    }
    return true
 }
 function breakProp(o,center,force,falling=false,quiet=false){
    const tag=o.streetTag;if(!tag||falling)return false;
    const byCar=impact&&impact.o===o?impact:null;
    const eye=vehicle||player||camera.position;
    if(tag.live){tag.live.retired=true;tag.live=null}
    skyTime.paint=-1;shadowDirty=reflectDirty=true;hidden++;
    const p=camera.position;
    const far=min((o.x-eye.x)**2+(o.z-eye.z)**2,(o.x-p.x)**2+(o.z-p.z)**2)>max(84,budget.liveDistance)**2;
    if(!byCar&&(far||breakCount>210&&active.length>10||active.length>=22))return false;
    let dx=byCar?byCar.dx:o.x-center.x,dz=byCar?byCar.dz:o.z-center.z;
    if(abs(dx)+abs(dz)<.031){dx=o.x-eye.x;dz=o.z-eye.z}
    if(abs(dx)+abs(dz)<.031){dx=1;dz=0}
    let direction=unit(dx,dz);
    const pole=lampKind.has(tag.kind);
    if(pole)direction=freeSide(o,direction[0],direction[1]);
    const power=clamp(byCar?byCar.strength:force*.068,.27,1),t={
       tag,dx:direction[0],dz:direction[1],power,age:0,ttl:14.3+power*3.4,pivot:tag.y0+.167,
       angle:.019,vel:.73+power*1.824,sx:0,sz:0,dip:0,rest:false,loose:false,bounces:0
    };
    if(!quiet||byCar||breakCount<15)react(t,power);
    if(pole){
       t.parts=split(tag);
       active.push(t);tag.live=t;
       burst(t,o.x,t.pivot+.081,o.z,tag.kind==='sign'?'ground':'electric',byCar?9:5,true)
    }else furniture(t);
    return true
 }
 function hit(c,o,speed,si,co){
   const tag=o.streetTag;
   if(!tag||o.dead||c!==vehicle||c.rig)return false;
   const sp=abs(speed),sign=speed<0?-1:1,dx=si*sign,dz=-co*sign;
   const kind=tag.kind,mass=max(.48,c.def.mass||1),moment=sp*sqrt(mass);
   if(sp<.31||tag.touch!=null&&sim-tag.touch<.216)return true;
   if(tag.touch==null||sim-tag.touch>1.36)tag.knocks=0;
   tag.touch=sim;tag.knocks++;
   const crush=kind==='stop'?3.26:lampKind.has(kind)?2.43:1.39;
   const momentum=moment+max(0,tag.knocks-1)*.78;
   if(momentum<crush){
      if(!tag.live&&active.length<24){
        const p={tag,lean:true,pivot:tag.y0+.094,angle:0,dx,dz,sx:0,sz:0,dip:0,age:0,power:.25,
            amplitude:kind==='signal'?.022:lampKind.has(kind)?.056:kind==='stop'?.033:.127};
        mask(o,true);tag.live=p;active.push(p);
        react(p,.25);flicks++;
      }
      c.sp*=-.21;c.vx*=-.24;c.vz*=-.24;
      shaking=max(shaking,.021);
      if(sim>=limitSound){sfx('bonk',.53);limitSound=sim+.197}
      return true
   }
   const strength=clamp(.27+moment*.048,.28,1);
   const anchorPoint=V(o.x-dx*.51,tag.y0+.59,o.z-dz*.51);
   impact={o,dx,dz,strength};
   try{explodePiece(o,anchorPoint,3+10*strength,false,true)}finally{impact=null}
   if(!o.dead)return false;
   const heavy=kind==='stop'||lampKind.has(kind);
   if(heavy&&c.locked<=0&&sp>7.41){
      hitCar(c,min(4.4,(sp-7.41)*(kind==='stop'?.177:.105)/mass),false)
   }
   c.sp*=clamp(1-(kind==='stop'?.183:heavy?.12:.056)/sqrt(mass),.76,.98);
   c.pitch=.022+strength*.041;shaking=max(shaking,.023+strength*.051);
   if(c.locked<=0)sfx(heavy?'crash':'bonk',heavy?.67:.54);
   c.locked=max(c.locked,.124);bumped++;
   award(heavy?65:35,kind==='bin'?'散落一地':kind==='barrier'?'冲开路障':kind==='stop'?'站台拆除':kind==='sign'?'撞倒路牌':'撞击破拆');
   return true
 }
 function tick(dt){

    for(let j=active.length-1;j>=0;j--){
       const t=active[j];t.age+=dt;
       if(!t.retired&&poleTick(t,dt))continue;
       if(t.tag.live===t)t.tag.live=null;
       active.splice(j,1)
    }
    for(let j=scatter.length-1;j>=0;j--)if(!scatterTick(scatter[j],dt))scatter.splice(j,1)
 }
 function draw(){

    const eye=camera.position,r=max(73,budget.liveDistance);
    for(const t of active){
      const {o}=t.tag;
      if(t.retired||abs(o.x-eye.x)>r||abs(o.z-eye.z)>r)continue;
      if(t.lean){rows(o.draw,swing(t,transform),false);continue}
      const p=t.parts,k=soft((t.ttl-t.age)*1.74);
      if(p.base.length){
         hinge(transform,0,1,0,o.x,t.pivot,o.z,o.x,t.pivot+t.dip,o.z,k);
         rows(p.base,transform,true)
      }
      swing(t,transform,k);
      rows(p.body,transform,true);
      if(!t.loose){
         rows(p.head,transform,true);rows(p.secondary,transform,true);rows(p.arm,transform,true)
      }
    }
    for(const q of scatter){
       if(abs(q.x-eye.x)>r||abs(q.z-eye.z)>r)continue;
       const b=q.b,k=soft((q.ttl-q.life)*1.74);
       hinge(transform,q.dx,q.dz,q.a,b.x,b.y,b.z,q.x,q.y,q.z,k);
       rows(q.list,transform,true)
    }
 }

 function report(){
   let types={};
   for(const p of all)types[p.kind]=(types[p.kind]||0)+1;
   return {types,hidden,snaps,flicks,bumped,settled,added:added.length,active:active.length,fragments:scatter.length,walks:crossings.length,studs:crossings.reduce((s,q)=>s+q.studs.length,0),items}
 }
 return {reset,hit,breakProp,tick,draw,report}
})();
