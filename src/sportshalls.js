// Non-ticketed street sports. Local +Z is the public face, +X the stair side.
// Amap POIs are references for the nearest dry, level verge in this city mesh.
// Keep IDs stable across resets. Coordinates are game metres, not GCJ-02.
const SportsHalls=(()=>{
 const halls=[
   // Public POI, door and frontage, fixed venue ID, colour and fascia glyphs.
   ['B0LR55B9N2','028台球俱乐部 · 环球店','028台球 · 环球店','益州大道中段599号',-1736.1,-1840.5,-1,1120,0x127162,'028'],
   ['B0JDOCCZ7K','9号车间台球','9号车间台球','佳宏北路39号',5016.5,-8430.5,1,1121,0xac4731,'09'],
   ['B0I06MRWE7','东辉星爵台球俱乐部','东辉星爵台球','绿地城1号门北侧',431.9,-24228.6,-1,1122,0x56407f,'DX'],
   ['B0JA1AN7XT','FD星牌台球俱乐部 · 犀浦体育公园店','FD星牌 · 犀浦店','龙梓街犀浦体育公园',-8037.9,-22634.7,1,1123,0x1b5583,'FD']
 ].map(([poi,name,short,address,x,z,dir,id,paint,mark])=>({poi,name,short,address,x,z,a:dir*HPI,id,paint,mark,tables:[]}));
 const street=[
   [-179.4,145,1,'D 区西路'],[219,-44.7,0,'学校北侧路'],[-1180.1,-1394.1,-2,'天府二街北支路'],[-1030,-234.6,2,'天府四街'],
   [-1433,-5481.4,-1,'益州大道'],[2921,-9623,2,'牛沙路'],[-2345.5,-11074,2,'洗面桥横街'],[584.3,-12876.2,1,'红星路二段'],
   [6369.6,-11040,-2,'槐花路'],[-624.2,-13077.5,-1,'东华门街'],[-436,-6769.9,1,'天和西二街'],[2742.2,-1784.2,0,'大安园路'],
   [-169.3,2926.7,-1,'雅和北一路'],[409.8,13562.8,-2,'广州路']
 ].map(([x,z,dir,road],i)=>({x,z,a:dir*HPI,road,id:1140+i}));
 const ink=0x172634,steel=0x42525f,brass=0xd9a557,light=0xffeab4,tile=0xced4c9,wood=0x673f2a,floorY=3.64;
 const clubSign=651;
 civicSigns[clubSign]=['台球俱乐部','2F    /    BILLIARDS','#113f3f','#fff1b8'];
 function near(x,z,r=0){
    for(const site of halls)if(abs(x-site.x)<r+9.55&&abs(z-site.z)<r+9.55)return true;
    for(const site of street)if(abs(x-site.x)<r+3.42&&abs(z-site.z)<r+3.42)return true;
    return false
 }
 function frame(q){
   const {x,z,a}=q,c=cos(a),s=sin(a);
   const point=(u,v)=>({x:x+u*c+v*s,z:z-u*s+v*c});
   function solid(type,u,y,v,w,h,d,color,t=0){
      return piece(null,type,x+u*c+v*s,y,z-u*s+v*c,w,h,d,color,t,0,a)
   }
   function trim(o,u,y,v,w,h,d,color,t=0,turn=0,roll=0,B=stat){
      form(o,x+u*c+v*s,y,z-u*s+v*c,w,h,d,color,t,a+turn,0,roll,1,1,1,B)
   }
   // The footprint stops feet at the frame without drawing a solid wood slab
   // all the way to the ground. Keep each item one collision/lifetime object.
   function frameBody(u,v,y,w,h,d,color){
      const p=point(u,v);
      return anchor(null,'wallInner',p.x,y,p.z,abs(c)*w+abs(s)*d,h,abs(s)*w+abs(c)*d,color)
   }
   return {point,solid,trim,frameBody}
 }
 // The walk-up prompt, collision target and map lifetime use the same object.
 function stop(o,q,title,pool){
    const h=pool?floorY:0,d=pool?1.71:2.34;
    return Object.assign(addOutdoorSeat(o,q.a,title,h),{
      kind:pool?'billiard':'ping',hallLabel:pool?q.short+' · 2F':q.road,
      x:o.x,z:o.z,y:h+(pool?.934:.793),py:h,px:o.x+sin(q.a)*d,pz:o.z+cos(q.a)*d,reach:pool?2.88:2.81
    })
 }
 function ping(q){
    const {solid,trim}=frame(q);
    const o=solid('wallInner',0,.723,0,1.525,.082,2.74,0x1962a0);
    // The support frame blocks low vehicles as well as a standing player.
    for(const s of [-1,1]){
       for(const t of [-1,1])trim(o,s*.593,.364,t*1.078,.091,.714,.091,steel);
       trim(o,s*.597,.324,0,.062,.071,2.19,0x386f85);
       trim(o,0,.657,s*1.31,1.495,.076,.056,light);
       trim(o,s*.745,.771,0,.024,.008,2.737,0xffffff);
       trim(o,0,.771,s*1.352,1.502,.008,.026,0xffffff);
       trim(o,s*.797,.817,0,.034,.213,.034,ink);
       trim(o,s*.375,.796,s*.899,.153,.039,.18,s<0?0xe05039:0x14232e,0,.17,0,greens);
       trim(o,s*.392,.791,s*1.027,.063,.031,.145,brass,0,.17)
    }
    trim(o,0,.771,0,.011,.008,2.719,0xfff7dc);
    trim(o,0,.84,0,1.594,.147,.017,ink);
    trim(o,0,.917,0,1.633,.018,.022,0xfdf8e2);
    trim(o,.211,.802,.789,.058,.058,.058,light,0,0,0,greens);
    q.table=stop(o,q,q.road+' · 街边乒乓球',false)
 }
 function pool(q,suite,u,v,n){
    const {solid,trim}=suite,y=floorY;
    const o=suite.frameBody(u,v,y+.46,2.93,.92,1.657,wood);
    trim(o,u,y+.744,v,2.93,.294,1.657,wood,51);
    trim(o,u,y+.584,v,2.811,.071,1.57,ink);
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        const x=u+s*1.218,z=v+t*.626;
        trim(o,x,y+.324,z,.206,.587,.206,wood,51);
        trim(o,x,y+.102,z,.219,.048,.219,brass);
        trim(o,x,y+.053,z,.234,.103,.234,ink)
      }
      trim(o,u,y+.638,v+s*.829,2.844,.032,.026,brass);
      trim(o,u,y+.931,v+s*.794,2.921,.121,.115,ink);
      trim(o,u+s*1.411,y+.931,v,.121,.121,1.673,ink);
      for(let j=-3;j<=3;j++)trim(o,u+j*.361,y+.999,v+s*.804,.026,.009,.032,light);
      for(const p of [-1.34,0,1.34])trim(o,u+p,y+.99,v+s*.728,.165,.028,.162,0x050e12,0,0,0,greens)
    }
    trim(o,u,y+.905,v,2.728,.038,1.493,n?0x136059:0x166c64);
    for(const [x,z,k] of [[-.826,.03,light],[.49,0,brass],[.568,.061,0xb42742],[.568,-.061,0x4080e5],[.65,0,ink],[.65,.12,0xefe058],[.65,-.12,0xdd763c]]){
       trim(o,u+x,y+.976,v+z,.092,.092,.092,k,0,0,0,greens)
    }
    trim(o,u-.377,y+.974,v+.455,1.523,.032,.032,light,0,.087);
    trim(o,u+.458,y+.977,v+.379,.362,.039,.039,wood,0,.087);
    const hood=solid('trim',u,y+2.577,v,2.089,.247,.503,q.paint);
    trim(hood,u,y+2.441,v,2.046,.045,.462,light,7);
    for(const s of [-1,1])trim(hood,u+s*.731,y+3.001,v,.036,.822,.034,ink);
    q.tables.push(stop(o,q,q.short+' · '+(n?'二':'一')+'号桌',true))
 }
 // Small illuminated monograms share one existing sign atlas tile across all venues.
 function glyphs(suite,o,word,u,y,v,k){
    const strokes={0:'abcdef',1:'bc',2:'abged',8:'abcdefg',9:'abfgcd',F:'afge',D:'abcfde',X:'hj'};
    const shape={a:[0,.48,.535,.087],b:[.265,.24,.087,.481],c:[.265,-.24,.087,.481],d:[0,-.48,.535,.087],
      e:[-.265,-.24,.087,.481],f:[-.265,.24,.087,.481],g:[0,0,.535,.087],h:[0,0,.092,1.09,.505],j:[0,0,.092,1.09,-.505]};
    for(let i=0;i<word.length;i++)for(const stroke of strokes[word[i]]){
       const [x,h,w,d,roll=0]=shape[stroke];
       const D=word[i]==='D',slope=D&&'bc'.includes(stroke)?(stroke==='b'?.28:-.28):roll;
       const shift=D&&'adbc'.includes(stroke)?-.069:0,span=D&&'ad'.includes(stroke)?w-.135:w;
       suite.trim(o,u+(x+shift+(i-(word.length-1)/2)*.806)*k,y+h*k,v,span*k,d*k,.035,light,7,0,slope)
    }
 }
 function buildHall(q){
    const suite=frame(q),{solid,trim}=suite,paint=q.paint;
    q.tables.length=0;
    // Keep the actual doorway at ground level and the entire staircase open.
    // 20 treads at .18 m reach the landing. The slab never covers the well.
    const base=solid('floor',0,-.034,0,12.8,.148,11.6,tile);
    const top=solid('floor',-1.524,floorY-.126,0,9.752,.252,11.6,0x475952);
    solid('floor',4.876,floorY-.126,-4.749,3.048,.252,2.102,0x475952);
    const ceiling=solid('floor',0,7.221,0,13.07,.285,11.86,steel);
    const rear=solid('wall',0,3.546,-5.679,12.8,7.085,.242,tile);
    for(const s of [-1,1]){
       solid('wall',6.281*s,3.546,0,.238,7.085,11.38,tile);
       const wall=solid('wall',3.8*s,1.361,5.658,5.2,2.722,.283,paint);
       trim(wall,3.812*s,1.474,5.825,4.411,1.79,.069,0x1a3544);
       trim(wall,3.812*s,1.503,5.878,4.198,1.601,.068,0x476477,6);
       for(let j=-1;j<=1;j++)trim(wall,3.812*s+j*1.127,1.491,5.931,.063,1.746,.052,ink);
       trim(wall,s*1.236,1.327,5.904,.083,2.59,.081,light,7);
       trim(base,s*.976,.049,4.212,.052,.014,3.056,paint);
       trim(ceiling,3.951*s,7.024,0,1.114,.044,8.118,light,7)
    }
    const facade=solid('wall',0,3.476,5.656,12.8,1.531,.288,ink);
    solid('wall',0,5.25,5.657,12.8,2.02,.222,0x2d4e56,6);
    const cornice=solid('wall',0,6.66,5.657,12.8,.84,.287,paint);
    trim(cornice,0,6.355,5.856,12.558,.036,.059,light,7);
    for(let i=-3;i<=3;i++)trim(cornice,i*1.986,5.255,5.818,.111,2.086,.102,steel);
    trim(facade,0,3.491,5.923,10.454,1.337,.277,paint);
    trim(facade,.057,3.484,6.079,5.618,1.284,.042,0xffffff,clubSign);
    glyphs(suite,facade,q.mark,-3.999,3.496,6.093,.759);
    glyphs(suite,facade,'2F',3.976,3.496,6.093,.857);
    trim(facade,0,2.687,6.133,3.468,.137,1.148,ink);
    trim(facade,0,2.603,6.472,3.164,.042,.066,light,7);
    for(const side of [-1,1]){
       const u=side*2.146;
       const pot=solid('wallInner',u,.236,6.424,.866,.454,.782,steel);
       trim(pot,u,.449,6.424,.918,.066,.83,brass);
       for(const j of [-1,0,1])trim(pot,u+j*.201,.649,6.424,.459,j?.519:.72,.61,j?0x468456:0x66994a,0,.13*j,-j*.385,greens)
    }
    // Leave a modest paved forecourt up to the landing, clear of the road.
    trim(base,0,.019,7.279,2.988,.031,3.12,tile);
    for(let i=0;i<4;i++)trim(base,0,.037,6.051+.716*i,2.987,.006,.012,steel);
    const stairWall=solid('wallInner',3.322,2.353,-.273,.154,4.626,6.871,steel);
    for(let i=0;i<20;i++){
       const h=(i+1)*.18,v=3.4-(i+.5)*.355;
       const step=solid('floor',4.794,.04+h*.5,v,2.792,h,.355,0x61727a);
       trim(step,4.794,.048+h,v+.159,2.731,.014,.028,i%4?tile:light,7);
       if(i%4===0)trim(stairWall,3.419,1.171+h,v,.062,.101,.326,light,7)
    }
    trim(stairWall,3.335,4.659,-.262,.211,.111,6.906,brass);
    const guard=solid('wallInner',3.322,4.151,4.368,.154,1.021,2.463,steel);
    trim(guard,3.335,4.659,4.368,.211,.111,2.463,brass);
    trim(rear,4.722,5.206,-5.508,2.225,1.547,.087,paint);
    glyphs(suite,rear,'2F',4.722,5.186,-5.438,.94);
    // Turn right at the desk. The path is wide enough for third-person turns.
    const desk=solid('wallInner',-.532,.591,.648,4.45,1.101,1.116,paint);
    trim(desk,-.532,1.167,.648,4.647,.085,1.224,wood,51);
    trim(desk,-.532,.682,1.23,4.316,.052,.049,light,7);
    trim(desk,-.532,1.942,.798,3.363,1.119,.137,ink);
    glyphs(suite,desk,'2F',-1.109,1.942,.904,.75);
    trim(desk,.297,1.949,.893,1.039,.083,.046,light,7);
    for(const s of [-1,1])trim(desk,.677,1.947+s*.128,.893,.381,.084,.046,light,7,0,-s*.745);
    trim(base,2.353,.055,4.008,4.692,.013,.072,paint);
    trim(top,-1.117,3.65,-4.609,7.206,.013,.074,brass);
    const rack=solid('wallInner',-4.646,4.844,-5.424,2.598,2.327,.259,wood,51);
    for(let i=0;i<8;i++)trim(rack,-5.59+.254*i,4.829,-5.241,.052,1.753,.052,i%2?brass:tile);
    for(const s of [-1,1])trim(rack,-4.695,4.857+s*.648,-5.19,2.274,.091,.137,ink);
    trim(rear,-.238,5.558,-5.512,5.451,1.424,.043,paint);
    trim(rear,-.238,5.57,-5.461,5.032,1.284,.043,0xffffff,clubSign);
    for(let i=0;i<2;i++){
       const v=i?2.618:-1.538;
       const chair=suite.frameBody(-5.542,v,3.942,1.044,.603,2.135,paint);
       trim(chair,-5.555,3.841,v,.853,.381,1.944,steel);
       trim(chair,-5.962,4.275,v,.211,.736,2.104,paint);
       for(const s of [-1,1]){
         trim(chair,-5.446,4.098,v+s*.465,.84,.197,.911,paint);
         trim(chair,-5.827,4.391,v+s*.465,.124,.412,.911,paint);
         trim(chair,-5.521,4.219,v+s*.985,1.019,.367,.116,steel)
       }
       trim(chair,-6.103,5.667,v,.086,1.65,2.614,ink);
       trim(chair,-6.043,5.667,v,.045,1.461,2.409,paint);
       for(let k=0;k<6;k++){
         const color=[light,brass,0xde5839,0x1d2430,0x22918e,0x3e89dc][k];
         trim(chair,-6.01,5.667+sin(k*.74+i)*.383,v+(k-2.5)*.361,.061,.286,.286,color,0,0,0,greens)
       }
       pool(q,suite,-1.448,v,i)
    }
 }
 function build(){
   for(const q of halls)buildHall(q);
   for(const q of street)ping(q)
 }
 function mount(extra){
   for(const q of halls){
      const {point}=frame(q),door=point(0,5.81),land=point(0,8.65),eye=point(1.55,18.67);
      const d=extra(q.id,'pool',q.name,q.short,door.x,door.z,land.x,land.z,q.address+' · 进门右转上二楼',()=>q.tables.some(liveStop));
      d.clubEntrance=true;d.yaw=-q.a;d.pitch=.018;
      d.shot=[eye.x,eye.z,6.46,door.x,door.z,3.182,54]
   }
   for(const q of street){
      const p=q.table;if(!p)continue;
      const d=extra(q.id,'ping',p.title,q.road+' · 乒乓',p.x,p.z,p.px,p.pz,'街边球台 · 面向球网发球',()=>liveStop(p));
      d.target=p.o;d.yaw=-q.a
   }
 }
 function drawMap(g,x,z,s,w,h,alpha=1){
   if(alpha<=0)return;
   for(const q of halls){
     if(abs(x-q.x)>w/(2*s)+10||abs(z-q.z)>h/(2*s)+10)continue;
     g.save();g.globalAlpha*=alpha;g.translate(q.x,q.z);g.rotate(-q.a);
     g.fillStyle='#78919d';g.fillRect(-6.4,-5.8,12.8,11.6);
     g.strokeStyle='#152e39c9';g.lineWidth=.65;g.strokeRect(-6.4,-5.8,12.8,11.6);
     if(s>=2){
       g.fillStyle='#ffde88';g.fillRect(-1.2,5.06,2.4,1.32);
       g.fillStyle='#304f5f';g.fillRect(3.34,-3.72,2.83,7.18);
       g.fillStyle='#9dc8d7';
       for(let j=0;j<8;j++)g.fillRect(3.55,-3.41+.867*j,2.43,.236);
       g.fillStyle='#155343';g.strokeStyle='#afffd5';g.lineWidth=.159;
       for(let i=0;i<q.tables.length;i++)if(liveStop(q.tables[i])){
          const v=i?1.79:-2.366;
          g.fillRect(-2.913,v,2.93,1.657);g.strokeRect(-2.913,v,2.93,1.657)
       }
     }
     g.restore()
   }
 }
 return {build,mount,near,halls,street,drawMap}
})();
