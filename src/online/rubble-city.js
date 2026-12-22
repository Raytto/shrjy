// Addressing is independent of stale interiors and dynamically created panels.
// 65 choices per static object = whole piece or one of up to 8x8 cuts.
// Negative addresses are floor-plan cells, the last slot means a detached room.
const recordLocal=typeof window!=='undefined'&&!!window.parkDesktop;
function site(k,x,z){
 let j=jobs.get(k);
 if(j)return j;
 const index=k[0]==='b'?Number(k.slice(1)):-1,b=houses[index];
 if(index>=0&&!b)return;
 const [ix,iz]=k[0]==='a'?[floor(x/32),floor(z/32)]:k.slice(1).split('.').map(Number);
 let members=[];
 if(network||recordLocal){
   if(b)members=b.all.filter(a=>!a.interior&&!a.openingParent&&!roots.has(a));
   else if(k[0]==='s'){
     const bag=new Set();
     for(let i=0;i<3;i++)for(let l=0;l<3;l++){
       const bucket=grid.get(cellID(ix*3+i,iz*3+l));
       if(bucket)for(const a of bucket){
         if(a.cityProp||a.b||a.interior||roots.has(a)||floor(a.x/12)!==ix||floor(a.z/12)!==iz)continue;
         bag.add(a)
       }
     }
     members=[...bag]
   }
 }
 j={k,index,b,ix,iz,x:round20(x),z:round20(z),s:0,life:0,end:Infinity,resume:0,
   queue:[],members,ids:new Map(members.map((o,i)=>[o,65*i])),
   seen:new Set(),saved:new Map(),gravel:new Map(),local:++serial};
 jobs.set(k,j);return j
}
function place(o){
 if(o.b){
   const i=houses.indexOf(o.b);
   if(i<0)return;
   // Clamp one first impact to the building footprint for very long beams.
   const b=o.b,dx=o.x-b.x,dz=o.z-b.z,r=.5*hypot(b.w,b.d)+5;
   const scale=min(1,r/max(.01,hypot(dx,dz)));
   return site('b'+i,b.x+dx*scale,b.z+dz*scale)
 }
 return site((o.virtual?'p':'s')+floor(o.x/12)+'.'+floor(o.z/12),o.x,o.z)
}
function split(root,cells,meta){
 if(!network&&!recordLocal)return;
 panels.set(root,{cells,meta});
 for(let i=0;i<cells.length;i++)roots.set(cells[i],{root,n:i+1})
}
function code(j,o){
 if(o.interior)return -1-o.interior.key*512-(o.interior.failed?511:o.uid);
 if(o.virtual)return floor(o.x/2)-j.ix*6+(floor(o.z/2)-j.iz*6)*6;
 if(!network&&!recordLocal)return round(o.x*19+o.z*317+o.y*59);
 const child=roots.get(o),n=j.ids.get(child?.root||o.openingParent||o);
 if(n===undefined)return null;
 return n+(child?.n||0)
}
function schedule(j,id,f){
 if(!network||remote||id===null&&!f)return;
 if(!j.queue.length)outbox.push(j);
 if(f){j.queue.push({f});return}
 let group=j.queue.at(-1);
 if(!group?.d||group.d.length>=300)j.queue.push(group={d:[]});
 group.d.push(id)
}
function remember(j,o){
 if(!network)return;
 belong.set(o,j);
 if(!o.interior&&!j.saved.has(o))j.saved.set(o,{x:o.x,y:o.y,z:o.z,rails:o.footRails})
}
function stairSiblings(j,o){
 if(!o.openingParent)return;
 for(const other of o.openingParent.openingChildren){
   if(other===o||other.dead||other.falling)continue;
   remember(j,other);setHidden(other)
 }
}
function looseSite(o,p,r=0){
 if(network&&o.type==='soil')return jobs.get('p'+floor(o.x/12)+'.'+floor(o.z/12));
 if(network||remote||abs(p.y)>4.2||p.x<west||p.x>east||p.z<north||p.z>coast)return null;
 const kind=o.type==='block'&&o.draw[0]?.t===51?'w':'g';
 const j=site(kind+floor(p.x/12)+'.'+floor(p.z/12),p.x,p.z);
 Heap.loose(j,o,round(o.x*19+o.z*317+(o.y||0)*59),false,p,r);
 return j
}
function destroy(o,center,force,falling,reach){
 if(o.cityProp){
   const j=site(o.k,o.x,o.z);
   if(!j.seen.has(o.uid)){j.seen.add(o.uid);schedule(j,o.uid)}
   return j
 }
 if(falling&&belong.has(o))return belong.get(o);
 if(!network&&!o.b&&(o.type==='block'||o.type==='pave'&&(!recordLocal||!o.virtual)))return looseSite(o,center,reach);
 if(remote||!network&&(falling||!recordLocal&&(!o.b||o.interior)))return null;
 const j=place(roots.get(o)?.root||o);
 if(!j)return null;
 const id=code(j,o);
 if(id===null)return null;
 if(network||recordLocal){
   if(network)remember(j,o);
   if(j.seen.has(id))return j;
   stairSiblings(j,o);j.seen.add(id);schedule(j,id);
 }
 if(o.virtual&&o.type==='pave'){Heap.underlay();Heap.loose(j,o,id,false)}
 else if(!o.interior)Heap.drop(j,network&&o.openingParent||o,id,null,false);
 return j
}
function collapse(a,at,late=false){
 const {b,l,v}=a;
 if(!a.list.length)return;
 const j=place({b,x:at.x,z:at.z});
 if(!j)return;
 // A late owner may receive a district's worth of missing piles at once.
 // Hide fallen members now and budget the shared mass calculations separately.
 if(late&&j.shared&&!a.local&&a.list.length>=24)j.queuedInputs??=[];
 Heap.loseDeck(j,a,late);
 if(!a.local&&a.list.length>=24)j.mass=true;
 const stairways=new Set();
 for(const o of a.list){
   if(!network&&o.interior)continue;
   if(!network&&j.mass)belong.set(o,j);
   const id=code(j,o);
   if(id===null)continue;
   remember(j,o);
   if(network&&o.openingParent){
     if(stairways.has(id))continue;
     stairways.add(id);
     if(a.local)stairSiblings(j,o)
   }
   if((network||recordLocal)&&a.local&&!j.seen.has(id)){
     j.seen.add(id);schedule(j,id);
   }
   if(o.interior)continue;
   Heap.drop(j,network&&o.openingParent||o,id,a.local&&network?null:a,late)
 }
 if(network&&!a.local)schedule(j,null,[l,atan2(v.x,v.z),a.speed,a.secondary?1:0])
 if(recordLocal&&!a.local)j.fall=[l,atan2(v.x,v.z),a.speed,a.secondary?1:0]
}
function hidden(j,o,p,late,collapsing=false){
 if(!o||o.dead)return;
 remember(j,o);
 // Railings have their own tile. Their own impact/repair packets follow
 // the parent; setHidden must not invisibly tear down a neighbouring site.
 o.footRails=null;
 // Virtual road cells acquire a mesh in shatterObject(). A live observer
 // needs that same cut; a reconnect still installs just the settled field.
 if(!late&&!collapsing&&(o.draw?.length||o.virtual&&o.type==='pave')){
   const old=owner;
   owner=j;
   try{explodePiece(o,V(o.x-.45,o.y+.37,o.z-.18),4.42,false,true)}finally{owner=old}
 }else{
   setHidden(o);
   if(!collapsing&&o.b&&hitTypes[o.type]){
     o.b.left[o.l]-=o.weight||hitTypes[o.type];
     o.b.last=p;Skyline.damage(o.b)
   }
   if(o.type==='pave')Peak.expose(o.x,o.z)
 }
}
// The 36 paving cells in each address are followed by three more
// layers of 36 cells each. Never excavate through an intact cover or
// charge another player's earlier excavation to the pile a second time.
function bedLayer(j,id,late,send){
 const col=id%36,depth=floor(id/36);
 const x=j.ix*12+col%6*2+1,z=j.iz*12+floor(col/6)*2+1;
 const pair=Peak.bedLayer(x,z,depth);
 if(!pair)return false;
 const [high,low]=pair;
 (j.beds??=new Set()).add(col);
 Heap.underlay();
 Heap.loose(j,{type:'soil',x,z,vol:(high-low)*4},id,late);
 if(send)send(x-1,z-1,2,Array(4).fill(high),Array(4).fill(low),false,false);
 return true
}
function dig(p,r,send,quiet,street=false){
 if((!network&&!street)||remote||r<=0||p.y-r> -1.11||p.y+r< -4.01||!paving.size)return 0;
 const R=min(9.15,r*(quiet?1:.71));
 let count=0;
 for(let x=floor((p.x-R)*.5)*2+1;x<=p.x+R+1;x+=2){
   for(let z=floor((p.z-R)*.5)*2+1;z<=p.z+R+1;z+=2){
     const o=paving.get(gkey(x,z));
     if(!o?.dead||!o.virtual||RaceProtection.inside(o,1.42)||SchoolGuard.cell(x,z))continue;
     const d2=max(0,abs(x-p.x)-1)**2+max(0,abs(z-p.z)-1)**2;
     if(d2>=R*R)continue;
     const span=sqrt(R*R-d2),end=min(3,ceil(-1.11-p.y+span-.028));
     if(end<1)continue;
     // A local street shot can reach only exposed courses, with no online
     // lease or timed repair. The original slab has already contributed mass.
     const j=network?jobs.get('p'+floor(x/12)+'.'+floor(z/12)):place(o);
     if(!j)continue;
     const base=code(j,o);
     if(!network)j.seen.add(base);
     for(let level=1;level<=end;level++){
       const id=base+36*level;
       if(j.seen.has(id))continue;
       if(!j.seen.has(id-36)||!bedLayer(j,id,false,send))break;
       j.seen.add(id);schedule(j,id);count++;
       if(quiet)break
     }
   }
 }
 if(count)dirty();
 return count
}
function replay(j,ids,p,late){
 if(j.k[0]==='e')return Earthworks.replay(j,ids,p,late);
 const saved=seed,soil=!late&&j.k[0]==='p'&&ids.some(id=>id>=36)?Soil.emit(p,3,4.9,true):null;
 let n=0;
 for(const id of ids){
   if(j.seen.has(id))continue;
   j.seen.add(id);
   if(j.k[0]==='v'){
     // Keep the address even if the tile is not loaded on this peer.
     const o=CityProps.find(j.k,id);
     if(o&&!o.dead){
       if(late||n++>12)CityProps.hide(o);
       else explodePiece(o,p,5,false,true)
     }
     continue
   }
   if(id<0){
     Interior.sharedLoss(j.b,floor((-1-id)/512),(-1-id)%512);
     continue
   }
   if(j.k[0]==='p'){
     if(id>=36){bedLayer(j,id,late,soil);continue}
     const o=pavementAt(j.ix*12+id%6*2+1,j.iz*12+floor(id/6)*2+1);
     if(o&&removePavement(o)){
       Heap.underlay();Heap.loose(j,o,id,late);
       hidden(j,o,p,late||n++>12)
     }
     continue
   }
   const root=j.members[floor(id/65)];
   if(!root||root.falling)continue;
   if(root.openingChildren){
     Heap.drop(j,root,id,null,late);
     for(const o of root.openingChildren)hidden(j,o,p,late||n++>20);
     continue
   }
   const nCell=id%65;
   if(nCell&&!panels.has(root)&&!root.dead)chipPanel(root,V(root.x,root.y,root.z),{replay:true});
   const split=panels.get(root);
   const pieces=split?(nCell?[split.cells[nCell-1]]:split.cells):[root];
   for(const o of pieces){
     if(!o||o.dead||o.falling)continue;
     Heap.drop(j,o,code(j,o),null,late);
     hidden(j,o,p,late||n++>20)
   }
 }
 if(soil){soil.flush();seed=saved}
 dirty();
}
function fall(j,f,p,late){
 const {b}=j,[l,angle,speed,secondary]=f;
 if(!b||b.active<=l)return;
 const v=V(sin(angle),0,cos(angle));
 const pivot=V(b.x+v.x*b.w*.32,(b.fallHeight??((b.basement||0)+l*(b.step||storey)))+.14,b.z+v.z*b.d*.32);
 const a={b,l,v,pivot,axis:V(v.z,0,-v.x),t:0,speed,secondary:!!secondary,landed:false,list:[],remote:true,late};
 for(const o of b.all)if(!o.dead&&!o.falling&&o.l>=l){
   o.init=V(o.x,o.y,o.z);o.falling=true;a.list.push(o)
 }
 b.active=l;Skyline.damage(b);
 if(b.parking)D4Access.sync();
 if(a.list.length){
   buckle(a,p);
   if(late){
     for(const o of a.list){hidden(j,o,p,true,true);o.init=o.bay=null}
   }else{
     b.fall=a;cascades.push(a);
     if(typeof CityLife!=='undefined')CityLife.alarmNoise?.(b,'collapse');
     sfx('fall',clamp(51/(camera.position.distanceTo(pivot)+11),.09,.85),pivot)
   }
 }
 dirty()
}
// Return detached facade slots to the sparse district allocator. Keeping
// invisible child anchors in the grid would grow memory on every repair.
function reunite(completed){
 const drop=new Set();
 for(const parent of completed){
   const panel=panels.get(parent);if(!panel)continue;
   for(const child of panel.cells){
     for(const ref of child.draw)if(!child.borrowed&&(ref===child.draw[0]||ref.panelBand)){
       ref.B.mesh.setMatrixAt(ref.k,m1.makeScale(0,0,0));
       ref.B.release(ref.k);ref.B.dirty=true;
     }
     roots.delete(child);drop.add(child);
     if(child.type==='pave')paving.delete(gkey(child.x,child.z))
   }
   for(const r of panel.meta)if(r.film)r.film.o=parent;
   parent.draw.push(...panel.meta);panels.delete(parent);restore(parent)
 }
 if(!drop.size)return;
 const remove=(a,start=0)=>{
   let n=start;for(let i=start;i<a.length;i++)if(!drop.has(a[i]))a[n++]=a[i];
   a.length=n
 };
 // Cut anchors are appended after the fixed city. Keep the old prefix
 // untouched, even when another building was repaired out of order.
 let start=parts.length,left=drop.size;
 while(start&&left)if(drop.has(parts[--start]))--left;
 remove(parts,start);
 const changed=new Set(),blocks=new Set();
 for(const o of drop){
   if(o.b)blocks.add(o.b);
   const box=o.panelGrid;
   const x0=box?box[0]:floor((o.x-o.w*.5)/4),x1=box?box[1]:floor((o.x+o.w*.5)/4);
   const z0=box?box[2]:floor((o.z-o.d*.5)/4),z1=box?box[3]:floor((o.z+o.d*.5)/4);
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)changed.add(cellID(x,z))
 }
 for(const key of changed){
   const a=grid.get(key);if(a){remove(a);if(!a.length)grid.delete(key)}
 }
 for(const b of blocks)remove(b.all)
}
function pavement(o){
 const {x,z}=o,ax=west+floor((x-west)/32)*32,az=north+floor((z-north)/32)*32;
 let n=slabRoot.get(cellID(ax,az));
 const chain=[];
 while(n?.sub){
   chain.push(n);const r=n.s/2;
   n=n.sub[(x>=n.x+r?1:0)+(z>=n.z+r?2:0)]
 }
 if(!n||n.s!==2||n.i>=0)return;
 const fill=node=>{
    const s=node.s;
    node.i=street.add(trs(m1,node.x+s/2,-.555,node.z+s/2,s,1.11,s),0xffffff,61,s/4,s/4,1)
 };
 fill(n);
 if(n.i<0)return;
 paving.delete(gkey(x,z));BankFlow.close(x,z);
 while(chain.length){
   n=chain.pop();
   if(!n.sub.every(a=>a&&!a.sub&&a.i>=0))break;
   for(const sub of n.sub)discardSlab(sub);
   n.sub=null;fill(n)
 }
}
function restore(o){
 o.falling=o.dead=false;o.init=o.bay=null;
 if(o.virtual){pavement(o);return}
 for(const r of o.draw){r.B.mesh.setMatrixAt(r.k,r.m);r.B.dirty=true}
 if(o.streetTag)Streetscape.restore(o);
 if(o.litTrack)AvenueLights.on(o);

}
function moveAside(j){
 const e=vehicle||player,f=j.b||j.lot?.frame;
 if(!e||vehicle?.motorRemote||hypot(e.x-j.x,e.z-j.z)>max(32,f?hypot(f.w,f.d)+24:0))return;
 const car=vehicle?.def,r=car?max(1.08,car.w*.53):vehicle?1.45:.33,h=car?max(1.75,car.h):vehicle?1.75:1.7;
 const span=car?max(0,car.d*.5-r*.6):0,steps=ceil(span/(r*1.45));
 const side=steps?sin(e.a)*span/steps:0,front=steps?cos(e.a)*span/steps:0;
 function blocked(x,y,z,parking=false){
   for(let i=-steps;i<=steps;i++){
     const X=x+side*i,Z=z-front*i;
     if(obAt(X,y,Z,r,h)||parking&&car&&abs(contactY(X,Z,y,true)-y)>1)return true
   }
   return false
 }
 function clear(x,y,z,d){
   e.x=x;e.z=z;e.y=y;e.vy=0;
   if(car&&d){e.sp=e.slip=e.vx=e.vz=0}
   if(d>3.5)Online.notice('施工完成，已移至附近的安全位置')
 }
 if(j.cuts){
   const h=Earthworks.lifted(j,e);
   if(h!=null&&!blocked(e.x,h+.05,e.z))return clear(e.x,h+.05,e.z,0)
 }
 if(j.k[0]==='p'&&e.y<-.03&&floor(e.x/12)===j.ix&&floor(e.z/12)===j.iz&&
    !CDRoads.inTube(e.x,e.y,e.z)&&!D4Access.inside(e.x,e.z)&&paved(e.x,e.z)){
    const y=floorAt(e.x,.11,e.z,r)+.05;
    if(y>=0&&!blocked(e.x,y,e.z))return clear(e.x,y,e.z,0)
 }
 if(!blocked(e.x,e.y,e.z))return;
 // A large wing can reach well beyond 32 m, and a collapsed office can
 // support a car more than 4 m above street level. Prefer a short shift on
 // the same floor, then try lower safe ground. Keep foot travel below 51 m.
 let fallback;
 for(let i=0;i<156;i++){
   const a=i*2.39996,range=i<72?1.2+i*(vehicle?.52:.39):30+floor((i-72)/14)*4;
   const x=e.x+sin(a)*range,z=e.z+cos(a)*range;
   const y=(car?contactY(x,z,e.y+.12,true):floorAt(x,e.y+.12,z,r))+.05;
   if(!Number.isFinite(y)||y>e.y+4||y<-.6&&e.y>=-.6||blocked(x,y,z,true))continue;
   if(y>=e.y-4||j.lot&&y>=e.y-11.8)return clear(x,y,z,range);
   if(!fallback){
     const Y=vehicle?y:max(e.y-11.8,y);
     if(!blocked(x,Y,z))fallback=[x,Y,z,range]
   }
 }
 if(fallback)clear(...fallback)
}
function finish(j,silent=false){
 if(j.k[0]==='v')for(const id of j.seen){
   const o=CityProps.find(j.k,id);
   if(o)CityProps.hide(o,false)
 }
 if(j.cached)SiteArchive.modify();
 if(j.lot)Lots.restore(j);
 if(j.cuts)Earthworks.restore(j);
 if(j.k[0]==='p'){
   if(j.beds)for(const id of j.beds)Peak.bedLayer(j.ix*12+id%6*2+1,j.iz*12+floor(id/6)*2+1,0);
   Heap.underlay()
 }
 jobs.delete(j.k);
 const {b}=j,completed=new Set();
 if(b){
   for(let i=cascades.length-1;i>=0;i--)if(cascades[i].b===b)cascades.splice(i,1);
   b.fall=null;b.active=b.levels;b.left=b.counts.slice();b.hit=[];b.last=null;
   Interior.refit(b);Skyline.damage(b);
   if(b.parking)D4Access.sync()
 }
 for(const [o,old] of j.saved){
   o.x=old.x;o.y=old.y;o.z=old.z;o.footRails=old.rails;
   belong.delete(o);
   const root=roots.get(o)?.root;
   if(root)completed.add(root);
   else restore(o)
 }
 reunite(completed);
 for(let i=rubble.length-1;i>=0;i--)if(rubble[i].workSite===j){
   const last=rubble.pop();if(i<rubble.length)rubble[i]=last
 }
 Heap.clear(j);if(!silent)moveAside(j);dirty()
}
