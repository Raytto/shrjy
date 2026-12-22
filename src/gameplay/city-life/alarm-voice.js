// Brief cries belong to a single street visit. Don't consume a conversation
// turn, move the world RNG, or leave an utterance queued behind a menu.
const AlarmVoice=(()=>{
 const words={person:['哎哟！','Ow!'],cat:['喵！','Meow!'],dog:['汪！','Woof!']};
 const scream=['啊啊啊！','Aaaah!'];
 const asides={
   gun:[['麻将放炮哪有恁大声！','Mahjong’s never this loud!'],
     ['算了嘛，命要紧！','Let it go! Run!'],
     ['我锅里还烫着毛肚！','My tripe’s still in the hotpot!'],
     ['莫催，跑得比外卖快了！','I’m beating the delivery guy!']],
   collapse:[['楼垮了，房贷还在！','Flat’s gone. Loan’s still due!'],
     ['这哈真成露天茶馆了！','Now it’s an open-air teahouse!'],
     ['楼都下班了，我还没！','The building clocked out first!'],
     ['这盘房租该打折了嘛！','How about a rent cut now?']]
 };
 const sequence={gun:0,collapse:0};
 const calls=[],buffers=new Map(),sounds=new Set();
 let heard=new WeakMap(),visit=null,identity,context=null,after=-1,serial=0,nextAside=-1;
 const visitor=()=>Online.active?Online.me?.id:null;
 // Milliseconds, pitch, level, first two formants and breath. The two
 // peaks and the vowel change make the quick "ai-yo" one connected sound.
 const notes={
   person:[[0,184,0,740,1380,.45],[22,284,.95,830,1420,.27],[75,325,1,665,1720,.11],
     [142,243,.45,292,2230,.08],[170,224,.25,278,2320,.22],[222,289,.95,492,1140,.14],
     [278,231,.72,492,880,.09],[361,161,.28,421,824,.25],[416,135,0,370,760,.49]],
   scream:[[0,185,0,714,1292,.58],[30,329,1,883,1516,.24],[94,353,.87,842,1446,.19],
     [137,237,.16,734,1381,.35],[172,315,.94,874,1556,.25],[245,376,1,922,1462,.19],
     [294,249,.14,738,1344,.42],[330,332,.9,862,1491,.21],[405,354,.82,836,1418,.18],
     [493,262,.51,778,1296,.27],[568,175,0,697,1182,.56]],
   cat:[[0,470,0,588,1460,.18],[51,631,.51,667,1520,.07],[125,866,.97,925,1740,.04],
     [173,912,1,952,1830,.03],[267,716,.76,773,1470,.06],[355,516,.32,614,1230,.11],
     [407,462,0,534,1120,.20]],
   dog:[[0,176,0,376,914,.54],[16,305,.92,714,1520,.48],[46,331,1,828,1461,.35],
     [84,233,.78,669,1120,.24],[137,159,.42,428,993,.29],[202,104,0,353,877,.46]]
 };
 function sample(kind){
   if(buffers.has(kind))return buffers.get(kind);
   const rate=24000,keys=notes[kind],out=context.createBuffer(1,keys.at(-1)[0]*24,rate);
   const data=out.getChannelData(0),dog=kind==='dog',cat=kind==='cat';
   // Parallel band-pass resonators driven by glottal pulses and aspiration.
   function band(width){
     const r=exp(-PI*width/rate),rr=r*r;
     let a=0,b=0,c=0;
     return (x,f,i)=>{
       if(!(i%16))c=2*r*cos(2*PI*f/rate);
       const y=c*a-rr*b+(1-r)*x;b=a;a=y;return y
     }
   }
   const f1=band(dog?243:141),f2=band(dog?375:186),f3=band(368);
   let phase=0,seed=718639,prev=0,older=0,peak=.001,step=1;
   for(let i=0;i<data.length;i++){
     const t=i/24;
     if(t>=keys[step][0])step++;
     const a=keys[step-1],b=keys[step],k=(t-a[0])/(b[0]-a[0]);
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     const noise=seed/2147483648-1;
     phase+=mix(a[1],b[1],k)*(1+.012*sin(t*.091)+noise*(dog?.116:.021))/rate;
     const p=phase%1;
     const pulse=p<.43?.49*sin(PI*p/.43):p<.64?-sin(PI*(p-.43)/.21):0;
     const source=pulse*(dog&&floor(phase)%2?.52:1)+noise*mix(a[5],b[5],k);
     const drive=source-older;older=prev;prev=source;
     const voiced=f1(drive,mix(a[3],b[3],k),i)+.78*f2(drive,mix(a[4],b[4],k),i)+.4*f3(drive,cat?3160:2640,i);
     data[i]=mix(a[2],b[2],k)*Math.tanh(3.1*voiced);
     peak=max(peak,abs(data[i]))
   }
   for(let i=0;i<data.length;i++)data[i]*=.87/peak;
   buffers.set(kind,out);return out
 }
 function stop(){
   for(const src of sounds)src.stop();
   sounds.clear()
 }
 function audible(){
   return !!(soundOn&&ac&&master&&ac.state==='running'&&playSoundNow())
 }
 function cry(q,d){
   if(context!==ac){stop();context=ac;buffers.clear();after=-1}
   const t=ac.currentTime;
   if(t<after||d>=30)return;
   const src=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createStereoPanner?.();
   src.buffer=sample(q.scream?'scream':q.kind);
   src.playbackRate.value=.923+.154*unit(++serial*313)+(q.source==='monster'?.04:0);
   gain.gain.value=.48*(1-d/30)**1.55;
   src.connect(gain);
   if(pan){
     const basis=camera.matrixWorld.elements,eye=camera.position;
     const dx=q.n.x-eye.x,dz=q.n.z-eye.z;
     pan.pan.value=clamp((basis[0]*dx+basis[2]*dz)/max(1,hypot(dx,dz)),-.83,.83);
     gain.connect(pan);pan.connect(master)
   }else gain.connect(master);
   sounds.add(src);q.audio=src;
   src.onended=()=>{q.audio=null;sounds.delete(src);src.disconnect();gain.disconnect();pan?.disconnect()};
   src.start(t);
   // Use the audio clock too: fast simulation must not stack voices.
   after=t+(q.scream?.55:.31)
 }
 function reset(){
   for(const q of calls)q.el?.remove();
   calls.length=0;stop();heard=new WeakMap();visit=null;identity=null;after=nextAside=-1
 }
 function street(){
   return !gate&&!paused&&!hudPause&&!mutedUI&&!document.hidden&&
     !window.parkViewport?.blocked&&StreetAlarm.available()
 }
 function distance(n){
   const p=vehicle||player;
   return hypot(p.x-n.x,p.y-n.y,p.z-n.z)
 }
 function valid(n){
   return n&&!n.done&&!n.dead&&!n.pooled&&Number.isFinite(n.x+n.y+n.z)&&
     !(SchoolSafety.active()&&SchoolSafety.inside(n.x,n.z))
 }
 const limit=()=>touchUI||W<820||H<490?2:3;
 function start({n,kind,source,head}){
   const witness=Object.hasOwn(asides,source);
   if(!street()||!valid(n)||!Object.hasOwn(words,kind)||source!=='shot'&&source!=='monster'&&!witness)return false;
   if(visit!==guard||visitor()!==identity){reset();visit=guard;identity=visitor()}
   const d=distance(n);
   if(d>32||sim<(heard.get(n)??-1))return false;
   const outside=witness&&!projected(n.x,n.y+1.74,n.z).in;
   const score=d+(witness?38:source==='shot'?0:6)+(n.followOwner?4:0)+(outside?32:0);
   // Prefer a nearby hit to a remote commotion. Never build a backlog.
   if(calls.length>=limit()){
     const last=calls.at(-1);
     if(last.end>sim&&valid(last.n)&&last.score<=score)return false;
     calls.pop().el?.remove()
   }
   heard.set(n,sim+2);
   calls.push({n,kind,source,head,score,scream:witness&&kind==='person',at:sim,end:sim+1.27,fresh:audible()});
   calls.sort((a,b)=>a.score-b.score);
   return true
 }
 function crown(q){
   if(q.head)return q.head(q.n);
   if(q.n.alarmCrown)return q.n.alarmCrown;
   const n=q.n,fall=clamp(n.fall||0),cat=q.kind==='cat',person=q.kind==='person';
   const reach=person?0:cat?.3:.39,a=n.a||0;
   const lift=n.lift?n.lift*(1-clamp(n.elapsed/.27)**2):0;
   return {x:n.x+reach*sin(a),z:n.z+reach*cos(a),
     y:n.y+lift+(person?1.77:cat?.46:.69)*(1-.62*fall)}
 }
 const avoid=['streetVoice','marketVoice','speech','streetAction','streetPlay','onToasts','heroTray','wearOpen',
   'armory','belt','atlasQuick','raidNav','nextWave','boss','warning','promptBar','centerTip','stick','fireTouch',
   'mobBoard','mobTalk','leap','aimTouch','onMobile','schoolChant'];
 function occupied(){
   const taken=[];
   function add(el){
     if(!el||el.hidden)return;
     const r=el.getBoundingClientRect();
     if(r.width&&r.height)taken.push(r)
   }
   for(const id of avoid)add($(id));
   for(const el of document.querySelectorAll('.streetCheer:not([data-alarm]):not([hidden])'))add(el);
   taken.push({left:W/2-16,right:W/2+16,top:H/2-16,bottom:H/2+16});
   return taken
 }
 function place(q,taken){
   const h=crown(q);
   if(!h)return false;
   const p=projected(h.x,h.y,h.z);
   if(!p.in)return false;
   const eye=camera.position,ray=V(h.x-eye.x,h.y-eye.y-.055,h.z-eye.z),d=ray.length();
   if(d>.3&&scanRay(eye,ray.normalize(),d,false,true).d<d-.11)return false;
   if(!q.el){
     const el=q.el=document.createElement('div');
     el.className='streetCheer';el.dataset.alarm=q.kind;el.dataset.source=q.source;
     el.dataset.edge='';el.dataset.tone='monster';el.setAttribute('translate','no');
     el.style.cssText='left:0;top:0;padding:.29em .64em;white-space:nowrap;font-size:clamp(13px,min(1.32vw,2.65vh),18px);line-height:1.25;pointer-events:none';
     $('hud').append(el)
   }
   // A single visible runner gets a parting remark. Other witnesses keep
   // their short cry, even in a crowd or during sustained gunfire.
   if(q.scream&&!q.aside&&sim-q.at>=.59&&sim>=nextAside){
     const lines=asides[q.source];
     q.aside=lines[sequence[q.source]++%lines.length];
     q.end=sim+1.72;nextAside=q.end+.55
   }
   const el=q.el,text=(q.aside||(q.scream?scream:words[q.kind]))[english()?1:0];
   if(el.textContent!==text||q.w!==W||q.h!==H){
     el.textContent=text;el.hidden=false;q.w=W;q.h=H;q.half=el.offsetWidth/2;q.height=el.offsetHeight
   }
   const half=q.half,offset=half-11;
   let y=round(p.y-10);
   while(y>=q.height+7&&p.y-y<=q.height+42){
     let next=-Infinity;
     for(const move of [0,-offset,offset]){
       const x=round(clamp(p.x+move,half+6,W-half-6));
       if(abs(p.x-x)>offset+1)continue;
       const left=x-half,right=x+half,top=y-q.height,bottom=y+7;
       const obstacle=taken.find(r=>left<r.right+4&&right>r.left-4&&top<r.bottom+3&&bottom>r.top-3);
       if(obstacle){next=max(next,floor(obstacle.top-10));continue}
       taken.push({left,right,top,bottom});
       el.style.setProperty('--voice-x',round(p.x-x)+'px');
       el.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-100%)';
       el.style.opacity=String(clamp(min((sim-q.at+.065)*10,(q.end-sim)*5.8)));
       return true
     }
     y=next
   }
   return false
 }
 function paint(){
   if(!calls.length&&!sounds.size)return;
   if(visit!==guard||visitor()!==identity||!street()){reset();return}
   const play=audible();
   if(!play&&sounds.size)stop();
   while(calls.length>limit())calls.pop().el?.remove();
   let taken;
   for(let i=0;i<calls.length;){
     const q=calls[i];
     if(sim<q.at||sim>=q.end||!valid(q.n)||distance(q.n)>34){
       if(sounds.has(q.audio))q.audio.stop();
       q.el?.remove();calls.splice(i,1);continue
     }
     if(q.fresh&&play&&sim-q.at<.18)cry(q,distance(q.n));
     q.fresh=false;
     const visible=place(q,taken??=occupied());
     if(q.el)q.el.hidden=!visible;
     i++
   }
 }
 return {start,paint,reset}
})();
