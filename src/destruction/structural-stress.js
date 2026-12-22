function settleConnections(b,p){
 if(!b.bridges)return;
 for(let {other,bridge,attachment} of b.bridges){
   if(b.active>attachment||bridge.fall||!bridge.active||SchoolGuard.target(bridge))continue;
   bridge.left[0]=0;bridge.hit[0]=1;
   testSupport(bridge,p)
 }
}
function testSupport(b,p,secondary=false){
 if(b.fall||!b.active||SchoolGuard.target(b))return;
 const cut=Interior.check(b,p,secondary);
 if(cut===false){Interior.flush(b);return}
 for(let l=0;l<b.active;l++){
  if(cut){
    if(l!==cut.l)continue;
    Interior.onFall(b,cut)
  }else{
    if(!b.counts[l])continue;const strength=b.left[l]/b.counts[l];
    if(strength>.649&&(b.hit[l]||0)<.881)continue
  }
  const dx=(cut?.x??p.x)-b.x,dz=(cut?.z??p.z)-b.z;
  const a=atan2(dx,dz)+rr(-.12,.12),v=V(sin(a),0,cos(a));
  const pivot=V(b.x+v.x*b.w*.32,(b.fallHeight??((b.basement||0)+l*(b.step||storey)))+.14,b.z+v.z*b.d*.32);
  const mode={b,l,pivot,v,secondary,axis:V(v.z,0,-v.x),t:0,list:[],landed:false,speed:rr(.93,1.07)};
  for(let o of b.all)if(!o.dead&&!o.falling&&o.l>=l){
    o.falling=true;o.init=V(o.x,o.y,o.z);mode.list.push(o)
  }
  if(!mode.list.length){b.active=l;if(b.parking)D4Access.sync();settleConnections(b,p);return}
  buckle(mode,p);b.fall=mode;b.active=l;if(b.parking)D4Access.sync();cascades.push(mode);stats.toppled++;
  if(typeof CityLife!=='undefined')CityLife.alarmNoise?.(b,'collapse');
  settleConnections(b,p);
  award((b.levels-l)*920,b.unmarked?'结构失稳':b.name+' · 结构失稳');
  sfx('fall',clamp(53/(camera.position.distanceTo(pivot)+15),.08,.93),pivot);shaking=max(shaking,.12);break;
 }
}
// Creature actions never excavate the surface, even on a second hit or at a hillside.
function monsterStrike(p,r,amp){
 return strain(p,r,amp,true,false,true)
}
function strain(p,r,amp,quiet=false,impact=false,creature=false,shot=null){
 if(RaceProtection.absorb(p,r)||SchoolGuard.target(shot?.parcel,p))return 0;
 if(Online.arena&&!Arena.live)return 0;
 Interior.prime(p,r);
 const protectGround=impact||creature;
 const lots=protectGround?0:RubbleNet.lotBlast(p,r,amp,shot);
 let victims=[],roof=new Set();
 if(!protectGround)pavementHits(p,r*.57,victims);
 region(p.x,p.z,r+3.8,o=>{
  if(protectGround&&(o.type==='pave'||o.deck)||RaceProtection.part(o)||SchoolGuard.target(o))return;
  let d=o.fixture&&!o.falling&&r<1.72?Scenery.gap(o,p):pointGap(p,o);
  if(o.cityProp&&o.over)d=min(d,pointGap(p,o.over));
  else if(o.treeTop)d=min(d,pointGap(p,o.treeTop));
  else if(o.type==='tree')d=min(d,hypot(o.x-p.x,o.y+o.h*.5-p.y,o.z-p.z)-1.9);
  let scale=o.type==='pave'?.57:o.type==='core'?.86:1;
  if(o.multi&&o.draw.length>1&&(o.type==='wall'||o.type==='floor'||o.type==='lintel')&&
     (d>r-3.64||r<2)&&d<r+3&&victims.length<420){
     if(!shot)Members.detach(o,p,r,victims);
     if(!Members.touches(o,p.x,p.y-r,p.z,r,r*2+.04,0))return;
  }
  if(o.multi&&o.draw.length===1&&!o.falling&&r<2&&!Members.touches(o,p.x,p.y-r,p.z,r,r*2+.04,0))return;
  if(d<=r*scale){
     // A small blast or a car brushing a long facade must not detach
     // the complete wing. Floors, columns and tiny props keep their rules.
     const local=o.b&&o.type==='wall'&&!o.interior&&!o.fixture&&max(o.w,o.d)>max(3.7,2*r);
     if(!local&&(impact||r<1.52)||r>15.8||victims.length>428||!BrokenRim.hit(o,p,r,victims,shot))victims.push(o);
     if(o.b)roof.add(o.b)
   }
 });
 for(const a of cascades)for(const o of a.list)if(!o.dead&&pointGap(p,o)<r&&!SchoolGuard.target(o))victims.push(o);
 breakCount=victims.length;
 let closest=null,gap=Infinity;
 for(const o of victims){
   if(!o.dead&&!o.falling&&(!quiet||impact)){
     const d=pointGap(p,o);
     if(d<gap){gap=d;closest=o}
   }
   explodePiece(o,p,amp,o.falling,quiet,impact,r)
 }
 if(closest)TownSound.material?.(closest,amp,PropDebris.material(closest));
 breakCount=0;
 for(const b of roof){
   if(b.fall||SchoolGuard.target(b))continue;
   let l=clamp(floor(p.y/(b.step||storey)),0,b.levels-1);
   // Cross-floor shock travels further through medium-span low rises when
   // successive hits open one side of the same connected wing.
   const shake=!protectGround&&amp>=12&&r>=7.9&&b.levels<=8&&b.H>=8&&max(b.w,b.d)<=108?(b.kind==='campusCourt'?2.67:1.85):1;
   for(let k=max(l-1,0);k<=min(b.levels-1,l+1);k++){
     let loss=1-b.left[k]/b.counts[k];
     if(loss>.03)b.hit[k]=(b.hit[k]||0)+(loss*.84+.073)*(r/5.1)*(k===l?1:.56)*shake;
   }
   testSupport(b,p);
 }
 for(let o of track)if(!o.dead&&!(creature&&o.deck)){
  const connected=!o.supports||o.supports.some(r=>!r.dead);
  if(!connected)explodePiece(o,p,4)
 }
 let rocks=0;
 if(!protectGround&&(CDTerrain.plain(p.x,p.z)||CDRoads.embedded(p.x,p.z)||
    ((p.x-r<west||p.y-r<-.99||ParkRelief.near(p.x,p.z))&&p.z<coast||Longquan.land(p.x,p.z))&&p.y>Peak.floorY-.02)){
   rocks=cutStone(p,r,amp,quiet,!!shot)
 }
 if(victims.length||rocks){TownSound.crack(p,victims,rocks,impact);PlazaFlocks.shock(p,r);shadowDirty=true;reflectDirty=true;bedDirty=true;if(typeof StreetRelations!=='undefined')StreetRelations.alarm(p,r,victims.length+rocks,impact)}
 return victims.length+rocks+lots;
}
function cutStone(p,r,amp=6,quiet=false,street=false){
 if(RaceProtection.absorb(p,r+.07)||SchoolGuard.target(null,p))return 0;
 const saved=seed,send=Soil.emit(p,r,amp,quiet);
 const count=RubbleNet.metro(p,r,send,quiet)+(RubbleNet.active||street?RubbleNet.dig(p,r,send,quiet,street):
   Longquan.land(p.x,p.z)?Longquan.dig(p,r,send):Peak.dig(p.x,p.y,p.z,r,send));
 send.flush();seed=saved;
 if(!count)return 0;
 stats.earth=(stats.earth||0)+count;stats.broken+=count;
 const warm=p.y>=-1.21;
 smoke(p.x,p.y+.41,p.z,.09,.87,.02,clamp(r*1.81,1.2,5),1.56,warm?0xcca171:0xb5b1b6,.32);
 return count
}
// Foundations let go in bays. A narrow tower tips, low wings crumple in sequence.
function buckle(a,p){
 const {b,l,pivot,v}=a,H=max(1,b.H-pivot.y),foot=max(b.w,b.d,1),span=max(1,hypot(v.x*b.w,v.z*b.d)),
       column=!a.secondary&&b.fallHeight==null&&H>foot*1.19&&H>11;
 a.mast=column;a.height=H;a.span=span;a.bays=[];
 a.breakAt=p.clone();a.rate=clamp(.27*sqrt(47/H),.112,.315);
 const cells=new Map(),step=clamp(foot*.167,7.6,15),y0=pivot.y;
 let saved=seed;
 seed=(7909+round((b.x*31+b.z*17)*11)+l*7381)>>>0;
 if(column){
    pivot.x=b.x+v.x*b.w*.294;pivot.z=b.z+v.z*b.d*.294;
    a.rate=clamp(.279*sqrt(43/H),.096,.302);
 }
 for(const o of a.list){
    const ix=floor((o.x-b.x+step*.5)/step),iz=floor((o.z-b.z+step*.5)/step);
    const iy=floor((o.y-y0)/clamp(H*.163,8,21));
    const id=column?iy:(ix+8192)*16384+iz;
    let m=cells.get(id);
    if(!m){
      const x=b.x+ix*step,z=b.z+iz*step,D=hypot(x-p.x,z-p.z),lag=clamp(D/52,0,1.56);
      const q=atan2(p.x-x,p.z-z)+rr(-.59,.59),axis=V(cos(q),0,-sin(q));
      m={x,z,iy,matrix:M(),axis,dx:sin(q),dz:cos(q),offset:rr(.036,.116)+lag*rr(.91,1.19),slip:rr(-.69,.79),skew:rr(-.11,.21),
        speed:rr(4.66,7.76),spin:rr(.13,.325),tear:rr(.58,.98),delay:rr(.82,1.36),contact:false,elapsed:0,air:0,bottom:1e5};
      cells.set(id,m);a.bays.push(m)
    }
    m.bottom=min(m.bottom,o.y);
    o.bay=m
 }
 a.duration=column?sqrt(1.56/a.rate)+sqrt((span+27)/6.35)+1.27:
    2.57+sqrt((max(H,b.fallHeight||0)+79)/4.5);
 FallImpact.init(a);
 RubbleNet.collapse(a,p,a.late);
 seed=saved
}
