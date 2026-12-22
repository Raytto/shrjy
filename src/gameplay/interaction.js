function centerSight(){return sight(W*.5,H*.5)}
function sight(x,y){
 const p=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(camera.position).normalize();
 return scanRay(camera.position,p,153)
}
const blockUnit=1;
function adjacent(hit){
 const o=hit.o;if(!o?.draw||hit.d>44||o.type==='car'||o.type==='citizen')return null;
 const n=hit.n,g=blockUnit,half=g*.5,p=hit.p;
 let x=round(p.x),z=round(p.z),y=floor(p.y)+half;
 if(o.type==='block'){x=o.x+g*n.x;y=o.y+g*n.y;z=o.z+g*n.z}
 else if(n.y>.86||o.type==='pave')y=(o.type==='pave'||o.terrain?groundAt(x,z,p.y+.128):p.y)+half;
 else if(n.y<-.86)y=p.y-half;
 else if(abs(n.x)>.7)x=p.x+Math.sign(n.x)*half;
 else if(abs(n.z)>.7)z=p.z+Math.sign(n.z)*half;
 if(x<CDTerrain.left||x>CDTerrain.right||z<CDTerrain.top||z>CDTerrain.bottom||y>530||y<Peak.floorY+.49)return null;
 if(abs(player.x-x)<.83&&abs(player.z-z)<.83&&player.y<y+.494&&player.y+1.65>y-.495)return null;
 if(obAt(x,y-.487,z,.484,.979,.014))return null;
 for(const c of cars)if(!c.dead&&abs(c.y+c.def.h*.5-y)<c.def.h*.5+.49&&abs(c.x-x)<(abs(cos(c.a))*c.def.w+abs(sin(c.a))*c.def.d)*.5+.43&&abs(c.z-z)<(abs(sin(c.a))*c.def.w+abs(cos(c.a))*c.def.d)*.5+.43)return null;
 return V(x,y,z);
}
function recycleWood(){
 if(blocks.length<144&&stat.mesh.count<stat.cap-744)return;
 const torn=new Set(blocks.filter(o=>o.dead));if(!torn.size)return;
 for(const b of torn)for(const r of b.draw)if(r.B===stat&&r.k>=0){
    stat.epoch[r.k]++;stat.returned.push(r.k);r.k=-1
 }
 const prune=arr=>{let n=0;for(let o of arr)if(!torn.has(o))arr[n++]=o;arr.length=n};
 const touched=new Set();
 for(let b of torn)for(let x=floor((b.x-.5)*.25);x<=floor((b.x+.5)*.25);x++)for(let z=floor((b.z-.5)*.25);z<=floor((b.z+.5)*.25);z++)touched.add(cellID(x,z));
 for(let k of touched)if(grid.has(k)){let arr=grid.get(k);prune(arr);if(!arr.length)grid.delete(k)}
 prune(parts);prune(blocks);stat.changed=true
}
function makeBlock(hit,remove=false){
 if(remove){
   const o=hit.o;if(!o||!o.draw)return;
   if(o.type==='block')explodePiece(o,hit.p,2.71,false,true);else strain(hit.p,.81,3.2,true);
   bedDirty=shadowDirty=true;sfx('bonk');return;
 }
 const p=adjacent(hit);
 if(!p){toast('对准地面或方块的空闲一侧',1.15);return}
 if(blocks.length%48===0||stat.mesh.count>=stat.cap-480)recycleWood();
 if(!roomForBuild(1)){toast('本区空间已满 · 拆掉一些后可继续');return}
 let [,t,c]=blockSet[blockID];
 const o=piece(null,'block',p.x,p.y,p.z,blockUnit-.003,blockUnit-.003,blockUnit-.003,c,t);blocks.push(o);bedDirty=shadowDirty=true;
 o.materialID=blockID;
 stats.placed++;award(51,'搭建');sfx('place');ring(p,1.39,0xffcd83,.24);lifting=.46;
}
function useAt(x,y,alt=false){
 if(player?.skate)return;
 if(typeof RiverSport!=='undefined'&&RiverSport.active())return;
 if(raceDriving()){RaceProtection.banned();return}
 if(Online.arena)return Arena.use(Number.isFinite(x)?x:W/2,Number.isFinite(y)?y:H/2);
 if(Online.active&&(!Online.connected||!Online.me.hp||Online.me.activity||![0,4].includes(guard?.slot)&&!(guard?.slot===5&&guard.planPick===2&&guard.mahjong)))return;
 if(Leisure.current())return;
 if(Takeover.active())return;
 if(Subway.active())return;
 if(typeof courtKey==='function'&&shootout)return;
 if(guard&&!paused&&!director&&!gate&&cool<=0){
   if((vehicle||OrbTeam.held())&&RaceProtection.banned())return;
   if(AutoEquip.held(guard)){
     if(!alt&&!RaceProtection.banned())AutoEquip.use(guard);
     return
   }
   if(vehicle?.wyrm)return Firefriend.breathe(vehicle,x,y);
   if(!Online.active&&vehicle&&typeof specialAction==='function'&&specialAction(x,y))return;
   if(!vehicle&&isPlacing(guard))return placeItem(placementRay(guard),alt);
   if(OrbTeam.held())return OrbTeam.cast(x,y);
   if(!vehicle&&!alt&&tool===3&&guard.slot===4&&StreetKick.kick('fist'))return;
   if(!vehicle&&!alt&&Angling.click(x,y))return;
   if(RaceProtection.banned())return;
   if(guard.slot===2)return novaFire(x,y);
   if(tool===0||vehicle)return fireGuard(x,y)
 }

 if(cool>0||paused||director||RaceProtection.banned())return;
 if(vehicle){const ray=sight(x,y);if(!castPulse(ray.p,0,5.25,!ray.o,ray.o))return;afterShot();cool=.61;return}
 const r=sight(x,y);
 if(tool===3){if(!SchoolGuard.banned(player)){bop(r.o?.type==='citizen'?r.o:null);cool=.32}return}
 if(tool===2){makeBlock(r,alt);cool=.19;return}
 // The vortex can also be cast into empty space. Only an actual contact
 // in the game world creates the pull, including in third person.
 if(!castPulse(r.p.clone(),tool,5.25,!r.o||!inPlaySpace(r.p),r.o))return;
 afterShot();
 cool=tool===0?.42:guard&&!guard.rushMode?3.02:.95;
}
function inPlaySpace(p){
 return p.y<=525&&p.y>=Peak.floorY-.12&&p.x>=CDTerrain.left-6&&p.x<=CDTerrain.right+8&&p.z>=CDTerrain.top-6&&p.z<=CDTerrain.bottom+8
}
