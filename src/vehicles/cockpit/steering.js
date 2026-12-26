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

 function roadKingBars(c){
    // 路王-猫王定制版（ID 42）实车 1:1 专属第一人称车头座舱
    // 1) 固定在车身 deck 的水滴油箱与抛光镀铬中控台（不随车把左右偏转）
    const chrome=0xeef4f8,chromeHi=0xf9fcff,chromeMid=0xcad6df,amber=0xff961e,whiteTrim=0xfafcff;
    const tank=paint||0xff9b22,tankHi=soft(tank,1.08),tankDark=soft(tank,.78);
    // 饱满亮橙水滴油箱弧面（左右对称阶梯拼出丰满弧顶，向下延伸至屏幕底缘）
    piece(deck,0,-196,68,268,162,210,tank,0,0,-.22);
    for(const k of sides){
       // 水滴油箱左右隆起肩部与下收弧面
       piece(deck,k*114,-204,76,126,154,196,tank,0,k*.14,-.24,k*.26);
       piece(deck,k*164,-228,88,78,136,174,tankDark,0,k*.22,-.26,k*.44);
       // 实车经典白色细勾边拉花 + 两侧哑光黑盾形饰块
       piece(deck,k*102,-142,124,14,132,14,whiteTrim,.22,k*.08,-.28,k*.18);
       piece(deck,k*128,-154,116,42,112,18,0x16191e,0,k*.16,-.26,k*.28);
       piece(deck,k*148,-160,118,9,102,10,whiteTrim,.20,k*.18,-.26,k*.32);
       // 油箱两侧镀铬立体圆盖（右：抛光镀铬加油盖；左：镀铬对称油量表盖）
       dot(deck,k*104,-118,138,44,12,chrome,.24);
       dot(deck,k*104,-118,146,32,8,k>0?chromeHi:0x1b2028,k>0?.28:0);
       if(k<0)dot(deck,k*104,-118,151,22,4,0xffb84d,.55);
       else piece(deck,k*104,-118,152,20,5,4,chromeMid,.18,0,0,.4)
    }
    // 油箱正中央宽大抛光镀铬长条中控面板（向骑手方向延展，托住复古镀铬三联表）
    piece(deck,0,-138,118,128,220,34,chrome,.22,0,-.32);
    piece(deck,0,-136,136,96,204,10,chromeHi,.26,0,-.32);
    piece(deck,0,-148,144,18,162,8,0x1d2228,0,0,-.32);
    // 油箱下方镀铬复古点火旋钮
    dot(deck,0,-116,149,30,10,chromeHi,.28);
    dot(deck,0,-116,156,16,8,0x1b2026);
    piece(deck,0,-116,161,18,4,4,chrome,.24);

    // 2) 跟随转向偏转的车头前叉、三头灯、双色复古高风挡、镀铬巡航把与水滴后视镜
    const dist=Tall?182:286,angle=spin*.046;
    place(controls,deck,0,-27,39,1,.096*spin,-.092,angle);

    // 2A. 粗壮抛光镀铬上联板、前叉上罩与中央厚重把座立管（Riser）
    piece(controls,0,-52,-22,256,34,62,chrome,.22);
    piece(controls,0,-34,-18,224,14,48,chromeHi,.26);
    piece(controls,0,-36,-10,96,52,58,chrome,.24);
    piece(controls,0,-16,-6,88,24,42,chromeHi,.28);
    for(const k of sides){
       // 双粗镀铬前叉上管罩（竖直略前倾的圆柱，经典哈雷“大胖腿”镀铬前叉）
       piece(controls,k*98,-82,-30,52,126,52,chrome,.22,0,-.18,0,disk);
       piece(controls,k*98,-18,-19,48,14,48,chromeHi,.28,0,-.18,0,disk);
       piece(controls,k*98,-11,-18,22,6,22,0x252c34,0,0,-.18,0,disk);
       // 镀铬把座压块四颗不锈钢内六角螺栓
       dot(controls,k*26,-8,14,10,6,0x3a444e);
       dot(controls,k*26,-26,14,10,6,0x3a444e)
    }

    // 2B. 经典镀铬三头灯顶罩（位于风挡前下方 z ≈ -132，透过半透明橘色风挡可见立体纵深）
    // 中央大圆镀铬“牛头”头灯壳顶部 + 复古灯檐 + 中央镀铬脊线
    dot(controls,0,-8,-132,148,118,chrome,.24);
    dot(controls,0,18,-126,136,26,chromeHi,.30);
    piece(controls,0,34,-128,18,26,112,chromeHi,.30,0,-.12);
    piece(controls,0,10,-152,154,16,38,chromeHi,.32,0,.18);
    // 左右双镀铬辅灯（雾灯）圆壳 + 下方琥珀色转向灯露角
    for(const k of sides){
       bar(controls,k*64,-16,k*144,4,-120,16,18,chrome,.24);
       dot(controls,k*146,12,-124,78,76,chrome,.24);
       dot(controls,k*146,24,-120,70,18,chromeHi,.30);
       // 雾灯下方经典琥珀色圆转向灯边缘
       dot(controls,k*152,-32,-118,42,26,amber,.58);
       dot(controls,k*152,-32,-112,48,10,chrome,.22)
    }

    // 2C. 标志性「下橘半透明 + 上清澈透明圆拱」复古大风挡 + 抛光镀铬「H」型骨架
    // 风挡微微向骑手后倾（pitch = -0.20），分中段与左右微弧三片，贴合实车弧面
    const wHalf=Tall?156:226,midW=wHalf*1.08,sideW=wHalf*.52,sideX=midW*.5+sideW*.46;
    const shieldZ=-88,sideZ=-81,tilt=-.19;
    // 下半截亮橘色半透明挡风板（y: +18 ~ +162，alpha=0.35 通透不挡路，色泽饱满！）
    tint(controls,0,90,shieldZ,midW,144,4,0xff8614,.36,.20,0,tilt,0);
    for(const k of sides){
       tint(controls,k*sideX,92,sideZ,sideW,140,4,0xff8614,.34,.20,-k*.18,tilt,0)
    }
    // 橘色下缘弧形收口黑胶防震条（避免下沿生硬）
    piece(controls,0,17,shieldZ+12,midW+4,6,8,0x1d2128,0,0,tilt);
    for(const k of sides){
       piece(controls,k*sideX,21,sideZ+12,sideW,6,8,0x1d2128,0,-k*.18,tilt)
    }
    // 上半截清澈透明圆拱高风挡（从镀铬横压条 y=+164 向上柔和收窄至 y=+348，完全清透看路！）
    // 分 6 层水平递增收窄的弧面薄带拼出优雅的哈雷经典圆拱顶轮廓
    const archSteps=[
       [184,38,1.00],[220,36,.95],[254,34,.86],[286,32,.73],[314,28,.56],[338,22,.35]
    ];
    for(const [ay,ah,wf] of archSteps){
       const az=shieldZ+(ay-90)*Math.sin(-tilt);
       const mw=midW*wf,sw=sideW*wf,sx=mw*.5+sw*.44;
       tint(controls,0,ay,az,mw,ah,3,0xe2f5ff,.085,.22,0,tilt,0);
       for(const k of sides){
          tint(controls,k*sx,ay,az+6*wf,sw,ah,3,0xe2f5ff,.08,.22,-k*.16,tilt,0)
       }
    }
    // 风挡外缘一圈极细的清透玻璃折射亮边（让透明圆拱轮廓清晰可辨、充满质感！）
    const rimPts=[
       [-wHalf*.99,164],[-wHalf*.95,212],[-wHalf*.86,258],[-wHalf*.71,298],
       [-wHalf*.48,330],[-wHalf*.22,347],[0,352],
       [wHalf*.22,347],[wHalf*.48,330],[wHalf*.71,298],[wHalf*.86,258],[wHalf*.95,212],[wHalf*.99,164]
    ];
    for(let i=0;i<rimPts.length-1;i++){
       const [x1,y1]=rimPts[i],[x2,y2]=rimPts[i+1];
       const mx=(x1+x2)*.5,my=(y1+y2)*.5,mz=shieldZ+(my-90)*Math.sin(-tilt)+3;
       const len=hypot(x2-x1,y2-y1)+2,angR=atan2(y2-y1,x2-x1);
       tint(controls,mx,my,mz,len,5.5,4,0xffffff,.32,.65,0,tilt,angR)
    }
    // 标志性抛光镀铬「H」型风挡骨架：横向弧形压条 + 4 颗镀铬圆铆钉 + 左右双立柱支架
    const barY=163,barZ=shieldZ+(barY-90)*Math.sin(-tilt)+5;
    piece(controls,0,barY,barZ,midW+8,17,8,chromeHi,.28,0,tilt);
    piece(controls,0,barY-7,barZ+2,midW+6,3.5,5,0x6e7b86,0,0,tilt);
    for(const k of sides){
       piece(controls,k*sideX,barY-1,barZ+6,sideW+4,16,8,chromeHi,.28,-k*.18,tilt);
       // 4 颗标志性圆头镀铬铆钉（实车正面照特征）
       dot(controls,k*(wHalf*.24),barY,barZ+6,10,5,0x7d8a96);
       dot(controls,k*(wHalf*.72),barY-1,barZ+10,10,5,0x7d8a96);
       // 左右竖向抛光镀铬主立柱支架（从前叉上罩向上贯穿橘色风挡内侧至横压条）
       const px=k*(wHalf*.50);
       piece(controls,px,76,shieldZ+12,18,186,10,chromeHi,.26,0,tilt);
       piece(controls,px,76,shieldZ+18,8,182,4,chromeMid,.16,0,tilt);
       // 立柱上中下镀铬固定螺栓与底部纵向快拆卡扣（把风挡支架沿 Z 轴牢牢连到镀铬前叉上！）
       dot(controls,px,136,shieldZ+21,11,6,0x687480);
       dot(controls,px,62,shieldZ+9,11,6,0x687480);
       piece(controls,(px+k*98)*.5,-24,-52,20,16,58,chrome,.24,k*.16,.24)
    }

    // 2D. 高宽后掠抛光镀铬巡航弯把 + 复古黑橡胶把套 + 镀铬端帽 + 镀铬水滴实时后视镜
    for(const k of sides){
       const y=24+spin*k*19;
       // 两段式流畅后掠抛光镀铬粗弯把（从中央立管向上高扬再向外后掠至握把）
       bar(controls,k*26,-20,k*(dist*.52),y+14,-14,25,25,chromeHi,.28);
       bar(controls,k*(dist*.52),y+14,k*(dist-58),y,-3,25,25,chromeHi,.28);
       // 镀铬把管连接处的柔和弯肘圆帽
       dot(controls,k*(dist*.52),y+14,-11,26,24,chromeHi,.28);
       // 黑色复古防滑把套 + 抛光镀铬内侧限位环 + 抛光镀铬金属把堵端帽
       bar(controls,k*(dist-74),y,k*(dist+46),y,0,43,43,0x191d22);
       for(let r=0;r<4;r++)piece(controls,k*(dist-46+r*24),y,2,6,45,45,0x2a313a);
       piece(controls,k*(dist-74),y,0,10,47,47,chromeHi,.28);
       piece(controls,k*(dist+50),y,0,16,46,46,chromeHi,.30);
       piece(controls,k*(dist+60),y,0,8,34,34,chrome,.24);
       // 双侧复古金属开关总成（镀铬镶边 + 黑色按键壳 + 红色熄火/绿色转向按键）
       piece(controls,k*(dist-84),y,2,42,60,52,0x1c2026);
       piece(controls,k*(dist-84),y+26,6,38,8,44,chrome,.24);
       piece(controls,k*(dist-82),y+9,29,20,10,8,k>0?red:amber,.85);
       piece(controls,k*(dist-82),y-11,29,18,11,7,chrome,.22);
       // 抛光镀铬可动刹车 / 离合牛角（捏刹车联动回弹）
       bar(controls,k*(dist-64),y+19,k*(dist+24),y+54-18*brake,-10,13,13,chromeHi,.28);
       dot(controls,k*(dist+28),y+55-18*brake,-10,16,12,chromeHi,.30);
       // 抛光镀铬水滴形实时后视镜（矗立在风挡外侧肩部，实时反射后方街景）
       const u=k*(dist+(Tall?54:compact&&W<865?76:104)),V=Tall?132:128;
       const elbowX=k*(dist-66)+k*36,elbowY=y+74;
       // 两段弯折纤细抛光镀铬镜杆
       bar(controls,k*(dist-72),y+26,elbowX,elbowY,-26,10,10,chromeHi,.28);
       bar(controls,elbowX,elbowY,u-k*28,V-18,-54,10,10,chromeHi,.28);
       // 抛光镀铬圆润水滴镜壳 + 保留实时后视屏 screen()
       piece(controls,u,V,-60,116,74,12,chrome,.24);
       piece(controls,u,V+2,-56,110,68,9,chromeHi,.30);
       piece(controls,u,V+36,-58,86,10,10,chromeHi,.28);
       piece(controls,u,V-34,-58,82,8,10,chrome,.22);
       piece(controls,u,V,-52,102,60,6,0x161b22);
       screen(controls,u,V,-48,96,54,k>0?293:0,0,219,126);
       // 立体双手握把动画与转向同步联动
       hold(controls,k,k*dist,y,17,0,.96,true)
    }
 }

 function g368Bars(c){
    // 绅士 368G（ID 40）实车 1:1 专属第一人称车头：冰川银白硬边机甲 + 电光蓝拉花 + 沙漏透明风挡 + Y形支架 + 越野横杆护手
    const shell=paint||0xf2f4f0,shellDark=soft(shell,.84),eBlue=0x1d88ff,blk=0x161a21,gun=0x2a323c,chrome=0xe6eef4;
    // 1) 固定在车身 deck 的硬边机甲前围板、六角电光蓝无钥匙旋钮、护杠上沿与沙漏高透明风挡
    piece(deck,0,-172,38,392,226,112,blk,0,0,-.14);
    piece(deck,0,-82,58,184,116,44,gun,0,0,-.18);
    // 标志性六角电光蓝无钥匙启动锁圈
    dot(deck,0,-104,88,52,14,eBlue,.45);
    dot(deck,0,-104,97,34,12,blk);
    piece(deck,0,-104,104,18,6,5,chrome,.22);
    for(const k of sides){
       // 冰川银白硬边多面体前颊机甲板 + 锐利电光蓝斜切拉花
       piece(deck,k*158,-126,24,132,208,86,shell,0,k*.14,-.14,k*.16);
       piece(deck,k*206,-68,-8,74,142,64,shellDark,0,k*.22,-.10,k*.22);
       piece(deck,k*176,-84,56,16,138,10,eBlue,.42,k*.12,-.14,k*.20);
       // 前方镜面不锈钢全包围护杠上肩露角
       bar(deck,k*214,-118,k*252,-36,-54,18,18,chrome,.28);
       // 刀锋橙色前转向灯顶角露头
       piece(deck,k*222,12,-66,44,12,16,0xff961e,.62,0,0,k*.10)
    }
    // 沙漏收腰高透明风挡（中腰收窄，清透不挡路）+ 黑色 Y 形双支架与 4 颗高亮银螺栓
    const wBase=Tall?148:198,tilt=-.22,z0=-58;
    const rows=[
       [120,44,1.00],[162,42,.90],[202,40,.84],[242,40,.89],[280,38,.82],[312,30,.64]
    ];
    for(const [ay,ah,wf] of rows){
       const az=z0+(ay-120)*Math.sin(-tilt),w=wBase*2*wf;
       tint(deck,0,ay,az,w*.66,ah,3,0xdcf0ff,.095,.22,0,tilt,0);
       for(const k of sides)tint(deck,k*(w*.44),ay,az+6*wf,w*.26,ah,3,0xdcf0ff,.09,.22,-k*.16,tilt,0)
    }
    // 风挡沙漏外缘细腻折射亮边 + 黑色 Y 形支架 + 4 颗银螺栓
    for(const k of sides){
       const pts=[[k*wBase,102],[k*wBase*.86,184],[k*wBase*.90,256],[k*wBase*.66,314],[0,328]];
       for(let i=0;i<pts.length-1;i++){
          const [x1,y1]=pts[i],[x2,y2]=pts[i+1];
          const mx=(x1+x2)*.5,my=(y1+y2)*.5,mz=z0+(my-120)*Math.sin(-tilt)+3;
          tint(deck,mx,my,mz,hypot(x2-x1,y2-y1)+2,4.5,3,0xffffff,.32,.60,0,tilt,atan2(y2-y1,x2-x1))
       }
       // 实车黑色 Y 形支架臂 + 上下高亮银色固定螺栓
       bar(deck,k*64,34,k*102,138,-36,20,16,blk);
       bar(deck,k*102,138,k*86,204,-20,18,14,blk);
       bar(deck,k*64,34,k*38,108,-32,14,12,gun);
       dot(deck,k*68,54,-26,12,8,chrome,.26);
       dot(deck,k*88,196,-11,12,8,chrome,.26)
    }

    // 2) 跟随转向的外露变径越野车把、加固横杆、金色倒叉顶盖、硬派 ADV 护手罩与多边形后视镜
    const dist=Tall?180:262,angle=spin*.046;
    place(controls,deck,0,-27,39,1,.096*spin,-.092,angle);
    piece(controls,0,-44,6,112,38,44,gun);
    // 越野车把中央金属加固横杆（带中间防撞护套）
    bar(controls,-164,8,164,8,-14,13,13,alloy);
    piece(controls,0,8,-14,88,24,24,blk);
    piece(controls,0,8,-1,54,8,4,eBlue,.68);
    for(const k of sides){
       const y=-4+spin*k*19;
       dot(controls,k*98,-54,28,36,16,gold);
       dot(controls,k*98,-54,39,20,10,gun);
       bar(controls,k*24,-34,k*(dist-54),y,-4,26,26,0x252c36);
       bar(controls,k*(dist-74),y,k*(dist+46),y,0,43,43,blk);
       piece(controls,k*(dist+48),y,0,14,46,46,gun);
       piece(controls,k*(dist-64),y,2,42,60,50,0x1d232b);
       piece(controls,k*(dist-62),y+8,28,20,9,8,k>0?red:eBlue,.85);
       bar(controls,k*(dist-52),y+20,k*(dist+24),y+54-18*brake,-10,12,14,alloy);
       // 硬派 ADV 越野防风护手罩（冰川银白主壳 + 电光蓝拉花 + 哑黑下筋）
       piece(controls,k*(dist+8),y+16,-50,152,66,24,shell,0,0,-.16,k*.10);
       piece(controls,k*(dist+8),y+2,-60,136,24,14,blk,0,0,-.16,k*.10);
       piece(controls,k*(dist+18),y+24,-38,94,9,6,eBlue,.58,0,0,k*.10);
       bar(controls,k*(dist-68),y+4,k*(dist+68),y+8,-36,12,12,gun);
       // 棱角多边形黑壳实时后视镜
       const u=k*(dist+(Tall?58:compact&&W<865?82:118)),V=Tall?132:122;
       bar(controls,k*(dist-62),y+14,u-k*32,V-24,-62,12,14,blk);
       bar(controls,k*(dist-64),y+16,u-k*32,V-24,-55,4,5,alloy,.18);
       viewMirror(controls,u,V,-58,108,66,k>0?293:0,219);
       hold(controls,k,k*dist,y,17,0,.96,true)
    }
 }

 function tx250Bars(c){
    // 天影 TX250（ID 41）实车 1:1 专属第一人称车头：银黑流线 GT 围板 + 加高微熏曲面大风挡 + 全包裹银黑车把盖
    const sil=paint||0xd6dce2,silDark=soft(sil,.82),blk=0x13171e,matte=0x1f2630,goldAcc=0xc99c3e;
    // 1) 固定在车身 deck 的平滑银黑 GT 前围板、中置龙骨隧道顶与加高微熏巡航大风挡
    piece(deck,0,-176,42,418,224,116,matte,0,0,-.12);
    piece(deck,0,-214,108,136,122,94,blk,0,0,-.24);
    dot(deck,0,-172,158,42,10,silver,.20);
    for(const k of sides){
       // 实车平滑银灰前脸双翼与内腿包边
       piece(deck,k*178,-108,18,118,210,82,sil,0,k*.14,-.12,k*.12);
       piece(deck,k*222,-42,-16,66,144,58,silDark,0,k*.20,-.10,k*.16);
       piece(deck,k*166,-122,60,12,134,8,blk,0,k*.12,-.12,k*.12);
       // GT 前脸外侧金属圆标微露
       dot(deck,k*228,-46,16,24,8,silver,.22)
    }
    // 宽大加高摩旅曲面大风挡（下缘微熏茶蓝 + 主体清透弧顶，视野宽广舒适）
    const wHalf=Tall?158:218,tilt=-.24,z0=-52;
    tint(deck,0,104,z0,wHalf*1.36,64,4,0x243b4d,.26,.14,0,tilt,0);
    for(const k of sides)tint(deck,k*(wHalf*.86),106,z0+8,wHalf*.54,62,4,0x243b4d,.24,.14,-k*.18,tilt,0);
    const gtRows=[
       [156,48,1.00],[202,46,.98],[246,44,.94],[288,40,.84],[322,30,.64]
    ];
    for(const [ay,ah,wf] of gtRows){
       const az=z0+(ay-104)*Math.sin(-tilt);
       tint(deck,0,ay,az,wHalf*1.36*wf,ah,3,0xcbe2f0,.11,.20,0,tilt,0);
       for(const k of sides)tint(deck,k*(wHalf*.86*wf),ay,az+8*wf,wHalf*.54*wf,ah,3,0xcbe2f0,.10,.20,-k*.18,tilt,0)
    }
    // 风挡左右流线黑支架 + 顶弧清透反光亮边
    for(const k of sides){
       bar(deck,k*114,42,k*108,214,-32,16,14,blk);
       dot(deck,k*112,86,-22,10,6,alloy);
       dot(deck,k*109,184,-8,10,6,alloy);
       const pts=[[k*wHalf,112],[k*wHalf*.98,214],[k*wHalf*.90,286],[k*wHalf*.62,334],[0,342]];
       for(let i=0;i<pts.length-1;i++){
          const [x1,y1]=pts[i],[x2,y2]=pts[i+1];
          const mx=(x1+x2)*.5,my=(y1+y2)*.5,mz=z0+(my-104)*Math.sin(-tilt)+3;
          tint(deck,mx,my,mz,hypot(x2-x1,y2-y1)+2,4.5,3,0xeef8ff,.30,.56,0,tilt,atan2(y2-y1,x2-x1))
       }
    }

    // 2) 跟随转向的 GT 踏板全包裹银黑流线车把盖 + 优雅金属饰条 + GT 后视镜
    const dist=Tall?178:250,angle=spin*.046;
    place(controls,deck,0,-27,39,1,.096*spin,-.092,angle);
    // 全包裹大踏板车把壳（和 368G 外露越野横杆完全区分！）
    piece(controls,0,-28,6,296,62,64,blk,0,0,-.08);
    piece(controls,0,-14,22,226,34,42,sil,0,0,-.12);
    piece(controls,0,-14,44,44,18,6,goldAcc,.36);
    for(const k of sides){
       const y=-6+spin*k*19;
       bar(controls,k*108,-24,k*(dist-58),y,-2,38,44,blk);
       bar(controls,k*92,-12,k*(dist-68),y+6,18,14,16,sil);
       bar(controls,k*(dist-74),y,k*(dist+46),y,0,43,43,0x1a1e24);
       piece(controls,k*(dist+50),y,0,15,45,45,silver,.20);
       piece(controls,k*(dist-64),y,2,42,58,48,matte);
       piece(controls,k*(dist-62),y+8,27,18,9,8,k>0?red:0x38dcff,.82);
       bar(controls,k*(dist-52),y+20,k*(dist+24),y+54-18*brake,-10,12,14,silver);
       const u=k*(dist+(Tall?58:compact&&W<865?84:124)),V=Tall?132:118;
       bar(controls,k*(dist-62),y+12,u-k*34,V-24,-62,12,14,blk);
       // GT 银黑拼色流线后视镜
       piece(controls,u,V+26,-62,92,10,10,sil);
       viewMirror(controls,u,V,-58,112,68,k>0?293:0,219);
       hold(controls,k,k*dist,y,17,0,.96,true)
    }
 }

 function ktm1290Bars(c){
    // MTK 1290 超级公爵 EVO（ID 43）实车 1:1 专属第一人称车头：银白低油箱 + 爆裂橙刀锋翼/编织车架 + 蓝环EVO倒叉 + 极简街车平把
    const org=paint||0xff5a00,tankSil=0xdde2e8,blk=0x161a20,gun=0x2a313b,evoBlue=0x1455d8,whiteHi=0xf0f4f8;
    // 1) 固定在车身 deck 的珠光银白低油箱、哑黑快拆油箱盖、爆裂橙刀锋前刺护翼与橙色编织车架
    piece(deck,0,-184,78,248,152,196,tankSil,0,0,-.22);
    piece(deck,0,-116,134,116,118,32,0xc8cfd8,0,0,-.26);
    dot(deck,0,-128,156,64,12,blk);
    dot(deck,0,-128,164,44,8,gun);
    piece(deck,0,-128,169,24,6,4,silver);
    for(const k of sides){
       // 金属珠光银白油箱肩部
       piece(deck,k*114,-192,82,116,144,182,tankSil,0,k*.16,-.22,k*.26);
       // 标志性爆裂橙前刺刀锋油箱护翼 + 黑白闪电饰条
       piece(deck,k*168,-142,26,96,176,78,org,0,k*.24,-.16,k*.28);
       piece(deck,k*182,-124,62,24,116,10,blk,0,k*.24,-.16,k*.32);
       piece(deck,k*172,-112,66,12,96,8,whiteHi,.22,k*.24,-.16,k*.30);
       // 裸露爆裂橙编织钢管车架（Trellis）上梁露角
       bar(deck,k*128,-196,k*178,-94,-24,18,18,org,.24)
    }

    // 2) 跟随转向的极简螳螂眼头灯顶罩、哑黑 CNC 上联板、WP EVO 蓝环倒叉顶盖与黑色战斗宽平把
    const dist=Tall?180:258,angle=spin*.046;
    place(controls,deck,0,-27,39,1,.096*spin,-.092,angle);
    // 极低锐利无风挡螳螂眼头灯罩顶沿（视野彻底无遮挡，纯正暴力街车！）
    piece(controls,0,12,-86,196,54,48,blk,0,0,-.26);
    piece(controls,0,36,-76,126,22,28,0x222832,0,0,-.34);
    for(const k of sides){
       piece(controls,k*92,8,-84,64,44,38,org,0,-k*.22,-.22,k*.24);
       piece(controls,k*76,22,-78,42,10,12,whiteHi,.26,-k*.18,-.24,k*.22)
    }
    // 哑黑 CNC 上联板 + 标志性爆裂橙把座压块 + 蓝环 WP APEX PRO EVO 电子倒叉顶盖
    piece(controls,0,-46,-4,242,26,48,blk);
    piece(controls,0,-32,-2,88,28,42,org,.26);
    piece(controls,0,-16,6,78,12,30,blk);
    for(const k of sides){
       // WP EVO 蓝环电子减震顶盖（实车 EVO 核心辨识点！）
       piece(controls,k*102,-64,-12,48,74,48,gun,0,0,-.16,0,disk);
       piece(controls,k*102,-25,-6,50,14,50,evoBlue,.48,0,-.16,0,disk);
       piece(controls,k*102,-16,-5,32,8,32,silver,.26,0,-.16,0,disk);
       dot(controls,k*102,-10,2,14,10,org,.34);
       // 黑色粗壮街车宽平把 + 爆裂橙内环 + 竞技黑牛角 + 棱角战斗街车后视镜
       const y=-2+spin*k*19;
       bar(controls,k*22,-22,k*(dist-56),y,-2,24,24,blk);
       bar(controls,k*(dist-74),y,k*(dist+46),y,0,42,42,0x191d22);
       piece(controls,k*(dist-72),y,0,9,45,45,org,.45);
       piece(controls,k*(dist+48),y,0,14,44,44,gun);
       piece(controls,k*(dist-62),y,2,42,58,48,0x1f242c);
       piece(controls,k*(dist-60),y+8,27,18,10,8,k>0?red:org,.88);
       bar(controls,k*(dist-52),y+20,k*(dist+24),y+54-18*brake,-10,11,13,gun);
       // 街车锐利钻石切面黑壳实时后视镜
       const u=k*(dist+(Tall?54:compact&&W<865?78:112)),V=Tall?124:112;
       bar(controls,k*(dist-64),y+14,u-k*34,V-24,-58,11,12,blk);
       viewMirror(controls,u,V,-54,108,64,k>0?293:0,219);
       hold(controls,k,k*dist,y,17,0,.96,true)
    }
 }

 function zx820Bars(c){
    // 冠军 820RR（ID 44）1:1 复刻图9 实车赛用驾驶舱：银色镂空CNC上联板 + 金色KYB倒叉 + 钛尺 + 双油杯 + 双泡高拱透明风挡 + 红耳蓝肩
    const redBody=paint||0xf03a1e,skyBlue=0x2ba0ea,blk=0x13161c,carbonCol=0x202630,cncSil=0xdbe3ea,kybGold=0xd9a124;
    // 1) 固定在车身 deck 的高耸红橙赛用油箱、赛用六孔黑油箱盖、红橙整流罩双侧翼、晴空蓝肩带与双泡高拱透明风挡
    piece(deck,0,-190,82,256,158,196,redBody,0,0,-.22);
    piece(deck,0,-118,136,128,118,30,soft(redBody,1.06),0,0,-.26);
    // 居中赛用六孔快拆黑油箱盖 + 前方银色铭牌贴纸
    dot(deck,0,-142,158,76,12,blk);
    dot(deck,0,-142,166,54,8,carbonCol);
    piece(deck,0,-142,171,22,7,5,blk);
    piece(deck,0,-88,144,44,14,4,0xdce4ec,.18,0,-.26);
    for(const k of sides){
       // 红橙油箱夹腿侧弧 + 晴空蓝外侧围肩带 + 赛用红橙车头整流罩内翼
       piece(deck,k*118,-198,86,112,148,184,redBody,0,k*.14,-.22,k*.24);
       piece(deck,k*178,-156,56,66,144,98,skyBlue,0,k*.22,-.18,k*.26);
       // 图9 中空驾驶舱左右红橙外侧整流罩 + 哑黑内衬 + 标志性立起红耳！
       piece(deck,k*196,-52,-18,86,184,92,redBody,0,k*.18,-.16,k*.16);
       piece(deck,k*174,-46,8,34,166,64,blk,0,k*.16,-.16,k*.16);
       // 风挡两侧标志性红色向上尖耳（贴合图9轮廓）
       bar(deck,k*182,24,k*136,162,-44,36,24,redBody);
       bar(deck,k*168,26,k*128,154,-34,14,16,blk)
    }
    // 赛用高拱双泡透明风挡（1:1 复刻图9 尖圆高拱曲线，通透无阻挡，内透隐约蓝弧）
    const wHalf=Tall?138:172,tilt=-.32,z0=-52;
    // 风挡底缘微露车头晴空蓝涂装反光边
    piece(deck,0,104,-68,148,18,10,skyBlue,.24,0,tilt);
    const bubbleRows=[
       [126,38,1.00],[162,36,.92],[196,34,.81],[228,32,.67],[256,28,.49],[280,22,.28]
    ];
    for(const [ay,ah,wf] of bubbleRows){
       const az=z0+(ay-126)*Math.sin(-tilt);
       tint(deck,0,ay,az,wHalf*1.24*wf,ah,3,0xeaf5ff,.082,.22,0,tilt,0);
       for(const k of sides)tint(deck,k*(wHalf*.78*wf),ay,az+8*wf,wHalf*.48*wf,ah,3,0xeaf5ff,.078,.22,-k*.22,tilt,0)
    }
    const bPts=[
       [-wHalf*.98,108],[-wHalf*.92,162],[-wHalf*.79,210],[-wHalf*.58,252],
       [-wHalf*.30,282],[0,294],
       [wHalf*.30,282],[wHalf*.58,252],[wHalf*.79,210],[wHalf*.92,162],[wHalf*.98,108]
    ];
    for(let i=0;i<bPts.length-1;i++){
       const [x1,y1]=bPts[i],[x2,y2]=bPts[i+1];
       const mx=(x1+x2)*.5,my=(y1+y2)*.5,mz=z0+(my-126)*Math.sin(-tilt)+3;
       tint(deck,mx,my,mz,hypot(x2-x1,y2-y1)+2,4.8,3,0xffffff,.36,.68,0,tilt,atan2(y2-y1,x2-x1))
    }

    // 2) 跟随转向的 820RR 实车核心机械细节：银色 CNC 上联板 + 金色 KYB 倒叉 + 黑色横置钛尺 + 双刹车油杯 + 分离手把
    const dist=Tall?176:236,angle=spin*.046;
    place(controls,deck,0,-27,39,1,.096*spin,-.092,angle);
    // 银色镂空 CNC 上联板 + 中央转向柱大圆螺母 + 镂空减重孔
    piece(controls,0,-40,18,246,32,44,cncSil,.22);
    piece(controls,0,-52,24,126,22,34,cncSil,.18);
    dot(controls,0,-44,42,40,12,0x9aa6b2,.18);
    dot(controls,0,-44,49,22,8,blk);
    for(const k of sides){
       piece(controls,k*48,-40,41,22,12,4,blk);
       // 标志性金黄色 KYB 倒置减震筒 + 黑底金环蓝点调节顶盖！
       piece(controls,k*108,-98,4,46,118,46,kybGold,.28,0,-.14,0,disk);
       dot(controls,k*108,-36,24,48,16,kybGold,.32);
       dot(controls,k*108,-36,34,38,10,blk);
       dot(controls,k*108,-36,40,18,6,kybGold,.42);
       dot(controls,k*114,-30,42,7,4,0x38bbfa,.72);
       // 上联板左右立起的熏黑透明圆形刹车 / 离合油壶（图9标志性细节！）
       piece(controls,k*136,16,-2,30,36,30,0x1d232b,0,0,0,0,disk);
       piece(controls,k*136,36,-2,34,10,34,blk,0,0,0,0,disk);
       piece(controls,k*136,8,-2,26,18,26,0x9e7d3a,.28,0,0,0,disk);
       bar(controls,k*120,-18,k*136,-2,-2,7,7,carbonCol)
    }
    // 上联板正前方黑色横向赛用转向钛尺（方向阻尼器）
    bar(controls,-128,-4,128,-4,10,16,16,blk);
    piece(controls,0,-4,14,132,20,20,0x252c36);
    piece(controls,0,-4,25,68,6,3,cncSil,.28);

    for(const k of sides){
       // 下倾战斗分离式手把（Clip-on）+ 赛用多彩电控微动按键 + 右侧 MotoGP 刹车牛角护弓
       const y=-26+spin*k*18;
       bar(controls,k*108,-36,k*(dist-54),y,-2,20,20,blk);
       bar(controls,k*(dist-72),y,k*(dist+44),y,0,41,41,0x181c22);
       piece(controls,k*(dist+48),y,0,14,42,42,carbonCol);
       // 赛用多键电控开关总成（左蓝白键 / 右红黄键，还原图9！）
       piece(controls,k*(dist-62),y,2,40,56,48,blk);
       piece(controls,k*(dist-62),y+12,27,13,11,8,k>0?red:0x2574ff,.90);
       piece(controls,k*(dist-62),y-12,27,13,11,8,k>0?0xffcf26:0xe8f0f6,.86);
       // 竞技可调刹车 / 离合拉杆 + 右手 MotoGP 弯钩刹车护弓
       bar(controls,k*(dist-54),y+18,k*(dist+22),y+50-18*brake,-10,11,12,0x2a313b);
       if(k>0){
          bar(controls,dist+46,y,dist+64,y-4,-32,10,10,blk);
          bar(controls,dist+64,y-4,dist+42,y+6,-58,10,10,blk)
       }
       // 竞技碳纤流线外伸实时后视镜（仿赛专属：固定在车头整流罩双耳上，不随分离手把乱晃！）
       const u=k*(dist+(Tall?54:compact&&W<865?76:112)),V=Tall?94:84;
       bar(deck,k*176,12,u-k*34,V-20,-26,11,13,carbonCol);
       viewMirror(deck,u,V,-24,104,60,k>0?293:0,219);
       hold(controls,k,k*dist,y,17,0,.94,true)
    }
 }

 function ducatiV4Bars(c){
    // 迪卡杜 V4（ID 20 · 方案 B 杜卡迪竞速红）：1:1 复刻图5实车驾驶舱
    // 1) 车身固定层（deck）：拉丝银铝高油箱 + 银色五孔红芯快拆油箱盖 + 竞速红双侧整流罩 + 高拱黑边透明双泡风挡 + 碳纤流线后视镜
    const rosso=paint||0xe41919,alu=0xd6dee6,carbonCol=0x16191f,carbonMid=0x232934,goldFork=0xdca41c,blueCap=0x1284e8,whiteHi=0xf5f8fb;
    piece(deck,0,-190,82,256,158,196,alu,.18,0,-.22);
    piece(deck,0,-118,136,128,118,30,0xe6edf4,.22,0,-.26);
    // 图5 标志性银色 CNC 五孔快拆油箱盖 + 正中赛用鲜红锁芯！
    dot(deck,0,-142,158,80,12,alu,.26);
    dot(deck,0,-142,166,52,8,carbonCol);
    dot(deck,0,-142,171,22,7,0xe41919,.55);
    for(const k of sides){
       // 方案 B 拉丝银铝油箱肩部 + 竞速红整流罩外翼 + 碳纤内衬 + 车头双红耳
       piece(deck,k*118,-198,86,112,148,184,alu,.16,k*.14,-.22,k*.24);
       piece(deck,k*176,-152,58,64,142,96,carbonCol,0,k*.22,-.18,k*.26);
       piece(deck,k*196,-52,-18,86,184,92,rosso,0,k*.18,-.16,k*.16);
       piece(deck,k*174,-46,8,34,166,64,carbonCol,0,k*.16,-.16,k*.16);
       bar(deck,k*182,24,k*136,162,-44,36,24,rosso);
       bar(deck,k*168,26,k*128,154,-34,14,16,carbonCol)
    }
    // 高拱透明双泡风挡 + 标志性细黑胶包边（图5俯拍还原！）
    const wHalf=Tall?138:172,tilt=-.32,z0=-52;
    piece(deck,0,104,-68,144,16,10,carbonCol,0,0,tilt);
    const bRows=[[126,38,1.00],[162,36,.92],[196,34,.81],[228,32,.67],[256,28,.49],[280,22,.28]];
    for(const [ay,ah,wf] of bRows){
       const az=z0+(ay-126)*Math.sin(-tilt);
       tint(deck,0,ay,az,wHalf*1.24*wf,ah,3,0xeaf5ff,.082,.22,0,tilt,0);
       for(const k of sides)tint(deck,k*(wHalf*.78*wf),ay,az+8*wf,wHalf*.48*wf,ah,3,0xeaf5ff,.078,.22,-k*.22,tilt,0)
    }
    const rimPts=[
       [-wHalf*.98,108],[-wHalf*.92,162],[-wHalf*.79,210],[-wHalf*.58,252],
       [-wHalf*.30,282],[0,294],
       [wHalf*.30,282],[wHalf*.58,252],[wHalf*.79,210],[wHalf*.92,162],[wHalf*.98,108]
    ];
    for(let i=0;i<rimPts.length-1;i++){
       const [x1,y1]=rimPts[i],[x2,y2]=rimPts[i+1];
       const mx=(x1+x2)*.5,my=(y1+y2)*.5,mz=z0+(my-126)*Math.sin(-tilt)+3;
       piece(deck,mx,my,mz,hypot(x2-x1,y2-y1)+2,5.5,4,carbonCol,0,0,tilt,atan2(y2-y1,x2-x1))
    }

    // 2) 转向联动层（controls）：银色镂空 CNC 上联板 + Öhlins 金倒叉蓝盖电控顶帽 + 双油杯 + 红蓝黄绿按键 + 护弓
    const dist=Tall?176:238,angle=spin*.046;
    place(controls,deck,0,-27,39,1,.096*spin,-.092,angle);
    // 银色镂空 CNC 上联板 + 中央黑盖大转向柱盖 + 两侧斜向减重镂空槽
    piece(controls,0,-40,18,248,32,44,alu,.24);
    piece(controls,0,-52,24,126,22,34,alu,.20);
    dot(controls,0,-38,44,44,14,carbonCol);
    dot(controls,0,-38,53,24,8,carbonMid);
    for(const k of sides){
       piece(controls,k*48,-40,41,22,12,4,carbonCol,0,0,0,k*.22);
       // Öhlins 耀金倒叉 + 标志性天蓝色阳极氧化电子阻尼顶盖与黑电控线束（图5灵魂！）
       piece(controls,k*108,-98,4,46,118,46,goldFork,.28,0,-.14,0,disk);
       dot(controls,k*108,-36,24,48,16,alu,.24);
       dot(controls,k*108,-36,34,36,12,blueCap,.52);
       dot(controls,k*108,-36,42,14,10,carbonCol);
       bar(controls,k*108,-32,k*98,10,34,8,8,carbonCol);
       // 左右对称黑透明刹车 / 离合上泵油杯
       piece(controls,k*134,18,-2,30,36,30,0x1d232b,0,0,0,0,disk);
       piece(controls,k*134,38,-2,34,10,34,carbonCol,0,0,0,0,disk);
       piece(controls,k*134,10,-2,26,18,26,0x9e7d3a,.28,0,0,0,disk);
       bar(controls,k*120,-18,k*134,0,-2,7,7,carbonMid)
    }

    for(const k of sides){
       const y=-26+spin*k*18;
       bar(controls,k*108,-36,k*(dist-54),y,-2,20,20,alu,.22);
       bar(controls,k*(dist-72),y,k*(dist+44),y,0,41,41,0x181c22);
       // 图5 红黑配端帽 + 把套红斜线点缀
       piece(controls,k*(dist+45),y,0,8,44,44,0xe41919,.45);
       piece(controls,k*(dist+53),y,0,10,42,42,carbonCol);
       // 左侧蓝黄绿多键电控开关 / 右侧红色点火开关 + MotoGP 弯钩刹车护弓
       piece(controls,k*(dist-62),y,2,40,58,48,carbonCol);
       if(k<0){
          piece(controls,k*(dist-62),y+14,27,12,11,8,0x1e7aff,.92);
          piece(controls,k*(dist-54),y+3,27,12,11,8,0xffd226,.92);
          piece(controls,k*(dist-62),y-14,27,12,11,8,0x26d958,.90)
       }else{
          piece(controls,k*(dist-62),y+12,27,13,12,8,0xe41919,.92);
          piece(controls,k*(dist-62),y-12,27,11,10,8,whiteHi,.82);
          bar(controls,dist+46,y,dist+64,y-4,-32,10,10,carbonCol);
          bar(controls,dist+64,y-4,dist+42,y+6,-58,10,10,carbonCol)
       }
       bar(controls,k*(dist-54),y+18,k*(dist+22),y+50-18*brake,-10,11,12,carbonMid);
       // 固定在车头双耳上的碳纤流线实时后视镜（带细白 LED 边缘）
       const u=k*(dist+(Tall?54:compact&&W<865?76:112)),V=Tall?94:84;
       bar(deck,k*176,12,u-k*34,V-20,-26,11,13,carbonCol);
       piece(deck,u,V-28,-22,84,5,5,whiteHi,.68);
       viewMirror(deck,u,V,-24,104,60,k>0?293:0,219);
       hold(controls,k,k*dist,y,17,0,.94,true)
    }
 }

 function bars(c){
    if(id===20)return ducatiV4Bars(c);
    if(id===40)return g368Bars(c);
    if(id===41)return tx250Bars(c);
    if(id===42)return roadKingBars(c);
    if(id===43)return ktm1290Bars(c);
    if(id===44)return zx820Bars(c);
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
