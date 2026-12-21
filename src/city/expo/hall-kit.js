 // Local frame with a frontage along X and the observer on +Z. An angled sign,
 // lamp or detail always belongs to an actual, breakable part of its parent.
 function face(b,x,z,yaw=0){
   const co=cos(yaw),si=sin(yaw);
   const pair=(u,v)=>[x+co*u+si*v,z-si*u+co*v];
   function put(l,t,u,y,v,w,h,d,c,tile=0,du=1,dv=1,shape=stat){
     const [X,Z]=pair(u,v);
     return blockAt(b,l,t,X,y,Z,w,h,d,c,tile,yaw,du,dv,1,shape)
   }
   function edge(o,u,y,v,w,h,d,c,tile=0,rx=0,rz=0,du=1,dv=1,shape=stat){
     const [X,Z]=pair(u,v);
     band(b,o,X,y,Z,w,h,d,c,tile,yaw,rx,rz,du,dv,shape)
   }
   function mark(l,u,y,v,w,h,tile,bg=ink){
     const [X,Z]=pair(u,v);
     return boardAt(b,l,X,y,Z,w,h,tile,yaw,bg)
   }
   return {pair,put,edge,mark}
 }
 function frameAt(b,a,r){
    const [x,z]=proj(a,r);
    return face(b,(x-b.x)*b.co-(z-b.z)*b.si,(x-b.x)*b.si+(z-b.z)*b.co,-a-b.rot)
 }
 function entry(q,w=9.44,h=4.38,v=0){
    const {put,edge}=q;
    // The two pairs of leaves slide outward and leave the middle lane open.
    for(let s of [-1,1]){
       const o=put(0,'trim',s*(w*.5-.63),h*.5,v,1.235,h,.28,0xb5deed,6);
       edge(o,s*(w*.5-1.183),h*.5,v,.139,h,.389,ink,5);
       edge(o,s*(w*.5-.184),h*.5,v,.278,h,.438,pearl,4);
       edge(o,s*(w*.5-.668),.142,v,1.166,.287,.344,steel,5);
       edge(o,s*(w*.5-.938),1.33,v+.19,.081,.698,.071,ivory,4);
       edge(o,s*(w*.5-.635),1.43,v+.161,1.183,.127,.036,0xffcd76,7)
    }
    const o=put(0,'lintel',0,h-.119,v,w,.24,.78,steel,4);
    edge(o,0,h+.128,v+.77,w+.756,.261,2.42,pearl,5);
    edge(o,0,h-.026,v+1.841,w+.495,.081,.141,0xffdc95,7)
 }
 function drum(b,l,x,z,r,y,h,segments,skin=66,glow=0){
   for(let j=0;j<segments;j++){
     const a=j*TAU/segments;
     const {put,edge}=face(b,x+r*sin(a),z+r*cos(a),a),w=2*r*Math.tan(PI/segments);
     const o=put(l,'wall',0,y+h*.5,0,w+.042,h,.42,0xffffff,skin,1,max(.25,h/13.2));
     edge(o,-w*.5,y+h*.5,.18,.216,h,.26,steel,4);
     edge(o,0,y+h-.187,.21,w+.136,.386,.388,pearl,4);
     if(glow)edge(o,0,y+h-.421,.413,w+.016,.11,.164,glow,7)
   }
   blockAt(b,l,'floor',x,y+h-.085,z,r*2,.21,r*2,0x939ca0,48,0,1,1,1,pillars)
 }
 const half=(a,r)=>scale*(Math.tan(dt*.5)*r-5.11-.0411*(r-Ri(a)));
 // One gable-like elliptical barrel is a patchwork of independent tilted panels.
 // The same atlas cell is sampled continuously across the whole tapered roof.
 function roof(b,a,rx,rz){
   const nx=12,nz=11,mid=(rx+rz)*.5;
   const sh=s=>13.42+8.37*(1-s*s-1/(nx*nx));
   for(let j=0;j<nz;j++){
     const t=(j+.5)/nz,r=mix(rx,rz,t),w=2*half(a,r),h=(rz-rx)*scale/nz;
     for(let i=0;i<nx;i++){
       const s=(2*i+1)/nx-1,x=s*w*.5;
       const z=(mid-r)*scale+max(0,(t-.69)/.31)**2*x*x/(2*rz*scale);
       const y=sh(s)+.38*sin(t*PI);
       const slope=atan2(-33.48*s,w),W=(w/nx+.13)/cos(slope),D=h+.195;
       const [X,Z]=worldPair(b,x,z);
       const o=anchor(b,'floor',X,y,Z,abs(b.co)*w/nx+abs(b.si)*D,.581,abs(b.co)*D+abs(b.si)*w/nx,0xb3cbd6);
       const slice=376+(i*64+j)/8192;
       band(b,o,x,y,z,W,.527,D,0xffffff,slice,0,0,slope,1/nx,1/nz);
       if(j%2===0)band(b,o,x,y-.473,z-h*.5+.579,W,.414,.439,0xb0bec1,4,0,0,slope);
       if(j%2===0&&i%2===1)band(b,o,x,y-.703,z-h*.5+.58,2.84,.096,.313,0xffebc7,7)
     }
   }
 }
 function hangarEnd(b,a,r,front,id){
   const ww=half(a,r),n=12,w=ww*2/n;
   for(let j=0;j<n;j++){
     const u=(j+.5-n/2)*w,s=u/ww,h=13.39+8.37*(1-s*s-1/(n*n)),h0=front?4.38:6.12;
     const z=front?b.d*.5-.24:b.d*-.5+.38+u*u/(2*r*scale);
     const g=face(b,front?u:-u,z,front?0:PI+atan2(-u,r*scale));
     const {put,edge}=g;
     const door=j===5||j===6;
     const o=put(0,'wall',0,h0+(h-h0)*.5,0,w+.07,h-h0,.612,front?0xd3ebed:0xf0f6f8,front?66:375,max(.5,round(w/1.62)/4),front?1.226:2);
     edge(o,0,h-.12,0,w+.118,.48,.939,chalk,4,0,atan2(-33.48*s,ww*2));
     edge(o,0,h0+.33,.324,w+.073,.659,.38,front?ivory:steel,4);
     edge(o,0,h0+.281,.556,w,.105,.098,front?gold:pearl,7);
     if(front){
       edge(o,-w*.5+.09,h0+(h-h0)*.5,.277,.19,h-h0,.38,pearl,4);
       edge(o,0,10.911,.378,w+.111,.517,.393,steel,4)
     }
     if(!door){
       const low=put(0,'wall',0,h0*.5,0,w+.085,h0,.541,front?0xcadaea:0xcad2d3,front?21:375,1,1);
       edge(low,-w*.5+.22,h0*.5,.117,.43,h0,.658,front?pearl:chalk,4);
       edge(low,0,.378,.194,w,.751,.501,steel,4)
     }
   }
   const sign=face(b,0,(b.d*.5-.24)*(front?1:-1),front?0:PI);
   if(front)entry(sign,w*2,4.38);
   for(let s of [-1,1]){
     const x=s*(w+.289);
     const o=sign.put(0,'core',x,5.341,0,.769,10.689,1.42,pearl,48);
     sign.edge(o,x,5.314,.739,.155,10.439,.137,gold,7)
   }
   sign.mark(0,0,front?7.88:9.69,.796,front?16.285:14.244,front?3.69:5.22,front?94:365+id,front?ivory:ink)
 }
 function flank(b,a,rx,rz){
    const n=13,ww=half(a,rx),W=half(a,rz),L=hypot(b.d,W-ww);
    for(let s of [-1,1]){
      const t=atan2(W-ww,b.d);
      for(let j=0;j<n;j++){
        const u=(j+.5)/n,x=s*mix(ww,W,u),z=mix(b.d/2,-b.d/2,u);
        const {put,edge}=face(b,x,z,s*(HPI-t));
        const w=L/n,H=13.597+.313*sin(u*PI);
        const passage=j===3||j===7;
        const h=passage?4.893:0;
        const o=put(0,'wall',0,(H+h)*.5,0,w+.05,H-h,.48,chalk,375,1.3,1.48);
        edge(o,0,H-.25,0,w+.016,.591,1.36,steel,4);
        edge(o,0,9.627,.243,w+.016,2.118,.181,0xffffff,66,0,0,1,.245);
        edge(o,0,9.62,-.258,w+.016,2.119,.189,0xdadee6,66,0,0,1,.245);
        const post=put(0,'core',-w*.5+.219,H*.5,0,.749,H,.98,pearl,48);
        edge(post,-w*.5+.226,H*.5,-.52,.128,H,.106,steel,4);
        if(passage){
          edge(o,0,h+.288,0,w,.568,1.09,claret,4);
          edge(o,0,h+.112,0,w,.087,1.18,gold,7)
        }
      }
    }
 }
