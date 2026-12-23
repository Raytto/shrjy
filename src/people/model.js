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
 // A costume is an outfit layer, not a different skeleton. Keep the face,
 // glasses and haircut in the saved style but draw only the plush head.
 const suits=[
   {fur:0xee782e,shade:0x993c25,cream:0xffebc2,lining:0xffb07a,eye:0x382237,pad:0xad483c},
   {fur:0xeae7fa,shade:0xb7a4d6,cream:0xfff9ef,lining:0xfe9bb8,eye:0x48284c,pad:0xed849d},
   {fur:0xf3be7a,shade:0x764134,cream:0xffefd0,lining:0xe79076,eye:0x351e2b,pad:0xb35344}
 ];
 const suit=s=>s.hat>=4&&s.hat<=6&&!s.helmet&&!s.band?suits[s.hat-4]:null;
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
  function mask(s,f,t,opts,p){
   const h=put(f),{fur,shade,cream,lining,eye}=p,fox=s.hat===4,bunny=s.hat===5,dog=s.hat===6;
   const {lod=0,expression='',offset=0,tucked=false}=opts,fine=!lod,far=lod>1;
   const happy=['wave','chat','photo','hi','smile','laugh','dance'].includes(expression);
   const alarm=['panic','shield','down','hurt','punch','attack'].includes(expression);
   const blink=opts.blink||(t+offset)%3.93<.101||expression==='down';
   const twitch=far||tucked?0:sin(t*4.2+offset)*(happy?.086:.037);
   const w=fox?482:bunny?464:474;
   h(0,9,-7,w,421,430,fur,far?1:2);
   if(!far){
     h(0,-96,154,fox?393:348,185,143,cream,2);
     h(0,-93,-204,fox?310:222,117,51,cream,2);
     h(0,-140,-225,142,44,25,s.cap);
     if(dog){
       h(-107,29,192,182,201,61,0xab613c,2,.16);
       h(15,138,202,63,147,35,cream,2,-.16)
     }
   }
   for(const q of sides){
     if(fox){
       // Rotated, nested bevels leave a dark pointed rim from either side.
       const d=tucked?146:216,ear=put(frame(f,q*(tucked?142:153),tucked?188:243,-24,
         tucked?-.43:-.04,q*(-.13+twitch),q*.12));
       ear(0,0,0,d,d,tucked?99:131,shade,1,PI/4);
       if(!far){
         ear(0,-11,35,d*.89,d*.89,92,fur,1,PI/4);
         ear(0,-17,79,d*.59,d*.59,33,lining,1,PI/4);
         if(fine)ear(0,-23,94,d*.32,d*.32,18,cream,1,PI/4);
         h(q*197,-73,25,155,111,273,cream,2,q*.49);
         h(q*189,-23,1,131,83,215,fur,2,q*.28)
       }
     }else if(bunny){
       // Fold the ears over the crown in a cabin, under the normal cap line.
       const ear=put(frame(f,q*100,164,-28,tucked?-1.18:q*.055,
         q*(tucked?-.28:q>0?-.31:-.107)+twitch,q*.08));
       const len=tucked?155:q>0?254:303;
       ear(0,len*.5,0,133,len+35,114,fur,far?1:2);
       if(!far){
         ear(0,len,0,128,104,120,fur,3,0,PI/2);
         ear(0,len*.58,55,79,len*.88,27,lining,2);
         if(fine)ear(0,len,54,78,25,69,lining,3,0,PI/2);
         if(q>0)ear(0,85,2,144,33,125,s.cap);
         h(q*163,-77,58,151,163,258,cream,2,-q*.19)
       }
     }else{
       const ear=put(frame(f,q*205,146,-2,.088,q*(q>0?.27:.16)+twitch,q*.34));
       const c=q<0?shade:0xb76638;
       ear(0,-75,0,133,q>0?253:286,161,c,far?1:2);
       if(!far){
         ear(0,-83,77,82,168,26,lining,2);
         ear(0,-174,41,122,82,113,c,2,q*.16);
         if(fine&&q>0){
           for(const a of sides){
             ear(29+a*29,-57,98,46,50,25,cream);
             ear(29,-57+a*29,98,50,46,25,cream)
           }
           ear(29,-57,114,40,40,22,gold)
         }
         h(q*188,-78,78,106,164,186,cream,2,-q*.17)
       }
     }
     const x=q*(fox?105:bunny?96:101),y=bunny?9:16,z=dog&&q<0?225:212;
     const wink=blink||expression==='laugh'||happy&&q>0&&sin(t*3+offset)>.85;
     h(x,y,z,fox?68:64,wink?13:fox?66:78,far?19:28,eye,far?0:2,q*(wink?.11:fox?.144:0));
     if(fine){
       if(!wink){
         h(x-10,y+15,z+16,20,20,9,0xfaffff);
         h(x+11,y-13,z+16,10,10,7,bunny?0xffb6ca:0xffcc78)
       }
       h(x,alarm?98:84,z+2,61,15,19,dog&&q<0?cream:eye,1,q*(alarm?.36:happy?-.19:fox?.12:-.08));
       h(q*143,-46,224,53,19,12,bunny?0xff9ab0:0xf59878,1,q*.09)
     }
   }
   if(far){h(0,-85,210,233,120,67,cream);h(0,-56,243,60,37,19,bunny?p.pad:eye);return}
   if(fine&&fox){
     // A split ginkgo fan and short stem on the forehead.
     for(const q of sides)h(q*19,159,209,46,48,21,0xffdc58,2,q*-.57);
     h(0,131,216,10,34,15,0xffed90,1,.14)
   }
   const front=bunny?259:dog?302:285,open=alarm||happy||expression==='talk';
   h(0,-87,front-49,dog?212:bunny?155:191,bunny?104:133,98,cream,2);
   h(0,-55,front+6,bunny?45:dog?78:61,bunny?30:43,34,bunny?p.pad:eye,2);
   if(!fine)return;
   h(-10,-46,front+24,14,8,5,0xffebda);
   h(0,-85,front+4,9,26,12,eye);
   for(const q of sides)h(q*23,alarm?-103:-98,front+4,51,12,13,eye,1,q*(alarm?-.24:.24));
   if(open||dog){
     const dy=expression==='talk'?abs(sin(t*10))*16:0;
     h(0,-117,front+4,71,34+dy,15,eye,2);
     if(!alarm)h(0,-131,front+13,44,30+dy,14,0xf56e82,2)
   }else if(bunny)for(const q of sides)h(q*10,-114,front+8,18,23,12,0xffffff)
  }
  function head(s,f,t,opts={}){
   if(s.hat>=4&&s.hat<=6){
     const p=suit(s);
     if(p&&!opts.covered&&!opts.helmet&&(opts.cap??s.hat)===s.hat)return mask(s,f,t,opts,p);
     s={...s,hat:0,hairId:2}
   }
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
     if(cap){
       h(0,248,6,493,163,521,s.cap);
       if(cap===2)h(0,161,0,586,47,603,s.cap);
       else if(cap!==3)h(0,182,238,501,45,272,navy)
     }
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
  function tail(s,pelvis,lod,t,p){
   const {fur,cream}=p,base=s.bag?-181:s.hat===4?-54:-86;
   const tip=put(frame(pelvis,0,base,-144,0,0,s.hat===5?0:-.43+.11*sin(t*3.8)));
   if(s.hat===5){
     tip(0,-8,-89,176,152,168,cream,lod?1:3,0,PI/2);
     if(!lod)tip(0,4,-142,137,91,124,0xfffdff,3,0,PI/2)
   }else if(s.hat===4){
     tip(0,-24,-76,119,111,176,fur,1,0,-.41);
     tip(0,-68,-203,171,151,231,fur,lod?1:2,0,-.11);
     tip(0,-54,-333,137,125,146,cream,lod?1:2,0,.42)
   }else{
     tip(0,-27,-109,105,93,232,fur,1,0,-.31);
     tip(54,-48,-219,154,97,111,p.shade,lod?1:2,0,0,.47);
     tip(121,4,-197,94,129,98,cream,lod?1:2,-.51,.53)
   }
  }
  function hibiscus(b,x,y,k,side,petal){
   // The petals fan out from the chest, clear of the zip and bag straps.
   for(let j=0;j<5;j++){
     const a=j*PI*.4;
     b(x+sin(a)*k*34,y+cos(a)*k*34,side*176,k*42,k*59,12,petal,2,-a)
   }
   b(x,y,side*184,34*k,34*k,13,0xffaf24,2,.785)
  }
  function shirtDetails(s,b,wide,lod){
   const {shirt,coat,trim}=s;
   if(shirt==='workJacket'){
     b(0,186,172,204,508,29,0x2c2b30);
     b(0,410,153,198,59,68,0x23222a);
     for(const q of sides){
       b(q*167,173,158,165,490,58,coat,1,q*.051);
       if(lod>1)continue;
       b(q*94,382,192,101,144,37,tone(coat,.74),1,-q*.56);
       b(q*97,125,196,12,380,11,tone(coat,.51),0,q*.055);
       b(q*174,259,194,120,109,19,tone(coat,.91));
       b(q*174,301,208,124,39,14,tone(coat,1.12));
       if(lod)continue;
       b(q*174,296,219,17,17,7,0xb8ada1,2);
       b(q*188,46,192,104,17,13,tone(coat,.6),1,q*.54);
       b(q*178,-42,183,163,29,18,tone(coat,.82))
     }
     return
   }
   if(shirt==='plain'){
     if(!lod)b(0,412,151,201,42,67,trim);
     return
   }
   if(shirt==='coverall'){
     b(0,244,0,wide+8,48,351,trim);
     b(0,185,174,28,426,22,navy);
     if(lod>1)return;
     b(0,-35,0,wide+4,61,355,steel);
     b(0,-35,186,89,47,18,trim);
     for(const q of sides){
       b(q*86,396,175,101,140,39,tone(coat,.73),1,-q*.68);
       if(!lod){
         b(q*108,141,176,122,109,18,tone(coat,1.17));
         b(q*108,191,188,128,32,13,tone(coat,.79))
       }
     }
     return
   }
   if(shirt==='stripe'){
     for(let j=0;j<4;j+=lod>1?2:1)b(0,57+j*98,0,wide+9,lod>1?72:45,351,trim);
     if(!lod)b(0,413,150,195,49,67,trim);
     return
   }
   if(shirt==='schoolTop'){
     // Match the blue yoke and hem of the Wenmiao balcony students.
     b(0,339,0,wide+9,116,351,trim);
     b(0,-5,0,wide+9,115,361,trim);
     if(lod<2)b(0,211,176,64,413,16,coat);
     if(!lod){
       b(0,435,24,255,88,284,trim);
       b(0,192,185,12,444,10,0x7493b4);
       b(0,367,194,23,44,12,0xdce4eb);
       b(100,337,177,61,61,14,coat,2,.785);
       b(100,337,186,29,29,8,trim,1,.785)
     }
     return
   }
   b(0,185,173,31,409,20,tone(coat,.78));
   if(lod>1)return;
   for(const q of sides)b(q*73,396,174,88,138,38,trim,1,-q*.73);
   if(lod){
     b(90,242,176,85,85,14,trim,2,.785);
     if(!s.bag)b(0,189,-176,153,153,14,trim,2,.785);
     return
   }
   for(let j=0;j<5;j++)b(0,329-j*71,188,17,17,12,trim);
   hibiscus(b,90,242,1,1,trim);
   hibiscus(b,-93,83,.94,1,trim);
   if(!s.bag)hibiscus(b,0,189,1.76,-1,trim)
  }
  function torso(s,f,pelvis=f,lod=0,tucked=false,t=0){
   const b=put(f),hip=put(pelvis),{coat,top,pants,trim}=s;
   const cut=lod?1:2,wide=s.sex?514:535;
   b(0,201,0,wide,545,342,coat,cut);
   hip(0,-98,0,s.sex?461:474,166,323,pants,1);
   b(0,-41,0,s.sex?477:492,69,352,top===1||top===3?tone(coat,.8):navy);
   b(0,426,36,218,126,247,top===1||top===3?s.skin:navy);
   const p=suit(s);
   if(p){
     b(0,450,20,339,131,337,s.cap);
     if(!lod)b(0,368,193,73,75,24,s.hat===5?p.lining:gold,2,.785);
     if(!tucked&&lod<2)tail(s,pelvis,lod,t,p)
   }
   if(s.shirt)return shirtDetails(s,b,wide,lod);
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
   if(s.shirt==='stripe'){
     a(0,-105,0,199,45,253,s.trim);
     a(0,-203,0,199,45,253,s.trim);
     return
   }
   if(s.shirt==='schoolTop'||s.shirt==='plain'||s.shirt==='workJacket')return;
   if(s.shirt==='coverall'){a(0,-113,0,198,47,253,s.trim);return}
   const band=s.top===5?s.coat:s.top===4?tone(s.coat,.75):navy;
   if(s.top!==3)a(0,-235,0,195,52,252,band);
   if(!lod&&s.top!==3&&s.top!==4)a(0,-198,0,192,21,251,s.top===5?navy:s.trim)
  }
  function lower(s,f,lod=0){
   const a=put(f),long=s.top===3||s.top===5;
   if(s.shirt==='schoolTop'){
     a(0,-100,0,173,229,201,s.coat);
     if(lod<2)a(0,-185,0,179,53,208,s.trim);
     return
   }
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
    const p=suit(s);
    if(p){
      a(0,0,0,170,159,188,p.cream,lod?1:2);
      if(!lod){
        a(-q*74,6,52,57,87,76,p.fur);
        a(0,9,94,71,54,11,p.pad);
        for(let j=-1;j<=1;j++)a(j*41,-39+abs(j)*7,94,26,28,11,p.pad)
      }
      return
    }
    a(0,0,0,170,159,188,s.glove?navy:s.skin,lod?1:2);
    if(!lod)a(-q*74,6,52,57,87,76,s.glove?steel:s.skin)
  }
  function thigh(s,f,q,lod=0){
   const a=put(f),{pants,legs}=s;
   a(0,-140,0,legs===1?207:214,343,259,pants,1);
   if(lod>1)return;
   if(s.trousers==='schoolLegs')a(q*104,-143,0,14,333,88,0xf4f8f5);
   else if(s.trousers==='track'){
    for(const j of sides)a(q*106,-150,j*32,14,317,26,white)
   }else if(legs===0){
    a(q*99,-161,0,45,162,175,tone(pants,1.27));
    a(q*114,-114,0,34,54,187,tone(pants,.72));
    if(!lod){
     a(q*133,-116,0,9,22,65,white);
     if(s.trousers==='cargo'){
       a(q*8,-188,129,130,110,23,tone(pants,1.12));
       a(q*8,-140,142,136,37,18,tone(pants,.78))
     }
    }
   }else if(legs===2)a(q*104,-158,0,14,293,37,white);
   else if(legs===3)a(0,-267,0,226,49,264,tone(pants,.71));
   else if(legs===4)a(q*103,-105,0,14,196,25,tone(pants,.75))
  }
  function shin(s,f,q,lod=0){
   const a=put(f),{pants,legs}=s;
   a(0,-133,0,legs===3?151:legs===2?173:195,315,legs===3?179:223,legs===3?s.skin:pants,1);
   if(lod>1)return;
   if(legs===3)a(0,-235,0,165,98,201,white);
   if(s.trousers==='coverall')a(0,-161,0,204,53,231,s.trim);
   else if(s.trousers==='schoolLegs')a(q*98,-134,0,14,301,88,0xf4f8f5);
   else if(s.trousers==='track'){
    for(const j of sides)a(q*87,-108,j*32,14,229,26,white)
   }else if(legs===2)a(q*88,-137,0,14,246,37,white);
   if(legs!==1&&legs!==3)a(0,-249,0,legs===2?187:207,legs===4?84:54,232,tone(pants,legs===4?1.53:legs===0?1.21:.71))
  }
  function shoe(s,f,q,lod=0){
   const a=put(f);
   a(0,-21,48,224,166,350,s.shoe,lod?1:2);
   a(0,-95,54,228,53,366,0xe6e1cc);
   if(lod>1)return;
   if(s.highTops){
    // A higher collar and rubber toe leave the original planted sole intact.
    const canvas=0xfff1d8;
    a(0,73,-8,217,150,247,s.shoe,lod?1:2);
    a(0,133,-8,221,29,251,tone(s.shoe,.76));
    a(0,-25,190,225,107,79,canvas,2);
    if(!lod){
     a(q*109,67,-31,12,74,74,canvas,2);
     a(q*116,67,-31,9,35,35,s.shoe,1,0,.785);
     for(let j=0;j<3;j++)a(0,55+j*32,120,113,13,14,canvas,1,j%2?.1:-.1);
     a(0,37,-131,46,155,12,canvas)
    }
    return
   }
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
  function seated(s,seat,t,{lod=0,yaw=0,nod=0,roll=0,lean=0,wheel=0,driver=false,shock=0,offset=0,belt=1,legs=false,hands=true,recline=0,rightArm=null,speaking=false}={}){
    const breath=sin(t*2.32+offset);
    const chest=frame(seat,0,breath*4-14*shock,shock*31,.051+shock*.12-recline,lean*.11,lean*.08);
    const skull=frame(chest,0,694-recline*85,14+recline*450,nod-.04+breath*.009+recline,roll-lean*.23,yaw);
    torso(s,chest,seat,lod,true);
    head(s,skull,t,{lod,offset,tucked:true,expression:shock>.26?'hurt':speaking?'talk':'',blink:shock>.72});
    if(lod>1)return;
    if(belt){
       const b=put(chest);
       b(15*belt,177,221,49,647,24,ink,1,belt*.674);
       if(!lod)b(57*belt,124,236,59,81,14,steel,1,belt*.674)
    }
    for(const q of sides){
       if(hands&&q===-1&&rightArm)rightArm(chest,s,lod,skull);
       else if(hands){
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
