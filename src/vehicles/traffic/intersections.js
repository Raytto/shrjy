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
