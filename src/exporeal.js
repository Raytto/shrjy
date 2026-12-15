// EXPO REAL START
// Century City. Survey frame #42 is kept here so roads, walkways, water and the two
// principal facades can be revised from the same north-up image without rescaling.
Object.assign(civicSigns,{
 365:['1 号馆','HALL   01','#a22d35','#fff7e4'],366:['2 号馆','HALL   02','#a22d35','#fff7e4'],
 367:['3 号馆','HALL   03','#a22d35','#fff7e4'],368:['4 号馆','HALL   04','#a22d35','#fff7e4'],
 369:['5 号馆','HALL   05','#a22d35','#fff7e4'],370:['6 号馆','HALL   06','#a22d35','#fff7e4'],
 371:['7 号馆','HALL   07','#a22d35','#fff7e4'],372:['8 号馆','HALL   08','#a22d35','#fff7e4'],
 373:['9 号馆','HALL   09','#a22d35','#fff7e4'],374:['世纪城天堂洲际大饭店','INTERCONTINENTAL  •  CHENGDU','#173145','#ffda88']
});
function expoRealSkin(id,g){
 if(id!==375&&id!==376)return false;
 g.save();
 const fill=(c,x=0,y=0,w=512,h=512)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 if(id===375){
   fill('#47545d');
   for(let i=0;i<19;i++){
     const y=i*512/19;
     fill('#8797a0',0,y+2,512,15);fill('#afbabe',0,y+1,512,4);
     fill('#657581',0,y+16,512,4);fill('#384751',0,y+22,512,4)
   }
   for(let x=0;x<=512;x+=128){fill('#33434acd',x-3,0,6);fill('#bec8c8',x,0,3)}
 }else{
   fill('#c4cbd0');
   const wedge=(c,y,r)=>{
     g.fillStyle=c;g.beginPath();g.moveTo(-4,y+r);g.lineTo(256,y);g.lineTo(516,y+r);
     g.lineTo(516,516);g.lineTo(-4,516);g.closePath();g.fill()
   };
   wedge('#fcfcf4',181,95);wedge('#1189b7',224,89);
   // Pale stripe following the curved rear loading apron.
   g.lineWidth=16;g.strokeStyle='#f3f5ec';g.beginPath();g.moveTo(-4,74);g.quadraticCurveTo(256,13,516,74);g.stroke();
   for(let i=0;i<48;i++){
     const x=i*512/48;
     fill('#14456824',x,0,1.5);fill('#ffffff40',x+2,0,1.6)
   }
   for(let i=1;i<11;i++){fill('#28385632',0,i*512/11,512,1.7);fill('#ffffff52',0,i*512/11+2,512,1)}
   for(let s of [0,1]){
     fill('#435c70',s?507:0,0,5);
     fill('#eae4d2',s?505:5,0,2)
   }
 }
 g.restore();return true
}
const SwanExpo=(()=>{
 const P=(u,v)=>gp(42,u,v),scale=refPoints[42][2],dt=PI/9,first=-.0255,arc=(a,r)=>[1720+sin(a)*r,611-cos(a)*r];
 const proj=(a,r)=>P(...arc(a,r)),warp=a=>1+.025*sin(a)**2;
 const Ri=a=>230.8*warp(a),Ro=a=>419*warp(a),Ra=a=>197.7*warp(a)+12*max(0,1-(a-first)/.42);
 const chalk=0xe5e5db,ivory=0xffedc3,pearl=0xc1d0d6,ink=0x264253,steel=0x435867,brass=0xcb974c,gold=0xffce77,claret=0xaa3338;
 // The carriageway runs between the two bowls. Keep water *out* of that causeway,
 // including the 2 m shore mask and visual overscan. The western inlet bends north.
 const basins=[];
 function lake(rows,walk){
   const L=[],R=[],p=[],a=[],b=[];
   for(let k=1;k<rows.length;k++){
     const [z,x,u]=rows[k-1],[Z,X,U]=rows[k],n=ceil((Z-z)/5);
     for(let j=k>1?1:0;j<=n;j++){
       const t=j/n,v=mix(z,Z,t),l=mix(x,X,t),r=mix(u,U,t);
       const l0=P(l,v),r0=P(r,v);
       L.push(l0);R.push(r0);
       p.push([...P((l+r)*.5,v),(r-l)*scale]);
       a.push(P(l-6.2,v));b.push(P(r+6.2,v))
     }
   }
   const q={L,R,p,outline:L.concat(R.slice().reverse()),banks:walk?[a,b]:[],sheet:null};
   riverRows.push(q);basins.push(q)
 }
 lake([[521,1735,1743],[526,1722,1758],[536,1706,1760],[552,1705,1766],[564,1703,1791],[577,1705,1801],[597,1704,1798],[608,1702,1784],[624,1703,1796],[642,1705,1796],[656,1704,1785],[664,1706,1768],[681,1707,1757],[700,1709,1754],[707,1717,1738],[710,1724,1732]],true);
 lake([[520,1603,1610],[528,1596,1626],[538,1606,1639],[542,1616,1665],[560,1622,1666],[583,1611,1666],[593,1624,1665],[607,1639,1666],[619,1613,1665],[642,1582,1656],[657,1560,1657],[673,1561,1646],[691,1568,1631],[721,1574,1618],[733,1581,1606],[738,1586,1595]],true);
 lake([[416,1440,1445],[435,1424,1463],[452,1412,1482],[468,1406,1492],[486,1399,1503],[502,1417,1496],[519,1446,1486],[539,1461,1479],[550,1465,1474]],false);
 lake([[104,1263,1268],[123,1257,1290],[168,1258,1287],[194,1238,1304],[205,1222,1322],[232,1212,1303],[256,1222,1274],[278,1218,1270],[307,1220,1285],[338,1197,1299],[374,1192,1306],[412,1194,1318],[448,1206,1285],[466,1213,1248],[483,1212,1223]],true);
 function fillLakes(){
   for(const row of basins){
     if(row.sheet)continue;
     const n=15,r=waterGrid(n,row.p.length);
     for(let k=0;k<row.p.length;k++)for(let j=0;j<n;j++){
       const [x,z,w]=row.p[k],i=k*n+j;
       const v=z+(k===0?-1.18:k===row.p.length-1?1.18:0);
       r.pos.setXYZ(i,x+(w+4.62)*(j/(n-1)-.5),channelLevel(v)+.025*sin(k*.418+j*.41),v);
       r.aux.setXYZ(i,2.08,j===0||j===n-1||k===0||k===row.p.length-1?.79:.04,10.22)
     }
     r.pos.needsUpdate=r.aux.needsUpdate=true;
     r.g.computeBoundingSphere();r.m.frustumCulled=true;
     row.sheet=r;riverSheets.push(r)
   }
 }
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
 // Phoenix arcade: the inner eave is a shallow arch over a continuous public
 // promenade. Its curve shares endpoints between halls and clears both ring roads.
 function arcade(b,i){
   const n=7,m=5;
   for(let j=0;j<n;j++){
     const a=first+dt*(i+(j+.5)/n),start=Ra(a),end=Ri(a)+2.13;
     const y=t=>9.48+4.78*sin(t*PI);
     for(let k=0;k<m;k++){
       const r0=mix(start,end,k/m),r1=mix(start,end,(k+1)/m),r=(r0+r1)*.5;
       const pitch=atan2(y((k+1)/m)-y(k/m),(r1-r0)*scale);
       const w=2*Math.tan(dt/(n*2))*r1*scale+.151,d=(r1-r0)*scale+.265;
       const h=(y(k/m)+y((k+1)/m))*.5;
       const q=frameAt(b,a,r),[x,z]=q.pair(0,0),[X,Z]=worldPair(b,x,z);
       const o=anchor(b,'floor',X,h,Z,w*abs(cos(a))+d*abs(sin(a)),.495,w*abs(sin(a))+d*abs(cos(a)),brass);
       q.edge(o,0,h,0,w,.428,d/cos(pitch),k===2?0xf4ddb1:0xf5d796,4,pitch);
       q.edge(o,-w*.5+.071,h-.327,0,.31,.456,d/cos(pitch)+.421,0xb69365,4,pitch);
       if(k===0||k===3)q.edge(o,0,h-.319,0,w-.829,.09,.24,ivory,7);
       if(k===0){
         q.edge(o,0,9.08,d*.5,w,1.274,.478,0xc1a375,4);
         q.edge(o,0,8.584,d*.5+.271,w,.262,.227,ivory,7)
       }
     }
     const t=a-.5*dt/n,post=frameAt(b,t,Ra(t)+1.448);
     const o=post.put(0,'core',0,4.388,0,.795,8.778,.795,0xbb9563,4,1,1,pillars);
     post.edge(o,0,.543,0,1.244,1.086,1.234,steel,48,0,0,1,1,pillars);
     for(let s of [-1,1])post.edge(o,s*1.047,7.26,0,.339,3.67,.413,ivory,4,0,-s*.621);
     post.edge(o,0,2.843,.419,.127,3.65,.153,gold,7);
     if(j===3){
        const q=frameAt(b,a,start-.274);
        q.mark(0,0,9.254,.112,7.519,3.401,365+i,ink);
        for(let s of [-1,1])q.edge(o,s*3.629,11.45,.094,.142,2.453,.193,brass,4)
     }else if(j===1||j===6){
        post.edge(o,1.231,6.672,0,2.672,.113,.127,ink,4);
        post.edge(o,1.429,4.578,.028,1.749,4.108,.044,(j===1?claret:0x0d6b86),4);
        post.edge(o,1.429,4.81,.073,1.551,.899,.04,0xffffff,j===1?365+i:94);
        post.edge(o,1.429,3.227,.062,1.718,.296,.073,gold,7)
     }
   }
 }
 function link(i){
   const a=first+dt*i,start=Ri(a)+1.16,end=start+123.14,r=(start+end)*.5;
   const b=site('新国际会展中心 · '+i+'-'+(i+1)+' 连馆',...proj(a,r),9.14,scale*(end-start),11.43,1,-a,'expoLink');
   for(let j=0;j<16;j++){
     const z=b.d*.5-(j+.5)*b.d/12,w=9.14+min(j,12)*.498;
     const o=blockAt(b,0,'floor',0,11.267,z,w,.416,b.d/12+.056,j%4<2?0x61737e:0xe8dfc9,j%4<2?5:4);
     band(b,o,0,11.538,z,w*.595,.164,b.d/12-.245,j%4<2?0x376078:pearl,j%4<2?6:4);
     band(b,o,0,10.851,z,w,.468,.293,steel,4);
     for(let s of [-1,1]){
       const x=s*(3.47+.158*min(10,j));
       if(j%2===0)blockAt(b,0,'core',x,5.572,z,.478,11.143,.535,pearl,48);
       if(j<12&&!(j===4||j===5||j===10||j===11)){
         const h0=j===6||j===9?4.89:0;
         const g=blockAt(b,0,'wall',x,5.527+h0*.5,z,b.d/12+.069,11.06-h0,.366,chalk,66,s*HPI,1,.783);
         band(b,g,x,8.135,z,.529,.281,b.d/12+.054,ink,4)
       }
     }
   }
   for(let s of [-1,1]){
     const q=face(b,0,s*b.d*.5,s===1?0:PI);
     q.put(0,'wall',0,7.681,0,s===1?6.998:10.087,6.584,.629,pearl,66,1,.63);
     entry(q,s===1?6.913:9.83)
   }
 }
 function stalls(b,i){
   const badges=[112,104,103,127,126,94,112,127,104];
   for(let j=0;j<4;j++)for(let s of [-1,1]){
     const X=s*(14.1+j*2.084),Z=b.d*.5-23-j*26.4;
     const {put,edge}=face(b,X,Z,s<0?HPI:-HPI);
     const col=[0x077a83,0xc3453d,0x195985,0xd78833][(j+i+(s===1?0:1))%4];
     const o=put(0,'trim',0,1.927,-2.419,11.36,3.852,.49,col,4);
     edge(o,0,2.335,-2.159,5.363,1.871,.106,0xffffff,badges[i]);
     edge(o,0,4.239,.125,11.994,.712,5.816,chalk,4);
     edge(o,0,4.098,3.012,11.994,.46,.224,col,4);
     edge(o,0,3.858,2.734,11.861,.091,.244,ivory,7);
     for(let t of [-1,1]){
       const p=put(0,'trim',t*5.487,1.983,2.795,.341,3.958,.292,steel,4);
       edge(p,t*5.487,2.027,2.979,.144,3.66,.113,ivory,7);
       const d=put(0,'trim',t*2.881,.623,2.398,3.889,1.246,.911,col,4);
       edge(d,t*2.881,1.254,2.429,4.037,.145,1.104,ivory,4);
       edge(d,t*2.881,1.609,2.427,.831,.648,.185,ink,5);
       const A=t*2.881;
       edge(d,A,1.603,2.537,.72,.491,.04,0x509da4,7);
       if(i===0||i===6){
         for(let k=0;k<5;k++)edge(d,A+.838+k*.122,1.523,2.617,.121,.42+.045*(k%3),.348,[ink,claret,brass,pearl,chalk][k],4)
       }else if(i===5){
         for(let k=0;k<4;k++)edge(d,A+1.023+k*.136,1.53,2.453,.136,.804-k*.152,.377,k%2?0x41688a:chalk,4)
       }else if(i===3||i===7){
         for(let k=0;k<3;k++)edge(d,A-.985-k*.224,1.488,2.614,.193,.342,.181,k===1?claret:brass,4)
       }else{
          edge(d,A-.94,1.46,2.581,.297,.293,.298,chalk,4,0,0,1,1,pillars);
          edge(d,A-.94,1.611,2.581,.246,.013,.248,0x6d4335,4,0,0,1,1,pillars);
          edge(d,A-.954,1.326,2.59,.468,.035,.465,ivory,4,0,0,1,1,pillars)
       }
     }
   }
   // Suspended split diamond over the middle avenue. No interior support posts.
   for(let j=0;j<2;j++){
     const z=(j-.5)*77;
     const o=blockAt(b,0,'trim',0,10.019,z,10.888,4.394,.47,0xffffff,j?365+i:94);
     for(let s of [-1,1]){
       band(b,o,s*4.76,16.647,z,.053,8.77,.062,steel,4)
     }
     band(b,o,0,7.777,z,10.712,.142,.68,gold,7)
   }
 }
 function halls(){
   for(let i=0;i<9;i++){
     const a=first+dt*(i+.5),r=Ri(a),R=Ro(a);
     const b=site('新国际会展中心 · '+(i+1)+' 号馆',...proj(a,(r+R)*.5),2*half(a,R),(R-r)*scale,22.32,1,-a,'expo');
     roof(b,a,r,R);hangarEnd(b,a,r,true,i);hangarEnd(b,a,R,false,i);
     flank(b,a,r,R);arcade(b,i);stalls(b,i);
     if(i>0)link(i)
   }
 }
 // Pavement is part of the ordinary, destructible street surface. The lanes are
 // subsequently painted by the road pass. No transparent plane covers the water.
 const innerTrace=[[1667,407],[1775,448],[1841,502],[1860,549],[1864,620],[1822,697],[1767,749],[1689,778]];
 const outerTrace=[[1669,120],[1805,143],[1928,193],[2036,255],[2131,354],[2198,472],[2216,599],[2205,708],[2174,796],[2137,875],[2061,938],[1963,991],[1831,1039],[1690,1053]];
 function apronAt(a,trace=innerTrace){
   const u=sin(a),v=-cos(a);
   for(let i=1;i<trace.length;i++){
     const [x,z]=trace[i-1],[X,Z]=trace[i],dx=X-x,dz=Z-z;
     const den=dx*v-dz*u,off=((1720-x)*v-(611-z)*u)/den;
     if(off>=0&&off<=1)return hypot(x+off*dx-1720,z+off*dz-611)
   }
   return 153
 }
 function fan(g,color,inner,outer){
   g.beginPath();
   for(let j=0;j<=72;j++){
     const a=first+dt*j/8;g.lineTo(...arc(a,outer(a)))
   }
   for(let j=72;j>=0;j--){
     const a=first+dt*j/8;g.lineTo(...arc(a,inner(a)))
   }
   g.fillStyle=color;g.closePath();g.fill()
 }
 plantYard(42,1678,154,2207,1045,({g,radar})=>{
   g.translate(...P(0,0));g.scale(scale,scale);
   const flat=(c,x,y,w,d)=>{g.fillStyle=c;g.fillRect(x,y,w,d)};
   const stroke=(c,w,...points)=>{
     g.beginPath();for(let p of points)g.lineTo(...p);g.strokeStyle=c;g.lineWidth=w;g.stroke()
   };
   fan(g,radar?'#536569':'#8d9494',a=>apronAt(a)-1,a=>Ro(a)+16);
   fan(g,radar?'#727673':'#cbc5b6',a=>apronAt(a),a=>Ri(a)+1.25);
   if(radar)return;
   for(let i of [-13,-11,13,15])fan(g,'#968978',a=>Ra(a)+i,a=>Ra(a)+i+.86);
   fan(g,'#a68f78',a=>apronAt(a)+10,a=>apronAt(a)+13.64);
   fan(g,'#8a8985',a=>Ro(a)-10,a=>Ro(a)+9);
   for(let i=0;i<9;i++){
     const a=first+dt*(i+.5),r=Ri(a),R=Ro(a),w=half(a,r)/scale,W=half(a,R)/scale;
     for(let j=0;j<7;j++){
       const t=first+dt*(i+j/7);
       stroke(j===0?'#9f8b76':'#b5a995',j===0?.95:.33,arc(t,apronAt(t)+13.52),arc(t,Ri(t)+.94))
     }
     g.save();g.translate(...arc(a,r));g.rotate(a);
     const len=R-r,carrier=apronAt(a,outerTrace)-R;
     if(carrier>0){
        flat('#9f9f96',-10.56,-len-carrier,21.12,carrier+5.12);
        flat('#69747a',-7.91,-len-carrier,15.82,carrier+5.12);
        for(let t=4;t<carrier;t+=6.33)flat('#efe0bc',-.127,-len-t,.254,2.873);
        for(let t of [-7.51,7.51])flat('#e6daab',t,-len-carrier,.33,carrier+1)
     }
     g.beginPath();g.moveTo(-w,.324);g.lineTo(w,.324);g.lineTo(W,-len+3.44);g.lineTo(0,-len);
     g.lineTo(-W,-len+3.44);g.closePath();g.fillStyle='#999d9e';g.fill();
     flat('#8f3942',-3.73,-len+1.34,7.46,len+12.11);
     for(let s of [-1,1]){
       flat('#e8cfa1',s*3.68-.17,-len+1.34,.34,len+12.11);
       flat('#606b6e',s*11.67-.23,-len+1.34,.46,len-3.26);
       flat('#e8c57f',s*6.84-.26,-len-13.81,.52,13.91);
       for(let j=0;j<4;j++){
         const x=s*(14.1+j*2.084)/scale,y=-(23+j*26.4)/scale;
         flat('#c9c8c0',x-5.84,y-8.68,11.68,17.37);
         flat('#adad9c',x-3.99,y-7.51,7.98,15.04);
         flat('#7e8481',min(x,x+s*11.28),y-.236,11.28,.472)
       }
       for(let j=0;j<8;j++){
          const x=s*(12+j*5.21),d=7.32;
          flat('#ced2ca',x-.136,-len-d+x*x/(2*R),.272,d-.16)
       }
     }
     flat('#c6b19a',-5.411,11.972,10.822,Ra(a)>apronAt(a)+14?r-apronAt(a)-25.83:15);
     for(let k=0;k<3;k++)flat('#dfd1ac',-5.246,15.333+k*2.39,10.492,.59);
     g.restore()
   }
   stroke('#d7c7a6',4.021,[1684,422],[1732,425],[1806,466],[1850,506],[1878,559],[1875,622],[1838,692],[1789,751],[1748,773],[1696,789])
 },0);
 // Hotel and conference façades are measured from the long axes of the actual
 // wings. Pairs of hotel storeys share a structural layer and separate spandrels.
 function wing(name,x0,z0,x1,z1,d,H,n,mode='v',front=1){
   const w=hypot(x1-x0,z1-z0)*scale,a=atan2(z0-z1,x1-x0);
   const b=site(name,...P((x0+x1)/2,(z0+z1)/2),w,d,H,n,a,'expoHotel');
   const main=mode==='t',meeting=mode==='m',west=mode==='v';
   const gap=H/n;
   for(let l=0;l<n;l++){
     const y=gap*l;
     for(let s of [-1,1])blockAt(b,l,'core',s*w*.273,y+gap*.5,-s*d*.286,1.431,gap,1.295,steel,48);
     for(let j=0;j<4;j++){
       const r=j*HPI,W=j%2?d:w,B=j%2?w:d,dir=front===1?0:2;
       let N=ceil(W/13.619);
       if(j===dir||j===(2+dir)%4)N+=1-N%2;
       const span=W/N;
       const q=face(b,(B*.5-.22)*sin(r),(B*.5-.22)*cos(r),r);
       const {put,edge}=q;
       for(let k=0;k<N;k++){
         const x=(k+.5-N*.5)*span;
         const door=l===0&&j===dir&&k===(N-1)/2;
         const lift=door?4.381:0;
         const tile=!l?21:west?69:main?72:66,h=gap-lift,repeat=main?5:west?6:4;
         const o=put(l,'wall',x,y+(gap+lift)*.5,0,span+.026,h,.525,main?0xb5d1e3:meeting?0xb5dae9:0xc2d4e3,tile,!l?2:round(span/1.756)/repeat,!l?1:.5);
         edge(o,x,y+gap-.187,.19,span+.075,.381,.716,west?0x5e7f86:steel,4);
         if(!l||j%2===1||meeting)edge(o,x-span*.5+.103,y+gap*.5,.13,.256,gap,.672,meeting?steel:pearl,4);
         if(l&&j%2===0){
           edge(o,x,y+gap*.5-.036,.176,span+.021,west?.377:.204,.578,west?0xa4c1c2:main?0x7695ad:ink,4);
           if(main||west)edge(o,x,y+gap-.375,.43,span+.012,.108,.23,chalk,4)
         }
         if(door)entry(q,min(span-.42,11.12));
         if(main&&j%2===0&&k===(N-1)/2){
           const sx=-front*(j===0?1:-1)*w*.141;
           edge(o,sx,y+gap*.5,1.04,w*.149,gap,1.388,0x6694b0,375,0,0,1,1);
           for(let s of [-1,1])edge(o,sx+s*w*.073,y+gap*.5,1.748,.294,gap,.283,0xa6c3d2,4)
         }
         if(main&&j===dir&&k===N-2){
           const v=(l+.5)/n,m=1.04+v*15.37;
           const x=w*.341;
           edge(o,x,y+gap*.5,.742,m,gap+.08,.396,0x4685a9,6);
           for(let s of [-1,1])edge(o,x+s*m*.5,y+gap*.5,1.021,.37,gap+.151,.254,pearl,4,0,-s*atan2(7.685,H));
           if(l>0)edge(o,x,y+gap*.5,1.046,.118,gap,.149,0x76bbd1,4)
         }
         if(!l&&!door){
           edge(o,x,.322,.32,span+.023,.647,.479,ink,4);
           edge(o,x,4.833,.312,span+.029,.49,.57,0x6c716c,4);
           edge(o,x,4.641,.596,span+.034,.072,.101,gold,7)
         }
       }
     }
     const last=l===n-1;
     if(!l||last||l%2===0)horizontalSlab(b,l,y+gap-.085,w+.18,d+.084,last?0xa6b1b2:0xb4babc,48,last?12.931:19.11,.216)
   }
   for(let i=0;i<4;i++){
     const x=(i-1.5)*w*.172,z=(i%2-.5)*d*.288;
     const t=blockAt(b,n-1,'trim',x,H+1.554,z,w*.12,3.02,4.124,0xc6c7c2,375);
     band(b,t,x,H+3.1,z,w*.126,.312,4.416,steel,4)
   }
   if(west)for(let j of [1,-1]){
     const {put,edge}=face(b,0,j*d*.49,j>0?0:PI);
     const o=put(n-1,'trim',0,H+1.921,0,w,4.176,.817,0x739397,375,5,.5);
     edge(o,0,H+4.163,0,w+.221,.517,1.088,0x70c53e,7);
     edge(o,0,H+.357,.48,w+.189,.212,.768,0xa2eb61,7)
   }
   lounge(b,front,main?374:meeting&&w>70?356:meeting?374:0);
   return b
 }
 // Generic reception vignette at lobby height, with a clear approach on axis.
 function lounge(b,s,plate){
   const {put,edge}=face(b,0,s*b.d*.5,s>0?0:PI);
   const z=-min(16.297,b.d*.628);
   const desk=put(0,'trim',0,.617,z,7.271,1.234,1.113,0x906644,51);
   edge(desk,0,1.247,z,7.618,.128,1.36,ivory,4);
   edge(desk,0,1.116,z+.577,7.123,.068,.113,gold,7);
   for(let k of [-1,0,1]){
     edge(desk,2.491*k,1.551,z,.742,.462,.171,ink,5);
     edge(desk,2.491*k,1.356,z,.158,.251,.239,steel,4)
   }
   const wall=put(0,'trim',0,2.863,z-3.092,12.831,5.726,.442,0x665348,51);
   for(let k=0;k<15;k++){
      const x=(k-7)*.838;
      edge(wall,x,2.893,z-2.785,.177,5.493,.197,k%2?0xc39f71:0xa57649,4)
   }
   if(plate)edge(wall,0,3.773,z-2.572,8.219,1.613,.22,0xffffff,plate);
   for(let k of [-1,1]){
      const o=put(0,'trim',k*7.693,.364,-7.962,3.74,.728,1.271,0xae957a,51);
      edge(o,k*7.693,.967,-8.397,3.774,.816,.419,0x9f7359,51);
      edge(o,k*7.693,.806,-7.751,3.493,.22,.924,ivory,4);
      for(let e of [-1,1])edge(o,k*7.693+e*1.747,.859,-7.986,.308,.55,1.373,0x68513c,51);
      const t=put(0,'trim',k*7.729,.338,-5.972,1.434,.676,1.434,brass,4,1,1,pillars);
      edge(t,k*7.729,.731,-5.972,1.604,.146,1.604,ivory,4,0,0,1,1,pillars)
   }
   const top=put(0,'trim',0,6.037,-7.808,3.087,.432,3.087,brass,4,1,1,pillars);
   edge(top,0,6.104,-7.808,3.128,.129,3.111,gold,7,0,0,1,1,pillars);
   edge(top,0,(b.step+6.21)*.5,-7.808,.141,b.step-6.139,.141,brass,4);
   for(let i=0;i<12;i++){
      const a=i*TAU/12;
      edge(top,1.212*cos(a),5.49+.187*cos(a*3),-7.808+1.212*sin(a),.155,1.128-.372*cos(a*3),.137,ivory,7)
   }
   lamps.push({o:top,x:top.x,y:5.87,z:top.z})
 }
 function portico(q,w,d,y,sign,signW){
   const {put,edge,mark}=q;
   const n=ceil(w/6.8);
   for(let j=0;j<n;j++){
     const x=w*((j+.5)/n-.5);
     const p=put(0,'floor',x,y,d*.5,w/n+.078,.378,d,pearl,6);
     edge(p,x-w/(2*n),y-.24,d*.5,.208,.365,d,ink,4);
     edge(p,x,y-.127,d-.046,w/n+.084,.757,.471,steel,4);
     edge(p,x,y-.378,d+.173,w/n+.037,.104,.192,gold,7);
     edge(p,x,y-.306,d*.427,.283,.069,d*.782,ivory,7);
     if(j===0||j===n-1){
        const o=put(0,'core',x,y*.5,d-.774,.621,y,.612,pearl,48,1,1,pillars);
        edge(o,x,.449,d-.774,.827,.898,.834,ink,4,0,0,1,1,pillars)
     }
   }
   if(sign)mark(0,0,y+1.69,d-.116,signW,3.482,sign,ink)
 }
 function icTower(){
   const b=wing('世纪城天堂洲际大饭店',1354,193,1469,162,22.89,98.671,13,'t');
   const h=b.H,w=b.w,d=b.d;
   for(let s of [-1,1]){
     const q=face(b,0,d*.49*s,s===1?0:PI);
     const N=18;
     for(let j=0;j<N;j++){
       const x=((j+.5)/N-.5)*w*.896;
       const y=7.219+8.56*s*x/(w*.896);
       const o=q.put(12,'trim',x,h+.5*y,.124,w*.896/N+.083,y,.719,0x7992a2,375,.5,.54);
       q.edge(o,x,h+y,.074,w*.896/N+.048,.391,1.273,pearl,4,0,s*atan2(8.56,w*.896));
       q.edge(o,x,h+y-.247,.791,w*.896/N+.048,.136,.297,0xffcd73,7,0,s*atan2(8.56,w*.896))
     }
     q.mark(12,s*.196*w,h+3.733,.981,w*.438,6.586,374,ink)
   }
   portico(face(b,0,d*.5),34.21,10.981,5.091,374,22.641);
   return b
 }
 function chevrons(b,u0,u1,qty,y0,y1,glow){
    const {put,edge}=face(b,0,b.d*.5);
    const span=(u1-u0)/(qty*2),dy=y1-y0;
    for(let j=0;j<qty*2;j++){
       const x=u0+(j+.5)*span,s=j%2===0?1:-1;
       const r=s*atan2(span,dy);
       for(let l=0;l<b.levels;l++){
         const lo=max(y0,l*b.step),hi=min(y1,(l+1)*b.step);if(hi<=lo)continue;
         const mid=(hi+lo)*.5,h=hi-lo,dx=h*span/dy,xx=x+s*(.5*(y0+y1)-mid)*span/dy;
         const [X,Z]=worldPair(b,xx,b.d*.5+.713);
         const o=anchor(b,'trim',X,mid,Z,abs(b.co)*(dx+.581)+abs(b.si)*.812,h,abs(b.si)*(dx+.581)+abs(b.co)*.812,steel,l);
         edge(o,xx,mid,.64,.736,h/cos(r)+.075,.82,0x9cb6c8,4,0,r);
         edge(o,xx,mid,1.09,.239,h/cos(r)+.086,.133,glow,7,0,r)
       }
    }
 }
 function convention(){
    const b=wing('世纪城国际会议中心',1546,271,1546,137,51.84,31.292,4,'m');
    chevrons(b,-51.598,11.456,4,6.344,30.826,0x74bdfc);
    chevrons(b,33.367,52.798,1,6.344,30.826,0x82befb);
    const q=face(b,0,b.d*.5);
    portico(q,34.328,10.424,5.682,356,27.624);
    // Cantilevered round room and steel ribs, set toward the northern entrance.
    drum(b,1,22.407,b.d*.45,10.854,7.689,9.93,16,66,0xffc85c);
    drum(b,2,22.407,b.d*.45,10.872,17.621,10.186,16,66,0x9ed9ff);
    for(let s of [-1,1]){
      const x=s>0?10.957:-50.176;
      for(let l=0;l<4;l++){
         const o=q.put(l,'wall',x,(l+.5)*b.step,1.968,4.776,b.step,5.775,0x6897b1,66,.82,.5);
         q.edge(o,x-2.218,(l+.5)*b.step,4.83,.288,b.step,.34,steel,4);
         q.edge(o,x+2.209,(l+.5)*b.step,4.887,.236,b.step,.221,0x76baed,7)
      }
      const o=q.put(3,'trim',x,b.H+1.909,1.97,4.9,3.828,5.873,0x8ba7b3,375);
      q.edge(o,x,b.H+3.923,1.97,5.21,.241,6.121,pearl,4)
    }
    const f=face(b,0,-b.d*.5,PI);f.mark(1,0,13.727,.361,25.881,4.2,93);
    const winglet=wing('世纪城天堂洲际 · 宴会厅',1458,218,1515,209,24.083,25.264,3,'m');
    chevrons(winglet,-20.577,20.792,3,5.791,25.223,0xffce98);
    portico(face(winglet,0,winglet.d*.5),26.061,8.113,5.106,374,21.712);
    return b
 }
 function hotels(){
   icTower();convention();
   const b=wing('世纪城假日酒店 · 西楼',1459,376,1557,371,20.22,44.867,6,'v',-1);
   portico(face(b,0,-b.d*.5,PI),25.896,7.69,5.295);
   const e=wing('世纪城假日酒店 · 临湖翼',1554,368,1602,430,21.358,44.867,6,'v',-1);
   portico(face(e,0,-e.d*.5,PI),21.628,12.406,5.416);
   drum(e,0,0,-e.d*.6,8.027,5.887,4.22,15,66,0xf9c86a)
 }
 // The high-rise garden on the western shore is seen as a folded ribbon from
 // the arcade. The large round balconies are stacked on paired columns.
 const gardensData=[
   ['北苑西庭',1268,479,1341,481,19.7,6],
   ['北苑 · 23',1218,592,1301,576,22.7,7],
   ['北苑东庭',1328,577,1391,596,21.7,6],
   ['天鹅湖北岸',1406,597,1455,589,21.7,7],
   ['湖心花园',1533,605,1582,576,20.7,5],
   ['花园西庭',1225,685,1285,708,21.2,6],
   ['花园 · 2',1341,714,1404,710,23.8,7],
   ['临水庭',1433,703,1483,733,22.5,6]
 ];
 function gardenBlock([name,x,z,X,Z,depth,N],id){
   const W=scale*hypot(X-x,Z-z),H=12.684*N;
   const b=site('天鹅湖花园 · '+name,...P((x+X)/2,(z+Z)/2),W,depth,H,N,atan2(z-Z,X-x),'expoGarden');
   const beige=0xe8d5b2,rock=0x897b6f,dark=0x735f54;
   for(let l=0;l<N;l++){
     const h=l*b.step,mid=h+b.step*.5;
     const floors=4,dy=b.step/floors;
     for(let j=0;j<4;j++){
       const r=j*HPI,w=j%2?depth:W,d=j%2?W:depth;
       const q=face(b,(d*.5-.248)*sin(r),(d*.5-.248)*cos(r),r);
       const A=ceil(w/18.73),k=w/A;
       for(let i=0;i<A;i++){
         const u=(i+.5-A*.5)*k;
         const o=q.put(l,'wall',u,mid,0,k+.074,b.step+.031,.529,id%2?0xd9d3b4:0xd5c0ab,71,max(1,round(k/11.86)),1.332);
         q.edge(o,u-k*.5+.394,mid,.26,.865,b.step,.831,beige,48);
         q.edge(o,u,h+b.step-.254,.332,k+.038,.54,.67,beige,4);
         if(j===0&&i===floor(A/2)){
           q.edge(o,0,mid,.387,6.816,b.step,1.427,rock,375);
           for(let s of [-1,1])q.edge(o,2.989*s,mid,1.18,1.219,b.step,.765,beige,4)
         }
       }
     }
     blockAt(b,l,'core',0,mid,0,2.63,b.step,2.64,rock,48);
     if(l===N-1||l%2===0)horizontalSlab(b,l,h+b.step-.14,W+.33,depth+.224,0xbeb49f,48,14.873,.24);
     for(let s of [-1,1]){
        const x=W*.307*s;
        const z=depth*.5-.758;
        const w=min(10.723,W*.313),d=10.987;
        for(let j=0;j<floors;j++){
           const y=h+j*dy+.413;
           const p=blockAt(b,l,'floor',x,y,z,w,.364,d,beige,4,0,1,1,1,pillars);
           band(b,p,x,y+.24,z,w-.391,.348,d-.385,dark,4,0,0,0,1,1,pillars);
           if((j+l+id)%3===0&&l>0)band(b,p,x+.23*s*w,y+.607,z+3.109,w*.413,.586,1.716,0x608449,52,0,0,0,1,1,greens)
        }
        for(let a of [-1,1])blockAt(b,l,'core',x+a*w*.324,mid,z+3.72,.554,b.step,.544,beige,4,0,1,1,1,pillars)
     }
   }
   for(let s of [-1,1]){
     const o=blockAt(b,N-1,'trim',s*W*.206,H+1.93,-2.632,W*.252,3.935,8.065,rock,375);
     band(b,o,s*W*.206,H+4.026,-2.633,W*.281,.365,8.357,beige,4)
   }
 }
 const rowsMarket=[[1476,278,1504,271,103],[1471,308,1494,313,104],[1497,331,1537,332,112],[1543,332,1574,321,126],[1589,311,1598,281,104],[1513,295,1546,294,127]];
 function teaRow([x,z,X,Z,tile],i){
   const W=scale*hypot(X-x,Z-z),d=11.306,H=7.928;
   const b=site('西蜀廊桥古镇 · 茶舍',...P((x+X)/2,(z+Z)/2),W,d,H,1,atan2(z-Z,X-x),'expoTea');
   const wood=0x723c2d,stone=0x343b40;
   const segments=max(3,round(W/5.54));
   for(let s of [1,-1]){
     const q=face(b,0,d*.5*s,s===1?0:PI);
     for(let j=0;j<segments;j++){
       const w=W/segments,x=(j+.5-segments*.5)*w;
       const entrance=j===floor(segments/2),lift=entrance?3.315:0;
       const o=q.put(0,'wall',x,(lift+H)*.5,0,w+.03,H-lift,.402,0xedd1b0,20,1,entrance?1:2);
       q.edge(o,x,3.981,.607,w+.041,.931,1.746,wood,51);
       q.edge(o,x,4.604,1.188,w+.076,.546,1.646,stone,375,.23);
       q.edge(o,x,7.581,0,w+.041,.718,1.238,wood,51);
       const p=q.put(0,'core',x-w*.5+.197,3.948,.33,.479,H,.48,wood,51,1,1,pillars);
       q.edge(p,x-w*.5+.203,.451,.331,.648,.903,.657,stone,48);
       if(!entrance){
         q.edge(o,x-.578,3.014,1.237,.589,.878,.59,0xf15c38,7,0,0,1,1,pillars);
         q.edge(o,x-.578,3.045,1.237,.714,.572,.712,0xbe3325,4,0,0,1,1,greens)
       }else q.mark(0,x,4.003,1.568,w*.806,.94,tile,wood);
       const roof=q.put(0,'floor',x,8.684,-d*.25,w+.589,.263,d*.5+1.14,stone,4);
       q.edge(roof,x,9.072,-d*.25,w+.59,.742,7.879,0x405059,375,.349);
       if(j===0||j===segments-1){
         const u=x+(j===0?-1:1)*w*.449;
         q.edge(roof,u,9.223,-d*.25,.39,.89,8.119,0x586364,4,.35);
         q.edge(roof,u,8.192,.785,.427,.54,1.816,0x3d4342,4,-.566)
       }
     }
   }
   for(let s of [-1,1]){
      const {put,edge}=face(b,W*.5*s,0,s*HPI);
      const o=put(0,'wall',0,H*.5,0,d,H,.514,0xcaba97,48);
      edge(o,0,.668,.213,d,1.34,.423,0x796356,48);
      edge(o,0,7.338,.26,d,.418,.414,wood,51);
      edge(o,0,4.092,.278,4.97,.376,4.97,wood,4,HPI,0,1,1,pillars);
      edge(o,0,4.092,.492,4.37,.141,4.37,ink,6,HPI,0,1,1,pillars);
      for(let k of [-2,-1,0,1,2]){
         const len=2*sqrt(4.92-k*k*.658);
         edge(o,k*.811,4.092,.588,.146,len,.157,wood,4);
         edge(o,0,4.092+k*.811,.605,len,.141,.143,wood,4)
      }
      for(let k of [-1,1])edge(o,k*5.143,3.977,.236,.341,7.916,.481,wood,51)
   }
   blockAt(b,0,'trim',0,10.396,0,W+.919,.636,.628,stone,375)
 }
 function gardens(){
   gardensData.forEach(gardenBlock);rowsMarket.forEach(teaRow);
   grounds()
 }
 const hotelDrives=[
  [[1669,139],[1636,150],[1617,178],[1617,233],[1634,269],[1669,275]],
  [[1669,333],[1625,337],[1602,354],[1590,367],[1608,398],[1667,405]],
  [[1366,250],[1387,229],[1454,212],[1467,186],[1465,142],[1426,116],[1349,114]],
  [[1669,435],[1621,454],[1577,481],[1525,447],[1501,435],[1421,433],[1361,425],[1321,407],[1313,330],[1326,258],[1345,241],[1366,250]],
  [[1366,250],[1358,278],[1371,384],[1376,426]],
  [[1359,509],[1390,518],[1437,551],[1462,562],[1526,540],[1577,481]]
 ];
 const gardenPaths=[
  [[1171,569],[1228,545],[1306,549],[1370,557],[1430,548],[1489,556],[1522,541],[1579,520],[1603,485]],
  [[1193,563],[1211,606],[1232,619],[1291,610],[1324,608],[1386,633],[1436,622],[1476,614],[1501,578],[1511,612],[1532,641],[1566,632],[1594,609],[1596,574]],
  [[1177,670],[1210,654],[1251,663],[1305,682],[1392,665],[1462,675],[1502,691],[1513,742],[1502,758],[1439,743],[1388,736],[1337,733],[1281,742],[1206,712]],
  [[1180,583],[1165,643],[1176,670]],[[1294,607],[1299,685],[1294,737],[1290,761]],
  [[1386,555],[1390,716],[1399,757]],[[1504,611],[1519,669],[1528,744]],
  [[1501,758],[1558,741],[1624,749],[1688,773]],
  [[1330,143],[1329,248],[1355,254]],[[1314,328],[1336,429],[1361,462],[1362,504]],
  [[1465,542],[1519,503],[1555,502],[1584,529],[1556,561]],
  [[1696,418],[1762,463],[1808,502],[1816,538],[1835,592],[1820,646],[1803,684],[1763,721],[1702,749]]
 ];
 plantYard(42,1162,85,1871,780,({g,v,box,rect,path,circle,pavers,radar,r})=>{
   const green=radar?'#31554b':'#819f61',green2=radar?'#2b4c41':'#69894c';
   const slate=radar?'#4e5d61':'#a9aca8',stone=radar?'#4e5d61':'#c1b59d';
   const drive=radar?'#6a787a':'#767f87';
   const poly=(c,...p)=>cityStroke(g,p.map(a=>v(...a)),c,0,true);
   poly(green,[1194,96],[1645,87],[1658,397],[1676,741],[1555,762],[1277,737],[1177,705]);
   poly(green2,[1693,455],[1761,462],[1828,532],[1844,592],[1819,660],[1779,709],[1704,745],[1692,743]);
   poly(stone,[1331,143],[1397,129],[1446,119],[1501,143],[1611,122],[1651,138],[1643,301],[1611,363],[1520,426],[1450,391],[1451,266],[1413,217],[1349,231]);
   rect(1451,268,1609,347,radar?stone:'#968d7e');
   poly(stone,[1441,343],[1569,346],[1639,392],[1630,453],[1598,466],[1546,446],[1520,393],[1447,402]);
   if(!radar){
      pavers(1585,151,1644,301,'#8d8d87',6.21);
      pavers(1451,268,1609,347,'#675e52a8',2.72);
      for(let x=1466;x<1603;x+=9.52)box(x,309,.46,71.34,'#d2c09c');
      for(let y of [192,212,232])box(1601,y,46,.89,'#927f65');
      for(let x of [1429,1449])box(x,206,3.421,57.92,'#e4d8bd',.274)
   }
   for(let [i,[,x,z,X,Z,d]] of gardensData.entries()){
     const w=hypot(X-x,Z-z)+12,yaw=atan2(z-Z,X-x);
     box((x+X)*.5,(z+Z)*.5,w+17,d/r+28,green2,yaw);
     box((x+X)*.5,(z+Z)*.5,w,d/r+17,stone,yaw)
   }
   for(let p of gardenPaths){
     path(radar?'#53615a':'#867b69',5.58,...p);
     path(radar?'#697975':'#dcc9a9',4.58,...p)
   }
   box(1369,342,88.4,173.28,stone,.126);box(1369,342,81.66,166.79,drive,.126);
   if(!radar){
     g.save();g.translate(...v(1369,342));g.rotate(-.126);g.scale(r,r);
     for(let x of [-31.5,-16.7,13.7,29.6]){
       g.fillStyle='#e6dfc4';g.fillRect(x-4.08,-76,.16,152);
       for(let j=-76;j<77;j+=3.8)g.fillRect(x-4.08,j,8.66,.132)
     }
     for(let j=-65;j<74;j+=16)for(let x of [-20.41,24.901]){g.fillStyle='#6b8959';g.fillRect(x,j,3.9,6.621)}
     g.restore()
   }
   for(let [i,p] of hotelDrives.entries()){
     path(stone,i===4?10.13:11.17,...p);path(drive,i===4?7.86:8.613,...p);
     if(!radar){g.setLineDash([2.72,3.63]);path('#dbd4ba',.217,...p);g.setLineDash([])}
   }
   for(let [x,z,a,b] of [[1637,204,11.25,37.89],[1417,251,35,9.4],[1584,438,13.3,6.6],[1798,534,16.8,10.7],[1532,493,10.81,7.84]]){
     circle(x,z,a+2.1,b+2.1,stone);
     circle(x,z,a,b,green2)
   }
   circle(1798,534,8.2,6.23,stone);
   if(!radar){
     for(let i=0;i<44;i++){
       const a=i*.4351,t=sin(i*32.951);
       circle(1357+113.81*cos(a)+t*16,650+32.5*sin(a),8.41+t*3.8,3.41-t*.72,'#526f445e',a)
     }
   }
 },0);
 // Contemporary interpretation of the swan motif at the east shore. Both birds
 // and the stone island below are separate breakable objects.
 function sculpture(){
   const [x,z]=P(1798,534);
   const base=piece(null,'trim',x,.29,z,9.8,.58,7.844,0x938c80,48,0,.139,1,1,1,pillars);
   form(base,x,.605,z,9.438,.169,7.514,ivory,4,.139,0,0,1,1,1,pillars);
   for(let s of [-1,1]){
     const o=anchor(null,'trim',x+2.034*s,3.012,z,3.765,4.818,2.54,chalk);
     const q=(u,y,v,w,h,d,c,t=4,rot=0,B=stat)=>{
       form(o,x+u*s,y,z+v,w,h,d,c,t,0,0,s*rot,1,1,1,B)
     };
     q(2.082,1.646,0,4.03,1.914,2.37,chalk,4,.146,greens);
     for(let j=0;j<4;j++){
        const y=2.02+.243*j,sz=3.382-.356*j;
        for(let k of [-1,1])q(2.456+.315*j,y,k*(.906-.097*j),sz,.573,.97,0xe9ebe9,4,.215+.046*j,greens)
     }
     const radii=[[.874,1.863,.926],[.693,2.586,.684],[.878,3.524,.667],[1.123,4.429,.652],[1.078,5.099,.638],[.68,5.492,.634]];
     for(let i=1;i<radii.length;i++){
        const [X,Y,d]=radii[i],[U,V]=radii[i-1];
        q(.5*(X+U),.5*(Y+V),0,d,hypot(X-U,Y-V)+.235,d,chalk,4,-atan2(X-U,Y-V),pillars)
     }
     q(.692,5.429,0,1.098,.827,.719,chalk,4,.156,greens);
     for(let k of [-1,1])q(.538,5.533,k*.324,.144,.152,.175,ink,5);
     q(.226,5.223,0,.476,.267,.391,0xe89534,4,.229)
   }
 }
 function seat(u,v,a){
   const [x,z]=P(u,v);
   const o=piece(null,'trim',x,.286,z,2.038,.567,.634,0x776553,51,0,a);
   form(o,x,.579,z,2.216,.125,.735,0xb58454,51,a);
   form(o,x-.286*sin(a),.926,z-.286*cos(a),2.164,.493,.147,0xb68555,51,a,-.134);
   for(let s of [-1,1])form(o,x+.99*s*cos(a),.646,z-.99*s*sin(a),.131,.728,.739,steel,4,a)
 }
 function light(u,v,h=4.811){
   const [x,z]=P(u,v);
   const o=piece(null,'pole',x,h*.5,z,.178,h,.183,ink,5,0,0,1,1,1,pillars);
   form(o,x,h+.334,z,.439,.863,.446,0xffd694,7,0,0,0,1,1,1,pillars);
   form(o,x,h+.821,z,.87,.185,.86,steel,4,0,0,0,1,1,1,pillars);
   form(o,x,.363,z,.417,.724,.432,steel,4,0,0,0,1,1,1,pillars);
   lamps.push({o,x,y:h+.284,z})
 }
 function grounds(){
   sculpture();
   for(let t of [[1824,566,4.51],[1837,605,4.76],[1754,718,3.49],[1609,744,2.93],[1672,703,4.17],[1430,390,.68],[1329,407,4.726],[1313,385,4.61],[1514,458,4.754],[1361,527,1.56],[1582,537,.823]])seat(...t);
   for(let x of [1626,1648])for(let z of [167,184,245,262])light(x,z);
   for(let x of [1336,1397])for(let z of [291,322,382,408])light(x+.127*(z-330),z,5.387);
   for(let t of [[1616,385],[1592,342],[1447,361],[1355,187],[1435,205],[1407,221],[1368,229],[1331,261],[1336,431],[1467,421],[1543,474],[1471,324],[1532,311],[1510,267],[1593,273],[1578,297],[1782,544],[1777,506],[1819,589],[1793,686],[1743,721]])light(...t);
   for(let j=1;j<18;j++)if(j%2===0){
     const a=first+dt*.5*j;
     light(...arc(a,Ra(a)-9.5),6.625);
     for(let s of [-1,1])seat(...arc(a+s*.031,Ra(a)-9.49),-a)
   }
   const plots=[];
   function row(x,z,X,Z,gap=11.6,bend=2.4){
     const n=max(1,ceil(hypot(X-x,Z-z)/gap));
     for(let i=0;i<n;i++){
       const a=i/n,k=i*2.517+x*.307;
       plots.push([mix(x,X,a)+bend*sin(k),mix(z,Z,a)+bend*cos(1.13*k)])
     }
   }
   for(let t of [
     [1196,478,1190,205],[1204,277,1257,110],[1239,481,1278,450],[1319,424,1325,290],[1299,213,1354,226],
     [1328,260,1338,137],[1319,118,1637,94],[1623,116,1651,131],[1625,297,1635,364],[1636,269,1643,174,17],
     [1435,428,1435,289],[1444,287,1394,262],[1451,253,1403,228],[1418,422,1401,276],[1409,418,1349,418],
     [1509,439,1545,421,8],[1457,394,1511,397,8],[1498,470,1513,507],[1602,457,1651,424],
     [1499,565,1543,473],[1653,487,1601,511,7],[1662,535,1641,457],[1664,724,1659,544],
     [1698,481,1726,525],[1747,506,1788,509,7],[1819,565,1804,518,8],[1808,584,1811,640,7],[1805,650,1762,695,7],
     [1735,715,1713,736],[1699,707,1699,539,10],[1614,533,1592,538],[1584,613,1553,631,6],[1546,656,1551,717,8],
     [1289,751,1539,758],[1199,617,1299,615],[1241,652,1384,649],[1354,642,1455,650,8],[1481,696,1436,618],
     [1211,623,1186,716],[1321,559,1321,683],[1354,529,1451,561],[1417,420,1392,482],[1383,502,1374,441],
     [1599,253,1624,261],[1615,272,1611,329],[1467,283,1459,330],[1439,329,1454,374]
   ])row(...t);
   for(let j=0;j<58;j++){
      const a=first+dt*(j+.39)*9/58;
      plots.push(arc(a,Ro(a)+19.3));
      if(j%3===0)plots.push(arc(a,apronAt(a)+16.31))
   }
   for(let [j,[u,v]] of plots.entries()){
     const [x,z]=P(u,v);
     if(u>=1705&&v>102&&v<1046){
       const q=(atan2(u-1720,611-v)-first)/dt;
       if(abs(q-floor(q)-.5)*hypot(u-1720,v-611)*dt<11.821)continue
     }
     if(!RoadReal.clearLane(x,z,4.55)||!paved(x,z)||ranStep(x,z)===2||isRiver(x+1.12,z)||isRiver(x-1.12,z)||isRiver(x,z+1.12)||isRiver(x,z-1.12))continue;
     // Leave swimming approaches and the hotel taxi lane open.
     if(abs(v-577)<4&&u>1692||abs(v-686)<4&&u>1540||abs(v-478)<4&&u>1368||abs(v-362)<4&&u<1319||u>1618&&u<1660&&abs(v-212)<32||hypot(u-1798,v-534)<19)continue;
     let blocked=false;
     region(x,z,3.621,o=>{
       if(o.solid&&o.y-.5*o.h<6.895&&abs(o.x-x)<o.w*.5+2.671&&abs(o.z-z)<o.d*.5+2.671)blocked=true
     });
     if(blocked)continue;
     const r=1.19+.315*sin(j*1.612);
     if(j%6===0&&u<1480){compactTree(x,z,r,j);continue}
     const o=anchor(null,'tree',x,3.17*r,z,.52*r,6.339*r,.527*r,0x68543f);
     form(o,x,2.259*r,z,.395*r,4.525*r,.353*r,0x6c4e35,51,0,.033,0,1,3,1,pillars);
     const palette=j%8===0?[0x977731,0xbb8c27,0xe7b83b,0xf6cd46]:
       j%4===3?[0x2f5344,0x436c4c,0x5d8a48,0x77a44e]:
       [0x34683d,0x528040,0x6b983d,0x8cac45];
     for(let k=0;k<4;k++){
        const a=k*2.085+j*.232,t=k===3?0:1.084;
        form(o,x+t*r*sin(a),r*(4.15+k*.456),z+t*r*cos(a),3.033*r,2.647*r,3.294*r,palette[k],52,a,.285*cos(a),0,1,1,1,greens)
     }
     greenings.push(o)
   }
 }
 function name(p){
   if(p.x<gx(42,1172)||p.x>gx(42,2222)||p.z<gz(42,81)||p.z>gz(42,1051))return null;
   const [x,z]=refPixel(42,p.x,p.z);
   if(isRiver(p.x,p.z)&&x<1813&&z<755)return x<1335?'世纪城 · 西岸水庭':'天鹅湖';
   if(x>1701){
     const a=atan2(x-1720,611-z),r=hypot(x-1720,z-611),u=(a-first)/dt,i=clamp(floor(u),0,8);
     if(u>=-.086&&u<9.091&&r>Ra(a)-4&&r<Ro(a)+7){
       if(r<Ri(a)-4.21)return '新会展 · 凤凰廊';
       const j=round(u);
       if(j>0&&j<9&&abs(u-j)*dt*r<6&&r<Ri(a)+126)return '新会展 · '+j+'–'+(j+1)+' 连馆';
       return '新国际会展中心 · '+(i+1)+' 号馆'
     }
     if(x<1862&&z>466&&z<739)return '天鹅湖 · 湖畔步道';
     if(u>=-.12&&u<9.16&&r<apronAt(a,outerTrace))return '世纪城 · 新会展'
   }
   if(x>1660&&x<1702&&z>103&&z<1000)return '世纪城路';
   if(x<1660&&z>=451&&z<758)return '天鹅湖花园';
   if(x>1454&&x<1610&&z>266&&z<354)return '西蜀廊桥古镇';
   if(x>1441&&x<1656&&z>=352&&z<457)return '世纪城假日酒店';
   if(x>1318&&x<1504&&z>117&&z<266)return '世纪城天堂洲际大饭店';
   if(x>1503&&x<1662&&z>119&&z<298)return '世纪城国际会议中心';
   if(x>1306&&x<1452&&z>260&&z<432)return '世纪城 · 西庭';
   return null
 }
 function build(){
   fillLakes();
   halls();hotels();gardens()
 }
 return {build,basins,name,gardenBlock,lake}
})();
function expoReal(){SwanExpo.build()}
function expoRealName(p){return SwanExpo.name(p)}
// EXPO REAL END

