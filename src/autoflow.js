// Local, right-hand traffic. Vehicles travel by metres of lane arc length. Only
// the cars we create are managed here. Taking one hands it to normal physics.
const AutoFlow=(()=>{
 const {sin,cos,abs,hypot,sqrt,min,max,atan2,floor,ceil,PI}=Math;
 const sat=(v,a=0,b=1)=>max(a,min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
 const roads=new Map(),lanes=[],live=[],seats=[],birthCells=new Map(),blocks=[],openNodes=[];
 const ap=RoadReal,zone=(x,z)=>floor(x/80)*8192+floor(z/80);
 let clock=0,queueAt=0,serial=0,seed=817273,stat={},seen=0,limit=0,focus=null;
 const dice=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const active=(c)=>!!c.autoFlow&&c.bot&&!c.dead&&!c.rig&&!c.response&&c!==vehicle&&c.lastTaken==null&&!c.passenger&&!c.trackCar;
 const owns=c=>!!c&&!!active(c);
 const dist=(c,x,z)=>(x-c.x)**2+(z-c.z)**2;
 const normal=(x,z)=>{const d=hypot(x,z)||1;return [x/d,z/d]};
 function poly(p){
    let n=1,d=0;p[0][3]=0;
    for(let i=1;i<p.length;i++){
       const a=p[n-1],b=p[i],s=hypot(b[0]-a[0],b[1]-a[1]);
       if(s<.02)continue;
       d+=s;b[3]=d;p[n++]=b
    }
    p.length=n;return {p,len:d}
 }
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
       group.lanes.push(lane);lanes.push(lane)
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
 // Traffic does not use a ground lane while it is in a tunnel. At a river we
 // resolve the matched bridge deck, never the surface of a canal below it.
 function surface(p,l){
    if(l.main){
       const under=tunnelLevel(p.x,p.z);
       if(under!=null)return under
    }
    const b=l.road.deck;
    if(b){
       const a=b.pts[0],z=b.pts.at(-1),k=abs(z[0]-a[0])>abs(z[1]-a[1])?0:1,d=(k?p.z:p.x);
       if(d>min(a[k],z[k])-8&&d<max(a[k],z[k])+8){
          const y=deckBrowser(p.x,p.z,l.road.ceiling);
          if(y!=null)return l.road.layered&&p.y-y>1.75?p.y:y
       }
    }
    return p.y
 }

 function connector(a,s,b,e,speed,type,w,ha=0,hb=ha,register=true){
    if(s<.04||e>b.len-.04||s>=a.len||e<=0)return null;
    const A=at(a,s),B=at(b,e),d=hypot(A.x-B.x,A.z-B.z);
    if(d<1.5)return null;
    if(!ha)ha=hb=d*.367;
    const U=A.x+A.dx*ha,V=A.z+A.dz*ha,G=B.x-B.dx*hb,H=B.z-B.dz*hb;
    const p=[],ticks=ceil(sat((d+ha+hb)*.46,10,39));
    for(let j=0;j<=ticks;j++){
       const f=j/ticks,g=1-f;
       p.push([g*g*(A.x*g+3*U*f)+f*f*(3*G*g+B.x*f),g*g*(A.z*g+3*V*f)+f*f*(3*H*g+B.z*f),lerp(A.y,B.y,f)])
    }
    const q=Object.assign(poly(p),{s,to:b,e,speed,type,w,turn:A.dx*B.dz-A.dz*B.dx});
    if(register)a.gates.push(q);
    return q
 }
 function turn(a,b,p,chance=.33,rx=0){
    const m=nearest(a,p.x,p.z),n=nearest(b,p.x,p.z),cr=m.dx*n.dz-m.dz*n.dx;
    if(abs(cr)<.65||m.distance>37||n.distance>37)return;
    const x=n.x-m.x,z=n.z-m.z,j=m.s+(x*n.dz-z*n.dx)/cr,k=n.s+(x*m.dz-z*m.dx)/cr;
    const alpha=Math.acos(sat(m.dx*n.dx+m.dz*n.dz,-.999,.999));
    const isAvenue=p.ax||a.ax||b.ax;
    let r=rx||(isAvenue?(cr>0?10.7:13.22):min(10.61,4.89+.245*min(a.road.q.drive,b.road.q.drive)));
    // A 32° skew turns a nominal ten-metre bend into a long cut across
    // the waiting pavement. Keep the tangent inside the signed junction.
    const local=!isAvenue&&ap.localNodes.find(n=>abs(n.x-p.x)<16&&abs(n.z-p.z)<19);
    if(!rx&&local&&cr>0)r=min(r,max(4.38,7.02/Math.tan(alpha*.5)));
    const t=r*Math.tan(alpha*.5),h=4*r/3*Math.tan(alpha*.25);
    if(j-t<.08||j-t>a.len||k+t>b.len-.08||k+t<.02)return;
    const gate=connector(a,j-t,b,k+t,sat(sqrt(3.35*r),3.65,7.83),cr>0?'right':'left',chance,h,h);
    if(gate&&local){
       gate.street=local.id;
       gate.along=abs(n.dz)>abs(n.dx);
       gate.exit=(gate.along?n.dz:n.dx)>0?1:-1
    }
    return gate
 }
 function meet(aa,bb,p,weight=.38){
    const A=roads.get(aa),B=roads.get(bb);
    if(!A||!B)return;
    for(const [a,b] of [[A,B],[B,A]]){
       for(const x of [-1,1])for(const y of [-1,1]){
          const e=get(a.id,x,0),d=get(b.id,y,0);
          if(!e||!d)continue;
          const u=nearest(e,p.x,p.z),v=nearest(d,p.x,p.z),right=u.dx*v.dz-u.dz*v.dx>0;
          const f=a.ax?(right?5:p.service?4:0):right?a.tracks.length-1:0;
          const g=b.ax?(right?5:p.service?4:0):right?b.tracks.length-1:0;
          const surface=p.service&&!right&&ap.tunnels.find(t=>t.pts[0][1]<p.z&&t.pts.at(-1)[1]>p.z);
          const first=a.ax&&surface?get(surface.id+'Local',x,0):get(a.id,x,f);
          const last=b.ax&&surface?get(surface.id+'Local',y,0):get(b.id,y,g);
          if(!first||!last)continue;
          const gate=turn(first,last,p,weight);
          if(gate&&a.ax&&x>0&&right&&p.right){
             // The fifth main lane at southbound junctions is dedicated to a
             // right turn. Enter the taper in advance of the pedestrian line.
             const direct=get(a.id,x,3),end=get(b.id,y,max(0,b.tracks.length-2));
             pocketTurn(direct,end,p)
          }
       }
    }
 }
 function pocketTurn(a,b,n){
    const m=nearest(a,n.x,n.z),end=nearest(b,n.x,n.z),s=m.s-108;
    if(s<1||end.s>b.len-34)return;
    const p=[at(a,s)];
    for(let i=1;i<=16;i++){
       const point=at(a,s+i*2.4),t=i/16;point.x-=3.55*t*t*(3-2*t);p.push(point)
    }
    p.push({...at(a,m.s-16),x:ap.avenueX(n.z-16)-18.6});
    const last=p.at(-1),delta=n.z-abs(b.road.tracks[b.i])-last.z;
    const u=last.x,v=last.z;
    for(let i=1;i<=11;i++){
       const t=i/11*PI*.5;
       p.push({x:u-delta*(1-cos(t)),y:0,z:v+delta*sin(t)})
    }
    p.push(at(b,end.s+34));
    const q=Object.assign(poly(p.map(k=>[k.x,k.z,k.y])),{s,to:b,e:end.s+34,speed:9.1,type:'slip',w:.37,turn:1});
    a.gates.push(q)
 }


 function stitch(a,b,n=11,chance=1,top=6.46){
    if(!a||!b)return;
    return connector(a,a.len-n,b,n,top,'bend',chance,n*.51,n*.51)
 }
 function build(){
    if(lanes.length)return;
    makeLanes();
    for(const node of ap.nodes){
       if(node.walk)continue;
       meet('avenue',node.id,node,.47);
       if(node.id==='t4'){
          meet('avenue','t4e',node,.52);
          for(let i=0;i<2;i++){
             stitch(get('t4',1,i),get('t4e',1,i),23,.81,10.6);
             stitch(get('t4e',-1,i),get('t4',-1,i),23,.73,10.6)
          }
       }
    }
    // Feed the inner ground lane from the adjoining service lane. At
    // the far portal every car must rejoin before the separator returns.
    for(const t of ap.tunnels)for(const dir of [1,-1]){
       const l=get(t.id+'Local',dir,0),a=get('avenue',dir,4);
       const u=at(l,0),v=at(l,l.len),b=nearest(a,u.x,u.z),e=nearest(a,v.x,v.z);
       const enter=connector(a,b.s+4.3,l,47.6,11.15,'merge',.58);
       const out=connector(l,l.len-49.37,a,e.s-5.45,10.56,'ramp',1);
       if(enter)l.inlet=enter.e;
       if(out){out.join=true;l.clip=out.s;l.forced=out}
    }
    {
       const l=get('grandentry',1,0),a=get('avenue',1,5);
       const u=at(l,0),v=at(l,l.len),b=nearest(a,u.x,u.z),e=nearest(a,v.x,v.z);
       const enter=connector(a,b.s-13.5,l,15.54,6.73,'ramp',.37,10.47,10.13);
       const out=connector(l,l.len-16.81,a,e.s+11.22,5.97,'ramp',1,9.43,9.2);
       l.arcStop=l.len-ap.plazaStop;
       if(enter){enter.shared=enter.service=true;l.inlet=enter.e}
       if(out){out.join=out.service=out.shared=true;l.clip=out.s;l.forced=out}
    }
    // The service drive for West Gate 2 and the garage form a single
    // clockwise traffic stream. It shares the first leg with the east exit.
    {
       const m=get('avenue',-1,5),x=get('skpw',1,0),s=get('skps',1,0);
       const t=get('skpe',-1,0),head=at(x,0),split=at(s,0),inlet=at(s,s.len);
       const enter=turn(m,x,head,.29,7.61);
       const side=connector(x,nearest(x,split.x,split.z).s-12,s,13.7,6.2,'bend',.72,8.04,9.2);
       const exits=[[x,turn(x,t,at(x,x.len),1,8.23)],[s,turn(s,m,inlet,1,8.41)]];
       if(enter)x.inlet=enter.e;
       if(side)s.inlet=side.e;
       for(const [q,g] of exits)if(g){g.join=true;g.type='ramp';q.clip=g.s;q.forced=g}
    }
    for(const m of ap.links||[]){
       const d=-m.s,a=get('avenue',d,m.out?3:4),b=get('avenue',d,m.out?4:3),x=ap.avenueX(m.z);
       connector(a,nearest(a,x,m.z).s-33,b,nearest(b,x,m.z).s+33,12.81,'merge',.48,22)
    }
    const join=(a,b,x,z,w=.43)=>{
       if(w>0)meet(a,b,{x,z},w);
       const aa=roads.get(a),bb=roads.get(b);
       if(!aa||!bb||ap.localNodes.some(n=>hypot(n.x-x,n.z-z)<25))return;
       const A=nearest(offset(aa.q,1,0),x,z),B=nearest(offset(bb.q,1,0),x,z);
       const cr=A.dx*B.dz-A.dz*B.dx;
       if(abs(cr)<.61)return;
       const s=((B.x-A.x)*B.dz-(B.z-A.z)*B.dx)/cr;
       x=A.x+s*A.dx;z=A.z+s*A.dz;
       if(openNodes.some(k=>hypot(k.x-x,k.z-z)<22))return;
       // Distance to the opposing edge in metres along either carriageway.
       const c=abs(cr)<.973?abs(cr):1;
       openNodes.push({x,z,angle:atan2(A.dz,A.dx),local:true,span:(aa.q.drive+1.47)/c,wide:(bb.q.drive+1.47)/c,
          lean:c<1?{u:B.dz/cr,v:-B.dx/cr,w:1/c}:null,open:[aa,bb]})
    };
    turn(get('bank-e',1,0),get('avenue',-1,5),ap.nodes.find(n=>n.id==='t5'),1,7.8);
    for(const [a,b,x,z] of [
       ['t2','jitai',-1208,-1243],['t3','jitai',-1058,-750],['t4','jitai',-1159,-255],
       ['t5','jitai',-1399,222],['t1','westpark',-1773.02,-2221.53],['t2','westpark',-1770.33,-1233.93],
       ['t3','westpark',-1774.4,-738.81],['t4','westpark',-1771.37,-243.26],['t5','westpark',-1772,222],
       ['t3','t4bend',-341,-758],['t3','tuoxin',-209,-760],['t3','riverwest',-209,-760],
       ['t4e','tuoxin',-201,-266],['t4e','t4bend',-331,-263],['tuoxin','bank-d',-202,270],
       ['bank-d','d-east',18,246],['d-east','east-school',18,-103],['bank-d','bank-e',-460,283],
       ['yizhou2','royal',-801,-1407],['yizhou2','business',-1211,-1406],
       ['yizhou2','jitai',-1211,-1406],['t1','business',-1213,-2226],
       ['metroj','expo',-83,-1345],['szo','expo',-84,-1402],['szn','expo',-85,-1622],
       ['hc','ha',-790,-914],['he','hg',-793,-587],['hf','hg',-793,-448],
       ['t2','expo',-113,-1254],['t2','royal',-799,-1246],['t2','riverwest',-15,-1250],
       ['trade','royal',-840,-1739],['t1','royal',-850,-2233],['jinyue','westpark',-1536,-3484],
       ['jinyue','skpe',-327,-3519],['huafu','citywest',-1043,1434],['huafu','westpark',-1835,1430],
       ['yuanda','subwest',-228,906],['yuanda','southmall',-387,1133],['yuanda','haiwan',187,506],
       ['t3','eastlane',...gp(90,594,303)],['yuanda','eastline',...gp(91,662,200)],['eastline','haiwan',611,692]
    ])join(a,b,x,z);
    // Unsignalised neighbourhood streets. These through lanes yield at
    // the actual junction, without adding artificial turn movements.
    for(const p of [
       ['jiaozi','westpark',-1463,-4643],['jinshang','westpark',-1468,-4242],['jincheng','westpark',-1479,-3881],['jinyue','qhwest',-1041,-3498],
       ['t1','hebin',968,-2499],['t3','hd',-924,-749],['yuanda','southhome',-314,1033],
       ['southmall','southhome',-296,1164],['school','jitai',-1455,625],['daili','jitai',-1501,838],
       ['ha','hb',-796,-1060],['hb','hd',-928,-1058],['hc','hd',-926,-912],
       ['hd','he',-928,-586],['hd','hf',-925,-449],['business','trade',-1215,-1734],
       ['business','metroc',-1214,-2060],['business','metrod',-1212,-1562],
       ['business','metrof',-1214,-1914],['trade','metroe',-1028,-1739],
       ['metrod','metroe',-1022,-1562],['metroe','metrof',-1031,-1915],
       ['qhwest','techg',-1058,-3830],['hebin','huafupark',923,-2282],
       ['westbank2','citywest',-1033,1522]
    ])join(...p,0);
    // A neighbourhood T junction starts inside the receiving road. Give
    // the westbound lane a proper exit and keep new traffic past the kerb.
    {
       const p={x:-1033,z:1522},a=get('citywest',-1,0),b=get('westbank2',1,0);
       const c=get('westbank2',-1,0),entry=turn(a,b,p,.31,6.81),exit=turn(c,a,p,1,6.83);
       b.inlet=max(18,entry?.e||0);
       if(exit){exit.join=true;c.clip=exit.s;c.forced=exit}
    }
    // A single continuous flow follows the north and south sections of
    // Jitai Road. One of the two lanes also serves the turn into Yizhou.
    for(let i of [0,1]){
       stitch(get('business',1,i),get('jitai',1,i),4.67,i?1:.68,9.36);
       stitch(get('jitai',-1,i),get('business',-1,i),5.62,1,9.36)
    }
    // At the end of Jinyue East two lanes continue south. The third uses
    // the final turning apron to return west on the opposite carriageway.
    {
       const x=-327.07,z=-3517.17,left=get('jinyue',1,0);
       turn(get('jinyue',1,1),get('skpe',1,0),{x,z},1,11.6);
       const q=connector(left,left.len-11.37,get('jinyue',-1,2),11.37,4.03,'bend',1,6.72);
       if(q)q.turn=-1;
       turn(get('skpe',-1,1),get('jinyue',-1,1),{x,z},1,11.68)
    }
    // Jinyue South is a feeder to the outer northbound lane. Divert
    // through the taper before the stop bar, never across the divider.
    {
       const f=get('southgate',-1,0),n=get('westpark',-1,3);
       const p=nearest(n,-1536,-3483);
       const gate=connector(f,f.len-58.66,n,p.s-28.31,6.64,'bend',1,5.61);
       if(gate){gate.join=true;f.clip=gate.s;f.forced=gate}
       get('southgate',1,0).inlet=74.16
    }
    // The real interchange is just off the map. Keep both approaches
    // connected by a short on-map bend, preserving all six through lanes.
    for(let i=0;i<3;i++){
       const [x,z]=gp(90,694,382);
       const a=turn(get('t3',1,i),get('eastline',1,i),{x,z},1,31.6-i*3.61);
       const b=turn(get('eastline',-1,i),get('t3',-1,i),{x,z},1,35.6+i*3.61);
       if(a){a.type='bend';a.speed=9.48}
       if(b){b.type='bend';b.speed=10.22}
    }
    for(const [a,b,i,j] of [['tuoxin','riverwest',-1,1],['t4e','d-east',1,1],['d-east','east-school',1,-1]]){
       stitch(get(a,i,0),get(b,j,0),14,1,6.56);
       stitch(get(b,-j,0),get(a,-i,0),14,1,6.56)
    }
    turn(get('bank-d',-1,0),get('d-mid',-1,0),{x:-75.2,z:239},.27,6.63);
    turn(get('d-mid',-1,0),get('d-north',-1,0),{x:-75.2,z:-103.2},1,6.36);
    turn(get('d-north',-1,0),get('tuoxin',-1,0),{x:-202.4,z:-103.2},1,6.87);
    const service=(a,b,x,z,r)=>{
        const q=turn(a,b,{x,z},0,r);
        if(q)q.service=true
    };
    const busLane=get('t4e',1,1),inside=get('t4e',1,0);
    const toCentre=connector(busLane,338,inside,362,7.44,'change',0);
    if(toCentre)toCentre.service=true;
    service(inside,get('tuoxin',-1,0),-201,-266,10.41);
    service(get('tuoxin',-1,0),get('t3',-1,2),-209,-760,13.18);
    service(get('t5',1,2),get('avenue',1,5),ap.avenueX(486),486.4,10.71);
    // Expressway entry and exit branches. Only the right lane may exit.
    // Follow each right-hand branch only up to the physical taper. The
    // construction polylines overlap the guard rails of the expressway.
    const diverge=(a,s,b,e,pace=12.85,forced=true)=>{
       const q=connector(a,s,b,e,pace,'ramp',forced?1:.57);
       if(!q)return;
       if(forced){a.clip=s;a.forced=q}
       if(b.road.q.kind==='ramp')b.inlet=max(e,b.inlet||0)
    };
    for(const [id,dir,inbound,cut] of [['ringSE',1,false,121],['ringSW',1,true,107],['ringNW',-1,false,105],['ringNE',-1,true,118]]){
       const q=get(id,1,0),r=get('ring',dir,2),s=inbound?cut:q.len-cut,p=at(q,s),f=nearest(r,p.x,p.z);
       if(inbound)diverge(r,f.s-32,q,s,14.5,false);
       else diverge(q,s,r,f.s+31,14.5,true)
    }
    const sw=get('ringSW',1,0),se=get('ringSE',-1,0);
    diverge(sw,346,se,291,8.52);
    for(const [id,dir,out,slot,cut] of [['ringNW',1,false,1,17],['ringSE',1,false,0,74],['ringNE',1,true,1,35],['ringSE',-1,true,0,34]]){
       const q=get(id,dir,0),u=get('skpe',out?-1:1,slot),s=out?q.len-cut:cut,p=at(q,s),f=nearest(u,p.x,p.z);
       if(out){
          diverge(q,s,u,f.s+42,9.64);
          u.inlet=f.s+42
       }else diverge(u,f.s-37,q,s,9.64)
    }
    for(const q of lanes){
       q.gates=q.gates.filter(g=>g.service||g.to.len-g.e>222||
         g.to.gates.some(n=>!n.service&&n.s>g.e+7)||g.type==='ramp');
       q.gates.sort((a,b)=>a.s-b.s);
       let end=q.len;
       if(!q.gates.some(g=>g.s>q.len-47)){
          for(let step=0;step<104;step++){
             const p=at(q,end);
             if(p.z>north+6&&p.z<coast-6&&p.x>west+7&&p.x<east-7&&
                 (q.ax||q.road.priority===6||abs(p.x-ap.avenueX(p.z))>42)&&
                 !ap.localNodes.some(n=>abs(n.x-p.x)<n.wide*.5+8&&abs(n.z-p.z)<n.span*.5+8))break;
             end-=1.13
          }
       }
       q.end=max(q.len*.41,end);
       const n=ceil(q.len/28.64);
       for(let j=0;j<n;j++){
          const s=(j+.5)/n*q.len,p=at(q,s),key=zone(p.x,p.z);
          if(s<(q.inlet||0)+13||s>(q.clip??q.end)-11.7)continue;
          if(q.end-s<324.5&&!q.gates.some(g=>(!g.service||g.shared)&&g.s>s+19.3))continue;
          if(q.road.q.kind==='park'&&(q.dir>0||q.road.id==='d-north'))continue;
          if(!birthCells.has(key))birthCells.set(key,[]);
          birthCells.get(key).push({x:p.x,z:p.z,s,lane:q})
       }
    }
 }

 const P={},N={},U={},W={},Z={};
 function future(f,d,out=P){
    let s=f.s+d,q=f.link,l=f.l;
    if(q&&s>q.s){
       const u=s-q.s;
       if(u<q.len){const w=at(q,u,out);w.l=u>q.len*.5?q.to:l;return w}
       s=q.e+u-q.len;l=q.to
    }
    const w=at(l,s,out);w.l=l;return w
 }
 function segue(c){
    const f=c.autoFlow,l=f.l;
    f.cursor=0;f.link=null;
    while(f.cursor<l.gates.length&&l.gates[f.cursor].s<f.s+1.46)f.cursor++;
    f.station=0;f.depart=null;
    while(f.station<l.stops.length&&l.stops[f.station].s<f.s+4)f.station++
 }
 function decide(c){
    const f=c.autoFlow,l=f.l;
    if(f.link)return;
    while(f.cursor<l.gates.length){
       const g=l.gates[f.cursor];
       if(g.s>f.s+137)break;
       f.cursor++;
       if(g.s<f.s+.62)continue;
       if(c.style===8){if(g.service){f.link=g;break}continue}
       if(g.service&&!g.shared)continue;
       if(dice()<g.w||l.len-g.s<247&&f.cursor===l.gates.length){
          f.link=g;break
       }
    }
 }
 function finish(c){
    const f=c.autoFlow,q=f.link;
    if(!q||f.s<q.s+q.len)return;
    f.l=q.to;f.s=q.e+f.s-q.s-q.len;f.last=clock;f.sense=0;
    stat[q.type]=(stat[q.type]||0)+1;segue(c)
 }
 function place(c,t){
    const f=c.autoFlow,A=future(f,0,P),B=future(f,-1.27,U),D=future(f,1.27,W);
    const a=atan2(D.x-B.x,B.z-D.z),bend=atan2(sin(a-c.a),cos(a-c.a));
    c.a=a;
    if(t>.0001){
      c.spinSteer=sat(bend/t,-1.45,1.45);
      c.turn+=(-sat(c.spinSteer*c.def.axle/max(2.81,c.sp),-.58,.58)-c.turn)*min(1,t*10)
    }
    c.x=A.x;c.z=A.z;
    if(f.shoulder||f.pull){
       const u=f.pull||0,v=f.shoulder||0,ds=t*min(1.04,max(0,c.sp)*.235);
       f.pull=u+sat(v-u,-ds,ds);
       if(f.pull<.003&&!v)f.pull=0;
       c.x-=A.dz*f.pull;c.z+=A.dx*f.pull;
       c.a+=sat((v-f.pull)*.23,-.134,.134)
    }
    if(f.driftX||f.driftZ){
       c.x+=f.driftX;c.z+=f.driftZ;
       f.driftX*=1-min(t*1.3,1);f.driftZ*=1-min(t*1.3,1)
    }
    if(c.style===8&&f.l.bus){
       const p=f.depart&&f.s-f.depart.s<27.4?f.depart:f.l.stops[f.station];
       if(p&&!p.stop.anchor?.dead){
          const k=sat((24-abs(p.s-f.s))/19);
          const side=p.shift*k*k*(3-2*k);
          c.x-=A.dz*side;c.z+=A.dx*side
       }
    }
    if(c.driver){c.driver.x=c.x;c.driver.z=c.z;c.driver.y=c.y}
 }

 const palette=[0xffffff,0xeff2f3,0xe5ebee,0xc9d2d8,0xb7c3be,0x9aadb5,0x526475,0x293643,0x303744,0x1a2638,0x2062a1,0x497688,0x389476,0xc63a2f,0xd1523d,0xff8634];
 // Time trials occupy just the racing line, on the appropriate deck. Build a
 // short-segment lookup once; a larger draw distance must not create traffic
 // in a reserved lane beyond the next few checkpoints.
 let runLine=null,lineCells=null,passed=0;
 function reserve(){
    const r=race?.car===vehicle&&race?.row?.mark?race.row:null;
    passed=r?r.mark[race.k]||0:0;
    if(r===runLine)return;
    runLine=r;lineCells=null;if(!r)return;
    const map=lineCells=new Map(),g=r.guide,m=r.mark,h=r.points,k=r.steps;
    // A fast crossing of the planted divider needs room in the outer
    // service lane too. Detect the crossing from the real avenue footprint.
    const merges=[];
    for(let i=1;i<g.length;i++){
       const p=g[i],d=abs(p[0]-ap.avenueX(p[1]));
       if(d>17&&d<22.6&&abs(p[0]-g[i-1][0])<abs(p[1]-g[i-1][1])*.46)merges.push(m[i])
    }
    let stage=0;
    for(let i=1;i<g.length;i++){
       while(stage<k.length-1&&k[stage]<i)stage++;
       const a=g[i-1],b=g[i],dx=b[0]-a[0],dz=b[1]-a[1],s=m[i],v=m[k[stage]],u=stage?m[k[stage-1]]:0;
       const y=lerp(stage?h[stage-1][3]:h[0][3],h[stage][3],sat((s-u)/max(.02,v-u)));
       const left=g[max(0,i-5)],right=g[min(g.length-1,i+4)];
       const x0=a[0]-left[0],z0=a[1]-left[1],x1=right[0]-b[0],z1=right[1]-b[1];
       const bend=(x0*x1+z0*z1)/max(.02,hypot(x0,z0)*hypot(x1,z1));
       const pad=merges.some(d=>s>d-41&&s<d+79)?1.88:bend<.98?1.34:bend<.995?.65:0;
       const q={x:a[0],z:a[1],dx,dz,inv:1/(dx*dx+dz*dz||1),s,y,pad};
       for(let x=floor((min(a[0],b[0])-5)/18);x<=floor((max(a[0],b[0])+5)/18);x++){
          for(let z=floor((min(a[1],b[1])-5)/18);z<=floor((max(a[1],b[1])+5)/18);z++){
             const key=x*8192+z;
             let entries=map.get(key);if(!entries){entries=[];map.set(key,entries)}
             entries.push(q)
          }
       }
    }
    for(const c of live)if(owns(c))c.autoFlow.preRace=protectedLane(c,2.9);
 }
 function protectedLane(p,w=3.08,y=p.y){
    if(!lineCells)return false;
    const entries=lineCells.get(floor(p.x/18)*8192+floor(p.z/18));if(!entries)return false;
    for(const q of entries){
       if(q.s<passed-17.6||abs(q.y-y)>3.84)continue;
       const dx=p.x-q.x,dz=p.z-q.z,t=sat((dx*q.dx+dz*q.dz)*q.inv);
       if((dx-t*q.dx)**2+(dz-t*q.dz)**2<(w+q.pad)**2)return true
    }
    return false
 }
 function priorityLine(c){
    const f=c.autoFlow,front=c.def.d*.5;
    // A wide single carriageway may already have a taxi ahead of the
    // player. Use the free shoulder while it is clear, then merge back.
    if(f.preRace&&f.l.road.tracks.length===1&&f.l.road.q.drive>8&&protectedLane(c,4.19)){
       const l=f.l,room=l.road.q.drive*.5-l.road.tracks[0]-c.def.w*.5-.21;
       if(room>.43&&f.s+17<l.end&&(!f.link||f.s+18<f.link.s)){
          const u=min(1.09,room);let safe=true;
          for(const d of [-1.2,1.3,4.5,7.4]){
             const p=future(f,d,N),x=p.x-p.dz*u,z=p.z+p.dx*u,y=surface(p,p.l);
             if(obAt(x,y+.04,z,c.def.w*.5,c.def.h,.66)||abs(contactY(x,z,y)-y)>.31){safe=false;break}
             for(const b of cars){
                if(b!==c&&!b.dead&&abs(b.y-c.y)<1.97&&(x-b.x)**2+(z-b.z)**2<3.06**2){safe=false;break}
             }
             if(!safe)break
          }
          if(safe){f.shoulder=u;return}
       }
    }
    // If a car was already on the course before a start, have it signal out
    // when there is a safe parallel lane. Never remove or move it instantly.
    if(f.preRace&&protectedLane(c,2.64)){
       if(!f.link&&f.l.road.tracks.length>1)change(c);
       return
    }
    f.preRace=false;
    const limit=min(65,max(13,c.sp*c.sp/6.3+front+9.3));
    for(let d=1.28;d<=limit;d+=1.91){
       const p=future(f,d,N);
       if(!protectedLane(p,2.74,surface(p,p.l)))continue;
       caution(c,d-front,1.41,'yield',vehicle);
       return
    }
 }
 function shown(p,margin=.21,R=budget.carRange+61){
    const q=camera.position,dx=p.x-q.x,dz=p.z-q.z;
    if(dx*dx+dz*dz>R*R)return false;
    if(typeof vw==='undefined'||!camera?.projectionMatrix)return dx*sin(focus.a)-dz*cos(focus.a)>-4;
    const a=vw.set(p.x,(p.y??0)+1.31,p.z).project(camera);
    return a.z>0&&a.z<1&&abs(a.x)<1.14+margin&&abs(a.y)<1.16+margin
 }
 function birthSafe(p,l,profile){
    const x=p.x,z=p.z,r=profile.w*.484,h=profile.h,s=profile.d*.5-r*.81;
    if(x<west+8||x>=east-8||z<=north+8||z>coast-8)return false;
    const y=p.y=surface(p,l);
    if(protectedLane(p))return false;
    const deck=contactY(x,z,y);
    if(abs(y-deck)>.36||deck<-.65&&!l.main||currentAt(x,z).h>max(y+.68,1.1))return false;
    for(const d of [-s,0,s]){
       if(obAt(x+d*p.dx,y+.083,z+d*p.dz,r,h,.66))return false
    }
    // Match the queue already present, especially when the back of a
    // red-light queue has grown well beyond the normal junction setback.
    p.paceCap=Infinity;p.rear=0;
    for(const c of cars){
       if(c.dead||abs(c.y-y)>2.52||abs(c.x-x)>62||abs(c.z-z)>62)continue;
       const dx=c.x-x,dz=c.z-z,u=p.dx*dx+p.dz*dz,v=p.dz*dx-p.dx*dz;
       const g=c.autoFlow,link=g?.link;
       if(link&&link.to===l&&(link.type==='merge'||link.type==='change'||link.type==='ramp')&&
          g.s>link.s-5.4&&abs(u)<max(16.12,c.sp*1.64)&&abs(v)<13.4)return false;
       if(abs(v)<(profile.w+c.def.w)*.54+.61){
          const gap=abs(u)-(profile.d+c.def.d)*.5;
          if(gap<max(6.25,c.sp*.79))return false;
          const speed=max(0,c.sp*(p.dx*sin(c.a)-p.dz*cos(c.a)));
          if(u>0)p.paceCap=min(p.paceCap,sqrt(speed*speed+5.64*(gap-2.14)),speed+max(0,gap-2-speed*.86)*.84);
          else p.rear=max(p.rear,speed*speed-8.03*max(0,gap-1.78-speed*.31))
       }
       if(dx*dx+dz*dz<((profile.d+c.def.d)*.5+.56)**2)return false
    }
    for(const n of crowd)if(!n.seated&&abs(n.y-y)<2.12&&dist(n,x,z)<(profile.d*.5+2.3)**2)return false;
    return Number.isFinite(y)
 }
 function spawn(l,s,style,first=false){
    const m=at(l,s),profile=drivingProfiles[style];
    if(!birthSafe(m,l,profile))return null;
    const a=atan2(m.dx,-m.dz),d=ap.signal({x:m.x,y:m.y,z:m.z,a,def:profile,sp:0},0);
    const pace=min(m.paceCap,sqrt(max(0,d-.98)*5.14)),free=style===8?8:l.speed*(first?.69:.87);
    if(m.rear>min(pace,style===8?8:free*.86)**2)return null;
    const c0=style===1?0xf6c13d:style>=4?profile.color:palette[floor(dice()*palette.length)];
    const n=seats.pop(),c=addCar(m.x,m.z,a,c0,style,true,!n);
    if(n)c.driver=n;
    Object.assign(c.driver,{life:64,vital:64,rescuedDown:0,x:m.x,y:m.y,z:m.z,a,seated:true,pooled:false});
    const f={id:++serial,l,s,link:null,pace:.86+dice()*.225,sense:0,lag:0,wait:0,dwell:0,shift:0,stopAt:Infinity,slow:0,kind:'',acc:0,age:0,close:[],driftX:0,driftZ:0,last:-15,hold:0};
    Object.defineProperty(c,'autoFlow',{value:f,writable:true,configurable:true});
    segue(c);decide(c);c.y=m.y;
    c.sp=min(style===8?8:free*f.pace,pace);
    c.brake=d<14?.31:0;
    place(c,0);carBottom(c,.04,true);
    live.push(c);stat.added++;
    return c
 }
 function retire(c){
    if(!owns(c)||!c.driver?.seated||c.driver===buddy||c.dmg>0||c.hull<c.hullMax||c.tagged)return false;
    const i=cars.indexOf(c);
    if(i<0)return false;
    if(nearCar===c)nearCar=null;
    seats.push(c.driver);c.driver=null;c.bot=false;c.autoFlow=null;
    cars.splice(i,1);stat.retired++;
    return true
 }
 function bump(c,speed){
    if(!owns(c))return;
    c.bot=false;c.autoFlow=null;stat.bump++;
    const n=c.driver;
    if(n&&abs(speed)>6.86){
       c.driver=null;eject(c,n,-1);
       n.panic=2.37;n.look=.78;n.wave=1.23;n.wait=.31;n.down=.42;n.heading=c.a-PI*.5;
       n.vx=-cos(c.a)*2.6;n.vz=-sin(c.a)*2.6;
       if(typeof say==='function'&&clock-(stat.lastVoice??-5)>3.27){
          stat.lastVoice=clock;say(n,dice()<.5?'慢一点，前面有人！':'吓我一跳！',1.71)
       }
    }
 }

 function clearView(p,first){
   if(first)return true;
   const r=budget.carRange+70;
   return dist(focus,p.x,p.z)>46**2&&dist(camera.position,p.x,p.z)>42**2&&
      (dist(camera.position,p.x,p.z)>r*r||!shown(p,.21,r))
 }
 function junctionFree(p,l){
    if(l.road.priority===6||l.road.q.kind==='ramp')return true;
    for(const k of blocks){
       if(l.main&&k.service)continue;
       if(abs(p.x-k.x)<(k.local?k.wide*.5+8:42)&&abs(p.z-k.z)<k.span*.5+11)return false
    }
    return true
 }
 const styles=[0,0,0,0,0,0,0,0,1,1,1,1,1,2,2,2,3,3,4,5,6,7,7,7,7];
 const buds=[],shuttle=[],runIn=[];
 let travelZ=0,advance=0;
 const south=[],northbound=[],inlets=[northbound,south];
 // Supply the two approaches separately. Without this, the unseen half of
 // the avenue wins the random spawn lottery while we face the other half.
 // Never bypass the camera/occupancy checks or change the overall car cap.
 let center=null;
 function corridor(x,z){
    if(lineCells||focus.y>26||z<north+145||z>coast-151||abs(x-ap.avenueX(z))>113)return null;
    for(const j of ap.nodes)if(abs(j.z-z)<111)return j;
    return {z,service:false}
 }
 const intake=(l,z)=>l.ax&&(center.z-z)*l.dir>23&&(!center.service||!l.main);
 function biased(count,tries){
    const side=count[0]<count[1]?0:1,u=count[side],v=count[1-side];
    if(u>=limit*.203||!inlets[side].length||tries<9)return buds;
    return (u<limit*.113||v-u>1.73)&&dice()<.72?inlets[side]:buds
 }
 function refresh(first){
    const k=sat(budget.tier|0,0,6),r=budget.carRange+55,R=r+79;
    const x=focus.x,z=focus.z;
    let out=0,weight=0,dist0=Infinity,buses=0;
    center=corridor(x,z);const countIn=[0,0];
    // Keep the visible carriageway supplied when driving between districts.
    // Recycle only beyond the old render horizon. A look back or a stop
    // still retains local traffic, and an active time trial opts out.
    const dz=z-travelZ;travelZ=z;
    advance=first||!center||abs(dz)>25?0:advance*.45+dz*2.23;
    const dir=advance>7?1:advance< -7?-1:0;
    const express=dir&&abs(x-ap.avenueX(z))<17.24;
    let inFront=0;
    buds.length=shuttle.length=northbound.length=south.length=runIn.length=0;
    for(let i=floor((x-R)/80);i<=floor((x+R)/80);i++)for(let j=floor((z-R)/80);j<=floor((z+R)/80);j++){
       const row=birthCells.get(i*8192+j);if(!row)continue;
       for(const p of row){
          const l=p.lane,d=dist(focus,p.x,p.z);
          if(d>R*R)continue;
          weight+=l.road.freq;dist0=min(dist0,d);
          if(d<(first?13:37)**2)continue;
          if(center&&intake(l,p.z))inlets[+(l.dir>0)].push(p);
          if(dir&&l.ax&&l.dir===dir&&(p.z-z)*dir>r+23&&abs(p.x-x)<14.87&&!!l.main===!!express)runIn.push(p);
          buds.push(p);if(l.bus&&l.stops.some(o=>o.s>p.s+17&&o.s-p.s<481&&o.stop.actual&&!o.stop.anchor?.dead))shuttle.push(p)
       }
    }
    const cap=[13,18,25,34,45,57,70][k];
    limit=weight<.1||focus.z>=coast+140||focus.y>260?0:min(cap,ceil(2.61+weight*(.237+.014*k)));
    for(let i=live.length-1;i>=0;i--){
       const c=live[i],f=c.autoFlow;
       if(!owns(c))continue;
       const d=dist(focus,c.x,c.z),excess=live.length>limit;
       const gone=dir&&(c.z-z)*dir< -r*.78&&d>(r+17)**2&&f.dwell<=0;
       if((gone||d>(R+43)**2||excess&&d>(r*.76)**2||f.curb>4.6||f.wait>16&&f.kind==='road')&&
          (d>57**2||f.curb>8.31&&d>32**2)&&!visible(c)&&!shown(c,.27)&&retire(c)){
          live.splice(i,1);continue
       }
       if(center&&intake(f.l,c.z))countIn[+(f.l.dir>0)]++;
       if(dir&&(c.z-z)*dir>8&&abs(c.x-x)<14.87&&(express?!!f.l.main:abs(c.y)<1.29)&&d<(r+47)**2)inFront++;
       if(c.style===8)buses++;
       if(d<r*r)out++
    }
    if(first&&dist(focus,-75.2,177)<110**2){
       const q=get('d-mid',-1,0);
       // Leave a useful acceleration and merging zone beyond the D4 parking bays.
       if(q)for(const z0 of [55.8,38.21,13.6,212.6]){
          if(dist(focus,-73,z0)<25**2)continue;
          const cab=spawn(q,nearest(q,-73,z0).s,1,true);if(cab)break
       }
    }
    seen=out;
    const count=buds.length;
    if(!count||!limit)return;
    let n=min(first?limit:k>2?3:2,limit-live.length),tries=first?limit*8:34;
    while(n>0&&tries-->0){
       const need=shuttle.length>2&&buses<(k>=4&&shuttle.length>18?3:k>=2?2:1),
          supply=dir&&runIn.length&&inFront<(k<2?2:k<5?3:4)&&tries>19&&(!need||inFront===0),
          list=supply?runIn:need&&tries>12?shuttle:center?biased(countIn,tries):buds;
       const p=list[floor(dice()*list.length)],l=p.lane,d=dist(focus,p.x,p.z);
       if(l.road.q.kind==='park'&&live.some(c=>c.autoFlow.l.road===l.road))continue;
       if(first&&tries>limit*4&&d>r*r||!first&&d<58**2&&dice()<.84||dice()>l.road.freq+.12)continue;
       const s=sat(p.s+(dice()-.5)*24,3.9,l.len-.23),atS=at(l,s);
       if(!clearView(atS,first)||!junctionFree(atS,l))continue;
       if(s>(l.clip??l.end)-6||s<(l.inlet||0)+2.4||s>l.end-10||l.end-s<114&&!l.gates.some(g=>g.s>=s+4&&g.s<l.len-1.45))continue;
       const bus=l.bus&&need&&!live.some(c=>c.style===8&&c.autoFlow?.l===l&&abs(c.autoFlow.s-s)<349);
       if(need&&!supply&&!bus&&tries>12)continue;
       let style=bus?8:styles[floor(dice()*styles.length)];
       if(l.road.priority===1&&style>=3)style=0;
       if(!spawn(l,s,style,first))continue;
       if(center&&intake(l,atS.z))countIn[+(l.dir>0)]++;
       if(bus)buses++;if(supply)inFront++;n--
    }
 }

 // Longitudinal targets use bumper-to-bumper distances. A separate hard
 // distance budget prevents crossing a red line between perception updates.
 function caution(c,d,pad,kind,b=null,v=0){
    const f=c.autoFlow;
    if(d>108||!Number.isFinite(d))return;
    if(kind==='queue'&&b&&c.sp>v+.63){
       const closing=c.sp-v;
       pad+=min(6.91,closing*.46);
       if(d<pad+max(1.6,(c.sp*c.sp-v*v)/11.43))f.alert=true
    }
    const slack=max(0,d-pad),decel=kind==='yield'||kind==='foot'?4.55:kind==='station'?2.16:3.2;
    let cap=min(sqrt(v*v+slack*2*decel),v+max(0,slack-v*.82)*1.09);
    if(slack<.092&&v<.15)cap=0;
    if(cap<f.target+.001){
       f.target=min(f.target,cap);f.kind=kind;f.block=b;f.gap=slack
    }
    if(slack<f.stopAt&&v<.16)f.stopAt=slack
 }
 // A right-turning driver needs to hold at the *near edge* of the
 // occupied zebra, even when the pedestrian is just starting on its far
 // side. Follow the actual turning spline, not its initial tangent.
 function reserveWalk(c,n,s,sight){
    const f=c.autoFlow,j=s.j,wide=s.wide;
    const ax=s.band?.ax??(wide?-j.si:j.co),az=s.band?.az??(wide?j.co:j.si);
    const mid=s.band?.mid??s.side*(wide?j.span*.5+5.17:36.45);
    const dx=c.x-j.x,dz=c.z-j.z;
    let d=dx*ax+dz*az-mid;
    const reach=min(sight,36),half=c.def.d*.5;
    if(abs(d)>reach||!s.walk&&!s.ready)return;
    const b=s.path[s.walk?s.i:s.i+s.dir];
    if(!b)return;
    const from=(n.z-j.z)*ax-(n.x-j.x)*az,to=(b.z-j.z)*ax-(b.x-j.x)*az;
    const pad=c.def.w*.5+.75;
    if(s.band){
       // Near a curved exit a vehicle can clip the far kerb without ever
       // crossing the stripe centreline. Reserve the whole swept envelope.
       const lo=min(from,to)-pad,hi=max(from,to)+pad;
       if(d*d+(max(lo-(dz*ax-dx*az),dz*ax-dx*az-hi,0))**2>(reach+3)**2)return;
       for(let u=max(0,abs(d)-pad-.22);u<reach+1.65;u+=1.14){
          const p=future(f,u,W),x=p.x-j.x,z=p.z-j.z;
          if(abs(x*ax+z*az-mid)>pad)continue;
          const a=z*ax-x*az;
          if(a<lo||a>hi)continue;
          const gap=u-half;
          if(gap>.09)caution(c,gap,.82,'foot',n);
          return
       }
       return
    }
    if(abs(d)<half+1.85)return;
    let old=dz*ax-dx*az,last=0;
    for(let u=max(abs(d)-.31,2);u<=reach+3.17;u+=3.17){
       const p=future(f,u,W),x=p.x-j.x,z=p.z-j.z;
       const h=x*ax+z*az-mid,a=z*ax-x*az;
       if(h*d<=0){
          const v=d/(d-h||1),pos=old+(a-old)*v;
          if(pos>min(from,to)-pad&&pos<max(from,to)+pad){
             const gap=last+(u-last)*v-half;
             if(gap>2.01)caution(c,gap,wide?3.42:2.89,'foot',n)
          }
          return
       }
       if(abs(h)>abs(d)+.41)return;
       old=a;d=h;last=u
    }
 }
 function pedestrians(c,si,co,sight){
    const f=c.autoFlow,d=c.def.d*.5,w=c.def.w*.5;
    function see(n,hero){
       if(abs(c.y-n.y)>1.81)return;
       // Reserve a signed turn before the short-range body check. On a
       // wide zebra, a walker starting on the far kerb can be 35 m away.
       const stripe=hero?null:n.roadWalk,gate=f.link;
       if(stripe?.band&&(stripe.walk||stripe.ready)&&gate?.street===stripe.j.id&&
          gate.along===stripe.wide&&gate.exit===stripe.side){
          const rest=gate.s-f.s-d;
          if(rest>.17){if(rest<sight)caution(c,rest,.93,'foot',n);return}
          if(!stripe.walk)return
       }
       const x=n.x-c.x,z=n.z-c.z;
       if(abs(x)>sight||abs(z)>sight)return;
       const u=x*si-z*co,v=x*co+z*si;
       if(stripe?.walk||stripe?.ready)reserveWalk(c,n,stripe,sight);
       if(u>sight||abs(v)>17.2)return;
       if(hero){
          // A walking player can already be level with a stopped door.
          // Yielding at the *front* from here pins both actors forever.
          // Crawl clear only on a straight, with the pedestrian outside
          // the swept body. Red lights and the forward queue still win.
          const edge=abs(v)-w,V=n.vx||0,Z=n.vz||0,
                along=V*si-Z*co,across=V*co+Z*si;
          if(u<d+.016){
             if(u< -d-.4)return;
             if(edge>.276&&edge<1.2&&v*across<-.16&&abs(along)<max(1.25,abs(across)*.72)){
                if(abs(c.spinSteer)<.22&&!(gate&&gate.s-f.s<2.05&&gate.s+gate.len>f.s)){
                   f.target=min(f.target,1.92);return
                }
             }
          }else if(edge>.53&&abs(across)>1&&v*across<0){
             // Compare arrival intervals, not just the current position.
             // At a sprint, a person can cover a lane in a single brake.
             const eta=(u-d)/max(1.21,c.sp-along),enter=(edge-.64)/abs(across),
                   clear=(abs(v)+w+.64)/abs(across);
             if(enter<1.46&&enter<eta+(2*d+1.73)/max(4.5,c.sp-along)&&clear>eta-.13){
                caution(c,u-d+min(0,along*max(0,enter)),1.77,'foot',n);
                return
             }
          }
       }
       if(u<=0||abs(v)>7.75)return;
       const walk=hero||n.down>0?0:n.speed||0,m=sat((u-d)/max(2,c.sp),0,2.02);
       const forward=(si*sin(n.a)-co*cos(n.a))*walk,lateral=(si*cos(n.a)+co*sin(n.a))*walk;
       const rad=w+(hero?.62:.57),arrive=v+lateral*m;
       const walkingAside=!hero&&!stripe&&!n.down&&abs(lateral)<.19&&abs(v)>w+.49&&abs(arrive)>w+.49;
       if(walkingAside){
          if(abs(v)<w+.824&&u<14.32)f.target=min(f.target,4.42);
          return
       }
       if(abs(v)<rad||abs(arrive)<rad+.33||v*arrive<0){
          const gap=u-d+min(0,forward*m);
          caution(c,gap,hero?1.96:1.51,'foot',n)
       }
    }
    if(!vehicle)see(player,true);
    for(const n of crowd)if(!n.seated)see(n,false)
 }
 function traffic(c,si,co,sight){
    const f=c.autoFlow,F=c.def,l=F.d*.5;
    f.close.length=0;
    for(const b of cars){
       if(b===c||b.dead||abs(c.y-b.y)>2.55)continue;
       const x=b.x-c.x,z=b.z-c.z;
       if(abs(x)>sight||abs(z)>sight)continue;
       if(abs(x)<19&&abs(z)<19)f.close.push(b);
       const u=x*si-z*co,v=x*co+z*si;
       // Meter both streams as a single queue *before* a lane disappears.
       // Comparing the projected station along the receiving lane gives both
       // drivers the same order, even while one of them is negotiating a bend.
       const otherFlow=b.autoFlow,link=otherFlow?.link;
       const entering=f.link?.join&&f.link.to===otherFlow?.l&&f.s>f.link.s-(f.l.deckSide?33.8:9.51);
       const yielding=link?.join&&link.to===f.l&&otherFlow.s>link.s-(otherFlow.l.deckSide?33.8:9.51);
       if(entering||yielding){
          const delta=entering?otherFlow.s-f.link.e+f.link.s+f.link.len-f.s:
             link.e-link.s-link.len+otherFlow.s-f.s;
          if(delta>.012||delta>=-.012&&otherFlow.id<f.id){
             const gap=delta-l-b.def.d*.5;
             caution(c,gap,1.74,'queue',b,max(0,b.sp-max(0,1.91-gap)*1.28))
          }
          continue
       }
       if(u< -4||u>sight)continue;
       const bx=sin(b.a),bz=-cos(b.a),dot=si*bx-co*bz,cross=si*bz+co*bx,lat=abs(cross),same=abs(dot);
       const L=.5*(b.def.d*same+b.def.w*lat),H=.5*(b.def.w*same+b.def.d*lat);
       const m1=f.link,m2=b.autoFlow?.link;
       const merging=dot>.82&&(m1&&m1.to===b.autoFlow?.l&&
          (m1.type==='merge'&&f.s>m1.s+9||(m1.type==='change'||m1.type==='ramp')&&f.s>m1.s+m1.len-18.9)||
          m2&&m2.to===f.l&&(m2.type==='merge'&&b.autoFlow.s>m2.s+9||
          (m2.type==='change'||m2.type==='ramp')&&b.autoFlow.s>m2.s+m2.len-18.9));
       const near=abs(v)<H+F.w*.5+(merging?4.43:.19);
       // A faster driver behind a lane change should light the brakes
       // before the two side mirrors meet. Use the player's sideways
       // motion and yaw rate only while the cars are nearly parallel.
       // Keep the ordinary stop-line and intersection decisions intact.
       if(b===vehicle&&!near&&u>1.01&&u<49&&dot>.81&&abs(v)<6.24&&b.sp>1.8){
          const sign=v>0?-1:1,slip=b.slip||0;
          const lateral=sign*(cross*b.sp+dot*slip+co*b.vx+si*b.vz);
          const along=max(0,dot*b.sp-cross*slip+si*b.vx-co*b.vz);
          const turn=sign*(b.spinSteer||0),edge=abs(v)-H-F.w*.5-.18;
          const closing=c.sp-along,steering=min(3.24,max(0,turn)*b.sp*.57);
          const horizon=sat(.79+.125*closing,.58,1.54);
          if(closing>-.26&&lateral>-.13&&(lateral>.32||turn>.114)&&
             edge<(lateral+steering)*horizon){
             caution(c,u-l-L,1.97,'queue',b,along);
             continue
          }
       }
       if(near&&u>.11){
          // Yield early while the neighbouring vehicle is still changing
          // lanes. Matching speed alone can't open a gap if already close.
          const gap=u-l-L,along=max(0,b.sp*dot-(merging?max(0,1.84-gap)*1.26:0));
          if(!(dot<-.47&&b.bot&&abs(v)>H+F.w*.5-.27))
             caution(c,gap,b===vehicle?2.01:1.63,b.bot?'queue':'parked',b,along);
          continue
       }
       if(b.bot&&b.sp<.43||lat<.39||u<0)continue;
       const A=(x*bz-z*bx)/cross,B=(x*(-co)-z*si)/cross;
       const other=b.autoFlow,hero=b===vehicle;
       if(A<0||B< -1.6||A>sight||B>max(10,abs(b.sp)*3.74))continue;
       const m=A/max(3,c.sp),n=B/max(2,b.sp);
       const right=other?.l?.road?.priority||3,left=f.l.road.priority;
       if(n>m+1.53||m>n+1.79)continue;
       if(hero||!other||m>n+.26||m>=n-.26&&(right>left||right===left&&f.id>other.id)){
          caution(c,A-l-H,hero?2.7:1.22,'yield',b)
       }
    }
    if(lineCells)priorityLine(c);
 }

 function groundHazard(p,c){
    const y=surface(p,p.l),r=.46*c.def.w;
    if(p.x<west+2||p.x>=east-2||p.z<north+2||p.z>=coast-3)return 'edge';
    const actual=contactY(p.x,p.z,y);
    if(abs(actual-y)>.86||currentAt(p.x,p.z).h>max(.87,y+.91))return 'gap';
    return obAt(p.x,actual+.066,p.z,r,c.def.h*.94,.71)
 }
 function ahead(c){
    const f=c.autoFlow,front=c.def.d*.5;
    const span=min(58,max(12,c.sp*c.sp/6.19+front+4.1));
    let x=sin(c.a),z=-cos(c.a),prev=0;
    for(let r=front-.61;r<=span;r+=r<8?2.02:3.81){
       const p=future(f,r,N);
       const hit=groundHazard(p,c);
       if(hit){caution(c,r-front,.94,'road',hit);break}
       const dot=x*p.dx+z*p.dz;
       if(dot<.984){
          const pace=sqrt(4.15*(r-prev)/Math.acos(sat(dot,-1,1)));
          f.target=min(f.target,sqrt(max(13,pace*pace)+5.1*max(0,prev-front)))
       }
       x=p.dx;z=p.dz;prev=r
    }
 }
 function bus(c,t){
    const f=c.autoFlow;
    if(c.style!==8||!f.l.bus)return;
    if(f.dwell>0){
       f.dwell=max(0,f.dwell-t);f.kind='dwell';f.target=0;
       c.brake=.27;c.door=min(1.42,c.door+t*3.8,f.dwell*3.35);
       if(!f.dwell){f.depart=f.l.stops[f.station++];f.sense=0;f.lag=.31;stat.departed++}
    }
 }
 function station(c){
    const f=c.autoFlow;
    if(c.style!==8||!f.l.bus||f.dwell)return;
    while(f.station<f.l.stops.length){
       const a=f.l.stops[f.station],d=a.s-f.s;
       if(d<-.72||a.stop.anchor?.dead||!a.stop.actual){f.station++;continue}
       if(d<.22&&c.sp<.48){
          f.dwell=3.14+2.37*dice();c.sp=0;f.target=0;f.kind='dwell';stat.boardings++;
       }else if(d<56)caution(c,d,.054,'station',a.stop);
       return
    }
 }
 function sideRoom(c,q){
    if(!q)return false;
    const f=c.autoFlow,old=f.link;f.link=q;
    let clear=true;
    for(let d=1.75;d<=q.len+5.8;d+=2.12){
       const p=future(f,d,Z);
       if(groundHazard(p,c)||lineCells&&d>q.len*.69&&protectedLane(p,2.77,surface(p,p.l))){clear=false;break}
       const eta=d/max(5.4,c.sp);
       for(const o of cars){
          if(o===c||o.dead||abs(c.y-o.y)>2.33)continue;
          const x=o.x+o.sp*sin(o.a)*eta-p.x,z=o.z-o.sp*cos(o.a)*eta-p.z;
          if(abs(x*p.dx+z*p.dz)<(c.def.d+o.def.d)*.5+1.72&&abs(x*p.dz-z*p.dx)<(c.def.w+o.def.w)*.5+.29){clear=false;break}
       }
       if(!clear)break
    }
    f.link=old;return clear
 }
 function change(c,end=false){
    const f=c.autoFlow,l=f.l;
    if(f.link&&f.s>f.link.s-9.26||clock<f.last+2.76||f.shift>0)return false;
    f.shift=.48+dice()*.62;
    for(const dir of f.id%2?[-1,1]:[1,-1]){
       const q=l.deckSide&&dir===1?get('avenue',l.dir,4):get(l.road.id,l.dir,l.i+dir);
       if(!q||q.main!==l.main)continue;
       const p=nearest(q,c.x,c.z);
       if(p.distance>5.3||end&&!q.gates.some(g=>q.len-g.s<48.15&&g.s>p.s+16))continue;
       const taper=end&&l.road.id==='eastline'&&l.dir<0&&l.i===3;
       if(taper){
          // A car changing lanes decelerates during the manoeuvre. Leave a
          // rear gap based on that lower speed, not just the current speed.
          const room=max(19.3,13.6+(12.4-min(12.4,c.sp))*3.26);
          if(live.some(b=>b!==c&&b.autoFlow?.l===q&&b.autoFlow.s>p.s-room&&b.autoFlow.s<p.s+14.34))continue
       }
       const u=taper?31.57:end?24:min(29.2,max(12.61,f.gap*.94)),v=connector(l,f.s,q,p.s+u,taper?11.87:8.74,'change',1,u*.395,u*.395,false);
       if(!sideRoom(c,v))continue;
       if(c.style===8&&l.bus&&!end)f.returnTo={lane:l,clearAt:f.s+f.gap+c.def.d+3.41};
       f.link=v;f.last=clock;f.sense=0;f.lag=0;return true
    }
    return false
 }

 function resumeBus(c){
    const f=c.autoFlow,l=f.l,target=f.returnTo;
    if(!target||f.link||f.shift>0||clock<f.last+1.59)return;
    const dest=target.lane;
    if(l===dest||l.road!==dest.road||l.dir!==dest.dir){f.returnTo=null;return}
    f.shift=.32;
    const s=nearest(dest,c.x,c.z).s,available=dest.stops.find(p=>p.s>s+18)?.s-s;
    if(s<target.clearAt)return;
    const u=available<41.2?16.85:22.5;
    const q=connector(l,f.s,dest,s+u,8.89,'change',1,u*.39,u*.39,false);
    if(!sideRoom(c,q))return;
    f.link=q;f.sense=0;f.returnTo=null;f.last=clock
 }
 // A vehicle may enter only after a conflicting movement has cleared. The
 // reservation ends on its measured exit, not at the next change of colour.
 const crossings=[];
 // When a crossing spans the full avenue the rear half can clear one
 // approach a few seconds before the opposite one. Compare the remaining
 // centre lines, retaining a conservative envelope at either end.
 function interferes(c,t,limit){
    const o=t.c,b=o.autoFlow;
    const remain=t.end-o.trip;
    if(o.trip<t.enter-2||!b||remain>43)return true;
    const n=ceil(limit/3.46),m=ceil(max(1,remain)/3.46);
    const width=2.05+(c.def.d+o.def.d)*.32;
    const bound=(remain+width)**2;
    for(let i=0;i<=n;i++){
       const p=future(c.autoFlow,i*limit/n,U);
       if(dist(o,p.x,p.z)>bound)continue;
       for(let j=0;j<=m;j++){
          const a=future(b,j*remain/m,W);
          if(dist(a,p.x,p.z)<width*width)return true
       }
    }
    return false
 }
 function crossing(c,light){
    const f=c.autoFlow;
    if(f.ticket||f.l.road.priority===6||f.l.road.q.kind==='ramp'||abs(c.y)>2.2)return;
    const h=c.def.d*.5;
    for(const j of f.l.road.controls){
       const q=j.n,x=c.x-q.x,z=c.z-q.z;
       if(abs(x)>94||abs(z)>88||q.service&&f.l.main)continue;
       const r=q.align?q.align(x,z,sin(c.a),-cos(c.a)):j;
       const si=sin(c.a)*r.co-cos(c.a)*r.si,co=cos(c.a)*r.co+sin(c.a)*r.si;
       const axis=q.open?f.l.road===q.open[1]:q.skew?abs(co)>.64:abs(co)>=.71,dir=axis?(co<0?1:-1):(si>0?1:-1);
       const X=q.skew?x+z*q.slope(z):q.lean?x*q.lean.u+z*q.lean.v:x*r.co+z*r.si;
       const Z=q.skew?z/q.skew:(z*r.co-x*r.si)*(q.lean?.w||1),s=axis?Z:X,v=axis?X:Z;
       const a=q.local?q.wide*.5:30.75,b=q.span*.5,t=axis?b:a,u=axis?a:b;
       const bar=axis||q.local?t+(q.local?6.31:9.47)+(r.pad||0):40.24,gap=-dir*s-bar-h;
       if(gap<-.53||gap>max(9.16,c.sp*c.sp/6.1+3.7)||abs(v)>u+3.11)continue;
       const path=f.link,turn=path&&path.s+path.len>f.s&&path.s-f.s<gap+bar+t+3.19&&
          (path.type==='left'||path.type==='right'||path.type==='slip');
       // A driver turning into an occupied stripe waits before the turn,
       // where the pedestrian remains visible and the corner stays clear.
       if(turn&&path.street&&crowd.some(n=>{
          const s=n.roadWalk;
          if(!s||!(s.walk||s.ready)||s.j.id!==path.street||s.wide!==path.along||s.side!==path.exit)return false;
          // A long turn can start as the final walker leaves the far lane.
          // The bend still yields at its own crossing until the exit is clear.
          const dest=s.path[s.i];
          if(path.type==='left'&&s.walk&&n.speed>1.04&&!n.down&&!n.panic&&!n.wait&&!n.look){
             const remaining=hypot(dest.x-n.x,dest.z-n.z);
             if(remaining<min(2.21,n.speed)*2.02)return false
          }
          return true
       })){caution(c,gap,.77,'foot');return}
       const left=!!turn&&path.type==='left',slip=!!turn&&path.type==='slip',
          service=f.l.ax&&!f.l.main;
       const key=axis?'front':'cross';
       let prior=j[key];
       if(prior&&(!owns(prior.c)||prior.until<clock||prior.c.autoFlow.ticket||prior.c.sp>1.09))prior=j[key]=null;
       if(f.wait>16.21&&gap<3.44&&(!prior||prior.c===c||prior.c.autoFlow.wait+1.3<f.wait)){
          prior=j[key]={dir,left,slip,service,c,until:clock+.47}
       }
       if(light<gap+3.6)continue;
       // At uncontrolled intersections, a steady priority stream should not
       // keep the side road blocked indefinitely. Leave the next clear slot
       // to a waiting approach without cancelling vehicles already inside.
       if(q.open){
          let grant=j.grant;
          if(grant&&(!owns(grant.c)||grant.until<clock||grant.c.autoFlow.ticket))grant=j.grant=null;
          if(!grant&&f.wait>6.28&&gap<3.6)grant=j.grant={c,dir,axis,left,until:clock+4.65};
          if(grant&&grant.c!==c&&(grant.axis!==axis||grant.dir!==dir&&(grant.left||left))){
             if(gap>c.sp*c.sp/11.4-.23){caution(c,gap,.68,'yield');return}
          }else if(grant?.c===c)prior={c}
       }
       let wait=prior&&prior.c!==c&&(prior.dir===dir?(service&&prior.slip||slip&&prior.service):(left||prior.left));
       for(const t of j.slots){
          if(!owns(t.c))continue;
          if(t.axis===axis&&t.dir===dir&&(slip&&t.service||service&&t.slip)||
             (t.axis!==axis||t.dir!==dir&&(left||t.left))&&
             interferes(c,t,gap+bar+(axis?b:a)+2*h+2.11)){wait=true;break}
       }
       if(!prior&&j.claim&&j.claim.c!==c&&j.claim.until>clock&&owns(j.claim.c)&&
           (j.claim.axis!==axis||j.claim.dir!==dir))wait=true;
       if(wait){
          if(left&&!prior&&gap<4&&(!j.claim||j.claim.until<=clock||j.claim.c===c))j.claim={axis,dir,c,until:clock+.42};
          caution(c,gap,.661,'yield');return
       }
       if(c.sp<.15&&gap>2.68||gap>max(12.5,c.sp*1.21))return;
       const enter=c.trip+gap;
       let end=enter+bar+t+2*h+.89;
       if(turn){
          const p=at(path.to,path.e),dx=p.x-q.x,dz=p.z-q.z;
          const v=abs(axis?dx*j.co+dz*j.si:dz*j.co-dx*j.si);
          end=c.trip+path.s-f.s+path.len+max(0,u-v)+h+.67
       }
       f.ticket={c,axis,dir,left,slip,service,enter,end,at:clock};
       j.slots.push(f.ticket);
       if(j.claim?.c===c)j.claim=null;
       if(prior?.c===c)j[key]=null;
       return
    }
 }
 function clearTickets(){
    for(const j of crossings){
       for(let i=j.slots.length-1;i>=0;i--){
          const a=j.slots[i],c=a.c,f=c.autoFlow;
          if(!owns(c)||c.trip>=a.end||c.trip<a.enter+1.49&&
             (f.wait>2.8&&clock-a.at>2.82||f.kind==='signal'||f.kind==='queue'&&c.sp<1.3&&clock-a.at>2.08)||clock-a.at>11.67&&f.wait>4.3){
             if(f?.ticket===a)f.ticket=null;
             j.slots.splice(i,1)
          }
       }
    }
 }

 function plan(c,dt,near){
    const f=c.autoFlow,l=f.l,remain=(l.end??l.len)-f.s;
    f.alert=false;if(f.shoulder)f.shoulder=0;
    f.sense=(near?.065:.137)*(.81+dice()*.32);
    f.target=(c.style===8?10.27:l.speed)*f.pace;f.kind='';f.gap=f.stopAt=Infinity;f.block=null;
    if(f.returnTo)resumeBus(c);
    decide(c);
    let q=f.link;
    if(q?.type==='merge'&&q.s>f.s&&q.s<f.s+24.7){
       const eta=(q.s+q.len-f.s)/max(6.83,c.sp);
       for(const o of live){
          const g=o.autoFlow;
          if(!g||g.l!==q.to)continue;
          const t=(q.s+q.len*.65-f.s)/max(6.83,c.sp);
          if(abs(g.s+o.sp*eta-q.e)<15.6||abs(g.s+o.sp*t-q.e+q.len*.35)<12){
             f.link=null;q=null;stat.late=(stat.late||0)+1;break
          }
       }
    }
    if(q){
       const d=max(0,q.s-f.s);
       f.target=min(f.target,sqrt(q.speed*q.speed+d*5.24));
       if(q.type==='slip'&&q.s+q.len-f.s<34.12)f.target=min(f.target,6.15);
       f.flash=d<24
    }else{
       f.flash=false;
       if(l.road.id==='eastline'&&l.i===3&&l.dir<0&&remain<211){
          if(!change(c,true))caution(c,remain,56.83,'yield')
       }else if(remain<97&&remain>65&&!l.gates.some(u=>u.s>f.s+7.31&&l.len-u.s<50))change(c,true);
       if(remain<62)caution(c,remain,c.def.d*.5+1.72,'end')
    }
    if(f.dwell>0){f.target=0;f.kind='dwell';return}
    const signal=ap.signal(c,dt);
    if(q&&(q.type==='ramp'&&q.to.road.priority===6||q.type==='change'&&q.service)){
       const remaining=q.s+q.len-f.s;
       if(remaining>20.8&&remaining<71){
          const time=remaining/max(5,c.sp);
          for(const other of live){
             const v=other.autoFlow;
             if(!v||v.l!==q.to)continue;
             const along=q.e-v.s;
             if(along<remaining-16.17||along>time*max(4,other.sp)+29.2)continue;
             if(abs(along-other.sp*time)<22.9||abs(along-remaining)<15.9||other.sp>c.sp+3&&along<remaining+27){
                caution(c,remaining-21.2,1.1,'yield',other)
             }
          }
       }
    }
    if(signal<Infinity)caution(c,signal,.653,'signal');
    crossing(c,signal);
    station(c);
    const si=sin(c.a),co=cos(c.a),sight=max(18,min(68,12+c.sp*2.97));
    traffic(c,si,co,sight);
    pedestrians(c,si,co,sight);
    ahead(c);
    if(c.stop>0){f.target=0;f.kind='request'}
    if(((f.kind==='road'||f.kind==='parked'&&f.block!==vehicle&&abs(f.block.sp)<.23)&&f.gap<34.2||f.kind==='queue'&&f.wait>9&&f.block?.autoFlow?.kind==='parked')&&
       f.gap>4.5&&!(signal<28)&&change(c))f.kind='reroute';
    if(f.target<.08&&c.sp<.12){
       if(!f.held){
          f.lag=.138+dice()*.311;f.held=true;
          if(f.kind==='signal'||f.kind==='queue'||f.kind==='foot'||f.kind==='yield')stat[f.kind]++
       }
    }else if(f.target>.17&&f.held){
       if(f.lag>0){f.lag=max(0,f.lag-f.sense);f.target=0}
       else{stat.released++;f.held=false}
    }
 }

 // Keep already visible, distant traffic across an automatic quality drop.
 // The old radius is a hard bound. Leaving the frustum relinquishes it.
 let radius=0,pinned=0,flashes=0;
 function visible(c){return !!c?.autoFlow?.pin}
 function borders(){
    const r=budget.carRange+55,down=radius>r,q=camera.position;
    if(down||pinned){
       pinned=0;
       for(const c of live){
          const f=c.autoFlow;
          if(!f)continue;
          const d=dist(q,c.x,c.z),R=max(f.pin||0,down?radius:0);
          f.pin=R>r&&d>=r*r&&d<R*R&&shown(c,.019,R)?R:0;
          if(f.pin)pinned++
       }
    }
    radius=r
 }
 // Optional outer amber lenses sit just outboard of the head and tail lamps.
 // The blink state is independent from headlights, horns and brake lamps.
 const indicators=[
    [.784,.595,-2.164,.716,.849,2.176],[.787,.57,-2.18,.716,.871,2.198],
    [.787,.634,-1.913,.718,.687,2.166],[.834,.731,-2.375,.839,.985,2.397],
    [.727,.933,-2.302,.79,.967,2.306],[.822,.612,-1.977,.729,.669,2.212],
    [.792,.663,-1.984,.726,.788,2.25],[.839,.731,-2.332,.761,1.043,2.38],
    [1.092,.95,-4.157,1.141,1.17,4.14]
 ];
 function turnSide(c){
    const f=c.autoFlow,q=f.link;
    if(f.shoulder)return 1;if(f.pull>.12)return -1;
    if(c.style===8&&f.l.bus){
       if(f.dwell>.29)return 0;
       if(f.depart&&f.s-f.depart.s<19.4&&f.s>=f.depart.s-.36)return -1;
       const p=f.l.stops[f.station];
       if(p&&p.s>f.s+.5&&p.s<f.s+25.8&&p.stop.actual&&!p.stop.anchor?.dead)return 1
    }
    if(!q||!f.flash||q.type==='bend'&&abs(q.turn)<.62)return 0;
    if(q.to.road===f.l.road&&q.to.i!==f.l.i)return q.to.i>f.l.i?1:-1;
    if(abs(q.turn)>.076)return q.turn>0?1:-1;
    const a=q.p[0],b=q.p[1],d=q.p[q.p.length-1],s=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
    return abs(s)>.08?(s>0?1:-1):0
 }
 function draw(){
    const eye=camera.position;
    flashes=0;
    for(const c of live){
       if(!owns(c)||(clock*2.73+c.autoFlow.id*.371)%2>=1||c.hull<c.hullMax*.29)continue;
       const a=indicators[c.style],d=dist(eye,c.x,c.z);
       if(!a||d>79*79)continue;
       const dir=turnSide(c);
       if(!dir)continue;
       const front=sin(c.a)*(eye.x-c.x)-cos(c.a)*(eye.z-c.z)>0,k=front?0:3;
       const panel=trs(m3,c.x,c.y,c.z,1,1,1,-c.a,c.pitch,c.roll);
       const x=a[k]*dir,y=a[k+1],z=a[k+2]+(front?-.013:.018);
       const wide=d>43*43?.253:.164;
       model(panel,x,y,z,wide,wide*.53,.086,0xff9b10,7);
       if(d<52*52&&puffMesh.count<840){
          vw.set(x,y,z+(front?-.047:.047)).applyMatrix4(panel);
          billboard(vw.x,vw.y,vw.z,.48+sqrt(d)*.013,0xff9221,.49,3)
       }
       flashes++
    }
 }
 function move(c,t){
    const f=c.autoFlow,near=dist(focus,c.x,c.z)<budget.carRange**2;
    f.age+=t;f.shift=max(0,f.shift-t);
    c.stop=max(0,c.stop-t);c.locked=max(0,c.locked-t);c.light=max(0,c.light-t);c.brake=max(0,c.brake-t);
    c.door=max(0,c.door-1.89*t);c.action=max(0,c.action-t*2.46);
    if(abs(c.vx)+abs(c.vz)>.021){
       c.vx*=1-min(t*2.7,1);c.vz*=1-min(t*2.7,1);
       f.driftX+=c.vx*t;f.driftZ+=c.vz*t
    }
    if(f.sense<=0||!f.age)plan(c,t,near);
    f.sense-=t;
    bus(c,t);
    let old=c.sp,g=f.target-old;
    const decel=f.alert||f.stopAt<old*old/8.03?8.79:5.42;
    const accel=(c.style===8?1.98:3.24)*f.pace;
    const command=sat(g*3.1,-decel,accel);
    f.acc+=sat(command-f.acc,-t*(decel>7?78:31),t*9.09);
    let v=old+f.acc*t;
    if((old-f.target)*(v-f.target)<0)v=f.target;
    v=max(0,v);
    if(f.target<=.015&&v<.136||f.dwell>0)v=0;
    const ds=min(f.stopAt,(v+old)*.5*t);
    if(ds>=f.stopAt-.001){v=0;f.acc=0}
    if(v+2.6*t<old||v<.2&&f.target<.21)c.brake=.29;
    if(v<.25){f.wait+=t;if(f.kind==='end')f.curb=(f.curb||0)+t}
    else{f.wait=0;f.curb=0}
    c.sp=v;c.brakePitch+=((v-old)/max(.0001,t)*.0032-c.brakePitch)*min(1,t*9);
    c.brakePitch=sat(c.brakePitch,-.06,.037);
    if(ds>.00001){
       const p=future(f,ds,Z),si=sin(c.a),co=cos(c.a);
       for(const b of f.close){
          if(b.dead||!nearCarBody(c,b,p.x,p.z,si,co))continue;
          c.sp=b.bot?min(old,max(0,b.sp*cos(c.a-b.a))):0;
          f.acc=0;f.sense=0;c.brake=.27;
          if(!f.blocked){stat.contact++;f.blocked=true}
          return
       }
       f.blocked=false;f.s+=ds;f.stopAt-=ds;c.trip+=ds;stat.meters+=ds;
       finish(c);
       place(c,t);
    }else{
       c.spinSteer*=.82;c.turn*=.92;
       if(f.wait>.28&&c.grounded&&abs(c.pitch)<.0013&&abs(c.roll)<.0013&&f.sense>0&&!(f.driftX||f.driftZ))return
    }
    carBottom(c,t,near&&(dist(focus,c.x,c.z)<91**2||abs(c.y)>.16));
    if(c.dmg>4)smokeDamage(c,t);
    // A wheel leaving the low shoulder of a bridge can make a short hop.
    // Keep driving on a close, intact landing; hand real drops to physics.
    const falling=!c.grounded&&abs(c.vy)>3.3&&(c.vy>0||c.vy< -4.78||carWater(c)||
       c.y-contactY(c.x,c.z,c.y)>.21||abs(c.y-surface(future(f,0,N),N.l))>.53);
    if(c.y<-1.23&&!f.l.main||falling||currentAt(c.x,c.z).h>max(c.y+1.2,1.2)){
       c.autoFlow=null;c.bot=false;c.sp*=.42;stat.stranded++
    }
 }

 function reset(){
    runLine=lineCells=null;passed=0;build();clock=0;queueAt=.25;serial=seen=limit=0;seed=817273;
    stat={added:0,retired:0,boardings:0,departed:0,released:0,contact:0,stranded:0,signal:0,queue:0,foot:0,yield:0,meters:0,bump:0,taken:0};
    for(const c of live)if(cars.includes(c)&&owns(c))retire(c);
    live.length=0;
    for(let i=seats.length-1;i>=0;i--)if(!crowd.includes(seats[i]))seats.splice(i,1);
    stat.retired=0;
    blocks.length=0;blocks.push(...ap.nodes,...ap.localNodes,...openNodes);
    crossings.length=0;
    for(const n of blocks)crossings.push({n,co:cos(n.angle),si:sin(n.angle),slots:[],claim:null});
    for(const r of roads.values())r.controls=crossings.filter(j=>!j.n.open||j.n.open.includes(r));
    radius=budget.carRange+55;pinned=flashes=0;
    focus=vehicle||player;refresh(true)
 }
 function tick(t){
    clock+=t;focus=vehicle||player;
    for(let i=live.length-1;i>=0;i--){
       const c=live[i];
       if(c.bot&&typeof vortices!=='undefined'&&vortices.length)for(const v of vortices){
          if(dist(c,v.p.x,v.p.z)+(c.y-v.p.y)**2<121)c.bot=false
       }
       if(!owns(c)){
          if(c.lastTaken!=null||c===vehicle)stat.taken++;
          if(c.autoFlow){c.autoFlow=null;if(!c.response)c.bot=false}
          live.splice(i,1)
       }
    }
    reserve();borders();
    if(clock>=queueAt){queueAt=clock+.239;refresh(false)}
    clearTickets();
    for(const c of live)move(c,t)
 }
 function report(){
    return {...stat,pinned,flashes,meters:Math.round(stat.meters),lanes:lanes.length,managed:live.length,seats:seats.length,seen,limit,
       rolling:live.filter(c=>c.sp>.47).length,buses:live.filter(c=>c.style===8).length}
 }

 return {reset,tick,owns,bump,report,visible,draw}
})();
