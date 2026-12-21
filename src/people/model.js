// Neutral +Z forward, lengths in model millimetres. Parent matrices are in game metres.
const BModel=(()=>{
 const {sin,cos,PI,abs,min,max,sqrt}=Math, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 function loft(rings,n=8,power=.41){
  const pos=[],tri=(a,b,c)=>pos.push(...a,...b,...c);
  const cross=rings.map(([y,w,d,z=0])=>Array.from({length:n},(_,k)=>{
    const a=(k+.5)*2*PI/n,F=x=>Math.sign(x)*Math.pow(abs(x)/cos(PI/n),power);
    return [w*.5*F(sin(a)),y,z+d*.5*F(cos(a))]
  }));
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    for(let k=1;k<cross.length;k++){
      const a=cross[k-1],b=cross[k];tri(a[i],a[j],b[j]);tri(a[i],b[j],b[i])
    }
    if(i>0&&i<n-1){const a=cross[0],b=cross.at(-1);tri(a[0],a[j],a[i]);tri(b[0],b[i],b[j])}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(pos.length/3*2),2));g.computeVertexNormals();return g
 }
 const geometry=()=>[new T.BoxGeometry(),loft([[-.5,1,1],[.5,1,1]]),loft([[-.5,.83,.83],[-.39,1,1],[.39,1,1],[.5,.83,.83]],8,.54),loft([[-.5,1,1],[.5,1,1]],12,1)];
 const v=V(),r=new T.Quaternion(),e=new T.Euler(),sz=V(),local=new T.Matrix4(),world=new T.Matrix4(),xAxis=V(),axis=V(),zAxis=V();
 const transform=(m,x,y,z,w,h,d,pitch=0,roll=0,yaw=0)=>{
   if(!pitch&&!roll&&!yaw)return m.makeScale(w*.001,h*.001,d*.001).setPosition(x*.001,y*.001,z*.001);
   return m.compose(v.set(x*.001,y*.001,z*.001),r.setFromEuler(e.set(pitch,yaw,roll,'YXZ')),sz.set(w*.001,h*.001,d*.001))
 };
 const origin=(x,y,z,a=0,p=0,k=1)=>transform(new T.Matrix4(),x,y,z,k*1000,k*1000,k*1000,p,0,a);
 const frame=(f,x=0,y=0,z=0,p=0,u=0,a=0)=>new T.Matrix4().multiplyMatrices(f,transform(local,x,y,z,1000,1000,1000,p,u,a));
 const sides=[-1,1],ink=0x101a29,navy=0x14273c,steel=0x314862,white=0xfff2ca,gold=0xffae22,mint=0x58d9d1;
 const clamp=(v,l=0,h=1)=>min(h,max(l,v));
 const tone=(c,k)=>((clamp((c>>16)*k,0,255)|0)<<16)|((clamp((c>>8&255)*k,0,255)|0)<<8)|(clamp((c&255)*k,0,255)|0);
 const colour=WardrobeB.colour;
 function style(s,extras={}){
   const skin=colour(s,'skin'),hair=colour(s,'dye'),coat=extras.coat??colour(s,'coat'),pants=colour(s,'pants'),shoe=extras.shoe??colour(s,'shoes');
   const trim=[4,7,8,9].includes(s.coat)?navy:white;
   return {...s,skin,hairId:s.hair,hair,coat,pants,shoe,trim,cap:s.cap?colour(s,'cap'):coat,mark:extras.badge||0,job:extras.job??-1,bag:extras.bag||0,glove:!!extras.glove}
 }
 // One sink per view. Instance buffers are shared between all actors.
 function render(emit){
  const put=f=>(x,y,z,w,h,d,c,g=1,roll=0,pitch=0,yaw=0)=>{
    transform(local,x,y,z,w,h,d,pitch,roll,yaw);
    emit(g,world.multiplyMatrices(f,local),c)
  };
  function head(s,f,t,opts={}){
   const {skin,hair,hairId:cut,glasses,sex}=s,{lod=0,helmet=false,expression='',cap=helmet?0:s.hat}=opts;
   const h=put(f),face=s.face,hairTone=tone(hair,1.29),fine=!lod,round=face===5,sharp=face===4;
   const w=(round?451:sharp?410:face===2?419:434)-(sex?9:0);
   const bang=cap||helmet||opts.covered;
   h(0,-2,0,w,round?428:sharp?454:442,422,skin,lod>1?1:2);
   h(0,bang?148:186,-9,w+21,bang?102:157,453,hair,bang||lod?1:2);
   if(lod>1){
     const long=cut===4||cut===5;
     h(0,long?-42:25,-149,w+15,long?408:238,163,hair);
     if(cut===6||cut===7||cut===8)h(0,39,-231,133,cut===7?170:301,143,hair);
     if(cap){h(0,248,6,493,163,521,s.cap);if(cap!==3)h(0,182,238,501,45,272,navy)}
     if(glasses===3)h(0,9,218,378,78,24,navy);
     else for(const q of sides)h(q*99,0,213,56,58,15,ink,0);
     return
   }
   h(0,48,-149,w+11,271,169,hair);
   if(cut===0){
     h(-106,135,193,183,89,65,hair);h(53,141,201,147,75,48,hair,1,-.12)
   }else if(cut===1){
     for(const q of sides)h(q*93,bang?136:176,180,186,bang?91:137,99,hair,2,q*.19);
     if(!bang)h(-56,256,19,287,103,346,hairTone,2,.14);
     if(fine)h(-23,124,208,91,79,59,hairTone,1,.29)
   }else if(cut===2){
     h(0,148,190,356,49,55,hair,1);
     if(!bang)h(0,235,-4,w-43,66,401,hair,2)
   }else if(cut===3){
     for(const q of sides)h(q*107,bang?147:164,178,211,bang?85:122,102,hair,2,-q*.34)
   }else if(cut===4||cut===5){
     h(0,144,186,387,98,78,hair,1);
     if(fine)h(134,119,208,49,45,53,hairTone,1,-.07)
   }else{
     h(-73,149,195,274,85,68,hair,1,.2);
     h(144,142,176,125,103,87,hair,2,-.33);
     if(!bang)h(0,223,-27,395,119,400,hair,2)
   }
   if(cut===4||cut===5){
     const L=cut===5;
     h(0,L?-81:-15,-163,w+61,L?443:321,171,hair,2);
     for(const q of sides){
       h(q*(w*.5-7),L?-36:-12,39,76,L?395:311,262,hair,2,q*(L?.036:-.064));
       if(L&&fine)h(q*219,-167,45,62,196,152,hairTone,2,-q*.11)
     }
     if(fine)for(let i of [0,1])h(167,104+i*26,231,65,12,14,i?white:gold,1,-.22)
   }
   if(cut===6||cut===8){
     for(const q of cut===6?[0]:sides){
       const sx=q*218,y=q?37:114;
       h(sx,y,-204,95,82,139,s.coat,2);
       const knot=put(frame(f,sx,y,-248,-.23+.076*sin(t*4.7),q*.19+.07*sin(t*3.3)));
       knot(0,-127,-27,q?102:164,q?304:318,q?130:154,hair,2);
       if(fine)knot(q*12,-269,-36,q?82:126,87,100,hairTone,2,q*.21)
     }
   }
   if(cut===7){
     h(0,bang?49:249,bang?-258:-122,196,172,179,hair,2);
     h(0,bang?97:210,bang?-224:-109,213,34,169,s.coat)
   }
   if(helmet){
     h(0,224,0,526,199,534,steel,2);
     h(0,183,229,511,52,125,gold)
   }else if(cap){
    const cc=s.cap;
    if(cap===1){
     h(0,256,6,497,171,513,cc,2);h(0,187,4,503,37,516,tone(cc,.86));
     h(0,176,252,495,42,293,navy,1,0,.065);
     if(fine){h(0,344,0,64,25,65,navy,3);h(0,243,-247,229,44,35,navy);h(0,243,-266,88,28,19,white)}
     h(0,260,263,83,83,19,navy,1,.785);h(0,260,276,44,44,12,white,0,.785)
    }else if(cap===2){
     h(0,256,0,479,184,482,cc,2);
     h(0,195,0,501,72,511,navy);h(0,161,0,586,47,603,cc);
     h(0,201,257,114,47,17,white);h(0,201,267,58,14,10,s.coat)
    }else{
     h(0,247,-16,484,213,482,cc,2);h(0,174,0,508,103,501,tone(cc,.83));
     h(-97,173,253,78,54,18,white);h(-97,173,264,49,21,9,navy);
     if(fine)for(let q of sides)h(q*116,273,209,16,77,25,tone(cc,.79),1,q*.13)
    }
   }
   const happy=['wave','chat','photo','hi','smile','laugh','dance'].includes(expression),alarm=['panic','shield','down','hurt','punch','attack'].includes(expression);
   const blink=opts.blink||(t+(opts.offset||0))%3.93<.101||expression==='down';
   const eyeX=[94,96,89,96,93,101][face],eyeY=round?-11:0;
   for(const q of sides){
    if(cut!==4&&cut!==5){
      h(q*(w*.5-11),cut===2?84:58,52,51,cut===2?130:180,183,hair);
      h(q*(w*.5+1),-14,-5,59,111,92,skin);
      if(fine)h(q*(w*.5+29),-12,0,9,56,43,tone(skin,.78))
    }
    if(s.elder&&fine){
       // Salt-and-pepper temples and short smile lines, aligned to the cheek.
       h(q*(w*.5-5),59,101,33,107,125,tone(hair,1.29),1);
       h(q*139,-52,211,44,9,9,tone(skin,.77),1,q*.2);
       h(q*82,-92,211,9,43,8,tone(skin,.8),1,q*.33)
     }
     const E=eyeX*q,smiling=(happy&&(face===1||face===5))||expression==='laugh';
    if(glasses===3){
      h(E,3,227,162,84,42,ink,2);if(fine)h(E-27,9,248,16,56,9,0x6593b9,1,-.49)
    }else{
      const ew=[51,44,41,50,56,55][face],eh=[60,54,64,48,40,65][face];
      if(smiling&&!blink){for(const j of sides)h(E+j*14,eyeY+8,218,35,15,15,ink,1,-j*.56)}
      else {
        h(E,eyeY,211,ew,blink?11:eh,21,ink);
        if(fine&&!blink){
          h(E-8,eyeY+eh*.23,224,14,15,5,0xfff9ef,0);
          if(sex)h(E+q*(ew*.5+5),eyeY+eh*.35,219,24,12,8,ink,1,q*.27)
        }
      }
      if(fine){
       const brow=glasses?78:60;
       h(E,eyeY+brow,219,face===3?87:68,face===3?23:sex?12:15,14,hair,1,q*(alarm?.33:happy?-.1:face===4?.16:face===1?-.08:.08));
       if(face!==3&&face!==4)h(q*124,eyeY-52,211,round?60:44,14,8,(skin&0xff0000)|(((skin>>8&255)*.78|0)<<8)|((skin&255)*.83|0));
       if(face===1)for(const j of sides)h(q*(121+j*16),-47+j*5,219,12,9,6,0x934c37)
      }
      if(glasses){
       const b=glasses===2?0x794233:navy,g=glasses===2?10:16;
       for(const k of sides){
        h(E,eyeY+k*52,241,151,g,21,b);
        h(E+k*69,eyeY,241,g,101,21,b)
       }
       h(q*178,19,136,15,21,237,b,1,0,0,q*-.055)
      }
    }
   }
   if(glasses)h(0,6,240,67,16,19,navy);
   const mouth=tone(0x7f372b,s.skin===0x824632?.72:1);
   if(alarm||expression==='talk'||expression==='laugh'){
     h(0,-94,211,expression==='laugh'?104:74,expression==='talk'?21+25*abs(sin(t*10)):54,16,mouth,1);
     if(fine)h(0,-85,222,56,13,6,white)
   }else{
     const L=face===2?62:79;
     h(0,-101,211,L,16,15,mouth);
     if(happy||face!==4)for(const q of sides)h(q*(L/2+5),-93,211,happy?35:24,14,15,mouth,1,q*(happy?.68:.56));
     if(face===3&&fine)h(0,-135,209,88,22,11,hair)
   }
  }
  function torso(s,f,pelvis=f,lod=0){
   const b=put(f),hip=put(pelvis),{coat,top,pants,trim}=s;
   const cut=lod?1:2,wide=s.sex?514:535;
   b(0,201,0,wide,545,342,coat,cut);
   hip(0,-98,0,s.sex?461:474,166,323,pants,1);
   b(0,-41,0,s.sex?477:492,69,352,top===1||top===3?tone(coat,.8):navy);
   b(0,426,36,218,126,247,top===1||top===3?s.skin:navy);
   if(lod>1){if(top!==1)b(0,191,172,32,401,21,trim);return}
   if(top!==1&&top!==3&&top!==5){
    b(0,-39,180,106,57,20,steel);b(0,-39,193,63,29,11,white)
   }
   if(top===0||top===5||top===6){
    b(0,175,172,29,372,17,navy);b(0,179,183,9,356,7,0xffdc87,0);
    b(0,316,192,27,46,11,white);
    if(top===5){
     b(0,8,2,488,42,353,trim);b(-119,271,181,85,88,28,trim,1,.785);
     b(-118,273,199,35,36,11,coat,1,.785)
    }
    if(top===6)for(const q of sides){
     b(q*158,192,179,43,408,27,trim);
     b(q*134,145,185,231,42,27,trim);
     if(!lod)b(q*134,145,201,224,21,13,0xc6dcdf)
    }
    for(const q of sides)b(q*85,390,164,61,186,36,top===0?white:navy,1,-q*.74)
   }else if(top===1){
    b(0,413,150,195,49,67,tone(coat,.68));
    b(0,239,177,119,119,17,trim,1,.785);
    b(0,239,188,70,70,12,coat,1,.785)
   }else if(top===2||top===4){
    const uniform=top===4;
    b(0,uniform?190:332,175,33,uniform?398:145,24,uniform?tone(coat,.79):trim);
    for(const q of sides)b(q*67,397,176,87,135,38,trim,1,-q*.73);
    if(!lod)for(let j=0;j<(uniform?5:2);j++)b(0,329-j*71,193,17,17,12,navy);
    b(-124,228,173,124,112,21,tone(coat,.83));
    b(-124,275,186,121,21,14,trim)
   }else if(top===3){
    b(0,355,-142,421,232,196,tone(coat,.75),2);
    b(0,447,-126,405,121,216,coat,2);
    b(0,77,172,309,135,43,tone(coat,.84),2);
    for(const q of sides){
     b(q*104,403,123,174,110,145,tone(coat,.76),2,-q*.41);
     b(q*64,298,194,19,204,18,white,1,q*.07);b(q*71,195,198,28,41,23,navy)
    }
   }
  }
  function backpack(s,f,lod=0){
   const b=put(f),t=s.bag===1?steel:s.bag||steel;
   b(0,210,-221,420,s.large?534:458,195,navy,lod?1:2);
   b(0,242,-313,362,292,91,t);
   if(lod>1)return;
   b(0,239,-354,298,210,25,navy);
   b(0,63,-328,362,132,113,t);
   b(0,90,-387,264,19,13,white);
   b(0,241,-379,68,68,23,white,1,.785);
   if(s.large)b(0,433,-298,417,115,154,t,2);
   for(const q of sides){
    b(q*78,213,-376,37,159,20,gold,1,-q*.762);
    b(q*220,140,-214,64,224,153,t);
    b(q*220,217,-216,70,43,161,gold);
    b(q*177,203,171,65,451,43,navy,1,-q*.071);
    b(q*177,235,198,43,347,13,white,1,-q*.071);
    if(!lod){
     b(q*173,145,208,76,65,22,steel);
     b(q*173,145,222,49,24,11,gold);
     b(q*172,38,198,46,67,17,steel);
     b(q*186,440,0,63,43,334,navy);
     b(q*181,451,0,45,32,285,white)
    }
   }
  }
  function upper(s,f,lod=0){
   const a=put(f),base=s.top===5?s.trim:s.coat;
   a(0,-113,0,s.sex?182:191,319,245,base,lod?1:2);
   if(lod>1)return;
   const band=s.top===5?s.coat:s.top===4?tone(s.coat,.75):navy;
   if(s.top!==3)a(0,-235,0,195,52,252,band);
   if(!lod&&s.top!==3&&s.top!==4)a(0,-198,0,192,21,251,s.top===5?navy:s.trim)
  }
  function lower(s,f,lod=0){
   const a=put(f),long=s.top===3||s.top===5;
   a(0,-100,0,long?173:153,229,long?201:184,long?(s.top===5?s.trim:s.coat):s.skin,1);
   if(lod>1)return;
   if(s.top===4)a(0,-33,0,173,69,192,tone(s.coat,.9));
   if(s.glove||long){
     a(0,-185,0,179,49,207,s.glove?steel:tone(s.coat,.75));
     if(!lod)a(0,-172,0,181,16,209,s.glove?gold:s.trim)
   }
  }
  function palm(s,f,q,lod=0){
    const a=put(f);
    a(0,0,0,170,159,188,s.glove?navy:s.skin,lod?1:2);
    if(!lod)a(-q*74,6,52,57,87,76,s.glove?steel:s.skin)
  }
  function thigh(s,f,q,lod=0){
   const a=put(f),{pants,legs}=s;
   a(0,-140,0,legs===1?207:214,343,259,pants,1);
   if(lod>1)return;
   if(legs===0){
    a(q*99,-161,0,45,162,175,tone(pants,1.27));
    a(q*114,-114,0,34,54,187,tone(pants,.72));
    if(!lod)a(q*133,-116,0,9,22,65,white)
   }else if(legs===2)a(q*104,-158,0,14,293,37,white);
   else if(legs===3)a(0,-267,0,226,49,264,tone(pants,.71));
   else if(legs===4)a(q*103,-105,0,14,196,25,tone(pants,.75))
  }
  function shin(s,f,q,lod=0){
   const a=put(f),{pants,legs}=s;
   a(0,-133,0,legs===3?151:legs===2?173:195,315,legs===3?179:223,legs===3?s.skin:pants,1);
   if(lod>1)return;
   if(legs===3)a(0,-235,0,165,98,201,white);
   if(legs===2)a(q*88,-137,0,14,246,37,white);
   if(legs!==1&&legs!==3)a(0,-249,0,legs===2?187:207,legs===4?84:54,232,tone(pants,legs===4?1.53:legs===0?1.21:.71))
  }
  function shoe(s,f,q,lod=0){
   const a=put(f);
   a(0,-21,48,224,166,350,s.shoe,lod?1:2);
   a(0,-95,54,228,53,366,0xe6e1cc);
   if(lod>1)return;
   a(0,-54,57,229,30,360,tone(s.shoe,1.24));
   if(!lod){
    a(0,-18,-117,92,57,24,s.glove?gold:s.trim);
    a(q*106,-16,26,20,39,118,s.glove?gold:s.trim,1,0,-.33)
   }
  }
  // Build segment frames from the actual IK endpoints. +X stays across
  // the body; stretching is confined to the segment (not its contact).
  const bind=new T.Matrix4(),segFrame=new T.Matrix4(),wrist=new T.Matrix4();
  function segment(parent,a,b,length,yaw=0){
    axis.subVectors(a,b);
    const len=axis.length();
    if(len<.00001)axis.set(0,1,0);else axis.multiplyScalar(1/len);
    xAxis.set(cos(yaw),0,-sin(yaw));xAxis.addScaledVector(axis,-xAxis.dot(axis));
    if(xAxis.lengthSq()<.0001)xAxis.set(-sin(yaw),0,-cos(yaw));
    xAxis.normalize();zAxis.crossVectors(xAxis,axis);
    bind.makeBasis(xAxis,axis,zAxis).scale(sz.set(1,max(.14,len/length),1)).setPosition(a);
    return parent?segFrame.multiplyMatrices(parent,bind):segFrame.copy(bind)
  }
  function arm(s,f,q,a,b,c,lod=0,hand=true,yaw=0){
    upper(s,segment(f,a,b,.263,yaw),lod);
    lower(s,segment(f,b,c,.25,yaw),lod);
    if(hand){local.makeTranslation(c.x,c.y,c.z);palm(s,f?wrist.multiplyMatrices(f,local):local.clone(),q,lod)}
  }
  function leg(s,f,q,a,b,c,shoeFrame,lod=0,yaw=0){
    thigh(s,segment(f,a,b,.306,yaw),q,lod);
    shin(s,segment(f,b,c,.275,yaw),q,lod);
    shoe(s,shoeFrame,q,lod)
  }
  const inv=new T.Matrix4();
  // A seat origin is the belt. The wheel remains in seat space so body
  // roll and head recoil cannot pull the palms off the rim.
  function seated(s,seat,t,{lod=0,yaw=0,nod=0,roll=0,lean=0,wheel=0,driver=false,shock=0,offset=0,belt=1,legs=false,hands=true,recline=0}={}){
    const breath=sin(t*2.32+offset);
    const chest=frame(seat,0,breath*4-14*shock,shock*31,.051+shock*.12-recline,lean*.11,lean*.08);
    const skull=frame(chest,0,694-recline*85,14+recline*450,nod-.04+breath*.009+recline,roll-lean*.23,yaw);
    torso(s,chest,seat,lod);
    head(s,skull,t,{lod,offset,expression:shock>.26?'hurt':'',blink:shock>.72});
    if(lod>1)return;
    if(belt){
       const b=put(chest);
       b(15*belt,177,221,49,647,24,ink,1,belt*.674);
       if(!lod)b(57*belt,124,236,59,81,14,steel,1,belt*.674)
    }
    for(const q of sides){
       if(hands){
         const p=V(q*.351,.358,0).applyMatrix4(chest).applyMatrix4(inv.copy(seat).invert());
         const r=-q*.155*sin(wheel)+.054*cos(wheel);
         const hand=driver?V((.155*q*cos(wheel)+.054*sin(wheel))/.72,.204+r*.971/.72,.54-.239*r/.72):
              V(.218*q,.057+.13*shock,.369-.095*shock);
         const mid=V(q*.361,p.y*.27+hand.y*.29-.077,.21-.06*shock);
         arm(s,seat,q,p,mid,hand,lod)
       }
       if(legs){
         const ankle=V(q*.14,-.476,.416);
         leg(s,seat,q,V(q*.129,-.102,0),V(q*.14,-.115,.31),ankle,frame(seat,q*140,-476,416),lod)
       }
    }
  }
  return {put,head,torso,backpack,seated,upper,lower,palm,thigh,shin,shoe,arm,leg,segment}
 }
 return {geometry,origin,frame,render,style,clamp,tone}
})();
