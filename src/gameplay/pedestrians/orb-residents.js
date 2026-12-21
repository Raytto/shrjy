// A held walker has two identities: its room walkId, and a disposable
// model currently borrowed from a crowd pool. Keep the room ID hidden
// through handovers. Never give that pool slot to a player's inventory.
const hiddenWalks=new Set(),releasedWalks=new Map(),spareWalks=[];
let namedWalks=new WeakMap(),walkSerial=0;
const cityResident=()=>typeof CityLife!=='undefined'?CityLife.npcs:null;
function walkKey(n){
 if(n.orbKey)return n.orbKey;
 if(n.walkId||n.walkHome)return 'crowd:'+(n.walkId||n.walkHome);
 const old=namedWalks.get(n);
 if(old&&old.life===n.rn)return old.key;
 const key='crowd:solo'+n.id+'-'+(++walkSerial);
 namedWalks.set(n,{life:n.rn,key});return key
}
function recordFor(n){
 const id=n.partner?.id||(n.vendor||n.jobStyle===3?'vendor':n.courier?'courier':n.work&&n.role===0?'coder':'walker');
 const flags=(n.work?1:0)|(n.courier?2:0)|(n.partner&&!n.partner.native?4:0);
 const color=v=>(v??0)&0xffffff;
 const style=n.styleId??(n.walkId?0:n.id);
 return {id,...(n.orbEcho?{echo:true}:{}),...(n.characterId!=null?{avatar:n.characterId,character:n.character}:{}),name:(n.orbTitle||title(n)||types[id][0]).slice(0,12),color:color(n.palette),key:walkKey(n),street:false,n,
   look:[(n.variant||0)&7,clamp(n.role??0,0,8),(n.carry||0)&7,flags,color(n.skin),color(n.hair),
     color(n.pants),color(n.card),NeighTalk.role(n)||'',Number.isInteger(style)&&style>=0&&style<=1e7?style:0]}
}
function isWalk(d){
 if(!d||d.street||!Object.hasOwn(types,d.id)||typeof d.name!=='string'||!d.name||d.name.length>12||
    typeof d.key!=='string'||!/^crowd:(?:n[a-zA-Z0-9_-]{1,46}|solo[0-9]{1,8}-[0-9]{1,10})$/.test(d.key)||
    !Array.isArray(d.look)||d.look.length!==10)return false;
 const ok=(v,k)=>Number.isInteger(v)&&v>=0&&v<=k;
 return ok(d.color,0xffffff)&&d.look.every((v,i)=>i===8?['','uncle','aunt','sis'].includes(v):
    ok(v,i===1?8:i<4?7:i===9?1e7:0xffffff))
}
// A portrait shares the wardrobe, not the user's actor, controls or session.
function playerEcho(u){
 if(!u||!Number.isInteger(u.avatar)||u.avatar<0||u.avatar>7)return false;
 const avatar=u.avatar,character=WardrobeB.valid(u.look)?u.look.slice():null;
 const p=People.profile(character,avatar);
 let h=17;for(const c of String(u.id??u.name??avatar))h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;
 const key=u.key||'crowd:nportrait'+h;
 const color=/^#[0-9a-f]{6}$/i.test(u.shirt)?parseInt(u.shirt.slice(1),16):p.palette;
 const d={id:'walker',name:String(u.name||'街坊').slice(0,12),key,color,street:false,echo:true,avatar,character,
    look:[p.variant,8,0,0,p.skin,p.hair,p.pants,0,'',h%1e7]};
 return isWalk(d)?d:false
}
function silenceWalker(n){
 if(typeof buddy!=='undefined'&&buddy===n)buddy=null;
 if(typeof neighbor!=='undefined'&&neighbor===n)neighbor=null;
 if(typeof sayWho!=='undefined'&&sayWho===n)talkEnd=now;
 if(n.partner){n.partner.ttl=0;n.partner.fold=0}
}
function unbind(n){
 if(!n.orbMasked)return;
 n.orbMasked=null;n.captured=false;n.seated=!!n.pooled;
 if(n.partner)n.partner.scale=1
}
function bind(n){
 if(n.orbMasked)unbind(n);
 if(!n.walkId||!hiddenWalks.size)return;
 const key='crowd:'+n.walkId;
 if(!hiddenWalks.has(key))return;
 silenceWalker(n);n.orbMasked=key;n.captured=n.seated=true
}
function hide(d){
 if(d?.street)return !!cityResident()?.hide(d);
 if(!isWalk(d))return false;
 if(!d.echo)hiddenWalks.add(d.key);
 for(const n of crowd){
   if(!d.echo&&n.walkId&&'crowd:'+n.walkId===d.key)bind(n);
   else if(n.orbKey===d.key&&!n.captured){silenceWalker(n);n.seated=n.captured=true}
 }
 return true
}
function freeStandin(n){
 silenceWalker(n);n.seated=n.pooled=true;n.captured=false;
 n.orbKey=n.orbTitle=null;n.backAt=null;n.partner=null;
 n.character=n.characterId=null;n.orbEcho=false;n.streetDown=null;
 const i=cast.indexOf(n);if(i>=0)cast.splice(i,1);
 if(!spareWalks.includes(n))spareWalks.push(n)
}
function standin(d,x,z){
 const [variant,role,carry,flags,skin,hair,pants,card,folk,style]=d.look;
 const keep=seed;
 let n;
 try{n=spareWalks.pop()||civilian(x,z,null,true)}finally{seed=keep}
 enlist(n,d.id,!(flags&4));
 const portrait=d.echo&&Number.isInteger(d.avatar)&&d.avatar>=0&&d.avatar<8;
 Object.assign(n,{orbKey:d.key,orbTitle:d.name,orbStandin:true,styleId:style||d.key.slice(6),
   orbEcho:!!d.echo,characterId:portrait?d.avatar:null,character:portrait&&WardrobeB.valid(d.character)?d.character.slice():null,
   jobStyle:d.id==='vendor'&&!(flags&4)?3:undefined,variant,role,carry,skin,hair,pants,card,folk,work:!!(flags&1),courier:!!(flags&2),
   name:d.name.slice(d.name.lastIndexOf(' ')+1),palette:d.color,life:64,vital:64,rescuedDown:0,dead:false,
   down:0,swim:false,phoneAt:0,follow:false,pooled:false,extra:false,streetTask:null,stayQuiet:0,rn:null,
   streetKickUntil:0,wave:0,partner:n.partner,path:null,gait:null,goal:0,courtPass:false,courtSit:false,
   captured:true,seated:true});
 return n
}
// Only a network reconstruction or a portrait belongs to this pool. Keep
// a local player's original actor (and any actor now driving or on a task).
// Limit work on a teleport when several remote releases go out of view.
function recycleStandins(){
 if(!releasedWalks.size)return;
 const p=typeof vehicle!=='undefined'&&vehicle||player;
 let left=2;
 for(const n of releasedWalks.values()){
   if(!n.orbStandin||!n.partner||n.partner.clock<8||n.pooled||n.seated||n.captured||n.follow||
      n.courtSit||n.courtPass||n.guest||n.mate||n.vendor||n.streetTask||n.streetDown||n.down||
      n.rescuedDown||n.overtime>sim||(n.x-p.x)**2+(n.z-p.z)**2<180**2)continue;
   if(restore(recordFor(n))&&!--left)break
 }
}
function restore(d,x,y,z){
 if(d?.street)return cityResident()?.restore(d,x,y,z)||false;
 if(!isWalk(d))return false;
 const last=releasedWalks.get(d.key);
 if(x!=null){
   if(last&&!last.captured)return last;
   return release(d,x,y,z,true)
 }
 hiddenWalks.delete(d.key);
 for(const n of crowd){
   if(n.orbMasked===d.key)unbind(n);
   if(!n.orbStandin&&n.orbKey===d.key&&n.captured){
     n.captured=n.seated=false;
     if(n.partner){n.partner.scale=1;n.partner.fold=0}
   }
 }
 if(last?.orbStandin)freeStandin(last);
 releasedWalks.delete(d.key);return true
}
function clear(){
 for(const n of crowd)if(n.orbMasked)unbind(n);
 for(const n of releasedWalks.values())if(n.orbStandin)freeStandin(n);
 hiddenWalks.clear();releasedWalks.clear();namedWalks=new WeakMap();walkSerial=0;
 for(let i=spareWalks.length-1;i>=0;i--)if(!crowd.includes(spareWalks[i]))spareWalks.splice(i,1)
}
function describe(n){
 if(n?.streetKey)return cityResident()?.describe(n)||false;
 if(!n||n.type!=='citizen'||n.captured||n.dead||n.pooled||n.streetPeer||n.streetDown||n.rescuedDown>0||n.down>0||Online.arena)return false;
 // Traffic has a separate seat pool. A retired driver can still have
 // seated=true at the last known coordinates, but has no visible body.
 if(n.seated&&typeof cars!=='undefined'&&!cars.some(c=>!c.dead&&!c.captured&&
    (c.driver===n||c.passenger===n)&&abs(c.y-n.y)<2.6&&hypot(c.x-n.x,c.z-n.z)<(c.def?.d||4)))return false;
 const fixed=n.seated||n.vendor||n.guest||n.mate||n.streetTask||n.overtime>sim;
 if(Online.active&&!fixed&&!n.walkId&&!n.orbKey&&!n.walkHome)return false;
 const d=recordFor(n);
 if(fixed){
   d.echo=true;
   if(!n.walkId&&!n.orbKey&&!n.walkHome)d.key='crowd:nfixed'+n.id;
   if(releasedWalks.has(d.key))return false
 }
 return isWalk(d)?d:false
}
function capture(n,underground=false){
 if(n?.streetKey)return cityResident()?.capture(n)||false;
 const info=describe(n);
 if(!info||!crowd.includes(n))return false;
 if(info.echo&&!n.orbStandin)return info;
 if(n.walkId){
   // The next zone update may replace this object. Hand the caller an
   // immutable set of fields, never rely on n for a later reconstruction.
   hide(info);return info
 }
 if(!n.partner){
   n.folk=info.look[8];
   enlist(n,info.id,true)
 }
 if(n.extra){
   const index=locals.people.indexOf(n);
   if(index>=0)locals.people.splice(index,1);
   n.extra=false
 }
 silenceWalker(n);
 Object.assign(n,{orbKey:info.key,seated:true,captured:true,follow:false,look:0,wait:0,wave:0,speed:0,strike:0,
    path:null,courtSit:false,courtPass:false});
 Object.assign(n.partner,{fold:.37,rise:0,out:false,target:null,arm:0,lift:0,rest:0,check:0,scale:1});
 if(underground)n.partner.fold=n.partner.scale=0;
 else {
   const en={coder:'Wait, I haven’t saved!',courier:'The parcel comes too!',vendor:'Careful with the fruit!',walker:'Is this a sightseeing tour?'};
   speak(n,typeof window!=='undefined'&&window.parkLanguage?.en?en[info.id]:types[info.id][3],1.22)
 }
 return info
}
function release(item,x,y,z,remote=false){
 if(item?.street)return cityResident()?.release(item,x,y,z)||false;
 if(!item||![x,y,z].every(Number.isFinite)||obAt(x,y+.09,z,.34,1.78))return false;
 const live=isWalk(item);
 const previous=live&&releasedWalks.get(item.key);
 if(previous&&!previous.captured)return false;
 let n=previous||item.n;
 // Old commuter inventory slots contained only a live actor. A streamed
 // source, in contrast, must continue to belong to its network lease.
 if(!n?.partner||!n.captured||n.walkId||n.orbMasked||n.pooled||!cast.includes(n)||!crowd.includes(n)||
     live&&n.orbKey!==item.key){
   if(!live)return false;
   hide(item);n=standin(item,x,z)
 }
 const p=n.partner,a=atan2(player.x-x,player.z-z);
 if(live){releasedWalks.set(item.key,n);if(!remote&&!Object.isFrozen(item))item.n=n}
 Object.assign(n,{x,y,z,a,heading:a,seated:false,captured:false,look:0,panic:0,wait:2.73,stay:sim+3.04,stuck:0,
   angry:0,tilt:0,speed:0,vx:0,vy:0,vz:0,wave:0,strike:0,step:0,sleep:0,swim:false,backAt:sim});
 Object.assign(p,{out:true,rise:.27,fold:0,scale:.04,clock:0,turn:0,target:null,check:0,rest:0,arm:0,lift:0,hit:false});
 const en={coder:'Wait… which branch am I on?',courier:'Huh? Did the delivery address change?',
   vendor:'Hang on, where is my stall?',walker:'Where am I? Where’s the map?'};
 speak(n,typeof window!=='undefined'&&window.parkLanguage?.en?en[p.id]:types[p.id][4],2.57);
 return n
}
