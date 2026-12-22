// The walk network already identifies the public job and appearance.
// Choose speech locally from those same values. No private inventory, random
// map seeds, network writes or mutable walk state are involved.
const DistrictTalk=(()=>{
 const rows=residentSpeech.concat(extraResidentSpeech);
 const jobs=['dev','plan','art','qa','admin','pm','rider','coffee','office'];
 const costume=['dev','office','rider','vendor','tourist','sport','passenger','worker','student','medic','driver','clerk'];
 const bias={name:14,mode:2,incident:42,task:24,at:12,when:10,sky:14};
 const banks=new Map(),farewells=new Map(),recent=new Map(),greetings=new Map();
 let people,marks,sequence,quiet,active,last,count;
 for(const [source,book] of [[rows,banks],[farewellSpeech,farewells]])for(const [job,filter,...pairs] of source){
   if(!book.has(job))book.set(job,[]);
   const keys=Object.keys(filter),score=keys.reduce((w,k)=>w+bias[k],job==='*'?0:17);
   book.get(job).push({filter,keys,pairs,score})
 }
 function reset(){
   recent.clear();greetings.clear();people=new WeakMap();marks=new WeakMap();sequence=count=0;
   quiet=-10;active=last=null
 }
 reset();
 function jobOf(n){
   if(n.courier||n.role===6)return 'rider';
   if(n.vendor)return 'vendor';
   const folk=NeighTalk.role(n);if(folk)return folk;
   if(n.streetDriver)return 'driver';
   if(n.work&&n.role===5&&typeof bossAtWork==='function'&&bossAtWork(n))return 'boss';
   if(n.work&&jobs[n.role])return jobs[n.role];
   if(n.role===8)return 'office';
   if(n.role===7)return 'coffee';
   return costume[n.jobStyle]||'local'
 }
 function district(n){
   const {x,z}=n,has=(X,Z,r)=>(x-X)**2+(z-Z)**2<=r*r;
   if(has(2889,-18677,273)||has(2701,-18504,111)||has(3095,-18558,138))return 'zoo';
   if(MetroMap.stops.some(a=>has(a.x,a.z,75)))return 'metro';
   if(x> -226&&x<328&&z> -2102&&z< -1394)return 'expo';
   if(has(-1682,-12870,162))return 'peoplesPark';
   if(has(-773,-7224,552))return 'south';
   if(has(-953,-4552,782))return 'finance';
   if(has(-665,-12812,458))return 'square';
   if(has(393,-12558,529))return 'chunxi';
   if(has(-700,-10866,405))return 'huaxi';
   if(has(-2110,-14000,523))return 'alley';
   if(has(-1350,-9500,607))return 'yulin';
   if(has(-2905,-14481,353))return 'old';
   if(has(4593,-14174,508))return 'east';
   if(z>14520||has(-380,8520,880))return 'lake';
   if(guixi(x,z))return 'garden';
   if(has(-64,397,126)||has(-169,298,83)&&z>270)return 'river';
   if(x>-528&&x<60&&z>-218&&z<254||has(-701,-1410,202))return 'park';
   return 'town'
 }
 const token=n=>n.walkId??n.streetKey??n.orbKey??n.rn??n.id;
 // A walker can leave the simulation ring, be returned to the pool and
 // come back in a different mesh. Keep the conversation on its public ID.
 // Generic job, name and outfit are shared by too many other residents.
 function identity(n){
   if(n.streetKey)return n.streetKey;
   if(n.orbStandin&&n.orbKey)return n.orbKey.slice(6);
   if(n.gathering)return 'scene:'+n.gathering.key+':'+n.gathering.kind+':'+n.index;
   return n.walkId??n.walkHome??n.id??n.rn??n
 }
 const finished=n=>!!n&&greetings.get(identity(n))?.left===0;
 function available(n){
   const state=greetings.get(identity(n));
   return !state||state.left>0&&sim>=state.next
 }
 function record(n,duration,limit){
   const id=identity(n);
   const state=greetings.get(id)||{left:limit??2+NeighTalk.index(n)%2};
   state.left--;state.next=sim+max(3.7,duration);
   greetings.set(id,state)
 }
 function closing(n){return greetings.get(identity(n))?.left===1}
 function mark(n,incident,span){
   if(!n||n.gathering)return;
   marks.set(n,{token:token(n),incident,until:sim+span})
 }
 function context(n,mode='hello',incident=''){
   const h=inGameTime(),v=uniforms.shower.value;
   const when=h<5||h>=20?'night':h<10.8?'am':h<14?'mid':h<17.5?'pm':'eve';
   const sky=v.x>.032&&v.z>.5?'snow':v.x>=.032||BasinRain.mode()===2?'rain':isBright()?'sun':'mild';
   const task=Online.active&&typeof FieldNet!=='undefined'?FieldNet.streetOrder||'':'';
   const m=marks.get(n);
   if(!incident&&m?.token===token(n)&&sim<m?.until)incident=m.incident;
   if(!incident&&n.rn?.wary>sim&&n.rn.cause==='break')incident='bump';
   return {job:jobOf(n),name:n.name,sky,when,incident,task,mode,at:district(n)}
 }
 function pick(n,mode='hello',incident='',required=false,end=false){
   const tags=context(n,mode,incident);
   const book=end?farewells:banks;
   const job=tags.job;
   let old=people.get(n);
   if(!old||old.token!==token(n))old={token:token(n),at:-1000,next:-1000};
   let hit=null,score=-Infinity;
   for(const bank of [book.get(job)||[],book.get('*')||[]]){
     for(const row of bank){
       if(required&&!row.filter.incident||!row.keys.every(key=>row.filter[key]===tags[key]||
         key==='task'&&row.filter.task==='parcel'&&(tags.task==='collect'||tags.task==='drop')))continue;
       for(const pair of row.pairs){
         const at=recent.get(pair[0])??-1000;
         // Exhaust unheard variants first, including when several different
         // pedestrians of one job are greeted in the same patch of town.
         if(!end&&(pair===old.pair&&sim-old.at<50||pair===last?.pair&&sim-at<25))continue;
         const variety=end?16:row.filter.task||row.filter.incident||row.filter.name?1:8;
         const w=row.score+(sim-at<96?-105+(sim-at)*.43:0)+unit((n.id||7)*103+sequence++*17)*variety;
         if(w>score){score=w;hit={pair,tags,row,score:w}}
       }
     }
   }
   if(!hit||required&&score<0||mode==='near'&&score<0)return null;
   const {pair,row}=hit;
   recent.set(pair[0],sim);
   old.at=sim;old.pair=pair;old.next=sim+(mode==='hello'?3.7:12.3);people.set(n,old);
   last={pair,job,conditions:row.filter,tags,end};count++;
   return pair
 }
 function occupied(){
   return sim<quiet||!!(voice&&voice.end>sim||answer||busyScene)
 }
 function canGreet(n){
   return !!n&&!n.streetDown&&!n.down&&!n.panic&&!n.pooled&&!n.seated&&!n.dead&&!n.captured&&!n.streetTask&&!n.guest&&!n.rescuedDown&&
     alive()&&!paused&&!gate&&!mutedUI&&!busyScene&&!shootout&&!race&&!director&&!viewer&&!(guard.alarmTime>0)&&
     !(voice&&sim<voice.end&&(voice.priority>=3||voice.k==='recipient'))&&!(active&&sim<active.until)&&available(n)
 }
 function farewell(n){return pick(n,'hello','',false,true)}
 function hello(n){
   if(!canGreet(n)||!visibleFrom(player,n))return false;
   const pair=closing(n)?farewell(n):pick(n,'hello');if(!pair)return false;
   // Use the existing player-greeting balloon, including the escort case
   // where an actor is no longer eligible for ambient CityLife speech.
   const line=english()?pair[1]:last.end||last.tags.incident?pair[0]:NeighTalk.toPlayer(pair[0],n);
   const length=clamp(1.83+line.length*(english()?.034:.088),2.4,4.4);
   voice=answer=null;voices.hidden=true;
   say(n,line,length);record(n,length);
   active={at:sim,until:sim+length,who:n};quiet=sim+length+1.15;
   n.stayQuiet=sim+12;heard.set(n,sim+12);nextLine=max(nextLine,quiet);
   if(typeof locals!=='undefined'){
     locals.lead=sim;locals.who=n;locals.quote=line;locals.talk=max(locals.talk,5.6)
   }
   return true
 }
 function approach(n,incident=''){
   if(!n||n.streetDown||n.gathering||n.vendor||n.partner&&!n.partner.native||occupied()||
      !n.courier&&!n.work&&!Number.isInteger(n.role)&&!Number.isInteger(n.jobStyle))return null;
   if(!incident&&finished(n))return null;
   const old=people.get(n);
   if(old?.token===token(n)&&old?.next>sim)return null;
   const pair=pick(n,'near',incident);
   if(pair){quiet=sim+3.7;n.stayQuiet=max(n.stayQuiet||0,sim+10.7)}
   if(pair&&!last.tags.incident&&/^(?:你|您|来嘛|来得|走拢|过来|借过|等等|帮我|慢点)/.test(pair[0])&&
      !vehicle&&spotDistance(n,player)<8**2)return NeighTalk.addressed(pair,n);
   return pair
 }
 function reaction(n,k){
   if(n.gathering||!n.courier&&!n.work&&!Number.isInteger(n.role)&&!Number.isInteger(n.jobStyle))return null;
   const incident={bang:'gun',rainRun:'rainStart',wage:'wage',metroExit:'metroExit',orb:'orb',fists:'fists',
     openTable:'table',shore:'boat',skyRide:'wyrm'}[k];
   if(!incident)return null;
   return pick(n,'event',incident,true)
 }
 const inspect=()=>({count,job:last?.job,tags:last?.tags,filter:last?.conditions,text:last?.pair[english()?1:0],closing:last?.end});
 function horn(n,p){
   if(n&&!n.pooled&&abs(n.y-p.y)<3&&visibleFrom(p,n))mark(n,'horn',5.6)
 }
 return {reset,hello,canGreet,finished,available,closing,record,farewell,approach,reaction,mark,occupied,inspect,horn}
})();
