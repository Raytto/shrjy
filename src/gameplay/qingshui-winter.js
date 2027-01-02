// Decorative wildlife follows fixed loops inside the two shorelines.
// No network actors, timers or gameplay random numbers are needed.
const QingshuiWinter=(()=>{
 const ox=-14130.8629,oz=-22637.3328,c=.807069515574,s=.590456431103;
 const frame=M(),bird=M();
 const waterfowl=[
   [188,-220,3.4,3.1,1.04],[196,-229,5.8,4.76,1.8],[191,-215,2.56,1.87,2.5],
   [201,-201,2.8,1.81,4.7],[313,-311,9.3,5.7,3.03],
   [-186,-260,6.21,4.33,2.1],[-179,-253,5.28,4.3,4.7],[-290,-219,8.21,7.41,2.68],
   [175.21,-369,2.11,1.46,.32],[178.28,-368.8,2.14,1.61,.36]
 ];
 function position(loop,time){
   const [x,z,rx,rz,phase]=loop,t=time*.471/rx+phase;
   return [x+rx*cos(t),z+rz*sin(t),atan2(-rx*sin(t),rz*cos(t))]
 }
 function swan(u,v,a,j,distance){
   const phase=sim*2.52+j*2.7,bob=.011*sin(phase),size=.96+.07*sin(j*11.6);
   trs(frame,ox+c*u-s*v,seaDatum+.006+bob,oz+s*u+c*v,size,size,size,a-.63162426511,0,.034*cos(phase));
   const ink=0x151b26;
   function oval(x,y,z,w,h,d,tone,pitch=0,turn=0){
     model(frame,x,y,z,w,h,d,tone,0,turn,pitch,0,frag)
   }
   // Short tail, bowed folded wings, raised secondary feathers.
   oval(0,.173,-.056,.57,.493,1.016,ink);
   oval(0,.168,-.437,.293,.246,.543,0x202234,.259);
   for(const f of [-1,1]){
     oval(f*.229,.246,-.139,.183,.32,.778,0x292d38,.23,f*.246);
     if(distance<43)for(let k=0;k<4;k++)oval(f*(.236-k*.027),.354,-.144-k*.089,
       .108,.12,.39,k%2?0x383d48:0x1c2330,.42+k*.032,f*.128)
   }
   // S-neck, slow feeding bow with a flexible lower neck.
   const dip=pow(max(0,cos(.43*sim+2.15*j)),12);
   const lean=sin(.72*sim+j)*.037;
   let Y,Z;
   for(let k=0;k<=12;k++){
     const t=k/12;
     Y=.259+.836*t-.893*dip*t*t;
     Z=.294+.254*t+.116*sin(t*5.97)+dip*t*.497+lean*t;
     oval(0,Y,Z,.136-.035*t,.164,.142,0x181c26,-.31)
   }
   oval(0,Y,Z+.03,.145,.153,.237,ink,.056);
   oval(0,Y-.042,Z+.196,.098,.088,.211,0xeb342c,.296);
   oval(0,Y-.061,Z+.242,.099,.083,.04,0xffe0d3,.296);
   for(const f of [-1,1]){
     if(distance<43)oval(f*.064,Y+.024,Z+.073,.03,.023,.022,0xe79c44);
     // Offset wake segments at the water plane; no coplanar decals.
     for(let k=0;k<3;k++)model(frame,f*(.342+.096*k),.032-bob,-.287-.325*k,.034,.007,.278,
       k===0?0x88c2c0:0x579d99,0,-f*.283,0,0,drops)
   }
 }
 function drift(x,z){
   if(z< -554||z>330||x< -132||x>139)return;
   const avenue=abs(x-97)<22&&z<6,gate=abs(x+6)<43&&z>165;
   if(!avenue&&!gate&&!(abs(z+36)<75&&abs(x)<123))return;
   const n=budget.tier<1?46:104;
   for(let j=0;j<n;j++){
     const phase=j*4.119,t=sim*(.069+.014*sin(phase))+j*.621;
     const h=1-(t-floor(t)),sway=sim*1.89+phase;
     // A repeating sheet of leaves in world space. Moving the camera
     // only changes which copy is drawn, never the fall trajectory.
     const u=avenue?97+sin(phase)*7.81:gate?-6+sin(phase)*35:sin(phase)*67;
     let v=cos(j*2.47)*18.4;
     v+=round((z-v)/36.8)*36.8;
     if(v< -524||v>328)continue;
     const p=u+.81*cos(sway*.69)+1.14*sin(t*TAU),q=v+1.3*(1-h)+.38*sin(sway*1.44);
     if((x-p)**2+(z-q)**2>307)continue;
     const X=ox+c*p-s*q,Z=oz+s*p+c*q,l=.125+.043*cos(phase);
     const a=phase+sim*1.81,b=.45+.75*cos(sway);
     trs(frame,X,.143+10.31*h,Z,1,1,1,a,b,.59*sin(sway*1.93));
     for(const f of [-1,1])model(frame,f*.029,0,0,l*.49,.009,l*.83,j%3?0xffce32:0xe69717,0,f*.343,0,f*.13,drops);
     model(frame,0,0,-l*.57,.009,.011,.081,0xc88121,0,0,0,0,drops)
   }
 }
 // Scatter a stable carpet around the actual university crowns. The
 // road, path and grass batches have different top surfaces.
 function ginkgoLeaves(p){
   const far=budget.tier<2?13:21,limit=drops.cap-680;
   for(const site of CDPlaces.sites){
     if(!site.ginkgos||abs(site.x-p.x)>site.w+far+9||abs(site.z-p.z)>site.d+far+9)continue;
     for(const [x,z] of site.ginkgos){
       if((x-p.x)**2+(z-p.z)**2>(far+9)**2)continue;
       const seed=x*19.2+z*3.6;
       for(let i=0;i<(budget.tier<2?67:156);i++){
         if(drops.mesh.count>=limit)return;
         const t=seed+i*2.39996,r=.89+7.36*abs(sin(t*7.36));
         const air=i%6===0,k=air?t+sim*(.13+.036*cos(t)):0;
         const X=x+r*cos(t)+(air?.68*sin(t+sim*1.7):0),Z=z+r*sin(t)+(air?cos(t+sim*1.26):0);
         const d2=(X-p.x)**2+(Z-p.z)**2;
         if(d2>far*far)continue;
         const y=air?.15+8.6*(1-(k-floor(k))):max(.059,CDPlaces.pavingHeight(X,Z))+.012;
         if(!air&&(SouthLakes.has(X,Z)||CDRoads.earth.active&&CDRoads.earth.cut(X,Z,0)))continue;
         const a=air?t+sim*1.9:t,l=(.162+.039*sin(t*23))*clamp((1-d2/(far*far))*3);
         const color=i%4===1?0xe79c1c:i%3?0xffd532:0xffea6a;
         trs(frame,X,y,Z,1,1,1,a,air?.57+.81*sin(a):.023,air?.6*cos(t+sim):0);
         for(const f of [-1,1])model(frame,f*l*.218,0,0,l*.54,.009,l*.81,color,0,f*.43,0,0,drops);
         model(frame,0,0,-l*.58,.011,.009,l*.61,0xc88121,0,0,0,0,drops)
       }
     }
   }
 }
 function draw(){
   const p=camera.position;
   if(p.y<22&&(typeof WangjiangMobility!=='undefined'&&WangjiangMobility.near(p,30)||
               typeof JianganMobility!=='undefined'&&JianganMobility.near(p,30)||
               typeof SwunMobility!=='undefined'&&SwunMobility.near(p,30))){
     ginkgoLeaves(p);return
   }
   const a=camera.position.x-ox,b=camera.position.z-oz;
   if(abs(a)>1400||abs(b)>1550||camera.position.y>186)return;
   const x=a*c+b*s,z=b*c-a*s;
   if(abs(x)>900||z< -1320||z>395)return;
   if(camera.position.y<29)drift(x,z);
   for(let i=0;i<waterfowl.length;i++){
     const loop=waterfowl[i];
     if(abs(loop[0]-x)>144||abs(loop[1]-z)>144)continue;
     const [u,v,angle]=position(loop,sim);
     swan(u,v,angle,i,hypot(x-u,z-v))
   }
   // Small silhouettes above the trees, separate from the plaza pigeons.
   for(let i=0;i<20;i++){
     const phase=2.242*i,t=phase+.144*sim,side=i%2?1:-1;
     const u=side*(158+122*sin(i*1.18))+57*cos(t),v=-335+237*sin(i*.824)+48*sin(t);
     if(abs(x-u)>226||abs(z-v)>226)continue;
     trs(bird,ox+c*u-s*v,31.4+7.82*cos(phase)+1.6*cos(t*3.45),oz+s*u+c*v,1,1,1,-t-.63162426511);
     const flap=.24+.67*sin(phase+6.87*sim);
     for(const f of [-1,1])model(bird,f*.36,.332*sin(flap),0,.77,.067,.218,0x4c565f,0,0,0,f*flap,drops)
   }
 }
 return {draw,waterfowl,position}
})();
