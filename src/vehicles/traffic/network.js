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
