// Global Centre circuit. The same sampled line drives both racing and destructible road surfaces.
const GlobalTrack=(()=>{
 const W=8,base=.24,rows=[],segments=[],nodes=[
  [-875,-3110],[-888,-3151],[-886,-3212],[-880,-3270],[-883,-3436],[-831,-3436],[-831,-3340],[-786,-3340],
  [-786,-3434],[-733,-3434],[-733,-3326],[-768,-3292],[-768,-3215],[-763.8,-3174],[-768,-3127],[-734,-3073],
  [-738,-3034],[-809,-2976],[-860,-2934],[-851,-2896],[-782,-2894],[-739,-2921],[-809,-2976],[-875,-3019]
 ];
 let length=0,crossing=0;
 const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
 function add(x,z){
   const p=rows[rows.length-1],l=p?Math.hypot(x-p.x,z-p.z):0;
   if(p&&l<1e-5)return;
   length+=l;rows.push({x,z,s:length})
 }
 function line(x,z){
   const p=rows[rows.length-1],n=Math.ceil(Math.hypot(x-p.x,z-p.z)/3.65);
   for(let i=1;i<=n;i++)add(p.x+(x-p.x)*i/n,p.z+(z-p.z)*i/n)
 }
 function profile(d){
   const t=Math.max(0,Math.min(1,(78-Math.abs(d))/64));return t*t*(3-2*t)
 }
 function route(){
   add(-875,-3040);
   for(let i=0,n=nodes.length;i<n;i++){
     const [x,z]=nodes[i],[u,v]=nodes[(i+n-1)%n],[p,q]=nodes[(i+1)%n];
     const a=Math.atan2(x-u,v-z),b=Math.atan2(p-x,z-q),turn=delta(a,b),t=Math.tan(Math.abs(turn)*.5);
     if(t<.01){line(x,z);if(i===17)crossing=length;continue}
     const reach=Math.min(.49*Math.hypot(x-u,z-v),.49*Math.hypot(p-x,q-z),(i===n-1?28:38)*t);
     const r=reach/t*Math.sign(turn),X=x-reach*Math.sin(a),Z=z+reach*Math.cos(a),m=Math.ceil(Math.abs(turn*r)/2.8);
     line(X,Z);
     for(let j=1;j<=m;j++){
       const h=a+turn*j/m;
       add(X+r*(Math.cos(a)-Math.cos(h)),Z+r*(Math.sin(a)-Math.sin(h)))
     }
     if(i===17)crossing=length
   }
   line(-875,-3040);
   for(let i=0;i<rows.length;i++){
     const p=rows[i],u=rows[i?i-1:rows.length-2],v=rows[i+1]||rows[1];
     p.y=base+6.45*Math.max(profile(p.z+3270),profile(p.s-crossing));
     const a=Math.atan2(p.x-u.x,u.z-p.z);
     p.a=a+.5*delta(a,Math.atan2(v.x-p.x,p.z-v.z));
     if(i){
       const l=p.s-u.s,c=(p.x-u.x)/l,h=(p.z-u.z)/l;
       segments.push({p:u,q:p,l,c,h,da:delta(u.a,p.a)})
     }
   }
 }
 route();
 function point(k,t){
   const {p,q,l,da}=k;
   return {s:p.s+l*t,x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t,z:p.z+(q.z-p.z)*t,a:p.a+da*t,w:W}
 }
 function at(s){
   s=(s%length+length)%length;
   let i=0,j=segments.length;
   while(j-i>1){const m=(i+j)>>1;if(segments[m].p.s<=s)i=m;else j=m}
   const k=segments[i];return point(k,(s-k.p.s)/k.l)
 }
 function near(x,y,z){
   let best=Infinity,index=0,u=0;
   for(let i=0;i<segments.length;i++){
     const k=segments[i],p=k.p,X=x-p.x,Z=z-p.z;
     if(X*X+Z*Z>2*best+32)continue;
     const v=Math.max(0,Math.min(k.l,X*k.c+Z*k.h)),r=X-v*k.c,t=Z-v*k.h,f=v/k.l,H=y-p.y-(k.q.y-p.y)*f;
     const e=r*r+t*t+2.2*H*H;
     if(e<best){best=e;index=i;u=f}
   }
   const p=point(segments[index],u);
   p.d=(x-p.x)*Math.cos(p.a)+(z-p.z)*Math.sin(p.a);
   if(p.s>=length)p.s=0;
   return p
 }
 const red=0xe73736,white=0xf5f6ed,blue=0x143354,teal=0x20d9ce,steel=0x82909b,dark=0x232c39;
 // Reserve the same footprint at placement and at track construction, so
 // clearing a verge never leaves a service marker on a missing prop.
 function reserved(x,z,w,d,y=.6){
   if(x< -910||x> -714||z< -3460||z> -2870)return false;
   if((x< -865&&x> -908&&z> -3036&&z< -2985)||(x> -868&&x< -844&&z> -3090&&z< -3041))return true;
   const p=near(x,y,z);
   return Math.hypot(x-p.x,z-p.z)<11+.5*Math.hypot(d,w)
 }
 function clear(){
   for(const o of parts){
     if(o.dead||o.type==='pave'||o.deck||o.b)continue;
     if(o.w>28||o.d>28||o.y+o.h*.5<.16||o.y-o.h*.5>11)continue;
     if(reserved(o.x,o.z,o.w,o.d,o.y))setHidden(o)
   }
 }
 function edge(k,v,y,h,b,col,solid=false,parent=null){
   const {p,q}=k,x=p.x+v*Math.cos(p.a),z=p.z+v*Math.sin(p.a),
     dx=q.x+v*Math.cos(q.a)-x,dz=q.z+v*Math.sin(q.a)-z,dy=q.y-p.y,
     l=Math.hypot(dx,dz),a=-Math.atan2(dz,dx),X=x+dx*.5,Z=z+dz*.5,Y=p.y+dy*.5+y;
   if(solid){
     parent=anchor(null,'guardrail',X,Y,Z,Math.abs(dx)+b,h+Math.abs(dy),Math.abs(dz)+b,col);
     parent.feature=parent.raceRail=parent.lowSolid=true;parent.roadPiece='rail';parent.fracture='metal';
     roadProfile(parent,dx/l,dz/l,l+.04,b,h,dy/l)
   }
   form(parent,X,Y,Z,Math.hypot(l,dy)+.05,h,b,col,col===teal?7:0,a,0,Math.atan2(dy,l));
   return parent
 }
 function road(k,i){
   const {p,q,c,h,l,da}=k,x=(p.x+q.x)*.5,y=(p.y+q.y)*.5,z=(p.z+q.z)*.5,grade=(q.y-p.y)/l;
   const ext=.05+W*Math.tan(Math.abs(da)*.65),span=l+2*ext,d=.32;
   const o=anchor(null,'bridge',x,y-d*.5,z,Math.abs(c)*span+Math.abs(h)*2*W,d+Math.abs(grade)*span,Math.abs(h)*span+Math.abs(c)*2*W,0x434953);
   o.top=y;o.deck=true;o.via='globalCircuit';roadProfile(o,c,h,span,2*W,d,grade);
   form(o,x,y-d*.5,z,span*Math.hypot(1,grade),d,2*W,0x959eab,1,-Math.atan2(h,c),0,Math.atan(grade),span*.21,3.36);
   indexDeck({x,y,z,co:c,si:h,half:l*.5,width:2*W,grade,below:false,ext,panels:[o]});
   const open=x< -852&&z> -3034&&z< -2983;
   for(const side of [-1,1]){
     if(side<0&&open)continue;
     edge(k,side*6.95,.019,.024,.15,white,false,o);
     edge(k,side*7.55,.03,.07,.85,i%2?white:red,false,o);
     const rail=edge(k,side*8.23,.53,1.02,.38,blue,true);
     edge(k,side*8.23,1.06,.11,.42,teal,false,rail);
     if(Math.abs(da)>.052&&da*side<0&&i%3===1){
       const yaw=-Math.atan2(h,c)-side*.26,X=x-side*h*8.38,Z=z+side*c*8.38;
       form(rail,X,y+1.69,Z,2.54,1.3,.15,blue,0,yaw);
       for(let j=-1;j<=1;j++)for(const k of [-1,1])
         form(rail,X+j*.74*cos(yaw),y+1.69+k*.257,Z-j*.74*sin(yaw),.77,.215,.193,0xffdb55,7,yaw,0,-k*.86)
     }
     if(y>2.1&&i%4===0&&Math.abs(z+3270)>19&&Math.abs(p.s-crossing)>18)
       piece(null,'pillar',x-side*h*5.75,(y-.25)*.5,z+side*c*5.75,1.07,y-.25,1.07,steel,0)
   }
 }
 function paddock(){
   const slab=piece(null,'bridge',-890,.045,-3010,32,.225,46,0xb4bdcb,1,0,0,6,9);
   slab.top=.1575;slab.deck=true;slab.via='globalCircuit';
   indexDeck({x:-890,y:slab.top,z:-3010,co:0,si:-1,half:23,width:32,grade:0,below:false,ext:0,panels:[slab]});
   for(let i=0;i<5;i++)form(slab,-904+4*i,.174,-3009,.14,.025,6.7,white);
   form(slab,-896,.174,-3012.3,16,.025,.14,white);
   for(let i=0;i<4;i++)form(slab,-902+4*i,.177,-3011.8,1.8,.032,.48,teal);
   for(let i=0;i<3;i++)for(const side of [-1,1]){
     const a=.8,X=-896+i*3,Z=-3018-i*2.9,yaw=a+side*.82;
     form(slab,X-side*.64*cos(a),.179,Z-side*.64*sin(a),1.91,.032,.26,white,0,-yaw)
   }
   const z=-3040,x=-875;
   for(const side of [-1,1]){
     const a=piece(null,'pillar',x+side*8.95,3.4,z,.95,6.8,1.2,blue);
     form(a,x+side*8.95,3.25,z,.49,6.5,1.27,teal)
   }
   const sign=piece(null,'sign',x,6.18,z,19,1.85,1.26,dark);
   form(sign,x,7.14,z,19.5,.19,1.43,teal,7);
   form(sign,x,5.0,z+.68,4.86,.62,.26,dark);
   for(let i=-2;i<=2;i++)form(sign,x+.9*i,5,z+.835,.44,.39,.13,0x4dffe7,7);
   for(let j=0;j<3;j++)for(let i=0;i<32;i++){
     if((i+j)%2===0)form(sign,x+(i-15.5)*.56,5.62+j*.55,z,.56,.55,1.3,white);
     form(slab,x+(i-15.5)*.425,base+.03,z+(j-1)*.425,.425,.038,.425,(i+j)%2?white:dark)
   }
   for(let j=0;j<2;j++)for(let i=0;i<4;i++){
     const X=x-4.5+3*i,Z=z+5+j*8+(i%2)*2;
     form(slab,X,base+.027,Z,2.55,.038,.14,white);
     for(const s of [-1,1])form(slab,X+s*1.2,base+.027,Z+.55,.14,.038,1.15,white)
   }
   for(let j=0;j<3;j++){
     const X=-863+j*2.1,H=1.18+j*1.04,a=piece(null,'stand',X,H*.5,-3067,2.13,H,35,steel);
     for(let i=0;i<31;i++){
       const Z=-3083+i*1.05;
       form(a,X,H+.27,Z,.9,.48,.82,i%5<2?teal:blue);
       if((i*3+j)%5===0)continue;
       form(a,X-.1,H+.83,Z,.48,.75,.51,[red,white,blue,teal,0xf6bd35][(i+j*3)%5]);
       form(a,X-.14,H+1.38,Z,.34,.38,.35,0xefbc96)
     }
   }
   for(let i=0;i<5;i++)piece(null,'pillar',-857,3.25,-3084+i*8.6,.24,6.5,.24,blue);
   const roof=piece(null,'roof',-860.5,6.56,-3067,8.4,.28,36.5,white);
   form(roof,-864.7,6.53,-3067,.23,.53,36.58,teal);
   for(let i=0;i<8;i++){
     const z=-3055-i*7.2,p=piece(null,'pole',-886,3.67,z,.13,7.34,.13,steel);
     form(p,-886,6.52,z+1.44,.07,1.58,2.86,[red,teal,blue,white][i%4]);
     form(p,-886,6.5,z+.68,.1,1.59,.22,white)
   }
 }
 function build(){clear();segments.forEach(road);paddock()}
 return {build,at,near,reserved,get length(){return length}}
})();