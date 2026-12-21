// Connection candidates only. A link does not grant a simulation lease,
// a movement subscription or an additional slot on the receiving device.
// With four people a local clique costs three links each. The remaining
// three can cover near-border peers and alternate paths, even at capacity.
export const maxLinks=6,splitAt=4;
const base=1024,floor=256,slack=12;
function cell(x,previous){
 // Changing a district rewires its whole clique. Keep an established
 // 256 m tile until a player has crossed its border by 32 m.
 return Math.abs(x-previous)<floor/2+32?previous:(Math.floor(x/floor)+.5)*floor
}

// A root centred on the origin grows until it contains both signed axes.
// Repeatedly dividing signed tile indices alone would never join -1 and 0.
export function districts(points,limit=splitAt){
 let radius=base;
 for(const {x,z} of points){
   while(x< -radius||x>=radius||z< -radius||z>=radius)radius*=2
 }
 const leaves=[];
 function visit(rows,x,z,width){
   if(width<=floor||rows.length<=limit&&width<=base){
     leaves.push({x,z,width,rows});return
   }
   const half=width/2,groups=[[],[],[],[]];
   for(const p of rows)groups[+(p.x>=x+half)+2*(p.z>=z+half)].push(p);
   if(rows.length<=limit&&groups.every(g=>g.length<rows.length)){
     leaves.push({x,z,width,rows});return
   }
   for(let i=0;i<4;i++)if(groups[i].length)visit(groups[i],x+(i%2)*half,z+(i>>1)*half,half)
 }
 if(points.length)visit(points,-radius,-radius,2*radius);
 return leaves
}

// Keep a small dead band at tile boundaries. Positions here are never used
// for entity visibility; the live coordinates stay on the player object.
export function topology(limit=splitAt){
 const anchors=new WeakMap();
 return function plan(all,eligible){
   const book=new Map(),points=all.map((p,i)=>{
     book.set(p,new Map());
     const x=Number.isFinite(p.x)?p.x:0,z=Number.isFinite(p.z)?p.z:0;
     let anchor=anchors.get(p);
     if(!anchor||Math.abs(x-anchor.x)>slack||Math.abs(z-anchor.z)>slack){
       anchor={x,z,cx:cell(x,anchor?.cx),cz:cell(z,anchor?.cz)};anchors.set(p,anchor)
     }
     return {x:anchor.cx,z:anchor.cz,anchor,p,i,group:null,external:0}
   });
   for(const group of districts(points,limit))for(const row of group.rows)row.group=group;
   const edges=[],n=points.length;
   for(let i=0;i<n;i++){
     const a=points[i],p=a.p;
     for(let j=i+1;j<n;j++){
       const b=points[j],q=b.p;
       if(!eligible(p,q))continue;
       const d=Math.hypot(a.anchor.x-b.anchor.x,a.anchor.z-b.anchor.z),keep=p.meshLinks.get(q.slot)===q;
       const local=a.group===b.group&&a.group.rows.length<=limit;
       const across=d<128&&a.group!==b.group;
       const cost=(keep?d-Math.min(64,d*.4):d)*(across ? .82 : 1);
       edges.push({p,q,i,j,d,local,cost,step:Math.min(j-i,n-j+i)})
     }
   }
   // Keep geometrically close pairs on opposite sides of a grid line.
   // For ties (especially a shared spawn), use the slot ring rather than
   // exhausting a clique of low slot numbers first.
   edges.sort((a,b)=>a.cost-b.cost||a.step-b.step);
   function connect(p,q,cap=maxLinks){
     const a=book.get(p),b=book.get(q);
     if(a.has(q)||a.size>=cap||b.size>=cap)return false;
     a.set(q,true);b.set(p,true);return true
   }
   // Build a low-degree spanning tree before filling the small districts.
   // No isolated player can get stranded between two already full groups.
   const parent=points.map(p=>p.i);
   function root(i){
     while(parent[i]!==i)i=parent[i]=parent[parent[i]];
     return i
   }
   const trunk=[];
   const budget=points.map(({group:{rows}})=>rows.length>limit?3:Math.max(1,maxLinks+1-rows.length));
   for(const e of edges){
     const u=points[e.i],v=points[e.j],across=u.group!==v.group;
     if(across&&(u.external>=budget[e.i]||v.external>=budget[e.j]))continue;
     const a=root(e.i),b=root(e.j);
     if(a===b||!connect(e.p,e.q,3))continue;
     if(across){u.external++;v.external++}
     parent[b]=a;e.trunk=true;trunk.push(e);
     if(trunk.length===n-1)break
   }
   for(const e of edges)if(e.local)connect(e.p,e.q);
   // On a trunk bridge first look for a common neighbour. One extra edge
   // will let both endpoints probe an alternate one-hop route immediately.
   for(const {p,q} of trunk){
     let best=Infinity,from,via;
     for(const [src,dst] of [[p,q],[q,p]]){
       for(const o of book.get(src).keys()){
         if(o===dst)continue;
         if(book.get(dst).has(o)){best=-1;break}
         if(book.get(o).size>=maxLinks||book.get(dst).size>=maxLinks||!eligible(o,dst))continue;
         const a=anchors.get(o),b=anchors.get(dst),d=Math.hypot(a.x-b.x,a.z-b.z);
         if(d<best){best=d;from=dst;via=o}
       }
       if(best<0)break
     }
     if(best>=0&&from)connect(from,via)
   }
   // Once a sparse area already has alternatives there is no need for
   // six city-wide probes. Keep that capacity for requested helpers.
   for(const e of edges)connect(e.p,e.q,n<=maxLinks+1||e.d<=base?maxLinks:4);
   // At a crowded spawn an outlying pair can otherwise see every nearby
   // member fill up first. Trade a redundant short edge for two local links;
   // its endpoints keep their degree and the spanning tree stays intact.
   for(const p of all){
     const links=book.get(p),here=anchors.get(p);
     if(links.size>=4)continue; // Leave spare capacity for assistance.
     const close=new Map();
     for(const o of all){
       if(o===p||links.has(o))continue;
       const there=anchors.get(o),d=Math.hypot(here.x-there.x,here.z-there.z);
       if(d<=floor&&eligible(p,o))close.set(o,d)
     }
     while(links.size<=maxLinks-2&&close.size>=2){
       let swap,best=Infinity;
       for(const e of edges){
         if(e.trunk||e.local||!close.has(e.p)||!close.has(e.q)||!book.get(e.p).has(e.q))continue;
         const cost=close.get(e.p)+close.get(e.q)-e.d;
         if(cost<best){swap=e;best=cost}
       }
       if(!swap)break;
       const {p:a,q:b}=swap;
       book.get(a).delete(b);book.get(b).delete(a);
       connect(p,a);connect(p,b);close.delete(a);close.delete(b)
     }
   }
   return book
 }
}
