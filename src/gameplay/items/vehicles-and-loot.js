function nearDelivery(id,source='won',offset=0){
 const c=vehicle||player,[w,d,h]=rideFoot(id);
 const dir=(vehicle?driveCam:player.a)+offset;
 for(let j=0;j<46;j++){
   let a=dir+j*2.4,r=6.05+.53*max(w,d)+.31*j;
   let p=emptySlot(c.x+sin(a)*r,c.z-cos(a)*r,{id,w,d,h,kind:'ride'},dir,true,c.y);
   if(!p.err){
      const v=parkAt(p,source);deliveries.push({v,t:35,source});
      ring(V(p.x,p.y+1,p.z),6.1,0x69ffdd,.86);
      return v
   }
 }
 return null
}
// Keep the D4 apron clear. The lawn west of the avenue has room for
// a complete turn and a run-up without occupying the paths or the road.
function parkTrainingCarrier(){
 const [w,d,h]=rideFoot(11),def={id:11,w,d,h,kind:'ride'};
 for(const [x,z] of [[-275,160],[-275,148],[-271,174],[-268,156]]){
   const q=emptySlot(x,z,def,HPI,false,0);
   if(q.err||abs(q.y)>.24||overWater(x,z)||obAt(x,q.y+.08,z,3.45,h))continue;
   if(emptySlot(x,z,{...def,w:7.25,d:7.25},0,false,0).err)continue;
   const v=parkAt(q,'cheat');
   deliveries.push({v,t:35,source:'cheat'});
   return v
 }
 // A blocked training ground must not move the tank back to the door.
 // The same unlimited placement ticket remains in the player's inventory.
 return null
}
function placeItem(r,alt=false){
 if(placeLatch)return;placeLatch=true;
 const g=guard;
 if(alt){magKey();return}
 const a=placeSpot(g,r),k=g.slot;
 if(a.err){toast(a.hidden?a.err:a.err+' · 换一块空地',1.1);cool=.14;return}
 if(a.kind==='table'){Angling.place(g,a);return}
 const counts=k===8?g.stock:null;
 if(counts&&!g.rushMode&&!counts[a.id]){openBag(2);return}
 if(a.kind==='plan'){if(!buildSite(a))return}
 else {g.newRide=parkAt(a,g.rushMode?'cheat':'place');g.rideHold=6}
 if(counts&&!g.rushMode){
    counts[a.id]--;
    if(counts[a.id]<=0)beltPick(0,true)
 }
 g.placements++;cool=.37;ring(V(a.x,a.y+.27,a.z),max(a.d,a.w)*1.44,0x7bffd7,.68);sfx('place');
 if(a.kind==='plan'){
   for(let i=0;i<5;i++)tone([262,349,392,523,784][i],[262,349,392,523,784][i],.36,.059,'sine',i*.083);
   beltPick(0,true);cool=.24
 }
 toast(a.name+(a.kind==='plan'?' · 建造完成':touchUI?' · 靠近点'+(a.id===15?'上艇':a.id>=16?'登机':'上车'):' · 靠近按 F 驾驶'),2.25);syncUI()
}
function takeParked(c){
 if(c.dead||vehicle||blip(player,c)>7.6)return;
 const idx=parkedRigs.indexOf(c);if(idx<0)return;parkedRigs.splice(idx,1);
 vehicle=c;driveCam=c.a;lookFree=1.4;player.a=c.a;player.fly=player.swim=false;player.p=c.support===1?-.142:-.33;
 if(typeof RigRide!=='undefined')RigRide.mount(c);else if(c.support!==1)c.y=max(c.y,terrainDeck(c.x,c.z)+2.84);
 restorePerspective(c);stun=0;guard.safe=1.8;if(c.wyrm)Firefriend.mount(c);else{guard.trips[c.support]++;sfx('engine')}stats.entered++;syncUI();viewCamera(.08);
 if(!c.wyrm&&typeof RigRide!=='undefined'&&RigRide.hint?.(c))toast(RigRide.hint(c),2.2)
}
function stashRig(c){
 if(!c.park||c.hull<=0||c.invOrigin==='cheat'&&!guard?.rushMode)return;
 c.sp=c.roll=c.pitch=c.vx=c.vy=c.vz=0;
 c.y=terrainDeck(c.x,c.z)+(c.support===1?.04:c.support===2?.64:.38);
 if(c.wyrm){if(!obAt(c.x,c.y,c.z,1.4,1.84)&&!overWater(c.x,c.z))parkedRigs.push(c);return}
 if(c.support===1&&!overWater(c.x,c.z)&&currentAt(c.x,c.z).h<.21){creditRide(guard,15);return}
 if(c.support!==1&&obAt(c.x,c.y,c.z,1.68,1.7)){creditRide(guard,c.support+14);return}
 parkedRigs.push(c)
}
function earnedLoot(n){
 const g=guard,id=rideDrop(g,n.dragon?'dragon':n.kind,g.done);
 const key=dropAt(n,'planV',id);
 key.x=n.x+1.36;key.z=n.z+.42;key.prize=key.bossKey=true;
 const aid=dropAt(n,'firstAid',1);
 aid.x=n.x-1.22;aid.z=n.z+.39;aid.prize=true;
 g.lastSupport=key.hint=rideName(id)+' 钥匙已掉落 · 靠近拾取';g.tipLeft=3.8
}
function awardMarkers(c){
 for(let a of deliveries){
   if(a.v===c||a.t<=0||a.v.dead)continue;
   let v=a.v,d=round(hypot(c.x-v.x,c.z-v.z,c.y-v.y));if(d>170||abs(c.y-v.y)>59&&a.source!=='won')continue;
   let q=projected(v.x,v.y+3.77,v.z),label=rideName(v.ticket)+'  '+d+' m';
   if(q.in)worldText('◆ '+label,q.x,q.y,'#b3ffe9',13);
   else if(a.t>25&&a.source==='won'&&!playing(guard))offPin(v,c,'#74ffd7',.85,label)
 }
}
function towerRibbons(){
 for(let i=playerSites.length-1;i>=0;i--){
   const b=playerSites[i],t=sim-b.raised;if(t>2.43)break;
   if(b.fall||!b.active||t<0)continue;
   for(let j=0;j<3;j++){
     let s=(t-.167*j)/1.96;if(s<0||s>1)continue;
     const h=clamp(s),k=1-h*.16,hgt=b.H*h,pulse=.093+.21*(1-s);
     for(let side of [-1,1]){
        const scale=h>.82?.41:k,tint=j===0?0xffe098:j===1?0x6cfee6:0x218e8e;
        let x=(b.w+.52+3.51*(1-h))*scale*.5,z=(b.d+.25+3.82*(1-h))*scale*.5;
        dyn.add(trs(m1,b.x+b.si*z*side,hgt,b.z+b.co*z*side,x*2,pulse,.125,b.rot),tint,7);
        dyn.add(trs(m1,b.x+b.co*x*side,hgt,b.z-b.si*x*side,.125,pulse,z*2,b.rot),tint,7)
     }
   }
 }
}
function packTick(t){
 const g=guard;
 g.rideHold=max(0,(g.rideHold||0)-t);g.novaTime=max(0,g.novaTime-t);g.newTool=max(0,(g.newTool||0)-t);g.healAnim=max(0,(g.healAnim||0)-t);if(!g.healAnim&&!$('healFloat').hidden)$('healFloat').hidden=true;
 if(!handFire&&!fireKey&&!pressing)placeLatch=false;
 for(let j=deliveries.length-1;j>=0;j--){
    const d=deliveries[j];if(d.v===vehicle||d.v.dead||(d.t-=t)<0)deliveries.splice(j,1)
 }
 if(g.trialGuide&&hasNova(g))g.trialGuide=false;
 if(g.slot!==9&&tool!==stockSlots[g.slot]){g.slot=tool===0?0:tool===1?3:tool===3?4:1}
}
