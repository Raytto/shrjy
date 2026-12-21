// Independent main lanes, service lanes and pedestrian lights, linked to destructible posts.
const Junctions=(()=>{
 const groups=[],heads=[],walkers=[],poleList=[],cells=new Map();
 const C=[0xff2816,0xffba26,0x2eff98],shade=[0x3d211d,0x4b351b,0x153426],P=Math.PI;
 let last=0,clock=0,issued=0;
 const active=o=>o&&!o.dead&&!o.falling;
 const cell=(x,z)=>Math.floor(x/176)*2048+Math.floor(z/176);
 function reset(){
   groups.length=heads.length=walkers.length=poleList.length=0;
   cells.clear();clock=last=issued=0;RoadWalks.reset();
   for(let node of [...RoadReal.nodes,...RoadReal.localNodes]){
      const {angle,x,z}=node;
      const j={...node,co:Math.cos(angle),si:Math.sin(angle),phase:0,green:2,side:0,shift:(41*320-z/15.4+(!node.local?0:x/11.88))%41,poles:[],faces:[],heads:[]};
      // A curved approach can be almost diagonal when its signal is first
      // visible. Cache the upstream tangents once, including the bend.
      if(node.eastOnly||node.id==='street42_1777'){
         const bend=node.id==='street42_1777';
         let pts=RoadReal.roads.find(q=>q.id===(bend?'riverwest':node.id))?.pts||[];
         if(bend){pts=pts.slice().reverse();j.northInlet=true}
         j.inlet=[];let d=0;
         for(let i=1;i<pts.length&&d<166;i++){
            const [a,b]=pts[i-1],u=pts[i][0]-a,v=pts[i][1]-b,len=Math.hypot(u,v);
            if(len<.01)continue;
            j.inlet.push({a:a-x,b:b-z,dx:u/len,dz:v/len,len});d+=len
         }
      }
      groups.push(j);
      for(let ix=Math.floor((x-168)/176);ix<=Math.floor((x+168)/176);ix++)for(let iz=Math.floor((z-168)/176);iz<=Math.floor((z+168)/176);iz++){
         const id=ix*2048+iz;if(!cells.has(id))cells.set(id,[]);cells.get(id).push(j)
      }
   }
   tick(0)
 }
 function lamp(o){return false}
 const pos=(j,u,v)=>j.map?j.map(u,v):[j.x+u*j.co-v*j.si,j.z+v*j.co+u*j.si];
 function pole(j,u,v,ns,dir){
   const [x,z]=pos(j,u,v),c=0x25343c,h=j.local?5.56:6.32;
   const o=anchor(null,'pole',x,h*.5,z,.34,h,.34,0x23313a);
   o.roadKind='signal';j.poles.push(o);poleList.push(o);
   for(const [y,w,len,col] of [[h*.5,.176,h,c],[.527,.286,1.052,c],[.148,.48,.296,0x667782],[.886,.318,.16,0xdead48]]){
      form(o,x,y,z,w,len,w,col,5,0,0,0,1,1,1,pillars)
   }
   const yaw=(ns?dir>0?P:0:dir>0?-P*.5:P*.5)-(ns&&j.skew?Math.atan(j.slope(-dir)):j.leg?j.leg(ns,-dir).angle:j.angle);
   const sa=Math.sin(yaw),ca=Math.cos(yaw);
   const emit=(a,b,d,w,g,l,col,t=0,k=0)=>form(o,a+sa*d,h+g,b+ca*d,w,l,.159,col,Array.isArray(t)?t[0]:t,yaw,0,k,Array.isArray(t)?.5:1,Array.isArray(t)?.5:1);
   function face(du,dv,isAux,scale=1){
      const [a,b]=pos(j,du,dv);
      const dist=Math.hypot(a-x,b-z),rot=-Math.atan2(b-z,a-x);
      form(o,(x+a)*.5,h,(z+b)*.5,dist+.26,.164,.174,0x35474e,4,rot);
      form(o,x+(a-x)*.275,h-.276,z+(b-z)*.275,Math.hypot(dist*.55,.61),.068,.073,0x3e5155,4,rot,0,Math.atan2(.57,dist*.55));
      form(o,a,h,b,.16,.34,.21,0x172628,4);
      const q={o,j,ns,dir,aux:isAux,x:a+sa*.423,z:b+ca*.423,y:h+.008,yaw,ca,sa,scale};
      heads.push(q);j.heads.push(q);
      emit(a,b,.14,2.31*scale,0,.88*scale,0x101b23);
      emit(a,b,.241,2.23*scale,0,.811*scale,0xc1ae70,4);
      emit(a,b,.326,2.15*scale,0,.746*scale,0x09161c);
      form(o,a+sa*.43,h+.464*scale,b+ca*.43,2.31*scale,.083,.633,c,4,yaw);
      if(!j.local){
         const e=a+ca*1.759*scale,f=b-sa*1.759*scale;
         emit(e,f,.134,1.22*scale,0,.88*scale,0x15202c);
         emit(e,f,.249,1.157*scale,0,.831*scale,0xc1ae70,4);
         emit(e,f,.329,1.083*scale,0,.777*scale,0x0e171c);
         form(o,e+sa*.435,h+.464*scale,f+ca*.435,1.218*scale,.083,.633,c,4,yaw)
      }
      if(!j.local&&ns)emit(a,b,.20,1.41,-.769,.466,0xffffff,isAux?254:253);
      j.faces.push({ns,dir,isAux,o});
   }
   if(ns){
      if(!j.service)face(-dir*(j.local?Math.max(1.68,j.wide*.268):9.82),v,false,j.local?.86:1);
      if(!j.local)face(-dir*(j.service?24.37:26.43),v,true,.89);
      if(!j.local&&!j.service){
         const a=x+dir*j.co*2.19,b=z+dir*j.si*2.19;
         emit(a,b,.172,2.13,-.16,1.13,0xffffff,252);
         emit(x,z,.192,2.28,-1.985,.684,0xffffff,RoadReal.placard(j.id));
      }
   }else{
      face(u,dir*(j.local?Math.max(1.76,j.span*.251):Math.max(3.02,j.span*.249)),false,j.local?.86:1);
      if(!j.local)emit(x,z,.185,2.66,-1.827,.77,0xffffff,240)
   }
   // Pedestrian heads look along the stripe rather than down the traffic lane.
   const bearing=j.leg?.(ns,dir)?.angle??(j.skew&&!ns?Math.atan(j.slope(dir)):j.angle);
   const walkYaw=j.local?(ns?dir*P*.5:dir>0?P:0)-bearing:(ns?P*.5:0)-j.angle;
   const dx=Math.sin(walkYaw),dz=Math.cos(walkYaw),ax=x+dz*.358,az=z-dx*.358;
   form(o,ax,1.924,az,.533,.782,.277,c,4,walkYaw);
   form(o,ax,2.313,az,.61,.056,.674,c,4,walkYaw);
   form(o,ax,1.211,az,.146,.784,.121,c,4,walkYaw);
   form(o,x,1.212,z,.2,.17,.36,0xffbe4a,4,walkYaw);
   for(const face of [-1,1]){
      const r=.176*face;
      form(o,ax+dx*r,1.924,az+dz*r,.425,.673,.067,0x101e20,4,walkYaw);
      walkers.push({o,j,ns,a:walkYaw,x:ax+dx*(r+.054*face),z:az+dz*(r+.054*face),sa:dx*face,ca:dz*face})
   }
 }
 function dress(){
   if(!groups.length)reset();
   if(poleList.length)return;
   for(let j of groups){
      for(let dir of [-1,1]){
         // Skewed intersections need a wider setback on the outside of the turn.
         for(let axis of [true,false]){
            if(axis&&(j.blank===-dir||j.blank===2)||!axis&&(j.walk||dir>0&&j.eastOnly||dir<0&&j.westOnly))continue;
            let r=j.local?j.wide*.5+2.73:axis?j.service?18.03:19.82:34.85;
            let d=j.span*.5+(j.local?2.89:axis?1.40:2.54);
            const side=axis?-dir:dir;
            if(j.local){
              let best=1e5,u=r,v=d;
              for(let a=0;a<=21;a++)for(let k=0;k<=13;k++){
                 const cost=a*a+k*k;
                 if(cost>=best)continue;
                 const m=r+a*.84,n=d+k*.84,q=pos(j,m*side,n*dir);
                 if(RoadReal.clearLane(q[0],q[1],2.37)){best=cost;u=m;v=n}
              }
              r=u;d=v;
              if(j.id==='street35_1440'&&side>0)d=Math.max(axis?26.04:21.48,d);
              if(j.id==='street27_170'&&axis&&side>0){r+=2.75;d+=2.84}
            }
            pole(j,r*side,d*dir,axis,dir)
         }
      }
   }
 }

 function tick(t){
   clock+=t;
   for(const j of groups){
      const u=(clock+j.shift)%41;
      // Wide side streets need a full walking phase without a centre refuge.
      const a=j.local?j.skew?15.48:13.8:17.4,b=j.local&&j.wide>=26?19.46:22.5;
      j.green=u<a?2:u<a+2.27?1:0;
      j.side=u>=b&&u<35.2?2:u>=35.2&&u<37.6?1:0;
      j.phase=u;j.warn=j.side===2&&u>32.23;
      j.next=j.green===2?a-u:j.green===1?a+2.27-u:41-u
   }
   RoadWalks.update(groups,t)
 }
 function signal(c,t){
   if(!c||c.dead||c.rig||c.response||c.y>2.6||c.y<-1.28)return Infinity;
   const slot=cells.get(cell(c.x,c.z));if(!slot)return Infinity;
   const dx=Math.sin(c.a),dz=-Math.cos(c.a),front=c.def?.d*.5||2.24;
   let best=Infinity;
   for(let j of slot){
      // The plaza arc reaches its own diagonal stop line before joining
      // the southbound lane. Both approaches see the same live signal.
      const f=c.autoFlow;
      if(j.id==='plaza'&&f?.l?.arcStop){
          const gap=f.l.arcStop-f.s-front;
          if(gap>=-.91&&gap<=120&&j.green!==2&&!(j.green===1&&gap<Math.max(2.16,c.sp*.78+c.sp*c.sp/12.8))&&
             j.faces.some(a=>a.ns&&a.isAux&&a.dir===1&&active(a.o)))best=Math.min(best,Math.max(0,gap));
          continue
      }
      const x=c.x-j.x,z=c.z-j.z,k=j.skew&&j.slope(z);
      if(Math.abs(x)>167||Math.abs(z)>167)continue;
      let r=j.align?j.align(x,z,dx,dz):j;
      const u=j.skew?x+z*k:x*r.co+z*r.si,v=j.skew?z/j.skew:z*r.co-x*r.si;
      const ix=j.skew?dx+dz*k:dx*r.co+dz*r.si,iz=j.skew?dz/j.skew:dz*r.co-dx*r.si;
      let vert=Math.abs(iz)>=.842,along=vert?v:u,dir=(vert?iz:ix)>0?1:-1;
      let aligned=vert||Math.abs(ix)>=.842,side=vert?-dir*(j.local?u:c.x-RoadReal.avenueX(c.z)):dir*v;
      const north=j.northInlet;
      if(j.inlet&&(north?z>21.5&&dz<-.27:u>40.24&&dx<-.39)){
         let best2=((north?j.wide:j.span)*.5+1.76)**2;
         for(const w of j.inlet){
            if(w.dx*dx+w.dz*dz>-.757)continue;
            const a=x-w.a,b=z-w.b,k=Math.min(w.len,Math.max(0,a*w.dx+b*w.dz));
            const dist=(a-k*w.dx)**2+(b-k*w.dz)**2;
            if(dist>=best2)continue;
            best2=dist;side=a*w.dz-b*w.dx;dir=-1;vert=!!north;aligned=true;
            if(north){
               r=j.leg(true,1);
               const bar=j.span*.5+6.31+r.pad;
               along=bar+Math.hypot(z-bar,x-side)
            }else along=40.24+Math.hypot(u-40.24,v+side)
         }
      }
      if(!aligned)continue;
      const radius=vert?j.local?j.wide*.5:30.72:j.span*.5;
      if(side>radius+.59||side<-.78)continue;
      if(vert&&j.service&&side<18.32)continue;
      if(!vert&&(j.walk||dir>0&&j.eastOnly||dir<0&&j.westOnly))continue;
      const offset=vert?j.span*.5+(j.local?6.31:9.47):j.local?j.wide*.5+6.31:40.24;
      const gap=-dir*along-offset-front-(r.pad||0);
      if(gap<-.91||gap>120||gap>=best)continue;
      const color=vert?j.green:j.side;
      if(color===2||color===1&&gap<Math.max(2.16,c.sp*.78+c.sp*c.sp/12.8))continue;
      const aux=vert&&!j.local&&side>18.63;
      if(!j.faces.some(f=>f.ns===vert&&f.dir===dir&&f.isAux===aux&&active(f.o)))continue;
      best=Math.max(0,gap)
   }
   if(best!==Infinity)issued++;
   return best
 }
 function stop(c,t){
   const d=signal(c,t);
   if(!(d<92))return false;
   const pace=Math.sqrt(Math.max(0,(d-.56)*6.8));
   if(pace>c.sp+.31)return false;
   c.brake=.27;c.holdLine=true;
   c.sp=Math.max(0,Math.min(c.sp,Math.max(pace,c.sp-6.75*t)));
   if(d<=.67)c.sp=0;
   return true
 }
 // Seven segments share the existing light pass. A blank lamp has no
 // live display, and a wrecked mast takes the display away with it.
 const digits=[63,6,91,79,102,109,125,7,127,111];
 const links=[[0,.289], [.152,.145],[.152,-.145],[0,-.289],[-.152,-.145],[-.152,.145],[0,0]];
 function countdown(h,k){
    const j=h.j,u=j.phase;
    const seconds=Math.ceil(h.ns?j.next:k===2?35.2-u:k===1?37.6-u:u<22.5?22.5-u:63.5-u);
    for(let i=0;i<2;i++){
       const mask=digits[i?seconds%10:Math.floor(seconds/10)];
       for(let s=0;s<7;s++){
          if(!(mask&(1<<s)))continue;
          const [a,b]=links[s],along=(1.759+(i?.235:-.235)+a)*h.scale;
          const u=h.x+h.ca*along,v=h.z-h.sa*along,bar=!(s%3);
          dyn.add(trs(m1,u,h.y+b*h.scale,v,(bar?.278:.084)*h.scale,(bar?.083:.233)*h.scale,.049,h.yaw),C[k],7)
       }
    }
 }
 function draw(){
    if(typeof AutoFlow!=='undefined')AutoFlow.draw?.();
    const p=camera.position,night=uniforms.cycle.value.z;
    last=0;
    for(let i=0;i<heads.length;i++){
       const h=heads[i];
       if(!active(h.o)||Math.abs(p.x-h.x)>191||Math.abs(p.z-h.z)>191)continue;
       const d=(p.x-h.x)**2+(p.z-h.z)**2;
       if(d>191*191||(p.x-h.x)*h.sa+(p.z-h.z)*h.ca<-1.8)continue;
       const k=h.ns?h.j.green:h.j.side;
       if(!h.j.local&&d<103**2)countdown(h,k);
       for(let n=0;n<3;n++){
          if(n!==k&&d>83*83)continue;
          const side=(n-1)*.671*h.scale;
          const a=h.x+h.ca*side,b=h.z-h.sa*side,r=(d>104*104?.628:.432)*h.scale;
          dyn.add(trs(m1,a,h.y,b,r,r,.072,h.yaw),n===k?C[n]:shade[n],n===k?7:4);
          if(n===k){
             last++;
             if(night>.12&&d<105*105)billboard(a+h.sa*.09,h.y,b+h.ca*.09,1.36*h.scale,C[n],.43*night,3)
          }
       }
    }
    for(let p0 of walkers){
       const {o,j,ns,x,z,ca,sa,a}=p0;
       if(!active(o)||Math.abs(x-p.x)>43||Math.abs(z-p.z)>43||(p.x-x)*sa+(p.z-z)*ca<-.15)continue;
       const go=(ns?j.side:j.green)===2,flash=go&&(ns?j.warn:j.next<2.9);
       const color=go?flash?0xffb822:0x40ffa1:0xff3425;
       const block=(u,v,w,h,r=0)=>dyn.add(trs(m1,x+u*ca,1.924+v,z-u*sa,w,h,.032,a,0,r),color,7);
       block(0,.184,.095,.094);block(0,.05,.104,.147,go?-.14:0);
       if(go){
         const ang=Math.sin(clock*9.2)*.69;
         block(-.085,.036,.139,.044,ang);block(.091,.04,.138,.044,-ang);
         block(-.057,-.106,.059,.196,-ang);block(.059,-.106,.06,.193,ang)
       }else{
         block(0,.061,.213,.054);block(-.049,-.121,.065,.191);block(.05,-.121,.065,.191)
       }
    }
 }
 function report(){
   return {crosswalks:RoadWalks.report(),extra:0,added:0,returned:0,active:last,signals:groups.map(j=>[j.x,j.z,j.green,j.side,j.next]),
      poles:poleList.length,alive:heads.reduce((n,h)=>n+(active(h.o)?1:0),0),heads:heads.length,walkers:walkers.length,issued}
 }
 return {reset,lamp,dress,tick,stop,signal,draw,report,pedestrian:RoadWalks.pedestrian}
})();
