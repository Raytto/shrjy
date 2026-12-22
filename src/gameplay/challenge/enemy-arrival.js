function patrolSpawn(k,idx){
 const c=vehicle||player,a=vehicle?driveCam:player.a;
 for(let i=0;i<12;i++){
    const v=a+[0,.224,-.265][idx]*(i%3===1?.54:1)+(i<3?0:rr(-1.1,1.1));
    const d=idx===0&&i===0?10.28:idx===0?9+rr(0,3):13+rr(1,6);
    const x=c.x+sin(v)*d,z=c.z-cos(v)*d;
    if(x<CDTerrain.left+1||x>CDTerrain.right-1||z<CDTerrain.top+2||z>CDTerrain.bottom-2)continue;
    const h=terrainDeck(x,z);
    if(obAt(x,h+.05,z,.57,1.36)||monsters.some(n=>hypot(n.x-x,n.z-z)<1.88))continue;
    if(i<8&&scanRay(V(c.x,c.y+1.56,c.z),V(x-c.x,h+.63-c.y-1.56,z-c.z).normalize(),d+.2,false).d<d-.41)continue;
    const n=spawnMob(k,x,z);n.y=h;n.timer=2.88;n.focus=idx===0?1:0;
    return
 }
 const n=spawnMob(k);n.timer=3
}
function previewChampion(){
 const g=guard,def=captains[g.wave-1],c=vehicle||player;
 g.phase='alarm';g.rest=g.wave===5?8.8:g.wave<3?4.2:5.54;
 g.seal=g.rest;g.safe=g.rest+.81;g.ward=g.maxWard;plusLife(g,10);
 g.clip=g.gear.cap;g.reload=g.pulse=0;g.queue=[];g.activeChampion=def;
 g.bossPos=championSpot(def,c);
 g.alarm=def[1]+' 即将出现';g.alarmDetail=def[4];g.alarmTime=g.rest;
 for(let s of cargo)if(!s.local)s.moving=true;
 hazards.length=0;
 for(let i=0;i<3;i++)tone(225-g.wave*5,78,.59,.083,'triangle',i*.48);
 syncGuard()
}
// Search in the announced direction first. Score both the footprint and
// the actual sloped view to the creature, rather than a horizontal ray.
function giantSpot(def,c,shape){
 const a=vehicle?driveCam:player.a,king=def[0]==='king';
 const margin=min(19,shape.radius*.83),eye=V(c.x,c.y+1.66,c.z);
 // Compare the sightline to the real frontal target, not a point several
 // storeys behind it. One sampled rest pose serves all candidate directions.
 const aim=GiantArt.pose({id:0,kind:def[0],height:shape.height,walk:0,phase:1}).aim;
 let best=Infinity,spot;
 for(let j=0;j<36;j++){
   const turn=ceil(j*.5)*(j%2?1:-1)*.172,d=shape.entry*(j===0?1:.889+(j%5)*.059);
   const x=c.x+sin(a+turn)*d,z=c.z-cos(a+turn)*d;
   if(x<CDTerrain.left+margin||x>CDTerrain.right-margin||z<CDTerrain.top+margin||z>CDTerrain.bottom-margin)continue;
   const y=terrainDeck(x,z),high=shape.height;
   const v=V(x-sin(a+turn)*aim.z,y+(shape.air||0)+aim.y,z+cos(a+turn)*aim.z).sub(eye),L=v.length();
   const cover=scanRay(eye,v.normalize(),L,false);
   const probe=obAt(x,y+1.12,z,margin,min(high*.77,52));
   const cliff=abs(terrainDeck(x+margin,z)-terrainDeck(x-margin,z))+
         abs(terrainDeck(x,z+margin)-terrainDeck(x,z-margin));
   // A crown visible above a low rise is a viable approach for the king.
   const stop=max(0,L-shape.radius*.24-cover.d)/L;
   const cost=abs(turn)*3.26+(stop>.01?7:0)+stop*(king?21:29)+min(12,cliff*.67)+
      (probe?(probe.type==='rock'||probe.b?.H>high*.57?23:probe.b?9:3):0)+
      min(9,abs(y-c.y)*.133)+(king?0:overWater(x,z)?9:0);
   if(cost<best){best=cost;spot=[x,z]}
   if(cost<1.18)break
 }
 return spot||spawnLocation(def[0],c)
}
function championSpot(def,c){
 const shape=GiantArt.profile(def[0],def[2]);
 if(shape)return giantSpot(def,c,shape);
 const k=def[0],a=vehicle?driveCam:player.a,R=fauna[k][4]*def[2];
 let backup=null,best=1e10;
 for(let i=0;i<22;i++){
   const turn=i*.138*(i%2?1:-1),d=k==='king'?rr(49,61):clamp(16+R*2.92-i*.24,11,36);
   const x=c.x+sin(a+turn)*d,z=c.z-cos(a+turn)*d;
   if(x<CDTerrain.left+2||x>CDTerrain.right-2||z<CDTerrain.top+3||z>CDTerrain.bottom-3)continue;
   const y=terrainDeck(x,z);
   const blocked=obAt(x,y+.11,z,min(2.45,R*.53),2.77);
   const los=scanRay(V(c.x,c.y+1.58,c.z),V(x-c.x,y+R*.66-c.y-1.58,z-c.z).normalize(),d+1,false);
   const cost=(blocked?4:0)+max(0,d-.42-los.d)*.72+abs(turn)+abs(y-c.y)*.1;
   if(cost<best){best=cost;backup=[x,z]}if(!blocked&&los.d>=d-.63&&i<4)break
 }
 return backup||spawnLocation(k,c)
}
function releaseChampion(){
 const g=guard,def=g.activeChampion,c=vehicle||player;
 if(def===Emberwing.def)return Emberwing.spawn(g);
 const [k,name,sz,hp]=def;
 const giant=GiantArt.profile(k,sz),announced=g.bossPos&&hypot(c.x-g.bossPos[0],c.z-g.bossPos[1]);
 if(!announced||announced>max(67,(giant?.entry||0)*1.48)||giant&&announced<giant.radius*1.48)g.bossPos=championSpot(def,c);
 let [x,z]=g.bossPos;
 const n=spawnMob(k,x,z,sz);n.captain=true;n.elite=true;
 n.name=name;n.hp=n.top=round(hp*g.setting.tough*(1+g.loop*.46)*(1+g.loop*.28));
 n.walk=0;n.focus=1;n.spawn=1.12;n.timer=1.37;
 n.y=terrainDeck(x,z)+n.air;
 n.speed*=g.wave<3?.83:.93;TownSound.wind(n,true);
 g.phase='duel';g.boss=n;g.adds=6.31;g.summons=0;g.wake=2.08;
 g.alarm=name;g.alarmDetail=def[4];g.alarmTime=2.05;g.rest=0;
 if(k!=='king'){
    if(!n.flying)g.enemyBreak+=monsterStrike(V(n.x,n.y+1.06,n.z),min(3.6,n.radius+1.22),7);
    ring(V(n.x,n.y+.5,n.z),n.radius*3.9,0xffaa50,.75);
    shaking=.075;sfx('fall')
 }
 syncGuard()
}
const lastHunters=g=>g.phase==='swarm'&&g.engaged&&!g.queue.length&&monsters.length<=2;
function fieldTarget(n,c){
 const g=guard;
 if(lastHunters(g)||g.engaged&&!n.roamer&&blip(n,c)>31){n.quarry=null;n.chaseUntil=0;return c}
 if(n.captain||n.kind==='king'||n.focus===1||g.phase==='infinite'&&n.id%5!==1||blip(n,c)<2.93||n.provoke>g.time||n.id%3===0&&g.engaged)return c;
 if(n.chaseUntil>g.time&&n.quarry&&!n.quarry.dead&&!n.quarry.wall?.dead&&!n.quarry.wall?.falling&&!n.quarry.seated&&!n.quarry.rescuedDown&&!n.quarry.streetDown)return n.quarry;
 n.chaseUntil=g.time+rr(1.83,4.14);
 let best=null,bd=clamp(blip(n,c)*1.44,8,24);
 const consider=(x,scale=1)=>{let d=hypot(x.x-n.x,x.z-n.z)*scale;if(d<bd){bd=d;best=x}};
 for(const p of crowd)if(!p.seated&&!p.rescuedDown&&!p.streetDown&&abs(p.x-n.x)<21&&abs(p.z-n.z)<21)consider(p,1.12);
 for(const v of cars)if(!v.dead&&v!==vehicle&&abs(v.x-n.x)<24&&abs(v.z-n.z)<24)consider(v,.79);
 if(!best||n.id%4===0)region(n.x,n.z,15,o=>{
   if(!o.b||o.y>3.85||o.y+o.h*.5<.78||o.type!=='wall'&&o.type!=='core')return;
   const d=hypot(o.x-n.x,o.z-n.z)*.91;
   if(d<bd){bd=d;best={x:o.x,z:o.z,y:groundAt(o.x,o.z),wall:o}}
 });
 if(best&&n.id%3===1&&g.lastFight>g.time-3.42)best=null;
 n.quarry=best;return best||c
}
