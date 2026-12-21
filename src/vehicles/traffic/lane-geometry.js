 function at(q,s,out={}){
    const p=q.p;
    let i=0,j=p.length-1;
    while(i+1<j){const k=(i+j)>>1;if(p[k][3]>s)j=k;else i=k}
    const a=p[i],b=p[j],r=1/(b[3]-a[3]),t=sat((s-a[3])*r);
    out.x=lerp(a[0],b[0],t);out.z=lerp(a[1],b[1],t);out.y=lerp(a[2],b[2],t);
    out.dx=(b[0]-a[0])*r;out.dz=(b[1]-a[1])*r;
    return out
 }
 function nearest(q,x,z){
    let best=Infinity,s=0;
    for(let i=1;i<q.p.length;i++){
       const a=q.p[i-1],b=q.p[i],u=b[0]-a[0],v=b[1]-a[1],w=b[3]-a[3];
       const k=sat(((x-a[0])*u+(z-a[1])*v)/(w*w)),d=(a[0]+u*k-x)**2+(a[1]+v*k-z)**2;
       if(d<best){best=d;s=a[3]+w*k}
    }
    const p=at(q,s);p.s=s;p.distance=sqrt(best);return p
 }
 // Tangents are averaged only for short distances around bends. Lane offsets
 // use the same miter as the lane paint, including the Tianfu avenue split.
 function offset(route,dir,width){
    const p=route.pts,a=[];
    for(let i=0;i<p.length;i++){
       const [x,z,y=0]=p[i],m=p[max(0,i-1)],n=p[min(i+1,p.length-1)];
       const [u,v]=normal(x-m[0],z-m[1]),[g,h]=normal(n[0]-x,n[1]-z),w=width*dir/max(.68,1+u*g+v*h);
       a.push([x-w*(v+h),z+w*(u+g),y])
    }
    if(dir<0)a.reverse();
    const out=[a[0]];
    for(let i=1;i<a.length-1;i++){
       const m=a[i-1],k=a[i],n=a[i+1],u=m[0]-k[0],v=m[1]-k[1],x=n[0]-k[0],z=n[1]-k[1];
       const l=hypot(u,v),r=hypot(x,z),dot=(x*u+z*v)/(l*r);
       if(dot<-.988||min(l,r)<2.51){out.push(k);continue}
       const d=min(route.kind==='express'?12:route.kind==='ramp'?7:6.45,l*.46,r*.46);
       for(let j=0;j<=6;j++){
          const t=j/6,A=(1-t)**2*d/l,B=t*t*d/r;
          out.push([k[0]+u*A+x*B,k[1]+v*A+z*B,k[2]+(m[2]-k[2])*A+(n[2]-k[2])*B])
       }
    }
    out.push(a[a.length-1]);return poly(out)
 }

 const sourceBridges={avenue:'tianfu',t1:'expo',t3:'guilong',huafu:'huafu',jincheng:'jincheng',jinshang:'jinshang',northshore:'island'};
 function family(q,tracks,speed,priority,freq,both=true){
    const id=q.id,ax=id==='avenue',deck=ap.bridges.find(b=>b.id===sourceBridges[id]);
    const group={q,id,tracks,speed,priority,freq,ax,deck,lanes:[]};
    // Some north-bank decks crest above 12 m. Sample *that* bridge,
    // never its piers or an unrelated flyover on the same alignment.
    if(deck)group.ceiling=max(...deck.pts.map(p=>p[2]))+.56;
    if(id==='jincheng'||id==='jinshang'){
       const a=deck.pts[0][0],b=deck.pts.at(-1)[0];
       // Keep the planned elevation so a destroyed upper slab reads as a gap, not a lane change.
       group.layered=true;
       q={...q,pts:[...q.pts.filter(p=>p[0]<a-1),...deck.pts,...q.pts.filter(p=>p[0]>b+1)]}
    }roads.set(id,group);
    for(const dir of both?[1,-1]:[1])for(let i=0;i<tracks.length;i++){
       const lane=Object.assign(offset(q,dir,tracks[i]),{road:group,dir,i,ax,main:ax&&i<4,bus:ax&&i===5,
          gates:[],stops:[],speed:ax&&i>=4?11.45:speed,marks:[]});
       if(lane.bus||!ax&&i===tracks.length-1)for(const stop of ax?ap.stations:ap.streetStops||[]){
          if(ax?stop.side===dir:stop.id!==q.id||stop.dir!==dir)continue;
          const p=nearest(lane,stop.actual?.[0]??stop.x,stop.actual?.[1]??stop.z);
          lane.bus=true;lane.stops.push({s:p.s,stop,shift:ax?1.41:sat(q.drive*.5-tracks[i]-1.46,.15,.51)})
       }
       lane.stops.sort((a,b)=>a.s-b.s);
       group.lanes.push(lane);lane.netIndex=lanes.length;lanes.push(lane)
    }
 }
 const get=(id,dir,i)=>roads.get(id)?.lanes.find(u=>u.dir===dir&&u.i===i);
 function makeLanes(){
    if(lanes.length)return;
    for(const q of ap.roads){
       const id=q.id,k=q.kind;
       if(k==='avenue'){family(q,[4.40,7.95,11.5,15.05,24.4,27.9],16.5,5,1);continue}
       if(id==='d-mid'||id==='d-north'){
          // A broad entrance leads to a tighter, pedestrian-heavy bend.
          family(q,[q.drive*.251],id==='d-mid'?6.92:5.38,1,.16);continue
       }
       if(id==='grandentry'){family(q,[2.64],7.18,3,.81,false);continue}
       if(id==='skpw'||id==='skps'){family(q,[1.93],6.31,2,.43,false);continue}
       if(k==='park'||q.drive<6.21||['grandnorth2','grandnorth','grandwest','guiEast'].includes(id))continue;
       const tracks=Array.from({length:q.lanes},(_,j)=>.32+(j+.5)*(q.drive*.5-.58)/q.lanes);
       if(k==='major')family(q,tracks,id==='t3'||id==='t2'?12.55:13.41,4,.85);
       else if(k==='street')family(q,tracks,q.drive>15?11.71:q.drive>10?9.91:8.33,3,.72);
       else family(q,tracks,q.drive>7.7?7.55:6.07,1,['d-east','bank-d'].includes(id)?.61:.24)
    }
    // The third surface lane exists only between the portal tapers.
    // Its cars never use the underground height lookup of the through lanes.
    for(const tunnel of ap.tunnels){
       const id=tunnel.id+'Local',pts=tunnel.pts.map(p=>p.slice(0,2));
       family({id,pts,kind:'surface',width:3.61,drive:3.61,lanes:1},[21.16],11.12,5,.83);
       for(const l of roads.get(id).lanes){l.ax=true;l.deckSide=true}
    }
    for(const q of ap.bridges){
       if(q.kind==='express'){
           const n=q.lanes/2;family(q,Array.from({length:n},(_,k)=>.78+(k+.5)*3.62),q.id==='ring'?21.3:17.3,6,.55)
       }else if(q.kind==='ramp')family(q,q.lanes===1?[0]:[2.07],9.43,3,.39,q.lanes>1)
    }
 }
