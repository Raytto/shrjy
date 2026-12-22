 // Painted grounds raise the visible surface above the terrain. Keep this
 // separate from collision and read only the permanent, world-space mesh.
 const pavingHeight=(()=>{
   const cells=new Map(),support=new Map(),key=(x,z)=>x*65536+z;
   let left=Infinity,right=-Infinity,north=Infinity,south=-Infinity;
   function index(site){
     if(!site.school&&!site.paved)return;
     support.clear();
     const {v,i,c}=site.base,changed=new Set();
     for(let k=0;k<i.length;k+=3){
       const j=i[k],a=3*j,y=v[a+1];
       if(y<.0299||y>.1511)continue;
       const b=3*i[k+1],d=3*i[k+2];
       if(v[b+1]!==y||v[d+1]!==y)continue;
       // Pavers above the paths belong to buildings and stairs. The
       // infield uses grass in its middle and plain semicircular ends.
       const m=c[4*j+3];
       if(m===paver){if(y>.10)continue}
       else if(m===grass){if(Math.abs(y-.114)>.0001)continue}
       else if(m!==0||y<.08)continue;
       const x=v[a],z=v[a+2],ux=v[b]-x,uz=v[b+2]-z,vx=v[d]-x,vz=v[d+2]-z;
       const area=uz*vx-ux*vz;
       // Require an upward face at least 1.2 m across its narrowest
       // altitude. This retains the tighter bends at Shuhua, but drops
       // thin borders, lane markings and the bases of small fixtures.
       if(area<=0||area*area<1.44*Math.max(ux*ux+uz*uz,vx*vx+vz*vz,(ux-vx)**2+(uz-vz)**2))continue;
       const x0=Math.min(x,v[b],v[d]),x1=Math.max(x,v[b],v[d]);
       const z0=Math.min(z,v[b+2],v[d+2]),z1=Math.max(z,v[b+2],v[d+2]);
       left=Math.min(left,x0);right=Math.max(right,x1);
       north=Math.min(north,z0);south=Math.max(south,z1);
       const face={x,z,ux,uz,vx,vz,area,y};
       for(let X=Math.floor(x0/16);X<=Math.floor(x1/16);X++){
         for(let Z=Math.floor(z0/16);Z<=Math.floor(z1/16);Z++){
           const id=key(X,Z);
           let row=cells.get(id);
           if(!row)cells.set(id,row=[]);
           row.push(face);changed.add(row)
         }
       }
     }
     // Overlaid paths, courts and the sprint straight cover the base.
     for(const row of changed)row.sort((a,b)=>b.y-a.y)
   }
   function at(x,z){
     if(x<left||x>right||z<north||z>south)return 0;
     const row=cells.get(key(Math.floor(x/16),Math.floor(z/16)));
     if(!row)return 0;
     for(const f of row){
       const dx=x-f.x,dz=z-f.z,a=f.uz*dx-f.ux*dz,b=f.vx*dz-f.vz*dx;
       if(a>=0&&b>=0&&a+b<=f.area)return f.y
     }
     return 0
   }
   // A decal can span a pavement joint. Interpolate a conservative surface
   // over metre cells instead of switching its entire depth at the centre.
   // The upper two clearances include the running and court lines.
   function sample(x,z){
     const id=key(x,z),stored=support.get(id);
     if(stored!==undefined)return stored;
     let top=0;
     for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)top=Math.max(top,at(x+i,z+j));
     // Don't let the next court pull a courtyard shadow up to axle
     // height. Cap each node relative to the same surface as the car.
     const y=Math.min(at(x,z)+.046,top>.10?top+.046:top?top+.012:0);
     support.set(id,y);
     return y
   }
   function decal(x,z){
     if(x<left-2||x>right+2||z<north-2||z>south+2)return 0;
     const u=Math.floor(x),v=Math.floor(z),a=x-u,b=z-v;
     return (1-b)*((1-a)*sample(u,v)+a*sample(u+1,v))+
                  b*((1-a)*sample(u,v+1)+a*sample(u+1,v+1))
   }
   return {index,at,decal}
 })();
