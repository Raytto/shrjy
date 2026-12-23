// Only the newest line owns the pointer, interaction and live announcement.
// A second line can lift its predecessor, never another speaker's message.
const voices=document.createElement('div'),caption=document.createElement('span');
voices.id='streetVoice';voices.hidden=true;voices.setAttribute('translate','no');
voices.setAttribute('role','status');voices.append(caption);document.body.append(voices);
const lastSaid=new Map(),heard=new Map(),lastTopics=[],groupsOfLines=new Map();
let applause=new WeakMap(),voice=null,answer=null,lastHail=-30,nextLine=0,monsterAt=0;
let utterances=0,replyCount=0,cheers=0,since=0,topicSeed=1;
let legacy=null;
// Street voices and applause survive camera turns, never a change of
// minigame. A fresh token invalidates the old gestures without retaining
// NPCs or clearing unrelated conversations and reactions in the street.
const rounds={angling:{},bottle:{},pebble:{}};
function endCheers(mode){
 if(voice?.round===rounds[mode]){voice=null;voices.hidden=true}
 if(mode==='bottle')StreetResponse.reset();
 rounds[mode]={}
}
function fresh(k,solo){
 return script[k]?.some(row=>(!solo||!row[2])&&sim-(lastSaid.get(row[0])??-1000)>=152)
}
function bestLine(k,solo=false){
 let lines=script[k]||script.street;
 // No hanging questions from the other side of a street as you drive by.
 // Also skip half-dialogues when a pedestrian has no partner to answer.
 if(solo){
   lines=lines.filter(row=>!row[2]);
   if(!lines.length||lines.every(row=>sim-(lastSaid.get(row[0])??-1000)<40)){
     k=vehicle?'road':'street';lines=script[k].filter(row=>!row[2])
   }
 }
 let pick=null,weight=Infinity;
 for(const l of lines){
   // Prefer unheard variants before cycling. The same exclamation in
   // different banks shares its cooldown.
   const age=lastSaid.get(l[0])??-1000;
   const score=age+unit(++topicSeed)*.68;
   if(score<weight){pick=l;weight=score}
 }
 lastSaid.set(pick[0],sim);
 lastTopics.push(k);if(lastTopics.length>4)lastTopics.shift();
 groupsOfLines.set(k,(groupsOfLines.get(k)||0)+1);
 return pick
}
function able(n){
 return n&&!n.seated&&!n.pooled&&!n.dead&&!n.captured&&!n.streetDown&&!n.down&&!n.swim&&!n.rescuedDown&&
  !n.guest&&!n.streetPeer&&!n.angry&&!n.strike&&!n.partner&&!n.streetTask&&!n.follow&&!n.racket&&
  !n.outOfWorld&&(!n.gathering||!n.gathering.gone&&!n.gathering.entry)
}
function faceHeight(n){
 return (n.lie?.53:n.courtSit?1.57:1.94-.53*(n.tilt||0))*(n.playScale||1)
}
function visibleFrom(p,n){
 const eye=V(p.x,p.y+1.48,p.z),d=V(n.x,n.y+faceHeight(n)-.31,n.z).sub(eye);
 const length=d.length();return length<1.8||scanRay(eye,d.normalize(),length,false).d>length-.6
}
function neighbors(p,range,includeOld=true){
 const list=[],r=range*range;
 const add=n=>{
   if(!able(n)||abs(n.x-p.x)>range||abs(n.z-p.z)>range||abs(n.y-p.y)>3.2)return;
   const d=spotDistance(n,p);if(d>r||d<.68)return;
   const pt=projected(n.x,n.y+faceHeight(n),n.z);
   const penalty=pt.in?0:range*.36;
   list.push({n,value:sqrt(d)+penalty+(n.lie?5:0),d})
 };
 for(const g of groups)if(!g.gone)for(const n of g.people)add(n);
 if(includeOld)for(const n of crowd)add(n);
 list.sort((a,b)=>a.value-b.value);
 return list
}
function previousLine(line,n,time){
 if(!line||line.n!==n||!(line.end>time)||line.at>time||!line.text)return null;
 return {text:line.text,tone:line.tone,at:time,end:min(line.end,time+2.15)}
}
function speak(n,pair,k,priority=1,second=false,cab=null){
 if(!n||!(cab?cabVisible(cab,n):able(n))||!pair||(!second&&voice&&sim<voice.end&&priority<voice.priority))return false;
 const start=second?2:0;
 if(!pair[start])return false;
 const text=pair[start+(english()?1:0)]||pair[start];
 const length=clamp(1.82+(english()?text.length*.031:text.length*.074),2.22,4.18);
 const end=sim+length*1.5;
 const previous=voice&&voice.round===rounds[gate]&&voice.cab===cab&&voice.priority<=priority?
   previousLine(voice,n,sim):null;
 voice={n,text,k,priority,at:sim,end,x:null,y:null,edge:'',vehicle:!!vehicle,cab,round:rounds[gate],previous};
 // The HUD measures the visible line together with its exclusion zones.
 // Multiple speech events in one simulation step must not force multiple
 // page layouts, especially if a task takes precedence before the draw.
 voice.tone=k==='bottleMiss'||k==='bottleWatch'?'chat':priority>=4?'cheer':priority===3?'monster':cab?'ride':n.gathering?.vendor?'hawker':'chat';
 heard.set(n,sim+11);utterances++;lastHail=sim;
 if(!second)answer=null;else replyCount++;
 nextLine=end+(vehicle?2.1+unit(topicSeed+95)*.89:priority>2?2.25:player.stool?5.24:2.6+unit(topicSeed+203)*2.17);
 return true
}
function exchange(n,k,priority=1){
 if(StreetPets.chat(n,priority))return true;
 const mate=n.gathering?.people.find(v=>v!==n&&able(v)&&!v.lie);
 const solo=priority<3&&(!mate||!!vehicle);
 if(k==='fullTiles'&&mate&&!vehicle&&NeighTalk.role(n)==='uncle'&&fresh('uncleTiles',false))k='uncleTiles';
 if(priority===1&&!fresh(k,solo)){
   const pool=[n.gathering?.kind,season==='night'?'late':season==='rain'?'rain':null,
     n.gathering?.bank?'river':null,vehicle?'road':null,'street'];
   const alt=pool.find(name=>fresh(name,solo));
   if(!alt){nextLine=sim+1.09;return}
   k=alt
 }
 const line=bestLine(k,solo);
 const pair=priority!==1?line:NeighTalk.exchange(line,n,vehicle?null:mate);
 if(!speak(n,pair,k,priority))return;
 if(pair[2]&&mate&&!vehicle)answer={mate,pair,k,at:voice.end+.19};
 return true
}
function reaction(n,p,clap=true){
 if(!able(n)||n.lie)return;
 const dx=p.x-n.x,dz=p.z-n.z;
 const at=sim+unit((n.id||1)*31+topicSeed)*.17;
 applause.set(n,{at,end:at+(clap?2.46:1.84),angle:atan2(dx,dz),clap,round:rounds[gate]})
}
function bottleViewers(pos){
 return neighbors(pos,10).filter(({n})=>!n.lie&&abs(n.y-pos.y)<1.17&&visibleFrom(pos,n))
}
// The close-up has its own subtitles. Do not also queue a street bubble
// that would be hidden during the round and replay after leaving it.
function pebbleFan(pos,clap){
 if(!alive()||!pos)return false;
 const list=bottleViewers(pos);
 for(const {n} of list.slice(0,3))reaction(n,pos,clap);
 return list.length>0
}
function cheer(event,pos,kind){
 if(!alive()||director||viewer||!pos)return false;
 const p=vehicle||player;
 if(event==='kill'&&(spotDistance(p,pos)>59**2||sim-since<2.7))return false;
 const list=event==='bottle'?bottleViewers(pos):neighbors(p,event==='kill'?28:23).filter(it=>visibleFrom(p,it.n));
 if(!list.length)return false;
 since=sim;
 const k=event==='fish'&&kind==='table'?'table':event==='kill'&&kind==='dragon'?'dragonDown':event;
 const speaker=list[0].n;
 if(!speak(speaker,bestLine(k),k,4))return false;
 cheers++;
 let count=0;
 for(const item of list){
   if(++count>4)break;
   reaction(item.n,p,true)
 }
 return true
}
function gesture(n,base,head,face){
 StreetResponse.gesture(n,head,face);
 if(n.streetLook)ChengduDress.wear(n,base,head,face);
 // A greeting may raise the free hand, never release the leash.
 if(n.hound&&!n.streetDown&&!n.captured&&!n.down&&!n.dead){
   const chat=voice?.n===n&&voice.round===rounds[gate]&&sim<voice.end;
   if(chat)face.expression='talk';
   return StreetPets.lead(n,base,chat)
 }
 const motion=StreetTalk.gesture(n,base,head,face);
 if(motion)return motion;
 const a=applause.get(n);
 const clapping=a&&a.round===rounds[gate]&&a.at<=sim&&sim<a.end&&able(n);
 const talking=voice?.n===n&&voice.round===rounds[gate]&&sim<voice.end;
 if(!clapping&&n.gathering){
   if(talking)face.expression='talk';
   if(n.gathering.saying)return SayingArt.pose(n,base,head,face);
   if(n.streetLook&&!n.gathering.pack&&!n.gathering.entry){
     const pose=ChengduDress.pose(n,base,head,face.lod);
     if(pose)return pose
   }
   const onDuty=poseProp(n,base,head);
   if(onDuty)return onDuty
 }
 if(!clapping&&!talking)return 0;
 face.expression=talking?'talk':'smile';
 if(!clapping)return n.gathering?1:0;
 const t=sim-a.at,blend=clamp(min(t,a.end-sim)*5);
 head.multiply(trs(nodMat,0,0,0,1,1,1,clamp(ang(n.a,a.angle),-.92,.92)*blend,-.071+.07*sin(t*14),.068));
 if(!a.clap)return 1;
 const reach=.054+.232*(.5+.5*cos(t*TAU*3.19));
 const skin=People.of(n),lod=People.detail(n);
 for(const q of [-1,1]){
   const x=mix(.38,reach,blend),y=mix(-.135,.34+.03*cos(t*8),blend),z=mix(.03,.37,blend);
   People.art.arm(skin,base,q,V(.354*q,.358,0),V(.39*q,.157,.153),V(q*x,y,z),lod)
 }
 return 2
}
function monsterTopic(p){
 let closest=null,score=Infinity;
 const consider=n=>{
   if(n.dead||n.captured||n.hp<=0||n.spawn>.36||abs(n.y-p.y)>(n.dragon?90:21))return;
   const d=spotDistance(n,p),range=n.dragon?110:n.captain?63:35;
   if(d>range*range)return;
   const rank=d/(range*range)-(n.dragon?2:n.captain?.31:0);
   if(rank<score){score=rank;closest=n.dragon?'dragon':Object.hasOwn(script,n.kind)?n.kind:'monster'}
 };
 for(const n of monsters)consider(n);
 if(Online.active)for(const n of FieldNet.units)consider(n);
 return closest
}
function topic(n){
 const {x,z}=n,h=inGameTime(),t=n.gathering?.tiles?(n.gathering.full||occupiedTiles(n.gathering)?'fullTiles':'tiles'):n.gathering?.kind,choices=[];
 if(vehicle?.support===1)choices.push('river','river','river');
 else if(vehicle&&abs(vehicle.sp)>6)choices.push('road','road','road','road');
 else if(vehicle&&abs(vehicle.sp)<1.7)choices.push('stoplight','stoplight','stoplight');
 if(t)choices.push(t,t);
 if(season==='rain'||season==='night')choices.push(season==='rain'?'rain':'late');
 else{
   if(guixi(x,z)&&season==='sun'&&n.gathering?.kind==='tent')choices.push('tent');
   if(h>11.2&&h<13.8)choices.push('lunch','lunch');
   if(n.gathering?.bank)choices.push('river');
   if(n.gathering?.kind==='tea')choices.push('tea');
   if(nearbySun(n))choices.push('sun')
 }
 const special=(u,v,r)=>(x-u)**2+(z-v)**2<r*r;
 if(!vehicle&&guard.hp>0&&guard.hp<31&&!lastTopics.includes('bruises'))return 'bruises';
 if(h>=5.28&&h<8.32)choices.push('dawn','dawn','dawn');
 if(special(-773,-7224,552))choices.push('southStation','southStation','southStation');
 if(special(-953,-4552,782))choices.push('finance','finance','finance');
 if(special(-2110,-14000,523))choices.push('alley','alley','alley');
 if(special(-1350,-9500,607))choices.push('yulin','yulin','yulin');
 if((z>14520||special(-380,8520,880))&&(n.gathering?.bank||n.gathering?.lawn))choices.push('lakeside','lakeside','lakeside');
 if(special(-116,178,253)||special(-701,-1410,165))choices.unshift('d5','d5','card','card');
 if(special(-893,-3108,386))choices.unshift('taxi','taxi');
 if(special(425,8659,447))choices.unshift('home','home');
 if(z< -10660&&!t||special(-2905,-14481,245))choices.push('old','old');
 if(MetroMap.stops.some(o=>special(o.x,o.z,86)))choices.unshift('metro','metro');
 if(!t&&h>=8.4&&h<=19.5&&z<1160&&z>-4440)choices.push('plant','lunch');
 choices.push('street');
 if(t&&!vehicle&&!lastTopics.slice(-2).includes(t)&&!n.gathering.spoken){n.gathering.spoken=true;return t}
 const solo=!!vehicle||!n.gathering?.people.some(v=>v!==n&&able(v)&&!v.lie);
 const ready=choices.filter(k=>fresh(k,solo));
 const bank=ready.length?ready:choices;
 const uniq=bank.filter(t=>!lastTopics.includes(t)),pool=uniq.length?uniq:bank;
 return pool[floor(unit(++topicSeed)*pool.length)]
}
function nearbySun(n){
 return season==='sun'&&!n.gathering?.vendor&&directSun(n.x,n.y,n.z)
}
function conversation(p){
 const sitting=player.stool?.p?.streetScene;
 if(!alive()||director||viewer||mutedUI||gate||player.fly||player.swim||race||player.stool&&!sitting||busyScene||shootout||aiming)return;
 if(voice&&voice.end>sim&&voice.priority>=3)return;
 if(abs(p.y)>=6.5){
   if(now>=talkEnd+.33&&!(guard.alarmTime>0)&&sim>=nextLine&&!playing(guard))rideBy(p);
   return
 }
 if(sim>=monsterAt){
   monsterAt=sim+.42;
   const k=monsterTopic(p);
   if(k&&(sim-lastHail>1.1||!voice)&&sim>lastMonster+(lastThreat===k?7.1:1.74)){
     const peer=neighbors(p,28).find(q=>visibleFrom(p,q.n));
     if(peer){
       const lines=script[k];
       const bank=lastTopics.at(-1)===k&&lines.length<5&&unit(topicSeed+32)<.5?'monster':k;
       exchange(peer.n,bank,3);reaction(peer.n,p,false);lastMonster=sim;lastThreat=k;return
     }
   }
 }
 if(now<talkEnd+.33||guard.alarmTime>0)return;
 if(voice&&sim<voice.end){
   if(voice.followUp&&!vehicle&&!sitting&&!paused&&!hudPause)PhoneUncle.followUp(voice);
   return
 }
 if(answer&&sim>=answer.at){
   const {mate,pair,k,until}=answer;answer=null;
   if(StreetTalk.canReply(until)&&able(mate)&&spotDistance(p,mate)<23**2&&visibleFrom(p,mate)){
     speak(mate,pair,k,until?2:1,true);return
   }
 }
 if(TrikeCall.busy||TrikeCall.tryStart(p)||sim<nextLine||playing(guard))return;
 nextLine=sim+.72;
 const radius=vehicle?min(48,24+abs(vehicle.sp)*.68):26.5;
 const list=neighbors(p,radius);
 for(const {n,d} of list){
   if(n.gathering?.saying)continue;
   if(n.gathering?.phoneCall){
     if(!vehicle&&!sitting&&d<13**2&&PhoneUncle.talk(n))return;
     continue
   }
   if(heard.get(n)>sim||n.panic||n.stayQuiet>sim||n.rn?.alarm>sim||!n.gathering&&d>17**2||n.gathering&&sim-n.gathering.start<.81)continue;
   if(!vehicle&&d>21.5**2&&!n.gathering?.vendor&&!n.gathering?.lawn)continue;
   if(sitting&&n.gathering!==sitting)continue;
   if(vehicle&&abs(vehicle.sp)>4.5&&((n.x-p.x)*sin(vehicle.a)-(n.z-p.z)*cos(vehicle.a))*Math.sign(vehicle.sp)<-1)continue;
   if(!visibleFrom(p,n))continue;
   if(DistrictTalk.finished(n))continue;
   if(n.gathering?.streetCast&&StreetCast.chat(n))return;
   const pair=DistrictTalk.approach(n);
   if(pair)speak(n,pair,'resident');else exchange(n,topic(n));
   return
 }
 if(vehicle)rideBy(p)
}
// Reserve both rectangles in the HUD solver. The older paper is a sibling
// so the new line's reader text, tail and action target do not change.
function liftLine(el,state,time){
 const q=state.previous;
 let paper=el.earlier;
 if(!q||time<q.at||time>=q.end){
   if(paper&&!paper.hidden)paper.hidden=true;
   state.previous=null;return null
 }
 if(!paper){
   paper=el.earlier=document.createElement('div');
   paper.className='streetEarlier';paper.setAttribute('aria-hidden','true');
   paper.setAttribute('translate','no');el.after(paper)
 }
 if(paper.line!==q){
   paper.line=q;paper.textContent=q.text;paper.dataset.tone=q.tone||'chat'
 }
 paper.hidden=false;
 if(q.vw!==W||q.vh!==H){
   q.vw=W;q.vh=H;q.width=paper.offsetWidth;q.height=paper.offsetHeight;
   q.reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 }
 if(q.height+state.height+6>H*.55){paper.hidden=true;return null}
 const t=q.reduce?1:clamp((time-q.at)/.24);
 q.shift=1-(1-t)**3;
 paper.style.opacity=String(clamp((q.end-time)/.32)*.96);
 return q
}
function pin(el,n,state,time=sim){
 const head=(state.cab?cabHead(state.cab):V(n.x,n.y+faceHeight(n)+.105,n.z)).applyMatrix4(camera.matrixWorldInverse);
 const basis=camera.projectionMatrix.elements,front=head.z<-.016;
 let dx=head.x*basis[0]*W*.5,dy=-head.y*basis[5]*H*.5;
 if(front){dx/=-head.z;dy/=-head.z}
 else{
   // atan2 keeps a speaker behind your left shoulder on the left. Near
   // straight back use a dead band, so the pointer never flickers.
   if(abs(head.x)>.16)state.sideSign=Math.sign(head.x);
   dx=(state.sideSign||1)*W;dy=clamp(dy/max(.2,head.z),-H*.25,H*.25)
 }
 if(state.vw!==W||state.vh!==H){
   state.width=el.offsetWidth||180;state.height=el.offsetHeight||36;state.vw=W;state.vh=H
 }
 const old=liftLine(el,state,time),rise=old?old.height+6:0;
 if((state.rise||0)!==rise){
   state.rise=rise;state.panels=null;state.x=state.y=null
 }
 const w=max(state.width,old?.width||0)*.5,h=state.height+rise,margin=W<500?9:18;
 const inset=gate==='bottle'||gate==='angling';
 const compact=W<=1010||H<=580;
 const top=(inset?max(52,H*.14):compact?max(37,H*.078):max(82,H*.168))+h*.5;
 const low=H-(inset?H*.32:max(85,H*.203))-h*.5;
 let x=W*.5+dx,y=H*.5+dy-h*.5-7;
 let edge='';
 const maxX=W-w-margin,minX=w+margin;
 const lateral=!front||x<0||x>W,outer=H*.5+dy<0||H*.5+dy>H;
 if(lateral||outer){
   if(lateral){
     edge=dx<0?'left':'right';x=dx<0?minX:maxX;
     const scale=front?min(1,(W*.5-w)/max(.001,abs(dx))):.5;
     y=H*.5+dy*scale;
     if(edge==='left'&&!inset)y=max(y,min(H*.51,222+h/2));
     if(inset)y=H*(gate==='angling'?.19:.35);
   }else{edge=y<top?'top':'bottom';y=y<top?top:low}
 }
 // The catch card switches from the left side to the top on tall screens.
 // Measure its actual translated bottom, including wrapped reward lines.
 if(gate==='angling'){
   const card=$('fishResult');
   if(card&&!card.hidden){
     const box=card.getBoundingClientRect();
     const hits=x+w>box.left-10&&x-w<box.right+10&&y+h*.5>box.top-9&&y-h*.5<box.bottom+9;
     if(W/H<=23/20){
       if(hits||edge==='left'||edge==='right')y=box.bottom+h*.5+10
     }else if(hits||edge==='left'||edge==='right')y=min(.19*H,box.top-h*.5-9)
   }
 }
 if(!inset&&!compact&&x<min(200,W*.22)+w&&y<min(220,H*.43))y=min(220,H*.43)+h*.48;
 y=clamp(y,min(top,low),max(top,low));x=clamp(x,minX,maxX);
 if(!edge&&abs(x-W*.5)<w+18&&abs(y-H*.5)<h*.65+11)y=H*.5-h*.63-23;
 if(!inset)[x,y]=avoidHUD(state,x,y,w,h,edge,margin);
 const snap=state.x==null||state.avoidJump&&!inset||state.edge!==edge&&abs(x-state.x)>W*.7;
 const weight=snap?1:clamp(1-exp(-max(.002,sim-(state.last??sim))*27),.27,1);
 state.x=snap?x:mix(state.x,x,weight);state.y=snap?y:mix(state.y,y,weight);state.last=sim;
 if(state.edge!==edge||el.dataset.edge!==edge){el.dataset.edge=state.edge=edge}
 if(!edge&&el.style.setProperty){
   const offset=round(clamp(W*.5+dx-state.x,-state.width*.5+13,state.width*.5-13));
   if(offset!==state.tip){
     el.style.setProperty('--voice-x',offset+'px');state.tip=offset
   }
 }
 const baseline=state.y+rise*.5;
 el.style.left=round(state.x)+'px';el.style.top=round(baseline)+'px';
 if(old){
   const style=el.earlier.style;
   style.left=el.style.left;
   style.top=round(baseline-(state.height+old.height)*.5*old.shift-6*old.shift)+'px'
 }
}
function anchor(el,n,end=now){
 if(!alive()||!n||n.dead||n.pooled||!Number.isFinite(n.x)||!Number.isFinite(n.y)||!Number.isFinite(n.z))return false;
 el.hidden=false;
 if(!legacy||legacy.n!==n||legacy.text!==el.textContent){
   el.dataset.edge='';
   legacy={n,text:el.textContent,x:null,y:null,edge:'',vw:0,vh:0,at:now,previous:previousLine(legacy,n,now)}
 }
 legacy.end=end;pin(el,n,legacy,now);return true
}
function paint(){
 TrikeCall.advance();paintCooking();
 const departing=voice?.departure&&voice.n.gathering?.gone&&!voice.n.dead&&!voice.n.streetDown&&!voice.n.down&&!voice.n.captured;
 if(!voice||!alive()||sim>=voice.end||!(voice.cab?cabVisible(voice.cab,voice.n)&&cars.includes(voice.cab):departing||able(voice.n))||viewer||director||mutedUI||
    voice.round!==rounds[gate]||gate&&!(voice.priority===4&&(gate==='angling'||gate==='bottle'))||Subway.active()||
    !gate&&paused||spotDistance(voice.cab||voice.n,vehicle||player)>(voice.vehicle?85:33)**2){
   voices.hidden=true;return
 }
 const prior=$('speech');
 if(!prior.hidden&&voice.priority===1){voices.hidden=true;return}
 if(!prior.hidden)prior.hidden=true;
 if(voice.vw==null){caption.textContent=voice.text;voices.dataset.tone=voice.tone}
 voices.hidden=false;pin(voices,voice.n,voice);
 const elapsed=sim-voice.at,remaining=voice.end-sim;
 voices.style.opacity=String(clamp(min((elapsed+.075)*7,remaining*4.7)))
}
function resetDialogue(){
 legacy=null;
 caption.textContent='';voices.hidden=true;voice=answer=null;applause=new WeakMap();
 previousRide=-1;nextRide=0;
 utterances=replyCount=cheers=0;lastTopics.length=0;
 const dice=new Uint32Array(1);
 globalThis.crypto?.getRandomValues?.(dice);
 lastHail=since=lastMonster=-30;nextLine=1.1;monsterAt=0;topicSeed=dice[0]||1;lastThreat='';
 TrikeCall.reset();lastSaid.clear();groupsOfLines.clear();heard.clear()
}
