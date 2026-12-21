// Keep the 4 m/texel overview below its native size. The same world-space
// drawing functions used by the overview render district and street views
// directly into the destination canvas, including the rotated mini-map.
const CityChart=(()=>{
 const waterPaths=new WeakMap();
 function water(g,row,x0,z0,x1,z1){
   let ink=waterPaths.get(row);
   if(!ink){
     ink={l:Infinity,r:-Infinity,t:Infinity,b:-Infinity};
     const path=points=>{
       const shape=new Path2D();
       for(const [u,v] of points){
         shape.lineTo(u,v);
         ink.l=min(ink.l,u);ink.r=max(ink.r,u);
         ink.t=min(ink.t,v);ink.b=max(ink.b,v)
       }
       return shape
     };
     ink.shore=[path(row.L),path(row.R)];
     ink.area=path(row.outline);ink.area.closePath();
     ink.bank=row.banks.map(path);waterPaths.set(row,ink)
   }
   if(ink.r<x0-14||ink.l>x1+14||ink.b<z0-14||ink.t>z1+14)return;
   g.strokeStyle='#265952';g.lineWidth=25;
   for(const p of ink.shore)g.stroke(p);
   g.fillStyle='#1e7389';g.fill(ink.area);
   g.strokeStyle='#3b6460';g.lineWidth=3.21;
   for(const p of ink.bank)g.stroke(p)
 }
 function draw(g,x,z,rx,rz,pixels){
   const l=max(west,x-rx-6),r=min(east,x+rx+6);
   const t=max(north,z-rz-6),b=min(coast,z+rz+6);
   if(l>=r||t>=b)return;
   if(pixels<=.219){g.drawImage(chartTexture,west,north,mapW,mapH);return}
   const saved=seed;
   g.save();g.beginPath();g.rect(l,t,r-l,b-t);g.clip();
   try{terrainBrush(g,l,t,r,b,true,pixels)}
   finally{g.restore();seed=saved}
 }
 return {draw,water}
})();

// Quantized survey contours for the two mountain maps. A tile stores paths
// in metres, not pixels, so zooming and rotating do not scale any bitmap.
// Contour intersections use the same top-left / bottom-right diagonal as
// the surface. Merge adjacent flat spans before sending them to Canvas.
function contourInk(x0,z0,x1,z1,sample,range){
 const cache=new Map(),limit=128;
 function make(u,v,step,interval){
   const n=16,size=n*step,r=min(x1,u+size),b=min(z1,v+size);
   const fill=new Map(),lines=new Path2D();
   const layer=k=>{let p=fill.get(k);if(!p){p=new Path2D();fill.set(k,p)}return p};
   function triangle(k,a,b,c){
     // Each subpath has the same winding, including the row rectangles.
     // Intersecting edges form the exact boundary between neighbouring bands.
     const p=layer(k);
     let first=true,sx,sz;
     function point(x,z){
       if(first)p.moveTo(x,z);else p.lineTo(x,z);
       first=false
     }
     function edge(h,t){
       if(h.y>=k)point(h.x,h.z);
       if((h.y>=k)===(t.y>=k))return;
       const f=(k-h.y)/(t.y-h.y),x=mix(h.x,t.x,f),z=mix(h.z,t.z,f);
       point(x,z);
       if(sx==null){sx=x;sz=z}
       else{lines.moveTo(sx,sz);lines.lineTo(x,z)}
     }
     edge(a,b);edge(b,c);edge(c,a);p.closePath()
   }
   const row=z=>Array.from({length:n+1},(_,i)=>{
     const x=min(r,u+i*step);
     return {x,z,y:max(0,sample(x,z))/interval}
   });
   let prev=row(v);
   for(let j=0;j<n&&prev[0].z<b;j++){
     const next=row(min(b,v+(j+1)*step));
     let last=-1,left=u;
     function close(x){
       if(last>=0)layer(last).rect(left,prev[0].z,x-left,next[0].z-prev[0].z);
       left=x
     }
     for(let i=0;i<n&&prev[i].x<r;i++){
       const a=prev[i],b=prev[i+1],c=next[i+1],d=next[i];
       const lo=floor(min(a.y,b.y,c.y,d.y)),hi=floor(max(a.y,b.y,c.y,d.y));
       if(lo!==last){close(a.x);last=lo}
       for(let k=lo+1;k<=hi;k++){
         triangle(k,a,b,c);triangle(k,a,c,d)
       }
     }
     close(r);prev=next
   }
   const tones=[...fill].sort((a,b)=>a[0]-b[0]).map(([k,p])=>{
     const f=clamp(k*interval/range);
     return ['rgb('+round(38+93*f)+','+round(98+52*f)+','+round(78+38*f)+')',p]
   });
   return {tones,lines}
 }
 function draw(g,x,z,rx,rz){
   if(!g.getTransform||!Number.isFinite(rx)||!Number.isFinite(rz))return false;
   const m=g.getTransform(),pixels=hypot(m.a,m.b);
   if(pixels<(range>120?.08:.17))return false;
   let step=pixels>2?4:pixels>.92?8:pixels>.45?16:32;
   // At high DPI a single view can otherwise evict its first tiles before
   // the last one is painted. Keep room for a small pan, without replacing
   // the vector contours with a magnified bitmap.
   const across=min(x1-x0,2*rx),down=min(z1-z0,2*rz);
   while((Math.ceil(across/(step*16))+1)*(Math.ceil(down/(step*16))+1)>limit-8)step*=2;
   const interval=(range>120?8:4)*(step>=16?2:1);
   const size=step*16,l=max(0,floor((x-rx-x0)/size)),t=max(0,floor((z-rz-z0)/size));
   g.save();
   for(let j=t;z0+j*size<min(z1,z+rz);j++)for(let i=l;x0+i*size<min(x1,x+rx);i++){
     const id=step*65536+j*256+i;
     let tile=cache.get(id);
     if(tile)cache.delete(id);else tile=make(x0+i*size,z0+j*size,step,interval);
     cache.set(id,tile);
     if(cache.size>limit)cache.delete(cache.keys().next().value);
     for(const [color,p] of tile.tones){g.fillStyle=color;g.fill(p)}
     g.strokeStyle='rgba(205,227,187,.37)';g.lineWidth=1.04/pixels;g.stroke(tile.lines)
   }
   g.restore();return true
 }
 return {draw,clear:()=>cache.clear(),get size(){return cache.size}}
}
