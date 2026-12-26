// The city, timing line, HUD map, guidance and individual tyre samples use
// the same metre coordinates. South is +Z. No steering is applied here.
const Circuits=(()=>{
 /* @include city/circuit-lines.js */
 // The two eastern grids face south. The park grid on the river faces east.
 const gp={key:'gp',name:'成都天府国际赛道',short:'天府赛车场',title:'TIANFU   /   GRAND PRIX',width:7.5,run:6.2,
   ox:34409,oz:5300,level:8.02,steps:7,accent:0x31e2d1,laps:2,field:9,choices:[22,2,5,6,29,28,20,21,44,43,42,40,41],
   entry:[34460,5376,8],arrival:[34433,5363,8],box:[34434,5300,8],
   bounds:[34155,4835,34862,5850],apron:[34422.4,5181,34465.2,5419],
   turns:[282,454,643,706,802,904,1225,1305,1371,1433,1500,1726,2072,2202,2373,2663,2768,2830,2913]};
 const kart={key:'kart',name:'十陵 · 超音速卡丁车场',short:'十陵卡丁车',title:'SHILING   /   KART CLUB',width:5,run:1.48,
   ox:8122,oz:-11679,level:.294,steps:3.5,accent:0xffb52e,laps:3,field:7,choices:[23,32,33],
   entry:[8155,-11738,.08],arrival:[8133,-11660,.28],box:[8140,-11696.42,.28],
   bounds:[7862,-11838,8176,-11577],apron:[8128.22,-11712,8144,-11646],
   turns:[78,178,238,335,404,526,602,796,902,983,1135,1196,1266,1287]};
 const legou={key:'legou',name:'乐狗卡丁车场',short:'乐狗卡丁车',title:'LEGOU   /   KART CLUB',width:3.55,run:1.48,
   ox:-200,oz:353,level:.72,steps:2.3,accent:0xffb52e,laps:3,field:7,choices:[23,32,33],
   entry:[-204,278,.13],arrival:[-193,344.79,.72],box:[-217.42,341.12,.72],shore:270,accessWidth:10.4,
   bounds:[-247,270,-129,416],apron:[-229.5,338.6,-184.5,348.1],turns:[53,79,106,138,168,190,226,254]};
 const isKart=q=>q===kart||q===legou;
 const within=(x,z,[left,top,right,bottom],r=0)=>x>=left-r&&x<=right+r&&z>=top-r&&z<=bottom+r;
 const inLegou=(x,z)=>within(x,z,legou.bounds);
 const here=(x,z)=>x>34150?within(x,z,gp.bounds)?gp:null:x>7860?within(x,z,kart.bounds)?kart:null:
    x<0&&inLegou(x,z)?legou:null;
 const inBounds=(x,z)=>!!here(x,z);
 const kartAccess=(x,z)=>within(x,z,[8150,-11761,8160,-11667])||within(x,z,[8136,-11668,8159,-11654]);
 const legouAccess=(x,z)=>z>=legou.shore&&z<=legou.oz-8&&abs(x-legou.entry[0])<=legou.accessWidth*.5;
 // A bounding box includes the open channel and the undersides of the
 // breakable spans. Only the remaining pavement can host a driver.
 function onLegou(x,y,z){
   if(!inLegou(x,z)||y<-.15||y>legou.level+1.2)return false;
   const level=deckBrowser(x,z,legou.level+.04);
   return level>0&&y>=level-.17&&y<=level+1.2
 }
 const venues=[kart,gp,legou],tile=(x,z)=>floor(x/28)*10000+floor(z/28);
 function sample(q,raw,smoothing,target){
   const route=raw.map(([x,z])=>[x+q.ox,z+q.oz]);
   const samples=[],vertices=[],tiles=new Map();
   let S=0;
   for(let i=1;i<route.length;i++){
     const a=route[i-1],b=route[i],len=hypot(b[0]-a[0],b[1]-a[1]),N=ceil(len/(q===gp?2:.61));
     for(let j=0;j<N;j++)samples.push([mix(a[0],b[0],j/N),mix(a[1],b[1],j/N),S+len*j/N]);
     S+=len
   }
   let length=0;
   const add=(x,z)=>{
     const p=vertices.at(-1);if(p)length+=hypot(x-p.x,z-p.z);
     vertices.push({x,z,s:length})
   };
   // Smooth surveyed short segments as a closed line. Even the slow
   // hairpins have tangent-continuous steering, shoulders and guardrails.
   const N=samples.length,reach=q===gp?24:q===legou?30:26;
   for(let i=0;i<N;i++){
     const at=samples[i];let u=0,v=0,weight=0;
     const sigma=smoothing;
     for(let j=i-reach;j<=i+reach;j++){
       const [x,z,s]=samples[(j+N)%N],d=min(abs(s-at[2]),S-abs(s-at[2]));
       const w=exp(-.5*(d/sigma)**2);
       u+=x*w;v+=z*w;weight+=w
     }
     add(u/weight,v/weight)
   }
   add(vertices[0].x,vertices[0].z);
   const scale=target?target/length:1;
   for(const p of vertices){p.s*=scale;p.x=q.ox+(p.x-q.ox)*scale;p.z=q.oz+(p.z-q.oz)*scale}
   length*=scale;
   // Four climbs, three descents and a 20 m range. Vertical controls are
   // interpolated for play, keeping the underpass and pit lane level.
   const profile=[[0,0],[143,0],[530,8],[1110,-7.35],[1760,12.65],[2140,4.1],[2350,9.26],[2800,-2.5],[2970,0],[3264,0]];
   function height(s){
      if(q!==gp)return q.level;
      const i=max(1,profile.findIndex(a=>a[0]>=s));
      const a=profile[i-1],b=profile[i],c=profile[max(0,i-2)],d=profile[min(profile.length-1,i+1)],L=b[0]-a[0];
      if(a[1]===b[1])return q.level+a[1];
      const t=(s-a[0])/L,u=1-t;
      const slope=(a,b,c)=>Math.sign(b[1]-a[1])!==Math.sign(c[1]-b[1])?0:(c[1]-a[1])/(c[0]-a[0]);
      return q.level+clamp(mix(a[1],b[1],t*t*(3-2*t))+t*u*L*(u*slope(c,a,b)-t*slope(a,b,d)),min(a[1],b[1]),max(a[1],b[1]))
   }
   const count=vertices.length-1;
   for(let i=0;i<=count;i++){
     const p=vertices[i],a=vertices[(i+count-1)%count],b=vertices[(i+1)%count];
     p.a=atan2(b.x-a.x,a.z-b.z);p.y=height(p.s)
   }
   function point(i,t){
     const a=vertices[i],b=vertices[i+1];
     return {x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),y:mix(a.y,b.y,t),s:mix(a.s,b.s,t),w:q.width,a:a.a+t*ang(a.a,b.a)}
   }
   function at(s){
      s=(s%length+length)%length;
      let i=0,j=count;
      while(j-i>1){const m=(i+j)>>1;if(vertices[m].s<=s)i=m;else j=m}
      return point(i,(s-vertices[i].s)/(vertices[i+1].s-vertices[i].s))
   }
   for(let i=0;i<count;i++){
     const p=vertices[i],b=vertices[i+1],r=q.width+q.run+6;
     p.u=b.x-p.x;p.v=b.z-p.z;p.inv=1/max(1e-9,p.u*p.u+p.v*p.v);
     for(let x=floor((p.x-r)/28);x<=floor((p.x+r)/28);x++)for(let z=floor((p.z-r)/28);z<=floor((p.z+r)/28);z++){
       const id=10000*x+z;if(!tiles.has(id))tiles.set(id,[]);tiles.get(id).push(i)
     }
   }
   function near(x,y,z,local=false){
      const cell=tiles.get(tile(x,z));if(!cell&&local)return null;
      let best=Infinity,j=0,v=0;
      for(let k=0;k<(cell?cell.length:count);k++){
        const i=cell?cell[k]:k,p=vertices[i],u=x-p.x,b=z-p.z,t=clamp((u*p.u+b*p.v)*p.inv);
        const d=(u-p.u*t)**2+(b-p.v*t)**2+(y-mix(p.y,vertices[i+1].y,t))**2;
        if(d<best){best=d;j=i;v=t}
      }
      const p=point(j,v);p.d=(x-p.x)*cos(p.a)+(z-p.z)*sin(p.a);p.distance=sqrt(best);return p
   }
   const path=[];
   // Bound angular change as well as segment length on tight radii.
   for(let s=0;s<length-.15;){
      const a=at(s);path.push(a);
      let step=q.steps;
      while(abs(ang(a.a,at(s+step).a))>.102&&step>.92)step*=.58;
      if(s+step>length-.33)break;
      s+=step
   }
   path.push({...path[0],s:length});
   const curve=s=>{const h=isKart(q)?2.3:6;return ang(at(s-h).a,at(s+h).a)/(h*2)};
   Object.assign(q,{at,near,curve,path,length,plans:new Map()});
 }
 sample(gp,tianfuLine,10.2,3263.728);
 sample(kart,shilingLine,3.65);
 // The original authored park layout is independent of the surveyed lines.
 sample(legou,[[0,0],[55,0],[64,5],[63,14],[57,18],[15,18],[8,23],[8,31],[17,36],[27,36],[34,41],[33,51],[25,55],
   [-11,55],[-20,50],[-19,41],[-7,32],[-8,22],[-14,18],[-28,24],[-36,21],[-40,13],[-37,4],[-31,0],[0,0]],4.5);
 function surface(x,y,z,wheel=null){
   const q=here(x,z);
   if(!q||q===legou&&(z<legou.oz-5.5||!onLegou(x,y,z)))return '';
   const p=q.near(x,y,z,true);if(!p||abs(y-p.y)>1.2)return '';
   const d=abs(p.d);if(d>q.width+q.run+.3)return '';
   if(d>q.width+.26)return 'gravel';
   const width=q===gp?.92:.52;
   if(d<=q.width-width)return 'track';
   // Parabolic crown and individual ribs, from the same distance and
   // width as the painted strip. No second near-path query per patch.
   if(wheel){
      const u=(d-q.width+width)/(width+.26);
      const rib=sin(p.s*(q===gp?3.8:7.1));
      wheel.bump=4*u*(1-u)*(q===gp?.036+.016*rib:.023+.011*rib)
   }
   return 'kerb'
 }
 // Precompute a braking envelope from curvature, drive type, braking
 // authority and downforce. Different classes get different approach speeds.
 function profile(q,f){
   if(q.plans.has(f))return q.plans.get(f);
   const n=ceil(q.length/(isKart(q)?1:3.6)),ds=q.length/n;
   const v=new Float32Array(n),corner=new Float32Array(n);
   for(let i=0;i<n;i++){
     const bend=corner[i]=q.curve(i*ds),curvature=abs(bend),g=f.mu*9.81;
     const speed=sqrt(g/max(.0001,curvature-g*f.aero/3600));
     v[i]=min(f.top*.963,speed*.927)
   }
   for(let i=n*2-1;i>=0;i--){
     const a=i%n,b=(i+1)%n;
     v[a]=min(v[a],sqrt(v[b]*v[b]+2*ds*f.mu*7.84*(1+f.aero*(v[b]/60)**2)))
   }
   const index=s=>floor((s%q.length+q.length)%q.length/ds)%n;
   const speed=s=>v[index(s)];
   // Scale the advisory speed by the same loss of available lateral
   // force as the individual tyres. Reuse this in the HUD and on the road.
   const weather=()=>sqrt(max(.34,1-(f.open?.39:.294)*clamp(rainPower()||0)));
   const guide=(s,m)=>{
      const grip=weather();
      let best=Infinity,bend=0,dist=0;
      const start=index(s),span=isKart(q)?57:310;
      for(let j=0;j*ds<span;j++){
         const idx=(start+j)%n;
         if(abs(corner[idx])<(isKart(q)?.039:.0055))continue;
         if(v[idx]<best){best=v[idx];dist=j*ds;bend=corner[idx]}
         if(j*ds>dist+ds*3)break
      }
      return {dist:round(dist),target:bend?round(best*3.6*grip):0,bend,warning:m>speed(s)*grip*1.015&&m>best*grip+1.7}
   };
   const result={speed,guide,weather};q.plans.set(f,result);return result
 }
 // Cache a single path for the rotating in-car map. Draw only nearby
 // venues so the normal city radar does not walk a 4 km path each frame.
 function radar(g,x,z,scale){
   for(const q of venues){
     const gpTrack=q===gp,r=180/scale;
     if(!within(x,z,q.bounds,r))continue;
     if(!q.outline){
       const path=q.outline=new Path2D();path.moveTo(q.ox,q.oz);
       for(const p of q.path)path.lineTo(p.x,p.z);
       path.closePath()
     }
     const colour=gpTrack?'#62e6d3':'#ffc145';
     g.save();g.lineCap='round';g.lineJoin='round';
     const [u,v,U,V]=q.apron;
     g.fillStyle='#8fb1bb';g.fillRect(u,v,U-u,V-v);
     if(q===legou)g.fillRect(q.entry[0]-q.accessWidth*.5,q.shore,q.accessWidth,v-q.shore);
     const w=q.width*2;
     g.lineWidth=w+4/scale;g.strokeStyle='#0a2238';g.stroke(q.outline);
     g.lineWidth=w+1.4/scale;g.strokeStyle=colour;g.stroke(q.outline);
     g.lineWidth=max(w-2.7/scale,1);g.strokeStyle='#426171';g.stroke(q.outline);
     g.fillStyle='#fff';
     if(q===legou)g.fillRect(q.ox-1.34/scale,q.oz-q.width,2.68/scale,w);
     else g.fillRect(q.ox-q.width,q.oz-1.34/scale,w,2.68/scale);
     g.beginPath();g.arc(q.entry[0],q.entry[1],5.4/scale,0,TAU);g.fillStyle=colour;g.fill();
     g.restore()
   }
 }
 // The original landmark IDs include tennis and the southern Line 1 stops.
 // Append the river circuit only after those have been indexed.
 function index(southReady=false){
   for(const q of venues){
     if(q.pin!=null||q===legou&&!southReady)continue;
     const [x,z,y]=q.arrival;q.pin=districts.length;
     districts.push({id:q.pin,name:q.name,short:q.short,activity:true,venue:q.key,x:q.ox,z:q.oz,a:x,b:z,h:y+1.3,side:-1,
       u:invU(q.ox),v:invV(q.oz),feet:y,
       aliases:q===legou?['乐狗卡丁车','D4卡丁车','软件园卡丁车','水上卡丁车','Legou Karts']:
         q===gp?['F1','天府国际赛车场','成都赛车场','方程式','大奖赛','简阳赛车场','大车赛道','天府赛道','黄楝坪路888号','黄楠坪路888号','汽车赛道']:['超音速国际卡丁车公园','十陵卡丁车场','成洛路700号','龙泉驿卡丁车','卡丁车赛道'],
       shot:q===legou?[-267,291,55.72,-195,377,2.72,55]:q===gp?[34155,5293,707,34391,5335,8,63]:[8245,-11457,185,8008,-11701,0,53],
       hint:'步行或驾车靠近起点，按提示选择赛车'});
     quickStops.push([q.pin,q.short])
   }
 }
 // Practice also works after the city's automatic countdown has expired.
 // Its clock is suspended until the driver leaves the venue or gets out.
 function practice(c=vehicle){
   if(!c?.circuitTest||race||!guard||guard.ended||c.dead||c.rig||viewer||director)return;
   const q=venues.find(v=>v.key===c.circuitTest);
   if(!q||q===legou&&(c.swim||c.fly||!onLegou(c.x,c.y,c.z)))return;
   if((within(c.x,c.z,q.apron,4)||isKart(q)&&(q===legou?legouAccess:kartAccess)(c.x,c.z))&&abs(c.y-q.level)<3)return q;
   const h=q.near(c.x,c.y,c.z,true);
   if(h&&h.distance<q.width+q.run+3)return q
 }
 function near(c=vehicle||player){
   if(!c||race||!guard||guard.ended||c.dead||c.rig||viewer||director||Takeover.active())return;
   const trial=practice(c);if(trial)return trial;
   if(kartAccess(c.x,c.z)&&abs(c.y-kart.level)<2.5)return kart;
   for(const q of venues){
      if(q===legou){
         if(c.swim||c.fly||!onLegou(c.x,c.y,c.z))continue;
         if(legouAccess(c.x,c.z))return q
      }
      for(const [x,z,y] of [q.arrival,q.entry,q.box,[q.ox,q.oz,q.level]]){
        if(abs(c.y-y)<4.5&&hypot(c.x-x,c.z-z)<(isKart(q)?15:32))return q
      }
      if(within(c.x,c.z,q.apron)&&abs(c.y-q.level)<3)return q
   }
 }
 function map(line,X,Z){
   for(const q of venues){
     line([[X(q.entry[0]),Z(q.shore??q.entry[1])],[X(q.entry[0]),Z(q.arrival[1])],[X(q.arrival[0]),Z(q.arrival[1])]],'#95a7aa',1.65);
     const points=q.path.map(p=>[X(p.x),Z(p.z)]);
     line(points,'#102137',q===gp?4:2.6);line(points,q===gp?'#5bf6d4':'#ffbc43',q===gp?2.15:1.55)
   }
 }
 /* @include city/legou-kart.js */
 /* @include city/motorsport.js */
 return {venues,gp,kart,legou,isKart,inLegou,onLegou,near,practice,profile,surface,build,map,radar,index,park,beacon,grid,inBounds,buildSteps}
})();
