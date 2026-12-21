 const sites=new Map();
 const ids=[120,121,122,137];
 const branches=['CapitaMall Jinniu','CapitaMall Xinnan','Chengdu MixC','Ito-Yokado Shuangnan'];
 const labels={run:['跑步机','Treadmill'],curl:['哑铃弯举','Dumbbell curl'],press:['卧推','Bench press'],squat:['深蹲','Squat']};
 function station(site,machine,u,v,rise=0){
   const [x,z]=site.point(u,v),[tx,tz]=site.point(u,v+.24);
   site.stations.push({kind:'gym',gym:true,machine,x:tx,z:tz,y:site.ground+1.31,
     get title(){return words(...labels[machine])},get verb(){return words('训练','Train')},
     u,v,a:site.angle,reach:2.55,base:site.ground+rise,o:{x,z,get dead(){return !site.live()}}})
 }
 function mount(extra){
   for(const site of sites.values()){
     const {point,ground,name,live,angle,zone}=site;
     const place=extra(1850+ids.indexOf(zone),'gym','跃动健身房 · '+name,'跃动健身房',...point(0,-1.6),...point(0,3.1),
       '一楼 · 走近器械，连点发力',live,ground);
     const english='Pulse Gym · '+branches[ids.indexOf(zone)];
     const title=place.name,short=place.short,hint=place.hint;
     Object.defineProperties(place,{
       name:{get:()=>words(title,english)},short:{get:()=>words(short,'Pulse Gym')},
       hint:{get:()=>words(hint,'Ground floor · Approach a station and tap repeatedly')}
     });
     place.aliases=[title,'健身房','跑步机','哑铃','卧推','深蹲',name,english,'treadmill','dumbbell','bench press','squat'];
     place.cityLandmark=true;place.feet=ground+.04;place.yaw=angle;place.pitch=.065;
     place.shot=[...point(.66,6.4),ground+2.1,...point(0,-5),ground+1.86,59]
   }
 }
 function begin(p){
   if(!guard||guard.ended||vehicle||player.stool||player.swim||player.fly||gate||paused||race||shootout||Online.arena||!liveStop(p)||near()!==p)return;
   // Touch resumption from a disconnected desktop controller can leave
   // an inactive cursor flag behind. Clear it with the regular look API.
   if(touchUI&&freeCursor&&!hudPause)leaveLook(false);
   const o=player;
   const q=o.stool={p,x:p.o.x,z:p.o.z,back:[o.x,o.z,o.y],yaw:p.a,look:[o.a,o.p]};
   Leisure.settle(q,'gym',p.base,PI-p.a);
   drill(q);
   Object.assign(o,{x:q.x,z:q.z,y:q.base,a:q.yaw,p:-.09,vy:0,vx:0,vz:0,speed:0,ground:true,step:0});
   sfx('click');viewCamera(.025)
 }
 function near(extend=0){
   if(!player||player.stool||Online.arena||race||shootout)return null;
   let best=null,high=-Infinity;
   for(const site of sites.values()){
     if(Math.abs(player.x-site.x)>23||Math.abs(player.z-site.z)>23||
       Math.abs(player.y-site.ground)>1.34||!site.live())continue;
     const dx=player.x-site.x,dz=player.z-site.z;
     const x=site.c*dx+site.s*dz,z=site.c*dz-site.s*dx;
     if(z>-.12||z<-site.depth||Math.abs(x)>=site.width/2)continue;
     for(const p of site.stations){
       const a=p.x-player.x,b=p.z-player.z,d=Math.hypot(a,b);
       if(d>p.reach+extend)continue;
       const dot=(a*Math.sin(player.a)-b*Math.cos(player.a))/Math.max(.1,d);
       const score=dot*1.4-d;
       if(d>.76&&dot<.34||score<=high||!stationClear(p))continue;
       best=p;high=score
     }
   }
   return best
 }
 function speaker(){
   if(!guard||player.stool||vehicle||race||Online.arena||gate)return null;
   for(const site of sites.values()){
     const n=site.host;
     if(Math.abs(n.x-player.x)>14||Math.abs(n.z-player.z)>14||
       Math.abs(n.y-player.y)>1.87||!site.live()||!stationClear(n.sight))continue;
     return n
   }
   return null
 }
