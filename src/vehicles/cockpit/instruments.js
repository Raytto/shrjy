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
    const hurting=hp<.993&&stamp?.zones;
    const bump=(c.travelPeak||0)>.012||!c.grounded;
    const W=id===4?24:22,x=47,y=65;
    g.save();
    g.beginPath();g.rect(0,0,176,128);g.clip();
    g.fillStyle='#0d1a27';g.fillRect(0,0,176,128);
    g.strokeStyle='#1c3544';g.lineWidth=1.6;
    for(let i=-7;i<9;i++){
       g.beginPath();g.moveTo(i*17,0);g.lineTo(i*17+97,128);g.stroke()
    }
    g.save();g.translate(x,y);
    const tip=id===4?4:9;
    g.beginPath();g.moveTo(-W+tip,-43);g.lineTo(W-tip,-43);g.lineTo(W,-34);
    g.lineTo(W,33);g.lineTo(W-5,42);g.lineTo(-W+5,42);
    g.lineTo(-W,33);g.lineTo(-W,-34);g.closePath();
    g.fillStyle='#35637b';g.fill();g.strokeStyle=cool;g.lineWidth=3.2;g.stroke();
    g.fillStyle='#0e2631';g.beginPath();g.moveTo(-W+3,-17);g.lineTo(W-3,-17);
    g.lineTo(W-7,-4);g.lineTo(-W+7,-4);g.closePath();g.fill();
    g.fillRect(-W+7,18,(W-7)*2,9);
    g.fillStyle=tone(paint);g.fillRect(-W+7,-32,(W-7)*2,6);
    g.fillStyle='#ff7757';g.fillRect(-W+2,33,9,5);g.fillRect(W-11,33,9,5);
    if(hurting)for(let i=0;i<6;i++){
       const dmg=stamp.zones[i];
       if(dmg<.003)continue;
       const side=i%2?1:-1,m=i>>1;
       g.fillStyle=dmg>.149?'#ff6641':dmg>.045?'#ff9c34':'#ffe36a';
       g.fillRect(side*(W-8)-5,m*25-36,10,22)
    }
    for(let i=0;i<4;i++){
       const q=c.susp?.[i]||0,k=i%2?1:-1;
       g.save();g.translate(k*(W+9),(i<2?-25:26)-q*45);
       if(i<2)g.rotate(c.wheels?.[i]?.turn??-(c.turn||0));
       g.fillStyle=abs(q)>.122?'#ff7843':abs(q)>.037?'#ffcb49':test>.5?'#eeffff':cool;
       g.fillRect(-4.6,-10,9.2,20);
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
 function atlas(c,kmh){
    const g=inkwell,cool=tone(led),warm=tone(edge);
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
    if(!air&&!marine&&id!==15&&(!busy||inReverse||id===8||id===14||two)&&
       (clock<0||sim<roadPulse||sim-roadPulse>.072))rear(c,g);
    g.save();g.translate(0,128);
    g.fillStyle='#09161f';g.fillRect(0,0,512,128);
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
          print(g,51,97,kph==='D'&&c.dynamics?'D'+c.dynamics.gear:kph,20,cool);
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
    }else if(race||id===4){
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
