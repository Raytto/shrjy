// Water in excavated ground. The ordinary rivers and the coast are reservoirs.
// A missing paving tile opens one column of the same 2 m grid used by Peak.
// Do not treat the air under intact slabs, metro entrances or courtyards as channels.
const BankFlow=(()=>{
 const cells=new Map(),pending=new Map(),patches=new Map(),redraw=new Set();
 const dirs=[[-2,0],[2,0],[0,-2],[0,2]],dt=1/120,width=12;
 const river={get h(){return canal.h},reservoir:true},sea={h:seaDatum,reservoir:true};
 const queue=[],changed=[];
 let first=0,time=0,wet=0;
 function at(x,z){
   if(!wet||x<west||x>=east||z<north||z>=coast)return null;
   const c=cells.get(gkey(x,z));
   return c&&c.water.depth>.023?c.water:null
 }
 function open(o){
   if(o&&!o.court&&o.x>=west&&o.x<east&&o.z>=north&&o.z<coast)
      {const key=gkey(o.x,o.z);WaterBanks.cut(key);pending.set(key,o)}
 }
 function deepen(x,z){
   if(cells.size&&cells.has(gkey(x,z)))open(paving.get(gkey(x,z)))
 }
 function wake(c){
   if(!c||c.reservoir||c.queued)return;
   c.queued=true;queue.push(c)
 }
 function mark(c){
   if(!c||c.reservoir)return;
   wake(c);
   if(c.tile)redraw.add(c.tile)
 }
 function connect(o,id){
   const x=floor(o.x/2)*2+1,z=floor(o.z/2)*2+1;
   if(!paving.has(id)||isRiver(x,z)||portalSlot(x,z))return;
   const bed=Peak.ground(x,z);
   if(bed>=river.h)return;
   let c=cells.get(id);
   if(c){
      // New cuts expand the empty volume. Retain the amount already in the column.
      if(bed===c.bed)return;
      c.bed=bed;c.water.h=bed+c.water.depth;
      mark(c);
      for(const n of c.near)mark(n);
      return
   }
   c={x,z,bed,near:[null,null,null,null],water:{h:bed,depth:0,vx:0,vz:0,bank:true},
      queued:false,touched:false,delta:0,dx:0,dz:0,tile:null};
   cells.set(id,c);
   for(let j=0;j<4;j++){
      const X=x+dirs[j][0],Z=z+dirs[j][1];
      const n=isRiver(X,Z)?(Z>coast-24||Z<north+110?{h:channelLevel(Z),reservoir:true}:river):Z>=seaStart&&overWater(X,Z)?sea:cells.get(gkey(X,Z));
      if(!n)continue;
      c.near[j]=n;
      if(!n.reservoir){n.near[j^1]=c;mark(n)}
      if(n.reservoir||n.water.depth>.023)wake(c)
   }
 }
 function change(c,q,vx,vz){
   if(!c.touched){changed.push(c);c.touched=true}
   c.delta+=q;c.dx+=vx;c.dz+=vz
 }
 function step(){
   // Read all four heads before committing transfers. The quarter-column limit
   // prevents a cell feeding four lower neighbours from overdrawing its volume.
   const end=min(queue.length,first+4096);
   while(first<end){
      const c=queue[first++];c.queued=false;
      const h=c.water.h;
      for(let j=0;j<4;j++){
         const n=c.near[j];
         if(!n)continue;
         const w=n.reservoir?n:n.water;
         if(w.h<=h+.00074||!n.reservoir&&w.depth<=.023)continue;
         const q=n.reservoir?min(.91,(w.h-h)*.64):min(.79,(w.h-h)*.23,w.depth*.23);
         const vx=-dirs[j][0]*q,vz=-dirs[j][1]*q;
         change(c,q,vx,vz);
         if(!n.reservoir)change(n,-q,vx,vz)
      }
   }
   for(const c of changed){
      const w=c.water,was=w.depth>.023;
      w.depth=max(0,w.depth+c.delta);w.h=c.bed+w.depth;
      if((w.depth>.023)!==was)wet+=was?-1:1;
      w.vx=clamp(c.dx*3.26,-2.4,2.4);w.vz=clamp(c.dz*3.26,-2.4,2.4);
      c.delta=c.dx=c.dz=0;c.touched=false;
      if(!c.tile&&w.depth>.023)attach(c);
      mark(c);
      for(const n of c.near)mark(n)
   }
   changed.length=0;
   if(first===queue.length){queue.length=0;first=0}
   else if(first>=8192){queue.splice(0,first);first=0}
 }
 function tick(t){
   if(pending.size){pending.forEach(connect);pending.clear()}
   if(first>=queue.length){time=0;return}
   time+=min(t,.25);
   while(time>=dt&&first<queue.length){time-=dt;step()}
 }
 // Cache small meshes per wet neighbourhood. Once the levels equalise only
 // the water shader animates; no whole-map CPU pass or per-frame allocation.
 function attach(c){
   const span=2*width,X=floor(c.x/span),Z=floor(c.z/span),key=cellID(X,Z);
   let tile=patches.get(key);
   if(!tile){
      tile=waterGrid(2,2,5*width*width);tile.columns=[];
      tile.g.setDrawRange(0,0);
      tile.g.computeBoundingSphere();
      tile.g.boundingSphere.center.set((X+.5)*span,-7,(Z+.5)*span);
      tile.g.boundingSphere.radius=span;
      tile.m.frustumCulled=true;
      patches.set(key,tile)
   }
   tile.columns.push(c);c.tile=tile
 }
 function surface(tile){
   const pos=tile.pos,aux=tile.aux;
   let p=0;
   for(const c of tile.columns){
      const {x,z,water:w}=c;
      if(w.depth<=.023)continue;
      const y=w.h-min(.009,w.depth*.08),force=min(1,hypot(w.vx,w.vz)*.58);
      let spray=force;
      // A vertical sheet closes each exposed step, including the original bank.
      for(let j=0;j<4;j++){
         const n=c.near[j];if(!n)continue;
         const h=n.reservoir?n.h:n.water.h;
         if(!n.reservoir&&n.water.depth<=.023||h<=w.h+.012)continue;
         const a=dirs[j][0]*.5,b=dirs[j][1]*.5;
         const X=x+a,Z=z+b,H=h-.027;
         pos.setXYZ(p,X+b,y-.015,Z-a);pos.setXYZ(p+1,X-b,y-.015,Z+a);
         pos.setXYZ(p+2,X+b,H,Z-a);pos.setXYZ(p+3,X-b,H,Z+a);
         const speed=clamp((h-y)*.57);
         spray=max(spray,speed);
         for(let i=0;i<4;i++)aux.setXYZ(p++,speed,-1,.85)
      }
      pos.setXYZ(p,x-1,y,z-1);pos.setXYZ(p+1,x+1,y,z-1);
      pos.setXYZ(p+2,x-1,y,z+1);pos.setXYZ(p+3,x+1,y,z+1);
      for(let i=0;i<4;i++)aux.setXYZ(p++,clamp(w.depth,.08,2.11),.075+spray*.89,-10.25-force*.55)
   }
   tile.g.setDrawRange(0,p/4*6);pos.needsUpdate=aux.needsUpdate=true
 }
 function draw(){
   for(const tile of redraw)surface(tile);
   redraw.clear()
 }
 function reset(){
   WaterBanks.reset();
   for(const tile of patches.values()){
      scene.remove(tile.m);tile.g.dispose();
      const i=fxLayers.indexOf(tile.m);if(i>=0)fxLayers.splice(i,1)
   }
   patches.clear();redraw.clear();cells.clear();pending.clear();
   queue.length=changed.length=first=time=wet=0
 }
 // Repair only the filled-in column. Other cuts keep their water levels
 // and current, including jobs that cross the boundary of this road tile.
 function close(x,z){
   const id=gkey(x,z),c=cells.get(id);
   WaterBanks.close(id);pending.delete(id);
   if(!c)return;
   cells.delete(id);
   if(c.water.depth>.023)wet=max(0,wet-1);
   c.water.depth=0;
   for(let i=0;i<4;i++){
     const n=c.near[i];c.near[i]=null;
     if(n&&!n.reservoir){n.near[i^1]=null;mark(n)}
   }
   if(!c.tile)return;
   const tile=c.tile;
   tile.columns.splice(tile.columns.indexOf(c),1);
   if(tile.columns.length){redraw.add(tile);return}
   patches.delete(cellID(floor(x/(2*width)),floor(z/(2*width))));
   redraw.delete(tile);scene.remove(tile.m);tile.g.dispose();
   const i=fxLayers.indexOf(tile.m);if(i>=0)fxLayers.splice(i,1)
 }
 return {open,close,deepen,at,tick,draw,reset}
})();
