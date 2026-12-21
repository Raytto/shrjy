// Shade on both sides of the software park, plus smaller breaks in the city walks.
// The lane mask and all station doors have already been placed when this runs.
const StreetGarden=(()=>{
 // Separate, distance-culled crown pool. The existing riverside foliage budget
 // stays available to Understory, which is built immediately after these rows.
 const crowns=new DistrictBatch(orb,9200,9200,false,true,2);
 const species=[
   [0x1e4637,0x2b5636,0x34653b,0x447244,0x517f42,0x609047],
   [0x3b602e,0x4b712e,0x5a8535,0x699441,0x80a746,0x9ab94a],
   [0x214d46,0x2f624d,0x377454,0x428157,0x589058,0x6a9953],
   [0x785532,0x996626,0xb58324,0xd5a831,0xe2b73c,0xf0ca59],
   [0x4b6c39,0x588148,0x86a057,0xd68983,0xeda79a,0xf1b9ab]
 ];
 let size;
 // Stable per point, independent of both traversal order and game randomness.
 function mark(x,z,t=0){
   let k=Math.imul(round(x*32),747796405)^Math.imul(round(z*32),2891336453)^Math.imul(t+23,48193343);
   k=Math.imul(k^(k>>>16),0x7feb352d);k=Math.imul(k^(k>>>15),0x846ca68b);
   return ((k^(k>>>16))>>>0)/4294967296
 }
 function free(x,z,w,d,h,pad=0,kind='tree'){
   let clear=true;
   region(x,z,max(w,d)*.5+pad+3,q=>{
     if(!clear||q.type==='pave'||q.y-q.h*.5>h+.11||q.y+q.h*.5<.045)return;
     const tree=q.type==='tree',short=q.roadLow||q.type==='hedge';
     // A clipped hedge wraps around an existing trunk without covering seats.
     if(kind==='hedge'&&tree||kind==='tree'&&short)return;
     const space=tree&&kind==='tree'?max(pad,3.43):q.type==='pole'&&kind==='tree'?1.64:pad;
     if(abs(q.x-x)<(q.w+w)*.5+space&&abs(q.z-z)<(q.d+d)*.5+space)clear=false
   });
   return clear
 }
 // Planting precedes the room handshake. Reserve the physical bank shop
 // and its curved lane using the same public datum as the workshop door.
 const driveIn=typeof bankWorkshopFront==='function'?bankWorkshopFront():null;
 function shopPath(x,z,r){
   if(!driveIn||abs(x-driveIn.x)>15+r||abs(z-driveIn.z)>15+r)return false;
   const dx=x-driveIn.x,dz=z-driveIn.z,co=cos(driveIn.a),si=sin(driveIn.a),v=dz*co-dx*si;
   return abs(dx*co+dz*si)<4.51+r&&v> -driveIn.depth*.5-.41-r&&v<driveIn.depth*.5+4.84+r
 }
 function path(x,z,r=.68){
   return x>west+4&&x<east-4&&z>north+8&&z<coast-5&&!ranStep(x,z)&&
    !shopPath(x,z,r)&&!isRiver(x-r,z-r)&&!isRiver(x+r,z+r)&&RoadReal.clearLane(x,z,r)&&bridgeTop(x,z)<-.1
 }
 function canopy(x,z,hue,scale=1,campus=false){
   const wall=x>=-166&&x< -155&&z>150&&z<227;
   const shady=x< -180&&x> -194&&z>136&&z<243;
   const rich=campus&&x> -339&&x<88&&z> -155&&z<318;
   const r=mark(x,z),a=TAU*r,p=species[wall?1:hue];
   const slender=!wall&&hue===3,bloom=!wall&&hue===4;
   const s=scale*(.921+.164*mark(x,z,1)),height=(wall?10.58:bloom?6.13:slender?10.53:shady?10.8:9.36)*s;
   const wide=(wall?4.54:slender?4.18:bloom?4.67:shady?7.62:6.15)*s;
   if(size.trees>=1030||crowns.size+13>=crowns.cap||GlobalTrack.reserved(x,z,wide,wide,height*.5)||
      !path(x,z,1.06)||!free(x,z,.59,.59,height,.69))return;
   const D=(wall?.316:campus?.436:.354)*s,base=height*(wall?.48:.364);
   const o=streetTrunk(x,z,D+.07,height,0x674a37,wide*1.29,height*(wall?.571:.479),height*1.025);
   const timber=(u,y,v,w,h,d,c,ry=0,rz=0,t=51)=>form(o,x+u,y,z+v,w,h,d,c,t,ry,0,rz,1,2,.91,pillars);
   const trunk=height*(wall?.701:.638),lean=(r-.5)*.073;
   timber(0,trunk*.5,0,D,trunk,D,0x604734,a,lean);
   // Follow the trunk's lean so the lime wash doesn't float off the bark.
   const paint=1.25+mark(x,z,12)*.18,off=(trunk-paint)*.5*sin(lean);
   timber(off*cos(a),paint*.5,-off*sin(a),D+.021,paint,D+.021,0xe3e3d8,a,lean,48);
   const leaf=(dx,y,dz,w,h,l,color,n,ao)=>form(o,x+dx,y,z+dz,w,h,l,color,52,a+n,.082*cos(n),.078*sin(n),1.7,1.27,ao,crowns);
   leaf(0,height*.734,0,wide*.852,height*(wall?.348:.421),wide*.821,p[1],.12,.856);
   const count=campus?5:3;
   for(let j=0;j<count;j++){
     const A=a+TAU*j/count+.17*sin(2.3*j),u=cos(A),v=-sin(A),rad=wide*(.308+.118*mark(x,z,j+24));
     const up=height*((wall?.665:.576)+.031*j+.118*mark(x,z,j+3)),q=(.482+.154*mark(x,z,j+9))*wide;
     if(campus&&j%2===0){
       const reach=rad*.944,dy=up-base-height*.056;
       timber(u*reach*.5,base+dy*.5,v*reach*.5,D*.543,hypot(reach,dy)+.147,D*.59,0x5a4334,A,-atan2(reach,dy))
     }
     leaf(u*rad,up,v*rad,q,height*(wall?.217:slender?.372:.283),q*.945,p[1+(j+1)%3],j+1.31,.872+j*.031);
     if(rich){
       const angle=A+.37;
       leaf(cos(angle)*rad*1.26,up+height*(.042+.096*mark(x,z,j+34)),-sin(angle)*rad*1.26,
         q*.645,height*.169,q*.64,p[j%2+3],j*.59,.978)
     }
   }
   if(campus){
     leaf(wide*.068,height*.913,wide*.041,wide*.623,height*.273,wide*.637,p[4],.83,1.024);
     if(rich)leaf(wide*.159*sin(a),height*.974,wide*.129*cos(a),wide*.402,height*.183,wide*.411,p[5],2.01,1.017);
     form(o,x,.035,z,.983,.068,.984,0x564835,51,0,0,0,1,1,.826,street)
   }
   greenings.push(o);size.trees++
 }
 // Length follows local +X. Each run has its own health and disappears with its roots.
 function bed(x,z,L,a,wide=.99,H=.844,flowers=false){
   if(size.beds>=625||!path(x,z,.84))return;
   const co=cos(a),si=sin(a),A=abs(co),B=abs(si),w=A*L+B*wide,d=B*L+A*wide;
   if(!path(x+co*L*.47,z-si*L*.47,.67)||!path(x-co*L*.47,z+si*L*.47,.67)||!free(x,z,w-.084,d-.084,H+.12,.017,'hedge'))return;
   const q=anchor(null,'hedge',x,H*.5,z,w,H,d,0x43753b,0,false);
   q.roadLow=true;q.ow=L;q.od=wide;q.oc=co;q.os=si;
   const r=mark(x,z,6),h=H*(.96+.081*r),p=r<.27?[0x325f36,0x497936,0x6d973c]:r<.74?[0x285837,0x3c7038,0x558743]:[0x315e38,0x49743c,0x678f43];
   const box=(u,y,v,l,t,b,c,tex=52,ao=1)=>form(q,x+co*u+si*v,y,z-si*u+co*v,l,t,b,c,tex,a,0,0,max(1,l*.4),1,ao,street);
   box(0,.093,0,L,.183,wide+.096,0x9b9984,48,.864);
   box(0,h*.511,0,L+.014,h*.723,wide,p[0],52,.906);
   box(0,h*.832,0,L+.007,h*.268,wide*.925,p[1]);
   for(let j=0;j<3;j++){
      const u=L*(j-1)/3,shift=mark(x,z,15+j);
      box(u,h*(.973+.043*shift),wide*(shift-.5)*.104,L*.322,h*(.102+.141*shift),wide*(.692+.181*shift),p[shift>.25?2:1]);
      if(flowers){
         const c=shift>.49?0xf1bc46:0xea8271;
         for(let i=0;i<4;i++){
           const y=h*(1.049+.105*shift)+.041*(i%2);
           box(u+(i-1.5)*min(.19,L*.058),y,(i%2?1:-1)*wide*.121,.134,.112,.146,i===2?0xffda87:c,52)
         }
      }
   }
   size.beds++;size.metres+=L
 }
 function bench(x,z,a,title){
   const co=cos(a),si=sin(a),w=2.29*abs(co)+.764*abs(si),d=2.29*abs(si)+.764*abs(co);
   const X=x+si*1.81,Z=z+co*1.81;
   if(size.seats>=295||GlobalTrack.reserved(x,z,w,d,.434)||GlobalTrack.reserved(X,Z,1,1)||
      !path(x,z,.964)||!path(X,Z,.703)||!free(x,z,w,d,2.28,.19,'seat')||
      !free(x+si,z+co,1.18,1.18,2.17,.059,'seat')||!free(X,Z,.89,.89,2.27,.14,'seat'))return;
   const o=anchor(null,'bench',x,.434,z,w,.153,d,0xa4774d);
   const tone=mark(x,z)>.43?[0xae7951,0xbb8559,0xb78354]:[0x946645,0xa1714a,0xb37a48];
   const slat=(u,y,v,l,h,b,c,t=51,rx=0)=>form(o,x+co*u+si*v,y,z-si*u+co*v,l,h,b,c,t,a,rx,0,1.38,1,1,street);
   for(let i=0;i<4;i++)slat(0,.461,-.219+.151*i,2.247,.083,.129,tone[i%3]);
   for(let i=0;i<3;i++)slat(0,.682+i*.132,-.291-i*.026,2.246,.107,.073,tone[2-i],51,-.136);
   for(let s of [-1,1]){
      slat(.876*s,.226,0,.105,.446,.527,0x21373d,4);
      slat(.876*s,.718,-.39,.103,.643,.074,0x263f42,4,-.131);
      slat(1.074*s,.561,.018,.049,.373,.066,0x263f42,4);
      slat(1.074*s,.73,-.093,.071,.071,.475,0x31474a,4)
   }
   addOutdoorSeat(o,a,title);size.seats++
 }
 function span(x,z,X,Z,a,w=1,h=.818,n=4.68,flowers=false){
   const length=hypot(X-x,Z-z),total=max(1,ceil(length/n));
   for(let k=0;k<total;k++){
     const t=(k+.5)/total;
     bed(mix(x,X,t),mix(z,Z,t),length/total,a,w,h,flowers&&k%3===1)
   }
 }
 function campus(){
   // D4: a low evergreen wall immediately behind the west parking stalls.
   // Keep the pedestrian crossing and the two access ramps open. The
   // former garage opening now has short planters either side of a path.
   const westRows=[[-204,-178],[-169,-148],[-138,-114],[-94,-65],[-58,-32],[-21,3],[8,26],[46,73],[88,111],[116,136],[154,161.45],[172.2,187.5],[194.8,225.34],[232,243.11]];
   for(const [lo,hi] of westRows){
     span(-182.11,lo,-182.11,hi,-HPI,1.051,.973,3.798);
     const count=max(1,floor((hi-lo)/8));
     for(let j=0;j<count;j++)canopy(-182.06,lo+(j+.48)*(hi-lo)/count,j%6===5?2:0,1.104,true)
   }
   for(const [lo,hi] of [[161.54,165.11],[168.72,172.11]])
     span(-182.11,lo,-182.11,hi,-HPI,1.047,.714,3.8,true);
   // Tall, irregular camphors between the existing lower tree crowns.
   for(let z of [155.56,178.55,201.54,213.04,224.53])canopy(-182.06,z,0,1.164,true);
   for(let x of [-193.096,-213.582]){
     for(const [lo,hi] of [[-226,-158],[-147,-116],[-90,-35],[-19,26],[45,75],[87,119],[128,137],[155,186.4],[196,225],[235,254]]){
       span(x,lo,x,hi,-HPI,1.274,.911,5.31,true);
       for(let z=lo+3.24;z<hi-2;z+=9.94){
          const xx=x+(x<-203?-1:1)*.328;
          canopy(xx,z,mark(x,z)>.782?3:2,.947,true)
       }
     }
   }
   // Small gardens on the building side. Keep the west lobby sightline and
   // the two pedestrian routes between x=-163.8 and x=-158.8 unobstructed.
   for(let z of [162.43,173.91,201.57,212.14,222.91])bench(-165.847,z,HPI,'D4 · 树荫长椅');
   for(let [lo,hi] of [[155.94,160.58],[164.2,171.71],[175.71,178.73],[196.67,199.36],[203.43,210.31],[214.15,220.83],[224.87,226.79]]){
     span(-165.771,lo,-165.771,hi,-HPI,1.124,.694,3.93,true)
   }
   for(let z of [158.17,169.14,178.17,198.54,206.32,217.94,224.07])canopy(-165.82,z,1,.968,true);
   // The inner row follows the grass at the foot of D4. Leave open both
   // entrance ramps, the crossings and the service lane south of the wall.
   for(let z of [157.69,171.24,178.45,202.38,209.41,223.59])canopy(-157.49,z,1,.913,true);
   for(const [lo,hi] of [[155.61,159.72],[168.45,179.93],[201.41,225.58]])span(-157.42,lo,-157.42,hi,-HPI,1.182,.334,3.74);
   // Seating pairs near the D and C courtyard walks. No changes to the
   // playable equipment in the central garden or the western ramp.
   for(const [x,z,a] of [
     [-165.82,-46,HPI],[-165.82,-6,HPI],[-165.82,63,HPI],[-165.82,99,HPI],
     [-188.49,-48,HPI],[-188.49,109,HPI],[-188.49,167,HPI],[-188.49,215,HPI],
     [-216.08,-55,-HPI],[-216.08,84,-HPI],[-216.08,173,-HPI],[-216.08,216,-HPI],
     [-87.29,173.13,HPI],[-87.18,204.82,HPI],[-125.83,235.33,PI],[-116.41,235.33,PI],
     [-53.39,99.26,0],[-33.41,101,0],[-47.426,202.132,0],[-31.949,195.12,0]
   ])bench(x,z,a,x< -203?'C 区 · 林荫路':'D 区 · 林荫路');
   for(let side of [-1,1]){
      const x=side<0?-81.581:-68.324;
      for(let [lo,hi] of [[-97,-76],[-66,-58],[-44,-35],[-21,-12],[3,24],[45,56],[67,75],[88,96],[109,133],[155,160],[178,185],[198,207],[219,230]]){
         if(side<0&&lo>150)continue;
         span(x,lo,x,hi,-HPI,.929,.741,4.79);
         for(let z=lo+2.14;z<hi-2;z+=9.2)canopy(x,z,mark(x,z)>.91?3:2,.962,true)
      }
   }
 }
 function* walks(){
   const {roads,avenueX,nodes,localNodes,stations}=RoadReal;
   const stops=MetroMap.stops.flatMap(r=>r.exits);
   const major=new Set(['t1','t2','t3','t4','t4e','t5','t4bend','huafu','yuanda','trade','jitai','westpark','jinyue','business']);
   const rim=new Set(['d-east','d-court','d-south','c-ring','bank-d','bank-e','tuoxin']);
   const junction=(x,z)=>
     abs(x-avenueX(z))<46.69||
     nodes.some(q=>abs(q.x-x)<51&&abs(q.z-z)<q.span*.5+12)||
     localNodes.some(q=>abs(q.x-x)<q.wide*.5+8.76&&abs(q.z-z)<q.span*.5+8.51)||
     stops.some(q=>abs(x-q.x)<12.2&&abs(z-q.z)<12.2)||
     stations.some(q=>abs(x-q.x)<12.2&&abs(z-q.z)<12.2)||
     districts.some(q=>abs(q.a-x)<6&&abs(q.b-z)<6)||
     (x>-218&&x< -138&&z>144&&z<238);
   const sites=[];
   function strip(q,perimeter,priority){
     const pts=q.pts,Ls=[0];let len=0;
     for(let i=1;i<pts.length;i++){
       len+=hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
       Ls.push(len)
     }
     if(len<22)return;
     const gap=perimeter?9.66:priority?14.15:28.3;
     const start=5+mark(...pts[0],7)*gap;
     let i=1;
     for(let j=0,s=start;s<len-6;s+=gap,j++){
       while(i<Ls.length-1&&Ls[i]<s)i++;
       const [x0,z0]=pts[i-1],[x1,z1]=pts[i],D=Ls[i]-Ls[i-1];
       if(D<.01)continue;
       const dx=(x1-x0)/D,dz=(z1-z0)/D,u=s-Ls[i-1],cx=x0+u*dx,cz=z0+u*dz;
       if(!perimeter&&!priority&&mark(cx,cz,39)<.22)continue;
       const side=j%2?1:-1;
       for(let pass=0;pass<(perimeter||priority&&j%3===0?2:1);pass++){
          const sign=pass?-side:side,px=dz*sign,pz=-dx*sign;
          const row=perimeter?max(q.width*.5+.829,q.drive*.5+2.26):max(q.width*.5-1.19,q.drive*.5+1.819);
          const x=cx+px*row,z=cz+pz*row;
          if(!path(x,z,1.31)||junction(x,z))continue;
          const m=mark(x,z,11),angle=atan2(px,pz);
          if(perimeter&&q.id!=='tuoxin'&&q.id!=='d-south'&&q.id!=='d-court'&&j%6!==2){
             const ax=atan2(-dz,dx);
             for(let k of [-1,1])bed(x+k*dx*2.415,z+k*dz*2.415,4.832,ax,.956,.803,k>0&&j%4===1)
          }
          if((perimeter?j%5===0:j%9===5)&&m>.22&&q.id!=='tuoxin'){
             bench(x+dx*3.271,z+dz*3.271,angle,q.name+' · 街角长椅')
          }
          if(q.id!=='tuoxin')sites.push({x,z,angle,name:q.name,t:mark(x,z,613)});
          const species=m>.957?4:m>.836?3:m>.623?1:m>.347?2:0;
          canopy(x,z,species,perimeter?.994:.887+.163*mark(x,z,9),perimeter)
       }
     }
   }
   for(const q of roads)if(rim.has(q.id)){strip(q,true,true);yield}
   for(const q of roads)if(major.has(q.id)){strip(q,false,true);yield}
   for(const q of roads)if(!major.has(q.id)&&!rim.has(q.id)&&['local','street','major'].includes(q.kind)){strip(q,false,false);yield}
   amenities(sites)
 }
 /* @include city/roads/wayside.js */
 function build(){for(const _ of buildSteps()){}}
 function* buildSteps(){
   size={trees:0,beds:0,metres:0,seats:0,vending:0,bin:0};
   campus();yield;yield* walks();size.metres=round(size.metres)
 }
 return {build,buildSteps,report:()=>({...size,crowns:crowns.size})}
})();

