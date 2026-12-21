// Each assigned team of synthetic contestants has a single simulator. Their
// last accepted positions also go to the other peers, including the next owner.
 const assigned=new Map();
 let steerAt=0,stepNumber=0,ring=null;
 function plan(m){
   ring=m.circle;
   const fresh=new Set();
   for(const [slot,epoch,x,y,z,gun,loot] of m.list){
     fresh.add(slot);
     let o=assigned.get(slot);
     if(!o||o.epoch!==epoch||hypot(x-o.x,z-o.z)>3.2){
       o={x,y,z,epoch,a:0,side:(slot&1?1:-1),stuck:0};assigned.set(slot,o)
     }
     Object.assign(o,{gun,loot,until:performance.now()+1250})
   }
   for(const s of assigned.keys())if(!fresh.has(s))assigned.delete(s)
 }
 function simulateRivals(){
   const now=performance.now();
   if(!assigned.size||!Online.connected||document.hidden||now<steerAt||!ring)return;
   const dt=clamp((now-steerAt+150)/1000,.05,.28);steerAt=now+150;
   const list=[],others=[Online.me,...Online.peers.values()];
   const r=v=>round(v*100)/100;
   for(const [slot,o] of assigned){
     if(now>=o.until||!Online.bySlot.get(slot)?.hp){assigned.delete(slot);continue}
     const [cx,cz,radius]=ring,dist=hypot(o.x-cx,o.z-cz),urgent=dist>radius*.86;
     let target=null,range=o.gun?59:17;
     for(const q of others){
       if(q.slot===slot||!q.hp||abs(q.y-o.y)>5||ArenaFlight.passenger(q.slot))continue;
       const d=hypot(q.x-o.x,q.z-o.z);
       if(d<range){target=q;range=d}
     }
     const seek=o.loot&&!urgent&&(!target||range>10);
     const turn=slot*1.777+floor(Online.serverNow/9000)*.86;
     const wander=min(radius*.56,(slot%8)*9+12);
     const aim=seek?{x:o.loot[0],z:o.loot[2]}:target&&!urgent?target:{x:cx+sin(turn)*wander,z:cz+cos(turn)*wander};
     const d=hypot(aim.x-o.x,aim.z-o.z);
     o.a=atan2(aim.x-o.x,o.z-aim.z);
     let attack=-1;
     if(target&&(range<(o.gun?53:2.9))){
       const v=V(target.x-o.x,target.y-o.y,target.z-o.z);
       if(v.length()>.02){
         const ray=scanRay(V(o.x,o.y+1.2,o.z),v.normalize(),range,false);
         if(!ray.o||ray.d>range-.76)attack=target.slot
       }
     }
     const atLoot=seek&&d<1.7&&abs(o.y-o.loot[1])<1.5;
     if(!atLoot&&d>.9&&(urgent||attack<0||range>(o.gun?12:2))){
       const step=min(d,dt*(urgent?5.36:4.07)),local=hypot(o.x-player.x,o.z-player.z)<235;
       let advanced=false;
       for(const a of [0,.57,-.55,1.21,-1.24,1.69,-1.81,2.41]){
         const h=o.a+a*o.side,x=o.x+sin(h)*step,z=o.z-cos(h)*step;
         const floorY=floorAt(x,o.y+.72,z,.3);
         if(!Number.isFinite(floorY)||floorY< -1.6||abs(floorY-o.y)>1.07||obAt(x,floorY+.13,z,.29,1.55))continue;
         o.x=x;o.z=z;o.y=floorY;advanced=true;
         if(!local)break;
         if(a)o.side*=Math.sign(a);break
       }
       if(!advanced)o.side*=-1
     }
     list.push([slot,o.epoch,r(o.x),r(o.y),r(o.z),r(o.a),attack,atLoot?o.loot[3]:null])
   }
   if(list.length)Online.send({t:'arena.bots',n:++stepNumber,list})
 }
