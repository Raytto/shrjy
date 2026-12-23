// Morning scene on the south-east refuge at Tianfu 4th Street. The two
// damaged vehicles and the courier's scooter belong to the scene only.
// Never mint a car, a passenger, a damage claim or an action key for them.
const incident=(()=>{
 let corner=null,scene=null;
 function reset(){scene=null}
 function place(){
   if(!corner&&typeof RoadReal!=='undefined'){
     const at=RoadReal.nodes?.find(n=>n.id==='t4');
     if(at)corner={x:at.x+20.36,z:at.z+11.21}
   }
   return corner
 }
 function hand(side,m,art,style,lod,x,y,z){
   const p=V(.354*side,.358,0),q=V(x,y,z),k=V().lerpVectors(p,q,.5);
   k.x+=side*.061;k.y-=.125;k.z-=.058;
   art.arm(style,m,side,p,k,q,lod);return true
 }
 function gesture(i){
   return (s,m,art,style,lod)=>{
     if(!scene)return false;
     const t=scene.since;
     if(i===2){
       const w=ease((t-1.91)*2.7)*(1-ease((t-6.21)*1.41));
       if(!w)return false;
       const calm=sin(6.51*t);
       return hand(s,m,art,style,lod,s*(.354+w*.228),-.16+w*(.51+.059*calm),.045+.34*w)
     }
     if(s!==(i?1:-1))return false;
     const w=i?ease((t-1.28)*2.32)*(1-ease((t-3.75)*1.6)):ease((t-.46)*3.1)*(1-ease((t-4.25)*1.27));
     if(!w)return false;
     return hand(s,m,art,style,lod,s*(.36-.082*w),-.16+w*((i?.362:.57)+.071*sin(5*t)),.042+.478*w)
   }
 }
 function create(x,z){
   const van=buildCar(x-1.787,z+.015,2.048,0xf1ede2,35);
   Object.assign(van,{hull:van.hullMax*.285,turn:-.37,door:.54,roll:-.026,brake:1});
   const trike=buildCar(x+1.372,z+.33,-2.69,0x238b9d,36);
   Object.assign(trike,{roll:-HPI,turn:.54,cargo:2,cargoLevel:0,hull:trike.hullMax*.24});
   trike.heave=trike.y+.671-Tyres.bodyY(trike);
   const bike=buildCar(x+2.17,z-2.27,-1.329,0xf8b322,16);
   Object.assign(bike,{roll:.095,foodBox:true,turn:.23});
   const make=(i,u,v,heading,extra)=>{
     const n=actor(470+i,x+u,z+v,heading);
     return Object.assign(n,{variant:0,playArms:gesture(i),heading,skin:0xe3a169,
       y:groundAt(n.x,n.z,.32)+.014},extra)
   };
   const driver=make(0,-.438,2.748,1.74,{streetLook:'hauler',folk:'uncle'});
   const owner=make(1,.87,2.26,-1.08,{folk:'uncle',vendor:true,jobStyle:3,palette:0x227572,pants:0x263455});
   const courier=make(2,2.785,.435,-.93,{role:6,courier:true,jobStyle:2,palette:0xffbb19,pants:0x212c42});
   const lines=[
     {n:driver,from:.67,to:5.94,tone:'ride',zh:'你怎么开的嘛？',en:'What were you doing back there?'},
     {n:courier,from:2.34,to:7.18,tone:'cheer',zh:'蒜鸟蒜鸟，都不容易。',en:'Let it go, folks. Tough day for everyone.'}
   ];
   return {van,trike,bike,lines,people:[driver,owner,courier],x,z,since:-1}
 }
 function tick(dt){
   const where=place(),p=who();
   if(!where||abs(p.x-where.x)>70||abs(p.z-where.z)>70||abs(p.y)>7){reset();return}
   const d=dist(p,where),hour=inGameTime();
   if(d>69||hour<8||hour>=12||game||guard.alarmTime>0){reset();return}
   if(!scene&&d<57)scene=create(where.x,where.z);
   const q=scene;if(!q)return;
   if(d<16&&(q.since<0||q.since>32))q.since=0;
   if(q.since>=0)q.since+=dt;
   const t=q.since;
   const settle=ease((t-4.1)*.66)*(1-ease((t-7.35)*.69));
   for(const [i,n] of q.people.entries()){
     const u=t*3.2+i*3,amp=t>.47&&t<6.77?.095:.022;
     n.a=n.heading+sin(u)*amp+(i===1?1.08:i===2?-.09:.37)*settle;
     n.playPitch=amp*cos(u*1.57);
     n.step=sim*1.26+i
   }
 }
 function props(q){
   // A loose crate, scattered oranges, warning triangle and broken trim.
   const {x,z}=q;
   prop(x+1.91,.016,z+1.17,-.64);
   box(0,.041,0,.62,.073,.38,0xc89254);
   for(const s of [-1,1]){
     box(0,.121,.18*s,.65,.122,.034,0xa46332);
     box(.298*s,.128,0,.041,.17,.386,0xc89361);
     box(.266*s,.153,.201,.029,.156,.01,0x675042)
   }
   for(let i=0;i<11;i++){
     const k=i*2.39,spread=i<5?.093:.185+i*.042;
     const u=cos(k)*spread*1.46,v=sin(k)*spread*.7;
     box(u,i<5?.148:.061,v,.11,.115,.11,i%3?0xf88716:0xfab51b,0,k,.06,.14)
   }
   prop(x-2.5,.02,z+1.13,.43);
   box(0,.029,0,.54,.052,.164,0x322f36);
   for(const s of [-1,1])box(s*.117,.226,0,.055,.491,.045,0xe63c2c,7,0,0,s*.534);
   box(0,.074,0,.489,.054,.046,0xf65936,7);
   prop(x-.18,.019,z+1.545,-.46);
   box(0,.064,0,.57,.103,.139,0x394051,4,0,0,.084);
   box(.046,.109,.062,.406,.044,.047,0xaeb8c7);
   for(let i=0;i<9;i++)box(.63*cos(i*3.87),.023,.29*sin(i*4.45),.044,.028,.075,i%3?0xafccda:0x2a3545,4,i*1.4)
 }
 function draw(){
   if(!scene||dist(who(),scene)>70)return;
   const q=scene;
   carMesh(q.van);carMesh(q.trike);carMesh(q.bike);
   for(const n of q.people)personMesh(n);
   if(dist(camera.position,q)<32)props(q)
 }
 function remarks(){
   if(!scene||!canPlay()||dist(who(),scene)>21||scene.since<0||scene.since>7.18)return null;
   return scene
 }
 function shadows(blob,chassis){
   if(!scene||!street()||gate)return;
   const {people,van,trike,bike}=scene;
   for(const n of people)blob(n.x,n.y,n.z,1,.71);
   chassis(van);chassis(bike);
   blob(trike.x+.61*cos(trike.a),trike.y,trike.z+.61*sin(trike.a),1.96,3.69,-trike.a)
 }
 function inspect(){
   if(!scene)return null;
   const {van,trike,bike,x,z,since,lines}=scene;
   return {x,z,since,roll:trike.roll,hull:van.hull/van.hullMax,vehicles:[van.style,trike.style,bike.style],
     speech:lines.filter(l=>since>=l.from&&since<l.to).map(l=>tr(l.zh,l.en))}
 }
 return {tick,draw,remarks,reset,inspect,shadows}
})();
