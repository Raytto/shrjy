// Release short layers matching the removed surface. An entire mined
// column must never become one green spear. Flat beds use the same real
// bevelled cuts as concrete. Sloped cells retain their two source planes.
const Soil=(()=>{
 const pos=[],normal=[],uv=[],g=new T.BufferGeometry();
 const vertices=[V(),V(1,0,0),V(0,1,0),V(0,0,1)];
 for(const [a,b,c] of [[0,2,1],[0,3,2],[0,1,3],[1,2,3]]){
   const p=vertices[a],q=vertices[b],r=vertices[c];
   const n=q.clone().sub(p).cross(r.clone().sub(p)).normalize();
   for(const v of [p,q,r]){pos.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);uv.push(v.x,v.y)}
 }
 for(const [k,d,n] of [['position',pos,3],['normal',normal,3],['uv',uv,2]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(d),n));
 const B={soil:true,g};
 const bed={g:cube};
 function emit(p,r,amp,quiet){
   let count=0,total=0,site=null;
   const limit=quiet?18:72,near=!PropDebris.far(p.x,p.z),queue=[];
   function send(x,z,size,top,low,grass,road,job=null){
     if(!near)return;
     // Reservoir sample across a large impact instead of selecting the
     // first strip visited by the terrain scanner.
     const slot=total<limit?total:floor(rnd()*(total+1));
     total++;
     if(slot>=limit)return;
     const sod=grass&&!road&&top.some(v=>v>-.5&&v<78);
     queue[slot]={x,z,size,top,low,sod,road,job}
   }
   function fragment(row,sections){
     const o={type:'rock',fracture:'stone',draw:[row]},e=row.m.elements;
     const j=site||RubbleNet.looseSite({type:'soil',x:e[12],y:e[13],z:e[14],vol:SourceCut.volume(row)},p,r);
     SourceCut.row(o,row,p,amp*.82,false,false,false,sections,b=>{
       b.earth=true;if(j)b.workSite=j;
       // Flat courses break into four pieces each. On loose ground their
       // overlapping faces would all settle at exactly the same height.
       // Stagger compaction by a few millimetres without consuming RNG.
       if(row.B===bed)b.soilInset=.003*((count*5)%17);
       count++
     })
   }
   function tetra(P,Q,R,S,color,id){
     if(count>=limit)return;
     const a=Q.clone().sub(P),b=R.clone().sub(P),c=S.clone().sub(P),volume=V().crossVectors(a,b).dot(c);
     if(abs(volume)<.004)return;
     const m=(volume>0?M().makeBasis(a,b,c):M().makeBasis(b,a,c)).setPosition(P);
     fragment({B,m,t:id,c:color},SourceCut.topology(g,-1,false,false))
   }
   function sloped(a,b,c,u,v,w,tone,tex,level=0){
     if(count>=limit)return;
     // Split longest paired edge. Interpolate both faces at exactly
     // the same XZ location so neighbouring shards share a seam.
     const A=max(a.distanceToSquared(b),u.distanceToSquared(v)),
       B=max(b.distanceToSquared(c),v.distanceToSquared(w)),
       C=max(c.distanceToSquared(a),w.distanceToSquared(u));
     if(max(A,B,C)>2.41&&level<10){
       if(B>=A&&B>=C)[a,b,c,u,v,w]=[b,c,a,v,w,u];
       else if(C>=A)[a,b,c,u,v,w]=[c,a,b,w,u,v];
       const m=a.clone().lerp(b,.5),n=u.clone().lerp(v,.5);
       sloped(a,m,c,u,n,w,tone,tex,level+1);
       sloped(m,b,c,n,v,w,tone,tex,level+1);return
     }
     tetra(a,b,c,u,tone,tex);
     tetra(u,b,c,v,0x997761,48);
     tetra(u,v,c,w,0x866e59,48)
   }
   function layer(q,i){
     site=q.job;
     const {x,z,size,top,low,road,sod}=q;
     const depths=top.map((h,k)=>max(0,h-low[k]));
     const maxDepth=max(...depths),n=ceil(maxDepth/.69);
     if(i>=n||maxDepth<.012)return false;
     const turf=!i&&sod,tone=turf?0x71904a:road&&!i?0x595e63:i?0x866f5b:0x9e886c;
     const tex=turf?52:road&&!i?-9:48;
     if(size<=2.01&&top.every(y=>y===top[0])&&low.every(y=>y===low[0])){
       const h=maxDepth/n;
       const m=trs(M(),x+size*.5,top[0]-(i+.5)*h,z+size*.5,size,h,size);
       fragment({B:bed,m,t:tex,c:tone},SourceCut.courses(2,2,true))
     }else{
       const xyz=(k,s)=>V(x+(k>=2?size:0),top[k]-depths[k]*(i+s)/n,z+(k===1||k===2?size:0));
       for(const [a,b,c] of [[0,1,2],[0,2,3]])
         sloped(xyz(a,0),xyz(b,0),xyz(c,0),xyz(a,1),xyz(b,1),xyz(c,1),tone,tex)
     }
     return i+1<n
   }
   send.flush=()=>{
     for(let i=queue.length-1;i>0;i--){
       const j=floor(rnd()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]]
     }
     let more=true;
     for(let i=0;more&&count<limit;i++){
       more=false;
       for(const q of queue){
         if(count>=limit-3)break;
         if(layer(q,i))more=true
       }
     }
   };
   return send
 }
 return {emit}
})();
