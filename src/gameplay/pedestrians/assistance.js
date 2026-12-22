 function notice(n){
    const r=n.rn;
    if(n.follow||n===buddy){r.familiar=sim+86;r.again=sim+13}
    if(n.rescuedDown>0){
       r.aid=1;injured.push(n)
    }else if(r.aid){
       r.aid=0;
       if(n.vital>=n.life&&n.wave>0){
          r.calm=sim+3.78;r.wary=r.alarm=0;r.recovered=r.calm;
          n.stayQuiet=max(n.stayQuiet||0,sim+6.28);
          if(!vehicle&&square(n,player)<4.2**2&&!playing(guard)&&free(n)&&!inWay(n)){
             n.look=max(n.look,1.22);r.chat=0;r.familiar=sim+93;r.again=sim+16;chatAt=min(chatAt,sim+.27);
             share(r,'谢了，刚才真有点慌。')
          }
       }
    }
    if(n.panic>r.panic+.34){
       if(r.wary<sim){r.fx=player.x;r.fz=player.z;r.cause='rush'}
       r.wary=max(r.wary,sim+n.panic+1.89+(n.id%4)*.38);
       r.calm=max(r.calm,r.wary+3.05);r.at=max(r.at,r.calm+1.2)
    }
    r.panic=n.panic;
    r.mood=n.down?'hurt':n.angry?'cross':n.panic||r.alarm>sim?'alarm':r.wary>sim?'wary':r.calm>sim?'relief':'';
    if(!r.act)return;
    if(r.curb){
       // Never alter a red-light wait. Put the phone away before crossing.
       if(!curbside(n)||r.end<=sim||!r.patient?.rescuedDown||vehicle)clear(r,n);
       return
    }
    if(r.end<=sim||!free(n)||inWay(n)||n.look>0&&n.wave>0||n===sayWho&&now<talkEnd&&!(r.ownUntil>now&&r.said===talkLine)||
       r.act==='help'&&!(r.patient?.rescuedDown>0)||vehicle&&r.act!=='shield'||playing(guard)&&!urgent(r.act)){
       clear(r,n);return
    }
    hold(n,r)
 }
 function assist(){
    if(!injured.length||vehicle)return;
    for(const patient of injured){
       if(patient.rn.care>sim||patient.rescuedDown<1.1)continue;
       let a=null,score=1e5;
       for(const n of nearby){
          const d=square(n,patient),r=n.rn;
          if((!free(n)&&!curbside(n))||n===sayWho&&now<talkEnd||d<1.23**2||d>13.86**2||r.alarm>sim||r.act==='help'||inWay(n))continue;
          const rim=abs(n.y)<.51&&patient.y<-.59&&patient.y> -4.6;
          if(!rim&&abs(n.y-patient.y)>.74)continue;
          const cost=d+(r.tone==='caring'||n.courier?0:10);
          if(cost<score&&lineOfSight(n,patient,rim)){score=cost;a=n}
       }
       if(!a)continue;
       const r=a.rn;
       patient.rn.care=sim+6.5;r.patient=patient;
       r.curb=!!a.roadWalk;
       if(!r.curb){a.wave=a.look=0;a.stayQuiet=max(a.stayQuiet||0,sim+3.7)}
       r.at=max(r.at,sim+5);pose(a,'help',min(3.66,patient.rescuedDown),patient);
       share(r,patient.y<-.74?'坑里还有人！':'这边有人倒下了！',2.9);chatAt=min(chatAt,sim+.34);hold(a,r)
    }
 }
 const urgent=x=>x==='shield'||x==='help'||x==='watch';
 function routine(n,r){
    const first=n.id===8&&sim-resetAt<1.18,phase=(r.key+r.turns)%4;
    let act=first?'photo':casual[n.role]||'watch';
    if(act==='chat')act='call';
    if(r.turns&&phase===0)act=['watch','sip','stretch','call'][n.id%4];
    if(n.courier)act=phase?'route':'call';
    const target=first?{x:-94,z:168}:null;
    pose(n,act,first?2.53:1.61+(r.key%4)*.22,target);
    r.turns++;r.at=sim+10.8+(r.key*5+r.turns*3)%12;
    hold(n,r)
 }
 function background(hot){
    if(vehicle||player.fly||player.swim||race||director||guard.alarmTime)return;
    let still=0,watching=0;
    for(const n of nearby){
       if(n.rn.act)still++;
       if(n.rn.act==='watch'||n.rn.act==='photo')watching++
    }
    for(const n of nearby){
       const r=n.rn;
       if(n.skate||!free(n)||r.act||n.wave||n.look||n===sayWho&&now<talkEnd||square(n,player)>25**2||inWay(n))continue;
       if(r.familiar>sim&&r.again<=sim&&!r.mood&&!playing(guard)&&square(n,player)<7.5**2&&viewOK(n)){
          n.look=max(n.look,1.16);n.wave=1.24;r.again=sim+37;
          share(r,'又见面啦！',2.7);continue
       }
       if(r.mood==='wary'&&r.checked<r.wary){
          if(watching>=2||still>=4||playing(guard)||r.cause==='monster'||hot&&r.cause==='smoke')continue;
          r.checked=r.wary;
          const d=(r.fx-n.x)**2+(r.fz-n.z)**2;
          const act=(r.approach>sim||r.tone==='curious'&&d>10**2&&!hot)&&!injured.length?'photo':r.tone==='exact'&&r.cause==='break'?'notes':'watch';
          if(r.cause==='break'&&!(r.approach>sim))share(r,shaken[n.role]||shaken[8]);
          pose(n,act,min(max(.91,r.wary-sim),2.34),{x:r.fx,z:r.fz});
          hold(n,r);watching++;still++;
          continue
       }
       if(r.mood==='relief'&&r.recovered<r.calm){
          if(still>=4||playing(guard)||r.calm-sim<1.08)continue;
          r.recovered=r.calm;
          if(n.id%4===1&&r.share<sim)share(r,calm[r.key%calm.length],2.1);
          pose(n,'phew',1.39);hold(n,r);still++;continue
       }
       if(playing(guard)||hot||r.mood||r.at>sim||still>=3||square(n,player)<2.28**2)continue;
       routine(n,r);still++
    }
 }
