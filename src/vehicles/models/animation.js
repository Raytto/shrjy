 function pose(c){
    return trs(root,c.x,Tyres.bodyY(c),c.z,1,1,1,-c.a,c.pitch||0,c.roll||0)
 }
 function body(x,y,z,w,h,d,c,t=5,a=0,p=0,r=0,B=dyn){
    model(root,x,y,z,w,h,d,c,t,a,p,r,B)
 }
 function tint(c,k){
   return (((c>>16)*k&255)<<16)|(((c>>8&255)*k&255)<<8)|((c&255)*k&255)
 }
 
 function wheelAt(c,s,side,k,frac,level,id,hp){
   const sx=side*s.track*.5,z=k*s.axle*.5,ty=s.tyre,r=s.r;
   const off=c.susp?mix(c.susp[side<0?0:1]||0,c.susp[side<0?2:3]||0,frac):0;
   const patch=c===vehicle&&c.wheels?.[(k<0?0:2)+(side>0?1:0)];
   const turn=(k<0?(patch?-patch.turn:c.turn||0):0)*(id===10?(k<-.5?1:.53):1),sp=patch?patch.phase:(c.tyrePhase??-(c.trip||0)/r);
   const spin=level===0?Tyres.wheelPhase(c,k<0,sp):0;
   aux.multiplyMatrices(root,trs(tmp,sx,r,z,1,1,1,turn,spin));
   aux.elements[13]+=off;
   model(aux,0,0,0,r*2,ty,r*2,0x828894,58,0,0,HPI,wheel);
   if(level===2)return;
   const racing=id===5||id===6,expo=side*(ty*.5+.012);
   const m=r*(id===4||id===10?1.017:racing?1.51:1.22),hub=racing?(id===5?0x2a3142:0x668395):id===10?0x3b5343:steel;
   model(aux,expo,0,0,m,.053,m,hub,5,0,0,HPI,wheel);
   if(level)return;
   model(aux,expo+side*.032,0,0,m*.418,.067,m*.418,id===4?gold:racing?0xb2c4da:ink,5,0,0,HPI,wheel);
   const trim=id===10?0x899373:hp<.3?0x6e6e62:racing?0xd4dfec:0x96aab8;
   const count=racing?4:3;
   for(let i=0;i<count;i++){
    model(aux,expo+side*.04,0,0,.033,racing?.042:.067,m*.926,trim,5,0,i*PI/count)
   }
   if(id===4){
     for(let i=0;i<4;i++){
       const a=i*PI*.5;
       model(aux,side*.062,sin(a)*(r-.004),cos(a)*(r-.004),ty*.693,.141,.043,rubber,4,0,-a)
     }
   }
   if((id===4||id===10)&&off<-.046)body(side*s.track*.391,.654+off*.5,z,.098,.369-off,.122,amber)
 }
 function trackAt(c,s,side,level,id,hp){
    const R=s.r,w=s.tyre,L=s.axle,x=s.track*side*.5,dy=side<0?0:1;
    const front=c.susp?.[dy]||0,rear=c.susp?.[dy+2]||0;
    const distance=c.freeWheelPhase!=null?-c.freeWheelPhase*R:
      c.trackTravel?c.trackTravel[dy]:c===vehicle&&c.wheels?-c.wheels[dy].phase*R:
      id===11?0:(c.trip||0)+side*.83*(c.a||0);
    const dz=atan2(front-rear,L);
    tread.multiplyMatrices(root,trs(tmp,x,R,0,1,1,1,0,dz));
    tread.elements[13]+=(front+rear)*.5;
    model(tread,0,0,0,w,2*R,L,0x7b8d9b,58);
    for(let j=0;j<=1;j++){
      const z=L*(j-.5);
      model(tread,0,0,z,2*R,w,R*2,0x71818d,58,0,0,HPI,wheel)
    }
    if(level===2)return;
    model(tread,(w*.5+.004)*side,0,0,.051,R*1.242,L-.44,ink,4);
    const n=id===9?5:6;
    for(let j=0;j<n;j++){
      const z=L*(j/(n-1)-.5),rad=j===0||j+1===n?R*1.37:R*1.153;
      model(tread,(w*.5+.013)*side,0,z,rad,.08,rad,hp<.26?0x5c534b:steel,5,0,0,HPI,wheel);
      if(!level){
        model(tread,(w*.5+.071)*side,0,z,rad*.553,.053,rad*.553,id===9?0x815e28:0x252f3d,4,0,0,HPI,wheel);
        model(tread,(w*.5+.108)*side,0,z,.041,.063,rad*.38,id===9?gold:silver,5,0,-distance/R)
      }
    }
    if(level&&id!==11)return;
    const loop=L*2+TAU*R,num=id===9?20:26,gap=loop/num;
    const start=((distance%gap)+gap)%gap;
    for(let j=0;j<num;j++){
      // Two ochre master links per belt follow their actual pitch even
      // in reverse. Keep just these two moving cleats at medium distance.
      const master=id===11&&(j-floor(distance/gap))%13===0;
      if(level&&!master)continue;
      const t=start+j*gap;let theta=0,y=R,z=L*.5-t;
      if(t>=L&&t<L+PI*R){theta=(t-L)/R;y=cos(theta)*R;z=-L*.5-sin(theta)*R}
      else if(t>=L+PI*R&&t<2*L+PI*R){theta=PI;z=t-1.5*L-PI*R;y=-R}
      else if(t>=2*L+PI*R){theta=PI+(t-2*L-PI*R)/R;z=L*.5-sin(theta)*R;y=cos(theta)*R}
      model(tread,0,y,z,w+(master?.096:.044),master?.072:.043,gap*(id===11?.73:.504),master?0xecad58:0x394957,4,0,-theta)
    }
 }
 function rider(c,id,level){
   if(level===2||id===11||id===10)return;
   const hero=c===vehicle;
   if(!(hero||c.driver||c.passenger||c.motorPeople))return;
   const baseY=id===14?1.858:id===13?1.53:id===12?.836:id===8?1.783:id===9?1.984:id===4?1.329:id===7?1.304:.676;
   const baseZ=id===14?-2.568:id===13?-1.595:id===8?-3.211:id===9?-.799:id===4?-.101:-.167;
   for(let s of both){
      const a=c.motorPeople?c.motorPeople[s<0?0:1]:s===1?c.passenger:hero?player:c.driver;
      if(!a||id===9&&s===1)continue;
      const x=(id===14?.702:id===13?.507:id===9?.575:id===8?.731:.441)*s;
      People.chair(a,root,x,baseY,baseZ,{driver:s<0,lod:level?2:0,lean:c.turn||0,
        wheel:1.83*(c.turn||0),yaw:.46*(c.turn||0),belt:-s})
   }
 }
 function busDoors(c,detail,hp){
   const f=clamp((c.door||0)/1.42);
   for(let j=0;j<2;j++){
     const z=j===0?-3.351:.385;
     for(let s of both){
       const t=z+s*(.303+f*.495);
       body(1.248+.036*f,1.494,t,.111,2.086,.589,coal);
       body(1.313+.036*f,1.539,t,.038,1.689,.442,glass,6);
       if(!detail){
         body(1.332+.036*f,1.51,t,.046,.09,.548,0x809891);
         body(1.344+.036*f,1.18,t+s*.137,.026,.479,.036,amber)
       }
     }
     if(f>.12)body(1.25,.412,z,.153,.117,1.097,amber)
   }
   if(!detail&&hp>.3){
     for(let j=0;j<3;j++)body(1.253,2.659,.31+j*.137,.069,.108,.099,j===0&&f>.11?amber:0x78f2ab,7)
   }
 }
 function door(c,id,color,level){
   if(!c.door||level>0||id===8||id===9||id===11)return;
   if(id===13||id===14){
     const a=clamp(c.door/1.51)*1.18,fire=id===14;
     const x=(fire?-1.239:-1.062)-.531*sin(a),z=(fire?-3.212:-2.183)+.531*cos(a),y=fire?1.169:.962;
     body(x,y,z,.115,.519,1.054,color,5,-a);
     body(x,y+.683,z,.117,.825,1.046,glass,6,-a);
     body(x-.067*cos(a),y,z-.067*sin(a),.024,.106,.999,spec[id].accent,5,-a);
     return
   }
   const a=clamp(c.door/1.51)*1.173,y=id===10?1.571:id===4||id===7?.929:.671;
   const width=id===10?1.22:.964;
   body(-width-sin(a)*.537,y,-.796+cos(a)*.537,.13,id===10?.743:.429,1.074,color,5,-a);
   body(-width-sin(a)*.537,y+.319,-.796+cos(a)*.537,.082,.212,1.049,ink,5,-a)
 }
 const armX=.527,hinge=1.759,startZ=-.581,beam=2.218,elbow=1.79;
 function armPose(c,paint,level,draw){
   const f=clamp(c.boom||0),a=1.055-.882*f,b=-1.271+.193*f,ba=.663-.867*f;
   const jY=hinge+sin(a)*beam,jZ=startZ-cos(a)*beam;
   const y=jY+sin(b)*elbow,z=jZ-cos(b)*elbow;
   if(!draw)return V(armX,y-.598*cos(ba)-.275*sin(ba),z-.598*sin(ba)+.275*cos(ba)).applyMatrix4(root);
   for(let i=0;i<2;i++){
     const Y=i===0?hinge:jY,Z=i===0?startZ:jZ,theta=i===0?a:b,L=i===0?beam:elbow;
     aux.multiplyMatrices(root,trs(tmp,armX,Y,Z,1,1,1,0,theta));
     model(aux,0,0,-L/2,i?.311:.387,i?.342:.421,L+.164,paint,5);
     model(aux,0,0,0,.498,.536,.498,ink,4,0,0,HPI,wheel);
     if(level!==2){
       model(aux,0,0,0,.271,.601,.271,silver,5,0,0,HPI,wheel);
       model(aux,0,.247,-L*.313,.178,.165,L*.578,steel,5,0,.071);
       model(aux,0,.255,-L*.683,.091,.091,L*.37,silver,5,0,-.187);
       if(!i)model(aux,.196,0,-L*.558,.053,.204,.581,0xffffff,45);
     }
   }
   aux.multiplyMatrices(root,trs(tmp,armX,y,z,1,1,1,0,ba));
   model(aux,0,-.332,-.226,.974,.711,.193,steel,4,0,.282);
   model(aux,0,-.541,.048,.961,.177,.556,ink,4);
   if(level!==2)for(let s of both){
      model(aux,s*.464,-.345,.007,.103,.507,.422,steel,5,0,-.321);
      model(aux,s*.336,-.584,.289,.141,.112,.223,silver,5)
   }
   if(!level){
      model(aux,0,-.584,.291,.14,.112,.227,silver,5);
      model(aux,0,.036,0,.258,.664,.258,coal,5,0,0,HPI,wheel)
   }
 }
 function tip(c){pose(c);return armPose(c,0,0,false)}
 // Fire-engine water monitor. Its pivot follows the tilted cab. The aim is in world space,
 // in exactly the same convention as forward(yaw,pitch), including on a mountainside.
 const swivelPoint=V(),monitor=M(),mouth=.798;
 function anchor(out){return out.set(0,3.561,-2.127).applyMatrix4(root)}
 function pivot(c,out=V()){pose(c);return anchor(out)}
 function aimPose(c){
    const v=anchor(swivelPoint);
    return trs(monitor,v.x,v.y,v.z,1,1,1,-(c.jetYaw??c.a),c.jetPitch??.094)
 }
 function nozzle(c,out=V()){
    pose(c);
    return out.set(0,0,-mouth).applyMatrix4(aimPose(c))
 }
 function sprayHead(c,level,paint){
    const m=aimPose(c),rate=clamp(c.spray||0);
    model(m,0,0,0,.428,.455,.428,paint,5,0,0,HPI,wheel);
    model(m,0,0,-.349,.205,.619,.205,silver,5,0,HPI,0,wheel);
    model(m,0,0,-.701,.275,.194,.275,ink,5,0,HPI,0,wheel);
    if(level===2)return;
    model(m,0,0,-.483,.253,.126,.253,amber,5,0,HPI,0,wheel);
    model(m,0,0,-.78,.24,.036,.24,steel,5,0,HPI,0,wheel);
    model(m,0,0,-.791,.153,.014,.153,rate>.001?cyan:coal,rate>.001?7:5,0,HPI,0,wheel);
    if(!level){
      for(let side of both){
       model(m,side*.249,0,0,.252,.049,.252,steel,5,0,0,HPI,wheel);
       model(m,side*.284,0,0,.124,.045,.124,rate>.001?cyan:amber,7,0,0,HPI,wheel)
      }
      // A short illuminated water core blends into the external particle stream.
      if(rate>.001)model(m,0,0,-mouth-rate*.088,.088+.05*rate,.176*rate,.088+.05*rate,0xaff7fc,7,0,HPI,0,wheel)
    }
 }
 function flash(c,id,level,hp){
    const f=clamp(c.action||0);
    if(id===10){
     for(let s of both){
       const on=hp>.22&&(f>.12||(floor(sim*3.7)+s*.5+.5)%2===0);
       body(s*.58,2.473,-1.236,.474,.179,.318,on?s<0?0x5be4f2:0xff913f:s<0?0x156e7c:0xa14821,on?7:5)
     }
    }else if(id===11){
     const pulse=.5+.5*sin(sim*3.718);
     body(0,1.977,-1.497-f*.13,.494+f*.231,.11+f*.063,.494+f*.231,hp<.24?amber:cyan,7,0,HPI,0,wheel);
     if(level!==2){
        for(let j=0;j<7;j++){
          const a=j*TAU/7+sim*.276+f*.31;
          body(.476*sin(a),1.977+.476*cos(a),-1.404,.236,.115,.136,hp<.24?gold:j%2===0?cyan:white,7,0,0,-a)
        }
        body(0,1.977,-1.566-f*.214,.206+pulse*.048,.043,.206+pulse*.048,white,7,0,HPI,0,wheel);
        for(let s of both)body(s*.758,2.211,.426,.093,.112,.736+f*.51,f>.1?white:cyan,7)
     }
    }else if(id===5&&f>.15)for(let s of both)body(s*.657,.425,2.409+f*.155,.096,.091,.412*f,amber,7)
 }
 function scars(c,s,id,hp,l){
   if(hp>.77||l===2)return;
   const depth=hp<.29?3:hp<.53?2:1;
   const x=s.smokeX,y=s.smokeY,z=s.smokeZ;
   body(x,y,z,.388+depth*.103,.049+depth*.054,.61,0x352c2e,52,.341,.095,-.087);
   if(l||depth<2)return;
   const half=id===14?1.326:id===13?1.12:id===12?1.008:id===8?1.236:id===9?1.237:id===10?1.268:id===11?1.51:id===4?.973:1.039;
   const base=id===14?1.867:id===13?.948:id===12?.716:id===8?1.194:id===9?1.577:id===10?1.49:id===11?1.036:id===4?.994:id===7?.917:.618;
   const mid=id===9?.861:.101;
   for(let sd of both)for(let i=0;i<depth;i++){
     body(sd*half,base-.044*i,mid-.326+i*.224,.123,.062+i*.026,.343,0x23232b,4,0,.368-i*.284);
   }
   if(depth===3){
     body(x*.81,y+.134,z-.063,.412,.13,.859,0x493833,4,.053,.18,.31);
     body(x*.87,y+.29,z+.089,.071,.047,.309,amber,7,.155);
     body(-half,base-.21,mid,.143,.379,.763,0x534044,4,-.395,.203,.194)
   }
 }
