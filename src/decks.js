// Surface grade and markings share the same polyline as suspension contacts, traffic and demolition.
const ventCuts=[],viaCells=new Map(),viaRoutes=[];
for(const q of RoadReal.tunnels)for(let pair of [[0,3],[4,7]]){
 const a=q.pts[pair[0]],b=q.pts[pair[1]];ventCuts.push(new T.Vector4(a[0],a[1],(b[0]-a[0])/(b[1]-a[1]),b[1]))
}
uniforms.portals={value:ventCuts};
function portalSlot(x,z){
 if(D4Access.open(x,z))return true;
 if(x< -740||x> -530||z>=-1850)return false;
 for(const s of ventCuts)if(z>s.y&&z<s.w&&abs(x-s.x-(z-s.y)*s.z)<17.15)return true;
 return false
}
function tunnelLevel(x,z,width=17.15){
 if(x<-740||x>-530||z>-1850)return null;
 for(const q of RoadReal.tunnels){
    const pts=q.pts;if(z<pts[0][1]||z>pts[pts.length-1][1])continue;
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i];if(z>b[1])continue;
      const u=(z-a[1])/(b[1]-a[1]);return abs(x-mix(a[0],b[0],u))>width?null:mix(a[2],b[2],u)
    }
 }
 return null
}
const dkHash=(x,z)=>floor(x/21)*8192+floor(z/21);
function deckBrowser(x,z,h,underground=false,dismantled=null){
 const parts=viaCells.get(dkHash(x,z));if(!parts)return null;
 let level=null,blend=1e4;
 for(let b of parts){
   if(b.below!==underground)continue;
   const X=x-b.x,Z=z-b.z;let u=X*b.co+Z*b.si,v=Z*b.co-X*b.si;
   if(abs(u)>b.half+b.ext||abs(v)>b.width*.5+.055)continue;
   const y=b.y+u*b.grade;
   if(y>h+.005)continue;
   const o=b.panels[clamp(floor((v/b.width+.5)*b.panels.length),0,b.panels.length-1)];
   if(o.dead){if(underground&&dismantled&&abs(u)<b.half+.07)dismantled.value=true;continue;}
   const d=max(0,abs(u)-b.half);
   // A bend's miter may overlap another road several metres below it. Resolve floors
   // before choosing the cleanest segment seam, subject to the caller's ride height.
   if(level===null||(abs(level-y)>1.75?y>level:d<blend-.04||abs(d-blend)<.05&&y>level)){level=y;blend=d}
 }
 return level
}
function deckSurface(x,z,h) {
 if(x< -740||x> -530||z>=-1850)return null;
 if(h>=-.021&&!portalSlot(x,z)&&paved(x,z))return null;
 const gone={value:false};
 const y=deckBrowser(x,z,h,true,gone);
 if(y!==null||gone.value||!portalSlot(x,z))return y;
 const y0=tunnelLevel(x,z,18.22)??0;return y0<=h+.036?y0:null
}
function bridgeTop(x,z,h=1e4){
 let y=deckBrowser(x,z,h);
 const road=CDRoads.deck(x,z,h);
 if(road!==null)y=y===null?road:max(y,road);
 if(typeof FlightPark!=='undefined'){const t=FlightPark.top(x,z,h);if(t>0)y=y==null?t:max(y,t)}
 return y===null?-3:y
}
function indexDeck(b){
 const dx=b.half+b.ext,w=abs(b.co)*dx+abs(b.si)*b.width*.5+1,d=abs(b.si)*dx+abs(b.co)*b.width*.5+1;
 for(let i=floor((b.x-w)/21);i<=floor((b.x+w)/21);i++)for(let j=floor((b.z-d)/21);j<=floor((b.z+d)/21);j++){
   const id=i*8192+j;let row=viaCells.get(id);if(!row)viaCells.set(id,row=[]);row.push(b)
 }
}
// Local U runs along the grade. The broad phase encloses the entire slope,
// while a vehicle only sees the height at its own contact point.
function roadProfile(o,co,si,length,width,height,grade){
 o.ow=length;o.od=width;o.oc=co;o.os=-si;
 o.roadGrade=grade;o.roadHeight=height;
 o.h=height+abs(grade)*length;
 return o
}
function roadTrim(row,panel,from,kind,height,lamp=null){
 const draw=panel.draw.slice(from);
 if(draw.length)(row.trim||(row.trim=[])).push({panel,draw,kind,height,lamp})
}
// LaneArt first cuts openings where ramps merge and mitres the remaining
// strips. Give only the surviving meshes a separate, breakable body.
// Taking out a rail must not remove the driveable slab beneath it.
function sealRoadTrim(){
 for(const {steps} of viaRoutes)for(const row of steps){
   const {x,y,z,co,si,grade}=row;
   for(const panel of row.panels)for(const o of panel.footRails||[]){
     if(o.type==='pole'&&!o.solid){o.solid=true;o.roadKind='sign'}
   }
   for(const {panel,draw,kind,height,lamp} of row.trim||[]){
     const first=draw[0];
     if(panel.dead||!panel.draw.includes(first)){
       if(lamp){const i=lamps.indexOf(lamp);if(i>=0)lamps.splice(i,1)}
       continue
     }
     const a=originalElements(first),X=a[12],Z=a[14],u=(X-x)*co+(Z-z)*si,v=(Z-z)*co-(X-x)*si;
     const span=hypot(a[0],a[2]),width=hypot(a[8],a[10]);
     const pole=kind==='lamp',post=kind==='pillar',verge=kind==='hedge';
     const type=pole?'pole':post||verge?kind:'guardrail';
     const Y=pole||post?a[13]:y+u*grade+height*.5;
     const o=anchor(null,type,X,Y,Z,abs(co)*span+abs(si)*width,height,abs(si)*span+abs(co)*width,first.c);
     roadProfile(o,co,si,span,width,height,pole||post?0:grade);
     o.roadPiece=kind;
     if(pole){o.roadKind='lamp';lamp.o=o}
     else if(verge){o.roadLow=true;o.fracture='foliage'}
     else{o.lowSolid=true;o.fracture=kind==='rail'?'metal':'stone'}
     if(kind==='rail'||kind==='median'){
       // Include the extra reflectors fitted after the concrete strip.
       for(const r of panel.draw){
         const e=originalElements(r),d=(e[12]-x)*co+(e[14]-z)*si,h=e[13]-y-d*grade;
         if(h<.14||h>1.23||abs((e[14]-z)*co-(e[12]-x)*si-v)>width*.5+.16)continue;
         if(!draw.includes(r))draw.push(r)
       }
     }
     o.draw=draw.filter(r=>panel.draw.includes(r));
     panel.draw=panel.draw.filter(r=>!o.draw.includes(r));
     (panel.footRails||(panel.footRails=[])).push(o)
   }
   row.trim=null
 }
}
function buildViaduct(route){
 const under=route.kind==='tunnel',walk=route.kind==='walk',junction=route.kind==='ramp',avenue=route.id==='tianfu',bridge=route.kind==='bridge';
 const width=route.width,verts=route.pts,steps=[],points=[],cs=[];
 // Cubics are only used around hand-drawn turns. Flat tunnel vertices keep their engineering grades.
 let total=0;
 for(let i=0;i<verts.length-1;i++){
   let a=verts[i],b=verts[i+1];const D=hypot(a[0]-b[0],a[1]-b[1]);if(D<.09)continue;
   const count=ceil(D/(walk?4.2:junction?6.5:under?8.3:9.92));
   for(let k=0;k<count;k++){
     let t=k/count;points.push([mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t),total+D*t])
   }
   total+=D
 }
 points.push([...verts.at(-1),total]);let pierAt=route.firstPier??27,lightAt=13;
 const lanes=route.lanes,orange=0xf7a531;
 for(let i=0;i<points.length-1;i++){
   const a=points[i],b=points[i+1],p=points[max(0,i-1)],n=points[min(i+2,points.length-1)];
   const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz),co=dx/len,si=dz/len,y=(a[2]+b[2])*.5,x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5,angle=atan2(dz,dx);
   const grade=(b[2]-a[2])/len,pitch=Math.atan(grade),long=len/cos(pitch);
   const change=a=>abs(Math.tan(clamp(a,-1.4,1.4)*.5));
   const start=i?change(ang(angle,atan2(a[1]-p[1],a[0]-p[0]))):0;
   const end=i+2<points.length?change(ang(angle,atan2(n[1]-b[1],n[0]-b[0]))):0;
   const gap=max(start,end),ext=min(gap*width*.52+0.08,5.51);
   const row={x,z,y,co,si,half:len*.5,width,grade,below:under,ext,panels:[]};
   indexDeck(row);steps.push(row);
   const make=(o,v,h,w,d,c,t=0,ox=0,span=long,u=1,V=1,shade=1)=>form(o,x+ox*co-v*si,y+h+ox*grade,z+ox*si+v*co,span,w,d,c,t,-angle,0,pitch,u,V,shade);
   const count=ceil(width/(walk?4.8:8.64)),cell=width/count,thick=walk?.365:under?.5:.76;
   const closed=under&&z>=route.cover[0]&&z<=route.cover[1];
   for(let q=0;q<count;q++){
     const v=(q+.5)*cell-width*.5,w=long+min(9.85,(abs(v)+cell*.5)*gap*2+.085);
     const slab=anchor(null,'bridge',x-v*si,y-thick*.5,z+v*co,w*abs(co)+cell*abs(si),thick+abs(w*grade),w*abs(si)+cell*abs(co),walk?0xbba88a:0x999c9b);
     roadProfile(slab,co,si,w*cos(pitch),cell+.018,thick,grade);
     slab.top=y;slab.deck=true;slab.via=route.id;row.panels.push(slab);
     make(slab,v,-thick*.5-.001,thick,cell+.018,walk?0xcdc6b9:0xffffff,walk?48:260+lanes,0,w,walk?1:width,walk?1:q,closed?.75:1);
     if(!under&&y>1.48&&q%2)make(slab,v,-thick-.21,.42,1.12,0xa3a8a8,48,0,w,1,1,.86)
   }
   for(const side of [-1,1]){
     const slab=side<0?row.panels[0]:row.panels[count-1];
     const at=side*(width*.5-.23),cover=long+2*ext;
     if(route.lantern){
       if(route.side)make(slab,at,.035,.094,.14,0xdfac6d,7,0,cover);
       continue;
     }
     if(!under){
       // Keep the financial district loop exits open at the bridge edge.
       if(x>524&&x<611&&z> -4092&&z< -3951&&y<3.21&&[-.5,0,.5].some(u=>
         CDRoads.intersectsOldRoad(x-at*si+u*long*co,z+at*co+u*long*si)))continue;
       const edgeStart=slab.draw.length;
       make(slab,at,.22,.55,.47,walk?0xf2e4d2:0xd6d1c4,48,0,cover);
       make(slab,at,.985,walk?.105:.175,.152,walk?0x6c6461:0x397783,4,0,cover);
       make(slab,at,.585,.056,.145,walk?0xffdc98:0xa7cad1,walk?7:4,0,cover);
       if(walk||i%2)for(let k=0;k<(walk?2:1);k++)make(slab,at,.637,.684,.098,0x5c7a80,4,len*((k+.5)/(walk?2:1)-.5),.093);
       roadTrim(row,slab,edgeStart,'rail',1.075);
       if(avenue){
         make(slab,side*35,.074,.14,9.64,0xc9c6b8,48,0,cover,4,4);
         const planter=slab.draw.length;
         make(slab,side*19.42,.113,.218,4.71,0x93937a,48,0,cover);
         make(slab,side*19.42,.384,.501,3.94,0x54793e,52,0,cover,2,1);
         roadTrim(row,slab,planter,'hedge',.635)
       }
     }else{
       const H=max(1.02,-y+(closed?-.64:.75));
       const length=cover*cos(pitch)+H*abs(sin(pitch));
       const wall=anchor(null,'lining',x-at*si,y+H*.5,z+at*co,abs(co)*length+abs(si)*.53,H,abs(si)*length+abs(co)*.53,0xc9cbc6);
       roadProfile(wall,co,si,length,.53,H+.09,grade);
       wall.roadPiece='lining';wall.lowSolid=true;wall.fracture='stone';
       make(wall,at,H*.5,H+.09,.512,0xeeeeea,48,0,cover,3,2);
       make(wall,at*.977,1.03,.47,.092,0x3099b5,4,0,cover);
       make(wall,at*.977,.415,.09,.12,0xf8c967,7,0,cover);
       if(H>3.79)make(wall,at*.976,3.51,.111,.12,0xeff8ff,7,0,cover*.52);
       if(closed){
         const ceiling=anchor(null,'trim',x-side*width*.245*si,-1.34,z+side*width*.245*co,abs(co)*cover+abs(si)*width*.5,.41,abs(si)*cover+abs(co)*width*.5,0x757879);
         roadProfile(ceiling,co,si,(cover+.05)*cos(pitch),width*.51,.42,grade);
         make(ceiling,side*width*.245,-1.34-y,.42,width*.51,0x6a6f74,4,0,cover+.05);
         for(let v of [5.22,12.87])make(ceiling,side*v,-1.59-y,.093,.33,0xfff8dd,7,0,cover*.72)
       }
     }
   }
   if(!walk&&!junction&&width>20&&!(x>524&&x<611&&z> -4092&&z< -3951&&y<3.21&&CDRoads.intersectsOldRoad(x,z))){
     const cohere=row.panels[count>>1],centerStart=cohere.draw.length;
     make(cohere,0,.34,.701,avenue||under?4.46:.5,0xababac,48,0,long+.04);
     make(cohere,0,.727,.097,avenue||under?4.48:.51,avenue?0x668040:0x8c9296,avenue?52:4,0,long+.045);
     roadTrim(row,cohere,centerStart,'median',.776);
     if(under&&closed&&i%3===0){
       const postStart=cohere.draw.length;
       make(cohere,0,3.24,5.92,1.4,0xc4cac8,48,0,1.22);
       roadTrim(row,cohere,postStart,'pillar',5.92)
     }
   }
   if(route.piers&&a[3]>=pierAt&&y>2.3&&!under){
     pierAt=a[3]+(route.pierPitch??(walk?18:34));
     for(let v of (width>50?[-26,-9,9,26]:width>14?[-width*.284,width*.284]:[0])){
       const xx=x-v*si,zz=z+v*co;
       if(!isRiver(xx,zz)&&ranStep(xx,zz)===2||overpassBelow(route,xx,zz,y)||CDRoads.intersectsOldRoad(xx,zz,isRiver(xx,zz)))continue;
       const minY=isRiver(xx,zz)?-7.8:-.2,H=y-thick-minY-.25,r=walk?.754:1.81;
       const post=piece(null,'girder',xx,minY+H*.5,zz,r,H,walk?.81:2.51,0xb1bab9,48,0,-angle,1,2);
       make(post,v,-thick-.558,.956,min(width*.8,walk?3.32:9.82),0xa1a9a9,48,0,r+.2);
       make(post,v,-thick-1.06,.17,walk?1.73:4.12,0x638281,4,0,r+.28)
     }
   }
   if(!under&&!route.lantern&&a[3]>lightAt){
     lightAt=a[3]+(walk?15:47);
     for(let s of [-1,1]){
       const at=s*(width*.5-.41),h=walk?3.06:7.67;
       const slab=s<0?row.panels[0]:row.panels[count-1];
       const bulb=at-s*.91,arm=at-s*.64,start=slab.draw.length;
       const lamp={o:slab,via:true,x:x-bulb*si,z:z+bulb*co,y:y+h-.102};
       form(slab,x-at*si,y+h*.5,z+at*co,.129,h,.137,0x40555e,4,-angle);
       form(slab,x-arm*si,y+h,z+arm*co,.285,.151,1.56,0x213e47,5,-angle);
       form(slab,lamp.x,y+h-.111,lamp.z,.269,.067,.894,0xffe8bb,7,-angle);
       lamps.push(lamp);
       roadTrim(row,slab,start,'lamp',h,lamp);
     }
   }
 }
 viaRoutes.push({route,steps,points,total})
}
function overpassBelow(route,x,z,h){
 for(let r of RoadReal.bridges){
   if(r===route)continue;
   for(let i=1;i<r.pts.length;i++){
     const a=r.pts[i-1],b=r.pts[i];
     const dx=b[0]-a[0],dz=b[1]-a[1];
     const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));
     if(mix(a[2],b[2],t)>h+1.25)continue;
     if((x-a[0]-t*dx)**2+(z-a[1]-t*dz)**2<(r.width*.5+2.36)**2)return true
   }
 }
 return false
}
// The two funnel-shaped tensile canopies share a single instanced curved membrane.
const lilyFabric=(()=>{
 const geo=new T.BufferGeometry(),ps=[],uv=[],idx=[],N=32,M=12;
 for(let k=0;k<=M;k++){
    const h=k/M,r=.101+.239*h+.226*h*h+.434*h**4;
    for(let j=0;j<=N;j++){
       let q=j*TAU/N,w=(1-.008*sin(q*8)**2)*r*.5;
       ps.push(cos(q)*w,h-.5,sin(q)*w);uv.push(j/N,h);
       if(k>0&&j<N){let b=k*(N+1)+j,a=b-N-1;idx.push(a,b,a+1,b,b+1,a+1)}
    }
 }
 for(let j=0;j<N;j++){
    let q=j*TAU/N,r=q+TAU/N,a=ps.length/3;
    ps.push(.5*cos(q),.5,.5*sin(q),.5*cos(r),.5,.5*sin(r),0,.366,0);
    uv.push(.5+.497*cos(q),1.5+.497*sin(q),.5+.497*cos(r),1.5+.497*sin(r),.5,1.5);
    idx.push(a+2,a+1,a)
 }
 // The lower ring is capped, including after the mast separates.
 const hub=ps.length/3;ps.push(0,-.5,0);uv.push(.5,0);
 for(let j=0;j<N;j++)idx.push(hub,j,j+1);
 geo.setIndex(idx);geo.setAttribute('position',new T.BufferAttribute(new Float32Array(ps),3));
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));geo.computeVertexNormals();
 return new Batch(geo,4,false,true,true)
})();
function lotusBridge(){
 const pts=bridgeFoot.map(([x,z],i)=>[x,z,.038+4.94*sin(i*PI/(bridgeFoot.length-1))]);
 // The aerial centre line begins on the road. Land at its south kerb.
 pts.splice(0,2);
 for(let i=0;i<11;i++)pts[i][2]=.038+4.94*sin(i*13/11*PI/(bridgeFoot.length-1));
 const stops=[.32,.709].map((at,k)=>{
    const i=round((bridgeFoot.length-1)*at)-2,[x,z,y]=pts[i],r=k?8.18:9.46;
    return {i,x,z,y,r,s:k?1:-1}
 });
 // Two level rest areas and a smooth approach. The north one previously
 // rose nearly half a metre above the footway at the front of its slab.
 for(const a of stops)for(const p of pts){
    const t=clamp((a.r+21.31-hypot(p[0]-a.x,p[1]-a.z))/18.28);
    p[2]=mix(p[2],a.y,t*t*(3-2*t))
 }
 const route={id:'magnolia',name:'马蹄莲人行桥',width:6.4,pts,kind:'walk',lanes:0,piers:true,lantern:true};
 buildViaduct(route);
 // A railing belongs to its half-slab. Leave side openings on both
 // pavilions, instead of carrying a solid parapet right through the seating.
 const link=viaRoutes[viaRoutes.length-1];
 let lightAt=11;
 for(const row of link.steps){
    const {x,z,y,co,si,half,ext,grade,panels}=row;
    const a=-atan2(si,co),tilt=Math.atan(grade),span=(half+ext)*2/cos(tilt);
    const light=hypot(x-pts[0][0],z-pts[0][1])>lightAt;
    if(light)lightAt+=15.7;
    for(const side of [-1,1]){
       const v=side*2.951,xx=x-v*si,zz=z+v*co,q=panels[side<0?0:1];
       const band=(u,h,w,H,d,c,t,offset=0)=>form(q,x-u*si+offset*co,y+h+offset*grade,z+u*co+offset*si,w,H,d,c,t,a,0,tilt);
       if(stops.some(p=>hypot(xx-p.x,zz-p.z)<p.r-.811))continue;
       const start=q.draw.length;
       band(v,.115,span,.238,.375,0xe6deca,48);
       band(v,.349,span,.062,.117,0xffd995,7);
       band(v,.753,span,.052,.117,0x82abb3,5);
       band(v,1.071,span,.103,.164,0x634938,4);
       for(let t of [-1,1])band(v,.637,.096,.863,.095,0x39585f,4,half*.5*t);
     // Warm strip lighting set into both fascias and a dotted blue line at deck level.
       roadTrim(row,q,start,'rail',1.123);
       band(v,-.127,span,.316,.493,0xffebcd,7.419);
       band(side*2.31,.022,.258,.02,.17,0x79b9ff,7.433);
       if(light)lamps.push({o:q,x:xx,y:y+.49,z:zz,noHalo:true,walkLight:true})
    }
 }
 for(const {x,z,y,r,s,i} of stops){
    const platform=piece(null,'bridge',x,y-.191,z,2*r,.41,2*r,0xe3d5b6,48,0,0,3,3,1,pillars);
    platform.top=y+.014;platform.deck=true;platform.via='magnolia';platform.footRails=[];
    const fixed=o=>(platform.footRails.push(o),o);
    // Match the circular deck silhouette with narrow collision strips.
    // They all reference one breakable support. Nothing remains when it falls.
    for(let m=-8;m<=8;m++){
       const d=2*r/17,u=m*d,h=Math.sqrt(max(.1,r*r-u*u));
       indexDeck({x,z:z+u,y:y+.014,co:1,si:0,half:h,width:d,grade:0,below:false,ext:0,panels:[platform]})
    }
    const mastX=x+s*3.866;
    const height=s<0?10.46:9.85;
    const mast=fixed(anchor(null,'girder',mastX,y+height*.5,z,1.955,height,1.914,0xf6efdd));
    form(mast,mastX,y+height*.5+.273,z,height*1.482,height,height*1.316,0xfff6eb,48.44,-.187,0,0,1,1,1,lilyFabric);
    for(const [H,R,D,C,F] of [[.141,3.07,.292,0x7d8078,48],[.363,2.686,.214,0x9d7845,4],[.488,2.31,.073,0xfff0ce,7]]){
       form(mast,mastX,y+H,z,R,D,R,C,F,0,0,0,1,1,1,pillars)
    }
    // The two calla flowers share the membrane's own generator curve.
    // Slender ribs meet a brass lip and a warm line light, even in side view.
    const petalPoint=(angle,h)=>{
      const rr=.5*height*(.101+.239*h+.226*h*h+.434*h**4);
      const u=rr*1.482*cos(angle),v=rr*1.316*sin(angle);
      return [mastX+u*cos(.187)-v*sin(.187),y+.273+height*h,z+v*cos(.187)+u*sin(.187)]
    };
    const seam=(a,b,e,d,c,t)=>{
      const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2];
      form(mast,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,e,d,hypot(X,Y,Z)+.018,c,t,atan2(X,Z),-atan2(Y,hypot(X,Z)))
    };
    for(let j=0;j<32;j++){
      const q=TAU*j/32,t=q+TAU/32;
      seam(petalPoint(q,1),petalPoint(t,1),.119,.122,0xb48c50,5);
      seam(petalPoint(q,.996),petalPoint(t,.996),.161,.059,0xffecbe,7.419);
      if(j%4===0)for(let k=0;k<9;k++)
        seam(petalPoint(q,k/9),petalPoint(q,(k+1)/9),.072,.064,0xb8b5a5,5)
    }
    for(let j=0;j<48;j++){
      const q=TAU*j/48,l=r-.99;
      form(platform,x+cos(q)*l,y+.029,z+sin(q)*l,l*.133,.018,.068,0x936846,4,HPI-q);
      if(j%3===0){
         const a=q+.069;
         form(platform,x+(l-.392)*cos(a),y+.029,z+(l-.392)*sin(a),.08,.022,.705,0xc8b48c,48,HPI-a)
      }
    }
    lamps.push({o:mast,x:mastX,z,y:y+.655,noHalo:true,calyx:true});
    const passes=([xx,zz])=>pts.slice(max(0,i-4),i+5).some(([u,v])=>hypot(xx-u,zz-v)<3.512);
    for(let j=0;j<24;j++){
       const q=TAU*j/24,dx=cos(q),dz=sin(q),face=HPI-q;
       form(platform,x+dx*(r-.995),y+.04,z+dz*(r-.995),.232,.039,.113,0x79bcff,7.433,face);
       const xx=x+dx*(r-.389),zz=z+dz*(r-.389);
       if(passes([xx,zz]))continue;
       const W=(r-.354)*.267;
       const rail=fixed(piece(null,'trim',xx,y+.608,zz,W,1.155,.127,0x78afb7,6,0,face));
       form(rail,xx,y+1.148,zz,W+.048,.104,.181,0x835d3c,4,face);
       form(rail,xx,y+.175,zz,W+.063,.186,.224,0xffe4b7,7.419,face);
       form(rail,xx-dz*W*.481,y+.583,zz+dx*W*.481,.128,1.146,.173,0x325065,5,face);
       form(rail,xx,y+.332,zz,W+.074,.053,.17,0xffdb9a,7,face)
    }
    // A bench facing along the river, opposite the roof's eccentric mast.
    const xx=x-s*(r-.95-2.544),a=-s*HPI;
    const seat=fixed(piece(null,'bench',xx,y+.248,z,2.66,.434,.574,0xb4854a,51,0,a));
    for(let k of [-1,1])form(seat,xx,y+.474,z+k*.786,.074,.942,.642,0x375157,4,a);
    for(let k of [0,1])form(seat,xx+s*.274,y+.703+k*.188,z,2.68,.144,.126,0xc69561,51,a);
    if(typeof addOutdoorSeat==='function')addOutdoorSeat(seat,a,'马蹄莲桥 · '+(s<0?'东望锦江':'西望软件园'),y+.014)
 }
}
function viaducts(){for(const _ of viaductSteps()){}}
function* viaductSteps(){
 viaCells.clear();viaRoutes.length=0;
 for(const b of [...RoadReal.bridges,...RoadReal.tunnels]){buildViaduct(b);yield}
 buildViaduct({id:'shibabu',name:'十八步岛 · 绿道桥',kind:'walk',width:5.12,lanes:2,piers:false,pts:byMap(90,[545.33,381.36,.025],[549.91,384.44,2.91],[553.5,388,4.72],[557.4,386.6,5.31],[564,382.38,5.04],[568,379.79,3.56],[575.8,375.11,.05])});
 yield;lotusBridge();
}
