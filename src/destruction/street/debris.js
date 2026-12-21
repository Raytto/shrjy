 // Decouple the extra visual effects from the game's encounter and reward random streams.
 function burst(t,x,y,z,kind,n,loud){
   const eye=vehicle||player||camera.position;
   const cpos=camera.position;
   if(min((x-eye.x)**2+(z-eye.z)**2,(x-cpos.x)**2+(z-cpos.z)**2)>max(76,budget.liveDistance)**2)return;
   const old=seed;
   seed=Math.imul(t.tag.serial+1,97889)^floor(t.age*720+899);
   const k=t.tag.kind,fx=kind==='electric',dense=kind==='glass',ground=kind==='ground';
   const palette=fx?[0xfff4bb,0xf99746,0xcdeaff]:
     dense?[0x657878,0xc1e8ed,0x293c46,0xe1dfc1]:k==='barrier'?[orange,cream,iron]:[post,0x677779,0x313d42];
   try{
      const p=V(x,y,z),count=max(2,round(n*(.48+budget.amount*.52)));
      if(fx)glow(p,1.66,0xbbe7ff,.12);
      for(let i=0;i<count;i++){
         const c=palette[i%palette.length];
         if((fx||ground||k==='sign')&&i<12)spark(p,rr(1.7,fx?8.31:4.69),c);
      }
      for(let j=0;j<(ground?4:2);j++){
        smoke(x,y,z,rr(-.69,.69),rr(.82,1.92),rr(-.53,.53),ground?1.62:.91,rr(.29,.64),
           fx?0xacbbbe:0xbcb7a5,ground?.36:.29)
      }
      if(loud&&sim>=limitSound&&(x-eye.x)**2+(z-eye.z)**2<49*49){
         limitSound=sim+.082;
         const gain=clamp(.58-hypot(x-eye.x,z-eye.z)/104,.08,.58);
         if(fx){tone(851,172,.096,.082*gain,'triangle');hiss(5230,1070,.217,.39*gain)}
         else if(dense){hiss(5380,1051,.33,.64*gain);tone(1412,772,.179,gain*.095,'sine')}
         else if(ground){tone(142,41,.36,gain*.42);tone(510,186,.317,gain*.11,'triangle');hiss(1308,106,.213,gain*.62)}
         else hiss(913,351,.154,gain*.21)
      }
   }finally{seed=old}
 }
 function react(t,strength){
    const tag=t.tag;
    if(typeof streetReaction==='function'&&sim-tag.last>.4){
       tag.last=sim;streetReaction(tag.o.x,tag.o.z,tag.kind,clamp(strength,.2,1))
    }
 }
 // Fracture selected original rows and remove them from the moving frame.
 // For a tipping light, cut at the transformed pose at the release time.
 function splitRows(t,list,base,at,pick,limit=5){
    const o=t.tag.o,old=seed;
    if(PropDebris.far(o.x,o.z))return list;
    seed=Math.imul(t.tag.serial+1,97889)^floor(t.age*720+899);
    try{
       return list.filter((r,i)=>{
          if(limit<=0||!pick(r,i))return true;
          limit--;
          const lit=r.t===7;
          // Preserve the glass itself but turn off its powered surface.
          const q=base?{...r,m:M().multiplyMatrices(base,r.m),t:lit?6:r.t}:r;
          SourceCut.row(lit?{...o,fracture:'glass'}:o,q,at,2.6+4.4*t.power,false,!!impact);
          return false
       })
    }finally{seed=old}
 }
 function furniture(t,at){
    const {tag,dx,dz,power}=t,{o,kind,y0}=tag,L=o.draw,n=power*3.24+1.36,side=dx*dz>0?1:-1;
    const groups=kind==='bin'?[L.slice(0,-2),splitRows(t,L.slice(-2),null,at,(r,i)=>i===0)]:
       kind==='barrier'?[L.slice(0,3),L.slice(3,6),splitRows(t,L.slice(6),null,at,()=>true,8)]:
       [splitRows(t,L,null,at,(r,i)=>r.t===51||i===2)];
    for(let i=0;i<groups.length;i++){
       const lid=kind==='bin'&&i===1,angle=lid?1.17*side:0;
       const u=cos(angle)*dx+sin(angle)*dz,v=cos(angle)*dz-sin(angle)*dx;
       const goal=kind==='bin'&&!lid||kind==='barrier'?HPI:0;
       makeGroup(t,groups[i],null,0,.016,0,u,v,0,lid?7.7:5.31,
           n*(lid?1.21:.89),lid?4.78:1.91+power*1.57,goal)
    }
    burst(t,o.x,y0+min(1.44,o.h*.54),o.z,kind==='bin'?'ground':'wood',kind==='bin'?16:9,true);
    if(kind==='bin'){
       // Light litter has a longer flight than the metal case.
       smoke(o.x,o.y+.44,o.z,dx,1.46,dz,.76,.55,0xdddec6,.29)
    }
 }
 function separate(t){
    const {tag,dx,dz,power,parts:p}=t,o=tag.o;
    const k=tag.kind;
    swing(t,transform);
    const h=p.head.length?pocket(p.head):{x:o.x,y:o.y+o.h*.49,z:o.z};
    let q=V(h.x,h.y,h.z).applyMatrix4(transform);
    const speed=1.11+power*2.27;
    for(const [list,u,goal] of [[p.head,1,k==='lamp'?0:HPI],[p.secondary,.83,0],[p.arm,.49,0]]){
       if(!list.length)continue;
       const frame=splitRows(t,list,transform,q,(r,i)=>r.t===7||i===0&&list.length>1);
       makeGroup(t,frame,transform,0,.02,0,dx,dz,t.angle,t.vel*u,speed*u,.4*power,goal)
    }
    burst(t,q.x,q.y,q.z,k==='sign'?'glass':'electric',k==='signal'?11:8,true);
    t.loose=true;snaps++
 }
