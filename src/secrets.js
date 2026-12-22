// One-off discoveries belong to the current city. The normal inventory owns every reward.
const Secrets=(()=>{
 const tracks=new Map(),caches=[],frame=M();
 let pad=null,world=null,probe=0,broken=-1;
 const cloud='中国—欧洲中心 · 云端塔';
 // Structural bands, not decorative window rows. Numeric prizes are vehicle keys.
 const rooms=[
    ['天府软件园 C11',6,'glaze'],['软件园 D5',9,10],
    ['软件园 A5',1,'arc'],['皇庭国际中心',23,17],
    ['天府双塔 · 北塔',9,'rift'],['远大购物中心 · 海湾大酒店',6,'storm'],
    ['蓝润置地广场 · T1',7,11]
 ];
 const violet=0xc879ff,cyan=0x35f2df;
 const spare={glaze:13,arc:12,storm:14,rift:17};
 const tint=p=>typeof p.gift==='number'?cyan:violet;
 function clear(){
    tracks.clear();caches.length=0;pad=world=null;probe=0;broken=-1;
    for(let i=parkedRigs.length-1;i>=0;i--)if(parkedRigs[i].invOrigin==='skydeck')parkedRigs.splice(i,1)
 }
 function helipad(b){
    // The north half of the observation deck is clear of the lift, seats and balustrade.
    const [x,z]=worldPair(b,0,-8.31),y=RigRide.surfaceAt(x,z,b.H+.15);
    if(abs(y-b.H)>.13||obAt(x,y+.028,z,5.85,3.4,.03))return;
    const tiles=b.all.filter(o=>o.type==='floor'&&o.solid&&abs(o.y+o.h*.5-y)<.1&&
       abs(o.x-x)<o.w*.5+6.11&&abs(o.z-z)<o.d*.5+6.11);
    if(!tiles.length||tiles.some(o=>o.dead||o.falling))return;
    // Face the software park, leaving the approach from the lift clear of the tail.
    const c=parkAt({x,y,z,id:16,theta:1.16-b.rot},'skydeck');
    // Use the same support solver as player-landed aircraft. A destroyed roof lets it fall.
    const s=RigRide.mount(c);
    s.resting=true;
    pad={x,y,z,b,tiles}
 }
 function start(g){
    clear();world=stats;
    const tower=houses.find(b=>b.name===cloud);
    if(tower&&tower.active===tower.levels)helipad(tower);
    if(g.free)return;
    for(const [name,l,gift] of rooms){
       const b=houses.find(o=>o.name===name&&!o.placed);
       if(!b||b.active<=l)continue;
       const walls=b.all.filter(o=>o.l===l&&o.type==='wall'&&!o.dead&&!o.falling);
       if(!walls.length)continue;
       const y=walls.reduce((h,o)=>h+o.y,0)/walls.length;
       tracks.set(b,{b,l,gift,y,hit:null})
    }
    // Away from the arrival points and existing loose souvenirs.
    for(const [x,z,gift] of [[-2287-xilingShift,-1384,6],[-1764,-2793,15]]){
       const y=terrainDeck(x,z);
       if(!obAt(x,y+.03,z,.76,1.78))caches.push({x,z,y,gift,age:0,landed:true})
    }
 }
 // Only real fractures count. Generating a stairwell also retires floor tiles.
 function breach(o,center){
    const t=tracks.get(o.b);
    if(!t||t.hit||!guard||world!==stats)return;
    if(o.type!=='core'&&o.type!=='wall'&&o.type!=='floor'&&o.type!=='bearing')return;
    if(o.l!==t.l&&!(o.type==='bearing'&&abs(o.y-t.y)<t.b.step*.48))return;
    t.hit={x:center?.x??o.x,z:center?.z??o.z}
 }
 function outlet(t){
    const {b,y}=t,c=t.hit||b.last||vehicle||player;
    const dx=c.x-b.x,dz=c.z-b.z,u=dx*b.co-dz*b.si,v=dx*b.si+dz*b.co;
    const faces=[[1,1,u/b.w],[1,-1,-u/b.w],[0,1,v/b.d],[0,-1,-v/b.d]].sort((a,b)=>b[2]-a[2]);
    // Choose a clear path from the breached facade to a dry stretch of street.
    for(const [east,sign] of faces){
       const width=(east?b.d:b.w)*.5-1.72,edge=(east?b.w:b.d)*.5;
       for(const shift of [0,4,-4,9,-9]){
          const lateral=clamp((east?v:u)+shift,-width,width);
          const point=d=>worldPair(b,east?sign*(edge+d):lateral,east?lateral:sign*(edge+d));
          let [x0,z0]=point(1.38);
          for(const r of [10,7,14,18,22]){
             const [x,z]=point(r),level=terrainDeck(x,z);
             if(level<-.1||level>2||overWater(x,z)||obAt(x,level+.03,z,.87,2.32,.09))continue;
             if(RigRide.surfaceAt(x,z,y+2)>level+.45)continue;
             if(obAt(x0,y,z0,.55,1.16))[x0,z0]=point(2.58);
             if(obAt(x0,y,z0,.55,1.16)||obAt((x+x0)*.5,y,(z+z0)*.5,.6,1.35))continue;
             return {x0,z0,x,z,level}
          }
       }
    }
    // A player-built compound can occupy all four sides.
    const [x,z]=clearSpot(b.x+b.w*.5+11,b.z,.93);
    return {x0:x,z0:z,x,z,level:terrainDeck(x,z)}
 }
 function release(t){
    tracks.delete(t.b);
    const {x0,z0,x,z,level}=outlet(t),gift=t.gift,y=t.y;
    const p={x:x0,y,z:z0,x0,z0,tx:x,tz:z,level,vy:2.6,age:0,landed:false,gift};
    caches.push(p);
    if(blip(p,vehicle||player)<182){
       ring(V(x0,y+.5,z0),3.7,tint(p),.63);
       if(!guard.rushMode&&now>=until)toast(typeof gift==='number'?'发现隐藏载具箱 · 靠近拾取':'发现隐藏装备箱 · 靠近拾取',2.24)
    }
 }
 function grant(p){
    const g=guard,gift=p.gift;
    // Keep discoveries meaningful for advanced players without demoting existing gear.
    const grade=typeof gift==='string'?max(arsenal[gift].lo,4):0;
    const k=grade&&g.unlocked[gift]>=grade?spare[gift]:gift;
    const key=(typeof k==='number'?'car-':'path-')+k;
    if(!Pack.canGain(g,key))return false;
    let msg;
    if(typeof k==='number'){
       creditRide(g,k);
       msg=(gift!==k?'重复装备换得 ':'')+rideName(k)+' 蓝图 +1 · 共 '+g.stock[k]+' 份';
       g.found.planV=(g.found.planV||0)+1
    }else{
       // Award a separate path. Never substitute a crown, trial shot or challenge flag.
       const rank=g.unlocked[k]=grade;
       Pack.gained(g,key);
       const active=!vehicle&&g.slot===0&&g.path===k;
       if(!active&&g.path===k)g.gear=gearStats(k,g.level);
       msg=(active?'已装备 ':'已入包 ')+rankName(arsenal[k],rank)+' Lv.'+rank;
       if(!active)msg+=touchUI?' · 背包切换':' · I 切换'
    }
    g.found.secret=(g.found.secret||0)+1;
    g.pickup=msg;g.pickFor=3.08;g.bloom=.22;
    toast(msg,2.8);sfx('chime');syncUI();
    ring(V(p.x,p.y+.47,p.z),2.82,tint(p),.42)
 }
 function ground(p){
    // Recheck the footprint after impacts. A new crater or a placed block must not
    // leave a box buried in rubble or stranded on a missing road tile.
    for(let j=0;j<115;j++){
       const a=j*2.4,r=j<76?1.63*sqrt(j):14.3+(j-76)*.93,x=p.x+r*cos(a),z=p.z+r*sin(a),y=terrainDeck(x,z);
       if(y<-.09||y>p.y+2.3||obAt(x,y+.04,z,.72,1.88,.34))continue;
       p.x=x;p.z=z;
       return max(y,floorAt(x,y+.04,z,.13))
    }
    const [x,z]=clearSpot(p.x,p.z,.86);
    p.x=x;p.z=z;
    return terrainDeck(x,z)
 }
 function tick(dt){
    if(!guard||guard.ended||!dt)return;
    if(world!==stats)start(guard);
    probe-=dt;
    const check=probe<=0||broken!==stats.broken;
    if(check){
       broken=stats.broken;probe=.38;
       if(pad&&pad.tiles.some(o=>o.dead||o.falling))pad=null
    }
    for(const t of tracks.values())if(t.hit||t.b.active<=t.l)release(t);
    const c=vehicle||player;
    for(let i=caches.length-1;i>=0;i--){
       const p=caches[i];
       p.age+=dt;
       if(!p.landed){
          // An impact can excavate the intended landing point while the canopy is open.
          // Glide to the new surface over several frames, preserving downward motion.
          if(check){
             const target={x:p.tx,z:p.tz,y:p.level};
             p.level=ground(target);
             if(target.x!==p.tx||target.z!==p.tz){
                p.x0=p.x;p.z0=p.z;p.tx=target.x;p.tz=target.z;
                p.turn=p.age-dt;p.glide=clamp(blip(p,target)*.124,.24,2.25)
             }
          }
          const u=clamp((p.age-(p.turn||0))/(p.glide||1.24)),f=p.glide?u*u*(3-2*u):u*(2-u);
          p.x=mix(p.x0,p.tx,f);p.z=mix(p.z0,p.tz,f);
          p.vy=max(-26,p.vy-dt*14.8);
          if(p.glide&&u<1)p.vy=max(p.vy,-max(0,p.y-p.level)/((1-u)*p.glide+dt));
          p.y+=dt*p.vy;
          if(p.y>p.level+.03||u<1)continue;
          p.y=ground(p);p.landed=true;
          if(blip(c,p)<170)ring(V(p.x,p.y+.12,p.z),3.24,tint(p),.52)
       }else if(check&&blip(c,p)<120)p.y=ground(p);
       if(p.age<.33||guard.rushMode||guard.free||gate||director||guard.hp<=0)continue;
       if(abs(c.y-p.y)>1.94||blip(c,p)>2.39)continue;
       if(grant(p)!==false)caches.splice(i,1)
    }
 }
 function deck(){
    const {x,y,z,b}=pad;
    // Paint rides just above the two existing, independently breakable deck slabs.
    const dark=0x233e50,white=0xf5f4df,saffron=0xffbd38;
    trs(frame,x,y+.007,z,1,1,1,b.rot);
    model(frame,0,-.003,0,12.62,.007,12.62,dark,4,0,0,0,wheel);
    for(let i=0;i<40;i++){
       const a=TAU*i/40,u=sin(a),v=cos(a);
       model(frame,5.77*u,.004,5.77*v,.94,.009,.265,saffron,5,a);
       if(i%5===0){
          model(frame,5.22*u,.007,5.22*v,.261,.012,.591,white,4,a);
          model(frame,6.18*u,.025,6.18*v,.402,.041,.111,i===0?0xff8867:0x88fff3,7,a)
       }
    }
    for(const s of [-1,1])model(frame,2.23*s,.004,0,.84,.009,6.07,white,4);
    model(frame,0,.004,0,3.71,.009,.84,white,4)
 }
 function box(p){
    const {x,y,z,age,landed}=p,c=tint(p),key=c===cyan;
    const gold=0xffc46b,ink=0x14243b,white=0xe9fcff;
    const a=landed?.25:age*1.07;
    trs(frame,x,y,z,1,1,1,a,landed?0:.13*sin(age*3.78));
    model(frame,0,.453,0,1.11,.853,.976,ink,4);
    for(const h of [.087,.809]){
       model(frame,0,h,0,1.175,.155,1.022,0x52627a,4);
       model(frame,0,h+.04,0,1.203,.045,1.049,c,7)
    }
    for(const s of [-1,1]){
       model(frame,s*.384,.465,0,.109,.915,1.084,0x9caabe,4);
       model(frame,s*.384,.55,0,.13,.153,1.109,gold,5);
       model(frame,s*.566,.456,0,.07,.208,.678,c,7);
       model(frame,0,.449,s*.494,.313,.312,.08,c,7,0,0,.785);
       model(frame,0,.449,s*.503,.163,.158,.09,ink,4,0,0,.785)
    }
    model(frame,0,.897,0,.275,.08,.811,c,7);
    if(landed){
       const h=1.479+.085*sin(age*3.78);
       trs(frame,x,y+h,z,1,1,1,age*1.9);
       if(key){
          for(const s of [-1,1]){
             model(frame,s*.16,.181,0,.087,.387,.104,c,7);
             model(frame,0,.181+s*.147,0,.318,.091,.104,c,7)
          }
          model(frame,0,-.216,0,.103,.417,.104,c,7);
          model(frame,.087,-.345,0,.203,.093,.104,c,7)
       }else{
          model(frame,0,0,0,.444,.444,.444,c,7,.48,.749,.711);
          for(let j=0;j<4;j++)model(frame,.34*cos(j*HPI),.34*sin(j*HPI),0,.158,.09,.083,white,7,0,0,j*HPI)
       }
       for(let j=0;j<5;j++){
          const q=(age*.72+j*.2)%1;
          model(frame,.718*cos(j*2.4),1.99*q-1.19,.723*sin(j*2.4),.067,.217,.066,c,7)
       }
       if(hypot(camera.position.x-x,camera.position.z-z)>14)model(frame,0,1.37,0,.101,2.27,.101,c,7)
    }else{
       // A segmented, softly curved canopy opens above the falling chest.
       const d=clamp((age-.13)*2.84)*clamp((y-p.level)*.23);
       if(d<.04)return;
       const h=.91+2.36*d;
       for(let i=-3;i<=3;i++){
          model(frame,i*.507*d,h-.096*i*i*d,0,.546*d,.146,2.162*d,
             i===0?ink:i%2?c:white,i%2?7:4,0,0,-i*.351)
       }
       for(const s of [-1,1])for(const k of [-1,1]){
          model(frame,s*(.38+.594*d),.92+.704*d,k*(.372+.273*d),.046,1.931*d,.046,white,4,0,k*.355,-s*.662)
       }
    }
 }
 function draw(){
    if(!guard||world!==stats)return;
    const eye=camera.position;
    if(pad&&abs(eye.y-pad.y)<128&&blip(pad,eye)<173)deck();
    for(const p of caches){
       const limit=p.landed?122:320;
       if(abs(eye.y-p.y)<limit&&blip(p,eye)<limit)box(p)
    }
 }
 return {clear,start,breach,tick,draw}
})();
