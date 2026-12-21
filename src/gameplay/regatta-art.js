// Jinjiang Challenge. The chart supplies every post, launch, landing and
// navigation target. These instances never become physical obstacles.
const RegattaArt=(()=>{
 const frame=M(),boards=[],clerks=[];
 const navy=0x103245,teal=0x087e82,mint=0x56e1cd,cream=0xfff8e3,
       amber=0xffbd31,orange=0xff6024,steel=0xb2cad1;
 const sides=[-1,1];
 const box=(x,y,z,w,h,d,c,t=5,pitch=0,roll=0,batch=dyn)=>
   model(frame,x,y,z,w,h,d,c,t,0,pitch,roll,batch);

 // One reusable two-panel sign per pier. Only refresh the canvas on a
 // language/input change. The normal dynamic batch reset hides both sides
 // on a camera cut, a restart, a warp or a change to another activity.
 function sign(i,q){
   let face=boards[i];
   if(!face){
     const sheet=document.createElement('canvas');sheet.width=768;sheet.height=352;
     const map=new T.CanvasTexture(sheet);map.colorSpace=T.NoColorSpace;
     const pos=[],uv=[],index=[];
     function panel(w,h,y,z,lo,hi,side){
       const base=pos.length/3;
       for(let j=0;j<4;j++){
         const sx=j===1||j===2?1:-1,sy=j>1?1:-1;
         pos.push(side*sx*w/2,y+sy*h/2,z);
         uv.push(sx>0?.998:.002,1-(sy>0?lo:hi)/352)
       }
       index.push(base,base+1,base+2,base,base+2,base+3)
     }
     panel(2.72,.52,2.225,.965,1,147,1);
     panel(2.72,.52,2.225,-.965,1,147,-1);
     panel(2.02,.54,.515,.855,150,351,1);
     const geom=new T.BufferGeometry();
     geom.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
     geom.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
     geom.setIndex(index);
     const batch=new Batch(geom,1,true,false,false,new T.MeshBasicMaterial({map,toneMapped:false}));
     geom.dispose();face=boards[i]={sheet,map,batch,key:''}
   }
   const en=window.parkLanguage.en,key=+en+'-'+(+touchUI)+'-'+(+padActive);
   if(key!==face.key){
     const g=face.sheet.getContext('2d'),ink='#083245',gold='#ffbd39',white='#fff8e5';
     const label=(text,x,y,size,color,width)=>{
       g.fillStyle=color;g.font='900 '+size+'px "Microsoft YaHei UI",sans-serif';
       g.fillText(text,x,y,width)
     };
     g.fillStyle=ink;g.fillRect(0,0,768,352);
     g.fillStyle=gold;g.fillRect(0,0,131,148);
     g.textBaseline='middle';g.textAlign='center';
     label('0'+(i+1),65,66,88,ink,119);
     label('JINJIANG',65,122,20,ink,114);
     const title=['Lotus Bridge','River Weave','Jinshang Sprint'][i];
     label(en?'SPEEDBOAT  /  '+title:q.name,450,48,en?48:57,white,592);
     const action=touchUI?(en?'Tap Interact to register':'走近后点互动报名'):
       padActive?(en?'Interact to register':'走近后互动报名'):(en?'Approach and press E':'走近后按 E 报名');
     label(action,450,114,38,'#74f7de',575);
     const {entry,rental,fee,prizes}=regattaRules();
     g.fillStyle=gold;g.fillRect(0,149,768,8);
     label((en?'Entry ':'报名 ')+entry+(en?' + Boat ':' + 租艇 ')+rental+' = ¥'+fee,384,209,57,white,721);
     label((en?'Prizes  ':'前三名奖金  ')+prizes.map(n=>'¥'+n).join(' / '),384,300,47,gold,717);
     face.key=key;face.map.needsUpdate=true
   }
   face.batch.add(frame)
 }

 function buoyRing(x,y,z,r){
   for(let j=0;j<16;j++){
     const t=TAU*j/16;
     box(x+cos(t)*r,y+sin(t)*r,z,r*.4,r*.42,r*.46,j%4===0?cream:orange,5,0,t)
   }
 }
 function checker(x,y,z,w,h,n){
   const pitch=w/n;
   for(let j=0;j<n;j++)for(let k=0;k<2;k++){
     box(x+(j-(n-1)*.5)*pitch,y+(k-.5)*h*.5,z,pitch+.002,h*.5+.003,.075,
       (j+k)%2?cream:navy,(j+k)%2?7:5)
   }
 }
 function kiosk(q,i,d){
   const {x,y,z,a}=q.origin,u=sin(a),v=cos(a);
   const X=x+u*1.69,Z=z-v*1.69;
   trs(frame,X,y,Z,1,1,1,-a);
   // Pitched sailcloth, aluminium struts, folding counter and end pennant.
   for(const k of sides){
     box(0,2.608,k*.486,3.07,.074,1.11,teal,5,k*.347);
     box(0,2.233,k*.91,2.83,.564,.079,navy);
     box(0,1.966,k*.918,2.88,.045,.092,amber,7);
     for(const j of sides){
       box(k*1.29,1.209,j*.745,.085,2.418,.085,steel);
       box(k*1.29,.079,j*.745,.277,.158,.277,navy);
       box(k*1.253,2.65,j*.471,.169,.061,1.1,cream,5,j*.347)
     }
   }
   box(0,2.801,0,3.14,.09,.122,amber);
   box(0,.497,.51,2.18,.742,.644,navy);
   box(0,.907,.51,2.31,.104,.739,cream);
   box(0,.13,.51,2.25,.069,.711,teal);
   box(-1.52,1.62,0,.055,3.24,.055,steel);
   box(-1.52,.111,0,.31,.222,.31,navy);
   checker(-1.935,2.94,0,.81,.46,4);
   if(d>73)return;
   sign(i,q);
   if(d>38)return;
   for(const k of sides){
     box(k*.65,2.024,.371,.95,.043,.095,0xffe8bb,7);
     box(k*1.175,.776,.456,.066,.354,.055,steel);
     buoyRing(k*1.174,.865,.715,.231)
   }
   // A check-in tablet, its kickstand and a pile of numbered race bibs.
   box(.402,1.101,.54,.425,.268,.044,navy,5,-.26);
   box(.402,1.105,.556,.372,.216,.031,mint,7,-.26);
   box(.402,1.052,.41,.115,.22,.038,steel,5,.5);
   box(-.55,.98,.51,.359,.049,.239,amber);
   box(-.55,1.009,.51,.34,.018,.222,cream);
   for(let j=0;j<4;j++)box(-.669+.079*j,1.021,.51,.046,.007,.113,teal);
   const clerk=clerks[i]??={id:65060+i,styleId:65060+i,type:'citizen',palette:teal,
      variant:(i+1)%6,x:X-u*.14,y,z:Z+v*.14,a:-a,speed:0,look:0,tilt:0,down:0};
   clerk.step=sim*2.6;clerk.wave=d>4&&d<15&&sin(sim*1.82)>0?1:0;
   personMesh(clerk);
   if(!vehicle)InteractFX.spot(x,y,z,a,1.05,d<q.origin.r,1)
 }
 function shoreFinish(q,car){
   const [x,y,z,a]=q.exit;
   if(hypot(x-car.x,z-car.z)>85)return;
   trs(frame,x+sin(a)*4.2,y,z-cos(a)*4.2,1,1,1,-a);
   for(const k of sides){
     box(k*1.38,1.49,0,.071,2.98,.071,steel);
     box(k*1.38,.124,0,.46,.248,.46,navy);
     box(k*1.38,2.96,0,.154,.155,.154,amber,7)
   }
   box(0,2.323,0,2.86,.061,.142,orange,7);
   checker(0,2.61,0,2.74,.503,10);
   buoyRing(1.38,1.33,.088,.285)
 }

 function gateAt(p,w,on,finish,missed,distance){
   const color=missed?0xff5626:finish?orange:on?amber:teal;
   const bob=.038*sin(sim*2.25+p.x*.24),h=on?3.09:2.23;
   // The high contrast pennant grows at range, but the actual pair of
   // posts and their timing plane do not move or change width.
   const scale=1+clamp((distance-21)/72)*1.28;
   trs(frame,p.x,p.y+bob,p.z,1,1,1,-p.a);
   for(const k of sides){
     // A striped inflatable skirt sits outside the timing pole. The
     // inboard edge of each pole agrees with the server's 12 cm margin.
     const x=k*w,b=x+k*.34;
     box(b,.123,0,.93,.412,.93,color,5,0,0,wheel);
     box(b,.08,0,.958,.106,.958,cream,5,0,0,wheel);
     box(b,.362,0,.654,.154,.654,color,5,0,0,wheel);
     box(x,h*.5,0,.226,h,.226,color,on?7:5,0,0,wheel);
     box(x,h+.1,0,.328,.212,.328,on?cream:mint,7,0,0,wheel);
     if(!on)continue;
     for(let j=0;j<3;j++){
       box(x,.68+j*.59,0,.23,.213,.23,cream,7,0,0,wheel);
       box(x+k*.215,.68+j*.59,0,.21,.215,.096,color,7,0,.48*k)
     }
     for(const t of sides){
       const u=x-k*.836*scale,y=h-.56+t*.201*scale;
       box(u,y,-.096,.94*scale,.292*scale,.137,navy,5,0,t*k*.57,drops);
       box(u,y,.041,.883*scale,.181*scale,.175,missed?color:cream,7,0,t*k*.57,drops)
     }
     box(x+k*.329*scale,h-.55,0,.388*scale,.934,.097,color,7)
   }
   if(!on)return;
   if(finish){
     checker(0,h+.438,0,2*w+.19,.724,32);
     box(0,h+.885,0,2*w+.35,.104,.177,orange,7)
   }
   // Dashes float just above the moving waterline. Keep the middle free
   // of a solid gantry and preserve the view of the next turn.
   for(let j=-7;j<=7;j++)box(w*j/8,.053,0,w*.086,.038,.155,
      (floor(sim*5)+j)%4?color:cream,7,0,0,drops)
 }
 function channel(q,s,car){
   for(const [from,to] of q.passages){
     if(to<s-8||from>s+157)continue;
     // Low side lights trace the opening rather than another timing gate.
     for(let d=from;d<=to;d+=6){
       const p=q.line[clamp(round(d/q.length*(q.line.length-1)),0,q.line.length-1)];
       if(hypot(p[0]-car.x,p[2]-car.z)>165)continue;
       for(const side of sides){
         const r=side*min(7.7,p[side<0?4:5]-.06);
         drops.add(trs(m1,p[0]+r*cos(p[3]),p[1]+.125,p[2]+r*sin(p[3]),.221,.089,4.34,-p[3]),mint,7)
       }
     }
   }
 }
 function crossing(r,g){
   const p=r.me,c=r.car;
   if(!r.online||p.awaitingGate!==p.marker||!(sim<p.awaitingUntil))return false;
   const d=(c.x-g.x)*sin(g.a)-(c.z-g.z)*cos(g.a);
   return d>=0&&d<=7
 }
 function nav(r){
   const {course:q,car:c,me:p}=r,n=p.next,g=q.gates[n];
   const en=window.parkLanguage.en;
   if(!g)return {cue:en?'⚑ Finish':'⚑ 冲线',distance:0,warning:false};
   const distance=round(blip(g,c)),delta=ang(c.a,atan2(g.x-c.x,c.z-g.z));
   const past=(c.x-g.x)*sin(g.a)-(c.z-g.z)*cos(g.a);
   // Hold a neutral cue after a plausible local crossing. Only a room
   // update may advance the marker or reveal a successful finish.
   if(crossing(r,g))return {cue:en?'Checking':'核对中',distance:0,warning:false};
   if(p.offRoute&&past<-.1)return {cue:en?'↶ Channel':'↶ 回航道',distance,warning:true};
   if(p.offRoute||past>0)return {cue:en?'↶ Retry':'↶ 折返补门',distance,warning:true};
   if(abs(delta)>1.78)return {cue:en?'↶ Turn back':'↶ 掉头',distance,warning:true};
   if(n===q.gates.length-1)return {cue:en?'⚑ Finish':'⚑ 冲线',distance,warning:false};
   // Aim ahead along the channel. A straight bearing to the gate can
   // point straight through a pier on the diagonal underpass.
   const target=q.at(min(g.s,max(0,p.s)+clamp(1.15*abs(c.sp),15,30)));
   const err=ang(c.a,atan2(target.x-c.x,c.z-target.z));
   return {cue:err<-.14?(en?'↰ Left':'↰ 左转'):err>.14?(en?'↱ Right':'↱ 右转'):
     en?'↑ Ahead':'↑ 直行',distance,warning:abs(err)>.43}
 }
 function draw(tracks,r){
   const car=r?.car||vehicle||player;
   if(!car||!tracks.length)return;
   if(!r){
     for(const [i,q] of tracks.entries()){
       const d=blip(q.origin,car);
       if(d<123&&abs(car.y-q.origin.y)<38)kiosk(q,i,d)
     }
     shoreFinish(tracks.at(-1),car);
     return
   }
   if(!r.course?.water||r.finished)return;
   const q=r.course,n=r.me.next,s=r.me.s,g=q.gates[n];
   if(!g)return;
   const missed=r.me.offRoute&&!crossing(r,g);
   for(let i=n;i<min(n+2,q.gates.length);i++){
     const p=q.gates[i],distance=blip(p,car);
     if(distance<228)gateAt(p,p.w,i===n,i===q.gates.length-1,i===n&&missed,distance)
   }
   if(missed){
     const p=q.at(max(0,g.s-17));
     rallyArrow(p.x,p.y+.142,p.z,p.a,1.7,orange);
     for(const d of [-9,-4,1])rallyArrow(g.x+sin(g.a)*d,g.y+.137,g.z-cos(g.a)*d,g.a,1.3,cream)
   }else{
     channel(q,s,car);
     const last=min(q.length,g.s+8,s+105);
     for(let j=ceil((s+5)/8);j*8<last;j++){
       const p=q.at(j*8);
       rallyArrow(p.x,p.y+.102,p.z,p.a,1.155,j%4===floor(sim*6)%4?cream:mint)
     }
   }
 }
 return {draw,nav}
})();
