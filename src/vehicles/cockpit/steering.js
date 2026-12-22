 // A grip is assembled around a fixed contact. The wrist turns with it, the elbow
 // stays further out, so a tight turn never carries a forearm over the instruments.
 const joint=V(),shoulder=V(),elbow=V(),span=V(),up=V(0,1,0),jointM=M(),pivotQ=new T.Quaternion();
 function sleeve(a,b,tint,width){
    span.subVectors(b,a);
    const dist=span.length();
    if(dist<.01)return;
    pivotQ.setFromUnitVectors(up,span.multiplyScalar(1/dist));
    jointM.makeRotationFromQuaternion(pivotQ).setPosition(a);
    piece(jointM,0,dist*.5,0,width,dist+19,width,tint)
 }
 function hold(base,k,x,y,z,twist,size=1,barMode=false,driver=null){
    if(k>0&&!driver&&phoneInRightHand)return;
    const style=People.of(driver||player),cloth=style.top===5?style.trim:style.coat,skin=style.skin;
    const glove=race||air?0x202932:kind===6?navy:coal;
    const seam=kind===1||two?cloth:edge;
    const turn=clamp(twist,-.53,.53);
    const rollWrist=turn-k*(barMode?.296:.218)+brake*.043*k;
    const dx=k*(barMode?45:58),dy=barMode?-128:-158;
    const L=hypot(dx,dy),r=atan2(dx,-dy);
    place(arm,base,x,y,z,size,0,0,turn*.23);
    // The wheel drives the wrists. Each sleeve still ends at the shoulder,
    // even when viewed from above or with the controls scaled for touch.
    joint.set(dx*.79,dy*.80,74).applyMatrix4(arm);
    if(driver){
       // Use the adjacent seat's body frame. The passenger never reaches for the controls.
       shoulder.set(17-k*142,-102,10).applyMatrix4(stand);
       elbow.lerpVectors(shoulder,joint,.43);
       elbow.x+=k*29;elbow.y=min(joint.y,shoulder.y)-107*size;
    }else{
       shoulder.set(k*214,-223,cabF+43);
       elbow.set(k*(262+25*min(1,abs(spin))),min(joint.y-43,-375),cabF-251);
    }
    sleeve(joint,elbow,soft(cloth,.883),81*size);
    sleeve(elbow,shoulder,soft(cloth,.795),99*size);
    piece(arm,dx*.56,dy*.59,46,71,L*.86,71,cloth,0,0,-.48,r);
    piece(arm,dx*.793,dy*.803,74,81,69,82,soft(cloth,.817),0,0,-.478,r);
    piece(arm,dx*.337,dy*.349,31,73,14,73,edge,.157,0,-.381,r);
    piece(arm,dx*.262,dy*.274,27,67,25,65,glove,0,0,-.393,r);
    piece(arm,dx*.211,dy*.231,30,68,9,67,steel,.166,0,-.304,r);
    place(arm,base,x,y,z,size,k*-.22,.104,rollWrist);
    piece(arm,1,-8,13,72,78,52,glove);
    piece(arm,-k*3,7,34,59,50,20,slate);
    piece(arm,-k*4,8,44,46,36,8,glove);
    for(let j of sides)piece(arm,j*27,-9,33,14,55,16,soft(slate,.824),.117,j*-.41,.026,j*.099);
    for(let j=0;j<3;j++)piece(arm,k*(8+j*7),-14,43,3,11,4,steel,.213,0,0,k*.349);
    piece(arm,-k*6,16,48,27,5,4,seam,.653);
    piece(arm,-k*8,6,48,23,5,4,seam,.527);
    if(race||id===4){
       for(let i=0;i<3;i++){
          piece(arm,k*(17-i*3),22-i*12,49,5,9,4,paint,.589,0,0,k*-.34);
          piece(arm,k*(-19+i*12),-4,49,7,4,3,slate,.43)
       }
       piece(arm,0,-29,39,52,9,11,paint,.274);
       piece(arm,0,-35,38,49,3,9,steel,.294)
    }
    for(let i=0;i<4;i++){
       const u=(i-1.5)*16;
       piece(arm,u,29-abs(i-1.5)*3,7,14,31,39,glove,0,0,-.152);
       piece(arm,u,39-abs(i-1.5)*3,-6,14,18,29,two&&id===15?skin:steel,.045,0,-.309);
       piece(arm,u,27-abs(i-1.5)*3,31,13,9,9,carbon,.18);
       piece(arm,u,34-abs(i-1.5)*3,27,10,4,9,race?paint:steel,.171)
    }
    piece(arm,-k*36,-6,15,26,53,38,glove,0,0,-.083,k*.367);
    piece(arm,-k*42,15,5,22,25,31,two&&id===15?skin:slate,0,0,-.18,k*.291);
    piece(arm,-k*35,-8,34,13,26,10,soft(slate,1.092),0,0,-.048,k*.507)
 }
 function steering(c){
    const yacht=marine,large=kind===4||kind===3||id===14;
    const R=race?178:yacht?166:large?183:174;
    const half=race&&id!==2,segments=32,tube=large?27:race?27:yacht?20:24;
    const center=id===2?91:race?81:kind===4?91:large?93:88;
    const tilt=-.235-(kind===4?.057:0);
    place(helm,deck,0,-center,69,Tall?.931:1,0,tilt,0);
    // On water the hull keeps rolling after the helm is straight.
    // The rudder's damped heading rate gives a stable centre even in waves.
    const rudder=yacht&&!c.motorRemote?RigRide.read(c)?.turn:null;
    const rack=Number.isFinite(rudder)?clamp(-rudder*.699,-1,1):spin;
    const r=rack*(half?.357:race?.516:.794);
    place(controls,helm,0,0,0,1,0,0,r);
    piece(helm,0,-91,-44,108,203,89,ink);
    for(let i=0;i<segments;i++){
       const a=TAU*i/segments,b=TAU*(i+1)/segments,t=(a+b)*.5;
       if(half&&sin(t)>.748)continue;
       const u=R*cos(a),v=R*cos(b),y=R*sin(a),w=R*sin(b);
       const h=half?min(137,y):y,H=half?min(137,w):w;
       const rim=tube+(abs(cos(t))>.83?5:0);
       const color=abs(cos(t))>.826?(race?paint:large?rubber:slate):
            yacht?0x985d39:kind===3?0x172530:kind===4?0x1d3134:ink;
       piece(controls,(u+v)*.5,(h+H)*.5,0,rim,hypot(v-u,H-h)+2.8,tube+4,color,0,0,0,atan2(H-h,v-u)-HPI,disk);
       bar(controls,u*.971,h*.971,v*.971,H*.971,14,2.9,3.4,yacht?ivory:race?soft(paint,.83):i%3===0?steel:carbon,.203)
    }
    if(!half){
       piece(controls,0,R,.5,25,tube+2,tube+8,paint,.431);
       piece(controls,0,R,18,9,19,3,lit,.78)
    }else for(let k of sides){
       piece(controls,k*125,126,0,25,24,31,edge,.483,0,0,k*-.42);
       piece(controls,k*119,128,16,13,12,6,paint,.733,0,0,k*-.42)
    }
    for(let k of sides){
       const target=race?-28:large?1:-13;
       bar(controls,k*21,-16,k*(R-5),target,-1,42,29,coal);
       bar(controls,k*23,-12,k*(R-8),target+6,13,17,10,large?steel:race?paint:edge,.169);
       bar(controls,k*13,-27,k*66,-137,-4,26,27,slate);
       if(!yacht){
          piece(controls,k*99,target-3,16,51,37,16,ink);
          for(let j=0;j<3;j++)piece(controls,k*(84+j*13),target+3,26,7,5,4,j===1?led:alloy,.91);
          piece(controls,k*102,target-9,26,22,4,4,steel,.544)
       }else{
          dot(controls,k*82,-13,19,14,9,silver,.59)
       }
       if(large)piece(helm,k*153,5,-42,105,15,17,steel,0,0,0,k*.167);
       if(race){
          for(let j=0;j<5;j++){
             piece(controls,k*(113+j*8.9),target+21-j*.84,25,4.8,7.3,5,carbon,.164,0,0,k*.392);
             piece(controls,k*(103+j*8.7),target-20+j*.84,22,4.7,5,4,steel,.247,0,0,k*.392)
          }
          dot(controls,k*80,target+21,25,17,7,k>0?paint:edge,.57);
          dot(controls,k*80,target+21,31,8,4,k>0?gold:slate,.357);
          piece(helm,k*141,58,-29,27,91,13,steel,0,0,.082,k*-.321);
          piece(helm,k*132,89,-13,22,26,7,slate,0,0,.068,k*-.321);
          piece(helm,k*132,89,-8,12,3,4,ice,.88);
          if(k>0)piece(helm,k*132,89,-8,3,12,4,ice,.88)
       }
       const t=rack*(half?.284:.392),gx=k*(R-4)*cos(t)-35*sin(t),gy=k*R*sin(t)+35*cos(t);
       if(!(c.motorSeat>0))hold(helm,k,gx,gy+3,12,t,.954);
       else if((c.motorSeat===1||c.motorSeat===3)&&c.motorPeople?.[0])
          hold(helm,k,gx,gy+3,12,t,.79,false,c.motorPeople[0])
    }
    if(race||large){
       piece(controls,0,-12,13,120,77,51,ink);
       piece(controls,0,-7,36,102,56,16,body);
       piece(controls,0,13,46,68,5,6,paint,.47)
    }else{
       dot(controls,0,-13,17,114,27,steel);
       dot(controls,0,-13,35,99,21,coal)
    }
    for(let k of sides)bar(controls,0,-6,k*23,-21,49,8,5,edge,.77);
    piece(controls,0,-24,49,13,7,6,paint,.68);
    if(race||large)for(let j of sides){
       dot(controls,43*j,-12,47,7,3,alloy,.489);
       piece(controls,34*j,-27,47,16,4,3,slate,.411,0,0,j*.149)
    }
 }
 function sticks(c){
    const tracked=kind===5,jet=kind===10;
    // Crawlers turn by differential drive. Their wheel angle is always
    // zero. Use the same smoothed demand as the tracks, pulling the
    // inside lever back and pushing its opposite forwards.
    const turn=tracked&&!c.motorRemote?-clamp(c.steer||0,-1,1):spin;
    const boost=tracked?c.boom||0:clamp(abs(c.vy||0)/13);
    for(let k of sides){
       const rate=turn*k*(tracked?1:jet?.688:.43);
       const y=-58+rate*42+boost*16*k;
       if(tracked)place(controls,deck,k*207,y,92-rate*25,1,0,-.109-rate*.19);
       else{
          // In local cab space a positive bank moves the yoke to the left.
          const x=k*(jet?197:207)-turn*27;
          place(controls,deck,x,y,92,1,0,-.109,turn*(jet?.147:.26))
       }
       piece(controls,0,-78,0,43,216,52,ink);
       piece(controls,0,-75,-3,17,102,62,steel);
       piece(controls,0,18,0,55,134,52,slate);
       piece(controls,0,36,15,62,87,44,coal);
       piece(controls,-k*9,73,21,74,43,41,ink);
       dot(controls,-k*24,76,44,19,9,k>0?orange:led,.81);
       piece(controls,k*6,75,44,21,11,7,steel,.5);
       piece(controls,0,48,32,41,6,6,edge,.407);
       if(jet)bar(controls,0,-48,-k*163,-35,-14,34,42,body);
       hold(controls,k,0,-3,14,-k*.071,.997,true)
    }
    if(jet){
       piece(deck,0,-105,48,246,61,61,ink);
       for(let j=-4;j<=4;j++)piece(deck,j*19,-83,89,14,8,13,abs(j)<=v/11?led:slate,.922)
    }else if(tracked){
       for(let k of sides){
          piece(deck,k*104,-103,51,39,72,49,ink);
          piece(deck,k*104,-81,75,17,21,13,k>0?paint:edge,.587);
          piece(deck,k*104,-117,75,17,21,13,dark)
       }
    }
 }

 function bars(c){
    const scooter=id===16,bike=id===20||id===21,tour=id===21;
    const dist=Tall?180:tour?284:bike?231:scooter?214:221;
    const angle=spin*.046;
    // Positive yaw brings the left grip towards the rider, just as the
    // fork turns left. Mirrors, brake levers and wrists share this frame.
    place(controls,deck,0,-27,39,1,.096*spin,-.092,angle);
    if(bike){
       const trim=tour?silver:slate;
       // Clip-on bars and a short sculpted fairing, or the raised chrome
       // bars, polished tank consoles and round gauges of the cruiser.
       for(const k of sides){
          piece(controls,k*75,-217,-12,171,265,137,paint,0,0,-.133,k*.227);
          piece(controls,k*113,-152,51,19,135,8,tour?gold:ivory,.198,0,-.11,k*.249);
          piece(controls,k*102,-56,9,91,57,56,trim);
          dot(controls,k*108,-54,47,37,17,tour?slate:gold);
          dot(controls,k*108,-54,59,21,12,steel);
          dot(controls,k*108,-54,68,11,9,carbon);
          if(tour){
             bar(controls,k*48,-122,k*146,-21,-29,35,32,silver);
             dot(controls,k*148,42,3,69,23,silver);
             dot(controls,k*148,42,19,58,17,ink);
             for(let j=0;j<9;j++){
                const a=(j-4)*.514;
                piece(controls,k*148+sin(a)*23,42+cos(a)*23,34,3,6,3,cream,.8,0,0,-a)
             }
             const speed=clamp(v/41),rev=c.dynamics?.rev??clamp(.127+speed*.49+(speed*6.91%1)*.303+.104*(c.engineLoad||0));
             const a=(k>0?speed:rev)*4.1-2.04;
             bar(controls,k*148,42,k*148+sin(a)*21,42+cos(a)*21,36,3.6,3.6,gold,.87)
          }else{
             bar(controls,k*98,-84,k*168,91,-75,62,14,paint);
             bar(controls,k*115,-63,k*201,88,-71,13,12,ice);
             bar(controls,k*138,-56,k*214,67,-78,29,23,ink)
          }
       }
       piece(controls,0,-222,48,tour?121:58,296,38,trim);
       dot(controls,0,-169,76,99,19,silver);
       dot(controls,0,-169,91,76,12,ink);
       piece(controls,0,-173,104,39,12,6,steel)
    }else if(!scooter){
       place(post,deck,0,-47,-191,1.023,spin*.137,.252);
       piece(post,0,-65,0,439,21,298,slate);
       for(let n=-6;n<=6;n++)piece(post,n*32,4,-102,9,153,9,carbon);
       piece(post,0,73,-101,449,17,21,paint);
       piece(post,0,24,-101,443,8,8,slate);
       piece(post,0,73,97,448,17,19,paint);
       for(let k of sides){
          piece(post,k*214,73,0,18,18,205,paint);
          piece(post,k*192,-1,-4,11,153,11,steel,0,0,0,.227*k)
       }
       piece(controls,0,-318,0,57,640,48,steel);
       piece(controls,0,-43,0,78,87,71,paint);
       dot(controls,0,-37,47,27,22,alloy);
       for(let k of sides)bar(controls,k*114,-9,k*62,-103,-7,7,6,ink)
    }else{
       piece(controls,0,-161,-21,437,225,133,paint);
       piece(controls,0,-351,-13,361,281,106,body);
       piece(controls,0,-564,16,284,354,146,coal);
       piece(controls,0,-217,51,149,92,122,body);
       for(let k of sides){
          bar(controls,k*194,-124,k*124,-323,58,31,15,edge);
          bar(controls,k*168,-153,k*104,-329,64,11,8,paint)
       }
       dot(controls,0,-197,115,67,19,alloy);
       dot(controls,0,-197,127,53,11,ink);
       piece(controls,0,-197,135,33,8,5,steel,.214,0,0,.649);
       piece(controls,0,-91,11,363,97,117,body);
       piece(controls,0,-53,28,316,61,75,edge);
       piece(controls,0,-19,3,273,102,67,paint)
    }
    for(let k of sides){
       const y=(tour?22:-9)+spin*k*19;
       bar(controls,0,-36,k*(dist-49),y,-3,28,31,alloy);
       bar(controls,k*(dist-75),y,k*(dist+47),y,0,44,43,ink);
       piece(controls,k*(dist+49),y,1,16,49,49,paint,.319);
       piece(controls,k*(dist-63),y,2,42,62,53,coal);
       piece(controls,k*(dist-62),y+8,29,22,10,9,k>0?red:teal,.811);
       piece(controls,k*(dist-62),y-12,29,18,11,7,steel);
       bar(controls,k*(dist-52),y+22,k*(dist+26),y+59-18*brake,-8,13,15,alloy);
       if(scooter||bike){
          const u=k*(dist+(Tall?73:compact&&W<865?106:153)),V=Tall?136:115;
          const end=u-k*(bike?36:0),cap=V-(bike?26:0);
          bar(controls,k*(dist-61),y+12,end,cap,bike?-77:-58,13,17,ink);
          bar(controls,k*(dist-63),y+14,end,cap,bike?-68:-49,4,6,alloy,.163);
          viewMirror(controls,u,V,-60,111,71,k>0?293:0,219)
       }else if(k<0){
          dot(controls,-dist+84,y+28,12,52,39,alloy);
          dot(controls,-dist+84,y+28,34,39,12,ice);
          dot(controls,-dist+84,y+28,43,12,7,steel)
       }
       hold(controls,k,k*dist,y,17,0,.96,true)
    }
 }
