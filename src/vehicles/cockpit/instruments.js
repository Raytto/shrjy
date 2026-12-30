 function print(g,x,y,str,px,c,align='center',face='Arial'){
    g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';
    g.font='900 '+px+'px '+face+',sans-serif';g.fillText(str,x,y)
 }
 function band(g,x,y,w,h,n,ratio,c){
    const L=w/n;
    for(let j=0;j<n;j++){
       g.fillStyle=(j+.39)/n<ratio?j>n*.876?'#ff8054':c:'#264053';
       g.fillRect(x+j*L,y,L-2,h)
    }
 }
 function dial(g,x,y,r,f,c){
    g.save();g.translate(x,y);g.lineCap='butt';
    const a=-3.76,T=4.42;
    g.lineWidth=5;g.beginPath();g.arc(0,0,r-3,a,a+T);g.strokeStyle='#294154';g.stroke();
    if(f>.003){
       g.beginPath();g.arc(0,0,r-3,a,a+T*f);
       g.strokeStyle=c;g.stroke()
    }
    for(let i=0;i<13;i++){
       const q=a+T*i/12,b=r-(i%3?8:12);
       g.beginPath();g.moveTo(cos(q)*(r+1),sin(q)*(r+1));g.lineTo(cos(q)*b,sin(q)*b);
       g.strokeStyle=i>10?'#ff8058':'#d2e5e7';g.lineWidth=i%3?1.71:2.86;g.stroke()
    }
    g.rotate(a+T*f);g.fillStyle='#ff6b37';g.fillRect(-5,-2,r-8,4);
    g.fillStyle='#e6ffff';g.fillRect(-3.5,-3.5,7,7);g.restore()
 }
 function horizon(g,c,x,y,r){
    g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();g.translate(x,y);g.rotate(-c.roll);
    const p=clamp(1.8*c.pitch,-.59,.59)*r;
    g.fillStyle='#2d7d9b';g.fillRect(-r,-r,2*r,p+r);
    g.fillStyle='#8e4c2b';g.fillRect(-r,p,2*r,r-p);
    g.fillStyle='#e0fff5';g.fillRect(-r,p-1,2*r,2);
    for(let k of sides)for(let j=1;j<4;j++)g.fillRect(-5-j%2*4,p+k*j*9,10+j%2*8,1.5);
    g.restore();g.fillStyle='#fff2a7';g.fillRect(x-26,y-1,16,3);g.fillRect(x+10,y-1,16,3);g.fillRect(x-2,y-2,5,5)
 }
 // A short, one-shot needle check and exterior sweep share the entry timer.
 // The digital speed and selected gear always use the physical movement.
 function startBand(c){
    const u=typeof GaragePlus!=='undefined'&&GaragePlus.ignition?GaragePlus.ignition(c):-1;
    if(u<=0)return 0;
    const a=clamp(u/.407),b=clamp((u-.407)/.593);
    return a*a*(3-2*a)-b*b*(3-2*b)
 }
 // Small auxiliary display. The silhouette is sampled in vehicle space:
 // the two front corners at the top correspond to the actual damaged side.
 function roadMonitor(g,c,cool,test){
    const stamp=typeof GarageWear==='undefined'?null:GarageWear.stamp?.(c);
    const marks=id===47?StreetDamage.stamp(c):null;
    const hurting=hp<.993&&(marks?.mask?marks.wear:stamp?.zones);
    const bump=(c.travelPeak||0)>.012||!c.grounded;
    const W=id===47?17:id===4?24:22,x=47,y=65;
    g.save();
    g.beginPath();g.rect(0,0,176,128);g.clip();
    g.fillStyle='#0d1a27';g.fillRect(0,0,176,128);
    g.strokeStyle='#1c3544';g.lineWidth=1.6;
    for(let i=-7;i<9;i++){
       g.beginPath();g.moveTo(i*17,0);g.lineTo(i*17+97,128);g.stroke()
    }
    g.save();g.translate(x,y);
    const tip=id===47?3:id===4?4:9;
    g.beginPath();g.moveTo(-W+tip,-43);g.lineTo(W-tip,-43);g.lineTo(W,-34);
    g.lineTo(W,33);g.lineTo(W-5,42);g.lineTo(-W+5,42);
    g.lineTo(-W,33);g.lineTo(-W,-34);g.closePath();
    g.fillStyle='#35637b';g.fill();g.strokeStyle=cool;g.lineWidth=3.2;g.stroke();
    if(id===47){
       g.fillStyle=tone(paint);g.fillRect(-W+1,-37,2*W-2,19);
       g.fillStyle='#081929';g.fillRect(-W+3,-34,2*W-6,7);g.fillRect(-W+3,-13,2*W-6,51);
       g.fillStyle=cool;g.fillRect(-W-4,-18,2*W+8,4);
       g.fillStyle='#41596c';
       for(let i=-1;i<2;i++)g.fillRect(i*7-1,-11,2,47)
    }else{
       g.fillStyle='#0e2631';g.beginPath();g.moveTo(-W+3,-17);g.lineTo(W-3,-17);
       g.lineTo(W-7,-4);g.lineTo(-W+7,-4);g.closePath();g.fill();
       g.fillRect(-W+7,18,(W-7)*2,9);
       g.fillStyle=tone(paint);g.fillRect(-W+7,-32,(W-7)*2,6);
    }
    g.fillStyle='#ff7757';g.fillRect(-W+2,33,9,5);g.fillRect(W-11,33,9,5);
    if(hurting)for(let i=0;i<hurting.length;i++){
       const dmg=hurting[i];
       if(dmg<.003)continue;
       const side=i%2?1:-1,m=i>>1;
       g.fillStyle=dmg>.149?'#ff6641':dmg>.045?'#ff9c34':'#ffe36a';
       const h=hurting.length===8?19:25;
       g.fillRect(side*(W-8)-5,m*h-36,10,h-3)
    }
    for(let i=0;i<4;i++){
       const q=c.susp?.[i]||0,k=i%2?1:-1;
       g.save();g.translate(k*(W+9),(i<2?-25:26)-q*45);
       if(i<2)g.rotate(c.wheels?.[i]?.turn??-(c.turn||0));
       g.fillStyle=abs(q)>.122?'#ff7843':abs(q)>.037?'#ffcb49':test>.5?'#eeffff':cool;
       if(id===47&&i>=2){
          g.fillRect(-6.2,-9,5,18);g.fillRect(1.2,-9,5,18)
       }else g.fillRect(-4.6,-10,9.2,20);
       g.restore()
    }
    g.restore();
    const warn=hurting&&hp<.861,trip=c.trip||0;
    const name=warn?'HULL':bump?(c.grounded?'TRAVEL':'AIR'):id===4?'TRAIL':'TRIP';
    const number=warn?round(hp*100)+'%':bump?round((c.travelPeak||0)*1000):trip>=1000?(trip/1000).toFixed(trip>=10000?1:2):round(trip);
    print(g,130,28,name,name.length>5?17:20,warn?'#ffc373':cool);
    print(g,130,65,''+number,max(17,min(35,123/max(1,String(number).length))),warn&&hp<.34?'#ff8564':'#efffff');
    if(!warn)print(g,130,98,bump?'mm':trip>=1000?'km':'m',22,cool);
    else band(g,96,93,68,11,8,hp,hp<.35?'#ff6644':cool);
    g.restore()
 }
 function raceDial(g,c,rpm,gear,cool,alert){
    // One instrument texture update, shared with the main speed digits.
    g.save();
    const led=alert?'#ff6948':cool;
    for(let k of sides){
       const x=k<0?49:279,y=66;
       g.save();g.translate(x,y);g.beginPath();
       if(id===6)g.arc(0,0,40,0,TAU);
       else{
          g.moveTo(-35,28);g.lineTo(-35,-19);g.lineTo(-17,-39);
          g.lineTo(26,-39);g.lineTo(37,-25);g.lineTo(37,29);g.closePath()
       }
       g.fillStyle=id===6?'#112f42':'#172a39';g.fill();
       g.strokeStyle='#294353';g.lineWidth=3.2;g.stroke();
       if(k<0){
          g.fillStyle=rpm>.872?'#ff7042':led;
          g.fillRect(-20,-38,40,4);
          print(g,0,-1,gear,53,rpm>.873?'#ff8648':cool);
          print(g,0,41,'GEAR',16,'#b9d5de')
       }else{
          g.strokeStyle=led;g.lineWidth=4.6;g.beginPath();
          g.arc(0,0,37,-3.58,-3.58+3.992*hp);g.stroke();
          print(g,0,-2,round(hp*100)+'%',22,led);
          band(g,-29,20,59,7,7,hp,led)
       }
       g.restore()
    }
    g.restore()
 }
 // Blue-ring analog speed and shaft dials flank a large speed display.
 // Read the six-speed driveline, including shift dips and coasting in gear.
 function truckDials(g,c,kmh,rev,gear,stop,test){
    const idle=c.motorEnergy===0?0:c.dynamics?.rpm??rev*3600;
    const rpm=clamp(max(test,idle/3600));
    const sel=gear==='D'?'D'+(c.dynamics?.gear||1):gear;
    g.fillStyle='#071322';g.fillRect(0,0,332,128);
    g.fillStyle='#132c41';g.fillRect(108,8,116,111);
    g.fillStyle='#091622';g.fillRect(111,11,110,105);
    for(const x of [53,279]){
       g.strokeStyle='#668599';g.lineWidth=4;
       g.beginPath();g.arc(x,59,48,0,TAU);g.stroke()
    }
    dial(g,53,59,45,max(test,clamp(kmh/110)),'#72cef8');
    dial(g,279,59,45,rpm,rpm>.91?'#ff693a':'#ffc36d');
    g.fillStyle='#071322';g.fillRect(22,87,62,33);g.fillRect(247,87,64,33);
    print(g,53,103,sel,29,gear==='R'?'#81deff':'#ffca73');
    print(g,279,102,''+round(idle),23,rpm>.91?'#ff9762':'#ffc36d');
    print(g,166,57,String(kmh),kmh>99?57:72,'#f5faff');
    print(g,166,99,stop?'BRAKE':'KM/H',18,stop?'#ff7954':'#ffc36d')
 }
 function drawCybercabGraffitiMini(g,x,y,sc,col){
    g.save();g.translate(x,y);g.scale(sc,sc);
    g.strokeStyle=col;g.lineWidth=11;g.lineCap='round';g.lineJoin='round';
    const strokes=[
      [[-310,-28],[-356,8],[-292,10]],
      [[-286,-30],[-270,2],[-248,-34]],[[-268,2],[-288,52]],
      [[-228,-56],[-242,16]],[[-236,-16],[-200,-20],[-222,0],[-192,10],[-242,18]],
      [[-174,-22],[-128,-26]],[[-168,-22],[-186,12],[-134,6]],[[-176,-4],[-138,-8]],
      [[-116,-24],[-128,18]],[[-118,-22],[-76,-28],[-108,-2],[-74,20]],
      [[-38,-26],[-80,6],[-22,12]],
      [[-6,16],[34,-36],[42,18]],[[-14,0],[54,-8]],
      [[84,-76],[62,16]],[[66,-12],[118,-18],[80,14],[126,8]],
      [[-46,-18],[16,62]],[[42,-8],[136,-20]]
    ];
    for(const s of strokes){
      g.beginPath();g.moveTo(s[0][0],s[0][1]);
      for(let i=1;i<s.length;i++)g.lineTo(s[i][0],s[i][1]);
      g.stroke()
    }
    g.restore()
 }
 function cybercabAtlas(g,c,kmh){
    const ui=window.CybercabUI||{mode:'trip',simAudio:false};
    const mode=ui.mode||'trip',simOn=!!ui.simAudio;
    const info=typeof MotorNet!=='undefined'&&MotorNet.curb?.cyberInfo?MotorNet.curb.cyberInfo():null;
    const dstName=info?.name||'待选目的地';
    const leftM=info?.left??0,totalM=info?.meter??0;
    const leftStr=leftM>=1000?(leftM/1000).toFixed(1)+' km':leftM>0?round(leftM)+' m':'--';
    const etaMin=leftM>0?max(1,ceil(leftM/580)):0;
    const bat=c.motorEnergy!=null?round(c.motorEnergy):94;
    const exitKey=typeof SceneKeys!=='undefined'&&SceneKeys.label?SceneKeys.label('ride','F'):'F';

    g.save();
    if(mode==='welcome'){
       // 界面 3：暗黑极简 CYBERCAB 涂鸦待机欢迎屏
       g.fillStyle='#050608';g.fillRect(0,0,512,256);
       print(g,18,18,'FSD AUTOPILOT',10,'#6e7b8e','left');
       print(g,494,18,bat+'% · '+(simOn?'模拟声浪：开':'静音行驶')+' · 23°C',10,'#7b8b9e','right');
       drawCybercabGraffitiMini(g,322,120,.66,'#e8eef6')
    }else if(mode==='fsd'){
       // 界面 2：FSD 实时 3D 车道感知 + 成都路线导航
       g.fillStyle='#0a1018';g.fillRect(0,0,512,256);
       g.fillStyle='#0f1722';g.fillRect(0,0,215,222);
       g.fillStyle='#3fb8ff';g.beginPath();g.arc(22,24,6.5,0,TAU);g.fill();
       print(g,35,24,info?.active?'FSD 自动驾驶中':'FSD 就绪待命',11,'#eaf4ff','left');
       print(g,18,74,String(kmh),46,'#ffffff','left');
       print(g,kmh>=100?116:kmh>=10?84:54,84,'km/h',11,'#8da3bc','left');
       const sw=clamp((c.turn||0)*35,-24,24);
       g.strokeStyle='rgba(130,170,220,.38)';g.lineWidth=2;
       g.beginPath();g.moveTo(58+sw*.4,110);g.lineTo(14,222);g.stroke();
       g.beginPath();g.moveTo(157+sw*.4,110);g.lineTo(201,222);g.stroke();
       g.fillStyle='rgba(56,184,255,.32)';
       g.beginPath();
       g.moveTo(88+sw*.5,112);g.lineTo(127+sw*.5,112);
       g.lineTo(148,220);g.lineTo(67,220);g.closePath();g.fill();
       g.strokeStyle='rgba(120,220,255,.72)';g.lineWidth=2;
       const phase=(sim*(1+kmh*.08))%1;
       for(let i=0;i<3;i++){
          const f=(i+phase)/3,y0=114+f*92,y1=min(214,y0+16);
          g.beginPath();g.moveTo(107+sw*(1-f)*.4,y0);g.lineTo(107+sw*(1-f-.15)*.4,y1);g.stroke()
       }
       g.fillStyle='#d4b164';g.fillRect(91,170,33,46);
       g.fillStyle='#16212e';g.fillRect(95,180,25,13);
       g.fillStyle='#223042';g.fillRect(215,0,2,222);
       g.fillStyle='#121923';g.fillRect(217,0,295,222);
       g.strokeStyle='#222f40';g.lineWidth=5;
       for(let gx=240;gx<510;gx+=55){g.beginPath();g.moveTo(gx,0);g.lineTo(gx,222);g.stroke()}
       for(let gy=44;gy<222;gy+=48){g.beginPath();g.moveTo(217,gy);g.lineTo(512,gy);g.stroke()}
       g.strokeStyle='#38d8ff';g.lineWidth=6;g.lineCap='round';g.lineJoin='round';
       g.beginPath();g.moveTo(295,204);g.lineTo(295,132);g.lineTo(405,132);g.lineTo(405,72);g.stroke();
       g.fillStyle='#ffd15c';g.beginPath();g.arc(405,72,7,0,TAU);g.fill();
       g.fillStyle='rgba(12,19,29,.93)';g.fillRect(228,12,272,48);
       g.strokeStyle='#344c66';g.lineWidth=1.5;g.strokeRect(228,12,272,48);
       print(g,240,28,dstName.slice(0,14),14,'#ffffff','left');
       print(g,240,47,info?.active&&leftM>0?'剩余 '+leftStr+' · 约 '+etaMin+' 分钟 · 自动驾驶':'按 M 打开地图选择目的地',10,'#6ce0ff','left');
       g.fillStyle='rgba(10,16,24,.88)';g.fillRect(228,192,272,22);
       print(g,364,203,'地图(M)  ·  '+(simOn?'模拟声浪：关(R)':'模拟声浪：开(R)')+'  ·  下车('+exitKey+')',10,'#a8bed6')
    }else{
       // 界面 1（默认主屏）：赛博出租行程与控制中心（打开地图(M) / 模拟声浪：开(R)↔关(R) / 下车(F)）
       g.fillStyle='#0c141e';g.fillRect(0,0,512,256);
       g.fillStyle='#182433';g.fillRect(0,0,512,32);
       g.fillStyle='#4be7b5';g.beginPath();g.arc(20,16,5,0,TAU);g.fill();
       print(g,32,16,'CYBERCAB · 全自动驾驶',12,'#eef5ff','left');
       print(g,496,16,'电量 '+bat+'% · '+kmh+' km/h',11,'#a4b7cc','right');
       g.fillStyle='rgba(255,255,255,.045)';g.fillRect(16,42,274,170);
       g.strokeStyle='rgba(218,180,98,.45)';g.lineWidth=1.5;g.strokeRect(16,42,274,170);
       print(g,30,64,'当前目的地',11,'#e6c26e','left');
       print(g,30,98,dstName.slice(0,10),21,'#ffffff','left');
       print(g,30,130,leftM>0?'剩余 '+leftStr+' · 约 '+etaMin+' 分钟':'停靠待命 · 按 M 打开地图',12,'#8fa6c2','left');
       const prog=totalM>1?clamp(1-leftM/totalM,0.06,1):.08;
       g.fillStyle='#1d2b3b';g.fillRect(30,154,244,9);
       g.fillStyle='#4be7b5';g.fillRect(30,154,244*prog,9);
       print(g,30,186,simOn?'模拟声浪：静谧头等舱运行中':'绝对静音行驶 · 仅保留环境音',10,'#c0d0e2','left');
       const cards=[
         [info?.active?'改目的地(M)':'打开地图(M)','#24405a','#76d4ff',44],
         [simOn?'模拟声浪：关(R)':'模拟声浪：开(R)',simOn?'#174736':'#262d38',simOn?'#4be7b5':'#6f7c8e',102],
         ['下车('+exitKey+')','#3a2b20','#ffd275',160]
       ];
       for(const [lbl,fill,col,by] of cards){
          g.fillStyle=fill;g.fillRect(306,by,190,48);
          g.strokeStyle=col;g.lineWidth=1.5;g.strokeRect(306,by,190,48);
          print(g,401,by+25,lbl,13,'#ffffff')
       }
    }
    // 底部 3 页统一切换 Dock（按 C 切换页面）
    g.fillStyle='rgba(10,14,20,.95)';g.fillRect(0,222,512,34);
    g.fillStyle='#253244';g.fillRect(0,222,512,1.5);
    const tabs=[['trip','行程 · 控制'],['fsd','FSD 导航'],['welcome','待机标']];
    tabs.forEach(([k,lbl],idx)=>{
       const act=mode===k,bx=26+idx*160;
       g.fillStyle=act?'rgba(226,184,92,.24)':'rgba(255,255,255,.04)';
       g.fillRect(bx,227,142,24);
       g.strokeStyle=act?'#e6c26e':'#324256';g.lineWidth=1.2;g.strokeRect(bx,227,142,24);
       print(g,bx+71,239,(act?'● ':'')+lbl,11,act?'#ffe29a':'#9ab0c8')
    });
    g.restore();
    dialSpeed=kmh;dialMode=statusMode(c);dialHealth=round(hp*100);dialCyberVer=ui.ver;
    chip.needsUpdate=true;clock=sim;atlasStep++
 }
 function atlas(c,kmh){
    const g=inkwell,cool=tone(led),warm=tone(edge);
    if(id===48)return cybercabAtlas(g,c,kmh);
    const flow=clamp(v/(c.def?.speed||[1,20,16,34][c.support])/1.34);
    const test=startBand(c);
    const gear=flow*6.91,phase=gear-floor(gear),driveLoad=clamp(c.engineLoad||0);
    const revs=kind===5||two&&!c.def?.motorbike||air||marine?flow*.78:
       mix(.076+flow*.46,.258+.632*phase,clamp(gear));
    const rpm=c.motorEnergy===0?0:max(test,c.dynamics?.rev??clamp(revs+driveLoad*.122+.006*cos(sim*14.39)));
    const speed=String(kmh);
    const kph=reverseGear(c)?'R':!kmh?'P':id===15?'B':air?'A':'D';
    const skating=statusMode(c)===3;
    const stopping=!c.rig&&brake>.29&&kph!=='R';
    const inReverse=!c.rig&&kph==='R';
    const alert=hp<.24,drive=inReverse?'R':c.dynamics?.effect||(skating?'DRIFT':stopping?'BRAKE':'');
    const status=skating?'#ffc03f':inReverse?'#8eeaff':stopping?'#ff5838':cool;
    const tilt=abs(spin);
    if(!air&&!marine&&id!==15&&(!busy||inReverse||id===8||id===14||id===47||two)&&
       (clock<0||sim<roadPulse||sim-roadPulse>.072))rear(c,g);
    g.save();g.translate(0,128);
    g.fillStyle='#09161f';g.fillRect(0,0,512,128);
    if(id===47){
       truckDials(g,c,kmh,rpm,kph,stopping,test)
    }else if(id===44){
       g.fillStyle='#0c1016';g.fillRect(0,0,331,128);
       g.strokeStyle='#2b3849';g.lineWidth=1.5;g.strokeRect(3,3,325,122);
       const rx0=16,rx1=315,ry=22,liveRpm=round(rpm*14000);
       g.fillStyle='rgba(235,38,38,.32)';g.fillRect(rx0+(24/28)*(rx1-rx0),12,(4/28)*(rx1-rx0),10);
       const fillW=clamp(rpm)*(rx1-rx0);
       g.fillStyle=rpm>.84?'#ff3636':'#38bbfa';g.fillRect(rx0,15,fillW,6);
       g.strokeStyle='#8b99aa';g.beginPath();g.moveTo(rx0,ry);g.lineTo(rx1,ry);g.stroke();
       for(let i=0;i<=14;i+=2){
          const x=rx0+(i/14)*(rx1-rx0),isR=i>=12;
          g.strokeStyle=isR?'#ff3838':'#c8d6e4';g.beginPath();g.moveTo(x,ry);g.lineTo(x,13);g.stroke();
          print(g,x,8,String(i),9,isR?'#ff4444':'#dce6f0')
       }
       // 分栏细线
       g.strokeStyle='#2a3646';g.beginPath();
       g.moveTo(112,24);g.lineTo(112,108);g.moveTo(216,24);g.lineTo(216,108);
       g.moveTo(12,66);g.lineTo(112,66);g.moveTo(10,108);g.lineTo(321,108);g.stroke();
       // 左上：WATER 实时水温（亮天蓝）
       print(g,16,33,'WATER',9,'#9aa8b8','left');
       print(g,60,51,String(kmh>2?82:33),26,'#38bbfa');
       print(g,96,55,'°C',10,'#9aa8b8');
       const leanDeg=round(abs(Motorbikes.motion(c).roll||0)*180/PI);
       print(g,16,74,'ROLL ANGLE',8,'#9aa8b8','left');
       print(g,62,93,String(leanDeg).padStart(2,'0')+'°',22,'#edf5fc');
       const gChar=inReverse?'R':kmh<1?'N':String(c.dynamics?.gear??max(1,floor(flow*6)+1));
       print(g,164,33,'GEAR',10,'#9aa8b8');
       print(g,164,74,gChar,62,gChar==='N'?'#4ce834':rpm>.86?'#ff5238':'#4ce834');
       print(g,222,32,'ENGINE SPEED',8,'#9aa8b8','left');
       print(g,318,45,String(liveRpm),15,'#f0f6fc','right');
       print(g,222,58,'SPEED',8,'#9aa8b8','left');
       print(g,318,71,speed+' km/h',16,'#f0f6fc','right');
       const fuelPct=c.motorEnergy!=null?round(c.motorEnergy):round(hp*100);
       print(g,222,84,'FUEL '+fuelPct+'%',8,'#9aa8b8','left');
       g.fillStyle='#24303e';g.fillRect(222,92,96,6);
       g.fillStyle=fuelPct<20?'#ff4438':'#4ce834';g.fillRect(222,92,96*clamp(fuelPct/100),6);
       // 底部电控状态栏
       print(g,165,118,'PTC 1    EBC 2    QS ON    ODO',10,'#a8b8c8')
    }else if(id===46){
       g.fillStyle='#0a0d13';g.fillRect(0,0,331,128);
       g.strokeStyle='#2f3b4c';g.lineWidth=1.5;g.strokeRect(3,3,325,122);
       const segs=24,litSeg=round(clamp(max(test,rpm))*segs);
       for(let i=0;i<segs;i++){
          const t=i/(segs-1),x=14+t*296,ay=28-sin(t*PI*.85)*14,bh=7+t*8;
          g.fillStyle=i<litSeg?(i>=20?'#ff2424':'#f2f6fb'):(i>=20?'rgba(235,36,36,.32)':'#242e3c');
          g.fillRect(x,ay-bh*.5,9.5,bh)
       }
       // 左侧：RACE A 竞速红标 + 赛用电控条
       g.fillStyle='#e41919';g.fillRect(12,42,88,18);
       print(g,56,51,'RACE A · V4',10,'#ffffff');
       print(g,14,72,'DTC 2  DWC 1',9,'#b6c4d4','left');
       print(g,14,88,'DSC 1  EBC 2',9,'#b6c4d4','left');
       print(g,14,104,'DQS UP/DW',9,'#4de668','left');
       // 中央：超大清晰数字时速 + 实时倾角
       const leanDeg=round(abs(Motorbikes.motion(c).roll||0)*180/PI);
       print(g,166,68,speed,speed.length>2?52:60,'#ffffff');
       print(g,166,101,stopping?'ABS BRAKE':'KM/H · LEAN '+String(leanDeg).padStart(2,'0')+'°',10,stopping?'#ff4a38':'#9db0c4');
       print(g,166,116,'DICADU SUPERLEGGERA V4',8,'#e41919');
       // 右侧：标志性大红框档位 + 实时油量条
       const gChar=inReverse?'R':kmh<1?'N':String(c.dynamics?.gear??max(1,floor(flow*6)+1));
       g.fillStyle='#141b24';g.fillRect(244,42,74,50);
       g.strokeStyle='#e41919';g.lineWidth=2;g.strokeRect(244,42,74,50);
       print(g,281,68,gChar,40,gChar==='N'?'#48ea42':'#ffffff');
       const fuelPct=c.motorEnergy!=null?round(c.motorEnergy):round(hp*100);
       g.fillStyle='#222c3a';g.fillRect(244,100,74,8);
       g.fillStyle=fuelPct<20?'#ff3828':'#e41919';g.fillRect(244,100,74*clamp(fuelPct/100),8);
       print(g,281,116,'FUEL '+fuelPct+'%',8,'#a4b4c6')
    }else if(id===42){
       g.fillStyle='#101216';g.fillRect(0,0,331,128);
       // 镀铬拉丝中控背板纹理感
       const bgGrad=g.createLinearGradient(0,0,331,0);
       bgGrad.addColorStop(0,'#2b3138');bgGrad.addColorStop(.5,'#4c545e');bgGrad.addColorStop(1,'#2b3138');
       g.fillStyle=bgGrad;g.fillRect(0,0,331,128);
       const rkDial=(cx,cy,r,val,label,sub,accent)=>{
          g.save();g.translate(cx,cy);
          g.beginPath();g.arc(0,0,r+4,0,TAU);g.fillStyle='#cfd8e0';g.fill();
          g.beginPath();g.arc(0,0,r+1,0,TAU);g.fillStyle='#14171c';g.fill();
          const a0=PI*.78,span=PI*1.44;
          g.strokeStyle='#394048';g.lineWidth=3.5;g.beginPath();g.arc(0,0,r-5,a0,a0+span);g.stroke();
          if(val>.01){
             g.strokeStyle=accent;g.lineWidth=3.5;g.beginPath();g.arc(0,0,r-5,a0,a0+span*clamp(val));g.stroke()
          }
          for(let i=0;i<=8;i++){
             const q=a0+span*i/8;
             g.strokeStyle=i>=7?'#ff5b34':'#f3e6c8';g.lineWidth=i%2?1.2:2.2;
             g.beginPath();g.moveTo(cos(q)*(r-2),sin(q)*(r-2));g.lineTo(cos(q)*(r-(i%2?7:10)),sin(q)*(r-(i%2?7:10)));g.stroke()
          }
          const angN=a0+span*clamp(val);
          g.save();g.rotate(angN);g.fillStyle='#ff7a22';g.fillRect(-5,-1.8,r-8,3.6);g.restore();
          g.beginPath();g.arc(0,0,5,0,TAU);g.fillStyle='#dce4ec';g.fill();
          print(g,0,-12,label,9,'#d8ccb2');
          print(g,0,22,sub,12,'#fff2cf');
          g.restore()
       };
       const fuelPct=c.motorEnergy!=null?round(c.motorEnergy):round(hp*100);
       const rpmNorm=max(test,clamp(rpm*.88+.08));
       const rkRpmTxt=kmh<1&&!test?'730':String(round(730+clamp((rpm-.112)/.888)*5070));
       rkDial(50,64,41,rpmNorm,'RPM',rkRpmTxt,'#ff9b22');
       rkDial(281,64,41,clamp(fuelPct/100),'FUEL',fuelPct+'%',fuelPct<20?'#ff4a38':'#ffd27a');
       g.save();g.translate(166,64);
       g.beginPath();g.arc(0,0,59,0,TAU);g.fillStyle='#e5edf4';g.fill();
       g.beginPath();g.arc(0,0,55,0,TAU);g.fillStyle='#13161b';g.fill();
       g.beginPath();g.arc(0,0,52,0,TAU);g.strokeStyle='#8f7444';g.lineWidth=1.4;g.stroke();
       const sa=PI*.76,ss=PI*1.48,spdNorm=max(test,clamp(kmh/220));
       for(let i=0;i<=22;i++){
          const q=sa+ss*i/22,maj=i%2===0;
          g.strokeStyle=i>=18?'#ff6538':maj?'#fff1cc':'#9e937d';
          g.lineWidth=maj?2.4:1.2;
          g.beginPath();
          g.moveTo(cos(q)*49,sin(q)*49);
          g.lineTo(cos(q)*(maj?40:44),sin(q)*(maj?40:44));
          g.stroke()
       }
       // 顶部经典金色铭牌标识
       print(g,0,-22,'ROAD KING',8,'#ffd27a');
       // 琥珀背光复古液晶窗（实时数字时速 + 档位）
       g.fillStyle='#1f160a';g.fillRect(-31,13,62,25);
       g.strokeStyle='#7a5c2e';g.lineWidth=1.2;g.strokeRect(-31,13,62,25);
       const gChar=inReverse?'R':kmh<1?'N':String(c.dynamics?.gear??max(1,floor(flow*5)+1));
       print(g,-11,26,speed,18,'#ffdf96');
       print(g,20,26,gChar,16,gChar==='N'?'#68f06a':'#ff9b22');
       // 鲜亮橙色实时复古大指针
       g.save();g.rotate(sa+ss*spdNorm);
       g.fillStyle='#ff7418';
       g.beginPath();g.moveTo(-10,-3);g.lineTo(43,-1.2);g.lineTo(43,1.2);g.lineTo(-10,3);g.closePath();g.fill();
       g.restore();
       g.beginPath();g.arc(0,0,7.5,0,TAU);g.fillStyle='#e2eaf2';g.fill();
       g.beginPath();g.arc(0,0,3.5,0,TAU);g.fillStyle='#2a3038';g.fill();
       // 底部复古状态指示灯（制动红/空挡绿）
       g.fillStyle=stopping?'#ff4433':gChar==='N'?'#52e864':'#303842';
       g.fillRect(-16,42,32,4);
       g.restore()
    }else if(id===45){
       g.fillStyle='#0a1522';g.fillRect(0,0,331,128);
       g.strokeStyle='#1f4a6e';g.lineWidth=2;g.strokeRect(3,3,325,122);
       // 顶部渐变电光蓝转速条
       const fillW=clamp(max(test,rpm))*303;
       g.fillStyle='#13293f';g.fillRect(14,11,303,9);
       g.fillStyle=rpm>.85?'#ff5c38':'#2eb8ff';g.fillRect(14,11,fillW,9);
       for(let i=0;i<=10;i++){
          const x=14+i*30.3;g.fillStyle='#0a1522';g.fillRect(x-1,11,2,9);
          if(i%2===0)print(g,x,27,String(i),9,i>=9?'#ff6542':'#7eb2d6')
       }
       // 左侧：超大数字时速 + ADV 驾驶模式标
       print(g,86,69,speed,speed.length>2?52:60,'#f2fbff');
       print(g,86,104,'KM/H · ADV SPORT',11,'#4dd8ff');
       // 中间分隔竖线 + 实时倾角 & 水温
       g.strokeStyle='#1e3d58';g.lineWidth=1.5;g.beginPath();
       g.moveTo(166,34);g.lineTo(166,118);g.moveTo(244,34);g.lineTo(244,118);g.stroke();
       const leanDeg=round(abs(Motorbikes.motion(c).roll||0)*180/PI);
       print(g,205,43,'LEAN',9,'#7eb2d6');
       print(g,205,64,String(leanDeg).padStart(2,'0')+'°',23,'#62f2c8');
       print(g,205,88,'TCS ON',10,'#4dd8ff');
       print(g,205,107,stopping?'ABS ACT':'ABS ON',10,stopping?'#ff6b4a':'#62f2c8');
       // 右侧：油量 + 胎压/里程卡片
       const fuelPct=c.motorEnergy!=null?round(c.motorEnergy):round(hp*100);
       print(g,287,43,'FUEL',9,'#7eb2d6');
       print(g,287,62,fuelPct+'%',20,fuelPct<20?'#ff5238':'#eefaff');
       g.fillStyle='#193148';g.fillRect(256,76,62,7);
       g.fillStyle=fuelPct<20?'#ff5238':'#3ad8ff';g.fillRect(256,76,62*clamp(fuelPct/100),7);
       print(g,287,96,'2.3 / 2.5',10,'#9ec6df');
       print(g,287,111,'BAR · 368G',9,'#5da4cc')
    }else if(id===41){
       g.fillStyle='#0b131e';g.fillRect(0,0,331,128);
       g.strokeStyle='#243b52';g.lineWidth=2;g.strokeRect(4,4,323,120);
       // 顶部 GT 巡航状态栏
       g.fillStyle='#142233';g.fillRect(4,4,323,19);
       print(g,46,14,'TX250 GT',10,'#74d8ff');
       print(g,166,14,stopping?'BRAKING':kph==='R'?'REV':'CRUISE',10,stopping?'#ff6542':'#c99c3e');
       print(g,286,14,'ABS · TCS',10,'#8fb3cc');
       // 左侧弧形转速翼
       const revN=clamp(max(test,rpm));
       g.lineWidth=8;g.strokeStyle='#1c2d40';g.beginPath();g.arc(92,76,42,PI*.72,PI*1.38);g.stroke();
       g.strokeStyle=revN>.84?'#ff6538':'#38dcff';g.beginPath();g.arc(92,76,42,PI*.72,PI*(.72+.66*revN));g.stroke();
       print(g,44,58,'RPM',9,'#89acc4');
       print(g,44,76,(revN*9.5).toFixed(1)+'k',14,'#e8f6ff');
       // 右侧弧形油量翼
       const fuelPct=c.motorEnergy!=null?round(c.motorEnergy):round(hp*100);
       const fN=clamp(fuelPct/100);
       g.lineWidth=8;g.strokeStyle='#1c2d40';g.beginPath();g.arc(240,76,42,-PI*.38,PI*.28);g.stroke();
       g.strokeStyle=fuelPct<20?'#ff5238':'#d9ad4e';g.beginPath();g.arc(240,76,42,PI*.28-PI*.66*fN,PI*.28);g.stroke();
       print(g,288,58,'FUEL',9,'#89acc4');
       print(g,288,76,fuelPct+'%',14,fuelPct<20?'#ff5a3a':'#ffe7a8');
       // 正中超大清晰时速数字 + 巡航里程
       print(g,166,68,speed,speed.length>2?54:62,'#f4fcff');
       print(g,166,108,'KM/H   '+(c.trip>999?(c.trip*.001).toFixed(1)+' km':round(c.trip||0)+' m'),12,'#5ad6ff')
    }else if(id===43){
       g.fillStyle='#0d0e12';g.fillRect(0,0,331,128);
       g.strokeStyle='#ff5a00';g.lineWidth=2;g.strokeRect(3,3,325,122);
       // 顶部粗犷爆裂橙飙升转速阶梯条（0-11k RPM）
       const segs=24,litSeg=round(clamp(max(test,rpm))*segs);
       for(let i=0;i<segs;i++){
          const x=14+i*12.6,h=8+(i>14?(i-14)*1.3:0);
          g.fillStyle=i<litSeg?(i>=20?'#ff2d22':'#ff6600'):'#252932';
          g.fillRect(x,26-h,10,h)
       }
       // 左侧：电控与 WP EVO 电子避震卡片
       g.fillStyle='#191d24';g.fillRect(14,35,92,80);
       g.fillStyle='#ff5a00';g.fillRect(14,35,4,80);
       print(g,62,48,'TRACK',12,'#ff7a24');
       print(g,62,68,'WP EVO',11,'#dce4ec');
       print(g,62,86,'PRO · AUTO',10,'#3b8eff');
       const leanDeg=round(abs(Motorbikes.motion(c).roll||0)*180/PI);
       print(g,62,104,'LEAN '+String(leanDeg).padStart(2,'0')+'°',10,'#c6d0da');
       // 正中：超霸气大时速数字
       print(g,176,68,speed,speed.length>2?58:66,'#ffffff');
       print(g,176,107,stopping?'BRAKE':'KM/H · 1290',12,stopping?'#ff4433':'#ff7a24');
       // 右侧：橙框赛用大档位 + 油量条
       const gChar=inReverse?'R':kmh<1?'N':String(c.dynamics?.gear??max(1,floor(flow*6)+1));
       g.fillStyle='#191d24';g.fillRect(244,35,73,56);
       g.strokeStyle=gChar==='N'?'#4ce834':'#ff5a00';g.lineWidth=2;g.strokeRect(244,35,73,56);
       print(g,280,64,gChar,42,gChar==='N'?'#4ce834':'#ff7a24');
       const fuelPct=c.motorEnergy!=null?round(c.motorEnergy):round(hp*100);
       g.fillStyle='#242830';g.fillRect(244,100,73,10);
       g.fillStyle=fuelPct<20?'#ff3828':'#ff7a24';g.fillRect(244,100,73*clamp(fuelPct/100),10);
       print(g,280,118,'FUEL '+fuelPct+'%',9,'#b8c2cc')
    }else{
    g.fillStyle='#112737';g.fillRect(0,0,331,13);
    band(g,15,7,302,8,29,stopping?max(flow,.14):race?rpm:max(test,flow),stopping?'#ff6148':cool);
    if(air){
       horizon(g,c,51,69,39);
       print(g,280,59,String(round(c.y)),41,'#f0feff');
       print(g,280,92,'ALT  M',16,cool);
       print(g,165,64,speed,speed.length>2?66:75,'#f3ffff');
       print(g,164,110,'KM/H',16,cool)
    }else{
       if(!race){
          dial(g,51,67,36,max(test,flow),cool);dial(g,280,67,36,rpm,warm);
          print(g,51,97,kph==='D'&&c.dynamics?(id===40?'':'D')+c.dynamics.gear:kph,20,cool);
          print(g,280,97,round(100*hp)+'%',17,hp<.31?'#ff7054':cool)
       }else{
          raceDial(g,c,rpm,kph==='D'?String(c.dynamics?.gear??1+floor(flow*6.91)):kph,cool,hp<.327);
       }
       print(g,165,63,speed,speed.length>2?69:80,'#f2ffff');
       print(g,164,110,inReverse?'KM/H':drive||'KM/H',drive&&!inReverse?19:17,drive&&!inReverse?status:cool);
       if(drive&&!race){
          g.fillStyle=status;g.fillRect(93,103,7,15);g.fillRect(230,103,7,15)
       }
    }
    }
    const pulse=typeof GaragePlus!=='undefined'&&GaragePlus.signal?GaragePlus.signal(c):null;
    const blink=pulse==null?(tilt>.247&&sin(sim*9.4)>-.03?(spin<0?2:1):0):floor(pulse);
    const bright=pulse==null||pulse-blink>.19;
    if(bright&&blink){
       g.fillStyle='#7cfbac';
       for(let k of sides)if(blink&(k<0?1:2)){
          const x=165+k*64;
          g.beginPath();g.moveTo(x+13*k,29);g.lineTo(x-k,18);g.lineTo(x-k,24);
          g.lineTo(x-12*k,24);g.lineTo(x-12*k,34);g.lineTo(x-k,34);g.lineTo(x-k,40);g.fill()
       }
    }
    // Reuse the fuel/charger map symbols so a driver can identify which
    // stop to head for. Speed, gear and the adjacent hull panel stay visible.
    if(c.motorEnergy<=15&&id!==15){
       const critical=c.motorEnergy<=5,colour=critical?'#ff7352':'#ffcd42';
       g.fillStyle='#09161f';g.fillRect(238,16,93,110);
       g.save();
       if(critical&&!steadyLamps?.matches)g.globalAlpha=.68+.32*cos(sim*7);
       g.translate(253,23);g.scale(2.25,2.25);
       g.lineWidth=2.8;g.lineJoin=g.lineCap='round';g.strokeStyle=colour;
       g.stroke(AtlasMarks.path(c.motorElectric?'charge':'fuel'));
       g.restore();
       print(g,280,99,ceil(c.motorEnergy)+'%',28,colour)
    }
    g.translate(336,0);
    g.fillStyle='#122637';g.fillRect(0,0,176,128);
    if(air){
       const hdg=(round(c.a*180/PI)%360+360)%360;
       print(g,88,21,'HEADING',20,cool);
       print(g,88,63,String(hdg).padStart(3,'0')+'°',49,'#eaedda');
       print(g,88,107,((c.vy||0)>=0?'+':'')+round(c.vy||0)+' M/S',21,cool)
    }else if((skating||stopping||inReverse||alert)&&!marine&&kind!==6&&kind!==5&&id!==8){
       if(skating){
          print(g,88,25,'DRIFT',26,status);
          const angle=round(atan2(abs(c.slip||0),max(.25,abs(c.sp)))*180/PI);
          print(g,88,67,c.drift>1?round(c.drift)+' m':angle+'°',38,'#ffffed');
          band(g,16,101,146,12,12,clamp(abs(c.slip||0)*.086),status)
       }else if(inReverse||stopping){
          const reverse=inReverse;
          print(g,88,27,reverse?'REVERSE':'BRAKE',24,status);
          for(let j=0;j<3;j++){
             const x=43+j*44;
             g.lineWidth=9;g.strokeStyle=reverse?status:brake>(2-j)*.33?status:'#28425b';
             g.beginPath();
             if(reverse){g.moveTo(x+11,52);g.lineTo(x-9,74);g.lineTo(x+11,95)}
             else{g.moveTo(x-15,55);g.lineTo(x-15,99);g.moveTo(x-2,55);g.lineTo(x-2,99)}
             g.stroke()
          }
       }else{
          print(g,88,25,'HULL',24,'#ff784a');
          print(g,88,69,round(hp*100)+'%',43,'#fff8dd');
          band(g,16,103,146,10,13,hp,'#ff5838')
       }
    }else if(race||id===4||id===47){
       roadMonitor(g,c,cool,test)
    }else if(id===8){
       print(g,87,32,'天府公交',29,cool);
       g.fillStyle='#396271';g.fillRect(13,58,149,3);print(g,87,91,'软件园',32,'#f4ffe7')
    }else if(kind===6){
       const name=id===12?'PATROL':id===13?'MED':'RESCUE';
       print(g,88,23,name,25,cool);g.strokeStyle=warm;g.lineWidth=4;g.beginPath();
       for(let i=0;i<160;i++){
          const t=(i+sim*57)%89;
          const h=id===13?max(0,1-abs(t-37)/7)*29-max(0,1-abs(t-47)/5)*19:id===12?sin(i*.21+sim*2)*sin(i*.058)*17:23*(c.spray||0);
          g.lineTo(8+i,67-h)
       }
       g.stroke();print(g,88,103,id===14&&c.spray>.01?'FLOW':c.siren?'ON':'READY',22,'#f6f8e8')
    }else{
       print(g,88,26,id===1?'TRIP':id===9?'LIFT':id===11?'HULL':marine?'COURSE':'DIST',21,cool);
       print(g,88,65,marine?String((round(c.a*180/PI)%360+360)%360)+'°':kind===5?round((id===9?c.boom||0:hp)*100)+'%':(c.trip>999?(c.trip*.001).toFixed(2)+' km':round(c.trip||0)+' m'),35,'#f5fcff');
       band(g,15,100,149,10,13,kind===5&&id===9?clamp(c.boom||0):hp,cool)
    }
    dialSpeed=kmh;dialMode=statusMode(c);dialHealth=round(hp*100);
    g.restore();
    if(c.rig&&typeof RigRide!=='undefined')RigRide.dials?.(g,c);
    chip.needsUpdate=true;clock=sim;atlasStep++
 }
