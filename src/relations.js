// STREET RELATIONS BEGIN
// Small social cues belong to people on the existing walkways. No new actors,
// paths or timers outside the simulation. A returned commuter gets a fresh state.
const StreetRelations=(()=>{
 const nearby=[],incidents=[],injured=[],localCars=[];
 const tones=['quiet','open','curious','exact','caring','open','quick','kind','easy'];
 const casual=['stretch','chat','photo','notes','call','call','route','sip','watch'];
 const staff=[1,3,0,6,4,5,0,2,2,6,0,3,6,8,2,5];
 const coats=[0x33728b,0xe27b29,0x3d9580,0x664b89,0xa34666,0x33716c,0xffbc37,0x48736c,0x656b9a];
 const moods=[0x23adc6,0xe5514d,0xd6944b,0x68bde9,0x8aa84c,0x448fd3,0,0xd88b47,0];
 const hand=[1,2,3,2,1,4,0,4,2];
 let delay=0,resetAt=0,chatAt=0,story=0,stamp=0,reply=null;
 const square=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
 function reset(){
   delay=story=stamp=0;phase=0;resetAt=0;chatAt=2.56;
   reply=null;
   nearby.length=incidents.length=injured.length=localCars.length=0;
 }
 function dress(n){
   if(n.seated||n.pooled)return;
   // clearPack precedes the new clock. Anchor the encounter on the live cast.
   if(n.id===0){resetAt=sim;chatAt=sim+2.56}
   const key=n.id+(n.extra?locals.serial*29:0),campus=n.x> -528&&n.x<20&&n.z> -218&&n.z<254;
   if(campus){
      const role=staff[key%staff.length];
      n.role=role;n.courier=role===6;n.work=role!==6&&role!==8;
      n.carry=hand[role];n.card=moods[role];
      n.variant=[4,3,2,1,5,4,0,0,2][role];
      n.palette=n.courier&&(key&1)?0x189fc0:coats[role]
   }else if(n.extra&&!n.courier){
      // The preceding pooled pedestrian may have been a courier.
      n.variant=key%6;n.palette=clothes[(key*7)%clothes.length]
   }
   const at=sim+(n.id===8?.12:n.id===0?6.78:n.id===7?1.04:n.extra?1.7+key%31*.26:2.8+key*11%43*.23);
   n.rn={key,act:'',start:0,end:0,mood:'',at,campus,tone:tones[n.role],turn:0,turns:0,checked:0,recovered:0,fx:0,fz:0,
      seen:0,alarm:0,wary:0,calm:0,care:0,retry:0,panic:0,aid:0,share:0,chat:0};
 }
 const protectedByTask=n=>n.seated||n.follow||n===buddy||n.roadWalk||n.vendor||n.courtPass||n.courtSit||n.mate||n.guest||n.streetTask||n.overtime>sim;
 const occupied=n=>n.down>0||n.angry>0||n.strike>0||n.rescuedDown>0||n.swim||abs(n.vy)>.47||abs(n.vx)+abs(n.vz)>1.08;
 const free=n=>!protectedByTask(n)&&!occupied(n)&&!n.panic&&n.stuck<=0;
 function pose(n,act,dur,target=null){
    const r=n.rn;
    r.act=act;r.start=sim;r.end=sim+dur;
    r.turn=target?atan2(target.x-n.x,target.z-n.z):n.a;
 }
 function clear(r,n){
    if(r.act==='help'){r.patient=null;r.curb=false;r.share=0}
    if(n&&r.held&&abs(n.wait-(r.held-sim))<.002)n.wait=0;
    r.held=0;r.act='';r.end=0
 }
 function hold(n,r){
    // walkTown still solves every step, fall, collision, foot contact and turn.
    if(r.curb)return;
    n.heading=r.turn;
    const holdFor=min(r.end-sim,.29);
    if(n.wait<holdFor){n.wait=holdFor;r.held=sim+holdFor}
 }
 function curbside(n){
    const s=n.roadWalk;
    return !!s&&!s.walk&&!s.ready&&!s.approach&&!n.seated&&!n.follow&&!n.guest&&!n.streetTask&&!n.vendor&&!n.mate&&n!==buddy&&n.speed<.18&&
      !n.wait&&!n.look&&!n.wave&&!n.panic&&!(n.overtime>sim)&&!occupied(n)&&!ranStep(n.x,n.z)
 }
 function inWay(n){
    const x=n.x,z=n.z,b=.38+min(.57,(n.speed+abs(n.vx)+abs(n.vz))*.12);
    // The gait eases to rest over several frames. Leave room for that last step.
    if(ranStep(x,z)||ranStep(x+b,z+b)||ranStep(x+b,z-b)||ranStep(x-b,z+b)||ranStep(x-b,z-b)||!RoadReal.clearLane(x,z,-.18))return true;
    for(const c of localCars){
       if(abs(c.y-n.y)>2.45)continue;
       const margin=(c.def?.d||4)*.5+.85+min(abs(c.sp||0)*.45,6.3);
       if(square(c,n)<margin*margin)return true
    }
    return false
 }
 // One radial cut can affect hundreds of fragments. Merge nearby events first.
 function alarm(p,r,count,impact){
    const c=vehicle||player;
    if(!c||!guard||guard.free||director||abs(c.x-p.x)>71+r||abs(c.z-p.z)>71+r||abs(c.y-p.y)>66+r)return;
    const power=clamp(Math.log2(1+count)*.081+r*.059+(impact?.26:0),.06,1);
    const reach=12+power*24;
    for(const e of incidents)if(sim-e.created<.32&&square(e,p)<16){
       e.reach=max(reach,e.reach);e.power=max(e.power,power);e.time=sim;return
    }
    if(incidents.length>=5)incidents.shift();
    incidents.push({x:p.x,y:p.y,z:p.z,reach,power,time:sim,created:sim,id:++stamp})
 }
 // When clear, prefer an escape on this same footpath. Probe the ground as
 // well as obstacles. No teleport or path edits, even beside an excavated road.
 const bearings=[0,.47,-.47,.97,-.97,1.49,-1.49];
 function retreat(n,source,duration,peek=false){
    const outward=atan2(n.x-source.x,n.z-source.z)+(peek?PI:0),side=n.id%2?1:-1;
    for(let b of bearings){
       const yaw=outward+b*side,x=sin(yaw),z=cos(yaw),end=duration*4.63+.39;
       if(n.speed>2.25&&abs(ang(n.a,yaw))>1.86)continue;
       let ok=true;
       for(let j=1;j<=4&&ok;j++){
          const u=n.x+x*end*j*.25,v=n.z+z*end*j*.25;
          if(ranStep(u,v)||!RoadReal.clearLane(u,v,-.5)||overWater(u,v)||abs(floorAt(u,n.y,v,.23)-n.y)>.36||obAt(u,n.y,v,.32,1.68)){ok=false;break}
          for(const c of localCars)if(abs(c.y-n.y)<2.17&&(c.x-u)**2+(c.z-v)**2<((c.def?.d||4)*.5+.42)**2){ok=false;break}
       }
       if(ok){
          n.heading=yaw;n.panic=duration;
          n.wait=n.look=n.wave=0;
          return true
       }
    }
    return false
 }
 function worry(n,h,run,cause){
    const r=n.rn;
    r.fx=h.x;r.fz=h.z;r.cause=cause;
    r.alarm=sim+1.04;r.wary=sim+3.05+(r.key%6)*.43;r.calm=r.wary+3.27;
    r.at=max(r.at,r.calm+1.3);
    if(r.act==='help'&&!run&&square(n,h)>5.8**2)return;
    if(r.act&&r.act!=='shield')clear(r,n);
    if(!free(n)||inWay(n))return;
    if(n===sayWho&&now<talkEnd){
       if(r.said!==talkLine||r.ownUntil<=now)return;
       talkEnd=now;r.chat=0;reply=null
    }
    n.wave=n.look=0;
    if(cause==='break'&&(r.tone==='curious'||r.tone==='open'&&r.key%3===0)&&r.retry<=sim&&!playing(guard)&&square(n,h)>9.8**2&&abs(n.y-h.y)<4.7&&(!h.power||h.power<.98||square(n,h)>15.4**2)){
       r.retry=sim+2.95;
       if(retreat(n,h,.53+(r.key%2)*.15,true)){
          r.approach=sim+3.12;r.alarm=sim+.73;
          share(r,pick(['给我留个位置！','你站开点，挡着我拍了！','等哈，横屏还是竖屏？']),5);
          clear(r,n);return
       }
    }
    if(run&&r.retry<=sim){
       r.retry=sim+1.79;
       if(retreat(n,h,.64+.09*(r.key%4))){clear(r,n);return}
    }
    if(r.act!=='shield'&&n.speed<2&&stands<4){
       stands++;
       pose(n,run||n.id%3===2?'shield':'watch',.69+.086*(r.key%4),h);
       hold(n,r)
    }
 }
 function danger(n,hot){
    const r=n.rn;
    if(n.seated||n.swim||n.rescuedDown>0||n.down)return;
    let event=null,worst=0;
    for(const h of incidents){
       if(h.id<=r.seen)continue;
       const dd=square(n,h)+((n.y+1.24-h.y)*.63)**2;
       if(dd>h.reach*h.reach)continue;
       const strength=(h.power+.39)*(1-dd/(h.reach*h.reach));
       if(strength>worst){event=h;worst=strength}
    }
    r.seen=stamp;
    if(event)worry(n,event,worst>(r.tone==='quick'?.41:r.tone==='curious'?.74:.57),'break');
    if(r.alarm>sim+.33||!hot)return;
    let risk=null,ratio=1,cause='';
    const check=(p,range,reason)=>{
       if(abs(n.x-p.x)>range||abs(n.z-p.z)>range||abs(n.y-p.y)>max(5,range))return;
       const k=square(n,p)/(range*range);
       if(k<ratio){risk=p;ratio=k;cause=reason}
    };
    for(const f of fires)if(!f.out)check(f.p,5.1+f.rad,'smoke');
    for(const a of cascades)check(a.breakAt||a.b,16.7,'break');
    for(const h of hazards)if(!h.dead)check(h,h.r+2.4,'monster');
    for(const m of monsters)if(!m.dead&&m.spawn<=.11)check(m,m.kind==='king'?20:5.8+m.radius,'monster');
    if(risk)worry(n,risk,ratio<.81,cause)
 }
 // A walker at the kerb should move to the clear side of a passing vehicle,
 // not reflexively turn into the lane. A fast direct hit still uses carMotion.
 function dodge(n,c){
    const r=n.rn;
    if(!r||!c?.def)return false;
    if(abs(c.y-n.y)>1.89||n.swim||n.down||n.rescuedDown||n.follow||n===buddy||n.panic>0||n.overtime>sim||r.yieldUntil>sim)return true;
    const dx=n.x-c.x,dz=n.z-c.z,s=sin(c.a),k=cos(c.a),f=c.sp<0?-1:1;
    const x=f*s,z=-f*k;
    const side=dx*k+dz*s,front=dx*x+dz*z,width=c.def.w*.5+.41,len=c.def.d*.5+.17;
    if(front< -len*.57||abs(side)>width+2.94)return true;
    const vx=n.speed*sin(n.a),vz=n.speed*cos(n.a),across=vx*k+vz*s;
    const eta=clamp((front-len)/max(2.5,abs(c.sp)-vx*x-vz*z),0,.85);
    const crossing=n.roadWalk?.walk,drift=side+across*eta;
    if(abs(side)>width+.24&&side*drift>0&&abs(drift)>width+.21||
       crossing&&abs(drift)>width+.4&&across*drift>0)return true;
    if(front<0&&abs(side)>width)return true;
    if(n.vendor&&liveStop(n.vendor)&&abs(side)>width)return true;
    // Once committed, let the normal walk cycle finish the sidestep, then let
    // the signal controller resume its own waypoint and crossing reservation.
    // If the far side is too far away, retreat to the nearer stripe. A person
    // already moving the other way needs a fraction longer to turn and brake.
    const moving=Math.sign(across),madeIt=crossing&&abs(across)>.76&&across*drift>0&&
       moving*side+eta*3.4>width+.26;
    const sign=madeIt?moving:abs(side)>.43?Math.sign(side):abs(across)>.69?moving:side<0?-1:1;
    const step=clamp(width+.68-side*sign,crossing&&sign*across<-.61?1.55:.89,2.29);
    const onRoad=ranStep(n.x,n.z)===2;
    r.yieldUntil=sim+.19;
    for(const tilt of [0,.36,-.36,.78]){
       const u=k*sign*cos(tilt)+x*sin(tilt),v=s*sign*cos(tilt)+z*sin(tilt);
       const distance=step+.28;
       let safe=true;
       for(let j=1;j<=3&&safe;j++){
          const X=n.x+u*distance*j/3,Z=n.z+v*distance*j/3;
          if(!onRoad&&ranStep(X,Z)===2||overWater(X,Z)&&bridgeTop(X,Z,n.y+.47)<n.y-.31||
             abs(floorAt(X,n.y,Z,.24)-n.y)>.36||obAt(X,n.y,Z,.318,1.68)){safe=false;break}
          for(const a of cars){
             if(a===c||a.dead||abs(a.y-n.y)>2.23||abs(a.x-X)>8||abs(a.z-Z)>8)continue;
             const I=X-a.x,J=Z-a.z,C=cos(a.a),S=sin(a.a);
             const L=I*S-J*C;
             if(abs(I*C+J*S)<a.def.w*.5+.34&&abs(L-clamp(L,min(0,a.sp*.42),max(0,a.sp*.42)))<a.def.d*.5+.34){safe=false;break}
          }
       }
       if(!safe)continue;
       n.heading=atan2(u,v);n.wait=n.look=n.wave=0;
       n.panic=step/4.63+.068;
       r.yieldUntil=sim+n.panic+.37;r.yieldAt=sim;
       return true
    }
    return true
 }
 // A single pre-existing speech bubble, with a pause between the lines.
 // An invitation, rescue or other gameplay message immediately wins the slot.
 const chat=[
   ['老板说今天就改一行。','哪行？下班时间那行？'],
   ['今天能提测吗？','能提，别测。'],
   ['改完了吗？','嗯，文件名改成最终版了。'],
   ['环球中心能装下多少人？','我们群里的人，除了正在输入的。'],
   ['一会儿去哪吃？','跟着工牌走，排最长的那家。'],
   ['这只熊猫有编制吗？','它有固定工位。'],
   ['你把闹钟调到几点了？','从七点半，每五分钟一个。'],
   ['这版终于能下班了吗？','你先别问，把电脑合上。'],
   ['锦江边的晚霞巴适得很。','走嘛，去桥上吹会儿风。'],
   ['我给需求文档加了个目录。','目录也能搜吗？'],
   ['咖啡还是老样子？','今天少一份冰，多一份觉。'],
   ['那个问题又复现了。','先等一哈，我开个录屏。'],
   ['地铁口怎么走？','跟着蓝色的牌子走嘛。'],
   ['等下去哪儿吃？','你上次说的那家小面。'],
   ['这个光刚刚好。','你拍吧，我帮你挡一下。']
 ];
 const d4Chat=[
   ['你的工牌呢？','借给咖啡了。它先到的。'],
   ['老板说今天就改一行。','哪行？下班时间那行？'],
   ['你也在等电梯下班？','不，我在等老板先走。']
 ];
 const shaken=['我就改了一行 CSS 啊！','这个需求，真落地了。','糟了，忘按录像了！','必现。我就不复现了哈。','消防演练没说要动真格的！','楼塌了，居家办公哈！','地址没了，餐放哪儿？','我奶泡都吓散了！','啥子动静？午休结束了？'];
 const calm=['总算安静了。','还好，东西没掉。','缓口气，再赶路。','刚才多亏你提醒。'];
 const viewOK=n=>{
    if(abs(n.y-player.y)>2.87||square(n,player)>18.5**2)return false;
    const p=projected(n.x,n.y+2.91,n.z);
    if(!p.in||abs(p.x-W*.5)>.397*W||p.y<H*.218||p.y>H*.727||
       abs(p.x-W*.5)<min(W*.21,115)&&abs(p.y-H*.5)<.071*H)return false;
    const d=V(n.x,n.y+1.48,n.z).sub(camera.position),l=d.length();
    return l>2.5&&scanRay(camera.position,d.normalize(),l,false).d>=l-.61
 };
 function radio(){
    return !gate&&!paused&&!player.fly&&!player.swim&&!director&&!viewer&&!mutedUI&&!race&&!vehicle&&!guard.ended&&!guard.alarmTime&&!playing(guard)
 }
 function voice(n,line,d=2.26){
    say(n,line,d);locals.quote=line;locals.who=n;locals.lead=sim;
    n.stayQuiet=max(n.stayQuiet||0,sim+13);locals.talk=max(locals.talk,6.2);
    n.rn.chat=sim+11.3;n.rn.said=line;n.rn.ownUntil=now+d
 }
 function lineOfSight(a,b,rim=false){
    const from=V(a.x,a.y+1.42,a.z),d=V(b.x,rim?a.y+1.07:b.y+1.4,b.z).sub(from),l=d.length();
    return scanRay(from,d.normalize(),l,false).d>l-.32
 }
 function exchange(){
    if(reply){
       const {a,b,stateA,stateB,at,line}=reply;
       if(a.rn!==stateA||b.rn!==stateB||sayWho!==a||!free(a)||!free(b)||!radio()||
          a.rn.act!=='chat'||b.rn.act!=='listen'||a.rn.alarm>sim||b.rn.alarm>sim){reply=null;return}
       if(sim<at||now<talkEnd+.27)return;
       if(viewOK(b)){
          pose(a,'listen',2.18,b);pose(b,'chat',2.22,a);voice(b,line,2.05)
       }
       reply=null;return
    }
    if(chatAt>sim||now<talkEnd+1.7||!radio())return;
    chatAt=sim+1.21;
    let speakerA=null,listener=null,lines=null,rank=1e6;
    for(const n of nearby){
       const r=n.rn;
       if(!free(n)||r.chat>sim||r.alarm>sim||square(n,player)>18.5**2)continue;
       if(r.share>sim){
          const line=r.say;
          if(line&&viewOK(n)){
             voice(n,line);r.share=0;chatAt=sim+6;return
          }
       }
       const first=n.id===8&&r.act==='photo'&&sim<resetAt+5.5;
       if(n.stayQuiet>sim||r.act&&!first||n.wave||n.look||r.wary>sim||inWay(n))continue;
       for(const u of nearby){
          if(n===u||!free(u)||u.stayQuiet>sim||u.rn.chat>sim||u.rn.wary>sim||u.rn.act||u.wave||u.look)continue;
          const d=square(n,u),intro=n.id===8&&u.id===0&&sim<resetAt+6.3;
          if(d<1.42**2||d>(intro?6.15:4.1)**2||abs(n.y-u.y)>.49||inWay(u))continue;
          const v=intro?-1:square(n,player)+d*1.8;
          if(v>=rank||!viewOK(n)||!lineOfSight(n,u))continue;
          speakerA=n;listener=u;rank=v;
          lines=intro||n.x< -148&&n.x> -172&&abs(n.z-191)<23&&sim<resetAt+9?d4Chat[inGameTime()<11?0:inGameTime()<17?1:2]:
             chat[(story*5+(n.role*3+u.role)+floor(inGameTime()/3))%chat.length]
       }
    }
    if(!speakerA)return;
    const a=speakerA,b=listener;
    story++;chatAt=sim+14.9+story%4;
    pose(a,'chat',3.06,b);pose(b,'listen',3.06,a);
    voice(a,lines[0],2.21);
    b.stayQuiet=max(sim+8,b.stayQuiet||0);b.rn.chat=sim+11.3;
    reply={a,b,stateA:a.rn,stateB:b.rn,at:sim+2.52,line:lines[1]}
 }
 function share(r,line,d=4){
    r.say=line;r.share=sim+d
 }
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
       if(!free(n)||r.act||n.wave||n.look||n===sayWho&&now<talkEnd||square(n,player)>25**2||inWay(n))continue;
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
 let stands=0,phase=0;
 function tick(t){
    const mode=vehicle?2:playing(guard)?1:0;
    if((delay-=t)>0&&phase===mode)return;
    if(phase!==mode){
       phase=mode;
       const r=sayWho?.rn;
       if(mode&&r?.ownUntil>=now&&r.said===talkLine)talkEnd=now;
       if(mode)reply=null
    }
    while(incidents.length&&incidents[0].time<sim-1.32)incidents.shift();
    if(!guard||guard.free||director||guard.ended)return;
    const c=vehicle||player;
    const hot=!!(monsters.length||hazards.length||fires.some(f=>!f.out&&square(c,f.p)<53**2)||cascades.some(a=>square(c,a.breakAt||a.b)<57**2));
    delay=hot||incidents.length?.142:.218;
    nearby.length=injured.length=localCars.length=0;
    for(const n of crowd)if(n.rn&&!n.pooled&&!n.seated&&abs(n.y-c.y)<14&&square(n,c)<37**2)nearby.push(n);
    if(nearby.length){
       for(const car of cars)if(!car.dead&&abs(car.y-c.y)<8&&square(car,c)<45**2)localCars.push(car);
       stands=0;for(const n of nearby)if(n.rn.act&&n.rn.end>sim)stands++;
       for(const n of nearby){
          if(hot||incidents.length)danger(n,hot);
          // At a crosswalk look one reaction ahead of a fast car, including
          // the time between two neighbourhood checks. Use the same sidestep.
          if(vehicle&&n.roadWalk?.walk&&abs(c.sp)>6.1&&square(n,c)<(8.54+min(6.8,.29*abs(c.sp)))**2)dodge(n,c);
          notice(n)
       }
       assist();exchange();background(hot)
    }else reply=null;
 }
 // Articulated reactions near the player. The whole character is still drawn
 // by personMesh; a 0 keeps its stock face, 1 keeps its arms, 2 replaces both.
 const twist=M(),sides=[-1,1],ink=0x182538,paper=0xf6f0e4,mint=0x4edaca;
 function draw(n,base,head){
    const r=n.rn;
    if(!r||dyn.mesh.count>21800)return 0;
    const dx=n.x-camera.position.x,dy=n.y+1.4-camera.position.y,dz=n.z-camera.position.z,d=dx*dx+dy*dy+dz*dz;
    if(d>(budget.tier>1?21:16)**2)return 0;
    const close=d<10.8**2,detail=d<6.9**2;
    const act=r.end>sim&&(!vehicle&&!playing(guard)||urgent(r.act))&&(!protectedByTask(n)||r.curb&&curbside(n))&&!occupied(n)&&!n.panic&&!n.wave?r.act:'';
    const worry=n.panic||r.mood==='alarm'||act==='shield',cross=n.angry||n.strike>0;
    const harm=n.down>0||n.rescuedDown>0;
    const happy=!worry&&!cross&&!harm&&(n.wave>0||n.follow||act==='chat'||r.mood==='relief'||act==='sip');
    const curious=r.mood==='wary'||act==='watch'||act==='help';
    const elapsed=sim-r.start,local=sim*2.6+r.key,voicing=sayWho===n&&now<talkEnd&&!harm;
    let u=act?clamp(min(elapsed,r.end-sim)*3.1):0;u*=u*(3-2*u);
    if(act||voicing||worry){
       let nod=act==='notes'||act==='route'?.36:act==='sip'?-.17:act==='shield'?.28:act==='photo'?.071:act==='listen'||act==='chat'?sin(elapsed*7)*.116:act==='stretch'?-.18:0;
       let yaw=act==='watch'?sin(elapsed*4)*.23:act==='chat'?.12*sin(local*2):0;
       if(r.curb&&act==='help')yaw=clamp(ang(n.a,r.turn),-.61,.61);
       if(act&&wantsPhone(n))nod-=.314;
       head.multiply(trs(twist,0,0,0,1,1,1,yaw*u,(nod*u)+(voicing?.044*sin(local*4):0),act==='call'||act==='help'?.157*u:worry?.043*sin(local*4):0))
    }
    const blink=harm||!worry&&((sim+r.key*1.217)%(3.1+r.key%6*.39)<.105||act==='phew'&&elapsed<.66);
    const frames=close&&n.work&&!n.vendor&&(n.role===0||n.role===3),visor=!n.work&&n.variant===1;
    if(visor)model(head,0,.012,.226,.474,.108,.049,ink);
    if(frames)model(head,0,.012,.229,.078,.025,.026,ink);
    for(const q of sides){
       const x=q*.103,shift=frames?.036:0;
       if(frames){
          model(head,x,.005,.227,.161,.129,.037,ink);
          model(head,x,.004,.247,.129,.092,.014,0xb0d4db)
       }
       if(!visor){
          model(head,x,.007,.222+shift,blink?.077:worry?.064:.057,blink?.018:worry?.087:.071,.023,ink);
          if(close&&!blink)model(head,x-.011,.026,.237+shift,.017,.019,.01,0xf8f2ed)
       }else if(close)model(head,x-.026,.031,.253,.027,.069,.009,0x6795b5,0,0,0,-.57);
       if(close||worry||cross||curious){
          const a=cross?.45:worry||curious?-.32:happy?.09:0;
          model(head,x,frames?.096:worry?.088:.075,.248+shift*.44,.083,.021,.015,n.hair,0,0,0,a*q)
       }
    }
    const wide=worry||voicing&&sin(sim*19)>.04,lip=harm?0x8d503c:0x723730;
    model(head,0,-.106,.22,wide?.082:happy?.103:.091,wide?.071:voicing?.043:.025,.019,lip);
    if(wide&&close&&!worry)model(head,0,-.087,.235,.061,.018,.013,paper);
    if(!wide&&(happy||curious||cross))for(const q of sides)model(head,q*.059,-.106+(happy?.018:-.018),.22,.024,.036,.019,lip);
    if(close){
       if(n.courier){
          model(head,0,.317,.016,.491,.047,.49,ink);
          model(head,0,.253,.265,.23,.051,.012,paper)
       }else if(n.work&&n.role===0&&!n.vendor){
          model(head,0,.293,-.046,.498,.031,.104,ink);
          for(const q of sides){
             model(head,q*.239,.143,-.046,.046,.298,.103,ink);
             model(head,q*.252,-.004,-.046,.088,.211,.181,ink);
             model(head,q*.303,-.004,-.046,.025,.119,.105,0x389ead)
          }
       }else if(n.work&&n.role===2){
          model(head,.238,.031,.033,.03,.034,.277,0xf1c152,0,0,.35);
          model(head,.238,.078,-.112,.033,.038,.057,0xb44040,0,0,.35)
       }else if(n.vendor&&!n.cc){
          model(base,0,.082,.187,.393,.427,.043,paper);
          model(base,0,.03,.217,.267,.132,.027,n.palette);
          model(base,0,.075,.236,.243,.024,.011,paper)
       }
    }
    if(!act)return 1;
    arms(n,base,act,u,elapsed,detail);
    return 2
 }
 // Two equal links. The elbow prefers the outside of the body; its bend
 // comes from shoulder-to-hand distance, so both hands meet the same prop.
 function link(b,x,y,z,X,Y,Z,w,c){
    const i=X-x,j=Y-y,k=Z-z,v=sqrt(i*i+k*k);
    model(b,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,w,sqrt(v*v+j*j)+.055,w*1.12,c,0,atan2(i,k),atan2(v,j))
 }
 function arm(b,n,q,h,v,d,u){
    const x=q*.354,y=.358;
    h=mix(q*.389,h,u);v=mix(-.15,v,u);d=mix(.046,d,u);
    const i=h-x,j=v-y,k=d,l=i*i+j*j+k*k;
    const dot=(q*.38*i-j-.09*k)/max(.0001,l);
    const tx=q*.38-i*dot,ty=-1-j*dot,tz=-.09-k*dot;
    const bend=sqrt(max(0,.069696-l*.25)/max(.0001,tx*tx+ty*ty+tz*tz));
    const X=x+i*.5+tx*bend,Y=y+j*.5+ty*bend,Z=k*.5+tz*bend;
    link(b,x,y,0,X,Y,Z,.179,n.palette);
    link(b,X,Y,Z,h,v,d,.144,n.skin);
    model(b,h,v,d,.163,.156,.164,n.skin)
 }
 function arms(n,b,a,u,t,detail){
    const wobble=sin(t*6.7),rise=sin(t*3.4),shell=0x233348;
    let lx=-.38,ly=-.139,lz=.071,rx=.38,ry=-.139,rz=.071;
    if(a==='photo'){
       lx=-.178;rx=.178;ly=ry=.498+.011*rise;lz=rz=.359
    }else if(a==='notes'||a==='route'){
       lx=-.17;ly=.234;lz=.396;rx=.102+.064*wobble;ry=.259+.049*rise;rz=.363
    }else if(a==='sip'){
       lx=-.149;ly=.487+.038*rise;lz=.319
    }else if(a==='stretch'){
       rx=.434+.047*rise;lx=-rx;ly=ry=.84+.018*wobble;lz=rz=.032
    }else if(a==='shield'){
       lx=-.267;rx=.267;ly=ry=.682+.03*wobble;lz=rz=.183
    }else if(a==='call'||a==='help'){
       lx=-.363;ly=.571;lz=.116;
       rx=a==='help'?.236:.414;ry=a==='help'?.403+.041*wobble:.12+.042*rise;rz=a==='help'?.464:.353
    }else if(a==='watch'){
       rx=.197;ry=.747+.013*rise;rz=.276
    }else if(a==='phew'){
       rx=.127+.135*rise;ry=.691;rz=.273;
       lx=-.26;ly=.241;lz=.272
    }else if(a==='chat'){
       rx=.314+.079*rise;ry=.354+.114*wobble;rz=.406;
       lx=-.262;ly=.15-.06*rise;lz=.329
    }else if(a==='listen'){
       rx=.147;ry=.367+.027*rise;rz=.242;
       lx=-.094;ly=.129;lz=.282
    }
    arm(b,n,-1,lx,ly,lz,u);arm(b,n,1,rx,ry,rz,u);
    if(u<.17)return;
    const x=mix(-.389,lx,u),y=mix(-.15,ly,u),z=mix(.046,lz,u);
    if(a==='photo'){
       const X=x+.172,Z=z+.071,snap=t>.98&&t<1.106;
       model(b,X,y,Z,.314,.183,.064,shell);
       model(b,X+.07,y+.019,Z+.044,.101,.106,.033,0x566572);
       model(b,X+.07,y+.019,Z+.066,.066,.069,.025,snap?paper:0x4699ad,snap?7:0);
       model(b,X,y,Z-.037,.261,.131,.017,0x66bfd1,7);
       model(b,X-.079,y+.026,Z+.041,.051,.035,.02,snap?0xfcfbe8:0xffbc4c,snap?7:0);
       if(detail)model(b,X-.07,y+.095,Z,.048,.023,.038,paper)
    }else if(a==='notes'||a==='route'){
       const X=x+.145,Z=z+.055,delivery=a==='route';
       model(b,X,y,Z,.298,.289,.037,delivery?0xfab339:0x245c73,0,0,.43);
       model(b,X,y-.011,Z+.024,.225,.207,.021,paper,0,0,.43);
       model(b,X-.032,y-.035,Z+.027,.067,.037,.028,0x18746c,0,0,.43,-.66);
       model(b,X+.019,y-.004,Z+.044,.126,.037,.025,0x18746c,0,0,.43,.86);
       model(b,X,y+.115,Z+.076,.116,.056,.032,shell,0,0,.43);
       if(detail)model(b,mix(.389,rx,u),mix(-.15,ry,u)+.055,mix(.046,rz,u),.039,.219,.032,delivery?ink:0xe8af32,0,0,-.35,-.39)
    }else if(a==='sip'){
       const X=x+.095,Y=y+.038;
       model(b,X,Y,z,.132,.176,.137,0xb96b36,0,0,-.36);
       model(b,X,Y+.082,z-.032,.157,.045,.157,paper,0,0,-.36);
       model(b,X,Y,z+.007,.144,.064,.143,0x367958,0,0,-.36)
    }else if(a==='call'||a==='help'){
       model(b,x+.072,y+.054,z-.064,.044,.261,.138,shell,0,0,-.19);
       model(b,x+.098,y+.057,z-.064,.013,.22,.105,mint,7,0,-.19);
       model(b,x+.046,y+.131,z-.107,.014,.049,.038,0xb4cccf)
    }
 }
 function report(g,loud=false){
    if(!g||g.free||g.time<(g.heardShot||0))return;
    g.heardShot=g.time+.39;
    const p=vehicle||player;
    alarm(p,loud?5.1:3.3,loud?10:6,loud);
    if(sim-locals.lead>4){
       locals.news=max(locals.news,2.62);locals.talk=min(locals.talk,.36)
    }
 }
 return {tick,reset,draw,dress,alarm,dodge,report}
})();
function meetingsTick(t){StreetRelations.tick(t)}
function resetMeetings(){StreetRelations.reset()}
// STREET RELATIONS END
