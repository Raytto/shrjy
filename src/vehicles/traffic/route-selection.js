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
