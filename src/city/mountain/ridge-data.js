// No scene, DOM, gameplay RNG or online state crosses this boundary. The
// worker and the time-sliced fallback use exactly the same sampler.
function ridgeData({horizonWest,horizonEast,horizonTop,north,seaStart}){
 const {sin,cos,floor,ceil,abs,max,min}=Math,TAU=2*Math.PI,HPI=.5*Math.PI;
 const clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
 const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 function hash(i,j){
    let n=Math.imul(i,1597334677)^Math.imul(j,3812015801);
    n=Math.imul(n^n>>>15,2246822519);return ((n^n>>>13)>>>0)/4294967296
 }
 function noise(x,z){
    const i=floor(x),j=floor(z),p=smooth(0,1,x-i),q=smooth(0,1,z-j);
    return mix(mix(hash(i,j),hash(i+1,j),p),mix(hash(i,j+1),hash(i+1,j+1),p),q)
 }
 const ridged=(x,z)=>1-abs(2*noise(x,z)-1);
 // Match the three returns at the corners using one world-space field.
 // Old snowy Xiling and the inland racing massif have independent physics.
 function foldHeight(x,z,d){
   const u=noise((x+z*.37)/870,(z-x*.24)/960);
   const r=ridged(x*.0027+u*.66,z*.0031-u*.31);
   const a=noise(x*.011,z*.009);
   const t=smooth(0,345+145*u,d);
   const h=(35+76*u+48*r+22*a+43*smooth(650,2980,d))*(.84+.16*sin(.0038*d+u*2.1));
   return mix(t*h,-14,smooth(seaStart-430,seaStart+14,z))
 }
 // Count the contours first. A long row used to grow and copy both arrays
 // in one tick. Keep double precision until the forest roots are sampled.
 function* grid(side){
    const rows=[],across=side===2,east=side===1,end=seaStart+64;
    const columns=ceil((horizonEast-horizonWest)/61);
    let points=0,faces=0;
    function row(d,step){
       const fine=across?columns:ceil((end-(north-d))/step);
       const extra=across?0:ceil((north-horizonTop)/max(42,step*2)),n=fine+extra;
       if(rows.length)faces+=rows.at(-1).n+n;
       rows.push({d,fine,extra,n,base:points});points+=n+1
    }
    row(0,16);row(10,19);row(24,23);
    for(let d=42;d<410;d+=26)row(d,32);
    for(let d=448;d<1500;d+=68)row(d,67);
    for(let d=1600;d<=5800;d+=140)row(d,127);
    const P=new Float64Array(points*3);
    yield;
    const I=points>=65535?new Uint32Array(faces*3):new Uint16Array(faces*3);
    let cursor=0,prev=null;
    function tri(a,b,c){
       I[cursor++]=a;I[cursor++]=east?c:b;I[cursor++]=east?b:c
    }
    for(const curr of rows){
       const {d,fine,extra,base}=curr,a=north-d;
       for(let j=-extra;j<=fine;j++){
          const k=base+j+extra;
          const x=across?mix(horizonWest-d,horizonEast+d,j/fine):east?horizonEast+d:horizonWest-d;
          const z=across?horizonTop-d:j<0?a+j*(north-horizonTop)/extra:mix(a,end,j/fine);
          P[k*3]=x;P[k*3+1]=foldHeight(x,z,d);P[k*3+2]=z;
          if(across&&prev&&j){
             tri(k-fine-2,k-fine-1,k);tri(k-fine-2,k,k-1)
          }
          if((k&63)===63)yield
       }
       if(prev&&!across){
          let i=0,j=0;
          const A=prev.base,B=base;
          while(i<prev.n||j<curr.n){
             // The north apron has a lower sampling density. Join equal
             // world latitudes instead of stretching triangles by row index.
             if(j===curr.n||i<prev.n&&P[3*(A+i+1)+2]<P[3*(B+j+1)+2]){
                tri(A+i,B+j,A+i+1);i++
             }else{
                tri(A+i,B+j,B+j+1);j++
             }
             if(((i+j)&255)===0)yield
          }
       }
       prev=curr
    }
    return {P,I}
 }
 function* wood(P,I,toEast){
    const limit=seaStart;
    const H=limit-horizonTop,rows=new Array(H);
    let count=0;
    for(let k=0;k<I.length;k+=3){
       if(k%384===0)yield;
       const i=I[k]*3,j=I[k+1]*3,l=I[k+2]*3;
       const x=P[i],y=P[i+1],z=P[i+2];
       const beyond=toEast?x-horizonEast:horizonWest-x;
       if(beyond>401)break;
       if(z<horizonTop+14||z>limit-38||beyond<14||y<11)continue;
       const u=P[j]-x,v=P[j+1]-y,w=P[j+2]-z;
       const a=P[l]-x,b=P[l+1]-y,c=P[l+2]-z,area=abs(u*c-w*a)*.5;
       if(area<23||abs(v)+abs(b)>25)continue;
       const cluster=noise(.0083*x-.0039*z,z*.0074+1.356);
       const wet=clamp((cluster-.147)*1.53)*smooth(4,26,y);
       const density=z<north?.00062:toEast?.0031:.0094;
       let n=floor(min(5,area*wet*density)+hash(k,13));
       while(n--){
          let A=hash(k+17,n+3),B=hash(k+8,n+15);
          if(A+B>1){A=1-A;B=1-B}
          const X=x+A*u+B*a,Y=y+A*v+B*b,Z=z+A*w+B*c;
          if((toEast?X<horizonEast+8:X>horizonWest-8)||Y<7||Z<horizonTop||Z>=limit)continue;
          const mood=hash(k+n,188),height=5.162+(3.1+4.68*wet)*hash(n+2,k+1);
          // Visibility uses metre-deep strips. Keep the few roots in each
          // strip ordered on insertion, including ties from adjacent faces.
          const row=floor(Z)-horizonTop;
          const tree={x:X,y:Y-.17,z:Z,h:height,m:mood,next:null};
          let prev=null,next=rows[row];
          while(next&&next.z<=Z){prev=next;next=next.next}
          tree.next=next;
          if(prev)prev.next=tree;else rows[row]=tree;
          count++
       }
    }
    const firstTree=new Uint32Array(H+2);
    // One ten-vertex pair of crowns per tree. Allocate its transferable
    // buffers once so the last slice never repacks millions of values.
    const n=count*10;
    yield;
    const p=new Float32Array(n*3);
    yield;
    const q=new Float32Array(n*4);
    yield;
    const e=n>=65535?new Uint32Array(count*24):new Uint16Array(count*24);
    let v=0,f=0;
    function vertex(x,y,z,u,w,b,c){
       p[v*3]=x;p[v*3+1]=y;p[v*3+2]=z;
       q[v*4]=u;q[v*4+1]=w;q[v*4+2]=b;q[v*4+3]=c;v++
    }
    for(let row=0;row<rows.length;row++)for(let tree=rows[row];tree;tree=tree.next){
       const {x,y,z,h,m}=tree;
       if(v%640===0)yield;
       firstTree[row+1]++;
       const R=h*(.255+.079*m),a=z+x+m*TAU;
       for(let j=0;j<2;j++){
          const base=v,r=j?R*.78:R;
          for(let k=0;k<4;k++){
             const t=a+k*HPI+.34*j;
             vertex(x,y,z,sin(t)*r,h*(j?.321:-.104),cos(t)*r,.072+.48*m+.113*j+.047*cos(t))
          }
          vertex(x,y,z,0,h*(j?1:.619),0,.636+.291*m+.073*j);
          for(let k=0;k<4;k++){e[f++]=base+k;e[f++]=base+4;e[f++]=base+(k+1)%4}
       }
    }
    for(let i=1;i<firstTree.length;i++){
       firstTree[i]+=firstTree[i-1];
       if((i&1023)===0)yield
    }
    return {firstTree,trees:p,fronds:q,branches:e}
 }
 // Indexed, area-weighted vertex normals. Accumulate in float32 in the
 // original triangle order, then normalize once per vertex.
 function* normals(p,i){
    const n=new Float32Array(p.length);
    for(let j=0;j<i.length;j+=3){
       if(j%1536===0)yield;
       const a=3*i[j],b=3*i[j+1],c=3*i[j+2];
       const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2],
             u=p[a]-p[b],v=p[a+1]-p[b+1],w=p[a+2]-p[b+2];
       const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u;
       for(let k=j;k<j+3;k++){const o=i[k]*3;n[o]+=X;n[o+1]+=Y;n[o+2]+=Z}
    }
    for(let j=0;j<n.length;j+=3){
       if(j%3072===0)yield;
       const x=n[j],y=n[j+1],z=n[j+2],k=1/(Math.sqrt(x*x+y*y+z*z)||1);
       n[j]=x*k;n[j+1]=y*k;n[j+2]=z*k
    }
    return n
 }
 function* collect(side){
    const {P,I:index}=yield* grid(side);
    const position=new Float32Array(P.length);
    for(let i=0;i<P.length;i+=4096){
       position.set(P.subarray(i,i+4096),i);
       yield
    }
    const normal=yield* normals(position,index);
    const grove=side===2?null:yield* wood(P,index,side===1);
    return {position,index,normal,...grove}
 }
 return {collect,smooth,hash}
}
