 // C wings have an actual soffit but use the pavement as their floor. The
 // open spans under the bridges have no soffit, and stay clear. Attach the
 // lamps directly to each roof tile so the fracture solver takes them too.
 function wingLights(b,o,x,z,w,d){
   if(w<2.6||d<2.4||stat.mesh.count>stat.cap-17000||o.draw.some(t=>t.t===7))return;
   const len=min(w>8?3.157:2.534,w-.51);
   for(let u of (w>8?[-.243,.243]:[0]))for(let v of (d>10?[-.228,.228]:[0])){
     const y=o.y-o.h*.5;
     band(b,o,x+u*w,y-.039,z+v*d,len,.079,.311,0x3d5161,5);
     band(b,o,x+u*w,y-.092,z+v*d,len-.118,.045,.225,CeilingLight.tint(b,o.x,o.z,o.l),7)
   }
 }
 // Keep a through aisle on both axes. Each bay also leaves an outer passage
 // to the next, even on the short edge of a narrow or rotated building.
 function officeBay(c){
   const {doc,a,x,z,i,j}=c,{b,dx,dz,nx,nz}=doc;
   const upper=c.n>0,wing=b.kind==='campusWing',lobby=!upper&&(b.kind==='campusTower'||b.kind==='spawn');
   if(min(dx,dz)<5.8||a.h<2.93||wing&&!a.mask)return;
   // D5–D7 keep their reception, gates, lift, benches and staffed islands.
   if(lobby&&(i<2||i>3))return;
   const key=doc.id*17+i*5+j*3+c.n*7,side=j*2<nz?1:-1,sx=i*2<nx?-1:1;
   // C10–C12 have a recessed facade, set back from the column line.
   const recess=b.kind==='campusTowerC';
   const u=upper?x:abs(x)<.1?sx*3.51:lobby?x+sx*.89:recess?clamp(x,-11.86,11.86):x;
   const v=upper?z:abs(z)<.1?-side*3.51:recess?clamp(z,-11.86,11.86):z;
   if(!upper&&(abs(u)<3.05||abs(v)<2.95)||abs(u-x)>dx*.5-2.43||abs(v-z)>dz*.5-2.38)return;
   const obs=[],deck=a.real||a.mask;
   region(c.X,c.Z,5.9,o=>{
     if(!o.solid||o.type==='pave'||o.y+o.h*.5<=a.y+.083||o.y-o.h*.5>=a.y+2.62)return;
     const [X,Z]=project(b,o.x,o.z),C=o.ow?o.oc:1,S=o.ow?o.os:0;
     const h=abs(b.co*C+b.si*S),k=abs(b.co*S-b.si*C),w=o.ow||o.w,d=o.od||o.d;
     obs.push({x:X,z:Z,w:(h*w+k*d)*.5,d:(h*d+k*w)*.5})
   });
   const clear=(X,Z,w,d)=>{
     const r=w*.5,t=d*.5;
     if(abs(X-x)+r>dx*.5-.72||abs(Z-z)+t>dz*.5-.72||
        !upper&&(abs(X)-r<(lobby?2.92:1.17)||abs(Z)-t<(lobby?2.14:1.24)))return false;
     if(!upper&&wing&&abs(X-doc.portal)<r+2.06)return false;
     for(const p of obs)if(abs(X-p.x)<r+p.w+.17&&abs(Z-p.z)<t+p.d+.17)return false;
     if(deck)for(let s of [-1,1])for(let k of [-1,1])if(!covering(deck,X+r*s,Z+t*k,.025))return false;
     return true
   };
   const accent=paint(c,[0x257473,0x457194,0xc66f43,0x508566],5);
   const layout=lobby?(i===2&&j===1?0:4):key%9;
   let X=u,W=3.64;
   c.uid=180;
   const table=v+(abs(v)>3.83?.364:0)*side;
   const room=layout<2&&clear(u,table,4.63,4.26);
   if(room){
     meeting(c,u,table,side,true);W=4.63
   }else if(layout===2&&b.kind!=='profile'&&clear(u,v,4.49,3.174)){
     lounge(c,u,v,side);return
   }else{
     const seats=key%3===0&&clear(u,v,5.48,3.53)?3:2;
     if(seats===3)W=5.48;
     if(!clear(u,v,W,3.53)){
       // A return wall or shaft can still leave room for a two-person desk.
       if(clear(u+sx*.911,v,1.867,3.53))X=u+sx*.911;
       else if(clear(u-sx*.911,v,1.867,3.53))X=u-sx*.911;
       else return;
       W=1.867
     }
     const N=W<2?1:seats;
     for(let k=0;k<N;k++)for(let s of [-1,1]){
       desk(c,X+(k-(N-1)*.5)*1.804,v+s*.433,s,key+2*k+(s>0?1:0))
     }
     const end=X+sx*(W*.5+.33);
     if(key%3!==0&&clear(end,v,.161,3.51))screen(c,end,v,3.486,accent)
   }
   // A low-pile mat delineates the work area without adding a movement step.
   c.uid=210;
   const mat=host(c,'cabinet',X,a.y+.012,v,W,.024,3.52,0x466474,false);
   box(mat,X,a.y+.012,v,W,.024,3.52,paint(c,[0x547278,0x526978,0x736959],2),4);
   box(mat,X,a.y+.027,v+1.668*side,W-.104,.009,.062,accent,4,0,0,1);
   c.uid=215;
   const q=X-sx*(W*.5+.563),k=v-side*2.413;
   if(clear(q,v,.733,.774)){
     if(key%4===0)planter(c,q,v);
     else if(key%4===1)waterCooler(c,q,v,side);
     else purifier(c,q,v,side)
   }else if(!room&&clear(X,k,.771,.681)){
     if(key%3===0)planter(c,X,k);
     else purifier(c,X,k,-side)
   }
 }
 function furnishCell(c){
   const {doc,a,x,z,n,i,j}=c;
   if(c.furnished||c.stair)return;c.furnished=true;
   if(c.failed)return;
   const {b,dx,dz}=doc;
   if(doc.store||doc.home)return Suites.decor(c,kit);
  if(doc.office&&(!doc.manual||n&&c.base)&&(!doc.wings||a.y>12.5))return officeBay(c);
   if(c.keepOpen)return;
   // Original club, shopfronts, lifts, stairs and landmark lobbies have priority.
   if(b.name==='软件园 D4'||(b.kind==='campusCourt'||b.kind==='campusTower'||b.kind==='spawn')&&n===0||
      doc.center&&n<2||doc.open&&n===0||b.kind==='arch'&&a.y<8||
      b.kind==='royal'||b.kind==='atrium'||doc.manual&&n&&!c.base||
      doc.wings&&abs(x)<18.94&&abs(z)<18.94&&a.y<12.5)return;
   const key=Math.abs((doc.id*103+i*29+j*13+n*5)|0);
   const space=dx>=6.3&&dz>=5.16;
   const side=dx<7.95||dz<7.3?(j*2<doc.nz-1?-1:1):((doc.id+j+n)%2?1:-1);
   // A return wall, walkway or neighbouring wing may belong to another
   // building. Query it once, before any of this bay's props join the grid.
   let obstacles;
   region(c.X,c.Z,3.365,o=>{
      if(!o.solid||o.interior&&o.b===b||o.type==='pave'||o.y+o.h*.5<=a.y+.08||o.y-o.h*.5>=a.y+2.11)return;
      (obstacles??=[]).push(o)
   });
   const clear=(u,v,w,d)=>{
      if(conflicts(doc,u,v,w,d,a.y,2.11))return false;
      if(obstacles){
        const [X,Z]=worldPair(b,u,v);
        for(const o of obstacles){
           const [du,dv]=o.ow?planGap(o,X,Z):[max(0,abs(o.x-X)-o.w*.5),max(0,abs(o.z-Z)-o.d*.5)];
           if(du*du+dv*dv<(w*w+d*d)*.25)return false
        }
      }
      if(n&&c.base&&a.real)for(const k of [-1,1])for(const m of [-1,1]){
         if(!covering(a.real,u+k*w*.46,v+m*d*.46,.024))return false
      }
      return true
   };
   // Leave a continuous outer aisle. Larger arrangements require one clear
   // footprint. Their centres sit off the seams of the four breakable tiles.
   const layout=(doc.id*5+i*3+j*7+n*5)%13;
   if(dx>=7&&dz>=7.16&&a.h>=2.98){
     if(layout<2){
       if(clear(x+.183,z-.187*side,3.256,3.747)){
         c.uid=140;meeting(c,x+.183,z+.314*side,side)
       }
       return
     }
     if(layout===4||layout===11){
       if(clear(x+.088,z+.171*side,4.419,3.025)){
         c.uid=150;lounge(c,x+.088,z+.108*side,side)
       }
       return
     }
   }
   let ok=0;
   for(let m of (space?[-1,1]:[0])){
      const u=x+m*.905,v=z-side*min(1.142,dz*.18);
      c.uid=100+(m+1)*5;
      if(dx>=3.9&&dz>=3.8&&clear(u,v+.422*side,1.82,1.88)){
        desk(c,u,v,side,key+m+1);ok++
      }
   }
   if(space&&(key%5||!ok)){
      const wide=dx>=8.07,sign=i*2<doc.nx-1?1:-1;
      const u=x+sign*(wide?2.382:1.484),v=z+side*(wide ? .494 : 1.051);
      c.uid=125;
      if(clear(u,v,1.292,.942)){
         const type=key%7;
         if(type<2)shelf(c,u,v,side);
         else if(type===4||type===6)waterCooler(c,u,v,side);
         else planter(c,u,v)
      }
   }
   if(!ok&&dx>=3.9&&dz>=3.8&&clear(x,z,1.88,1.922)){
      c.uid=132;desk(c,x,z-.431,1,key)
   }
 }
 function occupy(doc,n,i,j,rich){
   const {b,nx,nz,dx,dz,floors}=doc,a=floors[n];
   if(!a||!a.h||a.l>=b.active||i<0||j<0||i>=nx||j>=nz)return;
   const key=(n*nz+j)*nx+i;
   if(doc.failed.has(key)||doc.vacancies.has(key))return;
   const id=doc.id*1048576+key,old=live.get(id);
   if(old){old.age=tick;if(rich)furnishCell(old);return old}
   const [x,z]=at(doc,i,j);
   const shops=b.shops&&a.y<5.2?b.shops.filter(s=>{
     const [u,v,w,d]=s.bay;
     return a.y<s.H+.12&&abs(u-x)<(w+dx)*.5+.08&&abs(v-z)<(d+dz)*.5+.08
   }):null;
   if(!n&&shops?.length){doc.vacancies.add(key);return}
   if(doc.cuts){
     const [X,Z]=worldPair(b,x,z);
     if(doc.cuts.some(c=>NewLots.overlaps(c,X,Z,(dx*abs(b.co)+dz*abs(b.si))/2,(dx*abs(b.si)+dz*abs(b.co))/2))){
       doc.vacancies.add(key);return
     }
   }
   if(!inside(doc,a,x,z)){doc.vacancies.add(key);return}
   makeSteps(doc);
   const c={doc,i,j,n,a,x,z,id,key,age:tick,keys:new Set(),objects:[],uid:0,lost:doc.removed.get(key),furnished:false};
   const s=doc.stairs.find(v=>v.i===i&&v.j===j&&n>=v.first&&n<v.end);c.stair=s;
   const [X,Z]=worldPair(b,x,z);c.X=X;c.Z=Z;
   live.set(id,c);
   const l=x-dx*.5,h=z-dz*.5,r=l+dx,f=h+dz;
   const original=covering(a.real,x,z);
   c.base=original?.o;
   if(shops?.length){
     // A tall ground-floor unit replaces only the occupied portion of a
     // procedural mezzanine. Preserve the rest of the slab on this page.
     c.furnished=true;
     if(!original&&!doc.manual){
       const fill=(x0,z0,x1,z1,k=0)=>{
         if(k===shops.length)return slab(c,x0,z0,x1,z1);
         splitRect(x0,z0,x1,z1,...shops[k].bay,(...rect)=>fill(...rect,k+1))
       };
       fill(l,h,r,f)
     }
     return c
   }
   const atrium=doc.wings&&!s&&abs(x)<18.94&&abs(z)<18.94&&a.y<12.5;
   if(n&&!original&&!doc.manual&&!atrium){
     if(s&&n>s.first)splitRect(l,h,r,f,x,z,s.W,s.D,(...v)=>slab(c,...v));
     else{
       const mid=dx>6.5&&dz>6.5;
       if(mid)for(let u of [l,x])for(let v of [h,z])slab(c,u,v,u+dx*.5,v+dz*.5);
       else slab(c,l,h,r,f)
     }
   }
   if(!n&&b.kind==='campusWing'&&!a.real)c.keepOpen=true;
   if(s){
     if(n>s.first)openFlight(c,s);
     if(n+1<s.end)steps(c,s,false);
     else part(c,'step',x-(s.vertical?0:2.806),a.y-.09,z+(s.vertical?2.806:0),.56,.18,3.822,0xc2c5c6,48,true,s.vertical?HPI:0);
   }
   if(s?.cab)cab(c,s);
  const U=x+(i*2<nx-1?-1:1)*dx*(doc.store||doc.home||n&&doc.office?.418:.289),
        T=z+(j*2<nz-1?-1:1)*dz*(doc.store||doc.home||n&&doc.office?.398:.293);
   if(!s?.cab&&!doc.manual&&!c.keepOpen&&!atrium&&!(n===0&&['campusTower','spawn','arch','campusTowerC'].includes(b.kind))){
     let place=true;
     if(s){if(s.vertical?abs(U-x)<2.23:abs(T-z)<2.23)place=false}
     if(place&&(!a.mask||covering(a.mask,U,T,.026))&&!conflicts(doc,U,T,1.007,1.007,a.y,a.h-.38))column(c,U,T)
   }
   if(rich)furnishCell(c);
   return c
 }
