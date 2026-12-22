function plotEnemies(g,x,z,scale){
 const b=guard;
 const dot=(x1,z1,r,c,person=false)=>{
   const size=r/scale,dx=x1-x,dz=z1-z,d=hypot(dx,dz);
   if(person){
     if(!Number.isFinite(d)||d>1000)return;
     // Preserve the actual position inside the dial. Before the white
     // outline reaches the mask, move the artwork onto the compass layer.
     if(d*scale+r+4>174)return StreetHud.edgePlayer(dx*scale,dz*scale,r,c)
   }
   const fac=person?1:max(1,d*scale/152);
   g.beginPath();g.arc(x+dx/fac,z+dz/fac,size,0,TAU);g.fillStyle=c;g.fill();g.strokeStyle='#111d2d';g.lineWidth=1.43/scale;g.stroke();
   if(person){
     g.beginPath();g.arc(x+dx/fac,z+dz/fac,size+2.5/scale,0,TAU);
     g.strokeStyle='#ffffff';g.lineWidth=1.65/scale;g.stroke()
   }
 };
 if(!b.free){
   if(Online.active)FieldNet.radar(dot);
   else if(typeof RideEvents!=='undefined')RideEvents.map(dot);
   for(let n of monsters)if(!n.dead)dot(n.x,n.z,n.kind==='king'?11:n.elite?8:5.7,n.kind==='king'?'#ffae39':'#ff4b54');
   if(buddy&&!buddy.seated)dot(buddy.x,buddy.z,6,'#67fca9');
   for(let p of cargo)if(p.k!=='xp'&&(!p.local||(p.x-x)**2+(p.z-z)**2<38*38))dot(p.x,p.z,4,hexColor(items[p.k][1]));
   if(b.phase==='alarm'&&b.rest>0&&b.bossPos)dot(...b.bossPos,10,'#ff9e4a')
 }else{
   if(z>seaStart-44&&pin<0)for(let i=b.ringIndex;i<oceanPath.length;i++)dot(...oceanPath[i],i===b.ringIndex?9:3.4,i===b.ringIndex?'#ffba31':'#bac7db')
 }
}
const markers=$('marks'),pen=UI.canvas(markers.getContext('2d'));
function minute(t){return String(floor(t/60)).padStart(2,'0')+':'+String(floor(t%60)).padStart(2,'0')}
function fillID(id,p){$(id).style.width=(clamp(p)*100).toFixed(2)+'%'}
function syncGuard(){
 const g=guard;if(!g)return;
 $('hud').classList.add('combat');$('battle').classList.toggle('handheld',touchUI);
 $('battle').classList.toggle('onFootFollow',!!modeCam&&!vehicle);
 const label=vehicle?.rig&&vehicle.support===1?(followBack?'船上':'跟船'):vehicle&&!vehicle.wyrm?(followBack?(vehicle.rig?'座舱':'车内'):'跟车'):(followBack?'第一人称':'第三人称');
 $('camToggle').hidden=false;
 $('camToggle').setAttribute('aria-label','切换到'+label+'视角');
 $('camToggle').title='切换到'+label+'视角'+(padActive?' (R3)':touchUI?'':' (X)');
 $('battle').hidden=mutedUI;$('marks').hidden=mutedUI;
 put('driveNow',padActive?'LB+→ 计时赛':touchUI?'计时赛':'U 计时赛');
 const street=touchUI&&Online.active&&!Online.arena;
 const target=boardingTarget(),verb=boardingVerb(target);
 let action=stationLabel();
 if(street&&action==='调度'&&(ActivityNet.nearAction()||MotorNet.nearbyService()))action='互动';
 // Show E/F only for contextual actions, including taxis and passengers.
 $('mobile').classList.toggle('noBoard',!!street&&!vehicle&&!Takeover.active()&&(!verb||!!player.stool));
 $('mobile').classList.toggle('noTalk',!!street&&action==='调度');
 put('mobTalk',action);
 put('mobBoard',Takeover.active()?'取消':vehicle?'离开':verb||'载具');
 const swimming=!vehicle&&player.swim;
 $('mobile').classList.toggle('swimming',swimming);
 $('battle').classList.toggle('swimming',swimming);
 if(swimming)put('leap',window.parkLanguage.en?'Rise':'上浮');
 else if(vehicle&&!vehicle.rig)put('leap','手刹');
 else if(vehicle?.support===1)put('leap','刹停');
 else if(!$('leap').firstElementChild)$('leap').innerHTML='<svg><use href="#i-up"/></svg>';
 put('descend',swimming?(window.parkLanguage.en?'Dive':'下潜'):'降');
 $('descend').hidden=!(vehicle?.support>=2||!vehicle&&(player.swim||player.fly));$('frameHP').hidden=!vehicle;
 $('push').hidden=g.free;$('swapBuild').hidden=!!vehicle;
 $('boss').hidden=!g.boss||g.boss.dead;
 $('pilot').hidden=g.free;
 $('rest').hidden=g.phase!=='ready'||!!race;
 $('respond').hidden=!!race||!(g.front>=0&&g.phase==='ready'&&!g.free);
 if(!$('respond').hidden)put('respond',(padActive?'LB+← ':touchUI?'':'V  ')+'前往'+districts[g.front].short);
 $('battle').classList.toggle('onSea',g.free);
 syncBelt(g)
}
/* @include ui/hud/instruments.js */
/* @include ui/hud/battle.js */
/* @include ui/hud/action-prompts.js */

/* @include ui/hud/world-markers.js */
/* @include ui/hud/damage.js */
function drawMarkers(){
 const d=pen,g=guard,c=vehicle||player;
 const ratio=min(devicePixelRatio||1,1.4);
 if(markers.width!==round(W*ratio)||markers.height!==round(H*ratio)){markers.width=round(W*ratio);markers.height=round(H*ratio);d.setTransform(ratio,0,0,ratio,0,0)}
 d.clearRect(0,0,W,H);
 if(g.hurt>0||g.bloom>0||g.hp<g.maxHP*.25){
  const red=g.hurt>0||g.hp<g.maxHP*.25,bg=d.createRadialGradient(W/2,H/2,H*.175,W/2,H/2,max(W,H)*.57);
  bg.addColorStop(0,'transparent');bg.addColorStop(1,red?'#ff2439':'#40ffae');
  d.globalAlpha=max(.17,g.hurt*1.06,g.bloom);d.fillStyle=bg;d.fillRect(0,0,W,H);d.globalAlpha=1
 }
 if(g.hurt>0){
   let a=g.hurtAngle-(vehicle?driveCam:player.a);
   d.beginPath();d.arc(W*.5,H*.5,min(63,H*.128),a-HPI-.63,a-HPI+.63);d.strokeStyle='#ff533e';d.lineWidth=4;d.stroke()
 }
 if(g.free&&g.ringIndex<12&&c.z>seaStart-44&&pin<0){
   const [x,z]=oceanPath[g.ringIndex],p=projected(x,9.33,z),title='航标 '+(g.ringIndex+1)+'  ·  '+round(hypot(x-c.x,z-c.z))+' m';
   if(p.in)worldText(title,clamp(p.x,62,W-62),max(78,p.y-7),'#ffe178',14);else offPin({x,z},c,'#ffbc36',.8,title)
 }
 if(g.rest>0&&g.phase==='alarm'){
   const [x,z]=g.bossPos,p=projected(x,g.dragonWave?max(c.y,terrainDeck(x,z))+25:terrainDeck(x,z)+5.31,z);
   if(p.in)worldText('▼ '+g.activeChampion[1]+' · 入侵点',p.x,p.y,'#ff8573',14);else offPin({x,z},c,'#ff8465',.86,g.activeChampion[1])
 }
 Firefriend.mark();serviceTags();
 OrbWild.hud();OrbTeam.marks(c);if(lastArrival===18)harborMarks();
 if(Online.active)FieldNet.marks(c);
 let near=[];
 for(let n of Online.active?FieldNet.units:monsters){
  if(n.dead||n.spawn>.73)continue;
  const dist=hypot(c.x-n.x,c.z-n.z,c.y-(n.y+n.height*.43)),boss=n.kind==='king'||n.captain,target=dist<14||g.lastTarget===n&&g.tag>0;
  const p=projected(n.x,n.y+n.height*1.09+.26,n.z);
  const face=projected(n.x,n.y+n.height*.48,n.z);
  if(!p.in&&!face.in){near.push(n);continue}
  if(n.spawn>.31&&p.in){worldText('!',p.x,p.y,'#ffcf52',22);continue}
  if(boss)continue;
  const w=clamp(H*1.3/(dist+3),36,touchUI?69:86);
  const X=clamp(p.x,w*.5+3,W-w*.5-3),Y=clamp(p.y,44,H-19);
  const tail=lastHunters(g),name=(n.elite?'精英 · ':'')+fauna[n.kind][0]+(tail&&dist>9?'  '+round(dist)+' m':'');
  healthMark(X,Y,w,n.hp/n.top,n.frozen>0?'#91ebff':n.elite?'#ffc15d':n.wind>0?'#ff7941':'#ff5b60',target||tail||dist<28&&monsters.length<6?(n.wind>0?'！':'')+name+(g.lastTarget===n&&g.tag>0?'  '+n.hp:''):'',target)
 }
 near.sort((a,b)=>a.kind==='king'?-1:b.kind==='king'?1:blip(a,c)-blip(b,c));
 let shown=[];
 for(let n of near){
  const a=atan2(n.x-c.x,c.z-n.z);
  if(shown.some(b=>abs(ang(a,b))<.29))continue;
  shown.push(a);
  offPin(n,c,n.kind==='king'?'#ffc451':'#ff665f',.88,n.captain?n.name:lastHunters(g)?fauna[n.kind][0]+' '+round(blip(n,c))+' m':shown.length===1?round(blip(n,c))+'m':'');
  if(shown.length>=4)break
 }
 for(let n of crowd){
  if(n.seated||n.streetDown||g.free)continue;
  if(abs(c.y-n.y)>3.42&&n!==buddy)continue;
   let dist=hypot(c.x-n.x,c.z-n.z,c.y-n.y),aid=n.rescuedDown>0;
  if(dist>(n===buddy?31:aid?16:9.81))continue;
  const talking=n.partner?.ttl>0&&!aid&&n!==buddy;
  if(talking&&n.vital>=n.life)continue;
  const p=projected(n.x,n.y+(aid?1.07:talking?1.975:2.23),n.z);
  if(!p.in)continue;
  const label=aid?(touchUI?'救援':'救援 · E'):n===buddy?'◆ '+NeighTalk.nickname(n):dist<5.87&&!playing(g)&&!talking?Partners.title(n):'';
  d.globalAlpha=n===buddy||aid?1:.86;
  healthMark(p.x,p.y,n===buddy?61:42,n.vital/n.life,aid?'#ffd964':n===buddy?'#76ffbb':'#91ccfa',label);
  d.globalAlpha=1
 }
 for(let v of cars){
  if(v===vehicle||v.dead||abs(v.y-c.y)>5.21||blip(v,c)>15||hullRatio(v)>.77)continue;
  const q=projected(v.x,v.y+2.34,v.z);if(q.in)healthMark(q.x,q.y,45,hullRatio(v),'#f7ae57','')
 }
 for(let v of cargo){
   if(v.k==='xp'||v.moving)continue;
   const groundDrop=hypot(c.x-v.x,c.z-v.z,c.y+.88-v.y);
   if(v.k!=='crown'&&(v.local?(abs(c.y-v.y)>(vehicle?.rig?7.61:3.57)||groundDrop>(playing(g)?5.5:12.87)):groundDrop>(v.k==='planV'?38:21)))continue;
   if(v.k==='crown'){const q=projected(v.x,v.y+1.77,v.z);if(q.in)worldText('♛ 拾取首领武器箱',q.x,q.y,'#ffca3a',15);else offPin(v,c,'#ffbc36',.81,'武器箱');continue}
   const q=projected(v.x,v.y+1.33,v.z);if(q.in){
     const label=v.k==='planV'?rideName(v.val)+' · 钥匙':v.k==='gear'&&arsenal[v.val]?rankName(arsenal[v.val],v.rank||1):v.k==='outfit'?Pack.itemName(v.val):v.k==='support'&&rigs[v.val]?rigs[v.val].name:items[v.k][0];
     worldText(label,q.x,q.y,v.k==='xp'?hexColor(items[v.k][1]):ItemGrade.hud(ItemGrade.cargo(v)),12)
   }
 }
 if(typeof courtHud==='function')courtHud();
 awardMarkers(c);
 raceTags();if(typeof RideEvents!=='undefined')RideEvents.tags();
 if(typeof FlightPark!=='undefined')FlightPark.tags?.();
 for(let h of hazards)if(h.left<h.life&&blip(h,c)<h.r+.31&&h.kind!=='bite'){
   d.beginPath();d.arc(W*.5,H*.5,36,-HPI,-HPI+TAU*clamp(1-h.left/h.life));d.strokeStyle='#ff6a3d';d.lineWidth=3;d.stroke();worldText('闪避',W/2,H/2+55,'#ffd575',14);break
 }
 for(const l of labels){
   if(l.impact)continue;
   const p=projected(l.x+l.drift*l.age,l.y+l.age*1.71,l.z);
   if(!p.in)continue;
   d.globalAlpha=clamp((l.life-l.age)*4);
   worldText(l.text,p.x+10+l.drift*41,p.y-14-l.age*39,l.c,l.em?22:15)
 }
 d.globalAlpha=1;drawImpacts()
}

