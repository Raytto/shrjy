 // Draw the actual passenger in the adjoining seat. This also keeps them
 // visible in peripheral vision without making their scale depend on yaw.
 function rider(c){
    const right=c.motorSeat===1||c.motorSeat===3;
    const n=c.motorPeople?c.motorPeople[right?0:1]:c.passenger;
    if(two||air||marine||id===9||id===11)return;
    const scale=clamp(A*.00106,.72,1.015);
    trs(stand,A*(right?-.789:.789),-125,cabF+56,scale,scale,scale,PI+(right?.133:-.133),-.01,.026*spin);
    if(!n){
       piece(stand,0,-241,-120,399,503,122,carbon);
       piece(stand,0,56,-120,243,163,129,ink);
       piece(stand,0,56,-50,209,124,20,coal);
       piece(stand,0,-452,36,408,128,405,coal);
       for(const k of sides)piece(stand,k*164,-232,-57,43,435,49,body);
       return
    }
    const style=People.of(n);
    const stress=clamp(hit*.931+(n.panic||0)*.692);
    piece(stand,53,-206,-120,372,481,104,carbon);
    piece(stand,58,64,-127,237,173,101,coal);
    piece(stand,58,65,-68,212,148,18,slate);
    piece(stand,38,-584,-118,392,575,134,coal);
    piece(stand,3,-462,-24,363,177,229,slate);
    const turn=right?-.08+.053*sin(sim*.81)-.21*spin:-.462+clamp(Number(n.look)||0)*.509+.076*sin(sim*.947);
    place(post,stand,13,-303,14,535);
    cabActors.seated(style,post,sim,{yaw:turn,nod:-.048+.03*cos(sim*1.131),roll:.046*spin-.054*stress,
       shock:stress,offset:1.71,belt:right?1:-1,legs:true,hands:!right})
 }
 // Real front wheels remain in the world scene. The rim, gloved hands
 // and instrument panel turn together in the same foreground projection.
 function openWheelCockpit(c){
    // The steering rack is positive on a left turn. In the cab's Y-up
    // frame positive roll carries the top stripe and both hands left.
    const kart=c.def.kart,Q=kart?.69:.86,Y=Tall?-227:compact?-242:-271,angle=spin*(kart?.97:.806);
    anchor(deck,0,Y,-15,Q*s,.049,0,angle);
    if(kart){
       const n=24;
       for(let i=0;i<n;i++){
          const a=i*TAU/n,b=(i+1)*TAU/n;
          bar(deck,178*sin(a),153*cos(a),178*sin(b),153*cos(b),21,25,23,i===0||i===n-1?edge:rubber)
       }
       piece(deck,0,-103,0,36,94,18,carbon);
       piece(deck,0,-107,14,13,74,6,paint,.32);
       for(const j of sides)bar(deck,j*93,1,j*171,5,3,44,18,steel)
    }else{
       piece(deck,0,0,0,329,133,28,ink);
       piece(deck,0,-48,11,249,72,19,coal);
       piece(deck,0,-63,20,185,23,11,carbon);
       for(const j of sides){
          bar(deck,j*116,63,j*183,49,4,42,28,carbon);
          bar(deck,j*108,-66,j*179,-42,3,44,27,ink);
          bar(deck,j*182,48,j*185,-42,14,34,32,rubber);
          piece(deck,j*123,67,17,45,12,8,paint,.65);
          for(let u=0;u<3;u++){
             dot(deck,j*143,39-u*31,17,23,17,slate);
             dot(deck,j*143,39-u*31,26,16,9,[red,teal,gold][u],.75)
          }
          dot(deck,j*69,-60,19,30,15,steel);
          dot(deck,j*69,-60,29,24,13,ink);
          piece(deck,j*69,-56,37,4,11,3,edge,.88,0,0,j*.22)
       }
    }
    for(const j of sides){
       if(j>0&&phoneInRightHand)continue;
       place(arm,deck,j*(kart?180:187),-7,39,1,0,0,j*.082);
       bar(arm,2*j,-18,67*j,-189,-6,64,61,navy);
       bar(arm,11*j,-36,25*j,-82,7,64,44,paint);
       piece(arm,0,-4,3,59,102,44,coal);
       piece(arm,-5*j,15,17,53,66,31,ice);
       piece(arm,0,-21,21,53,23,18,slate);
       piece(arm,0,-22,32,43,8,6,paint,.35);
       for(let k=0;k<3;k++)piece(arm,-j*(16+k*2),40-k*13,32,37,11,16,k===0?paint:alloy,0,0,0,j*.05);
       piece(arm,-27*j,5,31,26,35,27,rubber,0,0,0,-j*.35)
    }
    cluster(c)
 }
 function cluster(c){
    if(id===48){
       // 赛博出租 · Cybercab：100% 无方向盘正中超大 2:1 窄边框悬浮横屏（独占 512×256 全分辨率高清画面！）
       const w=Tall?340:narrow?400:448,h=w*.5;
       place(consoleM,deck,0,Tall?10:18,74,Tall?.86:.94,0,-.13);
       // 极简短悬臂支架
       piece(consoleM,0,-h*.5-22,-22,52,58,42,0x141820);
       // 极窄哑光黑金属背壳边框
       piece(consoleM,0,0,-4,w+16,h+14,16,0x0e1218);
       piece(consoleM,0,0,4,w+8,h+7,8,0x1d232d);
       // 全尺寸 512×256 车机大屏（行程·控制 / FSD 实时导航 / CYBERCAB 待机 3页可切）
       screen(consoleM,0,0,11,w,h,0,0,512,256);
       return
    }
    if(id===42){
       const w=162,h=63,chrome=0xeef4f8,chromeHi=0xf8fbff;
       place(consoleM,deck,0,-48,118,.92,0,-.36);
       // 镀铬流线中控仪表底座 + 抛光镀铬表圈
       piece(consoleM,0,-2,-5,w+36,h+22,22,0x22262c);
       piece(consoleM,0,-1,3,w+24,h+16,14,chrome,.22);
       piece(consoleM,0,0,9,w+14,h+10,8,0x14171c);
       // 上缘纤薄镀铬遮阳檐（防止反光，不遮视野）
       piece(consoleM,0,h*.5+8,10,w+22,6,22,chromeHi,.24);
       screen(consoleM,0,0,15,w,h,0,128,332,128);
       // 底部精致镀铬压条与刹车/警示氛围灯带
       const rev=!c.rig&&reverseGear(c),warning=hp<.243,stopping=!c.rig&&brake>.25&&!rev;
       piece(consoleM,0,-h*.5-8,10,w+14,5,12,chrome,.20);
       piece(consoleM,0,h*.5+7,22,w*.48,2.8,2.5,stopping?red:warning?orange:0xffb84d,stopping?1:.62);
       return
    }
    if(id===45){
       const w=166,h=65,rev=!c.rig&&reverseGear(c),stopping=!c.rig&&brake>.25&&!rev;
       place(consoleM,deck,0,66,54,.93,0,-.18);
       piece(consoleM,0,0,-4,w+24,h+18,22,0x14181e);
       piece(consoleM,0,0,5,w+14,h+11,10,0x252e3a);
       piece(consoleM,0,h*.5+9,11,w+18,7,28,0x171c23);
       // 底部电光蓝科技线条点缀
       piece(consoleM,0,-h*.5-6,10,w*.68,3.2,4,0x1d88ff,.72);
       screen(consoleM,0,0,12,w,h,0,128,332,128);
       piece(consoleM,0,h*.5+8,25,w*.45,3,3,stopping?red:0x3ad8ff,stopping?1:.78);
       return
    }
    if(id===41){
       const w=164,h=64,rev=!c.rig&&reverseGear(c),stopping=!c.rig&&brake>.25&&!rev;
       place(consoleM,deck,0,38,68,.92,0,-.22);
       piece(consoleM,0,2,-8,w+40,h+24,30,0x12161c);
       piece(consoleM,0,0,4,w+20,h+14,12,0x2a333e);
       piece(consoleM,0,h*.5+11,10,w+32,9,36,0x181e26);
       for(const k of sides)piece(consoleM,k*(w*.5+12),0,8,6,h+4,8,0xc4cdd6,.18);
       screen(consoleM,0,0,13,w,h,0,128,332,128);
       piece(consoleM,0,h*.5+10,27,w*.42,3,3,stopping?red:0x38dcff,stopping?1:.75);
       return
    }
    if(id===43){
       const w=150,h=58,rev=!c.rig&&reverseGear(c),stopping=!c.rig&&brake>.25&&!rev;
       place(consoleM,controls,0,44,-22,.94,0,-.24);
       piece(consoleM,0,0,-5,w+20,h+16,18,0x14171c);
       piece(consoleM,0,0,3,w+10,h+9,8,0x252b34);
       // 街车顶部窄橙色换挡提示灯带
       const revbar=max(startBand(c),c.dynamics?.rev??clamp((v/(c.def?.speed||45)/1.34*6.91)%1));
       piece(consoleM,0,h*.5+7,9,w+14,5,16,0x181c22);
       piece(consoleM,0,h*.5+7,17,w*.56,3.4,3,stopping||revbar>.88?red:0xff5a00,stopping||revbar>.88?1:.75);
       screen(consoleM,0,0,10,w,h,0,128,332,128);
       return
    }
    if(id===46){
       const w=164,h=64,rev=!c.rig&&reverseGear(c),stopping=!c.rig&&brake>.25&&!rev;
       place(consoleM,deck,0,66,44,.94,0,-.20);
       piece(consoleM,0,0,-5,w+18,h+14,16,0x11151b);
       piece(consoleM,0,0,3,w+10,h+8,6,0x242c38);
       const revbar=max(startBand(c),c.dynamics?.rev??clamp((v/(c.def?.speed||52)/1.34*6.91)%1));
       for(let i=-3;i<=3;i++){
          const on=revbar>(i+4)/8.5;
          piece(consoleM,i*16,h*.5+6,9,9,3.5,3,stopping||i>=1?red:0xf4f8fc,on||stopping?1:.18)
       }
       screen(consoleM,0,0,9,w,h,0,128,332,128);
       return
    }
    if(id===44){
       const w=164,h=64,rev=!c.rig&&reverseGear(c),stopping=!c.rig&&brake>.25&&!rev;
       place(consoleM,deck,0,66,44,.94,0,-.20);
       piece(consoleM,0,0,-5,w+18,h+14,16,0x11151b);
       piece(consoleM,0,0,3,w+10,h+8,6,0x242c38);
       // 顶部竞赛红蓝 LED 换挡提示灯珠排
       const revbar=max(startBand(c),c.dynamics?.rev??clamp((v/(c.def?.speed||50)/1.34*6.91)%1));
       for(let i=-3;i<=3;i++){
          const on=revbar>(i+4)/8.5;
          piece(consoleM,i*16,h*.5+6,9,9,3.5,3,stopping||i>=2?red:0x38bbfa,on||stopping?1:.18)
       }
       screen(consoleM,0,0,9,w,h,0,128,332,128);
       return
    }
    const w=air?218:two?159:race?207:189,h=w*.386;
    const k=air?.21:two?.13:.02;
    place(consoleM,deck,0,two?49:5,two?108:-2,two?.928:1,0,-k);
    piece(consoleM,0,0,-1,w+45,h+20,37,ink);
    piece(consoleM,0,-1,9,w+31,h+17,23,body);
    piece(consoleM,0,0,18,w+18,h+14,13,steel);
    piece(consoleM,0,0,24,w+14,h+10,11,ink);
    screen(consoleM,0,0,31,w,h,0,128,332,128);
    piece(consoleM,0,h*.5+10,13,w+24,9,57,coal);
    const rev=!c.rig&&reverseGear(c);
    const warning=hp<.243,stopping=!c.rig&&brake>.25&&!rev;
    const revbar=race?max(startBand(c),c.dynamics?.rev??clamp((v/(c.def?.speed||35)/1.34*6.91)%1+max(0,c.engineLoad||0)*.091)):0;
    const meter=stopping||revbar>.944?red:rev?ice:warning?orange:air?led:edge;
    piece(consoleM,0,h*.5+9,41,w*.592,3.7,3,meter,stopping?1:.589);
    if(race||air||kind===3||two){
       const count=two?3:6,flow=race?revbar:max(startBand(c),clamp(v/(c.def?.speed||[1,20,16,34][c.support])/1.33));
       for(let k of sides){
          for(let i=0;i<count;i++){
             const q=k*(w*.278+6.67+i*6.86),active=i<flow*count;
             const hue=stopping?red:rev?ice:warning?orange:active?(i>count-2?orange:led):coal;
             piece(consoleM,q,h*.5+9,43,4.65,4.7,3,hue,active||stopping||rev||warning?.98:.219)
          }
       }
    }
    if(!two){
       for(let k of sides){
          piece(consoleM,k*(w*.5+17),0,15,13,h+12,16,coal,0,0,0,-k*.083);
          piece(consoleM,k*(w*.5+14),8,24,4,h*.724,6,paint,.38);
          piece(consoleM,k*(w*.5+17),-h*.416,26,4.1,4,3,alloy)
       }
    }
 }
 function vent(m,x,y,z,r=1){
    place(post,m,x,y,z,r);
    piece(post,0,0,0,117,56,13,steel);
    piece(post,0,0,6,109,51,11,ink);
    for(let j=-1;j<2;j++)piece(post,0,j*11,11,96,5,7,slate,0,0,-.23);
    piece(post,-11,0,17,17,10,6,alloy)
 }
 function info(x,y,z,scale,angle,reverse){
    place(post,deck,x,y,z,scale,angle,-.087);
    piece(post,0,0,-10,177,118,25,ink);
    piece(post,0,0,1,159,114,14,steel);
    piece(post,0,0,7,152,106,13,coal);
    if(reverse){
       // The same rear strip is inset here while backing up. Guide arms respond
       // to steering. The clearance between obstacles is deliberately not inferred.
       screen(post,-5,2,14,133,86,148,0,216,126);
       for(let k of sides){
          const x=-5+43*k,u=-5+23*k+11*spin;
          bar(post,x,-35,u,1,16,2.1,.72,teal,.96);
          for(let i=0;i<3;i++){
             const q=-5+k*(24+i*9)+spin*(10-i*4);
             piece(post,q,-1-i*14,16.7,9.7,2.68,.96,i===2?red:i?gold:teal,.94)
          }
       }
       piece(post,-5,-40,18,31,3,2,red,.981)
    }else screen(post,-5,0,14,125,91,336,128,176,128);
    for(let i=0;i<3;i++)piece(post,65,27-26*i,16,8,13,6,i===0?led:i===1?edge:paint,.73)
 }
 function deckBody(c){
    if(two)return;
    if(id===48){
       // Cybercab 极简无方向盘横向深炭灰中控台 + 贯穿全宽拉丝亮银装饰槽
       const X=(A+28)/s;
       piece(deck,0,-292,-44,X*2.32,490,78,0x11151b);
       piece(deck,0,-124,-18,X*2.24,142,64,0x222730);
       piece(deck,0,-78,-22,X*2.26,64,86,0x272d37,0,0,-.06);
       // 贯穿全宽拉丝亮银装饰槽与暗槽细缝
       piece(deck,0,-96,24,X*2.22,12,8,0xd8e0ea,.28);
       piece(deck,0,-88,22,X*2.22,6,8,0x0b0e13);
       piece(deck,0,-108,20,X*2.24,9,10,0x161b23);
       return
    }
    const X=(A+26)/s;
    const high=marine?39:air?46:race?18:0;
    piece(deck,0,-299,-41,X*2.3,527,78,ink);
    piece(deck,0,-135+high,-17,X*2.18,165,57,body);
    piece(deck,0,-81+high,-26,X*2.22,82,89,coal,0,0,-.088);
    piece(deck,0,-84+high,19,X*2.28,14,6,edge,.249);
    piece(deck,0,-101+high,16,X*2.36,11,8,ink);
    for(let k of sides){
       const x=k*(X+135)*.5,L=X-116;
       const y=air?-34:marine?-12:-32,r=k*(air?.158:marine?.077:race?.038:.015);
       piece(deck,x,y,-34,L,42,69,body,0,0,0,r);
       piece(deck,x,y+16,-17,L,19,35,marine?edge:slate,0,0,0,r);
       piece(deck,x,y+13,6,L,7,16,kind===6||id===4?paint:coal,0,0,0,r);
       piece(deck,x,y-24,12,L,16,6,paint,.458,0,0,r);
       piece(deck,x,y-29,18,L,2.5,3,edge,.472,0,0,r);
       if(!Tall&&(race||air||id===6)){
          piece(deck,k*298,-14,17,244,4,4,led,.877,0,0,r);
          for(let i=0;i<6;i++)piece(deck,k*(342+i*14),-66,25,6,24,11,i<3?paint:slate,.32,0,0,-.401)
       }
       if((id===4||kind===5||id===14)&&!Tall){
          piece(deck,k*232,-24,19,79,22,18,steel);
          for(let i=0;i<4;i++)piece(deck,k*(207+i*16),-22,29,8,22,6,i%2?paint:ink,.246,0,0,-.454)
       }
       if(!Tall){
          piece(deck,k*146,-25,11,52,76,47,coal,0,0,0,k*.414);
          piece(deck,k*159,-28,31,13,68,9,edge,.212,0,0,k*.48);
          if(k<0&&A/s>454)vent(deck,-328,-54,19,.98);
          if(k>0&&A/s>682)vent(deck,546,-58,20,1.21)
       }
    }
    if(id===19){
       for(let k of sides){
          bar(deck,k*107,46,k*155,74,-42,7,10,slate);
          bar(deck,k*155,74,k*198,77,-42,6,11,body);
          for(let j=0;j<5;j++){
             const X=k*(126+j*14.1),Y=44+j*5.2;
             piece(deck,X,Y,-36,8,4.5,6,(k<0?v:abs(c.vy||0)*3.46)>j*8?cyan:slate,.89,0,0,k*.392)
          }
       }
    }
    piece(deck,0,-57,7,396,103,32,ink);
    piece(deck,0,-32,-15,304,137,41,coal);
    if(!Tall&&!narrow){
       const x=kind===4?338:air?331:348;
       const y=kind===1||kind===6?28:compact?21:kind===4?19:air?16:3;
       if(kind===1){
          piece(deck,x,-21,33,79,92,44,ink);
          piece(deck,x,y+52,53,126,11,35,gold,.72)
       }
       info(x,y,68,kind===1?.844:kind===6?.864:air?.794:.772,-.091,!c.rig&&kind!==4&&kind!==5&&kind!==6&&reverseGear(c));
       if(kind===6){
          for(let i=0;i<4;i++){
             piece(deck,x-53+36*i,-46,51,33,25,24,coal);
             piece(deck,x-53+36*i,-41,66,24,7,8,[red,blue,teal,gold][i],c.siren&&i<2?.97:.608)
          }
       }else if(air||kind===5||kind===4){
          for(let i=0;i<5;i++)piece(deck,-368+32*i,6+13*(i%2),11,22,14,8,i%2?led:edge,.86);
       }
    }
    if((id===1||kind===4)&&!narrow){
       const u=id===1?paint:teal;
       for(let j=0;j<10;j++)piece(deck,-453+j*17,-3,12,12,9,7,j<v*.47?u:slate,.753)
    }
    if(kind===6||marine||id===4){
       for(let k of sides)for(let j=0;j<3;j++)piece(deck,k*(213+15*j),-42,35,7,16,6,j===0&&hp<.48?red:j===1?led:edge,.79)
    }
 }
