// A call occupies one existing pavement spot. Its citizen keeps the ordinary
// street identity, collisions, capture record and alarm response.
const PhoneUncle=(()=>{
 const lines=[
   ['算了嘛警官','Let it slide, officer.'],
   ['有有有，有有有。','I do, I do, I do. Yes, I do.'],
   ['有有有，算了嘛，警官，有有有。','Yes, I do. Let it slide, officer. I do, I do.']
 ];
 const busy=['别打扰我，正在处理罚款。','Not now, I’m sorting out a fine.'];
 function choose(at,stage,spice){
   return at.solo&&at.nearStreet&&!at.lawn&&!at.bank&&!at.petWalk&&at.petGuide==null&&
     (stage==='mild'||stage==='sun')&&unit(spice+7021)<.21&&
     !groups.some(o=>o.phoneCall&&!o.gone)
 }
 function label(o){
   o.stop.title=english()?'Man on the phone':'打电话的大叔';
   o.stop.verb=english()?'Chat':'搭话';
   // Keep the prompt below the phone without dropping out of view up close.
   o.stop.y=o.y+1.12-clamp((spotDistance(player,o)-1.44)*.14,0,.41)
 }
 function start(o,spice){
   const n=o.people[0];
   // Keep the same pedestrian and handset when the conversation is interrupted.
   Object.assign(n,{pose:'call',folk:'uncle',styleId:n.id-n.id%4+3,variant:0,
     jobStyle:1,streetLook:'hauler',palette:0x827771,pants:0x34465b,skin:0xe4a571});
   o.phoneCall={line:0,turn:floor(unit(spice+7022)*3),next:sim+1.4,again:0};
   o.stop.reach=2.25;
   label(o)
 }
 function ready(n){
   return able(n)&&n.gathering?.phoneCall&&!n.gathering.stop.o.dead&&!n.panic&&!n.alarm&&
     !(n.speed>.2)&&!(n.stayQuiet>sim)&&!(n.rn?.alarm>sim)
 }
 function canChat(n){
   return ready(n)&&!paused&&!mutedUI&&!aiming&&!(guard.alarmTime>0)&&!busyScene&&
     !(voice&&sim<voice.end&&(voice.priority>2||voice.priority===2&&voice.n!==n))
 }
 function talk(n,manual=false){
   const o=n.gathering,q=o?.phoneCall;
   if(!q||!ready(n)||sim<q.again)return false;
   if(manual){
     if(near(.12)!==o.stop)return false
   }else if(sim<q.next||heard.get(n)>sim||!nearView(n.x,n.z,.08))return false;
   if(!visibleFrom(player,n))return false;
   const reply=manual&&q.turn%3===0;
   if(!speak(n,reply?busy:lines[q.line%lines.length],reply?'fineCall':'phoneCall',manual?2:1))return false;
   if(!manual&&q.line%lines.length===0)voice.followUp=sim+.94;
   if(!reply)q.line++;
   if(manual){q.turn++;q.again=voice.end}
   q.next=voice.end+4+unit(o.key+q.line*41)*4;
   return true
 }
 // A brief second breath, bound to this utterance. An interruption discards
 // it together with the first line, even if the caller later returns.
 function followUp(line){
   if(sim<line.followUp)return;
   const at=line.followUp,n=line.n;
   line.followUp=0;
   if(sim>at+.65||!ready(n)||spotDistance(n,player)>13**2||!nearView(n.x,n.z,.08)||
     !visibleFrom(player,n)||Online.writingChat)return;
   if(speak(n,['有有','I do, I do.'],'phoneCall',1))n.gathering.phoneCall.next+=sim-line.at
 }
 // The earpiece follows the cheek. Derive the wrist from the same handset
 // transform so that breathing, looking aside and nodding never break grip.
 const inverse=M();
 function pose(n,base,head,style,lod){
   if(!ready(n))return 0;
   const talking=voice?.n===n&&sim<voice.end&&(voice.k==='phoneCall'||voice.k==='fineCall');
   const t=talking?sim-voice.at:0,blend=talking?clamp(min(t,voice.end-sim)*3.2):0;
   const shrug=blend*(.67+.28*sin(t*5.3)),aside=voice?.k==='fineCall'?blend:0;
   head.multiply(trs(nodMat,0,0,0,1,1,1,-.24*aside,.055+.066*blend*sin(t*9),-.08-.035*shrug));
   const f=BModel.frame(head,271+123*aside,-56-72*aside,63+211*aside,-.56+.29*aside,-.032,.04+1.04*aside);
   const b=People.art.put(f);
   b(0,0,0,56,236,119,0x252733,2);
   b(0,134,-32,24,66,24,0x1d2027);
   if(!lod){
     b(0,111,-32,30,12,30,0xb4ab91);
     b(0,0,0,59,211,122,0x858b8b,2);
     b(18,-8,0,36,201,110,0x212434,2);
     b(36,-24,0,5,112,94,0x343945);
     for(let j=0;j<3;j++)b(37,58+j*8,0,5,4,42,0x101620);
     b(-25,0,0,21,213,107,0x303644,2);
     b(-37,47,0,6,57,84,0xc8dc8a);
     b(-37,88,0,5,7,42,0x0c0c11);
     for(let j=-1;j<=1;j++)b(-38,2,j*29,8,14,23,[0xcc4a37,0xd4d2b8,0x67b35c][j+1]);
     for(let k=0;k<4;k++)for(let j=-1;j<=1;j++)b(-38,-23-20*k,j*29,7,12,22,0xd3cfbf)
   }
   const palm=V(.089,-.063,-.014).applyMatrix4(f).applyMatrix4(inverse.copy(base).invert());
   People.art.arm(style,base,1,V(.354,.358,0),V(.478+.05*aside,.341-.065*aside,.218),palm,lod);
   People.art.arm(style,base,-1,V(-.354,.358,0),V(-.388-.072*shrug,.102+.081*shrug,.057+.132*shrug),
     V(-.34-.12*shrug,-.126+.437*shrug,.132+.304*shrug),lod);
   return 2
 }
 return {choose,start,label,canChat,talk,followUp,pose}
})();
