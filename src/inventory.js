// Loadout, city blueprints and loose vehicle keys live only for the current play session.
const plans=[['皇庭国际中心',43.2,39.6,208.15],['软件园 D4',64.8,72.8,20.625],['麻将桌',1.36,1.36,.84]];
const parkedRigs=[],deliveries=[],playerSites=[];
const stockSlots=[0,2,0,1,3,2,2,2,2,0],isPlacing=g=>!!g&&(g.slot===5||g.slot===7||g.slot===8);
const rideName=i=>i>=15?rigs[i-14].name:carNames[i];
const hasNova=g=>g.rushMode||g.crowns>0;
const nova={name:'裂隙重炮',tier:4,k:'nova',crowns:3,color:0xffb52f,reload:1.02,cap:20};
let reserve=null,placeLatch=false;
Object.assign(items,{firstAid:['随身急救包',0xff6e78,'✚'],planV:['载具钥匙',0x84caff,'♦']});
function clearPack(){
 OrbTeam.reset();
 Secrets.clear();
 parkedRigs.length=deliveries.length=playerSites.length=0;
 reserve=null;placeLatch=false;
 if($('belt')){$('healFloat').hidden=true;$('belt').dataset.sig='';$('belt').innerHTML='';$('learn').hidden=$('switchGuide').hidden=true}
 if(typeof clearActivities==='function')clearActivities()
}
function startPack(g){
 Object.assign(g,{stock:Array(18).fill(0),firstAid:2,stockPick:16,rot:0,trial:nova.cap,
  novaTime:0,trialGuide:false,switchGuide:false,slot:0,orbMode:true,placeHint:'',newsTime:0,placements:0,bagTab:0,paid:[],fireCount:0});
 // The jeep is reusable. Supercar and aircraft keys are consumed on placement.
 g.rideRanks=Array(18).fill(0);g.rideRanks[4]=1;
 for(const id of [6,16,17])g.stock[id]=g.rideRanks[id]=1;
 g.packCells=Array(40).fill(null);
 g.packCells.splice(0,12,'path-pulse','slot-2','slot-4','slot-1','slot-5','car-4','car-6','car-16','car-17',null,'slot-3','slot-6');
 g.packCells[19]='pact';
 g.packCells[12]='plan-1';g.planPick=0;g.mahjong=0;
 g.packOrder=0;g.packNoticed=new Set(g.packCells.filter(Boolean));
 Secrets.start(g);
 if(g.free)return;
 const stash=(x,z,k,i)=>{
   let p=dropAt({x,z,y:0},k,i);
   p.x=x;p.z=z;p.y=terrainDeck(x,z)+.61;p.local=true
 };
 // Loose souvenirs are picked up on contact only, even during intermissions.
 stash(-62.1,162.6,'firstAid',1);stash(-74.85,117.4,'planV',7);
 stash(-9.14,coast-6.31,'planV',15);stash(6.4,coast-5.2,'firstAid',1);
 for(let i=1;i<districts.length;i++){
   const d=districts[i],a=i*2.419;
   if(d.eastCourt||!Number.isFinite(d.a)||!Number.isFinite(d.b))continue;
   for(let j=0;j<8;j++){
     const x=d.a+sin(a+j)*5.8,z=d.b+cos(a+j)*5.8;
     if(overWater(x,z)||obAt(x,terrainDeck(x,z)+.18,z,.44,1.7))continue;
     if(i%3)stash(x,z,'firstAid',1);else stash(x,z,'planV',[5,6,7,8,9,12,13,14][(i/3-1)%8]);break
   }
 }
 if(typeof startActivities==='function')startActivities(g)
}
function randomRide(g){
 let options=[5,7,8,9,12,13,14];
 if(g.done>0)options.push(6,15);
 if(g.done>1)options.push(10,11);
 if(g.done>2)options.push(16);if(g.done>3)options.push(17);
 return options[floor(nextRoll()*options.length)]
}
function creditRide(g,id){
 if(id<5||id>17)return;
 g.stock[id]++;g.rideRanks[id]||=1;
 // An incoming key must never change the blueprint already under the reticle.
 if(g.slot!==8&&!g.stock[g.stockPick])g.stockPick=id
}
function collectBlueprint(p){
 const g=guard,i=p.val;
 if(p.k==='firstAid'){
   if(g.firstAid>=9){const n=plusLife(g,13,'急救包');if(!n)g.ward=min(g.maxWard,g.ward+9);return n?'恢复 '+n+' 生命':'急救包已满 · 额外补盾'}
   g.firstAid++;return '随身急救包 +1　·　'+Pack.shortcut(g,'slot-6','使用')
 }
 creditRide(g,i);return rideName(i)+' +1　·　'+Pack.shortcut(g,'car-'+i,'放置')
}
function portableAid(g){
 if(g.hp<=0)return;
 if(g.firstAid<=0&&!g.rushMode){toast('急救包用完了 · 路边和怪物会掉落');return}
 if(g.hp>=g.maxHP&&g.ward>=g.maxWard){toast('生命和护盾已满 · 急救包已保留',1.46);return}
 const n=plusLife(g,32,'急救包'),shield=min(g.maxWard-g.ward,12);
 g.ward+=shield;g.safe=max(g.safe,.56);if(!g.rushMode)g.firstAid--;
 g.pickup=(n?'生命 +'+n+(shield?'　':''):'')+(shield?'护盾 +'+round(shield):'');
 g.pickFor=1.76;g.bloom=.23;sfx('chime',.79);syncUI();
 const icon=$('belt').children[g.packCells.indexOf('slot-6')];if(icon?.animate)icon.animate([{transform:'translateY(-5px)',filter:'brightness(2)'},{transform:'none'}],{duration:385})
}
function beltPick(k,quiet=false){
 const g=guard;if(!g||paused||gate||director)return;
 if(typeof courtHint==='function'&&shootout){shootout=null;cool=.166;handFire=fireKey=false}
 if(k===9){openBag();return}
 if(k===5&&g.planPick===2&&!g.mahjong)g.planPick=0;
 if(freeCursor&&!touchUI)playMouse();
 if(k===6){portableAid(g);return}
 if(vehicle&&k!==0&&k!==2){toast(touchUI?'请先下车，再使用工具':'先按 F 下车，再使用工具');return}
 if(k===2&&!hasNova(g)&&g.trial<1){
    g.trialGuide=g.phase==='ready';
    if(playing(g))toast('重炮子弹用完了。击败蛛后，拾取金箱就能解锁无限重炮。',3);
    syncBelt(g);return
 }
 if(k===8&&g.stock[g.stockPick]<1&&!g.rushMode){
    let next=g.stock.findIndex(q=>q>0);
    if(next<0){openBag(2);return}g.stockPick=next
 }
 if(k===4)g.orbMode=!(g.slot===4&&!quiet&&OrbTeam.selection<0&&g.orbMode);
 OrbTeam.base();
 if(!quiet&&k===0)g.switchGuide=false;
 g.slot=k;tool=stockSlots[k];g.placeHint='';lifting=.87;cool=min(cool,.21);tipTime=now+4;
 if(!quiet){sfx('click');g.newTool=.96}
 syncUI()
}
function wheelPick(dir){Pack.wheel(dir)}
function novaFire(x,y){
 const g=guard;
 if(g.novaTime>0||cool>0||gate||paused)return;
 if(!hasNova(g)&&g.trial<=0){
   if(!g.switchGuide){g.switchGuide=true;syncBelt(g)}
   return
 }
 let dir=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(camera.position).normalize();
 const o=camera.position,weight=5.2,{wall,hits}=gameCast(o,dir,243,weight,.21);
 const m=hits[0];
 let shot=m?{p:m.p,o:m.n,d:m.d}:wall;
 if(!m&&shot.p.y<max(.21,pool)){
    const surface=waterContact(o,dir,shot.d,weight);
    if(surface)shot=surface
 }
 const target=shot.p;
 const origin=V(.32,-.27,.15).unproject(camera).sub(o).normalize().multiplyScalar(.79).add(o);
 if(vehicle&&!modeCam)origin.set(vehicle.x,vehicle.y+1.39,vehicle.z).addScaledVector(dir,1.38);
 const time=clamp(shot.d/109,.057,.78);
 if(!shot.o||!inPlaySpace(target))fadeCast(origin,target,nova.color,weight,shot.d,time);
 else flying.push({origin,p:target,t:time,travel:time,span:shot.d,weight,kind:0,nova:true,hit:shot.o,force:g.rushMode?12.5:8.22+max(0,novaRank(g)-4)*.33,damage:novaPower(g)*(g.buff>0?1.45:1)});
 sfx('pulse');tone(133,41,.36,.19,'sine');kick=.97;cool=g.novaTime=g.rushMode?.32:.79/g.rate;g.flash=.12;g.shots++;StreetRelations.report(g,true);
 if(!hasNova(g)){
   g.trial--;
   if(g.trial===0){
      // Keep the last choice equipped until the player actually switches.
      g.trialGuide=g.phase==='ready';
      g.switchGuide=true;
      if(!touchUI)leaveLook(false);
      clearButtons();fireKey=false;pressing=null;syncBelt(g);toolReadout(g)
   }
 }
}
function novaImpact(a){
 const p=a.p,r=a.force,b=a.hit?.b,n=stats.broken;
 if(!StreetDamage.direct(a))detonate(p,r,14.3,false,a.hit);
 if(b&&!b.fall&&b.active>0&&max(b.w,b.d)<=26){
    const l=clamp(floor(p.y/b.step),0,b.active-1);
    if(b.counts[l]){b.hit[l]=1.24;testSupport(b,p)}
 }
 blastAt(p,a.damage,r*1.16,nova.color,'nova');
 for(let j=0;j<3;j++)ring(V(p.x,p.y+j*.44,p.z),r*(1.5+j*.53),j===1?0xdcf6ff:0xffcf92,.22+.094*j);
 if(stats.broken>n){floatLabel({x:p.x,z:p.z,y:p.y+1.31},'破坏 ×'+(stats.broken-n),'#ffd16b',1.14,true)}
}
function magKey(){
 const g=guard;if(isPlacing(g)){g.rot=(g.rot+1)%4;sfx('click');if(touchUI)toast('已旋转 90° · 点准星放置',.87);return}
 if(g.slot===0)refill();else if(g.slot===1){toast(touchUI?'点按搭建 · 拆除键移除':'木方块 · 左键搭建，右键拆除',1.66)}
}
function rideFoot(id){
 if(id<15)return [Motor.spec[id].w+.25,Motor.spec[id].d+.29,Motor.spec[id].h];
 return [[2.82,5.71,1.91],[4.31,9.34,3.14],[8.11,8.42,2.37]][id-15]
}
function sizeOf(g){
 if(g.slot===5){let id=g.planPick||0;return {id,kind:id===2?'table':'plan',w:plans[id][1],d:plans[id][2],h:plans[id][3],name:plans[id][0]}}
 let id=g.slot===7?4:g.stockPick,[w,d,h]=rideFoot(id);return {id,kind:'ride',w,d,h,name:rideName(id)}
}
function foundationHeight(x,z){
 const h=terrainDeck(x,z);
 // Retain urban excavation below grade. A new building spans it with destructible footings.
 return h<0&&x>=west&&z<coast&&!overWater(x,z)&&!portalSlot(x,z)?0:h
}
// Only independent street furniture can give way to a tower. Shared wall, deck
// and station pieces keep their support graphs even if they carry foliage.
const planProps=new Set(['tree','shrub','hedge','bench','lamp','pathLight','bin','bollard']);
function clearsForPlan(o){
 if(o.b||o.terrain||o.deck||o.falling||o.footRails)return false;
 if(o.type==='pole')return !o.streetTag||o.streetTag.kind==='lamp';
 if(o.type==='trim')return o.h<=1.7&&o.draw.some(r=>r.t===52);
 return planProps.has(o.type)
}
// A river, the estuary, the dam and a freshly opened bank cut need not
// share a height. Check the floor under the reticle and refine its crossing.
function waterContact(origin,dir,limit,weight=0){
 if(dir.y>=-.00001&&!weight)return null;
 const p=V();
 const point=d=>{
   p.copy(origin).addScaledVector(dir,d);p.y-=fallFX(d,weight);
   return p
 };
 let hi=limit,lo=0;
 for(const guess of [0,canal.h,origin.z<DZ+120?pool:bayFlow.h]){
    if(origin.y<=guess||point(limit).y>guess)continue;
    let level=guess;
    for(let pass=0;pass<3;pass++){
       if(origin.y<=level||point(limit).y>level)break;
       if(weight){
          lo=0;hi=limit;
          for(let j=0;j<15;j++){
             const d=(lo+hi)*.5;
             if(point(d).y>level)lo=d;else hi=d
          }
       }else hi=(level-origin.y)/dir.y;
       if(!(hi>.045&&hi<limit)||!inPlaySpace(point(hi)))break;
       const wet=currentAt(p.x,p.z);
       if(!overWater(p.x,p.z)&&wet.h<.022)break;
       if(abs(wet.h-level)<.025){p.y=wet.h;return {o:{type:'water'},d:hi,p,n:V(0,1,0)}}
       level=wet.h
    }
 }
 return null
}
function placementRay(g){
 const origin=camera.position,dir=camera.getWorldDirection(V());
 if(g.slot===5&&g.planPick===1&&dir.y<-.0001&&origin.y>0){
    const d=-origin.y/dir.y;
    if(d<camera.far)return {d,o:{type:'pave'},p:origin.clone().addScaledVector(dir,d)}
 }
 const ray=scanRay(origin,dir,camera.far,false,true,g.slot===5&&!g.planPick?clearsForPlan:null);
 return waterContact(origin,dir,ray.d)||ray
}
function emptySlot(x,z,def,theta,loose=false){
 const {id,w,d,h,kind}=def,build=kind==='plan',boat=!build&&id===15;
 const sa=abs(sin(theta)),ca=abs(cos(theta)),hw=.5*(ca*w+sa*d)+(build?.39:.08),hd=.5*(sa*w+ca*d)+(build?.39:.08);
 const y=build?foundationHeight(x,z):terrainDeck(x,z);
 const res={...def,x,y,z,theta,hw,hd,err:''};
 if(build&&id===1)return NewLots.reserve(res);
 // The lobby extends beyond the clock tower's east face. Reserve the stepped forecourt as well.
 if(build){
    const cx=x+cos(theta)*5.29,cz=z-sin(theta)*5.29;
    const halfX=ca*29.83+sa*22.27,halfZ=ca*22.27+sa*29.83;
    if(cx-halfX<worldLeft||cx+halfX>east||cz-halfZ<north||cz+halfZ>south||abs(y)>.25||overWater(x,z)){res.err='需要平整的陆地';return res}
    const clear=(X,Z,R=0)=>{
      const dx=X-x,dz=Z-z,u=dx*cos(theta)-dz*sin(theta),v=dx*sin(theta)+dz*cos(theta);
      return abs(u)<24.51+R&&abs(v)<22.22+R||u>=22.12&&u<34.41+R&&abs(v)<10.1+R
    };
    if(clear(player.x,player.z,.63)&&player.y<h+.46){res.err='离自己太近';return res}
    for(let u of [-23.7,-12,0,12,23.7,33.81])for(let v of (u>25?[-9.2,0,9.2]:[-21.67,0,21.67])){
       const X=x+u*cos(theta)+v*sin(theta),Z=z-u*sin(theta)+v*cos(theta);
       if(abs(foundationHeight(X,Z)-y)>.22||overWater(X,Z)){res.err='地面不够平整';return res}
    }
    // Use the two rectangles shown in the preview, without the safety margin
    // used for buildings. A prop beside the entrance belongs to the street.
    const co=cos(theta),si=sin(theta);
    function overlaps(o){
       const u=(o.x-x)*co-(o.z-z)*si,v=(o.x-x)*si+(o.z-z)*co;
       const U=(o.w*ca+o.d*sa)*.5,D=(o.w*sa+o.d*ca)*.5;
       // Reject corners of an angled flower bed's bounding box that contain
       // no actual bed. Trunks and multi-piece props use their collision box.
       const hit=(mid,a,b)=>{
          if(abs(u-mid)>=a+U||abs(v)>=b+D)return false;
          const m=o.draw[0]?.m.elements;
          if(!m||abs(m[12]-o.x)+abs(m[14]-o.z)>.03||
             abs(o.w-abs(m[0])-abs(m[8]))+abs(o.d-abs(m[2])-abs(m[10]))>.15)return true;
          const w=hypot(m[0],m[2]),d=hypot(m[8],m[10]);
          if(w<.01||d<.01)return true;
          const c=(co*m[0]-si*m[2])/w,s=(si*m[0]+co*m[2])/w;
          return abs((u-mid)*c+v*s)<w*.5+a*abs(c)+b*abs(s)&&
             abs(v*c-(u-mid)*s)<d*.5+a*abs(s)+b*abs(c)
       };
       return hit(0,23.2,21.12)||hit(28.5,5.3,9.37)
    }
    res.remove=[];
    region(cx,cz,30.8,o=>{
      if(res.err||o.dead||o.type==='pave'||o.deck&&o.top<=y+.29||o.y-o.h*.5>h+.4)return;
      if(clearsForPlan(o)){
         if(o.y+o.h*.5>y+.04&&overlaps(o))res.remove.push(o);
         return
      }
      if(!o.solid||o.y+o.h*.5<=y+.29)return;
      if(abs(o.x-x)<hw+1.87+o.w*.5&&abs(o.z-z)<hd+1.87+o.d*.5||o.y<4.3&&clear(o.x,o.z,min(3.81,max(o.w,o.d)*.5)))res.err='已有建筑或设施'
    });
    if(res.err)return res;
    for(let c of cascades)if(clear(c.b.x,c.b.z,.5*max(c.b.w,c.b.d))){res.err='请等倒塌结束';return res}
    for(let a of [cars,parkedRigs,crowd,monsters])for(let c of a){
       if(c.dead||c.seated||abs(c.y-y)>h+1.06||!clear(c.x,c.z,c.type==='car'?c.def.d*.5:c.rig?3.58:c.radius||.39))continue;
       res.err=a===crowd?'有行人经过':a===monsters?'有怪物经过':'有车辆占用';return res
    }
    return res
 }
 if(x-hw<worldLeft||x+hw>east||z-hd<north||z+hd>south)res.err='靠地图边缘太近';
 else if(build&&(abs(y)>.25||overWater(x,z)))res.err='需要平整的陆地';
 else if(boat&&!overWater(x,z)&&currentAt(x,z).h<.24)res.err='快艇需要水面';
 else if((abs(player.x-x)<hw+.37&&abs(player.z-z)<hd+.37&&player.y<y+h)&&!loose)res.err='离自己太近';
 else if(!build&&!loose&&id===16&&player.y<y+h+1&&hypot(player.x-x,player.z-z)<6.55)res.err='给机尾留出空间';
 if(res.err)return res;
 for(const a of [-.97,0,.97])for(const b of [-.97,0,.97]){
    const X=x+hw*a,Z=z+hd*b;
    if(abs(terrainDeck(X,Z)-y)>(build?.22:1.1)||build&&overWater(X,Z)){res.err='地面不够平整';return res}
 }
 region(x,z,max(hw,hd)+.62,o=>{
    if(res.err||!o.solid||o.dead||o.type==='pave'||o.deck&&o.top<=y+.34||o.y+o.h*.5<=y+.29||o.y-o.h*.5>y+h)return;
    if(abs(o.x-x)<hw+o.w*.5&&abs(o.z-z)<hd+o.d*.5)res.err='已有建筑或树木'
 });
 if(res.err)return res;
 for(let a of [cars,parkedRigs,crowd])for(let c of a){
    if(c.dead||c.seated||abs(c.y-y)>h+1.06)continue;
    let e=c.type==='car'?1.79:c.rig?2.4:.39;
    if(abs(c.x-x)<hw+e&&abs(c.z-z)<hd+e){res.err=a===crowd?'有行人经过':'有车辆占用';return res}
 }
 return res
}
function placeSpot(g,r){
 const def=sizeOf(g),build=def.kind==='plan';
 if(def.kind==='table')return Angling.placement(g,r,def);
 const theta=build?g.rot*HPI:player.a+g.rot*HPI;
 const {x,y,z}=r.p,o=r.o;
 // Never drop a distant or obstructed target onto the ground at the player's feet.
 if(!o||!o.terrain&&!o.deck&&o.type!=='pave'&&o.type!=='water'&&y>terrainDeck(x,z)+.34)
    return {...def,x,y,z,theta,hidden:true,err:def.id===15?'准星对准水面':'准星对准地面'};
 return emptySlot(x,z,def,theta)
}
function previewBuild(r){
 const g=guard,a=placeSpot(g,r);
 const {x,y,z,w,d,h,theta,err}=a;
 if(a.hidden){previewGhost.scale.setScalar(.00001);g.placeHint=err;return}
 previewGhost.position.set(x,y+h/2+.06,z);previewGhost.rotation.y=a.kind!=='ride'?theta:-theta;previewGhost.scale.set(w/1.52,h/1.52,d/1.52);
 previewGhost.material.color.setHex(err?0xff5c42:0x4bffd7);
 const d4=a.kind==='plan'&&a.id===1;
 const label=a.remove?.length?'移除 '+a.remove.length+' 处街景':r.d>90?round(r.d)+' 米':a.name;
 g.placeHint=err?err+(a.kind==='plan'?' · 背包有滨河空地':' · 换块空地'):(d4?'D4 · 含 B1'+(a.remove?.length?' · 将清场':''):label)+' · '+(touchUI?'点准星放置':'左键放置　R 旋转');
 if(a.kind==='plan'){
    const color=err?0xff6e5c:0x54ffda,c=cos(theta),s=sin(theta);
    const bar=(u,t,v,W,H,D)=>dyn.add(trs(m1,x+u*c+v*s,y+t,z-u*s+v*c,W,H,D,theta),color,7);
    if(d4)NewLots.ghost(bar);
   else{
   for(let i of [-1,1]){
       bar(0,.154,i*21.12,46.6,.152,.23);bar(i*23.2,.14,0,.21,.158,42.33);
       bar(28.48,.152,i*9.37,10.64,.103,.236);
       bar(0,6.35,i*20.11,43.87,.179,.197);bar(i*21.87,6.35,0,.176,.194,40.28);
       for(let j of [-1,1]){
          bar(i*21.88,12.71,j*20.14,.259,25.4,.259);
          bar(i*20.01,169.31,j*18.4,.41,11.96,.41);
          bar(i*6.21,187,j*6.21,.31,24,.31);
       }
    }
    bar(33.8,.146,0,.21,.173,18.84);
    for(let i=-1;i<=1;i++)bar(31.9-i*1.5,.52,i*1.05,1.9,.187,.37);
   bar(0,201.06,0,.46,14.62,.46);
   }
 }else if(a.kind==='table'){
   Angling.ghost(a)
 }else{
    // Give a square or distant vehicle preview an unambiguous nose direction.
    const c=cos(theta),s=sin(theta),col=err?0xff6244:0x49efcf;
    for(let i of [-1,1]){
       const u=w*.155*i,v=d*.289;
       dyn.add(trs(m1,x+u*c+v*s,y+.16,z+u*s-v*c,w*.46,.135,w*.087,-theta-i*.776),col,7)
    }
 }
 for(let i of [-1,1])for(let j of [-1,1]){
   const col=err?0xff6244:0x49efcf;
   const ax=previewGhost.rotation.y,X=x+i*w*.5*cos(ax)+j*d*.5*sin(ax),Z=z+j*d*.5*cos(ax)-i*w*.5*sin(ax);
   dyn.add(trs(m1,X,y+.32,Z,.092,.64,.092),col,7)
 }
}
// Allocate city storage only when a player actually runs out of reusable slots.
function roomForBuild(n,batch=stat){
  const need=batch.size+n-(batch.returned?.length||0);
  if(need<=batch.cap)return true;
  const ceiling=batch!==stat?128000:budget.limit<=1||budget.tier===0?650000:budget.tier<=2?756000:967000;
  if(need>ceiling)return false;
  const next=min(ceiling,ceil((need+7200)/32000)*32000);
  function grow(src,n,fill=0){
    let dest=new src.constructor(n*next);if(fill)dest.fill(fill);dest.set(src);return dest
  }
  // Never replace indirect render buffers. They remain paged by distance.
  const storage=grow(batch.storage,16),paint=grow(batch.paint,3);
  const a=new T.InstancedBufferAttribute(grow(batch.a.array,4),4);
  Object.assign(batch,{storage,paint,a,map:grow(batch.map,1,-1),plot:grow(batch.plot,1),culled:grow(batch.culled,1),epoch:grow(batch.epoch,1),gids:grow(batch.gids,1),cap:next,changed:true});return true
}
// Return only fully collapsed player lots. The dam and intact partial floors retain their exact instance IDs.
function freeParkSpace(){
 const gone=new Set(playerSites.filter(b=>b.placed&&!b.fall&&b.active===0&&b.all.every(o=>o.dead)));
 if(!gone.size)return 0;
 const prune=(a,match)=>{
    let j=0;for(let i=0;i<a.length;i++)if(!match(a[i]))a[j++]=a[i];a.length=j
 };
 const own=o=>o.b&&gone.has(o.b);
 if(typeof D4Access!=='undefined'){
   prune(D4Access.lots,b=>gone.has(b));D4Access.sync();
   for(const a of [parkStops,parkEstate.spinners,parkEstate.sliders])prune(a,o=>gone.has(o.b||o.o?.b))
 }
 for(const b of gone){
   for(const p of b.all)for(const r of p.draw)if((r.B===stat||r.B===pillars||r.B===greens)&&r.k>=0){r.B.epoch[r.k]++;(r.B.returned??=[]).push(r.k);r.k=-1}
 }
 for(const a of [playerSites,houses,parcels,indoorList])prune(a,b=>gone.has(b));
 prune(parts,own);prune(placards,q=>own(q[0]));prune(waterSteps,q=>own(q.o));
 for(const [key,a] of grid){prune(a,own);if(!a.length)grid.delete(key)}
 if(typeof parkLifts!=='undefined'){
   prune(parkLifts,own);
   for(const [key,a] of parkLiftCells){prune(a,own);if(!a.length)parkLiftCells.delete(key)}
 }
 stat.changed=true;
 return gone.size
}
function buildSite(a){
 const {x,z,w,d,h,theta}=a,needed=25400;
 if(playerSites.some(b=>!b.active&&!b.fall))freeParkSpace();
 if(a.id===1)return NewLots.create(a);
 const lo=stat.mesh.count,first=parts.length;
 if(!roomForBuild(needed)){toast('本区建筑过多 · 拆除旧楼可继续建造');return false}
 const b=royalTower(x,z,w,d,h,theta);
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
   const u=i*4.11,v=j*3.77,X=x+u*b.co+v*b.si,Z=z-u*b.si+v*b.co;
   const bot=groundAt(X,Z,.01);
   if(bot<-.21&&bot>=Peak.floorY-.13)blockAt(b,0,'foot',u,bot*.5-.014,v,3.97,-bot,3.64,0x777b7e,48)
 }
 b.raised=sim;
 b.placed=true;playerSites.push(b);if(b.kind==='royal')indoorList.push(b);if(typeof noticeBuild==='function')noticeBuild(first,lo);
 // No changes to the street on preview, rejection or capacity failure.
 for(const o of a.remove||[])if(!o.dead)setHidden(o);
 stats.placed++;shadowDirty=reflectDirty=bedDirty=true;return true
}
function parkAt(a,origin='world'){
 const {id,x,y,z,theta}=a;
 let c;
 if(id<15){
   c=addCar(x,z,theta,Motor.spec[id].color,id,false,false);c.y=y;c.stop=0;c.siren=false
 }else{
   let i=id-14,hp=rigs[i].hull;
   c={type:'rig',support:i,rig:true,x,y:y+(i===1?.02:i===2?.64:.4),z,a:theta,sp:0,turn:0,roll:0,pitch:0,vx:0,vy:0,vz:0,slip:0,door:0,bot:false,drive:0,step:0,trip:0,shot:1.3,dmg:0,light:0,locked:0,hull:hp,hullMax:hp,park:true};
   parkedRigs.push(c)
 }
 c.invOrigin=origin;c.ticket=id;
 if(guard&&typeof applyRideRank==='function')applyRideRank(c,id);
 return c
}
function nearDelivery(id,source='won',offset=0){
 const c=vehicle||player,[w,d,h]=rideFoot(id);
 const dir=(vehicle?driveCam:player.a)+offset;
 for(let j=0;j<46;j++){
   let a=dir+j*2.4,r=6.05+.53*max(w,d)+.31*j;
   let p=emptySlot(c.x+sin(a)*r,c.z-cos(a)*r,{id,w,d,h,kind:'ride'},dir,true);
   if(!p.err){
      const v=parkAt(p,source);deliveries.push({v,t:35,source});
      ring(V(p.x,p.y+1,p.z),6.1,0x69ffdd,.86);
      return v
   }
 }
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
function toggleRampage(){
 const g=guard;
 if(!g||g.ended||!['','pack','pause'].includes(gate))return;
 if(vehicle?.rig)returnRig();else if(vehicle)board();
 let pool=[monsters,hazards,cargo,podShots,rays,labels,flying,deliveries,vortices];
 if(!g.rushMode){
   reserve={g,tool,scene:pool.map(a=>a.splice(0)),pos:{x:player.x,y:player.y,z:player.z,a:player.a,p:player.p},run:race};
   race=null;
   const p=guard={...g,phase:'ready',done:5,crowns:5,wave:5,dragonWave:false,rushMode:true,free:false,stage:0,level:25,hp:999,maxHP:999,ward:999,maxWard:999,boss:null,bossPos:null,activeChampion:null,buff:0,aid:-1,front:-1,
    rides:[true,true,true,true],ready:[0,0,0,0],trips:[0,0,0,0],earned:[],found:{},kinds:{},history:[],waveLog:[],queue:[],cleared:[],stock:Array(18).fill(1),firstAid:5,stockPick:16,trialGuide:false,novaTime:0,
    unlocked:Object.fromEntries(Object.entries(arsenal).map(([k,v])=>[k,v.hi])),novaLevel:10,nextRide:4,gem:false,tripCD:0,rest:0,alarmTime:0,xp:0,options:[],ended:'',rare:false,wonCycle:false,
    shots:0,kills:0,lastTarget:null,pickFor:0,tag:0,levelTime:0,power:max(1.32,g.power),rate:1.24,mag:max(g.mag,1.62),crit:.29,safe:0,hurt:0};
   p.packCells=g.packCells.slice();p.packNoticed=new Set(g.packNoticed);p.rideRanks=Array(18).fill(5);
   equip('shell');p.slot=2;
   nearDelivery(11,'cheat',0);nearDelivery(16,'cheat',1.69);nearDelivery(17,'cheat',-1.62);
   $('hud').classList.remove('cruising');
   if(gate)closeSheet(true);
   p.tipLeft=4.6;p.lastSupport='顶级装备与无限载具已加入背包'+(touchUI?'':' · I 查看');toast(touchUI?'火力全开 · 暂停后可返回原进度':'火力全开 · F2 返回原进度',3.43)
 }else{
   if(!reserve)return;
   for(let a of [cars,parkedRigs])for(let j=a.length-1;j>=0;j--)if(a[j].invOrigin==='cheat')a.splice(j,1);
   const q=reserve;guard=q.g;tool=q.tool;race=q.run;
   for(let i=0;i<pool.length;i++){pool[i].length=0;pool[i].push(...q.scene[i])}
   Object.assign(player,q.pos,{vx:0,vy:0,vz:0,fly:false});
   if(obAt(player.x,player.y+.09,player.z)){const [x,z]=clearSpot(player.x,player.z);player.x=x;player.z=z;player.y=terrainDeck(x,z)}
   guard.safe=max(guard.safe,2.97);reserve=null;
   $('hud').classList.toggle('cruising',guard.free);
   if(gate)closeSheet(true);toast('已恢复原有装备与挑战 · 街区变化保留',3.18)
 }
 put('modeButton',guard.rushMode?'火力全开':guard.free?'环湾':'街区');
 cool=0;shaking=0;restorePerspective(null);syncUI();viewCamera(.05);
 if(typeof musicCue==='function')musicCue(playing(guard)?'raid':'street')
}

