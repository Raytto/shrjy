 // Structures are regular world objects. Removing a supporting cap also removes
 // its attached rail, marker or tree, so blasted trenches have no floating foliage.
 const roofLinks=[];
 function at(k,o){
   if(k<0)return;
   let refs=supports.get(k);if(!refs)supports.set(k,refs=[]);
   refs.push(o)
 }
 function plant(o,x=o.x,z=o.z){
   at(idx(ix(x),iz(z)),o);props++;return o
 }
 function rail(ax,az,bx,bz,n,accent=false,tall=false){
   const x=(ax+bx)*.5,z=(az+bz)*.5,dx=bx-ax,dz=bz-az;
   const y=ground(ax,az),h=ground(bx,bz),v=.5*(h+y),L=hypot(dx,dz),a=atan2(dx,dz),r=-Math.atan((h-y)/L);
   const height=tall?1.18:.91;
   const o=plant(anchor(null,'pole',x,v+height*.55,z,abs(dx)*.72+.123,height,abs(dz)*.72+.123,0x81919b));
   o.raceRail=true;o.fracture='metal';o.ow=.2;o.od=L+.11;o.oc=cos(a);o.os=sin(a);
   const t=tall?0x2f4050:0x46515b;
   form(o,ax,y+height*.51,az,.163,height+.24,.163,t,4,a);
   form(o,ax,y+.139,az,.366,.28,.371,0x78808a,48,a);
   form(o,x,v+height-.18,z,.15,.282,hypot(L,h-y)+.096,tall?0xf7ac41:0xd5dad8,4,a,r);
   form(o,x,v+.302,z,.11,.091,hypot(L,h-y)+.12,t,4,a,r);
   form(o,ax,y+height+.084,az,.205,.187,.24,accent?0xff782b:0xffcb56,7,a);
   if(accent){
     for(let side of [-1,1])form(o,x+sin(a)*L*.29*side,v+height-.17+(h-y)*.29*side,z+cos(a)*L*.29*side,.163,.282,L*.26,0xe9a01b,4,a,r)
   }
   return o
 }
 function lanePoint(i,side=0){
   const a=road[max(0,i-1)],b=road[min(road.length-1,i+1)],[x,z]=road[i];
   const dx=b[0]-a[0],dz=b[1]-a[1],r=side/hypot(dx,dz);
   return [x-dz*r,z+dx*r,atan2(dx,-dz)]
 }
 function bendMarker(i,side){
   const [x,z,dir]=lanePoint(i,side*7.36);
   const h=ground(x,z),a=dir*-1;
   const o=plant(piece(null,'pole',x,h+1.19,z,.116,2.4,.13,0x37434e,4));
   const sign=(w,v,d,c,u=0,face=0,r=0)=>form(o,x+cos(a)*u+sin(a)*face,h+2.32+v,z-sin(a)*u+cos(a)*face,w,d,.17,c,4,a,0,r);
   sign(2.29,0,1.26,0x242e38);
   for(const face of [-1,1]){
     sign(2.18,0,1.14,0xffc334,0,.052*face);
     for(let j of [-.43,.43])for(let t of [-1,1])sign(.725,.227*t,.177,0x1a2f40,j,.127*face,t*side*.76)
   }
 }
 function entry(){
   const x=offX-397,z=offZ-190.6,a=HPI,h=6.27;
   const posts=[];
   for(let s of [-1,1]){
     const X=x,Z=z+s*6.89,Y=ground(X,Z);
     const o=plant(piece(null,'pole',X,(h+Y)*.5,Z,.42,h-Y,.5,0x2f4654,4));posts.push(o);
     form(o,X,Y+.68,Z,.84,1.46,.91,0xaebab6,48);
     for(let j=0;j<3;j++)form(o,X,Y+1.65+j*.35,Z,.44,.166,.54,0xffbc23,7);
     form(o,X,h-1.38,Z-s*1.23,.24,.26,3.66,0x3e545d,4,0,-s*.62);
     form(o,X,h+.84,Z,.78,.414,.86,0xff963d,7)
   }
   const board=plant(piece(null,'trim',x,h,z,.74,1.96,14.84,0x243b4a,4),x,z+6.89);
   roofLinks.push([board,posts]);
   const sign=(u,v,w,d,c,r=0,t=4,offset=.43)=>form(board,x+offset,h+v,z-u,w,d,.127,c,t,a,0,r);
   sign(0,.92,14.97,.13,0xffba24);sign(0,-.89,14.97,.108,0xe4e9d6);
   for(let k of [-5.95,-4.71,4.71,5.95])for(let side of [-1,1]){
     sign(k+(k<0?.29:-.29),side*.285,1.029,.267,0xffb72a,k>0?side*.693:-side*.693,7)
   }
   for(let s of [-1,1]){
     sign(s*.7,.019,1.978,.22,0xf7faf4,-s*.69,7);
     sign(s*2.31,.024,1.019,.147,0xacdfcf,-s*.69,7);
     sign(s*3.07,-.224,1.107,.149,0xacdfcf,s*.442,7)
   }
   sign(0,-.582,2.84,.104,0x96eae6);
   // Tall illuminated direction marker on the construction lay-by.
   const bx=offX-396.92,bz=offZ-174.34,by=ground(bx,bz);
   const p=plant(piece(null,'pole',bx,by+2,bz,.236,4,.18,0x354957,5));
   form(p,bx,by+3.14,bz,.27,1.97,1.89,0xf1e1bd,4);
   form(p,bx+.149,by+3.14,bz,.113,1.82,1.73,0x237496,4);
   for(const [Y,Z,W,D] of [[.462,.017,.166,.911],[-.036,.388,1.18,.182],[.215,-.351,.491,.187],[-.016,.016,.15,.84]]){
      form(p,bx+.233,by+3.14+Y,bz+Z,.075,W,D,0xfff5e1)
   }
 }
 function gazebo(){
   const x=offX-546,z=offZ-364,h=summit.y,c=0x993d29,d=0x374757;
   const p=plant(piece(null,'bench',x,h+.144,z,7.64,.312,6.26,0xb3b5b3,48));
   form(p,x,h+.33,z,6.83,.163,5.74,0xceb698,48);
   const posts=[];
   for(let j of [-1,1])for(let s of [-1,1]){
     const X=x+j*2.62,Z=z+s*2.13;
     const o=plant(piece(null,'pole',X,h+2.11,Z,.383,4.08,.383,c,4));
     posts.push(o);
     form(o,X,h+.52,Z,.64,.49,.643,0x6d6c66,48);
     form(o,X,h+3.68,Z,.94,.297,.94,0xd9a541,5);
     form(o,X,h+3.35,Z,.514,.241,.514,0xecaf47,5);
     form(o,X,h+3.91,Z,1.62,.224,1.41,0x714930,51)
   }
   const roof=plant(piece(null,'trim',x,h+4.073,z,7.81,.411,6.79,d,48));
   roofLinks.push([roof,posts]);
   for(let i=0;i<6;i++)form(roof,x,h+4.367+i*.24,z,8.71-1.064*i,.284,7.2-1.15*i,i===0?0x235552:0x30545b,4);
   form(roof,x,h+5.79,z,4.34,.276,.91,0x1e3949,4);
   for(let s of [-1,1]){
      form(roof,x,h+3.98,z+2.37*s,6.84,.222,.263,0xe7ac43,5);
      form(roof,x+s*2.31,h+5.918,z,.71,.23,.49,0x26545c,4,0,0,s*.46);
      for(let t of [-1,1]){
       const X=x+s*3.86,Z=z+t*3.18;
       form(roof,X,h+4.54,Z,1.45,.187,.961,0x244251,4,0,0,s*.395);
       form(roof,X,h+3.92,Z,.091,.893,.098,0x495448);
       form(roof,X,h+3.41,Z,.495,.536,.49,0xf45724,7);
       form(roof,X,h+3.12,Z,.236,.141,.238,0xffc544,7)
      }
      const o=plant(piece(null,'bench',x+2.25*s,h+.866,z,.47,.19,3.87,0x9f5234,51));
      for(let b of [-1,1])form(o,x+2.25*s,h+.59,z+1.4*b,.314,.48,.39,0x503929,51)
   }
   for(let j=0;j<36;j++){
     const t=j*TAU/36,r=(j+1)*TAU/36;
     if(cos(t)<-.54||j===4||j===31)continue;
     rail(summit.x+cos(t)*20.21,summit.z+sin(t)*20.21,summit.x+cos(r)*20.21,summit.z+sin(r)*20.21,j,false,true)
   }
 }
 function towerBeacon(){
   const x=offX-615,z=offZ-413,y=ground(x,z),a=plant(piece(null,'pole',x,y+8.21,z,.489,16.43,.493,0xd65832,5));
   for(let s of [-1,1])for(let t of [-1,1]){
    form(a,x+.92*s,y+7.35,z+.92*t,.29,14.91,.301,0x435a64,4,0,-.093*t,.093*s);
    for(let b=0;b<4;b++)form(a,x+(1.511-.34*b)*s,y+1.3+3.54*b,z+(1.511-.34*b)*t,.23,1.64,.24,0xe34e32,4,0,-.09*t,.09*s)
   }
   for(let b=0;b<4;b++){
     let w=3.57-.61*b;
     form(a,x,y+1.37+3.52*b,z,w,.168,w,0xd2d5cc,4)
   }
   for(let j=0;j<4;j++){
      const w=1.43-.267*j,c=j%2?0xd84736:0xdde5e2;
      for(let s of [-1,1]){
         form(a,x,y+3.08+j*3.52,z+w*s,.185,hypot(3.74,w*2.1),.182,c,4,0,0,.49*s);
         form(a,x+w*s,y+3.08+j*3.52,z,.182,hypot(3.74,w*2.1),.185,c,4,0,.49*s)
      }
      form(a,x,y+1.79+j*3.52,z,.91,3.57,.917,c,4)
    }
    form(a,x,y+15.1,z,1.17,.49,1.21,0xcc3629,4);
   form(a,x,y+16.391,z,.495,.519,.472,0xff4132,7)
 }
 function highPine(x,z,h,i,j){
   const a=hsh(i,j),t=.794+.58*hsh(i+24,j-754),r=(a-.5)*.47;
   const y=h+2.27*t;
   const stem=plant(piece(null,'tree',x,y,z,.43*t,4.55*t,.46*t,0x583422,51));
   const snow=h>71+5*hill(x,z,38)+7*(a-.5),mat=[0x133f36,0x1f5547,0x286a51,0x448562];
   for(let k=0;k<4;k++){
     let w=(4.04-.936*k)*t,Y=h+(2.27+1.033*k)*t;
     const u=r+.146*k;
     form(stem,x,Y,z,w,1.34*t,w,mat[k],52,u);
     if(snow&&(h>78||k>1||a>.64)){
       form(stem,x,Y+.664*t,z,w*.978,.303*t,w*.972,k===0?0xccdee7:0xf1f6f8,0,u);
       if(k===1||k===3)form(stem,x,Y+.342*t,z-.41*w,.236*t,.544*t,.411*t,0xd3e6e9,0,u)
     }
   }
   form(stem,x,h+6.042*t,z,.552*t,.752*t,.541*t,snow?0xfcffff:0x548c60,0,r)
 }
 function layby(b,j){
   const c=b.yaw;
   const spot=(u,v)=>[b.u+u*b.tx+v*b.nx,b.v+u*b.tz+v*b.nz];
   function obj(type,u,v,y,w,H,d,col,solid=true){
     const [x,z]=spot(u,v),h=ground(x,z);
     return plant(anchor(null,type,x,h+y,z,abs(w*b.tx)+abs(d*b.nx),H,abs(w*b.tz)+abs(d*b.nz),col,0,solid))
   }
   function box(o,u,v,h,w,H,d,col,t=0,p=0,r=0,a=0){
      const [x,z]=spot(u,v);
      form(o,x,b.y+h,z,w,H,d,col,t,c+a,p,r)
   }
   function edge(x,z,X,Z,light=false){
      const [a,q]=spot(x,z),[e,f]=spot(X,Z);
      return rail(a,q,e,f,0,light,true)
   }
   for(let i=0;i<5;i++)edge(-6.6+i*2.64,19.1,-3.96+i*2.64,19.1,i===0||i===4);
   for(let s of [-1,1]){
     edge(s*6.6,19.1,s*8.11,17.13,true);
     for(let i=0;i<3;i++)edge(s*8.11,17.13-i*2.43,s*8.11,14.7-i*2.43);
     const [x,z]=spot(s*8.11,9.84),y=ground(x,z);
     const cap=plant(piece(null,'pole',x,y+.61,z,.187,1.24,.194,0x46525e,4));
     form(cap,x,y+1.249,z,.238,.146,.236,0xffd01c,7)
   }
   // Wheel stops, wooden seats and a double-sided wayfinding sign.
   for(let u of [-5.55,-2.25,1.05]){
     const p=obj('bench',u,14.84,.099,1.49,.184,.229,0xf4b73c);
     const y=p.y-b.y;
     box(p,u,14.84,y,1.49,.184,.229,0x2d3d44,4);
     for(const t of [-1,0,1])box(p,u+.48*t,14.84,y+.013,.272,.196,.242,0xffc54b,4)
   }
   {
     const z=9.2,u=-8.57;
     const p=obj('pole',u,z,1.77,.147,3.54,.141,0x455256);
     const d=p.y-b.y-1.77;
     box(p,u,z,d+1.362,.166,2.729,.166,0x405661,5);
     box(p,u,z,d+.271,.461,.546,.457,0x8d989e,48);
     box(p,u,z,d+3.186,.188,1.623,1.48,0xfef3d3,4);
     for(let s of [-1,1]){
       const line=(y,x,w,h)=>box(p,u+.143*s,z+x*s,d+3.186+y,.045,h,w,0xfffae7);
       box(p,u+.099*s,z,d+3.186,.06,1.49,1.37,0x227196,4);
       line(0,.277,.16,1.074);line(.461,.012,.667,.147);
       line(.212,-.261,.156,.497);line(0,.014,.623,.156)
     }
   }
   const red=0x9b4631,stone=0x939797;
   const posts=[],U=-4.28,V=17.19;
   for(const side of [-1,1])for(const k of [-1,1]){
     const u=U+side*1.629,v=V+k*1.104;
     // The roof stays level but every footing follows its own terrain sample.
     const [x,z]=spot(u,v),base=ground(x,z)-b.y,top=2.795;
     const p=obj('pole',u,v,(top-base)*.5,.235,top-base,.235,red);
     posts.push(p);
     box(p,u,v,(top+base-.145)*.5,.235,top-base+.145,.235,red,4);
     box(p,u,v,base+.136,.47,.447,.471,stone,48);
     box(p,u,v,2.413,.409,.214,.454,0xe0ab42,5)
   }
   const top=obj('trim',U,V,3.056,4.38,.937,3.26,0x2b5360);
   roofLinks.push([top,posts]);
   box(top,U,V,2.69,4.49,.192,3.596,0x66432e,51);
   for(let q=0;q<5;q++)box(top,U,V,2.864+q*.152,4.61-.257*q,.172,3.801-.79*q,q%2?0x325960:0x234150,4);
   for(let t of [-1,1]){
      box(top,U+t*1.935,V-1.413,2.547,.093,.492,.092,0x5c2b29);
      box(top,U+t*1.935,V-1.413,2.219,.392,.49,.397,0xff642e,7);
      box(top,U+t*1.935,V-1.413,1.938,.17,.109,.18,0xffc047,7);
      box(top,U+t*2.079,V,3.51,.55,.237,.594,0x21444f,4,0,t*.394)
   }
   for(const u of [U,5.614]){
     const v=u<0?V:17.257;
     const p=obj('bench',u,v,.401,2.53,.189,.709,0x8e502f);
     box(p,u,v,.471,2.53,.145,.643,0xb77a49,51);
     box(p,u,v-.29,.797,2.51,.331,.113,0x9c532e,51,.117);
     for(let s of [-1,1])box(p,u+.98*s,v,.199,.138,.713,.49,0x324351,4)
   }
   // A coin-operated scenic viewer over the parapet.
   const near=2.15,v=18.16;
   const p=obj('pole',near,v,.745,.428,1.49,.459,0x344d59);
   box(p,near,v,.194,.556,.361,.558,0x495c68,4);
   box(p,near,v,.827,.174,1.295,.173,0x518b92,4);
   box(p,near,v,1.316,.571,.411,.354,0x3e4c5c,4);
   for(let s of [-1,1]){
     box(p,near+s*.126,v+.122,1.557,.226,.236,.582,0xf7ae41,5,j?.19:-.116);
     box(p,near+s*.126,v-.21,1.552,.112,.139,.168,0x253e52,4);
     box(p,near+s*.126,v+.418,1.545,.161,.186,.121,0x76dce5,6)
   }
 }
 function* furnishSteps(){
   roofLinks.length=0;
   for(let j=0;j<NZ;j+=6){
     if(j%72===0)yield;
     for(let i=0;i<mx;i+=6){
       const a=i+floor(hsh(i+221,j-371)*5),b=j+floor(hsh(i+87,j+96)*5);
       if(a>=mx-2||b>=NZ-3)continue;
       const x=x0(a)+1,z=z0(b)+1,k=idx(a,b),h=bedTop(k);
       if(z<CDTerrain.westJoin+10||ramp[k]||h>87||bedKind(k)!==0||h<.01&&a>mx-13||z>maxZ-26||abs(z-summit.z)>460&&hsh(i,j)>.086+.082*hill(x,z,79)||
         hypot(x-summit.x,z-summit.z)<25||abs(x-start.x)<24&&abs(z-start.z)<19||hypot(x-offX+615,z-offZ+413)<8)continue;
       // Preserve the east-facing skyline from the terrace at (-522, -346).
       if(vistaGap(x,z,h))continue;
       const density=(z>offZ+88?.59:h>55?.696:.47)+.33*hill(x,z,49)+.19*hill(x,z,19);
       if(hsh(22+i,17+j)>density)continue;
       if(h>53||h>36&&hsh(i+17,j+8)>.548){highPine(x,z,h,i,j);continue}
       const scale=.66+hsh(a,b)*.94,y=h+2.11*scale;
       const stem=plant(piece(null,'tree',x,y,z,.421*scale,4.23*scale,.422*scale,0x724932,51));
       const golden=hsh(i+71,j+44)<.12,shape=hsh(a+7,b+2)<.28;
       const col=golden?[0xa55e22,0xcd9029,0xe8ad35,0xfac644]:shape?[0x357449,0x498848,0x649647,0x97b95a]:[0x1f5141,0x276950,0x418259,0x689d63];
       for(let t=0;t<4;t++){
         let w=(3.976-.885*t)*scale;
         form(stem,x,h+(2.21+.815*t)*scale,z,w,1.41*scale,w,col[t],52,.16*t+.32*hsh(i,j))
       }
     }
   }
   for(let s of [-1,1]){
     for(let i=24;i<road.length-16;i+=2){
       if(i%96===0)yield;
       const [ax,az]=lanePoint(i,s*6.46),[bx,bz]=lanePoint(i+2,s*6.46);
       if(hypot(ax-summit.x,az-summit.z)<21.64||s===1&&lookouts.some(b=>abs(i+1-b.index)<4.77))continue;
       if(i%24<6&&s===-1&&abs(ground(ax,az)-ground(ax,az+2))<1.2)continue;
       rail(ax,az,bx,bz,i,i%10===0)
     }
   }
   for(let i=32;i<road.length-23;i+=4){
     const a=lanePoint(i-4)[2],b=lanePoint(i+4)[2],dir=atan2(sin(b-a),cos(b-a));
     if(abs(dir)>.436)bendMarker(i,dir>0?-1:1)
   }
   yield;entry();gazebo();towerBeacon();lookouts.forEach(layby)
 }
