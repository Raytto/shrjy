 // U follows the route, V is the horizontal offset to the driver's right.
 function bar(o,r,v,h,len,H,D,c,t=0,u=0,B=street){
   const p=Math.atan(r.grade);
   return draft(o||owner(r,v),...point(r,v,h,u),len/cos(p),H,D,c,t,-atan2(r.si,r.co),0,p,B)
 }
 function ribbon(o,r,v,h,H,D,c,t=0,B=street,over=.012){
   if(r.m0!=null){
      const a=v*r.m0,b=-v*r.m1;
      return bar(o,r,v,h,max(.047,2*r.half+b-a+over+D*(abs(r.m0)+abs(r.m1))*.5),H,D,c,t,(a+b)*.5,B)
   }
   return bar(o,r,v,h,2*(r.half+r.ext*(2*abs(v)+D)/r.width)+over,H,D,c,t,0,B)
 }
 function sign(o,r,q,v,h,w,H,d,c,t=0,u=0,B=street){
   return draft(o||owner(r,v),...point(r,v,h,u),w,H,d,c,t,atan2(-q*r.co,-q*r.si),0,0,B)
 }
 function beam(o,a,b,w,h,c,t=4,B=stat,k=.052){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
   const x=(a[0]+b[0])*.5,y=(a[1]+b[1])*.5,z=(a[2]+b[2])*.5,L=hypot(dx,dy,dz)+k,ry=atan2(dx,dz),rx=-atan2(dy,hypot(dx,dz));
   if(B!==stat)return draft(o,x,y,z,w,h,L,c,t,ry,rx,0,B);
   // Keep the silhouette of the arch in the same LOD as the deck below it.
   const mat=trs(m1,x,y,z,w,h,L,ry,rx),n=B.add(mat,c,t,1,1,1,max(w,h)>.62?3:2);
   if(n!==-1){dim[1]++;o.draw.push({B,k:n,m:mat.clone(),c,t})}
   return o
 }
 function pulse(o,r,v,h,u,phase,c=gold,w=.137){
   const [x,y,z]=point(r,v,h,u);
   pulses.push({o,x,z,phase,c,m:trs(M(),x,y,z,w,w*.76,w,-atan2(r.si,r.co))})
 }
 function pier(o,r,q,v,y,H,thick,c=steel){
    sign(o,r,q,v,y+H*.5,thick,H,thick,c,4);
    sign(o,r,q,v,y+.234,thick*1.85,.462,thick*1.85,alloy,4);
    sign(o,r,q,v,y+.487,thick*1.91,.063,thick*1.9,gold)
 }
 function panel(o,r,q,v,h,w,d,i,express=false){
    sign(o,r,q,v,h,w+.205,d+.145,.215,steel,4);
    sign(o,r,q,v,h,w,d,.065,0xffffff,cell(express?416:417,i),-q*.139);
    sign(o,r,q,v,h+d*.5+.074,w+.31,.062,.39,alloy,4);
    sign(o,r,q,v,h+d*.5+.042,w*.81,.038,.108,white,7,-q*.216);
    count('board')
 }
 // The Ke Hua crossing is a pair of asymmetrical splayed arches.
 // The much more northerly ring crossing is a tied arch with twin latticed ribs.
 function span(b,ring){
   const half=ring?65.1:82,ctr=ring?2804.6:3013,N=ring?20:24;
   const gap=2*half/N;
   const deck=(s,q,h=0,shift=0)=>point(at(b,s),q*(b.route.width*.5-.2+shift),h);
   const core=(j,q,lift=0,shift=0)=>{
      const t=j*2/N-1,c=1-t*t,s=ctr+t*half,e=ring?0:q<0?10.8:6.8,H=ring?32.55:q<0?38.7:30.4;
      return deck(s,q,-(ring?6.54:1.66)+c*H+lift,e*c+shift)
   };
   for(const q of both){
      let last=null,next=null;
      for(let j=0;j<N;j++){
        const i=j<N/2?j:N+N/2-1-j,s=ctr-half+(i+.5)*gap;
        const r=at(b,s),v=q*(r.width*.5-.2),a=core(i,q),c=core(i+1,q),P=core(i+.5,q);
        // A struck segment releases its hanging members and the unsupported half-span.
        const color=ring?0x7babad:0xe8edf1,h=ring?3.05:2.46+1.31*abs(i*2/N-1);
        const host=owner(r,v),o=mount(host,anchor(null,'girder',P[0],P[1],P[2],abs(c[0]-a[0])+.98,abs(c[1]-a[1])+h,abs(c[2]-a[2])+.98,color,0,false));
        if(j<N/2){if(last)mount(last,o);last=o}
        else{if(next)mount(next,o);next=o}
        if(ring){
           beam(o,core(i,q,-1),core(i+1,q,-1),.93,.94,color,4,stat,.18);
           beam(o,core(i,q,1),core(i+1,q,1),.93,.94,0xb2cecc,4,stat,.18);
           beam(o,core(i,q,-1),core(i,q,1),.43,.43,steel);
           beam(o,core(i,q,i%2?1:-1),core(i+1,q,i%2?-1:1),.29,.29,0x547e80);
           beam(o,core(i,q,1.51),core(i+1,q,1.51),.221,.231,0xffbc71,7)
        }else{
           beam(o,a,c,1.67,h,color,4,stat,.49);
           beam(o,core(i,q,.57,.846),core(i+1,q,.57,.846),.23,.32,0x89dffc,7,stat,.21);
           beam(o,core(i,q,-h*.433,-.84),core(i+1,q,-h*.433,-.84),.215,.356,0x96e7ff,7,stat,.28)
        }
        const foot=deck(ctr-half+i*gap,q,.48,.031);
        if(a[1]>foot[1]+1.8){
           beam(o,foot,core(i,q,-1),.119,.133,ring?0x425f68:0xb5c9ce);
           if(ring)beam(o,deck(ctr-half+i*gap,q,.48,-.393),core(i,q,-1,-.39),.118,.134,0x688691);
           draft(o,foot[0],foot[1]+.321,foot[2],.631,1.296,.642,color,4,0,0,0,stat)
        }
        if(ring&&q<0&&i>=5&&i<=15&&i%2){
           const strut=mount(o,anchor(null,'girder',r.x,a[1]+.33,r.z,.8,1.1,1,color,0,false));
           beam(strut,core(i,-1,1),core(i,1,1),.81,.85,color);
           if(i<15){
             beam(strut,core(i,-1,.78),core(i+2,1,.78),.372,.405,0x67909a);
             beam(strut,core(i,1,.78),core(i+2,-1,.78),.372,.405,0x67909a)
           }
        }
      }
   }
   count(ring?'ringArch':'wingArch',2)
 }
 // Red mast, unequal end spans and twenty paired fan stays over the Jinjiang.
 function flame(b){
   const base=192,red=0xd63721,orange=0xff582d,dark=0x963426,V=14.73;
   const here=(s,q,h,k=0)=>point(at(b,base+s),q*(V+k),h);
   for(const q of both){
      let pole=null;const masts=[];
      const nodes=[[-1,-4.9,5.32],[-1,.65,5.41],[-1.37,8.04,5.24],[-1.41,15.29,4.81],[-.83,22.54,4.51],[.33,29.66,4.26],[2.12,36.76,4.07],[4.42,43.67,3.86],[7.04,50.05,3.61]];
      for(let j=0;j+1<nodes.length;j++){
         const a=nodes[j],z=nodes[j+1],d=(a[0]+z[0])*.5,w=(a[2]+z[2])*.5,h=(a[1]+z[1])*.5,r=at(b,base+d);
         const o=support(r,q*V,h,2.51,z[1]-a[1]+.46,w,red,false,pole||owner(r,q*V),'girder');
         pole=o;masts.push(o);
         const k=(delta,depth)=>beam(o,here(a[0]+delta,q,a[1],depth),here(z[0]+delta,q,z[1],depth),depth===0?2.45:.315,depth===0?w:.287,depth===0?red:delta>0?0xff4118:0xff8042,depth===0?4:7,stat,depth===0?.56:.18);
         k(0,0);for(const t of both){k(-w*.37,1.284*t);k(w*.37,1.284*t)}
      }
      const arm=support(at(b,base+5),q*V,8,2.1,17,5,dark,false,masts[1],'girder');
      beam(arm,here(12,q,-5.8),here(-1.2,q,19.1),2.16,3.5,0xe74524,4,stat,.39);
      beam(arm,here(12,q,-5.8,1.118),here(-1.2,q,19.1,1.118),.108,.101,0xff8a35,7);
      const tip=here(7.46,q,50.21);
      draft(pole,tip[0],tip[1],tip[2],3.74,.281,2.57,0xffb44b,7,0,0,.28,stat);
      for(let i=0;i<10;i++){
         for(const s of both){
            const h=24.1+i*2.61,d=-.61+.18*(h-23)+.0043*(h-23)**2;
            const end=s<0?-(21+i*11.92):20+i*6.68;
            const r=at(b,base+end),o=owner(r,q*V),cap=support(r,q*V,.39,.88,.89,1.05,steel,false,o);
            const head=masts[min(7,4+floor(i*.389))];mount(head,cap);
            beam(cap,here(end,q,.73),here(d,q,h),.144,.155,0x2f4854,4);
            sign(cap,r,1,q*V,.46,.72,.987,1.178,steel,4,0,stat);
            sign(cap,r,1,q*V,.89,.751,.135,1.222,0xffab4c,7);
            count('stay')
         }
      }
   }
   count('torch')
 }
 // End the original edge trim right at the merge. Keep the load-bearing
 // panels, suspension heights and hit targets where the city built them.
 function opening(b,r,q){
   const id=b.route.id;
   if(!id.startsWith('ring'))return false;
   if(id==='ring'&&(r.x< -560||r.x>130))return false;
   if(id==='ringNW'&&q<0&&r.z< -3044)return true;
   if(id==='ringSE'&&q>0&&r.z< -3033)return true;
   if(id==='ringNE'&&r.z< -3088)return true;
   const span=r.width*.5+(id==='ring'?.271:-.223);
   for(const side of [0,-.89,.89]){
     const [x,y,z]=point(r,q*span,0,r.half*side);
     const group=viaCells.get(dkHash(x,z));
     if(group)for(const other of group){
       if(!other.panels.length||!other.panels[0].via?.startsWith('ring')||other.panels[0].via===id)continue;
       const a=x-other.x,c=z-other.z,d=a*other.co+c*other.si,v=c*other.co-a*other.si;
       if(abs(d)<other.half+other.ext+.12&&abs(v)<=other.width*.5+(id==='ring'?-.08:.384)&&abs(other.y+d*other.grade-y)<.55)return true
     }
   }
   return false
 }
