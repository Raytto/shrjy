// Street-level wayfinding and deck-mounted details. Z increases towards Huayang.
// Everything except pulse signals lives on an existing destructible piece or on
// a dependent support. Long-distance ornaments never block a live vehicle lane.
const LaneArt=(()=>{
 const stops=[
   '地铁锦城广场东站','环球中心','锦城广场','桂溪生态公园',
   '天府大道世纪城路口','世纪城路口南','地铁世纪城站','天府大道天府二街口',
   '地铁天府三街站','天府软件园','天府大道天华二路口','地铁天府五街站',
   '天府大桥','天府一街东','世纪城路东','天府二街吉泰路口',
   '天府二街中','天府二街东','世纪城南路','新会展中心',
   '天府三街东','天华一路','天府四街东','天华二路'
 ];
 const axial=[0,0,1,2,3,4,4,5,6,6,6,6,7,8,9,10,10,11,12];
 const cross=[13,14,15,16,17,18,18,18,19,6,20,20,8,21,22,23,23,11,11,11];
 const names=[
   ['天府大桥','TIANFU BRIDGE'],['桂龙大桥','GUILONG BRIDGE'],['世纪城路府河大桥','SHIJICHENG RD BRIDGE'],
   ['海洋公园下穿隧道','OCEAN PARK TUNNEL'],['新会展中心下穿隧道','EXHIBITION CENTRE TUNNEL'],
   ['桂溪 · 月牙桥','CRESCENT BRIDGE']
 ];
 const turns=[
   ['G4202','绕城高速','RING EXPRESSWAY','↑'],
   ['出口','锦城广场','JINCHENG PLAZA','↗'],
   ['G4202','成雅高速','CHENGDU — YA’AN','↑'],
   ['G4202','成龙大道','CHENGLONG AVE','↑'],
   ['汇入','绕城高速','RING EXPRESSWAY','↖'],
   ['出口','天府大道','TIANFU AVENUE','↗']
 ];
 // Atlas offsets are in shader texels of the packed 64x64 selector.
 const cell=(id,i,n=6,m=1)=>[id+((i%m)*64+n-1-floor(i/m))/8192,1/m,1/n];
 const label=(site,code)=>{
   const i=site.labelKey??(site.id?cross[RoadReal.streetStops.indexOf(site)]:axial[RoadReal.stations.indexOf(site)]);
   if(i==null)return code;
   site.title=stops[i];
   return cell(414+floor(i/12),i%12,6,2)
 };
 function skin(id,g){
   if(id<414||id>417)return false;
   g.save();g.textAlign='center';g.textBaseline='middle';
   function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
   function text(s,x,y,w,h,c,wt=800){
      g.save();g.translate(x,y);g.fillStyle=c;g.font=wt+' 92px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
      g.scale(w/Math.max(1,g.measureText(s).width),h/92);g.fillText(s,0,0);g.restore()
   }
   const bus=id<416,heading=id===416,w=bus?256:512,H=512/6,white='#fffcf0';
   for(let i=0;i<(bus?12:6);i++){
     const r=bus?floor(i/2):i;
     g.save();g.translate(bus?(i%2)*256:0,r*H);g.scale(w/512,H/100);
     const col=bus?'#07584e':heading?'#0b654c':'#12538c';
     box(0,0,512,101,col);box(5,4,502,92,'#f2f6df');box(10,8,492,84,col);
     if(bus){
       const name=stops[i+(id-414)*12];
       box(18,18,9,64,'#ffc42f');box(485,18,9,64,'#ffc42f');
       text(name,256,50,Math.min(429,name.length*94),62,white)
     }else if(heading){
       const [road,name,en,arrow]=turns[i];
       box(17,18,113,64,white);box(20,21,107,58,col);
       box(20,21,107,12,road[0]==='G'?'#c33b32':'#ffbd2c');
       text(road,73,57,92,35,white);
       text(name,273,37,226,46,white);text(en,273,74,245,21,white,680);text(arrow,452,46,70,72,white)
     }else{
       const [name,en]=names[i];
       for(let x of [25,436]){
         box(x,62,51,5,white);box(x+9,45,5,14,white);box(x+37,45,5,14,white);
         for(let k=0;k<7;k++)box(x+k*7,30+Math.abs(k-3)*2,9,8,white)
       }
       text(name,256,37,Math.min(name.length*68,339),48,white);text(en,256,75,295,19,'#dff3ff',700)
     }
     g.restore()
   }
   g.restore();return true
 }
 const white=0xfff7e4,alloy=0xacc5c6,steel=0x325464,stone=0xbfc3bb,gold=0xffb142,green=0x138379;
 const both=[-1,1],pulses=[],dim=[0,0,0];
 let detail={},shots=0,firstPart=0,labelCount=0;
 function count(group,n=1){detail[group]=(detail[group]||0)+n}
 function draft(o,x,y,z,w,h,d,c,t=0,a=0,p=0,g=0,B=street){
   const uv=Array.isArray(t);
   dim[B===stat?1:B===greens?2:0]++;
   return form(o,x,y,z,w,h,d,c,uv?t[0]:t,a,p,g,uv?t[1]:1,uv?t[2]:1,1,B)
 }
 function stepAt(b,s){
   let a=0,k=b.steps.length-1;
   while(a<k){const i=(a+k+1)>>1;if(b.points[i][3]>s)k=i-1;else a=i}
   return a
 }
 function at(b,s){
   const i=stepAt(b,s),r=b.steps[i],u=s-b.points[i][3]-r.half;
   return {x:r.x+u*r.co,y:r.y+u*r.grade,z:r.z+u*r.si,co:r.co,si:r.si,width:r.width,panels:r.panels,grade:r.grade,half:r.half,ext:r.ext}
 }
 function point(r,v,h,u=0){return [r.x+u*r.co-v*r.si,r.y+h+u*r.grade,r.z+u*r.si+v*r.co]}
 function owner(r,v){
   const p=r.panels;return p[clamp(floor((v/r.width+.5)*p.length),0,p.length-1)]
 }
 function mount(parent,o){
   if(parent)(parent.footRails||(parent.footRails=[])).push(o);return o
 }
 function support(r,v,h,w,l,d,c,solid=false,o=owner(r,v),type='trim'){
   const a=abs(r.co),b=abs(r.si);
   return mount(o,anchor(null,type,...point(r,v,h),w*b+d*a,l,w*a+d*b,c,0,solid))
 }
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
 // Straight panels need unequal inside/outside overhang at an angular joint.
 // Only adjust attached curb strips, never the decks or contact mesh.
 function matchEdges(b,r,i){
   const tangent=(a,d)=>a&&d?(a.co*d.si-a.si*d.co)/(1+a.co*d.co+a.si*d.si):0;
   r.m0=tangent(b.steps[i-1],r);r.m1=tangent(r,b.steps[i+1]);
   if(r.ext<.097)return;
   for(const q of both){
      const o=owner(r,q*r.width*.48);
      for(const a of o.draw){
         if(a.B!==stat||a.t>=260)continue;
         const e=a.m.elements,span=hypot(e[0],e[2]),v=(e[14]-r.z)*r.co-(e[12]-r.x)*r.si;
         if(abs(span-2*(r.half/cos(Math.atan(r.grade))+r.ext))>.035||e[13]<r.y+.039||abs(v)<r.width*.5-1.28||q*v<0)continue;
         const lo=v*r.m0,hi=-v*r.m1,u=(hi+lo)*.5,L=max(.042,2*r.half+hi-lo+.04)/span;
         e[0]*=L;e[1]*=L;e[2]*=L;e[12]+=u*r.co;e[13]+=u*r.grade;e[14]+=u*r.si;
         a.B.mesh.setMatrixAt(a.k,a.m);a.B.dirty=true;count('matched')
      }
   }
 }
 function removeEdge(r,q,lampsOnly=false){
    const o=owner(r,q*r.width*.49);
    for(let k=o.draw.length-1;k>=0;k--){
       const a=o.draw[k],p=a.m.elements;
       if(a.B!==stat||p[13]<r.y+(lampsOnly?2:.14))continue;
       const v=(p[14]-r.z)*r.co-(p[12]-r.x)*r.si;
       if(q*v<r.width*.5-1.68)continue;
       a.B.mesh.setMatrixAt(a.k,m1.makeScale(0,0,0));a.B.dirty=true;
       o.draw.splice(k,1);count('trimmed')
    }
 }
 function isParkway(b){return b.route.id==='guilong'||b.route.id==='tianfu'}
 function railings(b){
   const key=b.route.id,foot=b.route.kind==='walk',trunk=key==='ring',ramp=b.route.kind==='ramp',park=isParkway(b),ruby=key==='expo';
   const whole=park||ruby||key==='moon',n=b.steps.length;
   for(let i=0;i<n;i++){
      const r=b.steps[i],s=b.points[i][3]+r.half;
      matchEdges(b,r,i);
      const vessel=key==='kehua'&&s>2911&&s<3102||trunk&&s>2711&&s<2897;
      const sideDetail=whole||vessel||ramp||trunk&&r.x> -921&&r.x<101||key==='butterfly';
      for(const q of both){
         const v=(r.width*.5-.197)*q,o=owner(r,v);
         const open=opening(b,r,q);
         if(open){removeEdge(r,q);count('merge')}
         if(trunk){
            // Lane edge outside the third lane is a paved shoulder, also used at diverges.
            if(open)ribbon(o,r,q*11.792,.025,.031,.618,0x50595e);
            if(i%2===0&&!open)bar(o,r,q*11.98,.052,.52,.054,.173,white,7)
         }
         if(ramp){
            if(open)ribbon(o,r,q*(r.width*.5-.934),.041,.034,1.824,0x515d61);
            if(key==='ringSE'&&s>658&&q>0)ribbon(o,r,0,.044,.034,2.42,0x50595f);
         }
         if(open)continue;
         if(vessel||ruby&&s>44&&s<290)removeEdge(r,q,true);
         if(sideDetail){
            const footH=foot?.329:.664;
            if(!ramp||r.y>1.8)ribbon(o,r,q*(r.width*.5+.022),-.184,.204,.107,key==='moon'?0xf7bc6d:ramp?0x458e8b:0x2f6b7c,4);
            if(!ramp&&!trunk&&!vessel||i%2===1){
              const c=ruby?0xff7745:key==='moon'?0xffc669:park||vessel?0x86ddf8:0xffca6b;
              bar(o,r,q*(r.width*.5+.097),-.184,r.half*1.84,.095,.095,c,7,0,stat)
            }
            if(park||ruby||foot){
               for(const u of foot?[]:[-.7,.7]){
                  bar(o,r,v,.722,.093,.572,.107,steel,4,r.half*u);
               }
               bar(o,r,q*(r.width*.5-.347),1.045,.557,.126,.068,white,7,r.half*.66)
            }else if(!trunk||i%2===1){
               bar(o,r,q*(r.width*.5-.457),footH,.178,.244,.096,q>0?0xffc46d:0xe3faff,7);
            }
         }
         if(park)walkway(b,r,i,q);
         if(key==='moon')crescent(b,r,i,q,s);
      }
   }
   if(park||ruby||key==='moon')bridgeName(b);
 }
 function bridgeName(b){
   const k=b.route.id,tian=k==='tianfu',walk=k==='moon',g=k==='guilong';
   const val=tian?0:g?1:walk?5:2;
   for(const q of both){
      const d=q>0?(tian?26:g?34:walk?23:39):b.total-(tian?29:g?36:walk?24:46);
      const r=at(b,d),v=q*(tian?18.87:g?12.52:walk?3.617:13.41),H=walk?3.48:4.65,width=walk?3.362:5.723;
      const o=support(r,v,H*.5,.3,H,.33,steel,false,owner(r,v),'pole');
      pier(o,r,q,v,0,H,.172);
      const dx=q*(tian?-.53:walk?-.86:g?.97:-.18);
      sign(o,r,q,v+dx*.5,H-.12,abs(dx)+.45,.153,.13,steel,4);
      panel(o,r,q,v+dx,H,width,walk?.82:1.344,val)
   }
 }
 function walkway(b,r,i,q){
   const avenue=b.route.id==='tianfu',edge=avenue?30.30:12.02;
   const base=avenue?.149:.09,bike=avenue?3.97:3.31;
   const center=q*(edge+bike*.5+.258),rider=q*(edge+bike+.27),ped=q*(edge+bike+1.443);
   if(!avenue)ribbon(null,r,q*15.89,.043,.083,7.77,0xcbc5b3,48);
   const o=owner(r,center);
   ribbon(o,r,center,base+.019,.027,bike,avenue?0x41998c:0x428476);
   ribbon(o,r,rider,base+.044,.026,.112,white);
   ribbon(o,r,ped,base+.028,.045,.384,0xdca84b,4);
   ribbon(o,r,q*(edge+.12),base+.052,.164,.24,0x9b9e96,48);
   if(i%2===1){
      bar(o,r,center,base+.044,r.half*.72,.026,.106,0xf6e6ba);
      bar(o,r,q*(edge+.12),base+.446,.146,.69,.156,steel,4);
      bar(o,r,q*(edge+.12),base+.704,.16,.099,.164,gold,7)
   }
   if(i%7===3){
      for(const off of [-.744,.744]){
         const u=q*.87,v=center+q*off;
         bar(o,r,v,base+.046,1.521,.026,.117,white,0,-u*.39);
         for(const j of both)beam(o,point(r,v,base+.047,u*.47),point(r,v+.27*j,base+.047,-u*.19),.115,.028,white,0,street)
      }
   }
   // Box planters occupy the bridge medians only.
   if(avenue){
      const v=q*19.42,k=owner(r,v),contrast=i%8<4;
      ribbon(k,r,v,.723,.235,2.811,contrast?0x588c45:0x417946,52);
      if(i%5!==3)for(const side of both){
          const flower=contrast?0xff9264:0xeaa3ba;
          for(let j=-1;j<=1;j++)draft(k,...point(r,v+side*.935,.914,j*1.21),1.627,.419,.98,flower,0,-atan2(r.si,r.co),0,0,greens)
      }
      if(q>0&&i%2===0)bar(owner(r,0),r,0,.964,r.half*1.92,.39,2.672,0x477e49,52)
   }
 }
 function crescent(b,r,i,q,s){
    const o=owner(r,q*4);
    ribbon(o,r,q*2.31,.018,.026,3.053,0xd7b57f,48);
    ribbon(o,r,q*.62,.028,.033,.119,0xd99c4e);
    const u=s/b.total,H=1.23+.79*sin(PI*u)+.42*sin(TAU*u)*q;
    const t=q*4.11,z=q*4.439;
    const p=at(b,s-r.half),n=at(b,s+r.half);
    const cap=S=>1.23+.79*sin(PI*S/b.total)+.42*sin(TAU*S/b.total)*q;
    beam(o,point(p,t,cap(s-r.half)),point(n,t,cap(s+r.half)),.198,.154,0x8c6b48,4,street);
    beam(o,point(p,t,cap(s-r.half)-.126),point(n,t,cap(s+r.half)-.126),.121,.108,0xffd17b,7,street);
    sign(o,r,q,t,(H+.99)*.5,.12,H-.92,.137,0x73573c,4);
    if(i%3===0)bar(o,r,z,.121,1.83,.18,.163,0xffbd67,7,0,stat);
    if(i===25||i===46){
       const j=point(r,q*2.97,-r.y+.37);
       for(const dir of both)beam(o,j,point(at(b,s+dir*5.17),q*2.67,-.39),.74,.69,0xcfc7ad,48)
    }
 }
 // Taper pavement, join the remaining outer rails and mark the split tips.
 function edgeJoin(a,s,q,b,t,k,gore=0){
    const r=at(a,s),v=q*(r.width*.5-.23),c=at(b,t),x=k*(c.width*.5-.23);
    const o=owner(r,v),other=owner(c,x),u=point(r,v,.03),w=point(c,x,.03);
    const len=hypot(w[0]-u[0],w[2]-u[2]);
    if(len>20||abs(w[1]-u[1])>1.4)return;
    const dependent=mount(other,mount(o,anchor(null,'trim',(u[0]+w[0])*.5,(u[1]+w[1])*.5+.52,(u[2]+w[2])*.5,.49,1.06,.49,alloy,0,false)));
    for(const [h,c0,wd,hd,tex] of [[.22,0xd6d1c4,.47,.55,48],[.985,0x397783,.152,.175,4],[.585,alloy,.145,.056,4]])beam(dependent,point(r,v,h),point(c,x,h),wd,hd,c0,tex,street);
    if(!gore||len>7.46)return;
    const C=q*(r.width*.5-.204),h=1.319;
    sign(dependent,r,gore,C,.698,.92,1.314,.512,steel,4);
    for(let i=0;i<3;i++)for(const j of both){
       const yaw=atan2(-gore*r.co,-gore*r.si);
       draft(dependent,...point(r,C+j*.187,.321+i*.36,-gore*.282),.49,.144,.071,0xffb535,7,yaw,0,-j*.533)
    }
    pulse(dependent,r,C,h+.116,0,s*.18,gold,.27);
    // Diagonal rumble marks stop short of the playable lane.
    for(let i=0;i<8;i++){
       const d=.233*i+.18,near=at(a,s-gore*(i*3.179+3.39)),slab=owner(near,C);
       beam(slab,point(near,C,.063,1.07*gore),point(near,C-q*d,.063,-.52*gore),.189,.034,white,0,street,.013)
    }
    count('gore')
 }
 function mast(b,d,q,board1,board2=-1,start=5.88){
    const r=at(b,d),wide=b.route.kind==='express',outside=q*(r.width*.5-.482),n=wide?(board2>=0?2:1):1;
    const H=wide?1.972:1.379,w=wide?7.927:5.64;
    const h=start+H*.5,reach=wide?(n===2?15.01:9.71):r.width*.75;
    const o=support(r,outside,h*.5,.394,h,.419,steel,false,owner(r,outside),'pole');
    pier(o,r,q,outside,0,h,.268,steel);
    const hinge=outside-q*reach;
    for(const y of [-.342,.326])sign(o,r,q,outside-q*reach*.5,h+y,reach+.25,.174,.214,alloy,4,.255,stat);
    beam(o,point(r,outside,h-1.741,.254),point(r,mix(outside,hinge,.354),h-.425,.254),.139,.139,steel);
    for(let i=0;i<n;i++){
       const v0=wide?q*(n===2?4.883+i*8.533:10.753):0;
       const width=wide&&i>0?7.944:w;
       const o1=support(r,v0,h,width,H,.23,steel,false,o);
       panel(o1,r,q,v0,h,width,H,i===0?board1:board2,true);
       for(const a of both)sign(o1,r,q,v0+width*.267*a,h+H*.5+.12,.58,.135,.37,steel,4,-q*.136);
       if(i===1)for(let k=0;k<3;k++)pulse(o1,r,v0+q*(k-1)*1.056,h-H*.5-.196,-q*.121,k*.836,gold,.217)
    }
    count('gantry')
 }
 function smallArrow(b,s,q,v,side=0){
    const r=at(b,s),o=owner(r,v),h=.087,z=.48*q;
    bar(o,r,v,h,3.624,.031,.258,white,0,-z);
    for(const j of both)beam(o,point(r,v+side*.82,h,2.99*q),point(r,v+j*.75+side*.53,h,1.43*q),.207,.038,white,0,street);
    if(side)beam(o,point(r,v,h,-.551*q),point(r,v+side*.819,h,2.91*q),.238,.039,white,0,street);
    count('arrow')
 }
 function turnPanel(b,s,q,k=1){
    const r=at(b,s),v=q*(r.width*.5-.191),o=support(r,v,1.192,.189,2.413,.19,alloy,false,owner(r,v),'pole');
    sign(o,r,1,v,1.292,.117,1.743,.133,alloy,4);
    sign(o,r,1,v,2.031,1.427,.931,.105,steel,4);
    sign(o,r,1,v,2.031,1.31,.812,.062,0xffc13e,0,-.072);
    const yaw=atan2(-r.co,-r.si);
    for(const direction of b.route.lanes===2?both:[1]){
       if(direction<0)sign(o,r,-1,v,2.031,1.31,.812,.062,0xffc13e,0,.072);
       for(const j of both)for(const edge of both)
          draft(o,...point(r,v+j*.298,2.031+edge*.171,-.125*direction),.506,.138,.041,0x1a2831,4,yaw,0,-k*edge*.776);
       sign(o,r,direction,v,2.413,1.272,.064,.06,gold,7,-.134*direction)
    }
    pulse(o,r,v,2.586,0,s*.147,0xffbd40,.228)
 }
 function interchange(){
    const get=id=>viaRoutes.find(b=>b.route.id===id),ring=get('ring'),nw=get('ringNW'),ne=get('ringNE'),sw=get('ringSW'),se=get('ringSE');
    if(!ring||!nw||!ne||!sw||!se)return;
    edgeJoin(ring,1695.8,-1,nw,290.6,1);
    edgeJoin(ring,1755.3,-1,nw,243.3,-1,1);
    edgeJoin(ring,1715.6,1,sw,55.3,1);
    edgeJoin(ring,1834.5,1,sw,164.8,-1,1);
    edgeJoin(ring,1964.6,-1,ne,130.6,-1,-1);
    edgeJoin(ring,2021.1,-1,ne,92.7,1);
    edgeJoin(ring,2096.4,1,se,689.8,-1,-1);
    edgeJoin(ring,2143.6,1,se,726.6,1);
    edgeJoin(se,566,-1,sw,352.6,-1);
    edgeJoin(se,538.1,-1,sw,369,1);
    edgeJoin(se,543.7,1,sw,385.6,-1);
    edgeJoin(se,491.4,1,sw,422,-1);
    // Early notice boards sit upstream of the turn; the two streams meet
    // again only on the one-way portion of the divided ramp.
    for(const [s,q,i] of [[1671,1,1],[2070,-1,5],[1677,-1,4],[2182,1,4]]){
       const r=at(ring,s),v=q*(r.width*.5-.485);
       const o=support(r,v,1.795,.231,3.561,.214,alloy,false,owner(r,v),'pole');
       pier(o,r,q,v,.125,3.121,.144);
       panel(o,r,q,v,3.271,4.925,1.216,i,true);
       if(i!==4){sign(o,r,q,v,2.562,4.81,.091,.142,gold,7,-q*.173);pulse(o,r,v,4.051,-q*.029,1.27,gold,.321)}
    }
    mast(ring,1591,1,3,1);
    mast(ring,2234,-1,2,5);
    mast(ring,1138,1,0);
    mast(ring,2582,-1,0);
    mast(nw,198,1,4,-1,5.28);
    mast(se,607,1,4,-1,5.3);
    mast(sw,198,1,5,-1,5.19);
    mast(ne,266,1,1,-1,5.22);
    mast(se,162,-1,5,-1,5.17);
    for(const [d,q] of [[1628,1],[1671,1],[2217,-1],[2169,-1]]){
       smallArrow(ring,d,q,9.83*q,q);
       smallArrow(ring,d,q,6.21*q)
    }
    for(const [b,array] of [[nw,[65,139,244]],[ne,[146,214,328]],[sw,[131,221,313]]])
       for(const s of array)smallArrow(b,s,1,0);
    for(let s of [137,216,359,465])for(let q of both)smallArrow(se,s,q,2.19*q);
    for(let [b,begin,end,side] of [[sw,265,350,-1],[nw,147,232,-1],[ne,194,295,-1],[se,359,477,1]])
       for(let d=begin;d<=end;d+=17.673)turnPanel(b,d,side,-side);
    // Short dashed guide line along the surface-to-deck split. Gap lengths
    // follow actual lane-bend lengths rather than fragment count.
    for(const [b,f,t,q] of [[ring,1719,1819,1],[ring,1969,2012,-1],[ring,1704,1749,-1],[ring,2099,2144,1]]){
       for(let d=f;d<t;d+=6.741){const r=at(b,d);bar(null,r,q*11.594,.067,2.779,.031,.157,white)}
    }
    for(let d of [252,290,329])smallArrow(sw,d,1,0);
    for(let d of [561,577,590])smallArrow(se,d,1,2.09);
 }
 // Lining and ceiling are different destructible objects in the host city.
 // Look them up once at construction; the fixtures inherit the exact owner.
 function substrate(r,q,roof){
    const [x,,z]=point(r,q*(roof?r.width*.245:r.width*.5-.23),0);
    let found=null;
    region(x,z,.12,o=>{
       if(o.type===(roof?'trim':'lining')&&abs(o.x-x)<.021&&abs(o.z-z)<.021&&(!roof||abs(o.y+1.34)<.081))found=o
    });
    if(!found)count('orphan');
    return found
 }
 function goArrow(o,r,q,v,h,u){
    const hue=0x46fc9c;
    sign(o,r,q,v,h,1.063,.611,.17,0x152431,4,u);
    const xy=q*.122;
    for(const side of both)draft(o,...point(r,v+.152*side,h-.032,u-xy),.403,.088,.074,hue,7,atan2(-q*r.co,-q*r.si),0,side*.615);
    sign(o,r,q,v,h+.067,.104,.294,.077,hue,7,u-xy)
 }
 function underpass(b){
    const expo=b.route.id==='expo',lamp=expo?0xffc472:0x7cdeff,accent=expo?0x994c30:0x167799;
    const closed=b.steps.map(r=>r.z>=b.route.cover[0]&&r.z<=b.route.cover[1]);
    const first=closed.indexOf(true),last=closed.lastIndexOf(true);
    for(let i=0;i<b.steps.length;i++){
       const r=b.steps[i];
       for(const q of both){
          const wall=substrate(r,q,false);if(!wall)continue;
          const v=q*(r.width*.5-.63),h=1.625;
          if(r.y< -2.46){
             // Reflective bands and distance rhythm on the center guard.
             const k=owner(r,0);
             bar(k,r,q*2.192,.542,r.half*.53,.201,.135,gold,7);
             if(i%3===1)bar(k,r,q*2.132,.918,.193,.298,.237,alloy,4)
          }
          if(!closed[i]){
             if(r.y< -2.34){
               ribbon(wall,r,v,1.47,.213,.156,accent);
               if(i%2===0)bar(wall,r,v,1.98,.279,.63,.136,lamp,7)
             }
             continue
          }
          const roof=substrate(r,q,true);if(!roof)continue;
          count('roof');
          const n=q>0?i-first:last-i;
          const top=-r.y-1.62;
          const mid=q*9.696;
          if(n===0){
             panel(roof,r,q,mid,top-.64,7.331,1.338,expo?4:3,false);
             sign(roof,r,q,mid,top-.036,14.38,.201,.279,steel,4);
             for(const side of both)sign(roof,r,q,mid+side*5.244,top-.616,2.49,.174,.251,lamp,7);
             count('portal')
          }else if(n%11===1||n%11===2){
             bar(roof,r,q*9.24,top-.132,.157,.176,15.397,steel,4);
             bar(roof,r,q*9.24,top-.192,.191,.123,14.966,lamp,7)
          }else if(n%11===4){
             bar(roof,r,q*9.6,top-.173,.271,.316,14.405,steel,4);
             for(let a=0;a<4;a++)goArrow(roof,r,q,q*(4.4+3.55*a),top-.497,0)
          }
          ribbon(wall,r,v,1.686,.574,.118,accent);
          ribbon(wall,r,v,2.03,.086,.134,lamp,7);
          if(n%3===1){
             bar(wall,r,v,2.517,.417,.825,.178,white,7);
             for(const sign of both)beam(wall,point(r,v-q*.081,1.624,q*.064),point(r,v-q*.081,1.624+sign*.231,-q*.311),.094,.114,white,7,street)
          }
          if(n%11===4)bar(roof,r,q*16.042,top-.682,.241,1.346,.328,lamp,7);
       }
    }
 }
 // Low terraced planting inside the cloverleaf. Independent seed and ground
 // checks prevent trees on the roadway and preserve the eastbound launch line.
 function parkland(){
    const basins=RoadReal.ringLawns;if(!basins)return;
    let seed=8307292;
    const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const contains=(p,x,z)=>{
       let in0=false;
       for(let j=0,k=p.length-1;j<p.length;k=j++){
         const a=p[j],b=p[k];
         if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])in0=!in0
       }
       return in0
    };
    const empty=(x,z,w,h)=>{
       if(!(RoadReal.clearLane(x,z,w+1.73)&&abs(RoadReal.avenueX(z)-x)>w+41)||isRiver(x,z))return false;
       if(z>-2827-w&&z< -2788+w&&x>-427-w&&x< -43+w)return false;
       const blocks=viaCells.get(dkHash(x,z));
       if(blocks)for(const r of blocks){
         const dx=x-r.x,dz=z-r.z;
         if(abs(dx*r.co+dz*r.si)<r.half+w+1.13&&abs(dz*r.co-dx*r.si)<r.width*.5+w+1.57)return false
       }
       let ok=true;
       region(x,z,w+1.38,o=>{
          if(o.dead||!ok||o.y-o.h*.5>h+.41||o.y+o.h*.5<.045||o.type==='pave')return;
          if(abs(o.x-x)<w+o.w*.5&&abs(o.z-z)<w+o.d*.5)ok=false
       });return ok
    };
    function plant(x,z,s,tone=0){
       if(dim[2]>3828||dim[1]>2862||!empty(x,z,2.91*s,7.39*s))return;
       const h=5.42*s,w=.346*s;
       const o=anchor(null,'tree',x,h*.5,z,w,h,w,0x634531);
       draft(o,x,1.919*s,z,w,3.799*s,w,0x68452e,51,0,0,0,stat);
       const set=tone===1?[0x957f2b,0xcdaf41,0xe6bf4b,0xfae88d]:tone===2?[0x275537,0x327342,0x3e8145,0x79a23d]:[0x3d742e,0x568736,0x80a443,0xa3b948];
       const k=rnd()*TAU;
       draft(o,x,4.29*s,z,4.058*s,3.97*s,4.04*s,set[0],52,k,0,0,greens);
       for(let i=0;i<5;i++){
          const a=k+TAU*(i*.2),d=(1.02+.49*rnd())*s,H=(3.92+.75*rnd())*s;
          draft(o,x+d*cos(a),H,z+d*sin(a),2.54*s,2.92*s,2.53*s,set[i<2?1:2],52,a,0,0,greens)
       }
       draft(o,x-.39*s,5.65*s,z+.138*s,3.292*s,2.544*s,3.233*s,set[3],52,k,0,0,greens);
       count('trees')
    }
    function bed(x,z,turn,col,flower=false,size=1){
       if(dim[2]>3826||dim[1]>2872||!empty(x,z,1.53*size,1.123))return;
       const c=cos(turn),s=sin(turn),L=size*3.224,W=size*1.336;
       const o=anchor(null,'trim',x,.355,z,abs(c)*L+abs(s)*W,.699,abs(c)*W+abs(s)*L,0x588638,0,false);
       draft(o,x,.294,z,L,.527,W,0x396e31,52,-turn,0,0,stat);
       for(let i=-1;i<=1;i++){
          const k=i*size*.987;
          draft(o,x+c*k,.616+rnd()*.18,z+s*k,1.53*size,.802,1.39*size,col,52,-turn,0,0,greens);
          if(flower)draft(o,x+c*k,.991,z+s*k,.887*size,.394,.726*size,i?0xffbc49:0xff7756,0,-turn,0,0,greens)
       }
       count('beds')
    }
    function border(p,rate,flowers=true){
       for(let i=0;i+1<p.length;i++){
          const [x,z]=p[i],dx=p[i+1][0]-x,dz=p[i+1][1]-z,L=hypot(dx,dz);
          for(let j=0;j<L;j+=rate)bed(x+dx*j/L,z+dz*j/L,atan2(dz,dx),j%10<4?0x83ab3b:0x56883f,flowers&&j%14<6,1.114)
       }
    }
    border([...basins[0],basins[0][0]],3.66);
    border([[-280,-2768],[-254,-2761],[-232,-2747],[-206,-2740],[-188,-2740]],3.78);
    border(basins[1],5.19,false);
    border([[-333,-2839],[-336,-2874],[-332,-2946],[-331,-3009]],4.51);
    for(const p of basins){
       const xx=p.map(t=>t[0]),zz=p.map(t=>t[1]);
       for(let i=0;i<286;i++){
          const x=mix(min(...xx),max(...xx),rnd()),z=mix(min(...zz),max(...zz),rnd());
          if(!contains(p,x,z)||p===basins[0]&&abs(x+232)<19&&abs(z+2747)<12)continue;
          plant(x,z,.64+rnd()*.547,rnd()<.16?1:rnd()<.5?2:0)
       }
    }
    // Clustered groves soften the concrete inside both north-side exits.
    for(const [x0,z0,W,D,n] of [[-260,-2884,35,32,32],[-170,-2927,86,37,49],[-488,-2866,97,16,39],[-372,-2972,17,72,29],[-171,-2748,14,15,14],[-327,-2860,13,35,24]]){
       for(let j=0;j<n;j++)plant(x0+(rnd()-.5)*W*2,z0+(rnd()-.5)*D*2,.68+rnd()*.44,rnd()<.12?1:2)
    }
    for(let s of [-1,1])for(let i=0;i<31;i++){
       const z=-3078+i*6.04;
       plant(-324+s*(s>0?33:24)+2.41*sin(i*.22),z,.873+.183*rnd(),i%8===1?1:0)
    }
    // Keep the southern park entrance and the whole race footprint unobstructed.
 }
 // The magnolia luminaires continue from the avenue across the central
 // planting. Unlike the edge trim, these independent columns can be knocked down.
 function petals(b){
    for(const q of both)for(let s=13.8;s<b.total-8;s+=39.15){
       const r=at(b,s),v=q*19.42,h=10.84,metal=0x936e4c;
       const o=support(r,v,h*.5,.369,h,.373,metal,true,owner(r,v),'pole');
       o.roadKind='lamp';o.avenueFlower=true;
       sign(o,r,1,v,h*.5,.214,h,.216,metal,4);
       sign(o,r,1,v,.56,.49,1.131,.482,0x665337,4);
       sign(o,r,1,v,1.153,.513,.16,.481,0xc8a268,4);
       function arm(k,j,height,c){
          const tip=point(r,v+k,height,j),base=point(r,v,h-1.79,0);
          beam(o,base,tip,.153,.157,metal,4,street);
          draft(o,tip[0],tip[1]+.365,tip[2],.456,.839,.443,c,7,0,-j*.123,k*.128,greens)
       }
       for(const side of both){
          arm(1.767*side,0,h+.158,0xffedcd);
          arm(.985*side,0,h+.78,0xffdeb2);
          arm(0,side*1.543,h+.246,0xfff4ce)
       }
       arm(0,0,h+1.423,0xffeed4);
       const [x,y,z]=point(r,v,h+.782,.027);
       lamps.push({o,x,y,z});
       count('magnolias')
    }
 }
 function airline(){
    const center=-2806;
    for(const q of both){
       for(let i=0;i<20;i++){
          const x=-266.7+i*9.82;
          if(x> -196&&x< -151)continue;
          const z=center+q*5.29,o=anchor(null,'trim',x,.087,z,.581,.173,.376,steel,0,false);
          draft(o,x,.07,z,.54,.138,.361,steel,4);
          draft(o,x,.166,z,.354,.081,.199,0xb783fc,7);
          pulse(o,{x,y:0,z,si:0,co:1,grade:0},0,.267,0,i*.913,0xe8c4ff,.192)
       }
    }
 }
 function init(){
   pulses.length=0;dim.fill(0);detail={};shots=0;firstPart=parts.length;
   for(const b of viaRoutes){
      const r=b.route;
      if(r.id==='magnolia')continue;
      if(r.kind==='tunnel'){underpass(b);continue}
      if(r.id==='ring'||r.id==='kehua')span(b,r.id==='ring');
      if(r.id==='expo')flame(b);
      railings(b);
      if(r.id==='tianfu')petals(b)
   }
   interchange();parkland();airline();
   labelCount=parts.length-firstPart
 }
 function draw(){
   if(!pulses.length)return;
   const t=uniforms.clock.value,p=camera.position;
   shots=0;
   for(const a of pulses){
      if(a.o.dead||a.o.falling||(a.x-p.x)**2+(a.z-p.z)**2>170*170||sin(t*5.18-a.phase)<.287)continue;
      drops.add(a.m,a.c,7);shots++
   }
 }
 function report(){return {anchors:labelCount,forms:dim.slice(),pulses:pulses.length,visible:shots,detail:{...detail}}}
 return {skin,label,init,draw,report}
})();
