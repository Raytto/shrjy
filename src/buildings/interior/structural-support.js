 const furnitureType=type=>type==='desk'||type==='chair'||type==='cabinet';
 const furniture=o=>furnitureType(o.type);
 function restsOn(a,o){
   const x=a.x-o.x,z=a.z-o.z;
   return o.ow?abs(x*o.oc-z*o.os)<=o.ow*.5+.02&&abs(x*o.os+z*o.oc)<=o.od*.5+.02:
     abs(x)<o.w*.5+.08&&abs(z)<o.d*.5+.08
 }
 // One missing column peels a bay. On adjacent losses the remaining support
 // polygon becomes eccentric. A complete section then rotates toward the loss.
 // Multi-wing courtyard offices have a sparse, hand-authored support layout.
 // Keep the rest coordinates: falling columns move every frame. Never let
 // accumulated splash damage to one facade tip all three wings together.
 function courtCut(d,secondary){
   if(secondary)return false;
   const b=d.b;
   for(let n=0;n<d.byFloor.length;n++){
     const row=d.byFloor[n],l=d.floors[n].l;
     if(l>=b.active||!row.weight)continue;
     const anchors=row.anchors,missing=anchors.filter(a=>a.o.dead||a.o.falling);
     if(missing.length<anchors.length*.72)continue;
     // An intact arm with a continuous cluster still carries its own bays.
     const live=[0,0,0,0],all=[0,0,0,0];
     for(const a of anchors){
       const [u,v]=project(b,a.x,a.z),i=(u>0?1:0)+(v>0?2:0);
       all[i]++;if(!a.o.dead&&!a.o.falling)live[i]++
     }
     if(live.some((v,i)=>v>=2&&v*2>=all[i]))continue;
     d.fresh.length=0;d.drop.clear();fresh.delete(d);
     return {l,x:row.x/row.weight,z:row.z/row.weight,base:max(0,d.floors[n].y),torn:missing.length}
   }
   return false
 }
 function peelCourt(doc,grouped){
   const {b,nx,nz,dx,dz}=doc;
   // Work from the lowest breach upwards. A falling object belongs to one
   // cascade even when several storeys are cut in the same simulation tick.
   const claimed=new Set();
   const levels=[...new Set(doc.fresh.map(f=>f.n))].sort((a,b)=>a-b);
   for(const n of levels){
     const anchors=doc.byFloor[n].anchors;
     const lost=anchors.filter(t=>t.o.dead||t.o.falling||claimed.has(t.o));
     if(!lost.length)continue;
     const alive=anchors.filter(t=>!t.o.dead&&!t.o.falling&&!claimed.has(t.o));
     const y=doc.floors[n].y,base=y+doc.floors[n].h*.57;
     const pile={from:y,x:0,z:0,pieces:new Set(),index:n};
     const reach=min(dx,dz)**2;
     function unsupported(x,z){
       let a=Infinity,r=Infinity,k=Infinity;
       for(const t of lost){
         const d=(x-t.x)**2+(z-t.z)**2;
         if(d<a){r=a;a=d}else r=min(r,d)
       }
       if(a>reach*3)return false;
       for(const t of alive)k=min(k,(x-t.x)**2+(z-t.z)**2);
       // Single breaches stay tight. Two adjoining gaps allow a wider peel.
       return a<k*(r<reach*3.4?1.12:.8)&&a<reach*(r<reach*3.4?3:.85)
     }
     for(const o of b.all){
       if(o.dead||o.falling||o.interior||claimed.has(o)||o.y<base||max(o.w,o.d)>19)continue;
       if(!unsupported(o.x,o.z))continue;
       pile.pieces.add(o);claimed.add(o)
     }
     for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
       const [u,v]=at(doc,i,j),[x,z]=worldPair(b,u,v);
       if(!unsupported(x,z))continue;
       for(let m=n+1;m<doc.byFloor.length;m++){
         const c=occupy(doc,m,i,j,true);
         if(!c||c.failed)continue;
         c.failed=true;doc.failed.add(c.key);
         for(const o of c.objects)if(!o.dead&&!o.falling&&!claimed.has(o)){
           pile.pieces.add(o);claimed.add(o)
         }
       }
     }
     if(!pile.pieces.size)continue;
     for(const o of pile.pieces){pile.x+=o.x;pile.z+=o.z}
     pile.x/=pile.pieces.size;pile.z/=pile.pieces.size;
     grouped.set(n,pile)
   }
 }
 function check(b,p,secondary){
   const d=b.framePlan;if(!d)return null;
   if(d.jointed)return courtCut(d,secondary);
   let result=null;
   for(const f of d.fresh){
     const a=d.floors[f.n],q=d.byFloor[f.n];
     const count=d.manual?max(3,q.native):max(2,min(d.nx*d.nz,q.native+round(d.nx*d.nz*.92)));
     const L=clamp(f.o.l,0,b.active-1);
     const xx=q.x/q.weight,zz=q.z/q.weight;
     const lever=clamp(hypot((xx-b.x)/max(6,b.w),(zz-b.z)/max(6,b.d))*2,.08,1);
     const lostArea=b.counts[L]?clamp(1-b.left[L]/b.counts[L]):0;
     const weight=q.weight*(.93+.24*lever)+min(2.2,(b.hit[L]||0)*1.17+lostArea*4);
     const threshold=d.center?22:clamp(count*.33,1.5,d.manual?7.3:7.7);
     if((weight>=threshold||q.cut.size>=count*.475)&&!secondary&&
        (!result||result.l>L))result={l:L,x:xx,z:zz,base:max(0,a.y),torn:q.cut.size}
   }
   if(result){
     // Support evidence stays on its own level. Do not sever intact lower floors.
     d.fresh.length=0;d.drop.clear();fresh.delete(d);
     return result
   }
   for(let l=0;l<b.active;l++){
     if(!b.counts[l])continue;
     const remain=b.left[l]/b.counts[l],shock=b.hit[l]||0;
     const native=d.fresh.filter(f=>f.o.l===l);
     const fractured=native.length>0||d.byFloor.some((q,n)=>q.weight&&d.floors[n].l===l);
     if(remain>.649&&shock<.881)continue;
     if(!fractured&&remain>.379&&(remain>.74||shock<1.87)&&!secondary)continue;
     if(fractured&&remain>.8&&shock<1.03&&!secondary)continue;
     d.fresh.length=0;d.drop.clear();fresh.delete(d);
     return {l,x:p.x,z:p.z,base:l*b.step}
   }
   return false
 }
 // Small failures use independent gravity events. They never lower b.active
 // or award a whole-building collapse. The lower storeys remain traversable.
 function release(doc){
   const b=doc.b;
   fresh.delete(doc);
   if(b.fall||!b.active){doc.drop.clear();doc.fresh.length=0;return}
   const grouped=new Map(),used=new Set();
   if(doc.jointed)peelCourt(doc,grouped);
   else for(const f of doc.fresh){
     if(used.has(f.i+f.j*doc.nx)||used.size>=9)continue;
     used.add(f.i+f.j*doc.nx);
     const n=f.n,y=f.h,k=doc.floors[n].h;
     const peak=min(doc.floors.length-2,n+(f.weight>=1.2?3:2));
     const top=doc.floors[peak].y+doc.floors[peak].h-.1;
     const radius=clamp(min(doc.dx,doc.dz)*.63,3.4,6.3);
     const pile=grouped.get(n)||{from:y,x:f.x,z:f.z,pieces:new Set(),index:n};
     grouped.set(n,pile);
     for(let m=n+1;m<=peak;m++){
        const c=occupy(doc,m,f.i,f.j,true);
        if(!c||c.failed)continue;
        c.failed=true;doc.failed.add(c.key);
        for(const t of c.objects)if(!t.dead&&!t.falling)pile.pieces.add(t)
     }
     for(const o of b.all){
       if(o.dead||o.falling||o.interior||o.type==='core'||o.y<y+k*.59||o.y>top+.32)continue;
       if((o.x-f.x)**2+(o.z-f.z)**2>radius**2||max(o.w,o.d)>17.1)continue;
       if(['floor','trim','wallInner','bench','step'].includes(o.type))pile.pieces.add(o)
     }
   }
   doc.fresh.length=0;
   for(const obj of doc.drop){
     const n=obj.interior.n,a=doc.floors[max(0,n-1)],pile=grouped.get(n-1)||{from:a.y,x:obj.x,z:obj.z,pieces:new Set(),index:max(0,n-1)};
     pile.pieces.add(obj);grouped.set(n-1,pile)
   }
   doc.drop.clear();
   for(const g of grouped.values()){
     const list=[...g.pieces].filter(o=>!o.dead&&!o.falling);if(!list.length)continue;
     const p=V(g.x,g.from,g.z),dir=V(g.x-b.x,0,g.z-b.z).normalize();
     const mode={b,l:doc.floors[g.index].l,pivot:p,v:dir,axis:V(dir.z,0,-dir.x),t:0,speed:1,
        local:true,secondary:true,base:g.from,list,landed:false};
     for(const o of list){o.falling=true;o.init=V(o.x,o.y,o.z)}
     buckle(mode,p);mode.duration=3.2;
     cascades.push(mode);
     if(list.length>3&&camera.position.distanceTo(p)<95){
        if(typeof CityLife!=='undefined')CityLife.alarmNoise?.(p,'collapse');
        if(sim-doc.lastHit>.51){
          sfx('crash',.54);doc.lastHit=sim;shaking=max(shaking,.077);
          if(guard)floatLabel({x:p.x,y:p.y+2.35,z:p.z},'承重柱断裂  ·  楼板塌落','#ffd393',1.12,true)
        }
        smoke(p.x,p.y+2,p.z,0,2.4,0,4.75,1.18,0xc8bdac,.35)
     }
   }
 }
