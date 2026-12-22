 // Retain clear lines of sight from the high ramp decks. At grade, low
 // plantings and compact groups of trees sit outside *every* road envelope,
 // not just outside the carriageway closest to the camera.
 const gardens=[
   [-738,-6280,397,308],[-827,-8738,255,226],[3331,-11320,248,222],
   [-3497,-16355,269,243],[-5150,-14275,242,185],[763,-19740,210,285],
   [-2319,4435,240,214],[-305,4746,208,127],[25,5018,111,191],
   [271,8744,134,155],[-678,8581,132,85],[-114,11007,308,195],
   [75,12320,152,379],[381,12430,109,184],[171,13086,128,435],[273,14934,86,119],
   [249,15957,138,119],[-112,15620,138,327],[4621,-1258,139,196]
 ];
 const green=[0x386940,0x367052,0x46734e,0x4e8144,0x689442,0x8da743,0x768f32];
 function bed(g,x,z,y,r,w,color){
   // Low raised oval at ground level. The small occlusion patch remains
   // visible at the transition from the dynamic shadow atlas to baked tint.
   const top=[x,y,z],m=6;
   let a=[x+r,.027,z];
   for(let i=1;i<=m;i++){
     const b=[x+r*cos(TAU*i/m),.027,z+w*sin(TAU*i/m)];
     g.triangle(a,b,top,color);a=b
   }
 }
 function grove(g,x,z,r,h,i,detail){
   const first=g.index.length;
   const c=green[i%green.length],base=[x,h-r*.59,z];
   const top=[x-r*.17,h+r*.92,z+r*.15];
   // A small shrub has no visible trunk. Continue its five lower faces
   // to the soil instead of leaving an air gap of 41% of its radius.
   // Keep its historical, non-solid damage address (including y) below.
   // Keep the extra shoulder ring along Tianfu Avenue. Other parks need
   // only one additional triangle per lower face to reach ground level.
   const shoulderRing=h>r||tianfuRange(z-r)&&tianfuRange(z+r)&&abs(x-tianfuX(z))+r<=260.00001;
   const foot=p=>[x+(p[0]-x)*.57,.014,z+(p[2]-z)*.57];
   if(h>r){
     const u=r*.063;
     g.quad([x-u,0,z],[x+u,0,z],[x+u,h,z],[x-u,h,z],0x68513b,-21);
     g.quad([x,0,z-u],[x,0,z+u],[x,h,z+u],[x,h,z-u],0x514330,-21)
   }
   const offset=g.index.length-first;
   let a=[x+r,h,z],shoulder=[x+r*.718,h+r*.58,z];
   for(let j=1;j<=5;j++){
     const b=[x+cos(j*TAU/5)*r,h+(j%5%2)*r*.13,z+sin(j*TAU/5)*r];
     const edge=[x+(b[0]-x)*.718,h+r*.58,z+(b[2]-z)*.718];
     if(shoulderRing){
       g.quad(a,b,edge,shoulder,c,-20);
       g.triangle(shoulder,edge,top,green[(i+2)%green.length],-20)
     }else g.triangle(a,b,top,c,-20);
     const shadow=i%3?0x335939:0x456630;
     if(h<=r)g.quad(a,b,foot(b),foot(a),shadow,-20);
     else g.triangle(a,b,base,shadow,-20);
     a=b;shoulder=edge
   }
   if(h>r)CityProps.tag(g,first,'tree',x,0,z,r*.126,h,c,CityProps.crown(x,h+r*.165,z,r,r*1.51,c,2,offset));
   else CityProps.tag(g,first,'hedge',x,h-r*.59,z,r*1.75,r*1.51,c)
 }
 function inDayuanPark(x,z){
   if(x< -2752||x> -2143||z< -1212||z> -751)return false;
   let inside=false,prev=dayuanPark.at(-1);
   for(const p of dayuanPark){
     if((p[1]>z)!==(prev[1]>z)&&x<(prev[0]-p[0])*(z-p[1])/(prev[1]-p[1])+p[0])inside=!inside;
     prev=p
   }
   return inside
 }
 // The square beside the west-bank shops is reached from the same walk
 // as the water-street pin. Place its lamps and seats clear of the walk,
 // entrances and banks. Each post or seat has a stable fracture address.
 const waterStreetProps=[
   [-2470,-1909,1.36,1],[-2469,-1905,1.36,0],[-2465,-1885,1.36,1],
   [-2464,-1880,1.36,0],[-2462,-1873,1.36,1],[-2452,-1859,1.39,0],
   [-2445,-1820,1.39,1],[-2433,-1791,1.21,1],[-2423,-1768,1.21,1],[-2416,-1756,1.21,1],
   [-2510,-982,1.63,0],[-2510,-974,1.63,0]
 ];
 function waterStreet(g,t){
   for(const [x,z,a,lantern] of waterStreetProps){
     if(floor(x/tileSpan)!==t.i||floor(z/tileSpan)!==t.j)continue;
     const q=fine.get(cell(x,z));
     if(q&&lotHit(q,x,0,z,1.6,3.5,.05,true))continue;
     const first=g.index.length,post=0x633929;
     if(lantern){
       box(g,x,0,z,.39,.34,.39,a,0x625e5a);
       box(g,x,.34,z,.15,2.03,.15,a,post);
       box(g,x,2.25,z,.58,.085,.58,a,post);
       box(g,x,2.335,z,.468,.57,.468,a,0xf99636,-3);
       box(g,x,2.9,z,.73,.09,.73,a,0x303a41);
       box(g,x,2.99,z,.48,.09,.48,a,0x445159);
       box(g,x,3.08,z,.2,.115,.2,a,0x806453);
       const top=CityProps.body(x,2.72,z,.66,.94,.66,0xc35a24,-a);
       CityProps.tag(g,first,'lamp',x,0,z,.225,2.34,post,top).head=[x,2.62,z]
     }else{
       const seat=0xa96638;
       for(const dir of [-1,1])box(g,x+dir*.76*cos(a),0,z+dir*.76*sin(a),.18,.39,.54,a,0x625e5a);
       for(let u=-1;u<=1;u++)box(g,x-u*.215*sin(a),.39,z+u*.215*cos(a),2.06,.08,.19,a,seat);
       CityProps.tag(g,first,'sign',x,0,z,.51,.47,post,CityProps.body(x,.25,z,2.08,.45,.63,seat,-a))
     }
   }
 }
 function gardensAt(g,t,level){
   const waterBlock=abs(t.x+2410)<431&&abs(t.z+1900)<528;
   const parks=gardens.filter(q=>abs(q[0]-t.x)<q[2]+234&&abs(q[1]-t.z)<q[3]+234);
   const dayuan=abs(t.x+2447)<534&&abs(t.z+981)<460;
   if(dayuan||waterBlock)waterStreet(g,t);
   const hasPark=parks.length||dayuan||waterBlock;
   const hasRamp=hasPark||t.lines.some(s=>s.k>=0&&s.k<=2&&s.r.link&&s.y+s.dy*.5>3.2);
   if(!hasPark&&!t.shore&&level===2)return;
   const rnd=cityRand(Math.imul(t.key,1726891)^0x4a2acca);
   const n=hasPark?32:t.shore?25:hasRamp?19:12,b=tileSpan/n;
   const detail=level===3;
   // Spread over the whole block to avoid a sharp border at tile changes.
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){
     const x=tileSpan*t.i+(i+.24+rnd()*.52)*b,z=tileSpan*t.j+(j+.24+rnd()*.52)*b;
     const mixSeed=rnd(),u=rnd(),v=rnd(),q=fine.get(cell(x,z));
     if(tianfuYardArea(x,z,5.5))continue;
     if(!q&&!hasPark&&!t.shore||x>21440||!CDTerrain.plain(x,z)||x>west-31&&x<east+31&&z>north-31&&z<coast+30)continue;
     const street=waterBlock&&x> -2588&&x< -2260&&z> -2152&&z< -1736;
     if((street||dayuan)&&waterStreetProps.some(([u,v])=>(x-u)**2+(z-v)**2<35))continue;
     const park=street||dayuan&&inDayuanPark(x,z)||parks.some(p=>((x-p[0])/p[2])**2+((z-p[1])/p[3])**2<1)||t.shore&&SouthLakes.near(x,z,38);
     const density=park?.88+.22*cos(.056*x+sin(.045*z)):(hasRamp?.33:.22);
     if(mixSeed>density||!park&&!detail||SouthLakes.near(x,z,2.2)||occupied(x,z,3)||typeof MetroMap!=='undefined'&&MetroMap.reserved?.(x,z,2,true)||places().reserve(x,z,9))continue;
     const rad=park?3.35+u*1.63:2.66+u*1.26,h=rad*(1.46+v*.53);
     const buffer=rad+1.5;
     if(q&&(q.ways.some(s=>nearCurve(s,x,z,buffer))||q.water.some(s=>nearCurve(s,x,z,buffer+1.8))||
        lotHit(q,x,0,z,rad+1.43,7,.3,true)))continue;
     const color=floor(u*5.7+v);
     if(detail)bed(g,x,z,.16,rad*1.21,rad*.96,park?0x557a38:0x647e43);
     grove(g,x,z,rad,h,color,detail);
     if(park&&detail&&mixSeed<.53){
       grove(g,x+rad*.76,z-rad*.48,rad*.58,rad*.58,4+floor(v*3),false);
       if(mixSeed<.22)bed(g,x-rad*.83,z+.6,1.17,rad*.51,rad*.47,u>.5?0xb14e62:0xcc8d40)
     }
   }
 }
