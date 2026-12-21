let recyclePiece=0,breakCount=0;
function debrisMaximum(){return budget.debris-Streetscape.debrisCount()-GarageWear.debrisCount()}
const debrisBins=new Uint16Array(128);
let lastCap=0;
function chipRank(o){
 const p=director?camera.position:vehicle||player||camera.position,dx=o.x-p.x,dz=o.z-p.z;
 const d=dx*dx+dz*dz;
 return (o.life<.54?0:min(127,(o.priority||0)+(d<25*25?45:d<39*39?38:d<65*65?25:d<124*124?14:d<220*220?6:1)
  +(o.rest?0:20)+(sim-o.born<.5?20:0)+min(32,floor(22*o.size))+min(10,floor(o.life*.56))))
}
function retireDebris(cap){
 if(rubble.length<=cap||cap===lastCap){lastCap=cap;return}
 lastCap=cap;
 const bins=debrisBins;bins.fill(0);
 for(const o of rubble){o.rank=chipRank(o);bins[o.rank]++}
 let n=rubble.length-cap,i=0;
 while(i<bins.length-1&&bins[i]<n){n-=bins[i];i++}
 for(const o of rubble)if(o.rank<i||o.rank===i&&n-->0)o.life=min(o.life,.32+.07*(o.rank%4))
}
function chip(x,y,z,vx,vy,vz,size,col,id=0,shape=0,wd=1,ht=1,dp=1,life=0,priority=0){
 size*=budget.size;
 const c={x,y,z,vx,vy,vz,size,col,id,shape,born:sim,rank:0,w:wd>3?wd*size:min(2.49,wd*size),h:ht*size,d:dp*size,a:rr(0,6.28),b:rr(0,3.14),s:rr(-6,6),t:rr(-5,5),rest:false,bounce:0,life:life&&life<3?life:max(2.9,(life||rr(26,55))*budget.linger),delay:0,original:false};
 c.priority=priority;
 if(RubbleNet.owner)c.workSite=RubbleNet.owner;
 const cap=debrisMaximum();
 if(rubble.length<cap)rubble.push(c);
 else{
   let best=-1,rank=200,lim=rubble.length;
   recyclePiece=(recyclePiece+13)%lim;
   for(let i=0;i<11;i++){
     // Sample across different impacts. A retiring slot must finish fading if
     // the current pool is above the new graphics budget.
     const j=(recyclePiece+i*47)%lim,o=rubble[j];
     if(lim>cap&&o.life<.54)continue;
     const p=chipRank(o);
     if(p<rank){rank=p;best=j;if(!rank)break}
   }
   if(best>=0&&rank<chipRank(c)+12)rubble[best]=c
 }
 return c;
}
function explodePiece(o,center,force,falling=false,quiet=false,impact=false,reach=0){
 if(!RubbleNet.remote&&(RaceProtection.part(o)||SchoolGuard.target(o)))return;
 if(Online.arena&&o?.type==='tree'&&!o.dead&&!falling)Arena.branch(o);
 if(o.dead)return;
 const prior=RubbleNet.owner;
 RubbleNet.owner=RubbleNet.destroy(o,center,force,falling,reach)||prior;
 try{
   shatterObject(o,center,force,falling,quiet,impact)
 }finally{RubbleNet.owner=prior}
}
function shatterObject(o,center,force,falling,quiet,impact){
 const {x,y,z,w,h,d,b,color,type,l}=o;
 if(o.footRails){const rails=o.footRails;o.footRails=null;for(const rail of rails)if(!rail.dead)explodePiece(rail,center,force,falling,true,impact)}
 setHidden(o);
 if(b)Secrets.breach(o,center);
 if(b?.framePlan)Interior.lost(o,falling||RubbleNet.remote,center);
 if(!falling&&b&&hitTypes[type]){b.left[l]-=o.weight||hitTypes[type];if(!b.last)Skyline.damage(b);b.last=center.clone()}
 stats.broken++;
 if(!breakCount&&!falling&&(!quiet||impact))TownSound.material?.(o,force,PropDebris.material(o));
 if(!breakCount&&!falling&&force<4.5&&typeof StreetRelations!=='undefined')StreetRelations.alarm(center,.54,1,false);
 if(typeof Streetscape!=='undefined'&&Streetscape.breakProp(o,center,force,falling,quiet))return;
 if(type==='pave'){
   Peak.expose(x,z);
   if(o.virtual&&!o.draw.length)o.draw.push({B:{g:cube},m:trs(M(),x,y,z,w,h,d),c:0xffffff,t:61})
 }
 if(type==='hydrant')leaks.push({x,z,t:8});
 // Give fractured surfaces their own random stream. A different GPU must not change support tests, damage or loot.
 const combatSeed=seed;seed=(combatSeed^Math.imul(stats.broken,2246822519))>>>0;
 try{
   SourceCut.split(o,center,force,falling,impact);
   Shatter.dust(o,falling,quiet)
 }finally{seed=combatSeed}
}
