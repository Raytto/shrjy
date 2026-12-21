// Original ground-brush paths in a 10×10 grid; steps stay in the world,
// including when bilingual HUD copy changes. Only the exposed 不 dries fast.
{
 const {setup,host,disk,oval,arm,hand,talk,rain}=ParkBits;
 const strokes=[
   ['402304','415394','4354','1575','7539'],
   ['1181','0494','41463309','46577899'],
   ['0181','513407','4449','648597'],
   ['0343','434928','211709','6393','6369','9399','6999'],
   ['0131','0434','2128','0837','4245','515548','6191','6494','7178','5989']
 ];
 const glyphs=strokes.map((raw,index)=>raw.flatMap((path,stroke)=>{
   const segments=[];
   for(let i=0;i+3<path.length;i+=2){
     const a=Number(path[i]),b=Number(path[i+1]),x=Number(path[i+2]),z=Number(path[i+3]);
     segments.push({x:(index-2)*.652+(a+x-9)*.028,z:(b+z-9)*.037,
       a:atan2((x-a)*.056,(z-b)*.074),l:hypot((x-a)*.056,(z-b)*.074)+.028,stroke})
   }
   return segments
 }));
 function under(n,q){
   const y=sunlight.y;
   if(y<.19||abs(n.y-q.y)>.24)return false;
   const dx=n.x-q.x,dz=n.z-q.z;
   const t=clamp((dx*sunlight.x+dz*sunlight.z)/max(.001,1-y*y),0,1.81/y);
   return dx*dx+dz*dz>.34**2&&(dx-t*sunlight.x)**2+(dz-t*sunlight.z)**2<.29**2
 }
 function trace(q){
   const n=q.person;
   n.playArms=(s,m,b,style,lod)=>s===1&&arm(s,m,b,style,lod,.305,.063,.337,.084);
   n.playPitch=.44;
 }
 function brush(q,h,target,raised){
   const [x,y,z]=h;
   const tip=[...target];
   const grip=[x+.22*(x-tip[0]),y+.18,z+.22*(z-tip[2])];
   const ferrule=[mix(x,tip[0],.79),mix(y,tip[1],.79),mix(z,tip[2],.79)];
   rod(q,grip,ferrule,.042,0xb97236);
   rod(q,ferrule,tip,.061,0xeff4e5);
   const v=.047+(raised?.013:0);
   oval(q,tip[0],tip[1]+.01,tip[2],.077,v,.092,0x324350)
 }
 function lend(s,m,body,style,lod){return s===-1&&arm(s,m,body,style,lod,-.295,.079,.396,.074)}
 function willing(q){
   const h=q.helper;
   return !h.streetDown&&!h.dead&&!h.captured&&!h.playAway&&!q.person.streetDown
 }
 // First time a sunny stroke fades, a commuter walks past it and
 // backs up two short steps. All relief still comes from his actual
 // shadow. Painting or asking directly takes precedence over his demo.
 function shadeHelper(q,dt,d,personal){
   const h=q.helper;
   if(!willing(q)){q.relay=q.demo=0;return}
   if(q.relay>0)q.relay=max(0,q.relay-dt);
   const horizontal=max(.001,hypot(sunlight.x,sunlight.z));
   const reach=min(.825/horizontal,1.52/max(.1,sunlight.y));
   const passive=!q.relay&&!q.marked&&!personal&&d<7.2&&q.direct&&reach*horizontal>.36;
   if(!passive)q.demo=0;
   else if(!q.demo&&q.ink<.76&&q.ink>.49&&sim>=q.demoAfter){
     q.demo=1;q.demoAfter=sim+27;
     // Cross towards the side opposite the commuter's first position.
     q.side=2.05*sunlight.z-.42*sunlight.x>0?-1:1
   }
   const cover=q.relay>0||q.demo,side=q.demo===1?q.side*.65/horizontal:0;
   // In the low western sun his usual spot would shade the word for
   // the entire afternoon. Wait another pace back until the sun shifts.
   const dx=(cover?q.x+sunlight.x*reach+sunlight.z*side:q.idle.x)-h.x;
   const dz=(cover?q.z+sunlight.z*reach-sunlight.x*side:q.idle.z-(under(q.idle,q)?.83:0))-h.z;
   const distance=hypot(dx,dz),retreat=q.demo===2;
   const speed=retreat?1.11:2.46;
   h.speed=min(speed,distance/max(dt,.001));
   if(distance>.025){
     const k=min(1,speed*dt/distance);
     h.x+=dx*k;h.z+=dz*k;h.step+=dt*(retreat?-10:7);
     h.a=retreat?atan2(-dx,-dz):atan2(dx,dz)
   }else{
     h.a=atan2(q.x-h.x,q.z-h.z);
     if(q.demo===1)q.demo=2;
     else if(q.demo===2){q.demo=3;q.demoEnd=sim+.58}
     else if(q.demo===3&&sim>=q.demoEnd)q.demo=0
   }
   h.playPitch=cover?.54:.29
 }
 setup('ink',67.36,-2463.22,{
   y:.06,r:2.91,reserve:3.7,title:['今天不加班','No overtime today'],
   init(q){
     const n=host(q,1.84,-.66,-.84,58124,0xe5eee0);
     n.streetLook='practice';n.hair=0xc3c1ba;trace(q);
     q.helper=npc(q,-2.05,-.42,.94,60418,0x39929a,1);
     q.idle={x:q.helper.x,y:q.helper.y,z:q.helper.z};
     Object.assign(q,{ink:1,bleed:0,shade:false,relay:0,wet:0,direct:false,sweep:0,
       check:-1,gone:false,pause:0,pass:false,borrow:0,marked:false,demo:0,demoAfter:0,demoEnd:0,side:0})
   },
   near(q){
     if(q.person.streetDown)return null;
     const hint=window.parkLanguage.en?(q.ink<.06?'“Overtime today” · NO faded':q.shade?'The shadow keeps “NO” damp':'“No overtime today”'):
       q.ink<.06?'今天　加班':q.shade?'影子正好盖住了“不”':q.direct?'脚站字外面，用影子遮住“不”':'今天不加班';
     return {e:['蘸水补“不”','Paint “NO”'],f:!willing(q)?null:q.relay>0?['我来挡','Take over']:['请他接班','Ask for shade'],hint}
   },
   act(q,k){
     focus(q,-.657);q.demo=0;
     if(k==='f'){
       q.relay=q.relay?0:9;
       if(q.relay)say(q,q.helper,['我就站一哈，站会儿算不算加班？','Does standing here count as overtime?']);
       else talk(q,['交接得巴适，走，吃饭！','Good handoff. Dinner time!']);
       return
     }
     q.sweep=0;q.marked=true;q.motion=.71;q.ink=min(1,q.ink+.26);q.wet=.55;q.borrow=1.1;q.gone=false;
     sfx('splash',.105,q)
   },
   pose(q){return q.borrow>0?lend:null},
   update(q,dt,p){
     const d=blip(q,p);
     if(d>12){shadeHelper(q,dt,d,false);return}
     if(sim>q.check){
       q.check=sim+.44;
       q.direct=!rain()&&uniforms.solar.value.y>.15&&sunlight.y>.19&&
         scanRay(V(q.x,q.y+.08,q.z),sunlight,42,false).d>=41.94
     }
     const t=held(q,'e');
     q.borrow=max(0,q.borrow-dt);
     q.wet=max(0,q.wet-dt);q.bleed=max(0,q.bleed-dt*.067);
     q.pause=max(0,q.pause-dt);
     const personal=d<3.7&&under(p,q)&&!vehicle;
     shadeHelper(q,dt,d,personal);
     q.shade=q.direct&&(personal||willing(q)&&under(q.helper,q));
     if(t>=0){
       q.ink=min(1,q.ink+dt*.99);q.wet=.35;q.borrow=.48;
       if(t>1.49){
         if(!q.bleed)talk(q,['哎哟，连“加”都泡开花了！','You soaked the overtime right out of it!']);
         q.bleed=min(1,q.bleed+dt*1.44)
       }
     }else if(!q.wet){
       q.ink=max(0,q.ink-dt*(q.shade?.009:q.direct?.135:.016))
     }
     if(q.shade&&personal&&q.ink>.07&&!q.pass){
       q.pass=true;talk(q,['站到起！这一个字最要紧。','Stay there! That’s the important word.'])
     }
     if(!personal)q.pass=false;
     if(!q.ink&&!q.gone){
       q.gone=true;q.pause=6.4;
       talk(q,['啷个又加起班来了？','How did overtime get back in there?'])
     }
     if(!q.ink&&d>3.7){
       if(!q.sweep)talk(q,['那就把“加班”也抹了。','I’ll wipe out “overtime” too.']);
       q.sweep+=dt;
       if(q.sweep>9){q.ink=1;q.marked=q.gone=false;q.sweep=0}
     }
   },
   release(q,k,p,elapsed){
     if(k==='e'&&elapsed>=0&&q.ink>.7&&!q.bleed)talk(q,['有这个“不”，走路都轻快点。','That little “no” puts a spring in my step.'])
   },
   draw(q,d){
     const n=q.person;
     const c=0x357b87;
     disk(q,1.39,.19,-.68,.337,.366,.337,c);
     disk(q,1.39,.379,-.68,.36,.045,.36,0xa5cede);
     disk(q,1.39,.403,-.68,.301,.015,.301,0x47738e);
     if(!n.streetDown&&q.borrow<=0){
       const h=hand(q,n,.305,.063,.337);
       if(q.sweep>0&&q.sweep<1.25)brush(q,h,[1.63-1.39*q.sweep,.024,.11]);
       else brush(q,h,[1.39,.41,-.68],true)
     }
     if(d>14)return;
     if(willing(q)){
       const h=q.helper;
       for(const s of [-1,1])rod(h,[s*.13,1.365,.094],[0,1.112,.188],.017,0x294757);
       box(h,0,1.052,.192,.102,.134,.019,0xfff9e9);
       box(h,0,1.095,.204,.104,.043,.01,0x2b849d)
     }
     const t=held(q,'e');
     if(q.bleed>.02){
       disk(q,.393,.007,.036,.44*q.bleed,.007,.512*q.bleed,0x737873);
       disk(q,.615,.008,-.041,.396*q.bleed,.007,.353*q.bleed,0x707875)
     }
     for(let i=0;i<5;i++){
       const parts=glyphs[i];
       for(let j=0;j<parts.length;j++){
         const s=parts[j],center=i===2,
           k=center?clamp((q.ink*1.24-.068*s.stroke)*1.34):.98,
           shift=center&&q.marked?.023*sin(4*j+1.5):0;
         if(k<.022||q.sweep>0&&i>2&&s.x>1.63-1.39*q.sweep)continue;
         const width=(i===4?.043:.053)*(.36+.64*k)+(i===3?q.bleed*.035:0);
         box(q,s.x+shift,.012+.0008*j,s.z,width,.009,s.l,k>.66?0x293d44:k>.4?0x526268:k>.22?0x727877:0x8f8c81,s.a);
         if(d<6)disk(q,s.x-sin(s.a)*s.l*.46+shift,.012+.0008*j,s.z-cos(s.a)*s.l*.46,width,.01,width,k>.5?0x374c53:0x8f8c81)
       }
     }
     if(q.borrow>0){
       const h=hand(q,player,-.295,.079,.396);
       const f=min(.999,t>=0?t*.82:clamp(1-q.motion/.71));
       const a=glyphs[2],s=a[floor(f*a.length)],k=(f*a.length)%1-.5;
       brush(q,h,[s.x+sin(s.a)*s.l*k,.027,s.z+cos(s.a)*s.l*k]);
       for(let j=0;j<4;j++)oval(q,s.x+.053*cos(j*7),.024,s.z+.044*sin(j*8),.026,.006,.026,0x567580)
     }
   }
 })
}
