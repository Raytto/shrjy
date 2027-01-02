// D3 · 中南湖教与南宿舍食堂区. Campus frame: +u east, +v south, y up.
// Mengyun Lake water belongs to swun-water.js; this module builds only dry
// lakeside structures: granite coping, center island, three straight bridges,
// the 17 m Unity Monument, and the SW foundation stone.
const swunD3_P=SWUN_PAL,swunD3_PI=Math.PI;
const swunD3_LAKE=Array.from({length:24},(_,i)=>{const a=i*swunD3_PI/12,c=Math.cos(2*a);return [-55.5+(34+9*c)*Math.cos(a),138.7+(46+5*c)*Math.sin(a)]});
function swunD3_hit(F,x,z,w,d,lo,hi,yaw=0){const [X,Z]=F.pos(x,z);hit(X,Z,w,d,lo,hi,swunK_frameAngle(F)+yaw)}
function swunD3_lights(F,x,z,w,d,y,gap=4.4){fine(()=>{for(let i=-w/2+gap/2;i<w/2;i+=gap)for(let j=-d/2+gap/2;j<d/2;j+=gap)swunK_box(F,x+i,z+j,.9,.24,y-.1,y-.04,swunD3_P.warmLight,251)})}
// Recessed window bays on an outer face line (x,z), outward sign o.
// Piers protrude 0.27 m outward; mount facade plaques >= 0.36 m proud.
function swunD3_panes(F,x,z,len,ax,o,y0,n,fh,gaps=[],glass=swunD3_P.glass,pier=swunD3_P.ivory,inside=false){
 const bays=Math.max(1,Math.round(len/3.6)),bay=len/bays,r=ax==='z'?swunD3_PI/2:0,hx=ax==='x';
 const at=(q,e)=>hx?[x+q,z+o*e]:[x+o*e,z+q];
 for(let k=0;k<n;k++){const y=y0+k*fh;
  for(let i=0;i<bays;i++){const q=-len/2+bay*(i+.5);
   if(gaps.some(([g,w,f])=>(f<0||f===k)&&Math.abs(q-g)<w/2+bay*.35))continue;
   F.face(...at(q,.05),bay*.6,y+.9,y+fh-.5,glass,1,r);
   if(inside)fine(()=>F.face(...at(q,-.37),bay*.6,y+.9,y+fh-.5,glass,1,r))
  }
  fine(()=>{for(let i=0;i<=bays;i++){const q=-len/2+bay*i;if(!gaps.some(([g,w,f])=>(f<0||f===k)&&Math.abs(q-g)<w/2-.05))swunK_box(F,...at(q,.12),hx?.5:.3,hx?.3:.5,y,y+fh,pier,3)}for(let i=0;i<bays;i++){const q=-len/2+bay*(i+.5);if(!gaps.some(([g,w,f])=>(f<0||f===k)&&Math.abs(q-g)<w/2+bay*.35))swunK_box(F,...at(q,.1),hx?bay:.26,hx?.26:bay,y+.62,y+.9,pier,3)}})
 }
}
// Solid storeys with recessed bays and a parapet roof.
function swunD3_mass(F,x,z,w,d,n,fh,tone,o={}){
 const lo=o.lo||0,top=lo+n*fh;
 swunK_block(F,x,z,w,d,lo,top,tone,o.mat??237);
 for(const [s,ax,g] of [['n','x',-1],['s','x',1],['w','z',-1],['e','z',1]])if(!(o.skip||'').includes(s))
  swunD3_panes(F,ax==='x'?x:x+g*w/2,ax==='x'?z+g*d/2:z,ax==='x'?w:d,ax,g,lo,n,fh,[],o.glass,o.pier);
 if(o.roof!==false)swunK_roofCap(F,x,z,w,d,top+.9,tone,swunD3_P.stone,!!o.penthouse)
}
// Walkable storeys: perimeter walls with door gaps, slabs and a roof.
// doors: [side,offset,width,floor(-1 = every floor),height]
function swunD3_shell(F,x,z,w,d,n,fh,tone,doors=[],o={}){
 const P=swunD3_P,t=.32,m=o.mat??237;
 for(const [s,ax,g] of [['n','x',-1],['s','x',1],['w','z',-1],['e','z',1]]){
  if((o.skip||'').includes(s))continue;
  const fx=ax==='x'?x:x+g*w/2,fz=ax==='x'?z+g*d/2:z,len=ax==='x'?w:d-2*t,tn=(o.tones||{})[s]??tone,tm=(o.mats||{})[s]??m;
  const gap=doors.filter(q=>q[0]===s).map(q=>[q[1],q[2],q[3]??0,q[4]||2.8]);
  for(let k=0;k<n;k++){const y=k*fh;
   swunK_openWall(F,ax==='x'?fx:fx-g*t/2,ax==='x'?fz-g*t/2:fz,len,y,y+fh,t,tn,tm,gap.filter(q=>q[2]<0||q[2]===k).map(([q,wd,,h])=>[q,wd,y,y+Math.min(h,fh-.3)]),ax)}
  if(o.win!==false)swunD3_panes(F,fx,fz,len,ax,g,0,n,fh,gap,o.glass,o.pier,true)
 }
 for(let k=1;k<n;k++){const y=k*fh;if(o.hole&&k<=(o.holeTop??n))swunK_floorSlabWithHole(F,x,z,w-2*t,d-2*t,y,o.hole,P.stone,7,false);else swunK_block(F,x,z,w-2*t,d-2*t,y-.2,y,P.stone,7)}
 if(o.roof!==false){swunK_block(F,x,z,w,d,n*fh-.3,n*fh,P.concrete,7);swunK_roofCap(F,x,z,w,d,n*fh+.9,tone,P.stone,!!o.penthouse)}
}
// Solid guardrails on the three closed edges of an upper stairwell hole.
function swunD3_stairRail(F,x,z,w,d,y,openSide='n'){
 const P=swunD3_P,edges=[['n',x,z-d/2,w,.08],['s',x,z+d/2,w,.08],['w',x-w/2,z,.08,d],['e',x+w/2,z,.08,d]];
 for(const [s,ex,ez,ew,ed] of edges){if(s===openSide)continue;
  swunD3_hit(F,ex,ez,ew,ed,y,y+1.06);
  fine(()=>{const hx=ew>ed;
   swunK_rod(F,hx?ex-ew/2:ex,hx?ez:ez-ed/2,hx?ew:0,hx?0:ed,y+1.02,y+1.02,P.rail);
   swunK_rod(F,hx?ex-ew/2:ex,hx?ez:ez-ed/2,hx?ew:0,hx?0:ed,y+.54,y+.54,P.rail);
   const n=Math.max(2,Math.round((hx?ew:ed)/1.3));
   for(let i=0;i<=n;i++){const t=i/n-.5;swunK_rod(F,hx?ex+t*ew:ex,hx?ez:ez+t*ed,0,0,y,y+1.04,P.rail)}
  })
 }
}
// Court scissor stair linking both north and south wing doors at 2F-4F.
function swunD3_scissor(F,x,z,w,run,fh,floors){
 const P=swunD3_P,top=floors*fh+1.1,len=run+3.6,mid=z-run/2;
 swunK_scissorStair(F,x,z,w,run*2,fh,floors);
 // Enclose the gap between opposing flights. Only the full-width
 // landings are crossovers. Cap the two unused starts at the top.
 F.wall(x,mid,.12,run-.6,0,top,P.ivory,235);
 for(const s of [-1,1]){
  const end=mid+s*run/2;
  F.wall(x-s*w*.26,end,w*.47,.14,top-1.1,top,P.ivory,235);
  F.bar(x-s*w*.26,end,w*.48,.17,top,top+.06,P.rail)
 }
 for(let k=1;k<=floors;k++){const L=k*fh;
  for(const [a,b,c] of [[x,z-run-1.2,w+.3],[x-w*.26,z-run,w*.44],[x,z+1.2,w+.3],[x+w*.26,z,w*.44]])swunK_block(F,a,b,c,1.2,L-.14,L,P.ivory,7);
  // Open-air white-railed south landing bridge connecting into south wing doorway (z = +8.2).
  swunK_block(F,x,4.8,3.6,6.8,L-.16,L,P.ivory,7)
 }
 for(const s of [-1,1]){
  swunD3_hit(F,x+s*(w/2+.14),mid,.12,len,1.9,top);
  swunD3_hit(F,x+s*1.86,4.8,.12,6.8,fh-.2,top)
 }
 fine(()=>{
  for(const s of [-1,1]){
   for(const e of [-1,1])swunK_box(F,x+s*(w/2+.48),mid+e*len/2,.16,.16,0,top,P.ivory,3);
   for(let k=1;k<=floors;k++){const L=k*fh;
    swunK_box(F,x+s*(w/2+.14),mid,.08,len,L+1.02,L+1.1,P.ivory,3);
    swunK_box(F,x+s*1.86,4.8,.08,6.8,L+1.02,L+1.1,P.ivory,3);
    for(const zb of [2.2,4.8,7.4])swunK_box(F,x+s*1.86,zb,.12,.12,L,L+1.1,P.ivory,3)
   }
  }
  for(const s of [-1,1])swunK_box(F,x+s*2.18,8.0,.18,.18,0,top,P.ivory,3)
 })
}
function swunD3_fan(F,c,pts,y,tone,down){for(let i=0;i<pts.length-1;i++){const A=F.pos(...c);let B=F.pos(...pts[i]),C=F.pos(...pts[i+1]);const cr=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if((cr>0)!==!!down)[B,C]=[C,B];quad([A[0],y,A[1]],[B[0],y,B[1]],[C[0],y,C[1]],null,tone,7)}}
function swunD3_solar(F,x,z,y){fine(()=>{for(let i=-1;i<=1;i++){const sx=x+i*2.4;swunK_box(F,sx,z,1.9,1.8,y+.15,y+.9,0x2f4b63,2);swunK_rod(F,sx-.95,z-.9,1.9,0,y+.92,y+.92,swunD3_P.steel)}})}

// ---- Mengyun Lake: coping, island, 3 bridges, Unity stele, stone ----------
function swunD3_coping(ctx){
 const L=swunD3_LAKE,clear=(u,v)=>Math.abs(v-138.7)<2.4&&Math.abs(u+55.5)>20||Math.abs(u+55.5)<2.4&&v<118;
 for(let i=0;i<24;i++){const [a,b]=L[i],[A,B]=L[(i+1)%24],len=Math.hypot(A-a,B-b),n=Math.ceil(len/2.2),ang=Math.atan2(B-b,A-a);
  let nu=(B-b)/len,nv=-(A-a)/len;if(nu*((a+A)/2+55.5)+nv*((b+B)/2-138.7)<0){nu=-nu;nv=-nv}
  for(let j=0;j<n;j++){const t=(j+.5)/n,u=a+(A-a)*t+nu*.36,v=b+(B-b)*t+nv*.36;if(clear(u,v))continue;
   const [x,z]=ctx.at(u,v);block(x,z,len/n+.06,.72,0,.32,j%2?0xb3ad9f:0xa59f92,7,ang);fine(()=>patch(x,z,len/n,.22,.325,0xd2cbbb,7,ang))}
  const o=p=>{const du=p[0]+55.5,dv=p[1]-138.7,r=Math.hypot(du,dv);return [p[0]+du/r*2.7,p[1]+dv/r*2.7]};
  ctx.walk(...o(L[i]),...o(L[(i+1)%24]),2.8,0xc4bfb3)
 }
}
function swunD3_bridge(ctx,u,v,isWest=false){
 const [x0,z0]=ctx.at(-55.5,138.7),[x1,z1]=ctx.at(u,v),a=Math.atan2(z1-z0,x1-x0),c=Math.cos(a),s=Math.sin(a),t0=8.9,len=Math.hypot(x1-x0,z1-z0)-t0;
 const p=(t,q)=>[x0+(t0+t)*c-q*s,z0+(t0+t)*s+q*c],p3=(t,q,y)=>{const [X,Z]=p(t,q);return [X,y,Z]};
 block(...p(len/2,0),len,3.2,.3,.55,0x9c4a34,7,a);
 if(!isWest)block(...p(len+.5,0),1,3.2,0,.28,0xb4aea2,7,a);
 for(let t=3;t<len-1;t+=6)box(...p(t,0),.6,2.6,-1.6,.3,0x8d8980,7,a);
 for(const q of [-1.66,1.66]){
  block(...p(len/2,q),len,.16,.55,.74,0xa33c29,7,a);hit(...p(len/2,q),len,.16,.74,1.62,a);
  rod(p3(0,q,1.6),p3(len,q,1.6),.06,0xb8442c,0,6);
  fine(()=>{for(let t=0;t<=len;t+=2.2)rod(p3(t,q,.55),p3(t,q,1.64),.075,0x9d3a28,0,5);rod(p3(0,q,1.06),p3(len,q,1.06),.04,0xb5503a,0,4)})
 }
 fine(()=>{for(let t=.3;t<len;t+=.6)patch(...p(t,0),.05,3,.553,0x6f3426,7,a)})
}
function swunD3_monument(ctx){
 const [x,z]=ctx.at(-106,138.7),P0=.55,bottom=P0+2.2;
 // East rim at -106 + 6.8 = -99.2 meets the west bridge cleanly with no apron overlap.
 drum(x,z,.04,.28,6.8,6.8,0xa9a59b,7,48,1,false);diskHit(x,z,6.8,.04,.28);
 drum(x,z,.28,P0,6.2,6.2,0xb3afa5,7,48,1,false);diskHit(x,z,6.2,.28,P0);
 ring(x,z,P0,0,5.5,0xdcdad2,7,48);ring(x,z,P0,5.5,5.8,0x746e66,7,48);ring(x,z,P0,5.8,6.2,0xbfbdb4,7,48);
 for(const [w,y,h,t] of [[6.2,0,.68,0x918e88],[5.2,.68,.73,0x686965],[4.0,1.41,.79,0x474b4e]]){block(x,z,w,w,P0+y,P0+y+h,t,7);box(x,z,w+.113,w+.113,P0+y+h-.14,P0+y+h-.04,0xb5b1a6,7)}
 // 17 m tapered charcoal granite; five single-char KaiTi gilt glyphs match places-shading.js.
 const shoulder=bottom+15.56,tip=[x,bottom+17,z];
 const face=(i,y,t)=>{const r=1.38-.56*(y-bottom)/15.56,c=Math.cos(i*swunD3_PI/2),s=Math.sin(i*swunD3_PI/2);return [x+r*c-t*(r-.055)*s,y,z+r*s+t*(r-.055)*c]};
 for(let j=0;j<4;j++){
  const a=face(j,bottom,-1),b=face(j,shoulder,-1),c=face(j,shoulder,1),d=face(j,bottom,1),e=face(j+1,shoulder,-1),f=face(j+1,bottom,-1);
  quad(a,b,c,d,j%2?0x2a3036:0x24292e);quad(d,c,e,f,0x3b4249,3);quad(b,tip,c,null,j%2?0x33383d:0x24292e);quad(c,tip,e,null,0x3b4249,3)
 }
 hit(x,z,2.76,2.76,bottom,bottom+17);
 for(const [i,ch] of [...'民族团结碑'].entries()){const h=13.0-2.12*i;sign(ch,x+1.38-.56*(h-.825)/15.56+.12,bottom+h,z,1.65,1.65,0xf6d060,-swunD3_PI/2)}
}
// SW shoreline commemorative foundation stone (no extra sign text).
function swunD3_foundationStone(ctx){
 const [x,z]=ctx.at(-107,187);
 patch(x,z,7.2,4.4,.074,0xc1b9a5,7);
 block(x,z,4.8,2.1,.07,.5,0x86817a,7);
 const a=[x-2.1,.5,z+.62],b=[x-1.75,2.62,z+.46],c=[x+1.55,2.68,z+.46],d=[x+2.1,.5,z+.62];
 const back=p=>[p[0]-.08,p[1],p[2]-1.04];
 quad(a,b,c,d,0xb3a184);quad(...[a,b,c,d].map(back),0x97886e);
 for(const [p,q] of [[a,b],[b,c],[c,d]])quad(p,q,back(q),back(p),0x918471);
 hit(x,z,4.2,1.2,.5,2.68)
}
function* swunD3_lake(ctx){
 const [cx,cz]=ctx.at(-55.5,138.7),PI=swunD3_PI;
 swunD3_coping(ctx);yield;
 // 9.35 m seals cleanly against the 9.2 m swun-water.js inner island ring.
 drum(cx,cz,.04,.28,9.35,9.35,0x8e887d,7,48,1,false);diskHit(cx,cz,9.35,.04,.28);
 let r0=0;for(const [r,c] of [[1.7,0xa84432],[2.1,0xd8ccb0],[5.2,0xbebcb4],[5.6,0xa84432],[9.35,0xd6d0c2]]){ring(cx,cz,.285,r0,r,c,7,48);r0=r}
 drum(cx,cz,.28,.78,1.6,1.6,0x77726a,7,24);diskHit(cx,cz,1.6,.28,.78);drum(cx,cz,.78,1.5,1.3,.5,0x55803f,10,12);
 // Planter arcs leave east (0), west (PI) and north (1.5*PI) bridge axes open.
 for(const [s,e] of [[.34,PI-.34],[PI+.34,1.5*PI-.34],[1.5*PI+.34,2*PI-.34]]){const n=Math.ceil((e-s)*7.3/1.6),seg=7.3*(e-s)/n;
  for(let j=0;j<n;j++){const m=s+(e-s)*(j+.5)/n,x=cx+7.3*Math.cos(m),z=cz+7.3*Math.sin(m);
   block(x,z,seg+.04,1.5,.28,.72,0x8a3a2c,7,m+PI/2);fine(()=>{patch(x,z,seg,1.2,.73,0x4f6f38,10,m+PI/2);drum(x,z,.73,1.05,.45,.3,j%2?0xf0bb40:0xd96282,0,6)})}}
 yield;
 for(const [u,v,west] of [[-10.6,138.7,false],[-55.5,95.4,false],[-99.2,138.7,true]]){swunD3_bridge(ctx,u,v,west);yield}
 ctx.unit('a210061',()=>swunD3_monument(ctx));
 ctx.unit('a210085',()=>swunD3_foundationStone(ctx));
 ctx.plaza(-113,138.7,14,20,0,0xd3d0c6);
 for(const s of [-1,1]){ctx.lawn(-113,138.7+s*13.2,11,3.6,0x53733f);ctx.plant(-109.5,138.7+s*13.4,9.2);ctx.plant(-116.5,138.7+s*12.8,9.8)}
 yield
}

// Mingde's folded stairs face Ginkgo Avenue. Both flights end on a full
// landing. The solid outer cheek follows the pitch, including the soffit.
function swunD3_fold(F,s,fh,white,brick){
 const {wall,bar}=F,stone=0xc8c5be,edge=0x596067;
 const point=(x,z,y)=>{const [u,v]=F.pos(s*x,z);return [u,y,v]};
 const cheek=(z,lo,hi,width,height,tone,mat=0)=>{
  const p=(u,h,d)=>point(u,z+d*width/2,(u===17?lo:hi)+h);
  for(const d of [-1,1])quad(p(17,-.41,d),p(21.5,-.41,d),p(21.5,height,d),p(17,height,d),tone,mat);
  for(const h of [-.41,height])quad(p(17,h,-1),p(21.5,h,-1),p(21.5,h,1),p(17,h,1),tone,mat)
 };
 for(let k=0;k<=3;k++){
  const y=k*fh,mid=y+fh/2;
  wall(s*15.75,-18.2,2.5,4.4,y-.38,y,stone,235);
  wall(s*15.75,-20.32,2.5,.18,y-.38,y+1.03,white,235);
  if(k)wall(s*14.59,-18.2,.14,4.4,y,y+1.03,white,235);
  if(k===3){wall(s*17,-17.1,.15,2.2,y,y+1.04,white,235);break}
  wall(s*22.75,-18.2,2.5,4.4,mid-.38,mid,stone,235);
  wall(s*22.75,-20.32,2.5,.18,mid-.38,mid+1.04,white,235);
  for(const front of [false,true]){
   const z=front?-19.3:-17.1,a=front?y+fh:y,b=front?-fh/2:fh/2;
   for(let i=0;i<10;i++){
    const x=s*(17+(i+.5)*.45),top=a+b*(i+(front?0:1))/10;
    wall(x,z,.45,2.19,top-.37,top,stone,7);
    fine(()=>bar(x+(front?1:-1)*s*.2,z,.036,1.96,top,top+.009,edge))
   }
   cheek(z,a,mid,2.18,-.17,stone,235);
   cheek(front?-20.31:-18.2,a,mid,.18,1.04,white,235);
   swunK_rod(F,s*17,front?-20.31:-18.2,s*4.5,0,a+1.06,mid+1.06,edge)
  }
 }
 swunD3_hit(F,s*19.25,-18.2,4.5,.12,0,3*fh+1);
 // Guard the return side of the upper run and the turning platforms.
 for(let k=0;k<3;k++){
  const y=(k+1)*fh;
  cheek(-18.21,y,y-fh/2,.12,1.02,white,235);
  wall(s*22.75,-16.09,2.5,.16,y-fh/2,y-fh/2+1.03,white,235);
  bar(s*22.75,-20.34,2.54,.18,y-fh/2+1.04,y-fh/2+1.09,edge);
  bar(s*15.75,-20.34,2.54,.18,y+1.03,y+1.08,edge)
 }
 swunD3_hit(F,s*19.25,-20.31,4.5,.18,0,3*fh+1);
 wall(s*14.22,-18.2,.56,4.4,0,14.58,brick,237);
 for(let k=0;k<4;k++){
  const y=k*fh;
  bar(s*14.22,-20.43,.46,.11,y+.2,y+3.06,0x28333c);
  F.face(s*14.22,-20.50,.35,y+.31,y+2.96,0x465e67,2);
  bar(s*14.22,-20.53,.43,.06,y+2.3,y+2.36,edge)
 }
}

// A continuous deep reveal around each narrow stack of lights. Only the
// spandrels and top lights are glazed, leaving the sightline open at eye level.
function swunD3_keys(F,s,fh,white){
 const {bar,wall,face}=F,al=0x37434a,pitch=2.14;
 const heads=[12.86,13.24,13.62,14.02,14.38,14.56,14.18,13.48,13.12,13.52,13.94,14.36,14.12,13.54];
 const sills=[.82,.64,.88,.58,.74,.90,.66,.86,.60,.89,.70,.56,.84,.72];
 const spandrels=[0x9abdbd,0x89afb2,0xa5c4c1,0x7b9fa3];
 wall(s*25.25,-21.86,2.5,.37,0,15,white,235);
 wall(s*57.73,-21.86,2.54,.37,0,15,white,235);
 for(let i=0;i<=14;i++){
  const x=s*(26.5+i*pitch);
  wall(x,-21.88,1.12,.48,0,15,white,235);
  if(i===14)break;
  const c=x+s*pitch/2,top=heads[i],sill0=sills[i];
  wall(c,-21.88,1.04,.48,0,sill0,white,235);
  wall(c,-21.88,1.04,.48,top,15,white,235);
  for(const e of [-1,1])bar(c+e*.485,-21.94,.065,.24,sill0,top,al);
  bar(c,-21.98,1.04,.16,top-.05,top+.03,al);
  for(let k=0;k<4;k++){
   const y=k*fh;
   wall(c,-21.76,1.02,.16,k?y:sill0,y+.96,k?al:white,k?0:235);
   face(c,-22.035,.91,k?y-.72:sill0,y+.84,spandrels[(i+k)%4],235);
   if(k>0)face(c,-22.045,.91,y-.12,y+.06,0x4d606a,2);
   bar(c,-22.02,.94,.06,y+.84,y+.89,0xb5c0c2);
   bar(c,-21.98,1.04,.16,y+.89,y+.97,al);
   if(top>y+2.24){
    const hi=Math.min(k===3?top-.04:y+2.86,top-.04);
    face(c,-21.87,.92,y+2.19,hi,(i+k)%2?0x3a4c56:0x495b65,2);
    bar(c,-21.98,1.04,.16,y+2.12,y+2.20,al);
    if(k<3){
     bar(c,-21.80,1.02,.13,y+2.82,y+fh,al,0);
     bar(c,-21.98,1.04,.16,y+2.77,y+2.85,al)
    }else if(top>y+2.85)bar(c,-21.98,1.04,.16,y+2.77,y+2.85,al)
   }else if(k<3)bar(c,-21.80,1.02,.13,y+2.16,y+fh,al,0)
  }
  swunD3_hit(F,c,-21.8,1.02,.18,0,15)
 }
 fine(()=>{
  bar(s*(26.5+7*pitch),-22.13,.06,.04,.4,15.5,0xd8d4cb);
  for(const i of [1,5,11])for(let k=1;k<=3;k++){
   const x=s*(26.5+i*pitch),y=k*fh+.23;
   bar(x,-22.32,.89,.48,y,y+.61,0xc7c6b9);
   for(let j=0;j<7;j++)bar(x,-22.58,.69,.05,y+.1+.066*j,y+.128+.066*j,0x626660);
   for(const e of [-1,1])bar(x+e*.32,-22.31,.07,.6,y-.075,y,al)
  }
 })
}

// Paired writing desks, a stepped teaching dais and sliding chalkboards.
// Local x increases away from the teaching wall on either wing.
function swunD3_seminar(F,s,z,y){
 const {wall,bar}=F,metal=0x475860,oak=0xcb965e;
 const part=(x,d,w,b,l,h,t,m=0)=>bar(s*x,z+d,w,b,y+l,y+h,t,m);
 wall(s*25.3,z,2.32,6.6,y,y+.14,0xcdbda6,7);
 part(24.19,0,.13,6.4,.89,2.87,0xd4dbd8);
 for(const e of [-1,1]){
  part(24.28,e*1.54,.06,3.03,.98,2.79,0x1e5047);
  part(24.33,e*1.54,.07,.04,.98,2.79,0x829991)
 }
 part(24.34,0,.27,6.4,.85,.94,metal);
 wall(s*25.65,z,.74,1.84,y+.14,y+1.08,0x8e5739,234);
 part(25.65,0,.88,2.02,1.08,1.16,oak,234);
 part(25.7,0,.5,.78,1.16,1.19,metal);
 for(let r=0;r<4;r++)for(let j=-1;j<=1;j++){
  const x=27.9+1.67*r,d=2.55*j;
  wall(s*x,z+d,.55,1.84,y+.72,y+.79,oak,234);
  part(x-.21,d,.06,1.7,.39,.72,0x986438,234);
  part(x+.66,d,.42,1.76,.4,.47,0xb67843,234);
  part(x+.87,d,.07,1.76,.56,.84,oak,234);
  for(const e of [-.76,.76]){
   part(x,d+e,.1,.07,0,.72,metal);
   part(x+.69,d+e,.09,.07,0,.4,metal);
   part(x+.85,d+e,.065,.07,.38,.74,metal);
   part(x+.35,d+e,1.24,.085,0,.055,metal)
  }
  if((r+j)%3===0)part(x,d+.42,.34,.48,.79,.817,0xeeeada)
 }
 fine(()=>{
  for(const x of [26,30,34])for(const d of [-2.8,0,2.8]){
   part(x,d,.36,1.75,3.44,3.55,0x899393);
   part(x,d,.29,1.66,3.42,3.44,0xfff7dc,251)
  }
  for(const d of [-2.6,-2.3,-2.1])part(24.4,d,.04,.15,.94,.97,0xf3ecd3)
 })
}

function swunD3_curtain(F,fh,white){
 const {bar,wall,face}=F,grey=0xc0c7c7,frame=0x37454e;
 for(let k=1;k<=4;k++){
  const y=k*fh;
  wall(0,-3,20,13.2,y-.2,y,0xe2e2df,235);
  if(k<4)fine(()=>{
   for(const x of [-7.5,-2.5,2.5,7.5]){
    bar(x,-3,.04,13.2,y,y+.008,0xaba9a0);
    bar(x,-3,.2,13.2,y+3.35,y+3.55,0xe4dfd8,235)
   }
   for(const z of [-6,-3,0])bar(0,z,20,.04,y,y+.008,0xaba9a0);
   for(const z of [-9,3]){
    bar(0,z,20,.3,y+3.23,y+3.55,0xf9f3e5,235);
    bar(0,z,20,.09,y+3.18,y+3.23,0xfef3d5,251)
   }
  });
  if(k<4){
   swunD3_lights(F,0,-3,20,12,y+3.54,4);
   for(const z of [-8,2])bar(0,z,20,.16,y,y+.012,0x857e76,7)
  }
 }
 for(const side of [-1,1]){
  const z=side<0?-9.6:3.6;
  for(const x of [-7.5,-2.5,2.5,7.5]){
   wall(x,z+side*.31,.52,.6,0,14.12,white,235);
   bar(x,z+side*.31,.65,.68,.04,.28,grey,7)
  }
  bar(0,z,20,.54,3.26,3.61,frame);
  bar(0,z,20.4,.88,14.72,15.48,white,235);
  bar(0,z,20.5,.99,15.48,15.57,0x5a6062);
  swunD3_hit(F,0,z,20,.14,3.6,15);
  for(let j=0;j<=16;j++)bar((j-8)*1.25,z,.078,.17,3.55,14.75,frame);
  for(let k=1;k<4;k++){
   const y=k*fh;
   for(let j=-8;j<8;j++){
    const x=(j+.5)*1.25;
    face(x,z,1.22,y-.16,y+1.02,0x364b58,2);
    face(x,z,1.22,y+2.24,y+3.54,j%4?0x354c5d:0x576872,2);
    if(k!==3&&j%5!==0)face(x,z,1.22,y+1.04,y+2.23,0x30404c,2)
   }
   for(const h of [0,1.05,2.22])bar(0,z,20,.29,y+h-.064,y+h+.064,grey,235);
   bar(0,z-side*.15,20,.085,y+1.05,y+1.11,frame)
  }
 }
}

// Ribbon windows wrap the red return and the south teaching bars.
function swunD3_ribbon(F,s,x,z,w,n,y,brick){
 const {wall,bar,face}=F,b=w/n;
 wall(s*x,z,w,.36,y,y+.98,brick,237);
 wall(s*x,z,w,.36,y+2.87,y+3.75,brick,237);
 swunD3_hit(F,s*x,z,w,.14,y+.98,y+2.87);
 for(let i=0;i<n;i++){
  const a=s*(x-w/2+b*(i+.5));
  bar(a,z,.84,.34,y+.98,y+2.87,i%3?brick:0xe4dfd6,i%3?237:0);
  for(const e of [-1,1]){
   const q=a+e*b*.25;
   face(q,z,b*.5,y+2.26,y+2.87,0x304351,2);
   bar(q,z,.068,.12,y+.98,y+2.87,0x38444b);
   face(q+e*b*.125,z,b*.25,y+1.02,y+2.22,0x374a54,2)
  }
 }
 for(const h of [1,2.23,2.85])bar(s*x,z,w,.19,y+h-.04,y+h+.04,0x303e46)
}

function swunD3_court(ctx,F,cu){
 const red=0xa36554,grey=0xafaaa1;
 const tile=(x,z,w,d,tone,y=.077,a=0)=>patch(...F.pos(x,z),w,d,y,tone,7,a);
 ctx.plaza(cu,81.15,48,28.5,0,grey);
 ctx.plaza(cu,120.8,20,26.4,0,grey);
 for(const s of [-1,1]){
  ctx.plaza(cu+s*17,124,14,14,0,grey);
  ctx.lawn(cu+s*17,133,14,4,0x45623a);
  ctx.plant(cu+s*16,132.8,8.1,1);
  F.wall(s*16,27.1,11.5,.56,.06,.56,0x344d33,10)
 }
 for(const s of [-1,1]){
  tile(s*6.1,-22.6,.64,26,red);
  ctx.plaza(cu+s*36.5,104.5,31,15.4,0,0xc1bdb2);
  ctx.lawn(cu+s*41.5,76.4,34,10.8,0x475e3d);
  for(const [x,z,h,t] of [[36,77,6,1],[43,77,9,2],[51,76,8,0],[42,104,8,1]])
   ctx.plant(cu+s*x,z,h,t);
  // Small, overlapping lobes keep the stair cheeks visible from the avenue.
  for(const [x,z,h] of [[26,-26,5.6],[30.1,-28,6.7],[34,-26,5.2]]){
   const [u,v]=F.pos(s*x,z);
   drum(u,v,.08,h*.75,.16,.085,0x604735,0,7);
   diskHit(u,v,.16,0,h*.75);
   for(let j=0;j<7;j++){
    const a=j*2.4+x,r=j?1.36:0,l=h*(j?.54+.09*Math.sin(a):.77);
    const X=u+r*Math.cos(a),Z=v+r*Math.sin(a);
    rod([u,1.56,v],[X,l,Z],.076,0x5b493a,0,5);
    drum(X,Z,l-1.28,l,.52,1.68,0x244433,250,7,.93,false,a);
    drum(X,Z,l,l+1.12,1.68,1.05,j%2?0x395d38:0x335437,250,7,.93,false,a);
    drum(X,Z,l+1.12,l+1.64,1.05,0,0x4b693d,250,7,.93,false,a)
   }
  }
  fine(()=>{
   for(let i=0;i<19;i++){
    const x=25.8+i*1.64,z=-30.9+.54*Math.sin(i*4),h=1.18+.25*Math.cos(i*2);
    const [a,b]=F.pos(s*x,z);
    drum(a,b,.05,h*.73,.65,1.1,0x294934,250,7,.86,false,i);
    drum(a,b,h*.73,h,1.1,.52,i%2?0x436239:0x395932,250,7,.86,true,i)
   }
  });
  for(const [x,z,w,d] of [[41.5,-32.5,34,.76],[25,-28,.7,8],[58,-28,.7,8]]){
   F.wall(s*x,z,w,d,.05,.35,0x85847a,7);
   F.bar(s*x,z,w+.1,d+.1,.35,.77,0x354e32,10);
   F.bar(s*x,z,w-.06,d-.06,.77,.88,0x56733d,10)
  }
  for(const x of [2.5,5.5,8.5,11.5]){
   const [u,v]=F.pos(s*x,-35.6);
   drum(u,v,.07,.19,.24,.21,0x858589,7,12);
   for(let i=0;i<6;i++){
    const a=i*swunD3_PI/6,b=a+swunD3_PI/6;
    drum(u,v,.42-.25*Math.cos(a),.42-.25*Math.cos(b),.25*Math.sin(a),.25*Math.sin(b),0xaaa8a1,7,12)
   }
   diskHit(u,v,.24,0,.67)
  }
 }
 for(const z of [-35.2,-24,-13.2])tile(0,z,12,.64,red);
 for(const z of [-29.6,-18.6]){
  for(const [i,w,t] of [[0,6.6,red],[1,5.7,grey],[2,4.4,0x55595b],[3,3.7,0xdad3c5]])
   tile(0,z,w,w,t,.079+i*.004,swunD3_PI/4)
 }
 // Rectilinear meanders in the paving of the rear court.
 for(const z of [9,20,28])tile(0,z,20,1.18,red);
 for(let i=-9;i<10;i++)tile(i,7.33,.76,.56,red);
 for(const z of [10.4,18.6,21.2,27])tile(0,z,20,.17,red);
 for(const x of [-6,0,6])for(const z of [14.5,24]){
  for(let i=0;i<4;i++)tile(x,z,5.6-i*1.24,5.6-i*1.24,i%2?grey:red,.08+i*.004);
  tile(x+1.1,z+.3,3.5,.64,grey,.099);
  tile(x+1.1,z-.32,3.42,.61,red,.101)
 }
}

// The north and south wings flank two light courts. The original scissor
// flights still meet the north gallery at v=96 on every upper floor.
function* swunD3_mingde(ctx){
 const cu=81.7,F=ctx.frame(cu,104),{wall,bar}=F,fh=3.75;
 const white=0xfffffc,brick=0xcf603b,cap=0x5d6364,deck=0xdedbd1;
 for(const s of [-1,1]){
  ctx.unit(s<0?'a210062':'a210063',()=>{
   const stair=s*29.3;
   swunD3_keys(F,s,fh,white);
   swunD3_fold(F,s,fh,white,brick);
   // The splayed brick cheek runs from the glazed hall to the stair.
   const angle=Math.atan2(-6.4,s*2.7),len=Math.hypot(6.4,2.7);
   swunK_block(F,s*11.35,-12.8,len,.28,3.5,15.72,brick,237,angle);
   swunK_box(F,s*11.35,-12.8,len,.36,15.72,15.8,cap,0,angle);
   wall(s*13.6,-15.94,1.8,.28,3.5,15.72,brick,237);
   bar(s*13.31,-16.11,.78,.1,12.86,13.88,0x344450,2);
   for(const d of [-.28,-.14,0,.14,.28])bar(s*(13.31+d),-16.19,.035,.04,12.86,13.88,0xc9bda7);
   bar(s*13.28,-16.1,.09,.08,3.5,12.1,0xc5b6a1,235);
   for(const z of [-4,1.6])wall(s*10.58,z,.45,.45,0,3.56,white,235);
   wall(s*11.9,-14.15,.65,.65,0,3.52,white,235);
   wall(s*23.98,-18.8,.27,6.4,0,15.54,white,235);
   wall(s*23.69,-18.22,.27,3.85,0,14.25,brick,237);
   bar(s*23.69,-18.22,.38,3.96,14.25,14.33,cap);
   for(const z of [-20.1,-16.4])bar(s*23.52,z,.08,.08,.02,14.25,0x9b472f,237);
   wall(s*23.98,-13.55,.27,4.9,0,15.54,white,235);
   wall(s*58.8,.5,.4,45,0,15.56,white,235);
   wall(s*52.14,.5,.28,15.4,0,15,brick,237);
   // Copings trace the four inner parapets. Low roof vents sit clear of the stairs.
   for(const [x,z,w,d] of [[36.5,-7.28,31,.2],[36.5,8.3,31,.2],[20.9,.5,.2,15.4],[52.1,.5,.2,15.4]]){
    wall(s*x,z,w,d,15,15.45,white,235);
    bar(s*x,z,w+.08,d+.08,15.45,15.5,cap)
   }
   for(const x of [32,44,53])for(const z of [-12,14]){
    bar(s*x,z,3.3,1.7,15,15.46,0xb3b1a9);
    bar(s*x,z,3.4,1.8,15.46,15.54,cap);
    for(let j=-3;j<=3;j++)bar(s*x+j*.41,z,.24,1.45,15.54,15.58,0x808c90)
   }
   for(let k=0;k<4;k++){
    const y=k*fh;
    for(const [x,z,w,d] of [[41.5,-14.6,35,14.8],[18.35,-11.6,11.3,8.8],[11.35,-8.4,2.7,2.4],[15.5,.5,11,15.4],[55.5,.5,7,15.4],[41.5,15.6,35,14.8],[17,10.6,14,4.8]]){
     wall(s*x,z,w,d,y-.2,y,deck,235);
     if(k===3)wall(s*x,z,w,d,14.8,15,deck,235)
    }
    // Close each triangular return flush with the diagonal wall.
    const wedge=[[s*10,-9.6],[s*12.7,-16],[s*12.7,-9.6]];
    for(const h of k===3?[y,15]:[y]){
     swunD3_fan(F,wedge[0],wedge.slice(1),h,deck,false);
     swunD3_fan(F,wedge[0],wedge.slice(1),h-.2,deck,true);
     for(let j=0;j<6;j++)swunD3_hit(F,s*(12.7-.225*(6-j)),-9.6-6.4*(j+.5)/6,.45*(6-j),1.07,h-.2,h)
    }
    swunK_openWall(F,s*19.25,-15.88,9.5,y,y+fh-.2,.24,brick,237,[[-s*3.5,2.1,y,y+2.95]],'x');
    for(const x of [18.1,19.7,21.3]){
     F.face(s*x,-16.02,.68,y+.36,y+3.19,0x273642,2);
     bar(s*x,-16.05,.73,.08,y+2.56,y+2.63,cap)
    }
    if(k){
     swunK_box(F,s*11.35,-12.8,4.48,.4,y+1.03,y+2.9,0x374a53,2,angle);
     swunK_box(F,s*11.35,-12.8,4.62,.48,y+1.03,y+1.12,white,0,angle);
    }
    wall(s*20.88,.5,.24,15.4,y,y+1.02,white,235);
    for(const z of [-7.06,8.06]){
     swunK_openWall(F,s*36.5,z,31,y,y+fh-.2,.22,white,0,[[stair-s*36.5,3.84,y,y+3.1],[s*6,9,y+1.04,y+2.9]],'x');
     for(const x of [40,42.5,45])bar(s*x,z,.1,.14,y+1,y+3,cap)
    }
    // Opposite teaching rooms open off the galleries. Doorways align
    // with the side aisles and the teaching wall is continuous behind the board.
    for(const t of [-1,1]){
     const z=t<0?-16.4:17.4,d=t<0?-11:12;
     for(const x of [24,36,47.5])wall(s*x,z,.22,10.8,y,y+fh-.2,white,235);
     swunK_openWall(F,s*41.5,d,35,y,y+fh-.2,.18,white,235,
      [26,34.6,38,46,49.5,56.6].map(x=>[s*(x-41.5),1.66,y,y+2.56]),'x');
     for(const x of [26,34.6,38,46,49.5,56.6]){
      for(const e of [-1,1])bar(s*(x+e*.83),d,.09,.25,y,y+2.63,0x76604c);
      bar(s*x,d,1.75,.25,y+2.55,y+2.65,0x76604c);
      bar(s*x,d,1.48,.22,y+2.7,y+3.1,0x5f7982,2)
     }
     swunD3_seminar(F,s,z,y);
     for(const x of [41,52.5])for(const offset of [-2.2,2.2])swunK_readingTable(F,s*x,z+offset,y);
     swunD3_lights(F,s*38,d-t*1.78,40,4,y+3.51,3.94)
    }
    swunD3_ribbon(F,s,41.5,22.85,35,7,y,brick);
    if(k)swunD3_ribbon(F,s,17,12.85,14,3,y,brick);
    if(k)bar(s*15.5,8.1,11,.28,y+3.12,y+fh,brick,237);
    swunD3_lights(F,s*15,-1,10,23,y+3.53,4.5)
   }
   wall(s*10.15,10.6,.38,4.8,3.43,15.56,brick,237);
   wall(s*10.15,5.9,.38,4.6,3.43,15,brick,237);
   for(let k=1;k<=3;k++){
    const y=k*fh;
    F.face(s*9.94,6.05,3.14,y+1,y+2.86,0x354a5c,2,swunD3_PI/2);
    for(const z of [5.25,6.83])bar(s*9.92,z,.11,.08,y+1,y+2.86,cap);
    bar(s*9.67,9.35,.58,1.06,y+.25,y+1.02,0xd6d0c1,235);
    for(let j=0;j<8;j++)bar(s*9.36,9.35,.046,.83,y+.34+j*.078,y+.38+j*.078,0x515b60)
   }
   for(const x of [11,19.3,22.9])wall(s*x,8.23,1.5,.33,0,3.55,brick,237);
   for(const z of [-4,2])wall(s*20.88,z,.32,.44,0,15,brick,237);
   wall(s*23.78,17.85,.22,10.3,0,15.56,brick,237);
   for(const x of [10.6,18.6])wall(s*x,12.2,.57,.57,0,3.58,white,235);
   bar(s*17,12.78,14,.48,3.31,3.68,cap);
   bar(s*10.12,8.31,.45,9.38,3.31,3.68,cap);
   for(const z of [4.05,8.27,12.53])bar(s*9.88,z,.09,.09,3.69,15.46,0xcfc4b0,235);
   for(const z of [15.8,20.4])wall(s*21.8,z,.48,.48,0,3.38,white,235);
   bar(s*22.65,17.96,2.66,10.2,3.23,3.46,white,235);
   for(const z of [14,17.6,21.2])for(let k=0;k<4;k++)
    F.face(s*23.65,z,2.54,k*fh+1,k*fh+2.83,0x374855,2,swunD3_PI/2);
   for(const x of [10.6,18.6])wall(s*x,7.34,.57,.57,0,3.58,white,235);
   for(const [x,z,w,d,t,h] of [[41.5,-21.91,35,.45,white,15.56],[18.35,-15.88,11.3,.32,brick,15.72],[24,-18.88,.27,6.24,white,15.56],[58.8,.5,.4,45,white,15.56],[41.5,22.85,35,.3,brick,15.56],[17,12.85,14,.3,brick,15.56],[10.15,10.6,.3,4.8,brick,15.56],[23.78,17.85,.22,10.3,brick,15.56],[10.15,5.9,.3,4.6,brick,15.56]]){
    bar(s*x,z,w,d,15,h,t,t===white?235:237);
    bar(s*x,z,w+.14,d+.14,h,h+.08,cap)
   }
   for(const [cx,cw] of [[37.2,10.6],[50.0,8.6]]){
    bar(s*cx,-21.91,cw,.45,15.56,15.86,white,235);
    bar(s*cx,-21.91,cw+.14,.59,15.86,15.94,cap)
   }
   swunD3_scissor(F,stair,-.4,3.4,5,fh,3)
  },null,true);
  yield
 }
 ctx.unit('a210064',()=>{
  swunD3_curtain(F,fh,white);
  for(let i=0;i<3;i++){
   const y=.12*(i+1),d=13.2+1.08*(2-i);
   wall(0,-3,20,d,y-.12,y,deck,235)
  }
  bar(0,-10.01,3.3,.14,3.24,3.93,0x473d34);
  F.label('明德楼',0,-10.1,2.48,3.58,.54,0xeac382,swunD3_PI)
 },null,true);
 swunD3_court(ctx,F,cu);
 yield
}



// ---- Huizhi: split wings (east <= 140.9 < Yuzhou kerb), 6 raked halls -----
function* swunD3_huizhi(ctx){
 const P=swunD3_P,fh=3.75,F=ctx.frame(82.5,166.6,0),iv=0xeeeae0;
 for(const s of [-1,1]){
  ctx.unit(s<0?'a210065':'a210066',()=>{
   const cx=s*31.2,ins=s<0?'e':'w',out=s<0?'w':'e',bw=54.4;
   swunD3_mass(F,cx,-15,bw,14,4,fh,iv,{mat:0});
   swunD3_shell(F,cx,7,bw,30,1,2*fh,iv,[[ins,-13,3.0,0,3.1],[out,-13,2.4,0,3.0]],{mat:0,skip:'n',roof:false,win:false});
   swunK_openDoorLeaves(F,cx+(s<0?27.04:-27.04),-6,3.0,0,3.1,s<0?1:-1,'z');
   swunD3_panes(F,cx+s*bw/2,7,30,'z',s,0,2,fh,[[-13,2.4,0]]);
   swunD3_mass(F,cx,7,bw,30,2,fh,iv,{lo:2*fh,mat:0,skip:'n'});
   swunK_openWall(F,cx,-4,bw-.64,0,2*fh,.24,iv,0,[-1,0,1].map(i=>[i*18.13+6,2.4,0,3.0]),'x');
   for(const e of [-1,1])swunK_block(F,cx+e*9.07,9,.24,25.76,0,2*fh,iv,0);
   // Express the 6 south lecture hall bays and high clerestory windows along Jinxing Ave.
   for(const xp of [-27.2,-9.07,9.07,27.2])swunK_box(F,cx+xp,22.08,.55,.32,0,4*fh+.9,iv,3);
   for(const i of [-1,0,1]){const ax=cx+i*18.13;
    F.face(ax,22.08,12,4.2,6.8,P.glass,1,0);
    fine(()=>{for(let m=-2;m<=2;m++)swunK_box(F,ax+m*2.4,22.14,.08,.08,4.2,6.8,P.steel,3)});
    swunK_auditorium(F,ax,9.6,15,22,0,10);swunK_box(F,ax,-3.84,7,.08,1.3,4.4,P.carbon,3);
    swunK_block(F,ax,-2.6,2.2,.7,0,1.05,P.wood,234);swunD3_lights(F,ax,9,14,20,2*fh-.35,4.6)}
  },null,true);
  yield
 }
 // Central 8 m passage stays open on 1F-2F beneath the north 3F-4F bridge and south portal.
 ctx.unit('a210081',()=>{
  swunD3_mass(F,0,-15,8,14,2,fh,iv,{lo:2*fh,mat:0,skip:'we'});
  for(const e of [-1,1])swunK_block(F,e*3.55,22.6,.9,.9,0,6.3,iv,0);
  swunK_block(F,0,22.6,8.0,1.0,5.2,6.3,iv,0);
  swunK_box(F,0,23.16,5.0,.14,5.3,6.2,0x3a322b,3);F.label('慧智楼',0,23.26,4.2,5.75,.82,0xe4b84e,0)
 });
 ctx.plaza(82.5,166.6,8,44,0,0xc9c2b4);
 yield
}

// ---- Zhiyuan / Shanxuetang: 3F recessed glass hall & twin pools -----------
function* swunD3_zhiyuan(ctx){
 const P=swunD3_P,fh=3.7,F=ctx.frame(-61,28,0),br=0xb94b27;
 ctx.unit('a210067',()=>{
  for(const s of [-1,1]){
   swunD3_mass(F,s*33.25,0,38.5,42,5,fh,br,{roof:false,skip:s<0?'e':'w'});
   // Ivory-framed 2F Shanxuetang podium wing accents along the south flank.
   swunK_box(F,s*33.25,21.15,34,.55,7.2,7.6,P.ivory,3);
   swunK_box(F,s*33.25,21.15,34,.5,0,.45,P.stone,7)
  }
  swunD3_mass(F,0,0,28,42,2,fh,br,{lo:3*fh,roof:false,skip:'we'});
  swunD3_shell(F,0,-4,28,34,1,3*fh,br,[['n',0,4,0,3.2],['s',0,6,0,3.3],['s',-9,3,0,3],['s',9,3,0,3]],{skip:'we',win:false,roof:false,tones:{s:0x426b83},mats:{s:2}});
  swunD3_panes(F,0,-21,28,'x',-1,0,3,fh,[[0,4,0]],P.glass,P.ivory,true);
  swunK_openDoorLeaves(F,0,12.84,6,0,3.3,1,'x');swunK_openDoorLeaves(F,0,-20.84,4,0,3.2,-1,'x');
  // 2F/3F interior gallery stone fascias inside atrium east/west walls.
  for(const k of [1,2])for(const s of [-1,1])swunK_box(F,s*13.65,-4,.35,33.6,k*fh-.22,k*fh+.16,P.stone,7);
  fine(()=>{for(let i=-6;i<=6;i++)swunK_box(F,i*2.15,13.06,.16,.3,3.3,3*fh,0xebece6,3);for(let k=1;k<3;k++)swunK_box(F,0,13.06,28,.34,k*fh-.15,k*fh+.15,0xe7e6df,3)});
  for(let i=-3;i<=3;i++){swunK_block(F,i*4,20.3,.8,.8,0,3*fh,P.ivory,0);swunK_box(F,i*4,20.3,1.1,1.1,0,.4,0xb6afa2,7)}
  patch(...F.pos(0,-4),27.3,33.3,.065,0xd9d4c8,7,swunK_frameAngle(F));
  swunK_serviceCounter(F,0,3,7,0);
  for(const e of [-1,1])for(const j of [-10,-4])swunK_block(F,e*8,j,4,.6,0,.45,P.wood,234);
  swunD3_lights(F,0,-4,26,32,3*fh-.4,4.6);
  swunK_roofCap(F,0,0,105,42,5*fh+.9,br,P.stone,false);
  // Plaque sits >= 0.36 m proud of south piers (z = 21.0 + 0.27).
  swunK_box(F,0,21.38,8.2,.2,11.6,13.2,0x3a2e27,3);F.label('智远楼',0,21.5,6.4,12.4,1.25,0xe8c25a,0)
 });
 ctx.plaza(-61,54.2,30,10,0,0xd0cbbf);
 // Twin parallel rectangular reflecting pools north of Zhiyuan flanking a 12 m plaza.
 ctx.plaza(-61,3.5,12,8,0,0xd0cbbf);
 for(const s of [-1,1]){const u=-61+s*25;ctx.pond(u,3.3,38,3.6);
  for(const e of [-1,1]){swunK_block(F,s*25,-24.7+e*2.0,38.8,.4,0,.36,P.stone,7);swunK_block(F,s*25+e*19.2,-24.7,.4,3.6,0,.36,P.stone,7)}}
 yield
}

// ---- 9 Bashan Court: S-tier 6F walkable dorm + corner pavilion ------------
function* swunD3_bashan(ctx){
 const P=swunD3_P,fh=3.3,u0=-164.7,v0=17.8,F=ctx.frame(u0,v0,0),B=ctx.frame(u0,v0,swunD3_PI),br=0xbb5333;
 // 6.2 m bays give >= 1.07 m clear west aisle past swunK_dormRoom bunk desks.
 const rx=i=>-22.6+6.2*i;
 ctx.unit('a210069',()=>{
  swunD3_mass(F,0,-10.5,52,11,6,fh,br,{skip:'s',penthouse:true});swunD3_solar(F,-12,-10.5,6*fh+.9);
  for(let i=0;i<5;i++)swunK_balconyWall(B,-(-26+8.6*(i+.5)),4.65,8.4,6,fh,0,br,'student',false);
  swunD3_mass(F,21.5,0,9,10,6,fh,br,{skip:'ns'});
  swunD3_shell(F,0,10.5,52,11,6,fh,br,[['n',-16,2.4,0],['n',10,2.4,0],['w',-4.1,2.4,0]],{skip:'s',hole:[22,-.1,3.6,5.0],penthouse:true});
  swunK_openDoorLeaves(F,-16,5.16,2.4,0,2.8,-1,'x');swunK_openDoorLeaves(F,10,5.16,2.4,0,2.8,-1,'x');
  swunK_doubleStair(ctx.frame(u0+22,v0+8,swunD3_PI),0,0,3.2,6,fh,5);
  for(let k=1;k<6;k++)swunD3_stairRail(F,22,10.4,3.6,5.0,k*fh,'n');
  for(let k=0;k<3;k++){const y=k*fh;
   swunK_openWall(F,-13.29,7.6,24.78,y,y+fh-.2,.2,P.ivory,0,[0,1,2,3].map(i=>[rx(i)-2.3+13.29,1.2,y,y+2.1]),'x');
   for(const xb of [-19.5,-13.3,-7.1,-.9])swunK_block(F,xb,11.45,.16,7.5,y,y+fh-.2,P.ivory,0);
   for(let i=0;i<4;i++){const x=rx(i);
    swunK_dormRoom(F,x,11.5,6.0,7.4,y);swunK_block(F,x+2.45,8.4,.8,1,y,y+2.1,P.woodDark,234);
    fine(()=>{for(const e of [-1,1])for(const sd of [-1,1])swunK_rod(F,x+e*1.1+e*.86,11.5+sd*2.4,0,0,y+.1,y+1.6,P.steel);
     swunK_box(F,x+2.3,16.4,.72,.32,y+.55,y+1.09,P.steel,3)});
    swunK_balconyWall(B,-x,-15.65,6.2,1,fh,y,br,'student',true);swunD3_hit(F,x,17.25,6.1,.12,y+.06,y+1.15);swunD3_lights(F,x,11.5,4.8,4.4,y+fh-.25,4.6)}
  }
  for(let i=0;i<4;i++)swunK_balconyWall(B,-rx(i),-15.65,6.2,3,fh,3*fh,br,'student',false);
  for(let i=0;i<4;i++)swunK_balconyWall(B,-.9+6.72*(i+.5),-15.65,6.72,6,fh,0,br,'student',false);
  for(let k=0;k<6;k++)swunD3_lights(F,12,10.5,14,8,k*fh+fh-.25,4.6);
  swunD3_solar(F,-12,10.5,6*fh+.9);
  swunK_box(F,-26.38,10.5,.18,6,7.4,9,0x3a3029,3);F.label('巴山苑',-26.5,10.5,5.2,8.2,1.3,0xf2d27a,swunD3_PI/2)
 },null,true);
 const [px,pz]=F.pos(-26,0);
 ring(px,pz,.072,0,14,0xcdbfa6,7,24,1,swunD3_PI/2,1.5*swunD3_PI);ring(px,pz,.075,13.2,14,0xa84432,7,24,1,swunD3_PI/2,1.5*swunD3_PI);
 // Corner supermarket pavilion (unit a210082, zero extra sign).
 ctx.unit('a210082',()=>{const G=ctx.frame(-198.5,5.5,0);
  swunK_block(G,0,0,6,4.5,0,3.5,P.ivory,0);swunK_box(G,0,2.29,5,.1,.4,2.6,P.glass,2);
  swunK_box(G,0,2.85,6.2,1.2,2.75,3.0,P.terracotta,3);swunK_box(G,0,0,6.4,4.9,3.5,3.8,P.stone,7)});
 ctx.lawn(u0-4.5,v0+.9,42,7.6);
 yield
}

// ---- Student ranges 1-8: 3D balconies, AC units, penthouses & solar -------
function swunD3_bars(W,D){
 if(D<=14)return [[0,0,W,D,1]];
 if(D<30)return [[0,D/2-6,W,12,1],[-(W/2-4),-6,8,D-12,0],[W/2-4,-6,8,D-12,0]];
 const b=[[0,-D/2+5.5,W,11,2],[0,D/2-5.5,W,11,1],[W/2-4.5,0,9,D-22,0]];if(D>=45)b.push([-(W/2-4.5),0,9,D-22,0]);return b
}
function swunD3_dorm(ctx,key,u,v,W,D,i){
 const fh=3.3,F=ctx.frame(u,v,0),B=ctx.frame(u,v,swunD3_PI),tone=[0xb94f32,0xbd5636,0xb84b2e][i%3];
 ctx.unit(key,()=>{
  for(const [x,z,w,d,balc] of swunD3_bars(W,D)){
   const primary=balc===1;
   swunD3_mass(F,x,z,w,d,6,fh,tone,{skip:balc?'s':'',penthouse:primary});
   if(primary)swunD3_solar(F,x+w*.24,z,6*fh+.9);
   if(!balc)continue;
   const l=x-w/2+(balc>1?9:0),span=w-(balc>1?18:0),bays=Math.max(2,Math.round(span/8.6)),bw=span/bays;
   for(let j=0;j<bays;j++){const bx=l+bw*(j+.5);
    swunK_balconyWall(B,-bx,-(z+d/2)-.35,bw-.2,6,fh,0,tone,'student',false);
    fine(()=>{for(let k=0;k<6;k++)swunK_box(F,bx+bw*.28,z+d/2+1.0,.68,.32,k*fh+.55,k*fh+1.08,swunD3_P.steel,3)})}
   if(balc>1)swunD3_panes(F,x,z+d/2,w,'x',1,0,6,fh,[[0,span,-1]])
  }
 });
 if(D>14&&D<30)ctx.lawn(u,v-6,W-17,D-13);
 if(D>=30){ctx.lawn(u-(D>=45?0:4.5),v+1,W-(D>=45?19:10),D-25);if(D>=45)for(const e of [-1,1])for(const f of [-1,1])ctx.plant(u+e*(W/2-16),v+1+f*(D/2-17),10)}
}

// ---- Canteens 1-3, Clinic, Staff Dorm & Logistics -------------------------
function swunD3_counterBank(F,xs,z,w,y,menus=null){
 for(let idx=0;idx<xs.length;idx++){const cx=xs[idx];swunK_serviceCounter(F,cx,z,w,y);
  fine(()=>{
   if(!menus)swunK_box(F,cx,z+.32,w*.88,.08,y+2.25,y+2.85,swunD3_P.warmLight,251);
   for(let j=-1;j<=1;j++)swunK_box(F,cx+j*w*.26,z-.08,w*.2,.42,y+.96,y+1.08,[0xd94e36,0xe8b53a,0x5d9c48][(j+2)%3],3)
  });
  if(menus&&menus[idx]){
   swunK_box(F,cx,-8.56,w+.16,.16,y+2.06,y+2.98,0x4d3121,234);
   swunK_box(F,cx,-8.52,w-.08,.10,y+2.14,y+2.90,0x3b2218,3);
   fine(()=>swunK_box(F,cx,-8.34,w-.16,.10,y+2.98,y+3.06,swunD3_P.warmLight,251));
   F.label(menus[idx],cx,-8.43,w-.45,y+2.52,.54,0xffe8a8,0)
  }
 }
}
function* swunD3_canteens(ctx){
 const P=swunD3_P,br=0xb95130;
 // Canteen 1: S-tier 2F walkable dining hall with daylight windows & interior counters.
 {const fh=4,F=ctx.frame(-234,228.8,0);
  ctx.unit('a210077',()=>{
   swunD3_shell(F,0,0,40,18,3,fh,0xede6d8,[['n',-4,3.6,0,3],['s',0,3,0,2.8],['w',-3,2.2,0]],{mat:0,tones:{n:br,s:br,w:br,e:br},mats:{n:237,s:237,w:237,e:237},skip:'sw',win:false,hole:[16,2.75,3.6,4.7],holeTop:1});
   for(let k=0;k<3;k++){const y=k*fh;
    swunK_openWindowWall(F,0,8.84,40,y,y+fh-.2,.32,0xede6d8,0,8,1.0,.52,'x',k===0?[0,3.0,y,y+2.9]:null);
    swunK_openWindowWall(F,-19.84,0,17.4,y,y+fh-.2,.32,0xede6d8,0,4,1.0,.52,'z',k===0?[-3,2.2,y,y+2.9]:null)
   }
   swunK_openDoorLeaves(F,-4,-8.84,3.6,0,3,-1,'x');swunK_openDoorLeaves(F,0,8.84,3.0,0,2.8,1,'x');
   swunK_doubleStair(F,16,5,3.2,6,fh,1);swunD3_stairRail(F,16,2.75,3.6,4.7,fh,'s');
   for(const y of [0,fh]){
    if(y===0)swunK_block(F,0,0,39.2,17.2,y-.02,y+.08,0xd8cfc0,7);
    else swunK_floorSlabWithHole(F,0,0,39.2,17.2,y+.08,[16,2.75,3.6,4.7],0xd8cfc0,7,false);
    swunD3_counterBank(F,[-13,4],-7.0,4.8,y,['牛肉面 · 盖浇饭','特色川菜 · 民族风味']);
    for(const tx of [-13,-5,3,10])for(const tz of [-2.2,2.2])swunK_readingTable(F,tx,tz,y+.08);
    swunD3_lights(F,-3,.5,28,14,y+fh-.24,5)
   }
   swunK_block(F,-4,-10.3,7,2.6,3.25,3.5,P.stone,7);swunK_box(F,-4,-11.65,5,.14,3.55,4.45,0x3a3029,3);F.label('一食堂',-4,-11.78,4,4.0,.78,0xf4d27a,swunD3_PI)
  },null,true)}
 yield;
 // Canteen 2: A-tier iconic north-arc D-shaped megahall with exact D outline.
 {const fh=4,F=ctx.frame(-172.3,241.5,0),a=32,b=20,N=16,arc=[];
  for(let i=0;i<=N;i++){const t=swunD3_PI*i/N;arc.push([-a*Math.cos(t),-5-b*Math.sin(t)])}
  ctx.unit('a210078',()=>{
   swunD3_shell(F,0,10,64,30,1,fh,br,[['s',0,5,0,3],['s',-18,3,0,3],['s',18,3,0,3],['w',0,2.6,0],['e',0,2.6,0]],{skip:'n',roof:false});
   swunK_openDoorLeaves(F,0,24.84,5,0,3,1,'x');swunK_openDoorLeaves(F,0,-24.8,4.6,0,3,-1,'x');
   swunD3_mass(F,0,10,64,30,2,fh,br,{lo:fh,skip:'n',roof:false});
   for(let i=0;i<N;i++){const [x,z]=arc[i],[X,Z]=arc[i+1],mx=(x+X)/2,mz=(z+Z)/2,l=Math.hypot(X-x,Z-z),yaw=Math.atan2(Z-z,X-x),nx=Math.sin(yaw),nz=-Math.cos(yaw);
    if(i===7||i===8){swunK_block(F,mx,mz,l+.05,.3,3.1,fh,P.glass,2,yaw);fine(()=>swunK_box(F,mx+nx*.2,mz+nz*.2,l,.3,3.0,3.2,P.steel,3,yaw))}
    else swunK_block(F,mx,mz,l+.05,.3,0,fh,P.glass,2,yaw);
    swunK_block(F,mx,mz,l+.05,.36,fh,3*fh+.9,br,237,yaw);
    for(let k=1;k<3;k++)F.face(mx+nx*.23,mz+nz*.23,l*.82,k*fh+.9,k*fh+fh-.5,P.glass,1,yaw);
    swunK_block(F,x,z,.5,.5,0,fh,P.ivory,0)}
   swunD3_fan(F,[0,-5],arc,3*fh,0x8c958c,false);swunD3_fan(F,[0,-5],arc,fh-.02,0xe6e0d4,true);
   for(let j=0;j<8;j++){const t0=swunD3_PI/2*j/8,t1=swunD3_PI/2*(j+1)/8,z0=-5-b*Math.sin(t0),z1=-5-b*Math.sin(t1);swunD3_hit(F,0,(z0+z1)/2,2*a*Math.cos(t1),z0-z1,3*fh-.3,3*fh)}
   for(const x of [-16,0,16])for(const z of [4,16])swunK_block(F,x,z,.6,.6,0,fh,P.ivory,0);
   swunK_block(F,0,-26.3,9,2.8,3.25,3.55,P.stone,7);
   swunD3_counterBank(F,[-18,-9,9,18],21.5,6.4,0);
   swunK_diningHall(F,0,8,30,14,0);swunK_diningHall(F,0,-10,24,8,0);swunD3_lights(F,0,10,60,28,fh-.25,5);swunD3_lights(F,0,-11,40,10,fh-.25,5);
   swunK_box(F,0,-25.36,7,.16,fh+.6,fh+2.1,0x3a3029,3);F.label('二食堂',0,-25.5,6,fh+1.35,1.15,0xf4d27a,swunD3_PI)
  },[[32,25],[-32,25],...arc].map(([x,z])=>[-172.3+x,241.5+z]))}
 yield;
 // Canteen 3: A-tier open north dining lobby.
 {const fh=4.2,F=ctx.frame(-102.1,243.7,0);
  ctx.unit('a210079',()=>{
   swunD3_mass(F,0,0,46,46,2,fh,br,{lo:fh});
   swunK_block(F,0,11.5,46,23,0,fh,br,237);swunD3_panes(F,0,23,46,'x',1,0,1,fh);
   for(const e of [-1,1])swunD3_panes(F,e*23,11.5,23,'z',e,0,1,fh);
   swunD3_shell(F,0,-11.5,46,23,1,fh,br,[['n',0,6,0,3.2],['n',-14,2.6,0],['n',14,2.6,0],['w',-4,2.4,0],['e',-4,2.4,0]],{skip:'s',roof:false});
   swunK_openDoorLeaves(F,0,-22.84,6,0,3.2,-1,'x');
   swunD3_counterBank(F,[-16,-8,0,8,16],-.9,6,0);
   swunK_diningHall(F,0,-12.5,32,14,0);swunD3_lights(F,0,-11.5,44,21,fh-.25);
   swunK_block(F,0,-24.6,10,3.2,3.35,3.62,P.stone,7);swunK_box(F,0,-26.25,6,.14,3.68,4.58,0x3a3029,3);F.label('三食堂',0,-26.38,4.6,4.13,.82,0xf4d27a,swunD3_PI)
  })}
 yield
}
function* swunD3_clinic(ctx){
 const P=swunD3_P,fh=3.2,F=ctx.frame(-20.3,244.4,0),wh=0xf1efe8,teal=0x3e9c8c,gl=0x5c8f9a,o={mat:0,glass:gl,pier:teal};
 ctx.unit('a210080',()=>{
  swunD3_shell(F,0,-21,48,14,1,fh,wh,[['n',0,5,0,2.9],['e',0,2.6,0]],{...o,roof:false});
  swunK_openDoorLeaves(F,0,-27.84,5,0,2.9,-1,'x');
  swunD3_mass(F,0,-21,48,14,4,fh,wh,{...o,lo:fh});
  swunD3_mass(F,0,21,48,14,5,fh,wh,o);
  swunD3_mass(F,-19,0,10,28,3,fh,wh,{...o,skip:'ns'});
  for(const z of [-28.07,-13.93,13.93,28.07])for(let k=1;k<5;k++)F.face(0,z,48,k*fh-.12,k*fh+.2,teal,3);
  swunK_serviceCounter(F,0,-24.6,7,0);
  for(const x of [-14,-8,8,14])for(const z of [-21,-17.5]){swunK_block(F,x,z,4,.5,0,.45,teal,3);swunK_box(F,x,z+.3,4,.1,.45,.95,teal,3)}
  swunD3_lights(F,0,-21,46,12,fh-.25);
  swunK_box(F,19,-28.38,.9,.12,11.4,14.2,teal,3);swunK_box(F,19,-28.38,2.9,.12,12.35,13.25,teal,3);
  swunK_block(F,0,-29.3,9,2.6,2.9,3.2,wh,0);swunK_box(F,0,-30.68,8,.16,3.2,4.2,teal,3);F.label('校医院',0,-30.8,4.4,3.7,.8,0xffffff,swunD3_PI)
 });
 ctx.lawn(-15.3,244.4,37,26.5);
 for(const [u,v] of [[-8,238],[4,238],[-8,251],[4,251]])ctx.plant(u,v,8.5);
 yield
}
// Staff dorm south of Canteen 1 + logistics service hall between Canteen 3 and Clinic.
function* swunD3_support(ctx){
 ctx.unit('a210083',()=>{const F=ctx.frame(-234,256,0),B=ctx.frame(-234,256,swunD3_PI),br=0xb65234,fh=3.3;
  swunD3_mass(F,0,0,40,14,5,fh,br,{skip:'s',penthouse:true});
  for(let j=0;j<5;j++){const bx=-20+8*(j+.5);swunK_balconyWall(B,-bx,-7.35,7.8,5,fh,0,br,'student',false);
   fine(()=>{for(let k=0;k<5;k++)swunK_box(F,bx+2.2,8.0,.68,.32,k*fh+.55,k*fh+1.08,swunD3_P.steel,3)})}});
 ctx.unit('a210084',()=>{const F=ctx.frame(-62,252,0);
  swunD3_mass(F,0,0,22,18,2,3.6,swunD3_P.ivory,{mat:0})});
 yield
}

// ---- Sidewalks, connector paths & road-clear tree rows --------------------
function* swunD3_grounds(ctx){
 // Keep walks clear of swunRoads carriageways (v=62.7+-3.6, v=203+-3.6, u=13+-2.6).
 ctx.walk(-202,36,-202,58,3.6);ctx.walk(-202,67,-202,134,3.6);
 ctx.walk(-268,211,9,211,3.2,0xc9c1b2);ctx.walk(17,211,140,211,3.2,0xc9c1b2);
 ctx.walk(-55.5,67.2,-55.5,94.4,3.6);ctx.walk(-9.6,138.7,9.8,138.7,3.6);
 ctx.walk(-61,49,-61,58.4,5);
 ctx.walk(17.2,67.2,17.2,198.5,2.6);ctx.walk(17.2,104.5,24,104.5,4.2);ctx.walk(17.2,166.6,24,166.6,4.2);
 yield;
 // Ginkgo Avenue weaves restrained amber ginkgos among evergreens.
 for(const [v,segs] of [[56.6,[[-268,-80],[-42,4]]],[68.8,[[-268,-210],[-194,-76],[-46,4]]]])
  for(const [a,b] of segs){
   const n=Math.max(1,Math.round(Math.abs(b-a)/9));
   for(let i=0;i<=n;i++){
    const u=a+(b-a)*i/n+Math.cos(a*.21+i*12.81+v)*.25,z=v+Math.sin(v*.85-i*6.81)*.25;
    ctx.plant(u,z,12.4+Math.sin(i*2.3+v)*.9,i%3===1?3:(i%4===0?2:i%2))
   }
  }
 for(const v of [56.6,68.8])for(let i=0;i<14;i++){
  const u=22+9*i;
  if(Math.abs(u-81.7)<(v<60?14:25))continue;
  if(i===(v<60?3:11)){
   forestTree(...ctx.at(u,v),13.6,3,[0x635332,0x897232,0xa79246,0xb5a359]);
   model.swun.trees++
  }else ctx.plant(u,v,11.2+1.8*Math.cos(i*3.6+v),i%3===0?2:i%2)
 }
 // Jinxing Ave (evergreen), strictly outside lake rect (v>194) and road (v<199.4 / v>206.6).
 for(const [a,b] of [[-262,-206],[-194,-182],[-138,-110],[-98,-14],[-6,4],[22,74],[92,140]])ctx.row(a,196.6,b,196.6,9,12,1,.25);
 for(const [a,b] of [[-262,-246],[-220,-208],[-136,-114],[-90,-34],[-6,4],[22,140]])ctx.row(a,211.2,b,211.2,9,11.5,0,.25);
 // Dorm spine & lake outer perimeter (zero trees in u in [-102,-8], v in [83,194]).
 for(const [a,b] of [[38,52],[72,130]])ctx.row(-206,a,-206,b,9,11,0,.25);
 for(const [a,b,c,d] of [[-114,94,-114,124],[-114,154,-114,182],[-2,90,-2,130],[-2,148,-2,186],[-98,77,-64,77],[-46,77,-14,77]])ctx.row(a,b,c,d,8,9.5,0,.25);
 yield
}

function* swunD3SouthCentral(ctx){
 yield* swunD3_lake(ctx);
 yield* swunD3_mingde(ctx);
 yield* swunD3_huizhi(ctx);
 yield* swunD3_zhiyuan(ctx);
 yield* swunD3_bashan(ctx);
 const ranges=[['a210068',-238.6,13.7,46,32],['a210070',-238.5,45.5,33,10],['a210071',-235.7,84.0,49,10],['a210072',-170.0,101.6,58,38],
  ['a210073',-237.8,116.3,56,24],['a210074',-168.5,150.1,48,10],['a210075',-228.5,162.4,66,50],['a210076',-160.7,175.4,36,30]];
 for(const [i,r] of ranges.entries()){swunD3_dorm(ctx,...r,i);yield}
 yield* swunD3_canteens(ctx);
 yield* swunD3_clinic(ctx);
 yield* swunD3_support(ctx);
 yield* swunD3_grounds(ctx)
}
