 // A room recipe describes the same solid objects to the feet, camera
 // and artist. Only a few storeys close to the eye ever get GPU buffers.
 const interiors=(()=>{
   const bins=new Map(),hot=new Set(),drawn=new Set(),all=[],fronts=[];
   const key=(x,z)=>Math.floor(x/32)*256+Math.floor(z/32);
   let site;
   function add(owner,x,z,w,d,a,y,h,title,recipe,range=8,stack=null){
     site=model;
     const c=cos(a),s=sin(a),rx=.5*(abs(c)*w+abs(s)*d),rz=.5*(abs(s)*w+abs(c)*d);
     const room={owner,x,z,w:w/2,d:d/2,c,s,a,rx,rz,y,h,title,recipe,range,stack};
     all.push(room);
     for(let i=Math.floor((x-rx-28)/32);i<=Math.floor((x+rx+28)/32);i++)
       for(let j=Math.floor((z-rz-28)/32);j<=Math.floor((z+rz+28)/32);j++){
         const k=i*256+j;
         if(!bins.has(k))bins.set(k,[]);
         bins.get(k).push(room)
       }
   }
   function decorate(owner,x,z,w,d,a,h,title,recipe,range=88){
     fronts.push({owner,x,z,w:w/2,d:d/2,a,c:cos(a),s:sin(a),y:0,h,title,recipe,range,outer:true})
   }
   function build(r,draw){
     const {x,z,y,c,s,a,recipe}=r;
     const point=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
     const bodies=[];
     function piece(u,v,w,d,l,h,color,m=0,turn=0){
       if(!draw)return;
       box(...point(u,v),w,d,y+l,y+h,color,m,a+turn)
     }
     function solid(u,v,w,d,l,h,color,m=0){
       if(draw)return piece(u,v,w,d,l,h,color,m);
       const [X,Z]=point(u,v);
       bodies.push({x:X,z:Z,w:w/2,d:d/2,c,t:s,base:y+l,top:y+h,
         rx:(abs(c)*w+abs(s)*d)*.5,rz:(abs(s)*w+abs(c)*d)*.5,parcel:r.owner.parcel})
     }
     function face(u,v,w,l,h,color,m=0,turn=0){
       if(draw)trim(...point(u,v),w,y+l,h-l,color,m,a+turn)
     }
     function label(t,u,v,w,l,h,color,turn=0){
       if(draw)sign(t,...labelPoint(u,v,l),w,h,color,a+turn)
     }
     function labelPoint(u,v,h){const [X,Z]=point(u,v);return [X,y+h,Z]}
     const before=model,buffer=target;
     try{
       if(draw){model=site;target=arrays()}
       recipe(solid,piece,face,label,draw);
       if(draw)return attach(target,r.title);
       return bodies
     }finally{model=before;target=buffer}
   }
   function bodies(r){
     const revision=r.owner.parcel?.cutRev||0;
     if(!r.boxes||r.boundsRev!==revision){
       r.boundsRev=revision;
       r.boxes=build(r,false);hot.add(r);
       if(hot.size>36){
         const first=hot.values().next().value;
         first.boxes=null;hot.delete(first)
       }
     }
     return r.boxes
   }
   function distance(r,x,z){
     const a=x-r.x,b=z-r.z;
     return max(abs(a*r.c+b*r.s)-r.w,abs(b*r.c-a*r.s)-r.d)
   }
   function contact(list,x,z,y,radius,h){
     const near=bins.get(key(x,z));
     if(!near&&radius<27)return list;
     let result;
     for(const r of radius<27?near:all){
       if(r.owner.parcel?.down||y+h<r.y-.05||y>r.y+r.h+.49||distance(r,x,z)>radius+.09)continue;
       for(const o of bodies(r))if(abs(x-o.x)<=o.rx+radius&&abs(z-o.z)<=o.rz+radius){
         (result??=list.slice()).push(o)
       }
     }
     return result||list
   }
   function ray(list,x,z,y,dx,dz,dy,limit){
     const X=x+limit*dx,Z=z+limit*dz,Y=y+limit*dy;
     const left=min(x,X),right=max(x,X),top=min(z,Z),end=max(z,Z);
     const nearby=right-left<26&&end-top<26?bins.get(key(x,z)):all;
     if(!nearby)return list;
     let result;
     for(const r of nearby){
       if(r.owner.parcel?.down||min(y,Y)>r.y+r.h||max(y,Y)<r.y-.04||
          r.x+r.rx<left||r.x-r.rx>right||r.z+r.rz<top||r.z-r.rz>end||
          abs((x-r.x)*dz-(z-r.z)*dx)>r.rx*abs(dz)+r.rz*abs(dx))continue;
       for(const o of bodies(r))if(o.x+o.rx>=left&&o.x-o.rx<=right&&o.z+o.rz>=top&&o.z-o.rz<=end){
         (result??=list.slice()).push(o)
       }
     }
     return result||list
   }
   function drop(r){
     scene.remove(r.mesh);r.mesh.geometry.dispose();r.mesh=null;drawn.delete(r)
   }
   function show(X,Z,y){
     if(!site||!material)return;
     const u=X-site.x,v=Z-site.z,x=u*site.c+v*site.t,z=v*site.c-u*site.t;
     const near=bins.get(key(x,z)),queue=[];
     if(!near&&!drawn.size&&(abs(x)>970||z>360||z< -1550))return;
     for(const r of drawn){
       const d=distance(r,x,z),dy=max(r.y-y,y-r.y-r.h);
       if(r.owner.parcel?.down||r.meshRev!==(r.owner.parcel?.cutRev||0)||d>r.range+(r.outer?22:4)||dy>(r.outer?60:4.8))drop(r);
       else r.mesh.visible=d<=r.range+1&&dy<=(r.outer?46:2.4)
     }
     // Keep both flights lit on a shared landing. Approach light depends
     // on signed distance, also when walking backwards or teleporting.
     let room=null,gain=0;
     for(const r of near||[]){
       if(r.owner.parcel?.down)continue;
       const d=distance(r,x,z),dy=max(0,r.y-y,y-r.y-r.h);
       const edge=min(r.range-.25,r.h>6?13:4.8);
       if(d<edge&&dy<2){
         const blend=min(1,(edge-d)/(edge+.42),1-dy*.5);
         if(blend>gain){gain=blend;room=r}
       }
       if(!r.mesh&&d<=r.range&&dy<=2.4)queue.push([max(0,d)+dy*9,r])
     }
     const {classCenter,classAxis,roomBlend}=material.uniforms;
     if(room&&classCenter&&classAxis&&roomBlend){
       const r=room,centre=classCenter.value,axis=classAxis.value;
       centre[0]=site.x+site.c*r.x-site.t*r.z;centre[1]=site.z+site.t*r.x+site.c*r.z;
       centre[2]=r.stack?.base??r.y;centre[3]=r.h;
       axis[0]=site.c*r.c-site.t*r.s;axis[1]=site.t*r.c+site.c*r.s;axis[2]=r.w;axis[3]=r.d;
       roomBlend.value[0]=gain*gain*(3-2*gain);
       roomBlend.value[1]=r.stack?.levels??1
     }
     if(y<87)for(const r of fronts){
       if(r.mesh||r.owner.parcel?.down)continue;
       const d=distance(r,x,z);
       if(d<=r.range&&y-r.h<46)queue.push([1+max(0,d),r])
     }
     // Generate the occupied floor immediately, then bring the neighbours
     // into view one batch per frame, including the next stair landing.
     queue.sort((a,b)=>a[0]-b[0]);
     for(const [score,r] of queue){
       r.meshRev=r.owner.parcel?.cutRev||0;
       r.mesh=build(r,true);
       if(r.mesh){r.mesh.visible=true;drawn.add(r)}
       if(score>.2)break
     }
   }
   return {add,decorate,contact,ray,show,all,drawn,fronts}
 })();
 // Common axes for oriented courtyards, stairs and dormitories.
 function campusFrame(x,z,a){
   const c=cos(a),s=sin(a),pos=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
   const wall=(u,v,w,d,l,h,col,m=0)=>block(...pos(u,v),w,d,l,h,col,m,a);
   const bar=(u,v,w,d,l,h,col,m=0)=>box(...pos(u,v),w,d,l,h,col,m,a);
   const face=(u,v,w,l,h,col,m=0,r=0)=>trim(...pos(u,v),w,l,h-l,col,m,a+r);
   const label=(t,u,v,w,y,h,col,r=0)=>{
     const [X,Z]=pos(u,v);sign(t,X,y,Z,w,h,col,a+r)
   };
   return {pos,wall,bar,face,label}
 }