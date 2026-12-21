// Shaped cut-outs beside Jirui 3rd Road. The two metre survey is the
// source for paving, ground contacts, ray tests and the retaining wall.
const CenturyWorks=(()=>{
 const south=-1762;
 const lots=[
  {x:-1014,X:-864,shallow:84,deep:154,level:-10.4,tag:'西',door:-988},
  {x:-822,X:-690,shallow:170,deep:240,level:-12.4,tag:'东',door:-798}
 ];
 function northEdge(q,x){
   return south-q.shallow-(q.deep-q.shallow)*(x-q.x)/(q.X-q.x)
 }
 // The eastern edge steps back from the boulevard around an unexcavated
 // service pocket. Its two corners carry the diagonal shoring fans.
 function at(x,z){
    if(z>=south||z<south-240||x< -1014||x>=-690)return null;
    const q=lots[+(x>=-822)];
    if(x>=q.X||x>=-704&&z>=-1902&&z<-1858)return null;
    return 2*floor(z/2)+1>=northEdge(q,2*floor(x/2)+1)?q:null
 }
 // -1 is a completely excavated tile, 0 is undisturbed pavement and
 // 1 asks for a smaller tile. Test cell centres to match at(), including
 // at diagonal and re-entrant edges. The largest tile is narrower than
 // the 42 m strip of intact ground separating the excavations.
 function overlap(x,z,s){
   if(x>=-690||x+s<=-1014||z>=south||z+s<=south-240)return 0;
   const q=lots[+(x+s> -822)];
   if(x>=q.X||z+s-1<northEdge(q,min(q.X,x+s)-1))return 0;
   if(x>=-704&&z>=-1902&&z+s<=-1858)return 0;
   if(x<q.x||x+s>q.X||z+s>south||z+1<northEdge(q,x+1))return 1;
   return x+s> -704&&z< -1858&&z+s> -1902?1:-1
 }
 function loop(q){
    const {x,X,shallow,deep}=q;
    const p=[[x,south-shallow],[X,south-deep]];
    if(q.tag==='东')p.push([X,-1902],[-704,-1902],[-704,-1858],[X,-1858]);
    return p.concat([[X,south],[x,south]])
 }
 function wall(q,A,Z,j){
   const [x,z]=A,[X,B]=Z,dx=X-x,dz=B-z,L=hypot(dx,dz),r=-atan2(dz,dx);
   const section=ceil(L/7.4),span=L/section,h=-q.level;
   const point=(u,v)=>[x+(dx*u-dz*v)/L,z+(dz*u+dx*v)/L];
   function put(type,u,y,v,w,height,d,c,t=48){
      const [a,b]=point(u,v),o=piece(null,type,a,y,b,w,height,d,c,t,0,r);
      if(dx&&dz){o.oriented=true;o.ow=w;o.od=d;o.oc=cos(r);o.os=sin(r)}
      return o
   }
   function trim(o,u,y,v,w,height,d,c,t=4){
      const [a,b]=point(u,v);form(o,a,y,b,w,height,d,c,t,r)
   }
   for(let i=0;i<section;i++){
      const u=span*(i+.5),concrete=(i+j)%4===1?0x90877b:0xa69984;
      const face=put('wall',u,-h/2,.55,span+.02,h+.04,1.18,concrete);
      for(const side of [-1,1])trim(face,u+side*span*.28,-h*.52,1.11,.66,h*.97,.46,0x746f68,48);
      const top=put('floor',u,.063,.21,span+.02,.25,2.64,0xcfc6af);
      trim(top,u,.196,.77,span,.038,.43,i%2?0x242729:0xf7b62b);
      for(const level of [-2.54,-6.62])put('wall',u,level,1.56,span+.025,.77,1.34,0x9c9e9e);
      const [a]=point(u,0);
      const opening=z===south&&B===south&&abs(a-q.door)<span*.5+2;
      if(opening)continue;
      const fence=put('wall',u,1.33,-2.12,span+.018,2.64,.18,i%4?0x226d73:0xe7e4d5,4);
      trim(fence,u,2.68,-2.12,span+.01,.15,.28,0xf1eee7);
      trim(fence,u,.258,-2.12,span,.511,.37,0x343c41);
      trim(fence,u-span*.49,1.34,-2.12,.13,2.75,.31,0xa5b5b0);
      if(i%4===1){
        trim(fence,u,1.45,-2.24,span*.74,1.16,.09,0xffffff,656);
        trim(fence,u,2.86,-2.12,.18,.22,.18,0xff832b,7)
      }
   }
 }
 // Landings are solid, individual steps. Both gates are at the street
 // level and the stair finishes within a normal step of the exposed soil.
 function stair(q){
   const x=q.door,N=q.level< -11?63:54,dh=-q.level/N;
   let z=south+1.56;
   for(let i=0;i<=N;i++){
      const t=i===0?3.2:i%9===0?1.76:.48,top=-i*dh;
      const o=piece(null,'floor',x,top-.153,z-t*.5,4.6,.306,t+.004,0xb99b65,48);
      form(o,x,top+.008,z-t+.064,4.56,.018,.113,i%2?0xffb520:0x49382b,4);
      for(const s of [-1,1]){
        const p=piece(null,'wall',x+s*2.25,top+.47,z-t*.5,.13,1.04,t+.01,0xe5a228,4);
        form(p,p.x,top+1.035,p.z,.19,.11,t+.03,0x293032,4);
        if(i%4===0&&i<N-3){
           const H=top-q.level;
           piece(null,'core',x+s*1.93,q.level+H*.5,z-t*.5,.402,H,.402,0x544639,4)
        }
      }
      z-=t
   }
   for(const s of [-1,1]){
      const a=x+3*s;
      const post=piece(null,'core',a,2.14,south+2.12,.66,4.28,.71,0x305c5f,4);
      form(post,a,4.36,south+2.12,.58,.17,.57,0xffcc77,7)
   }
   const arch=piece(null,'wall',x,3.91,south+2.12,6.88,.99,.68,0x13535f,4);
   form(arch,x,3.91,south+2.5,6.23,.93,.105,0xffffff,656)
 }
 function braces(q){
   const {x,X,level}=q,low=level+.15,steel=0x48585e;
   function tube(x,z,a,b,y,w){
     const L=hypot(a-x,b-z),A=-atan2(b-z,a-x);
     // Several shorter beams avoid oversized rotated bounds and collapse
     // independently. Their joint boxes are true oriented collision shapes.
     const n=ceil(L/13);
     for(let i=0;i<n;i++){
       const u=(i+.5)/n,cx=mix(x,a,u),cz=mix(z,b,u);
       const o=piece(null,'wall',cx,y,cz,L/n+.02,.82,w,i%3?0x986346:0xc27b46,4,0,A);
       o.oriented=true;o.ow=L/n+.02;o.od=w;o.oc=cos(A);o.os=sin(A);
       form(o,cx,y+.42,cz,L/n+.022,.09,w+.125,0xdf9455,4,A)
     }
   }
   for(const [a,z,s,c] of [[X,south,-1,-1],[X,south-q.deep,-1,1],[x,south-q.shallow,1,1]]){
      for(const d of [13,22,32,43]){
         const X1=a+s*d,Z1=c===1?northEdge(q,X1):z;
         for(const h of [-2.54,-6.62])tube(a+s*1.5,z+c*d,X1,Z1+c*1.6,h,.78)
      }
   }
   for(const m of [52,87]){
      const x1=x+m+.7,z0=northEdge(q,x1)+1.5;
      tube(x1,z0,x1,south-1.58,-2.54,1.01);
      const n=ceil((south-z0)/21);
      for(let j=1;j<n;j++){
         const z1=mix(z0,south,j/n);
         const post=piece(null,'core',x1,(low-2.4)*.5,z1,1.19,-2.4-low,1.19,steel,4);
         form(post,x1,low+.49,z1,2.47,1.39,2.47,0x95846d,48)
      }
   }
   if(q.tag==='东')for(const z of [-1902,-1858]){
      const s=z===-1902?1:-1;
      tube(x+87.7,z+s*1.13,-705.5,z+s*1.13,-2.54,1.04);
      for(const d of [12,20,30])tube(-704-d,z+s*1.13,-705.5,z+s*d,-2.54,.9)
   }
 }
 function equipment(q){
   const y=q.level,x=q.x+66,z=south-56;
   // Tracks, counterweight, tinted cab, articulated boom and a toothed
   // scoop. The cab and its hydraulic linkage travel with the same piece.
   for(const s of [-1,1]){
      const tread=piece(null,'crate',x,y+.64,z+s*1.52,6.23,1.28,1.06,0x333537,4);
      for(let j=-2;j<=2;j++)form(tread,x+j*1.19,y+.63,z+s*2.01,.81,.81,.23,0x737775,4,0,0,.78)
   }
   const cab=piece(null,'crate',x,y+2.17,z,5.31,1.81,3.79,0xea9e22,4);
   form(cab,x+.25,y+3.63,z+1.13,2.56,2.31,1.98,0x31454c,6);
   form(cab,x+.25,y+4.85,z+1.13,2.86,.19,2.22,0xffbd37,4);
   form(cab,x-2.68,y+2.58,z,.1,.59,3.42,0x1d292a,4);
   function ram(a,h,b,H,w,c){
      const L=hypot(b-a,H-h);form(cab,x+(a+b)/2,y+(h+H)/2,z-.73,L,w,w,c,4,0,0,atan2(H-h,b-a))
   }
   ram(.3,2.5,5.4,8.3,.87,0xf3a419);ram(5.2,8.25,8.91,7.61,.72,0xfbb52d);
   ram(8.41,8.09,10.37,1.18,.75,0xf5aa1e);ram(1.39,2.16,5.73,7.38,.224,0x565c5f);
   ram(4.57,8.09,8.7,8.61,.214,0xa57435);
   const scoop=piece(null,'crate',x+10.02,y+.78,z-.73,1.15,1.54,1.98,0x53473d,4);
   form(scoop,x+9.07,y+.24,z-.73,1.6,.25,1.95,0x483c36,4,0,0,-.17);
   for(let i=-2;i<=2;i++)form(scoop,x+8.14,y+.138,z-.73+i*.37,.74,.18,.226,0xb6a38e,4);
   for(let j=0;j<4;j++)for(let i=0;i<5;i++){
     const u=q.x+19+i*11,v=south-64-j*12;
     if(!at(u,v-5))continue;
     const pile=piece(null,'floor',u,y+.36,v,4.8,.72,4.8,0xa39c8c,48);
     form(pile,u,y+1.05,v,2.27,.79,2.26,0xb3ad9c,48);
     for(let s of [-1,1])for(let k of [-1,1])form(pile,u+.81*s,y+2.06,v+.81*k,.086,1.57,.091,0x7e422e,4)
   }
   for(let i=0;i<3;i++){
     const X=q.X-35-i*8,Z=south-49;
     const box=piece(null,'crate',X,y+1.55,Z,6.81,3.1,11.7,i===1?0x315f75:0xdad8ce,48);
     form(box,X,y+3.19,Z,7.14,.26,12.2,0x32769b,4);
     form(box,X-1.46,y+1.78,Z+5.94,2.54,1.57,.15,0x364450,6);
     form(box,X+1.52,y+1.31,Z+5.94,1.53,2.58,.15,0x364450,4)
   }
 }
 function spoil(q){
   const y=q.level;
   for(const [i,a] of (q.tag==='东'?[[14,132],[32,145],[62,161],[93,179],[114,187]]:[[110,72],[112,95],[129,84]]).entries()){
      const x=q.x+a[0],z=south-a[1],h=1.92+.73*(i%3),r=.13*sin(i*2);
      const p=piece(null,'crate',x,y+h*.37,z,11.41,h*.74,10.12,i%2?0x886549:0x996943,48,0,r);
      form(p,x-2.88,y+h*.58,z+.04,7.44,h*.67,9.11,0xb18457,48,r,.061,.196);
      form(p,x+1.77,y+h*.62,z,8.17,h*.77,8.78,0xb48962,48,r,-.072,-.182);
      form(p,x+.34,y+h*.4,z+4.91,8.16,h*.57,3.71,0xa17b59,48,r,.41)
   }
   for(let j=0;j<5;j++){
      const x=q.X-13,z=south-19-j*6;
      const p=piece(null,'crate',x,y+.58,z,2.63,1.16,4.55,0x735a3d,4);
      for(let i=-2;i<=2;i++)form(p,x+i*.507,y+1.19,z,.44,.436,5.29,0xa66e4e,4,0,0,.4);
      for(const s of [-1,1])form(p,x,y+1.41,z+s*1.75,2.61,.096,.203,0x445864,4)
   }
 }
 function build(){
   for(const q of lots){
     const p=loop(q);
     for(let i=0;i<p.length;i++)wall(q,p[i],p[(i+1)%p.length],i);
     stair(q);braces(q);equipment(q);spoil(q)
   }
 }
 return {lots,south,at,overlap,loop,build}
})();
