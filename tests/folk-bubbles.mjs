// Called from folk-lawns.mjs voices. Positions, event identity and actor
// outfits come from the real deterministic lawn generator. The probe calls
// an existing speech event directly so it needn't wait for random dialogue.
export function bubbleProbe(lab){
 const exact=(ok,message)=>{if(!ok)throw new Error(message)};
 const places=[
   [-1624.18,-12680.72,13.3],[-2319,4435,14.1],[763,-19740,11.1],[18571,-4280,14.9],
   [4621,-1258,10.4],[-114,11007,14.6],[3301,-11310,13.8],[-3497,-16355,11.3],
   [29088,-602,14.6]
 ];
 let scene,n;
 const row=(step,v)=>({step:'bubble-'+step,gl:renderer.getContext().getError(),...v});
 const advance=t=>{sim+=t;now+=t;actorSpeech();CityLife.paint()};
 function face(o,m){
   for(const distance of [2.78,3.6,4.1])for(const offset of [0,.7,-.54,1.38,-1.32,2.7,3.08]){
     const a=(m.a||0)+offset,x=m.x+distance*sin(a),z=m.z+distance*cos(a);
     if(overWater(x,z)||obAt(x,m.y+.08,z,.39,1.83,.15)||abs(floorAt(x,m.y+.27,z,.16)-m.y)>.22)continue;
     Object.assign(player,{x,y:o.y,z,a:atan2(m.x-x,z-m.z),p:m.lie?-.32:-.14});
     viewCamera(.036);display(.016);
     if(CityLife._visibility(player,m))return true
   }
   return false
 }
 function find(key){
   const match=o=>o.lawn&&!o.entry&&!o.gone&&!o.pack&&
     (key==='tiles'?o.tiles&&!o.full:key==='fullTiles'?o.tiles&&o.full:key==='stroll'?o.walk&&o.kind==='stroll':o.kind===key);
   for(const [x,z,h] of places){
     lab.visit('fixture',x,z,h);
     for(const o of CityLife.playGroups().filter(match)){
       for(const m of o.people){
         if(m.dead||m.down||m.streetDown||!face(o,m))continue;
         scene=o;n=m;advance(8.7);
         return
       }
     }
   }
   throw Error('No live lawn '+key)
 }
 function visible(el){
   exact(el&&!el.hidden&&el.textContent.trim(),'no text on '+el?.id);
   const r=el.getBoundingClientRect(),css=getComputedStyle(el);
   exact(r.width>10&&r.height>20&&r.left>=-.5&&r.top>=-.5&&r.right<=W+.5&&r.bottom<=H+.5,'outside viewport '+el.id+JSON.stringify(r));
   const hit=document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5);
   exact(css.pointerEvents==='none'&&!el.contains(hit)&&css.visibility==='visible'&&parseFloat(css.opacity)>.05,
     'caption captures input '+el.id);
   const overlaps=[];
   for(const id of ['streetAction','streetPlay','flipSay','streetKick','flipExtra']){
     const other=$(id);if(!other||other.hidden||!other.offsetWidth)continue;
     const b=other.getBoundingClientRect();
     if(r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)overlaps.push(id)
   }
   exact(!overlaps.length,'overlap '+JSON.stringify(overlaps));
   return {text:el.textContent,through:hit?.id||hit?.tagName,bounds:[r.x,r.y,r.width,r.height]}
 }
 function marker(){
   return {scene:scene.kind,tiles:!!scene.tiles,full:!!scene.full,people:scene.people.length,
     at:[scene.x,scene.z],event:scene.key,touch:touchUI}
 }
 function ambient(){
   // Observe the normal ambient picker separately from the forced topics.
   // Advance only the NPC clock in 50 ms steps at the original Junping lawn.
   const at=places[0];lab.visit('fixture',...at,2.48);
   const speakers=new Set(),lines=[],spans=new Map();
   let quiet=0,expiry=0,visible=0;
   for(let i=0;i<1440;i++){
     sim+=.05;now+=.05;CityLife.tick(.05);
     if(i%3)continue;
     CityLife.paint();
     const v=CityLife.inspect().voice,el=$('streetVoice');
     if(!v||el.hidden){
       if(el.hidden&&(!$('marketVoice')||$('marketVoice').hidden))quiet++;
       continue
     }
     exact(sim<v.end&&v.end-v.at<6.28,'unbounded automatic caption');
     if(spans.has(v))exact(v.end===spans.get(v),'renewed end');
     else{
       spans.set(v,v.end);speakers.add(v.n);
       lines.push([v.k,!!v.n.gathering?.lawn,v.text,+v.at.toFixed(2),+v.end.toFixed(2)]);
       expiry=max(expiry,v.end-v.at)
     }
     visible++
   }
   return row('ambient',{seconds:72,speakers:speakers.size,lines,visible,quiet,expiry})
 }
 function line(topic){
   find(topic);
   exact(CityLife._topicLine(n,topic),'direct speech '+topic);
   const v=CityLife.inspect().voice,t=v.end-v.at;
   const normal=clamp(1.82+v.text.length*(window.parkLanguage.en?.031:.074),2.22,4.18);
   exact(abs(t-normal*1.5)<.0001,'wrong multiplier '+t);
   advance(normal*1.18);display(.016);
   const info=visible($('streetVoice'));
   exact(info.text===v.text&&v.n===n,'wrong actor');
   return row(topic,{...marker(),...info,span:t,normal})
 }
 function endLine(topic){
   const v=CityLife.inspect().voice;
   advance(v.end-sim+.019);
   for(let i=0;i<8;i++){CityLife.paint();exact($('streetVoice').hidden,'still visible '+topic)}
   return row('expired-'+topic,{hidden:true,elapsed:sim-v.at})
 }
 function chat(){
   const log=[];
   for(let i=0;i<5;i++){
     if(!CityLife.hello(n))break;
     const span=talkEnd-now;
     advance(span*1.16);
     const q=visible($('speech'));
     log.push([q.text,span]);
     advance(span*.34+.22);exact($('speech').hidden,'old greeting retained')
   }
   advance(155);
   exact(log.length>=2&&log.length<=3&&CityLife.finishedChat(n)&&!CityLife.hello(n),'unbounded greetings '+log.length);
   return row('chat',{log,ended:CityLife.finishedChat(n)})
 }
 function callout(closing){
   CityLife._market.announce(scene,n,closing);
   advance(.10);
   const ev=scene.callout;
   exact(ev&&ev.shown,'missing market announcement');
   const span=ev.end-ev.shown,normal=closing?4.09:3.64;
   exact(abs(span-normal*1.5)<.0001,'announcement '+span);
   advance(normal*1.14);display(.016);
   return row(closing?'market-end':'market-open',{...marker(),span,...visible($('marketVoice'))})
 }
 function endMarket(){
   advance(scene.callout.end-sim+.023);
   exact(!scene.callout&&$('marketVoice').hidden,'end of announcement');
   return row('market-gone',{hidden:true})
 }
 function cap(){
   const accepted=scene.people.filter(m=>CityLife.npcs.react(m,'cap',player));
   exact(accepted.length===3,'cap audience '+accepted.length);
   exact(!CityLife.npcs.react(accepted[0],'cap',player),'repeated cheers');
   return row('cap',{count:accepted.length,...marker()})
 }
 function capLater(ended){
   CityLife.paint();
   const labels=[...document.querySelectorAll('.streetCheer:not([hidden])')];
   if(ended)exact(!labels.length,'unbounded cap cheer');
   else exact(labels.length>=2,'early cap expiry '+labels.length);
   return row(ended?'cap-gone':'cap-held',{labels:labels.map(visible)})
 }
 return {ambient,line,endLine,chat,callout,endMarket,cap,capLater}
}
export function addBubbleCases(steps){
 const run=(call,name)=>{
   steps.push('bb.'+call);
   if(name)steps.push(':wait 77',':grab '+name+'.png')
 };
 run('ambient()');
 for(const topic of ['stroll','sun','tiles','fullTiles']){
   run('line("'+topic+'")',topic);
   run('endLine("'+topic+'")');
   if(topic==='stroll')run('chat()');
   if(topic==='tiles'){run('callout(false)','callout');run('endMarket()')}
   if(topic==='fullTiles'){
     run('callout(true)','farewell');run('endMarket()');
     run('cap()');steps.push(':wait 3270');
     run('capLater(false)','cap');steps.push(':wait 1440');
     run('capLater(true)')
   }
 }
}
