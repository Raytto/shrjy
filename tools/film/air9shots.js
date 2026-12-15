// Capture-only. Inject after QA inside the game closure on a disposable copy.
// 9:16 at 30 fps. Late-game fixture uses the existing support dispatch and
// stage-five creature. No flight poses, hits, destruction or scores are keyed.
window.air9shots=(()=>{
 const cuts=[
  {name:'rotor',frames:294,model:2,hour:17.87,x:-171.1,z:106.8,a:3.142,bx:-179.7,bz:199.2,path:'shell',rank:9,lead:54},
  {name:'return',frames:1355,model:3,hour:15.38,x:-175.2,z:213.87,a:0,bx:-179.7,bz:191.4,path:'rail',rank:9,lead:22,delay:.6}
 ];
 const f=v=>Number.isFinite(v)?+v.toFixed(3):v;
 const ease=(a,b,t)=>{let k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
 let id,opt,take,c,g,n,step,index,base,events,statsA,lastHit,history;
 function start(which=0,options={}){
    id=Number.isInteger(which)?which:cuts.findIndex(q=>q.name===which);opt=options;
    if(!cuts[id])throw Error('unknown air9shots take');
    take={...cuts[id],...opt};step=0;index=-1;base=take.lead;
    events=[];n=null;lastHit=-100;history=[];
    statsA={hits:0,shots:0,hurtTicks:0,damage:0,turn:0,high:0,low:Infinity,blocked:0,d4:null};
    capturing=true;denied=true;pressed.clear();pad.x=pad.y=0;mutedUI=true;
    qa.start();armed=true;freeCursor=false;gate='';director=viewer=null;touchUI=false;
    setHour(take.hour,true);if(typeof BasinRain!=='undefined')BasinRain.choose(opt.weather??1);
    adjustBudget(opt.tier??4,'take');g=guard;
    Object.assign(g,{done:4,crowns:4,wave:5,level:11,roll:557711,activeChampion:captains[4],front:-1,nextRide:4});
    g.unlocked[take.path]=take.rank;equip(take.path);g.rides[take.model]=true;
    const {x,z,a,model}=take;
    Object.assign(player,{x,z,y:terrainDeck(x,z)+.06,a,p:-.09,vx:0,vz:0,vy:0,fly:false,swim:false,ground:true});
    gate='fleet';deploy(model);
    c=vehicle;if(!c?.rig||c.support!==model)throw Error('support dispatch failed');
    armed=true;freeCursor=false;handFire=fireKey=false;
    if(modeCam)qa.tap('KeyX');if(modeCam)throw Error('external camera unavailable');
    mutedUI=opt.hud===false;g.tipLeft=0;syncUI();
    g.quota=g.waveKills=chapters[4].slice(2,9).reduce((a,b)=>a+b,0);
    // Jet opens during the final seconds of the stage-five warning.
    if(!id)boss();
    else {
      g.phase='alarm';g.rest=take.delay+take.lead/60+4.31;g.seal=8.8;
      g.bossPos=[take.bx,take.bz];syncGuard()
    }
    aim(-base/60);display(1/30);advance(base);
    probe(0);display(1/30);
    return [id,take.name,take.frames,rigs[model].name,captains[4][1],captains[4][2],W,H]
 }
 // Use the stage-five values and a fixed, empty patch of D4 West Rd.
 // Keep the battle running even when the player flies out and circles back.
 function boss(){
   const def=captains[4];
   n=spawnMob('king',take.bx,take.bz,def[2]);
   Object.assign(n,{captain:true,elite:true,name:def[1],focus:1,spawn:1.12,timer:1.37,hp:round(def[3]*g.setting.tough)});
   n.top=n.hp;n.walk=0;n.y=terrainDeck(n.x,n.z)+n.air;n.speed*=.93;TownSound.wind(n,true);
   Object.assign(g,{phase:'duel',boss:n,stage:0,queue:[],adds:6.31,summons:0,wake:2.08,
                 bossPos:[n.x,n.z],alarm:n.name,alarmDetail:def[4],alarmTime:2.05,rest:0});
   syncGuard();events.push(['arrival',round((step-base)/2),n.top,f(n.height)])
 } function pilot(t){
   pressed.clear();handFire=fireKey=false;
   const key=(code,on=true)=>{if(on)pressed.add('Key'+code)};
   if(id===0){
      key('W',t<1||t>=3.02&&t<5.13);
      key('S',t>=6.53&&t<9.2);
      if(t<.32||t>=5.49&&t<7.34)pressed.add('Space');
      key('D',t>=2.26&&t<3.29); key('A',t>=6.01&&t<6.35);
      key('C',t>=2.2&&t<3.1);
      handFire=t>.97&&t<1.68||t>2.23&&t<3.09||t>3.72&&t<4.41||t>5.14&&t<5.95||t>6.39&&t<7.24||t>7.84&&t<8.66;
   }else{
      t-=take.delay;
      if(!n&&t>=.85)boss();
      const right=t>=17.48&&t<20.37;
      key('W',t>=-.434&&t<35.4||t>=39.27);key('S',t>=35.4&&t<=37.4);
      if(t>=.94&&t<34.89||t>=39.96)pressed.add('ShiftLeft');
      if(t>=.92&&t<7.3||t>=40.07)pressed.add('Space');
      key('C',t>=32.18&&t<=36.69);
      key('D',right);handFire=t>34.35&&t<36.38||t>36.54&&t<37.98||t>38.31&&t<39.7||t>39.97&&t<40.77
   }
 } function aim(t){
    const bx=n?.x??take.bx,bz=n?.z??take.bz;
    const h=(n?.y??0)+(n?.height??33.108)*(id ? .267 : .27);
    const a=atan2(bx-c.x,c.z-bz),pitch=atan2(h-c.y-(id?2.47:3.04),max(1.66,hypot(bx-c.x,bz-c.z)-1.78));
    let yaw=a,p=pitch;
    if(id===0){
       yaw+=.049+.159*(1-ease(-.65,.81,t));p-=.371*(1-ease(-.6,.83,t));
       yaw-=.19*ease(8.13,9.82,t);p-=.236*ease(8.13,9.81,t)
    }else{
       t-=take.delay;
       const intro=1-ease(.36,2.41,t),track=ease(19.61,21.36,t),release=ease(40.42,42.03,t);
       const sign=atan2(-150.178-c.x, max(11.73,c.z-191.2));
       const bearing=c.a+intro*(sign+.067)+.188*ease(17.45,18.44,t);
       yaw=bearing+ang(bearing,a)*track;
       yaw+=ang(yaw,c.a-.16)*release;
       p=mix(-.218-.147*intro-.289*ease(16.44,19.42,t),pitch,track);
       p=mix(p,-.321,release)
    }
    driveCam=player.a=yaw;player.p=clamp(p,-1.23,.625);viewCamera(1/30)
 } // D4 Western entrance sign. Projected on screen, then checked on stills.
 function probe(k){
    if(!id)return;
    const p=V(-150.178,4.417,191.2).project(camera);
    if(abs(p.x)<.88&&abs(p.y)<.78&&abs(p.z)<1){
       const u=statsA.d4||(statsA.d4=[k,k]);
       u[1]=k
    }
 }
 function advance(target){
    for(;step<target;step++){
       if(vehicle!==c||gate||paused||freeCursor)throw Error('air9shots interrupted '+step+' '+gate);
       const t=(step-base)/60,a=c.a,old=n?.hp,was=n?.phase;
       pilot(t);simulate(1/60);
       if((step&1)===1)aim(t+1/60);
       const k=round((step+1-base)/2);
       if(step>=base){
          if((step&1)===1&&k<70)probe(k);
          if(n?.hp<old){
            if(k-lastHit>5)events.push(['hit',k,n.hp]);
            lastHit=k;statsA.damage+=old-n.hp
          }
          if(n?.phase>was)events.push(['phase',k,n.phase]);
          statsA.shots=g.shots;statsA.hits=g.hits;statsA.turn+=ang(a,c.a);
          if(n?.hurt>0)statsA.hurtTicks++;
          statsA.high=max(statsA.high,c.y);statsA.low=min(statsA.low,c.y);
          if(RigRide.read(c)?.blocked>.01)statsA.blocked++;
          if(k%30===0&&(step&1)===1)history.push([k,f(c.x),f(c.y),f(c.z),f(c.a),f(c.sp),n?.hp]);
       }
    }
    pressed.clear();handFire=fireKey=false
 }
 function frame(k){
    if(!c||!Number.isInteger(k)||k<index||k<0||k>=take.frames)throw Error('call start and use ascending frames');
    index=k;advance(base+k*2);display(1/30);
    return [id,k,f(step/60),f(c.x),f(c.y),f(c.z),c.hull,renderer.getContext().getError()]
 }
 function report(){
    return {report:'air9',id,k:index,total:take?.frames,zone:placeName(c),stage:g?.phase,rig:c?.support,hull:c?.hull,
      boss:n&&[n.name,f(n.height),n.hp,n.top,n.phase,f(n.x),f(n.z)],time:f((step-base)/60),speed:f(c?.sp),travel:f(c?.trip),
      ...statsA,events,history,gl:renderer.getContext().getError()}
 }
 return {cuts,start,frame,report}
})();
