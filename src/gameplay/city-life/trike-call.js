// A moving market or street trike has a real seated driver. Its short
// call is local ambience: never create another pedestrian, change the
// traffic lease or consume the map's random stream for a line of dialogue.
const TrikeCall=(()=>{
 const lines=[['能，能拉','Yeah, I can haul it.'],['只能拉一点点','Just a little bit, though.']];
 let call=null,seen=new WeakSet(),checkAt=0,again=0,salt=1;
 function riding(c,n){
   const kind=c.trikeRoute?.kind;
   return (kind===2&&c.style===36||kind===3&&c.style===37)&&c.def?.trike&&
     c!==vehicle&&c.driver===n&&n?.seated&&!n.dead&&!n.pooled&&!n.captured&&!n.streetDown&&!n.down&&!n.panic&&
     (c.bot||c.streetMirror)&&!c.dead&&!c.tagged&&!c.motorId&&!c.motorHold&&!c.motorRemote&&
     c.lastTaken==null&&c.hull===c.hullMax&&!c.stop&&!c.soak&&c.grounded&&c.sp>.72&&
     abs(c.spin)<.55&&!Takeover.involves(c)
 }
 function quiet(){
   return alive()&&!document.hidden&&!window.parkViewport?.blocked&&!paused&&!hudPause&&!mutedUI&&
     !gate&&!Online.writingChat&&(!Online.active||Online.connected)&&
     !player.fly&&!player.swim&&!player.stool&&!race&&!shootout&&!busyScene&&!aiming&&
     !(guard.alarmTime>0)&&!playing(guard)&&now>=talkEnd+.33
 }
 function heardAt(c){
   const p=vehicle||player;
   return abs(c.y-p.y)<3.6&&spotDistance(c,p)<32**2
 }
 // One chance per passing driver, even across a stoplight or a lease
 // handover. Allow a reply to an existing conversation to go first.
 function tryStart(p){
   if(call||typeof StreetTrikes==='undefined'||sim<again||sim<checkAt||answer||sim-lastHail<1.9||!quiet())return false;
   checkAt=sim+.31;
   for(const c of cars){
     const n=c.driver;
     if(!c.trikeRoute||!n||seen.has(n)||!riding(c,n)||abs(c.y-p.y)>2.6||spotDistance(c,p)>22**2)continue;
     // Avoid starting the first line when the rider is already leaving
     // earshot. A passing car and the trike may be heading the same way.
     const dx=c.sp*sin(c.a)-(vehicle?vehicle.sp*sin(vehicle.a):0);
     const dz=c.sp*cos(c.a)-(vehicle?vehicle.sp*cos(vehicle.a):0);
     if((c.x-p.x+2.8*dx)**2+(c.z-p.z-2.8*dz)**2>31**2)continue;
     const anchor=cabHead(c);
     if(!projected(anchor.x,anchor.y,anchor.z).in||!visibleFrom(p,c))continue;
     seen.add(n);
     if(unit(salt^Math.imul(n.styleId||n.id,577))>=(c.style===36?.4:.23))continue;
     // Chromium loads the local voices asynchronously on first access.
     if(soundOn&&playSoundNow())try{window.speechSynthesis?.getVoices()}catch{}
     call={c,n,start:sim,line:null,part:0};
     again=sim+120;
     return true
   }
   return false
 }
 function stopSound(q){
   if(!q.speech)return;
   q.speech=null;
   try{window.speechSynthesis.cancel()}catch{}
 }
 // Only use a locally installed voice. Never send a line to a remote
 // synthesizer or queue it behind a different utterance. Captions and the
 // handset gesture remain independent of audio availability and mute.
 function speakLocal(q){
   if(!soundOn||!playSoundNow()||!ac||ac.state!=='running')return;
   try{
     const s=window.speechSynthesis,en=english();
     if(!s||s.speaking||s.pending||s.paused||!window.SpeechSynthesisUtterance)return;
     const lang=en?/^en(?:[-_]|$)/i:/^(?:zh(?:[-_](?:CN|Hans))?|cmn(?:[-_](?:CN|Hans))?)$/i;
     const local=s.getVoices().find(v=>v.localService&&lang.test(v.lang));
     if(!local)return;
     const u=new window.SpeechSynthesisUtterance(q.line.text);
     u.voice=local;u.lang=local.lang;u.rate=en?1.12:1.04;
     u.volume=clamp(initVolume*1.75*(1-sqrt(spotDistance(q.c,vehicle||player))/32));
     u.onend=u.onerror=()=>{if(q.speech===u)q.speech=null};
     q.speech=u;s.speak(u)
   }catch{q.speech=null}
 }
 function hangUp(){
   const q=call;if(!q)return;
   call=null;stopSound(q);
   if(q.line&&voice===q.line){voice=null;voices.hidden=true}
 }
 function advance(){
   const q=call;
   if(!q)return;
   const t=sim-q.start;
   if(t<0||t>=4.27||!quiet()||!riding(q.c,q.n)||!cars.includes(q.c)||!heardAt(q.c)||
     voice&&voice!==q.line&&sim<voice.end||q.line&&voice!==q.line)return hangUp();
   if(q.speech&&(!soundOn||!playSoundNow()))stopSound(q);
   if(q.line){
     const text=lines[q.part-1][english()?1:0];
     if(text!==q.line.text){q.line.text=text;q.line.vw=null;stopSound(q)}
     if(q.line.vw!==W||q.line.vh!==H)q.line.x=q.line.y=q.line.panels=null
   }
   if(q.part===2||t<(q.part?2.03:.35))return;
   // A skipped frame must not play both halves at once, or start midway
   // through the punchline after resuming in a different location.
   if(t>=(q.part?3.32:1.36)||!speak(q.n,lines[q.part],'trikeCall',2,false,q.c))return hangUp();
   q.line=voice;voice.end=q.start+(q.part?3.91:1.87);
   nextLine=voice.end+2.6;
   q.part++;stopSound(q);speakLocal(q)
 }
 function reset(){
   hangUp();seen=new WeakSet();checkAt=again=0;salt=topicSeed
 }
 // Anchor the receiver to the moving ear. The palm follows the receiver
 // in chest space while the other hand continues to steer in seat space.
 const inv=M();
 function hand(chest,style,lod,head){
   const t=sim-call.start;
   const k=clamp(min(t,4.27-t)/.35),lift=k*k*(3-2*k);
   const reach=1-lift;
   const f=BModel.frame(head,-274-62*reach,-48-478*reach,53+213*reach,-.53+.8*reach,-.08,-.12-1.26*reach);
   const b=People.art.put(f);
   b(0,0,0,48,251,134,0x12202b,2);
   b(-21,0,0,12,238,119,0x289c98,2);
   if(!lod){
     b(-29,85,-26,8,48,43,0x0c2026,2);
     b(-35,86,-25,6,23,20,0x88cfd0,2);
     b(24,0,0,5,219,112,0x83eee1,2)
   }
   const wrist=V(-.091,-.078,.008).applyMatrix4(f).applyMatrix4(inv.copy(chest).invert());
   People.art.arm(style,chest,-1,V(-.351,.358,0),V(-.464+.074*reach,.322-.244*reach,.22),wrist,lod)
 }
 function seat(c,n,options){
   if(!call||call.c!==c||call.n!==n||!riding(c,n)||!quiet())return;
   const t=sim-call.start;
   if(t<0||t>=4.27)return;
   const lift=clamp(min(t,4.27-t)/.35);
   options.speaking=!!call.line&&sim<call.line.end;
   options.roll=.078*lift;options.nod=lift*(.05+(options.speaking?.047*sin(t*8):0));
   options.rightArm=hand
 }
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)hangUp()});
 window.addEventListener?.('pagehide',hangUp);
 return {tryStart,advance,reset,seat,get busy(){return !!call},
   covers:(c,n)=>!!call&&call.c===c&&call.n===n&&riding(c,n)}
})();
