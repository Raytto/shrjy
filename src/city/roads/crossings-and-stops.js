 const localNodes=[];
 for(const [map,u,v,label,span,wide,turn] of [
   [27,1368,99,'拓新东街',14.4,9.2,-.015],[27,1205,102,'天华二路',14.4,7.5,-.015],
   [27,468,112,'天府四街',21.6,7.6,0],[27,170,112,'吉泰路南口',21.6,18.5,-.01],
   [35,379,570,'腾讯大厦',22,18.5,.004],[35,1275,561,'天华一路',22,9.2,-.013],
   [35,1144,562,'天府软件园',22,7.6,-.013],[35,1440,558,'桂龙桥西',22,13.8,-.096],
   [42,286,1252,'吉泰路北口',23,18.5,0],[42,1355,1237,'世纪城南路',23,7.6,-.006],
   [42,1777,1244,'会展南门',23,14,-.052],[42,746,633,'皇庭国际',15.2,10,-.009],
   [42,735,231,'汇尚公园',9,10,.001],[48,364,1154,'桂溪西园',23,14,-.006],
   [54,89,530,'锦悦西路',20,30,-.021],[54,1600,487.7,'锦悦东路',20,14.5,-.04],
   [52,22,126,'益州大道',22,30,.014],[52,569.15,1037,'华府大道',23,8,0]
 ]){
    const [x,z]=P(map,u,v);localNodes.push({x,z,road:label,angle:turn,span,wide,signal:true,local:true,id:'street'+map+'_'+u})
 }
 // A tee has no crosswalk across the solid pavement on its closed side.
 // A straight pedestrian crossing has no north/south vehicle approaches.
 for(const q of localNodes){
    if(['street27_1205','street27_468'].includes(q.id))q.blank=1;
    if(['street42_1777','street48_364','street54_1600'].includes(q.id))q.blank=-1;
    if(['street35_1144','street42_1355'].includes(q.id))q.blank=2;
 }
 // At Zizhou Avenue the north and south approaches have different
 // bearings. Paint and traffic both use these same oblique coordinates.
 {
    const [x,z]=P(91,662,200),c=.817;
    const slope=v=>v<0?9/16:.886;
    localNodes.push({x,z,road:'梓州大道 · 老成仁路',angle:0,span:15.2/c,wide:30/c,
       signal:true,local:true,id:'street91_662',skew:c,slope,
       map:(u,v)=>[x+u-v*c*slope(v),z+v*c]})
 }
 // Yizhou Avenue. Preserve the surveyed junction IDs above when the
 // western streets are loaded. Hashes, turn controllers and paint all read
 // the same road geometry rather than the nominal east-west address.
 for(const [num,x,z,span,angle] of [
    [1,-1773.02,-2221.53,23,-.0104],[2,-1770.33,-1233.93,23,-.0173],
    [3,-1774.4,-738.81,22,-.0146],[4,-1771.37,-243.26,21.6,-.012]
 ]){
    localNodes.push({id:'yizhou'+num,x,z,road:'益州大道 · 天府'+'一二三四'[num-1]+'街',angle,span,wide:30,local:true,signal:true})
 }
 // Approach bearings in degrees (west, east, north, south), measured
 // from the road centre to its actual approach at about 21.5 m.
 // At a bend the two halves of a crossing do not share a single axis.
 for(const [id,...degrees] of [
    ['27_1368',-1.1,2,2.8,0],['27_170',-2.7,0,23.1,32.4],
    ['35_379',-1.1,.5,-9.2,-.6],['35_1440',-1,-22.1,-1.7,-2.1],
    ['42_286',.5,-.1,-1.1,-2.4],['42_1777',3.5,-10.1,0,1],
    ['42_735',0,-36.6,-.5,-1.8],['48_364',-.3,-1.2,0,1.9],
    ['54_89',-.7,-1.9,7.6,11.6],['54_1600',-2.4,-2.3,-2,1.1],
    ['52_22',-.4,-.2,-2.1,-4.6],['52_569.15',0,0,-3.8,-6.4]
 ]){
    const q=localNodes.find(k=>k.id==='street'+id);
    const legs=degrees.map((d,i)=>{
       const angle=d*Math.PI/180,co=Math.cos(angle),si=Math.sin(angle);
       const ns=i>=2,side=i%2?1:-1;
       const far=ns?q.span*.5:q.wide*.5,edge=ns?q.wide*.5:q.span*.5;
       let pad=0;
       for(let k=ns?0:2;k<(ns?2:4);k++){
          const delta=angle-degrees[k]*Math.PI/180;
          const turn=(k%2?1:-1)*side*(ns?-1:1)*Math.tan(delta);
          pad=Math.max(pad,far/Math.cos(delta)-far+edge*turn)
       }
       return {angle,si,co,ns,side,pad:Math.max(0,pad-.57)}
    });
    q.leg=(ns,s)=>legs[(ns?2:0)+(s>0?1:0)];
    q.align=(x,z,dx,dz)=>{
       const h=legs[x<0?0:1],v=legs[z<0?2:3];
       return Math.abs(dx*h.co+dz*h.si)>Math.abs(dz*v.co-dx*v.si)?h:v
    };
    // Intersect the two kerb offsets for a clear mast position.
    q.map=(u,v)=>{
       const h=legs[u<0?0:1],k=legs[v<0?2:3],d=h.co*k.co+h.si*k.si;
       return [q.x+(h.co*u-k.si*v)/d,q.z+(h.si*u+k.co*v)/d]
    }
 }
 function walkPaint(q){
    if(q.leg){
       for(let ns of [false,true])for(let s of [-1,1]){
          if(ns&&(q.blank===s||q.blank===2))continue;
          const leg=q.leg(ns,s),t=leg.angle,w=ns?q.wide:q.span;
          const d=(ns?q.span:q.wide)*.5+leg.pad;
          const place=(u,v,a,b,c)=>flat(...xw(q.x,q.z,ns?u:v,ns?v:u,t),ns?a:b,ns?b:a,c,t);
          for(let u=-w*.5+.55;u<w*.5-.2;u+=1.13)place(u,s*(d+3.7),.48,3.72,'#eaeadd');
          place((ns?1:-1)*s*w*.249,s*(d+6.31),w*.453,.374,light)
       }
       return
    }
    const map=q.map||((u,v)=>xw(q.x,q.z,u,v,q.angle));
    for(let s of [-1,1]){
       const driver=q.skew?Math.atan(q.slope(s)):q.angle;
       if(q.blank!==s&&q.blank!==2)for(let k=-q.wide*.5+.56;k<q.wide*.5-.2;k+=1.13){
          const p=map(k,s*(q.span*.5+3.7));flat(...p,.48,3.72,'#eaeadd',driver)
       }
       for(let k=-q.span*.5+.46;k<q.span*.5-.2;k+=1.13){
          const p=map(s*(q.wide*.5+3.7),k);flat(...p,3.72,.48,'#eaeadd',q.angle)
       }
       if(q.blank!==s&&q.blank!==2)flat(...map(-s*q.wide*.249,-s*(q.span*.5+6.31)),q.wide*.453,.374,light,q.angle);
       flat(...map(-s*(q.wide*.5+6.31),s*q.span*.249),.374,q.span*.453,light,driver)
    }
 }

 // Coordinates along the cross streets use the actual symbol positions. A
 // perpendicular setback keeps the shelter on the pavement of each road.
 const streetStops=[];
 function mapStops(){
    for(const [id,map,x,d,code] of [
       ['t1',42,644,-1,241],['t1',42,2043,1,241],
       ['t2',42,131,1,242],['t2',42,430,1,242],['t2',42,892,1,242],
       ['t2',42,1169,1,242],['t2',42,1633,1,242],['t2',42,1862,1,242],['t2',42,2219,1,242],
       ['trade',42,900,-1,249],
       ['t3',35,475,1,243],['t3',35,755,1,243],['t3',35,1054,1,250],['t3',35,1196,-1,250],
       ['t4',27,583,-1,244],['t4e',27,1006,1,244],['t4e',27,1268,1,244],
       ['t5',27,605,-1,245],['t5',27,677,1,251],['t5',27,760,1,251],
       ['grandentry',54,1080.25,1,248]
    ]){
       const m=meta.find(o=>o.q.id===id),X=gx(map,x),a=m.P.find(k=>k.d&&X>=k.x-.02&&X<=k.x+k.dx*k.d+.02);
       if(!a||a.dx<.13)continue;
       const s=a.s+(X-a.x)/a.dx,r=m.q.drive*.5;
       // At the diagonal exhibition-centre stop the shelter's projected
       // corners otherwise overhang the bus's swept front on approach.
       const offset=id==='t4e'?1.89:id==='t1'&&x===2043?3.38:2.45;
       const p=at(m,s,d*(r+offset)),q={id,dir:d,code,x:p[0],z:p[1],a:Math.atan2(a.dz*d,-a.dx*d),src:[map,x]};
       if(id==='grandentry')q.labelKey=1;
       streetStops.push(q);
       const mark=(w,z,k,c,dash)=>strip(m,w*d,z,c,dash,null,s-k,s+k);
       mark(r-1.94,3.25,12.93,'#727b76');
       mark(r-.48,.145,12.52,'#f3cb62',[2.27,.91]);
       mark(r-3.49,.186,12.85,'#f6d066',[1.27,1.01]);
       for(let k of [-1,1])ink([at(m,s+12.73*k,d*(r-.45)),at(m,s+12.73*k,d*(r-3.56))],.17,'#f5cf68');
       mark(r+offset,2.86,6.58,'#b9c4b8');
       mark(r+offset-1.24,.372,6.04,'#e9c461',[.29,.18])
    }
 }
 function crossCanopy(p){
    p.anchor=null;p.actual=null;
    for(const off of [0,-3.22,3.22,-6.41,6.41]){
       const x=p.x+off*Math.cos(p.a),z=p.z-off*Math.sin(p.a);
       if(sight(x,z,1.16))continue;
       const b=canopy(1,x,z,stationLabel(p,p.code),p.a);
       if(b){p.anchor=b;p.actual=[x,z];return}
    }
 }

 const stations=[];
 for(let [id,y,side,tag,labelKey] of [
   [54,360,-1,0],[54,380,1,0],[54,701,-1,0],[54,1196,-1,0],[48,249,-1,0],[48,525,-1,1],
   [48,889,-1,1],[48,969,1,1],[42,112,-1,1],[42,538,-1,1],[42,536,1,1],
   [42,729,1,1],[42,753,-1,1],[42,1126,1,2],[35,453,1,2],[35,1088,1,2],
   [27,207,1,3],[27,260,-1,3],[27,875,1,3],[27,1191,1,3],
   // These are separate stopping bays. Both symbols west of Shijicheng
   // are visible in the same frame, about 59 m apart.
   [54,855,1,0,0],[42,827,-1,1,6]]){
    const z=gz(id,y),x=avenueX(z)+side*34.254;
    if(stations.some(o=>o.side===side&&Math.abs(z-o.z)<38))continue;
    if(nodes.some(o=>Math.abs(z-o.z)<31.7))continue;
    stations.push({x,z,side,tag,labelKey,src:[id,y]})
 }
 // Open the arc through both rows of roadside planting. A bus and taxi
 // lane returns to the service road through the signal at Jincheng Square.
 const plazaStop=29.38;
 function plazaMouths(){
    const m=meta.find(k=>k.q.id==='grandentry'),d=m.len;
    const skp=meta.find(k=>k.q.id==='skps');
    const a=(s,v=0)=>at(m,s,v);
    for(const [u,w] of [[5.18,23],[d-23,d-2.21]]){
       strip(m,0,10.64,mainGrey,null,'#f8e5bd',u,w);
       strip(m,0,.159,gold,[1.74,1.49],null,u,w);
       for(let side of [-1,1])strip(m,side*5.06,.166,light,[1.02,.91],null,u,w)
    }
    for(const s of [27,120,d-41]){
       const p=a(s,2.58),q=a(s+2,2.58);
       arrow(...p,Math.atan2(q[0]-p[0],p[1]-q[1]),0,.91)
    }
    ink([a(d-plazaStop,.31),a(d-plazaStop,5.09)],.382,light);
    const z=m.P[0].z;
    axisLine(z-18,z+11,-29.99,.23,light,[1.19,1.8]);
    arrow(avenueX(z-22)-27.91,z-22,piR,.91,.83);
    for(const u of [11,14.8,18.6])ink([a(u,5.12),a(u+.04,4.31)],.241,'#fae7a5');
    strip(skp,0,7.67,mainGrey,null,'#f8e5bd',skp.len-18,skp.len-1.72);
    strip(skp,0,.138,gold,[1.72,1.65],null,skp.len-18,skp.len-6.58);
    // Interrupted, recessed sidewalk at the garage exit.
    for(let u=5.95;u<12.2;u+=1.12)ink([at(skp,skp.len-u,-3.69),at(skp,skp.len-u,3.69)],.177,'#d0c6a6');
    const exit=at(skp,skp.len-19.5,1.93);
    arrow(...exit,-halfPi,1,.563);
 }
