 // A light arm or traffic signal may cross several grid cells beyond
 // its pole. Include those cells, while retaining the original pivot
 // and the small foot of the pole for ground and support queries.
 function fit(o){
    if(o.roadBounds||!o.draw.length)return;
    const b=o.roadBounds=pocket(o.draw);
    o.fixture=true;
    for(let i=floor((b.x-b.w)/4);i<=floor((b.x+b.w)/4);i++)
       for(let j=floor((b.z-b.d)/4);j<=floor((b.z+b.d)/4);j++){
          const key=cellID(i,j);
          let cell=grid.get(key);
          if(!cell)grid.set(key,cell=[]);
          if(!cell.includes(o))cell.push(o)
       }
 }
 // Split a run of authored deck fixtures into its own anchor. No rendering
 // instances are copied. Losing the supporting deck also detaches its parts.
 function take(parent,first,kind,material='metal'){
    const draw=parent.draw.splice(first);
    if(!draw.length)return;
    const b=pocket(draw),lamp=kind==='lamp',m=originalElements(draw[0]);
    const o=lamp?anchor(null,'pole',m[12],m[13],m[14],abs(m[0])+abs(m[8]),abs(m[5]),abs(m[2])+abs(m[10]),draw[0].c):
       anchor(null,'guardrail',b.x,b.y,b.z,b.w*2,b.h*2,b.d*2,draw[0].c);
    o.draw=draw;o.roadPiece=kind;o.fracture=material;
    if(lamp)o.roadKind='lamp';
    if(kind==='curb'||kind==='bollard')o.lowSolid=true;
    (parent.footRails||(parent.footRails=[])).push(o);
    fit(o);
    return o
 }
 // Walking and chassis contacts use the same component boxes as ray hits.
 // Test height first, then project the circle onto the local horizontal axes.
 // Clip the vertical interval as well for sloping handrails and arch stays.
 function touches(o,x,y,z,r,h,step){
    const b=o.roadBounds,lo=y+(o.lowSolid&&!o.shelter?min(step,.13):step),hi=y+h-.04;
    if(abs(x-b.x)>r+b.w||abs(z-b.z)>r+b.d||lo>b.y+b.h||hi<b.y-b.h)return false;
    for(const row of o.draw){
       const e=row.m.elements,H=(abs(e[1])+abs(e[5])+abs(e[9]))*.5;
       if(lo>e[13]+H||hi<e[13]-H)continue;
       const s=hypot(e[0],e[2]),a=s>.0001?e[0]/s:1,c=s>.0001?e[2]/s:0;
       const X=x-e[12],Z=z-e[14];
       const u=max(0,abs(X*a+Z*c)-.5*(s+abs(e[4]*a+e[6]*c)+abs(e[8]*a+e[10]*c)));
       if(u>=r)continue;
       const v=max(0,abs(Z*a-X*c)-.5*(abs(e[6]*a-e[4]*c)+abs(e[10]*a-e[8]*c)));
       if(u*u+v*v>=r*r)continue;
       if(abs(e[1])+abs(e[9])<.0001)return true;
       let a0=lo-e[13],a1=hi-e[13];
       for(let i=0;i<=8;i+=4){
          const Y=e[i+1];
          if(abs(Y)<.000001)continue;
          const W=hypot(e[i],e[i+2]),radius=(W*W+Y*Y)*.5+r*W;
          const d=e[i]*X+e[i+2]*Z;
          a0=max(a0,((Y<0?radius:-radius)-d)/Y);
          a1=min(a1,((Y<0?-radius:radius)-d)/Y)
       }
       if(a0<=a1)return true
    }
    return false
 }
 // Keep the public station anchor on its canopy: transit skips a demolished
 // shelter, but a missing seat or window must not cancel the bus service.
 function shelter(o){
    const rows=o.draw,groups=o.shelterRows,stop={posts:[],panes:[],roof:o};
    delete o.shelterRows;
    for(let i=0;i<groups.length;i++){
       const {role,material,first}=groups[i],list=rows.slice(first,groups[i+1]?.first??rows.length);
       if(!list.length){if(role==='roof')o.dead=true;continue}
       const b=pocket(list),q=role==='roof'?o:anchor(null,'stop',b.x,b.y,b.z,b.w*2,b.h*2,b.d*2,list[0].c);
       if(q===o)Object.assign(o,{x:b.x,y:b.y,z:b.z,w:b.w*2,h:b.h*2,d:b.d*2});
       q.draw=list;q.fracture=material;q.shelter=stop;q.fitting=role;
       if(role==='post')stop.posts.push(q);
       else if(role==='pane')stop.panes.push(q);
       else stop[role]=q;
       if(role==='bench'){
         const m=list[0].m.elements;
         addOutdoorSeat(q,atan2(m[8],m[10]),'公交站 · 候车长椅',.16)
       }
       fit(q)
    }
 }
 function failSupport(o,at,force){
    const s=o.shelter;
    if(s.checking)return;
    s.checking=true;
    const drop=q=>{if(q&&!q.dead)explodePiece(q,at,min(force,5),false,true)};
    try{
       if(s.base?.dead){
          for(const post of s.posts)drop(post);
          drop(s.bench)
       }
       // The canopy spans at least two posts. Glazing hangs between the
       // first pair; the route board has its own support at the other end.
       if(s.posts.filter(q=>!q.dead).length<2)drop(s.roof);
       if(s.posts[0]?.dead&&s.posts[1]?.dead)for(const pane of s.panes)drop(pane);
       if(s.posts[2]?.dead&&s.roof.dead)drop(s.display)
    }finally{s.checking=false}
 }
 function enroll(o,kind,fresh=false){
    if(o.shelterRows)shelter(o);
    else fit(o);
    const tag=o.streetTag={o,kind,serial:all.length,y0:o.y-o.h*.5,live:null,local:fresh,knocks:0,last:-99};
    all.push(tag);if(fresh)added.push(tag);return tag
 }
 function reset(){
    sealRoadTrim();
    hidden=snaps=flicks=settled=bumped=limitSound=nextCross=items=0;impact=null;
    all.length=active.length=scatter.length=crossings.length=added.length=0;
    for(const o of parts){
       if(o.b||o.dead||o.falling)continue;
       if(!o.solid&&o.draw.length&&(o.type==='girder'||o.roadPiece)){
          o.solid=true;o.roadPiece||='arch';o.fracture='metal';fit(o)
       }
       if(o.roadKind)enroll(o,o.roadKind,true);
       else if(o.type==='pole'&&o.color===0x23313a&&o.w===.34)enroll(o,abs(o.h-5.87)<.03?'signal':'lamp');
       else if(o.type==='pole'&&o.color===0x3b555b&&o.h===5.18)enroll(o,'sign');
       else if(o.type==='bench'&&o.color===0xbc8050&&o.h===.187)enroll(o,'bench')
    }
 }
