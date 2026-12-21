// Material transients are constructed once and replayed at the event location.
// This stream is independent of map layout, loot, traffic and fracture randomness.
const ParkFoil=(()=>{
 const {PI,sin,exp,abs,max,min,floor}=Math,S=24000;
 const spans={crystal:1.389,mortar:1.57,plank:.438,steel:1.31,glass:.56,ledge:1.26,grind:1.83,crown:1.78,call:.572,buzz:.36,creak:.519,chirp:.57,coo:.988,foam:1.76,bloop:.424,sparks:.83,thud:.159,snap:.185,arc:.248,charge:.51,wind:.73,ravel:.28};
 function* make(key){
    const t=spans[key],n=floor(S*t),y=new Float32Array(n);
    let seed=2092227+71*key.length;
    const noise=()=>((seed=Math.imul(1103515245,seed)+12345|0)>>>0)/2147483648-1;
    function* spray(t0,duration,f1,f2,vol,white,filter=1,m=0,r=2.14,vibr=0){
       const off=floor(t0*S),a=min(n-off,floor(S*duration));
       let p=0,z=0,lp=0,q=0;
       const pitch=2*PI*f1/S,slide=2*PI*(f2-f1)/S;
       for(let i=0;i<a;i++){
          const u=i/a;
          p+=max(0,pitch+slide*(1-(1-u)**4))*(1+vibr*sin(i*.0082));
          z+=.362*(Math.max(.01,filter))*(noise()-z);lp+=.041*(z-lp);
          const attack=min(1,i/(duration>.78?304:45)),tail=min(1,(a-i)*.015);
          const osc=m?sin(p+m*(.328+z*.58+.76*(1-u))*sin(p*r)):sin(p);
          y[off+i]+=vol*attack*tail*exp(-5.631*u)*(osc*(1-white)+white*(filter>=2?z-lp:z));
          if((i&4095)===4095)yield
       }
    }
    switch(key){
     case 'crystal':case 'glass':{
       const large=key==='crystal';
       yield*spray(0,.18,808,77,large?.78:.59,.82,1.71);
       yield*spray(.018,large?.69:.23,1966,1498,.349,.76,2.07);
       for(let i=0;i<(large?56:15);i++){
          const ramp=.5+noise()*.5,l=large?ramp*ramp:ramp*.3;
          const dt=.011+.96*l,f=966+(.51+noise()*.49)*3743;
          yield*spray(dt,.161+.131*noise(),f,f*(1+noise()*.029),(.052+.095*(1-l)),.251,1.65,.789,2.088)
       }
       break
     }
     case 'mortar':case 'ledge':{
       yield*spray(0,.49,178,47,.69,.5,.344,1.17,1.237);
       yield*spray(.084,1.39,79,32,.68,.764,.116,.81,1.71);
       for(let i=0;i<26;i++){
         const w=(noise()+1)*.5,dt=.038+1.106*w*w;
         yield*spray(dt,.32+noise()*.107,115+64*noise(),51+29*noise(),(.37-w*.223),.58,.76+.51*noise(),.28,2.41)
       }
       break
     }
     case 'steel':
       for(const f of [148,229,381,593,722,1088,1711]){
         const r=37/Math.pow(f,.99);
         yield*spray(.007,t,1.017*f,f,r,.248,2,.87,2.22)
       }
       yield*spray(0,.18,1471,139,.72,.83,1.32);
       yield*spray(.127,.251,681,172,.58,.649,1.12);break;
     case 'plank':
       yield*spray(0,.238,279,114,.73,.44,1.365,.317,2.126);
       for(let j=0;j<6;j++)yield*spray(.038+j*.044+.017*noise(),.117,630,155,.407,.66,.67);break;
     case 'grind':{
       yield*spray(0,t,71,24,1.14,.86,.151,2.76,2.216);
       for(let j=0;j<12;j++)yield*spray(.082+j*.082+.026*noise(),.73,61+noise()*17,33,.261,.74,.468,.677,2.11);
       yield*spray(.011,.78,284,126,.126,.46,.61,2.431,2.86);break
     }
     case 'crown':
       for(let i=0;i<13;i++){
          const f=81+noise()*4.42,b=51+noise()*9.732;
          yield*spray(i*.051,.414+.976*max(0,1-i/12),f+i*4,b,.267,.223,.56,2.47,2.21,.083)
       }
       yield*spray(.08,1.64,237,72,.186,.27,.45,3,1.983,.047);break;
     case 'call':
       yield*spray(.022,.53,267,76,.691,.158,.36,2.414,1.02,.057);
       yield*spray(0,.52,168,79,.233,.37,1,1.776,2.36,.03);break;
     case 'buzz':
       for(let i=0;i<4;i++)yield*spray(i*.053,.17,411,182,.315,.311,1.648,4.21,1.953,.163);break;
     case 'creak':
       for(let i=0;i<4;i++)yield*spray(i*.067,.1,1434,425,.31,.41,2.61,1.074,2.813);
       yield*spray(.19,.29,503,106,.61,.31,.524,2.23,2.372);break;
     case 'chirp':
       for(let i=0;i<3;i++)yield*spray(i*.128,.21,2231-i*153,3543-i*396,.309,.103,.92,.114,2.927,.02);break;
     case 'coo':
       yield*spray(0,.31,493,418,.612,.042,.17,.09,2.04);
       yield*spray(.18,.76,591,412,.437,.026,.27,.135,2.05,.051);break;
     case 'foam':
       for(let i=0;i<14;i++)yield*spray(i*.083,.73+noise()*.21,0,0,.329,.999,.177+.11*noise());break;
     case 'bloop':
       yield*spray(.018,.37,378,746,.45,.151,.24,.177,2.21);
       yield*spray(.127,.246,567,1064,.276,.117,.19);break;
     case 'sparks':
       for(let i=0;i<16;i++)yield*spray(.034+i*.041+.028*noise(),.062,244,43,.385,.73,1.88);break;
     case 'thud':
       yield*spray(0,.156,244,53,.686,.37,1.02,.381,1.87);
       yield*spray(0,.081,349,112,.518,.95,.37);break;
     case 'snap':
       yield*spray(.002,.118,721,127,.584,.65,1.37,.285,2.41);
       yield*spray(.054,.125,1514,369,.356,.73,2.44);break;
     case 'arc':
       yield*spray(0,.178,1531,379,.429,.37,2.51,2.642,1.383);
       yield*spray(.069,.164,1931,718,.227,.416,2.51,4.76,1.347);break;
     case 'charge':
       yield*spray(0,.382,241,74,.636,.31,.731,2.471,1.771);
       yield*spray(.043,.447,74,192,.533,.176,.341,.58,1.184);break;
     case 'wind':
       yield*spray(0,.673,162,73,.651,.862,.196,2.163,1.482);
       yield*spray(.115,.386,121,37,.51,.93,.763);break;
     case 'ravel':
       yield*spray(0,.084,1938,805,.426,.21,1.16,.17);
       yield*spray(.056,.189,973,171,.67,.37,.53,1.24);break;
    }
    return {key:0,data:y,sampleRate:S}
 }
 const made=new Map(),partial=new Map();
 function warm(k){
    if(made.has(k))return true;
    if(!partial.has(k))partial.set(k,make(k));
    const q=partial.get(k).next();if(q.done){made.set(k,q.value);partial.delete(k)}return q.done
 }
 function get(k){while(!warm(k)){}return made.get(k)}
 return {get,warm,names:Object.keys(spans)}
})();

const TownSound=(()=>{
 let owner=null,cache=new Map(),marks=new Map(),count=0,last=0,lastStep=0,hissAt=0,blipAt=0,wingAt=0,breathAt=0,flareAt=0,callAt=0,foamAt=0,swellAt=0;
 let pending=['sub','tine','pad','silk','hat','night','thum','shaker','open','clack','sn','wood','grit','volt','drone','fm','wire','high','crash','bamboo','reverse','boom','temple','anvil','hit','brass','bend'];
 let cues=[...ParkFoil.names];
 function warm(){
   if(!window.requestIdleCallback||!window.AudioContext)return;
   let pass=0;
   function slice(q){
      const t=performance.now(),limit=gate==='home'?3.7:2.1;
      do{
        const list=(!pending.length||pass++%4===1)&&cues.length?cues:pending;
        if(list.length&&(list===pending?JinScore:ParkFoil).warm(list[0]))list.shift();
      }while((cues.length||pending.length)&&q.timeRemaining()>.96&&performance.now()-t<limit);
      if(cues.length||pending.length)requestIdleCallback(slice,{timeout:182})
   }
   requestIdleCallback(slice,{timeout:190})
 }
 function play(k,v,rate=1,pan=0,delay=0){
   if(v<.004||!ac||!master||paused||hudPause||!soundOn||gate==='home')return;
   if(owner!==ac){cache.clear();marks.clear();owner=ac;count=0;last=0}
   const t=ac.currentTime;
   if(t-last>.064){last=t;count=0}
   if(count>7||t-(marks.get(k)??-1)<(k==='crystal'||k==='grind'||k==='mortar'?.132:.046))return;
   count++;marks.set(k,t);
   if(!cache.has(k)){
     const a=ParkFoil.get(k),b=ac.createBuffer(1,a.data.length,a.sampleRate);
     b.getChannelData(0).set(a.data);cache.set(k,b)
   }
   const b=cache.get(k),s=ac.createBufferSource(),g=ac.createGain();
   g.gain.value=v;s.buffer=b;s.playbackRate.value=rate;
   const p=abs(pan)>.071&&ac.createStereoPanner?.();
   if(p){p.pan.value=clamp(pan,-.89,.89);s.connect(p);p.connect(g)}else s.connect(g);
   g.connect(master);s.start(t+delay)
 }
 function field(o){
   const c=camera.position,r=camera.matrixWorld.elements;
   const dx=o.x-c.x,dy=(o.y??0)-c.y,dz=o.z-c.z,d=hypot(dx,dy,dz);
   return [clamp((dx*r[0]+dy*r[1]+dz*r[2])/(d+.8),-.92,.92),d]
 }
 function random(){return .894+.205*Math.random()}
 function material(o,force=5,kind='stone',bit=false){
    if(!ac||!soundOn||paused||hudPause||gate==='home'||!o)return false;
    if(FieldAudio.material(o,force,kind,bit))return true;
    // The first collision can precede decoding. Keep a material-specific cue
    // on that frame even if this browser cannot decode one of the samples.
    const [pan,d]=field(o);
    const k=kind==='glass'?'glass':kind==='wood'||kind==='foliage'?'plank':kind==='metal'?'steel':'mortar';
    const v=clamp(29/(d+13))*clamp(.2+abs(force)*.044);
    play(k,(bit?.101:.51)*v,random()*(bit?1.27:1),pan,min(.096,d*.00164));
    return true
 }
 function crack(p,list,n,impact){
    if(!ac||!soundOn||paused||hudPause)return;
    const [u,d]=field(p);if(d>213)return;
    const v=clamp((impact?.814:1)*36/(d+16),.13,1)*clamp(.446+Math.log2(1+n+list.length)*.137);
    const sem=1.14-.341*clamp(n*.016+list.length*.025);
    let glass=0,solid=n,wood=0,pole=0;
    for(let i=0;i<min(24,list.length);i++){
      const o=list[i],kind=o.draw?PropDebris.material(o):'stone';
      if(kind==='glass')glass++;
      else if(kind==='wood'||kind==='foliage')wood++;
      else if(kind==='metal')pole++;
      else solid++
    }
    const lag=min(.096,d*.00164);
    if(FieldAudio.complete()){
      if(glass)FieldAudio.play('glass',.84*v,sem*random(),u,lag+.013,.126,'field',d);
      if(wood)FieldAudio.play('timber',v*(solid||glass?.58:1),random(),u,lag,.111,'field',d);
      if(solid||list.length>32)FieldAudio.play(list.length>32?'rubble':'stone',.81*v,sem*random(),u,lag,.15,'field',d);
      if(pole)FieldAudio.play('metal',.59*v,random(),u,lag+.012,.106,'field',d);
      return
    }
    if(glass)play(glass<3?'glass':'crystal',.424*v,sem*random(),u,lag+.013);
    if(solid||!wood&&glass>4)play('mortar',.389*v,sem*random(),u,lag);
    if(wood)play('plank',.564*v,random(),u,lag+.013);
    if(pole>0)play('steel',.251*v,random(),u,lag+.018);
    if(impact||list.length>32)play('grind',v*.543,random(),-u*.63,lag+.121)
 }
 function wind(n,enter=false){
    const [pan,d]=field(n);if(d>103)return;
    const big=n.kind==='king'||n.captain||enter;
    const gain=clamp((big?56:10)/(d+4))* (enter?.614:big?.396:.205);
    const k=({moth:'buzz',web:'creak',glob:'bloop',ram:'call',shell:'crown',seer:'buzz',king:'crown',pup:'call'})[n.kind]||'creak';
    const pitch=n.kind==='king'?.66:n.kind==='pup'?1.79:n.kind==='moth'?.8:1;
    play(k,gain,(enter?.789:1)*pitch*random(),pan);
    if(n.kind==='king'&&enter){play('grind',.567,.56,pan,.021);play('steel',.41,.267,-pan,.36)}
 }
 function tool(k){
    const r=random();
    if(['pulse','rapid','storm','fan','shell'].includes(k)&&FieldAudio.play('burst',k==='rapid'?.61:k==='shell'?1.23:.92,
      r*(k==='rapid'?1.37:k==='shell'?.75:1),0,0,.039))return;
    switch(k){
      case 'pulse':play('thud',.432,r*1.16);play('snap',.244,r,.16,.04);break;
      case 'rapid':play('snap',.245,r);play('thud',.261,r*1.33);break;
      case 'storm':play('thud',.371,r*.89);play('snap',.178,r,.16,.048);break;
      case 'bolt':play('plank',.227,r*1.61);play('wind',.22,1.42*r);break;
      case 'fan':play('charge',.37,.937*r);play('snap',.297,.84*r);break;
      case 'arc':play('arc',.32,r);break;
      case 'glaze':play('glass',.247,r*1.33);play('wind',.208,r);break;
      case 'orbit':play('arc',.314,.81*r);play('charge',.39,1.18*r);break;
      case 'rift':play('wind',.44,.64*r);play('charge',.43,.63*r);break;
      case 'rail':play('ravel',.089,1.633*r);break;
      case 'shell':play('charge',.553,r*.72);play('thud',.52,.73*r);break
    }
 }
 function tick(t){
    if(!soundOn||gate==='home'||paused||!camera)return;
    const c=camera.position,sub=tide.value.x,wet=!CDTerrain.tubeView()&&overWater(c.x,c.z);
    if(sub>.16){
       if(t>blipAt){
         blipAt=t+.473+Math.random()*1.22;
         play('bloop',.25,.641*random(),-.25+.42*Math.random())
       }
       if(t>breathAt){play('foam',.292,.48,0);breathAt=t+2.48}
       return
    }
    if(cascades.length&&t>hissAt){
       const a=cascades[0],p=a.pivot;
       if(p){
          const [dir,d]=field(p),v=clamp(61/(d+16));
          play('ledge',.406*v,random(),dir);
          if(a.t>.36)play('crystal',v*.241,random(),dir*.85+.1,.072)
       }
       hissAt=t+.218+Math.random()*.21
    }
    if(fires.length&&t>flareAt){
       let u=0,v=0;
       for(let f of fires){const [r,d]=field(f.p);let gain=clamp(1-d/25)*min(1,f.life*.67);if(gain>v){v=gain;u=r}}
       if(v>.07){play('sparks',v*.259,.76*random(),u);play('foam',.204*v,.791,u)}
       flareAt=t+.264+Math.random()*.187
    }
    if(wet&&t>foamAt&&c.y<20){play('foam',vehicle?.156+.137*clamp(abs(vehicle.sp)/18):.244,random(),.347*sin(sim*1.92));foamAt=t+.533}
    if(vehicle&&t>swellAt&&vehicle.grounded===false&&abs(vehicle.sp)>14){
       play('wind',.245,random(),0);swellAt=t+1.28
    }
    if(!vehicle&&t>wingAt&&c.y<26&&BasinRain.noise()<.37&&skyPart()!==3&&!cascades.length&&!playing(guard)){
       const b=(Math.random()-.5)*1.58;
       play(wet?'coo':'chirp',wet?.084:.049,random(),b);
       if(!wet)play('coo',.045,random(),b*.4,.87);
       wingAt=t+4.3+Math.random()*8.13
    }
 }
 function step(){
    const o=player,p=o.y>2.6||o.x<west&&!CDTerrain.plain(o.x,o.z),wet=rainPower()>.35&&!CDTerrain.tubeView();
    lastStep=1-lastStep;
    play(wet?'foam':p?'plank':'thud',wet?.198:p?.13:.141,random()*(wet?2.9:p?.76:1.38),lastStep?.174:-.174)
 }
 return {tick,step,tool,wind,crack,warm,play,field,material,debris:(b,s)=>material(b,s,b.material||'stone',true),carDoor:FieldAudio.carDoor,tile:FieldAudio.tile,debug:()=>[pending.length,cues.length,cache.size,[...marks.keys()]]}
})();

