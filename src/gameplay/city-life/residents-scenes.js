// Shopping, exercise, photography and a small convention cast. Public
// groups keep their existing placement checks, budget and impact sectors.
// No actor is inserted in the city-wide path/vehicle pool.
const StreetCast=(()=>{
 const titles={
   cosplay:['新会展 · 动漫同好','Cosplay meet','请摆造型','Ask for a pose'],
   grocery:['买菜归来','Market neighbours','摆两句','Chat'],
   fitness:['坝坝健身队','Exercise group','请教动作','Ask for a demo'],
   outing:['街拍搭子','Photo walk','打个招呼','Say hello']
 };
 // Approaches on the existing SwanExpo fan. The central group faces the
 // map's actual arrival point. Side points use the hall and station paths.
 const pitches=[
   [96.8,-1765,-1.571,'cosplay',['bamboo','opera','flight','moth']],
   [8.6,-1883.4,-.5,'cosplay',['flight','bamboo']],
   [15,-1632.5,-2.6,'cosplay',['moth','opera']],
   [83.1,-1810,-1.2,'outing',['photo','guide']],
   [85.8,-1709.3,-1.9,'outing',['guide','photo']],
   [-139.2,-2080,-1.57,'cosplay',['bamboo','moth']],
   [-671.1,-1643.4,-2.5,'cosplay',['opera','flight']]
 ].map(([x,z,a,kind,cast],site)=>({x,z,a,kind,cast,site,r:cast.length>2?3.07:2.08,key:sector(floor(x/span),floor(z/span))}));
 const roles={practice:'uncle',photo:'uncle',grocery:'aunt',fan:'aunt',guide:'sis'};
 const members={grocery:['grocery','guide'],fitness:['practice','fan'],outing:['photo','guide']};
 const colours={practice:0xf9edd3,photo:0x736343,grocery:0x952c67,fan:0xdd5131,guide:0x368791};
 const inArea=p=>p.x>=-755&&p.x<180&&p.z>=-2160&&p.z< -1530;
 const exhibits=h=>h>=8&&h<21;
 // Three separate tea tables under the pillar-free parasols at Heming.
 // The two eastern tables share a 22 m block, so assign the third to the
 // nearest unused adjacent seed, within the room's pavement tolerance.
 const terraces=[[-1631,-12795,-75,-582],[-1624,-12795,-74,-582],[-1617,-12795,-74,-583],
   [-1705,-12888,-78,-586]].map(([x,z,i,j],index)=>({
     x,z,a:index===3?.52:0,r:2.22,park:true,parkTea:index!==3,parkShow:index===3,key:sector(i,j)
   }));
 const booked=new Set([...pitches,...terraces,...StreetSayings.sites].map(q=>q.key));
 function openPark(q,h=inGameTime()){
   return q.parkTea?h>=6&&h<21:(h>=5.6&&h<10.3||h>=17.3&&h<20.3)&&season!=='rain'
 }
 function reserved(x,z,r){
   if(StreetSayings.reserved(x,z,r))return true;
   if(x> -1720&&x< -1601&&z> -12906&&z< -12781){
     for(const q of terraces)if((q.x-x)**2+(q.z-z)**2<(r+q.r+1.16)**2)return true
   }
   if(x< -705||x>133||z< -2120||z> -1600||!exhibits(inGameTime()))return false;
   for(const q of pitches)if((q.x-x)**2+(q.z-z)**2<(r+q.r+1.16)**2)return true;
   return false
 }
 function label(o){
   if(o.saying)return StreetSayings.label(o);
   const n=english()?1:0,s=titles[o.kind];
   o.stop.title=s[n];o.stop.verb=s[n+2]
 }
 function assemble(at,kind,cast=members[kind]){
   const {key,x,y,z,a}=at,start=sim,show=at.site!=null;
   const o={...at,c:cos(a),s:sin(a),people:[],kind,start,inspect:start+1.09,
     expiry:show?Infinity:start+65+unit(key+23)*72,streetCast:true,spent:0,spoken:false,gone:0,poseUntil:0};
   for(let i=0;i<cast.length;i++){
     const u=(i-(cast.length-1)*.5)*(cast.length>2?1.6:1.58),v=abs(u)>.85?.32:-.03;
     const {x:X,z:Z}=local(o,u,v);
     const id=134101+abs((key*37+i*171)%97153),look=cast[i],folk=roles[look];
     const n={type:'citizen',x:X,y,z:Z,x0:X,z0:Z,id,styleId:id,jobStyle:4,
       a:a-u*.074,rest:a-u*.074,variant:id%6,palette:colours[look]??0x666490,
       step:0,tilt:0,phase:TAU*unit(id),speed:0,down:0,wave:0,look:0,streetLook:look,folk,
       gathering:o,pose:'',u,v,index:i,evade:0,drift:0};
     o.people.push(n)
   }
   const spot=local(o,0,.91);
   o.stop={kind:'streetAct',streetScene:o,...spot,y:y+1.14,py:y,px:spot.x+o.s*1.12,pz:spot.z+o.c*1.12,
     openAir:true,a,reach:cast.length===4?3.47:2.76,o:{...spot,y:y+.268,h:.526,dead:false}};
   if(o.saying)StreetSayings.prepare(o);
   label(o);return o
 }
 function corner(p,stage){
   const site=StreetSayings.place(p,stage);
   if(!site)return;
   const o=assemble(site,'grocery');
   o.expiry=Infinity;
   groups.push(o);cells.set(o.key,{x:o.x,z:o.z,until:Infinity});
   if(typeof StreetImpacts!=='undefined')StreetImpacts.mount(o,2,furnishings,disperse);
   return true
 }
 function occasional(at,stage){
   if(at.solo||stage==='night'||stage==='rain'||at.r<2.3)return null;
   const h=inGameTime(),{key,x,z}=at;
   if(h<5.6||h>20.4)return null;
   const saying=StreetSayings.choose(at);
   if(saying)return assemble({...at,saying},'grocery');
   const park=at.park||at.bank||at.lawn,early=h<10.25,late=h>17.3;
   const lanes=(x+1420)**2+(z+12700)**2<4450**2||(x+1440)**2+(z+9470)**2<1210**2;
   const p=unit(key+19191);
   let kind='';
   if((early||late)&&p<(park?.39:.073))kind='fitness';
   else if(!at.lawn&&h<19&&p<(early||late?lanes?.50:.19:lanes?.164:.056))kind='grocery';
   else if(h>=8&&h<19&&p<(park?.257:lanes?.236:.108))kind='outing';
   if(!kind||(Online.active&&at.lawn?unit(key+791)>.51:
      groups.some(g=>!g.gone&&g.kind===kind&&spotDistance(g,at)<55**2)))return null;
   return assemble(at,kind)
 }
 function expo(p){
   if(!inArea(p)||!exhibits(inGameTime()))return;
   for(const q of pitches){
     const d=spotDistance(p,q);
     if(d>62**2||d<(q.r+.65)**2||groups.some(g=>g.key===q.key||spotDistance(g,q)<(g.r+q.r+1.08)**2))continue;
     if(typeof StreetImpacts!=='undefined'&&StreetImpacts.waits(2,q.key))continue;
     if(RaceProtection.inside(q,q.r+1.2)||cars.some(c=>!c.dead&&abs(c.y)<2&&spotDistance(c,q)<(q.r+2.5)**2))continue;
     const y=baseAt(q.x,q.z,q.r,true);if(y==null)continue;
     const o=assemble({...q,y},q.kind,q.cast);
     groups.push(o);cells.set(q.key,{x:q.x,z:q.z,until:Infinity});
     if(typeof StreetImpacts!=='undefined')StreetImpacts.mount(o,2,furnishings,disperse);
     // Only one new team in a visit. Never bunch all their detailed rigs
     // in the same frame when switching districts.
     return true
   }
 }
 function park(p,stage){
   if(p.x< -1770||p.x> -1552||p.z< -12954||p.z> -12730||abs(p.y)>5)return;
   for(const q of terraces){
     const d=spotDistance(q,p);
     if(d>58**2||d<(q.r+.53)**2||!openPark(q)||groups.some(g=>g.key===q.key||spotDistance(g,q)<(g.r+q.r+.84)**2))continue;
     if(typeof StreetImpacts!=='undefined'&&StreetImpacts.waits(2,q.key))continue;
     if(RaceProtection.inside(q,q.r+1)||cars.some(c=>!c.dead&&abs(c.y)<2&&spotDistance(c,q)<(q.r+2.4)**2))continue;
     // The public terrace is roofed, unlike a random pavement. Check
     // headroom under the canopy rather than a ray to the open sky.
     const y=floorAt(q.x,.34,q.z,.16);
     if(abs(y)>.17||currentAt(q.x,q.z).h>y+.13||obAt(q.x,y+.044,q.z,q.r,2.06,.12))continue;
     const at={...q,y:q.parkTea?max(.03,y):y};
     const o=q.parkTea?sceneAt(at,stage):assemble(at,'fitness');
     o.expiry=Infinity;
     groups.push(o);cells.set(q.key,{x:q.x,z:q.z,until:Infinity});
     if(typeof StreetImpacts!=='undefined')StreetImpacts.mount(o,2,furnishings,disperse);
     return true
   }
 }
 function walk(o){
   const p=vehicle||player,near=spotDistance(o,p)<72,leaving=!!o.gone;
   const away=leaving?clamp((sim-o.gone)/2.7):0;
   const ready=clamp((sim-o.start)*1.33);
   const dt=clamp(sim-(o.lastWalk||sim),0,.1);
   o.lastWalk=sim;
   for(const n of o.people){
     const side=n.u<0?-1:1,time=sim+n.phase;
     const dx=n.x-p.x,dz=n.z-p.z;
     const facing=dx*o.s+dz*o.c,along=dx*o.c-dz*o.s;
     const cross=vehicle?2.31:.72;
     const move=near&&!leaving&&abs(p.y-n.y)<1.78&&
       (!vehicle||abs(vehicle.sp)<7.5)&&abs(facing)<cross+.22&&abs(along)<cross;
     const push=move?(along<0?-1:1)*clamp(cross-abs(along),0,.59):0;
     n.evade=damp(n.evade,push,move?11:3.4,dt);
     const pose=o.saying||o.poseUntil>sim;
     const sway=pose?.016:.087;
     const u=n.u+side*(1-ready)*.38+side*away*.33+sway*sin(time*.97)+n.evade;
     const v=n.v+away*1.21+(1-ready)*.47+sway*.8*sin(time*1.21);
     const next=local(o,u,v);
     n.speed=dt>0?min(2.8,hypot(next.x-n.x,next.z-n.z)/dt):0;
     n.step+=n.speed*dt*4.2;
     n.x=next.x;n.z=next.z;
     const back=cos(n.rest)*(p.z-n.z)+sin(n.rest)*(p.x-n.x);
     const target=!o.saying&&near&&(pose||back>0)&&!leaving?atan2(p.x-n.x,p.z-n.z):
       n.rest+(pose?0:.11*sin(time*.93))+away*side*.59;
     n.a+=ang(n.a,target)*min(1,dt*6.1);
     n.tilt=(n.folk==='uncle'?.046:n.folk==='aunt'?.029:0)+.024*min(n.speed,1)
   }
 }
 // Lines only run through the shared speech queue. Nearby events, mission
// responses, monster warnings and applause keep their ordinary priority.
const lines={
 rain:[
   ['往檐檐底下拢，雨一会儿就过了。','Move under the eaves. This will pass.'],
   ['收哈翅膀，伞边边要挂到丝带。','Fold those wings. My umbrella caught a ribbon.','莫扯，打了个活结的。','Easy, it’s a slipknot.']
 ],
 snow:[
   ['快看，雪落到头饰上了！','Look, snow on your headdress!','等哈拍完再拍落嘛。','Leave it there for the photo.'],
   ['这回漫天的白点点真不消后期了。','No more adding snowflakes in post today.']
 ],
 arrive:[
   ['一出地铁就看到翅膀，跟到走就对了噻。','Just follow the wings out of the station.'],
   ['过闸机要侧到走，这个尾巴太蓬了。','I have to turn sideways at the gate. Blame this tail.']
 ],
 expoAM:[
   ['开馆了没得？我一早起来粘的睫毛。','Are the doors open yet? I was up at dawn doing my lashes.'],
   ['你先去排队，我帮你守到道具箱。','Go queue up. I’ll watch the prop case.','好，给你带杯豆浆回来。','I’ll bring you a soy milk.']
 ],
 expoMid:[
   ['等我把头套取了再吃串串哈。','Let me take the helmet off before the skewers.'],
   ['饭点了，哪个腾只手出来端碗？','It’s lunchtime. Anyone got a free hand for a bowl?','我只能用托盘，袖子长得很。','I need a tray with these long sleeves.']
 ],
 expoPM:[
   ['那边反光晃眼睛，背到太阳拍嘛。','Too much glare there. Try it backlit.'],
   ['取景框往右挪点，刚好带到新会展。','Pan right a bit. Get the expo halls in too.']
 ],
 expoEve:[
   ['散场先数人，再数翅膀，莫落下了。','Head count before we go. Then count the wings!'],
   ['今天没得白来，收了一包无料。','I’m going home with a bag of fan-made gifts.','把我画的那张放平哈。','Keep the one I drew flat!']
 ],
 moth:[
   ['翅膀是我一片片剪的，隔远点拍才装得下。','I cut out each wing myself. Step back for the full span.'],
   ['站到我左手边嘛，这边有一对小灯。','Stand on my left. You’ll see both little lights.']
 ],
 bamboo:[
   ['伞骨是青竹，收拢了刚好过地铁闸机。','The bamboo ribs fold up just enough for a turnstile.'],
   ['袖子一甩，麻烦帮我抓拍一下哈。','Catch the moment my sleeves swing out, please.']
 ],
 opera:[
   ['看镜头嘛，数到三我就甩翎子。','Look this way. I’ll flick my plumes on three.'],
   ['这朵绒花是我婆婆扎的，拍近点嘛。','My gran made this velvet flower. Come in close.']
 ],
 flight:[
   ['头盔没得空调，拍完就去喝冰粉！','No AC in this helmet. Ice jelly after the shoot!'],
   ['天线莫捏哈，里头装的是小灯泡。','Careful with that antenna. There’s a tiny bulb in it.']
 ],
 groceryAM:[
   ['一把小葱，老板还搭了两根香菜。','The greengrocer threw in coriander with my scallions.'],
   ['赶早市嘛，豌豆尖尖要掐嫩的。','Off to the morning market. Pick the tender pea shoots.']
 ],
 grocery:[
   ['你猜这兜儿菜好多钱？','Guess how much this whole basket cost.','先看哈底下压了个啥子。','Let me see what you hid at the bottom.'],
   ['拌折耳根，红油要最后才淋。','Dress the fish mint with chilli oil right at the end.'],
   ['称了半斤肉，回去剁来包抄手。','Half a jin of pork. I’m making wontons for dinner.']
 ],
 fitnessAM:[
   ['早上河边风凉快，肩膀松起哈。','Nice cool breeze. Relax those shoulders.'],
   ['一二三四，莫跟隔壁那队转反了。','One, two, three, four. Don’t turn with the next group!']
 ],
 fitness:[
   ['扇子打开，膝盖莫绷直了。','Open the fan. Keep your knees loose.'],
   ['刚才那遍咋样？','How was that round?','你慢半拍，我快半拍，刚好嘛。','You’re half a beat late and I’m half a beat early. Perfect.'],
   ['来，手跟到我慢慢绕一圈。','Follow my hands in one slow circle.']
 ],
 outing:[
   ['先莫动，水头那点倒影好看得很。','Hold still. Look at that reflection.'],
   ['镜头盖儿又揣到哪个口袋了喃？','Which pocket got the lens cap this time?','就在你手上头。','The one in your hand?'],
   ['往旁边挪一步，树枝枝刚好从你头顶冒出来。','One step over. There’s a tree growing out of your head.']
 ],
 portrait:[
   ['这张把你跟展馆都装进去了。','Got both you and the halls in that one.'],
   ['你好，可以集个邮不？','Hi! Can we get a photo together?','可以，等我理一下领子。','Sure, let me fix my collar.']
 ],
 road:[
   ['师傅，前头有人摆造型，开慢点哈。','Easy up ahead. People are posing for pictures.'],
   ['借过一下，我把包包拿进来。','One second, I’ll move my bag.']
 ],
 courier:[
   ['取餐的往边边站，给骑手留条路。','Leave a gap for the delivery rider.'],
   ['单子拿稳当，莫让袋袋绊到脚。','Mind that delivery bag on your way through.']
 ]
};
const recent=new Map();
let turns=0;
function reset(){recent.clear();turns=0;StreetSayings.reset()}
// Posing for a photo and joining a workout are repeatable interactions.
// Street greetings, including the two people in a pair, have individual ends.
function casual(o){return o.kind==='outing'||o.kind==='grocery'}
function ready(o){
 if(!alive()||gate||guard.alarmTime>0||busyScene||player.stool||aiming||shootout||race||mutedUI||playing(guard))return false;
 // The previous street may still have a reply timer after a fast trip.
 // Preserve warnings and real deliveries, and don't cut off this group.
 if(voice&&sim<voice.end&&(voice.priority>=3||voice.k==='recipient'||
    voice.priority>=2&&voice.n.gathering===o))return false;
 return true
}
function invites(n){
 const o=n.gathering;
 if(o.saying)return StreetSayings.invites(o);
 return able(n)&&ready(o)&&(!casual(o)||DistrictTalk.available(n))
}
function chat(n,manual=false){
 const o=n?.gathering;
 if(o?.saying)return manual&&StreetSayings.join(o);
 if(!o?.streetCast||!able(n)||o.gone||n.streetDown||!ready(o)||
    !manual&&(StreetTalk.primary()||voice&&sim<voice.end))return false;
 const greet=manual&&casual(o);
 if(greet&&!invites(n)||!manual&&DistrictTalk.finished(n))return false;
 if(greet&&DistrictTalk.closing(n)){
   if(!speak(n,DistrictTalk.farewell(n),'resident',2))return false;
   DistrictTalk.record(n,voice.end-sim);return true
 }
 const h=inGameTime(),weather=uniforms.shower.value;
 const cosplay=o.kind==='cosplay',focus=o.kind==='outing'&&o.site!=null;
 const order=Online.active&&typeof FieldNet!=='undefined'?FieldNet.streetOrder:'';
 const busy=order==='collect'||order==='drop'||order==='takeout';
 const time=h<10.8?'expoAM':h<14?'expoMid':h<17.5?'expoPM':'expoEve';
 const keys=[];
 if(vehicle)keys.push('road');
 if(manual&&cosplay)keys.push(n.streetLook);
 if(!manual&&busy)keys.push('courier');
 if(cosplay)keys.push(weather.x>.032&&weather.z>.5?'snow':season==='rain'?'rain':o.site===6?'arrive':time,n.streetLook);
 else if(focus)keys.push('portrait');
 if(h<10.8&&!cosplay)keys.push(o.kind+'AM');
 keys.push(o.kind);
 const mate=!vehicle&&o.people.find(v=>v!==n&&able(v)&&!v.streetDown&&!DistrictTalk.finished(v));
 let hit,rank=-Infinity;
 for(const [i,key] of keys.entries())for(const pair of lines[key]||[]){
   if(pair.length>2&&!mate)continue;
   const age=sim-(recent.get(pair[0])??-1000);
   const score=min(1,age/94)*18+unit(n.id*71+turns*227+i*39+pair[0].length)-i*3;
   if(score>rank){rank=score;hit=pair}
 }
 if(!hit||!manual&&rank<6)return false;
 if(!speak(n,hit,'resident',manual?2:1))return false;
 if(greet)DistrictTalk.record(n,voice.end-sim);
 recent.set(hit[0],sim);turns++;
 if(hit.length>2&&mate)answer={mate,pair:hit,k:'resident',at:voice.end+.21};
 if(manual)o.poseUntil=sim+(cosplay?7.2:4.4);
 return true
}

 return {expo,park,booked,openPark,occasional,walk,reserved,label,chat,reset,exhibits,invites,corner}
})();
