function riverBearing(x,z){
 let id=1,low=Infinity;
 for(let i=1;i<stream.length-1;i++){
   const l=hypot(stream[i][0]-x,stream[i][1]-z);
   if(l<low){id=i;low=l}
 }
 const a=stream[id-1],b=stream[id+1];return atan2(b[0]-a[0],a[1]-b[1])
}
function footDeck(cx,cz,angle,length,width,y){
 const co=cos(angle),si=sin(angle),xmax=.5*(abs(co)*length+abs(si)*width),zmax=.5*(abs(si)*length+abs(co)*width);
 const o=anchor(null,'bridge',cx,y-.172,cz,xmax*2,.344,zmax*2,0xbcc8ca);
 o.deck=true;o.top=y;passages.push({cx,cz,length,width,height:y,co,si,xmax,zmax,links:[o]});return o
}
function bridge(u,v,angle=0,length=57,width=8.4,height=4.13,flat=11.74){
 const cx=MX(u),cz=MZ(v),co=cos(angle),si=sin(angle);
 let count=ceil(length/1.09),span=length/count,xmax=.5*(abs(co)*length+abs(si)*width),zmax=.5*(abs(si)*length+abs(co)*width);
 const b={cx,cz,length,width,height,co,si,xmax,zmax,links:[]};passages.push(b);
 const up=q=>max(.036,height*clamp((length*.5-abs(q))/(length*.5-flat)));
 for(let i=0;i<count;i++){
   const q=(i+.5-count*.5)*span,px=cx+q*co,pz=cz+q*si,top=up(q),bottom=top-.37;
   const o=anchor(null,'bridge',px,top-.19,pz,abs(co)*span+abs(si)*width,.38,abs(si)*span+abs(co)*width,0x6e838a);
   o.deck=true;o.top=top;b.links.push(o);
   let r=Math.atan((up(q+span*.5)-up(q-span*.5))/span);
   form(o,px,top-.202,pz,span/cos(r)+.048,.39,width,0xd7dfe6,1,-angle,0,r);
   for(let side of [-1,1]){
     const shift=(a,y,w,d,c,t=0)=>form(o,px-a*si,top+y,pz+a*co,span/cos(r)+.037,w,d,c,t,-angle,0,r);
     shift(.122*side,.018,.027,.085,0xffc851);
     shift((width/2-.7)*side,.015,.029,.11,0xf8f6da);
     const first=o.draw.length;
     shift((width/2-.17)*side,.094,.42,.43,0xe4dfd0,48);
     shift((width/2-.14)*side,.81,.104,.147,0x147887,4);
     if(i%2===0)form(o,px-(width*.5-.14)*si*side,top+.51,pz+(width*.5-.14)*co*side,.076,.69,.142,0x3a747f,4,-angle);
     Streetscape.take(o,first,'rampRail')
   }
   if((i===floor(count*.21)||i===floor(count*.79))&&!isRiver(px,pz)){
      for(let side of [-1,1])piece(null,'girder',px-side*width*.36*si,bottom*.5,pz+side*width*.36*co,.94,max(.17,bottom),1.01,0x879494,48,0,-angle);
      form(o,px,top-.51,pz,1.61,.59,width,0x788b91,48,-angle)
   }
 }
}
function elevatedRoad(p,width,h){
 const route=spline(p,8.5),spans=[],supports=[];
 for(let i=1;i<route.length;i++){
    const x1=MX(route[i-1][0]),x2=MX(route[i][0]),z1=MZ(route[i-1][1]),z2=MZ(route[i][1]),x=(x1+x2)*.5,z=(z1+z2)*.5;
    const t=atan2(z1-z2,x2-x1),len=hypot(x2-x1,z1-z2);
    const o=piece(null,'span',x,h-.52,z,len+.33,1.06,width,0xa1a29e,48,0,t,3,1);
    track.push(o);spans.push(o);o.supports=[];
    const mv=(u,v,y,w,H,d,c,id=0)=>form(o,x+u*cos(t)+v*sin(t),h+y,z-u*sin(t)+v*cos(t),w,H,d,c,id,t);
    mv(0,0,.04,len+.26,.09,width-.27,0xbac0c6,1);
    const divider=o.draw.length;
    mv(0,0,.156,len+.2,.25,.23,0xedb145);
    Streetscape.take(o,divider,'curb','stone');
    for(let s of [-1,1]){
       const first=o.draw.length;
       mv(0,s*(width/2-.25),.32,len+.16,.65,.42,0xbbbebf,48);
       mv(0,s*(width/2-.25),.77,len+.18,.131,.13,0x2b706f,5);
       Streetscape.take(o,first,'rampRail');
       mv(0,s*(width*.24),.11,len*.51,.036,.14,0xfff9da);
       mv(0,s*(width*.34),-1.06,len+.2,.34,.87,0x59686e,48);
    }
    if(i%3===1&&abs(x-avenueX(z))>12&&!isRiver(x,z)){
       const support=piece(null,'girder',x,(h-1)/2,z,1.29,h-1,2.4,0xa8afb1,48,0,t);
       form(support,x,h-1.61,z,2.29,.63,width*.84,0x9ea3a7,48,t);
       form(support,x,.58,z,2.58,1.15,3.81,0x7a7f81,48,t);
       supports.push(support)
    }
    if(i%8===4){
       mv(0,width/2+.11,-.26,4.4,1.33,.13,0xffffff,110);
       const first=o.draw.length;
       mv(-.51,width/2-.14,2.85,.1,5.66,.11,0x425664);
       mv(-.51,width/2-1.38,5.64,.14,.19,2.8,0x364c52);
       Streetscape.take(o,first,'lamp')
    }
 }
 for(let o of spans){
   o.supports=supports.filter(s=>abs(s.x-o.x)<19);
   if(!o.supports.length)o.supports=null
 }
 flyovers.push(route)
}
function roadsideBoard(x,z,id,a=0,w=5){
 const o=piece(null,'pole',x,2.59,z,.18,5.18,.22,0x3b555b,4);
 const f=(d,y,W,H,D,c,t=0)=>form(o,x+d*sin(a),y,z+d*cos(a),W,H,D,c,t,a);
 f(0,.43,.497,.84,.55,0x747e81,48);f(0,4.45,w+.17,1.42,.24,0xdae1de);f(.15,4.45,w,1.34,.09,0xffffff,id);
 form(o,x-sin(a)*.15,4.45,z-cos(a)*.15,w,1.34,.09,0xffffff,id,a+PI);
 return o
}
function entrance(u,v,k,angle=0){
 const b=site(k===95?'世纪城站':k===124?'天府三街站':'天府五街站',MX(u),MZ(v),6.31,3.46,3.7,1,angle,'station');
 blockAt(b,0,'floor',0,.171,0,6.45,.37,3.72,0x596979,58);
 for(let s of [-1,1]){
  blockAt(b,0,'wall',s*3.06,1.52,0,.26,2.96,3.4,0x75bfd1,6);
  for(let k of [-1,1])blockAt(b,0,'core',s*3.08,1.52,k*1.64,.22,3.11,.22,CREAM,5)
 }
 blockAt(b,0,'wall',0,1.51,-1.66,6.16,3,.17,0xb1d2e5,65);
 blockAt(b,0,'floor',0,3.1,0,6.66,.28,4.24,0xb0c4c9,5);
 boardAt(b,0,0,2.93,2.09,5.98,1.01,k);
 for(let i=0;i<6;i++)blockAt(b,0,'trim',0,.18+i*.19,1.33-i*.479,5.79,.286,.49,0x64788b,48)
}
function elm(x,z,r=1,flavor=0){
 for(let d of districts){
   const dx=d.x-d.a,dz=d.z-d.b,t=clamp(((x-d.a)*dx+(z-d.b)*dz)/(dx*dx+dz*dz||1),0,.73);
   if(hypot(d.a+t*dx-x,d.b+t*dz-z)<(d.id===15||d.id===16?4.1:2.85))return
 }
 if(sprays.some(o=>hypot(o.x-x,o.z-z)<8))return;
 const o=anchor(null,'tree',x,2.43*r,z,.396,4.84*r,.45,0x59422f);
 form(o,x,1.87*r,z,.28*r,3.81*r,.32*r,0x594535,51,0,0,.04,1,3);
 const alt=flavor===1,amber=flavor===2;
 const a=amber?[0xecac38,0xf7c53f,0xe8a532]:alt?[0xde7d69,0xed9b7d,0xe8a78f]:[0x51964b,0x649e3e,0x559554,0x398552,0x689d48,0x89ac46];
 const color=pick(a);
 for(let j=0;j<5;j++){
   const u=j*2.562,A=j?1.26:0,B=j?1.86:2.69;
   form(o,x+sin(u)*r*A,r*(j===0?5.28:3.77+.51*sin(u)),z+cos(u)*r*A,B*r,(j?1.92:2.43)*r,B*r,j===0?pick(amber?[0xffd561,0xffda65]:alt?[0xffcca6,0xf8c292]:[0x8fbc44,0x98c94f,0x88ad40]):color,52,rr(-.31,.31),.07,.04,1,1,j?.88:1)
 }
 greenings.push(o)
}
function parkBench(x,z,a,title){
 const p=piece(null,'bench',x,.41,z,2.22,.187,.71,0xbc8050,51,0,a);
 const f=(u,y,v,w,h,d,c,t=51)=>form(p,x+cos(a)*u+sin(a)*v,y,z-sin(a)*u+cos(a)*v,w,h,d,c,t,a);
 for(let s of [-1,1]){f(.91*s,.25,0,.113,.47,.58,0x203f49,4);f(.91*s,.696,-.313,.118,.93,.095,0x293746,4)}
 f(0,.955,-.31,2.3,.42,.121,0x986139);addOutdoorSeat(p,a,title);return p
}
function decorateStreets(){
 for(let i of [0,1,2,4,6,8,9,10,11,12,15,16,25,27,30,37,38,43,55,56,57,58,61,63,65,67,69,70,75,76,78,82]){
   const {w,p}=roadways[i];
   for(let j=1;j<p.length-1;j+=i===0?3:4){
    let q=p[j-1],v=p[j+1],a=atan2(v[0]-q[0],q[1]-v[1]);
    for(let t of [-1,1]){
      const s=(w*.5+2.96)*t,x=MX(p[j][0]+s*cos(a)),z=MZ(p[j][1]+s*sin(a));
      if(typeof guixiClear==="function"&&guixiClear(invU(x),invV(z),3))continue;
      if(ranStep(x,z)||obAt(x,.05,z,.86,4.32)||isRiver(x+2,z)||isRiver(x-2,z))continue;
      if(j%7===0||i===0&&j%4===0)lamp(x,z,-a-HPI*t,false);
      else if(i===0||rnd()<.82)elm(x,z,rr(.81,1.14),i===0&&rnd()<.43||i===11?2:0)
    }
   }
 }
 for(let [v,id] of [[276,106],[354,113],[468,107],[554,83],[648,108],[756,109]]){
   let x=MX(avenue(v)),z=MZ(v);
   for(let s of [-1,1]){
     lamp(x+s*11.8,z+s*6.64,-HPI*s,true);
     roadsideBoard(x+s*12.33,z+12.36*s,id,s>0?0:PI,5.35);
     roadsideBoard(x-16*s,z+5.76*s,82,-HPI*s,4.51);
     hydrant(x+15.41*s,z+6.5*s)
   }
 }
 for(let i=0;i<stream.length;i+=3){
   const p=stream[i],q=stream[min(i+1,stream.length-1)],a=atan2(q[0]-p[0],p[1]-q[1]);
   for(let s of [-1,1]){
    const x=MX(p[0]+s*(widthOfRiver(stream,22.7,p[1])*.5+4.22)*cos(a)),z=MZ(p[1]+s*(widthOfRiver(stream,22.7,p[1])*.5+4.22)*sin(a));
    if(typeof guixiClear==="function"&&guixiClear(invU(x),invV(z),3))continue;
   if(z<north+4||z>coast-13||ranStep(x,z)||obAt(x,.12,z,1,3.4)||bridgeTop(x,z)>-.1)continue;
    if(i%12===0)parkBench(x,z,-a+(s>0?-HPI:HPI));else elm(x,z,rr(.73,1.17),rnd()<.17?1:0)
   }
 }
 for(let [u,v,w,h] of parks)for(let k=0;k<w*h/268;k++){
   const x=MX(rr(u,u+w)),z=MZ(rr(v,v+h));
   if(typeof guixiClear==="function"&&guixiClear(invU(x),invV(z),3))continue;
   if(z<north+.24||z>coast-18||x<west+2||x>east-2||ranStep(x,z)||obAt(x,.14,z,1.31,3.4)||abs(x)<23&&abs(z)<37)continue;
   elm(x,z,rr(.57,1.25),rnd()<.12?1:0)
 }
 const edge=(z,s,r=3.82)=>-12.94+.03086*z+s*r;
 for(let [s,z,t] of [[-1,18.3,0],[1,17.5,2],[-1,-2.63,2],[1,-7.7,1],[-1,-15.2,0],[1,13.8,0],[1,26,2],[-1,34,0],[-1,25.34,0],[1,35,1],[1,-23,0],[-1,-20,0]]){
    let x=edge(z,s,4.04);
    if(!obAt(x,.12,z,.32,2.4))elm(x,z,.76,t)
 }
 lamp(-16.83,4.92,HPI,true);lamp(-9.13,-3.81,-HPI,true);
 for(let z of [-18.2,20.97,32.5])for(let s of [-1,1])lamp(edge(z,s),z,-s*HPI,false);
 hydrant(-16.32,15.74);hydrant(-9.04,11.96);
 roadsideBoard(-15.53,6.49,80,.203,3.38);parkBench(-16.58,9.43,HPI);
 parkBench(-8.44,29.34,-HPI);
 for(let s of [-1,1])for(let z of [17.4,23.53,31,36.21,-17.1,-5.42]){
   const x=edge(z,s,4.34);if(obAt(x,.07,z,.55,1.65))continue;
   const o=piece(null,'bench',x,.24,z,.64,.46,1.82,0x9c9e92,48,0,-.031);
   for(let j=-1;j<2;j++){
    form(o,x,.63,z+.53*j,.53,.42,.611,0x498140,52,rr(-.2,.2));
    form(o,x,.89,z+.51*j,.21,.16,.23,s<0?0xffae37:0xd56574)
   }
 }
}
function streets(){
 for(let c of [
   [588,273,-.061,61,10.42],[500,547,-.061,58,8.91],[574,468,1.34,58,8.87],
   [421,853.8,1.529,83.3,17.81,4.13,21.21],[294.9,989.53,-.023,57,10.62,4.13,12.83],[330,1050,0,63,8.33,4.13,14.51]
 ])bridge(...c);
 if(typeof guixi==="function")guixi();else{elevatedRoad(expressPts,9.76,7.26);elevatedRoad(expressBranch,6.47,6.19)}
 entrance(385,400,95,HPI);entrance(429,561,124,-HPI);entrance(398,732,125,HPI);
}


