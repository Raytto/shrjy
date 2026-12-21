// Directions live in the player's world. Nothing here touches steering, actual road
// geometry, damage, the current vehicle or the player's route choice.
const StreetNav=(()=>{
 const metres=d=>d>=1000?(d/1000).toFixed(1)+' km':round(d)+' m';
 let laid=0,seenRoad='',last=null,roadInfo=null;
 const blocked=()=>race||vehicle&&typeof RideEvents!=='undefined'&&RideEvents.busy(vehicle);
 function leg(node){
    return node.edge?.r||node.road
 }
 function lanes(a,r,x,z){
    if(!r||r.oneway)return 0;
    if(r.kind==='avenue'){
       // Guide new drivers on the surface lanes. Keep existing through traffic
       // on its own side of the planted verge.
       const v=abs(a.x-RoadReal.avenueX(a.z));
       return v>=2.2&&v<18.2&&a.edge?(v<6?4.4:v<9.75?7.95:v<13.4?11.5:15.05):24.6
    }
    if(r.id==='grandentry')return 1.1;
    if(r.id==='skpw'||r.id==='skps')return 1.93;
    let w=r.drive||r.width*.77||6;
    return r.kind==='park'?w*.22:clamp(w*.25,1.23,5.1)
 }
 function layout(plan,c){
    const pts=plan.pts,steps=[];let travelled=0;
    for(let i=1;i<pts.length&&travelled<162;i++){
       const p=pts[i-1],q=pts[i],dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz);
       if(d<.15)continue;
       const u=dx/d,v=dz/d,r=leg(p),a=steps[steps.length-1];
       let w=lanes(p,r,u,v);
       if(r?.id==='avenue'){
         const off=(c.x-RoadReal.avenueX(c.z))*-Math.sign(v);
         if(a?.r?.id==='avenue')w=a.w;
         else if(off>1.8&&off<18.2&&travelled<12)w=clamp(4.4+round((off-4.4)/3.55)*3.55,4.4,15.05)
       }
       const dot=a?u*a.u+v*a.v:1;
       let step={low:p.y,high:q.y,x:p.x-v*w,z:p.z+u*w,X:q.x-v*w,Z:q.z+u*w,u,v,r,d,w,turn:0};
       if(a){
          const det=a.u*v-a.v*u;
          if(abs(det)>.11&&dot>-.84){
             const back=((step.x-a.X)*v-(step.z-a.Z)*u)/det;
             const into=((step.x-a.X)*a.v-(step.z-a.Z)*a.u)/det;
             if(abs(back)<min(45,a.d*.85+1)&&abs(into)<min(45,d*.85+1)){
               a.X=step.x=(a.X+back*a.u);
               a.Z=step.z=(a.Z+back*a.v)
             }
          }else if(dot>.93){
             const x=(step.x+a.X)*.5,z=(step.z+a.Z)*.5;
             a.X=step.x=x;a.Z=step.z=z
          }
          if(dot<.7)step.turn=det<0?-1:1;
          if(plan.action&&plan.corner===p)step.turn=plan.action.side||1
       }
       steps.push(step);travelled+=d
    }
    for(let q of steps){
       const d=q.d=hypot(q.X-q.x,q.Z-q.z)||.01;
       q.u=(q.X-q.x)/d;q.v=(q.Z-q.z)/d
    }
    return steps
 }
 function arrow(x,z,h,dx,dz,size,color,highlight){
    const yaw=-atan2(dx,-dz);
    for(let k of [-1,1]){
       dyn.add(trs(m1,x+(-dz*k*.417-dx*.38)*size,h,z+(dx*k*.417-dz*.38)*size,.232*size,.044,1.176*size,yaw+k*.792),color,7);
       if(highlight)dyn.add(trs(m1,x+(-dz*k*.361-dx*1.01)*size,h,z+(dx*k*.361-dz*1.01)*size,.136*size,.045,1.037*size,yaw+k*.792),0xffffdf,7)
    }
 }
 function draw(){
   laid=0;
   if(pin<0||gate||viewer||director||mutedUI||blocked()||!vehicle||vehicle.rig)return;
   const path=RouteLine.update(),c=vehicle,d=getMapPin();if(!path||!d)return;
   if(!d||!path)return;
   const final=hypot(c.x-d.a,c.z-d.b);
   if(final<119&&final>10){
      const y=d.feet??terrainDeck(d.a,d.b,max(c.y+1.4,2));
      if(abs(y-c.y)<9){
        for(let i=0;i<12;i++){
          const a=i*TAU/12,r=2.45+.061*sin(4.7*sim);
          dyn.add(trs(m1,d.a+r*sin(a),y+.106,d.b+r*cos(a),1.12,.056,.125,a),i%3?0xffd246:0xfffae5,7)
        }
      }
   }
   if(!path.pts.length||path.turn==='前方掉头'||c.soak>.38)return;
   if(path!==last){last=path;roadInfo=layout(path,c)}
   const road=roadInfo;
   let range=0,blink=sim*4.75;
   for(let j=0;j<road.length&&range<119;j++){
      const seg=road[j];if(seg.d<.18)continue;
      // Phase tied to the far end of each segment so the arrows stay on the ground.
      const gap=seg.r?.kind==='avenue'?13:9.6;
      const s0=seg.d%gap;
      for(let s=s0;s<seg.d&&range+s<118;s+=gap){
         const x=seg.x+seg.u*s,z=seg.z+seg.v*s,dd=hypot(x-c.x,z-c.z);
         if(dd>115||dd<4.87||abs(dd-range-s)>55)continue;
         const metro=(CDTerrain.plain(x,z)||seg.r?.survey||CDRoads.embedded(x,z))&&seg.low!=null&&seg.high!=null;
         const h=metro?mix(seg.low,seg.high,s/seg.d)+.058:terrainDeck(x,z,max(1.4,c.y+1.14));
         if(abs(h-c.y)>min(9,.23*dd+1.64)||!metro&&h<-.32)continue;
         const lit=sin(blink-(range+s)*.137)>.11,small=seg.r?.kind==='park';
         const turn=!!road[j+1]?.turn&&seg.d-s<24;
         arrow(x,z,h+.101,seg.u,seg.v,(small?.82:1.07)*(lit?1.03:.9),turn?0xffc44d:lit?0xaffff0:0x35dbc4,lit);
         laid++
      }
      range+=seg.d
   }
 }
 const shorten=word=>word.replace('世纪城新国际','新国际').replace('成都希尔顿酒店','希尔顿酒店').replace('天府软件园','软件园');
 function guide(plan,c){
    if(!vehicle||vehicle.rig||!plan.turn)return '';
    if(!plan.corner||plan.turn==='前方掉头')return plan.turn;
    const m=plan.turnMetres?round(plan.turnMetres):Number.parseInt(plan.turn);
    if(!Number.isFinite(m))return plan.turn;
    if(plan.action){
      const {name,prompt}=plan.action;
      const when=m<max(24,abs(c.sp)*1.6)?'前方':metres(m);
      return when+' '+prompt+(m<230&&name&&name.length<=7&&W>896&&!touchUI?' · '+name:'')
    }
    const left=plan.turn.endsWith('左转');
    const r=plan.corner.road,z=plan.corner.z,x=plan.corner.x;
    const road=CDRoads.displayName(r?.name||'');
    let name=shorten(road).split(' · ')[0];
    if(road.includes(' · ')&&plan.corner.next?.x>x)name=road.split(' · ')[1];
    const hot=m<max(26,abs(c.sp)*1.71);
    const line=(hot?'慢行 ':m>1100?metres(m)+' ':m+' m ')+(left?'↰ 左转':'↱ 右转');
    return m<182&&name&&name.length<=6&&W>896&&!touchUI?line+' · '+name:line
 }
 const sights=[
   [-86,182,68,'D4 · 红玻璃中庭'],[-23,141,77,'D7 · 斜列塔楼'],[-117,90,71,'D3 · 内庭'],[-22,38,89,'D6 · 滨河办公楼'],[-110,-37,72,'D2 · 内庭'],[-21,-73,81,'D5 · 斜列塔楼'],[-124,-125,78,'D1 · 海棠公寓'],
   [-399,-173,157,'软件园 C 区 · 折线屋顶'],[-441,-494,171,'软件园 B 区'],[-552,-725,160,'天府三街 · 软件园'],
   [-725,-981,223,'希顿国际 · 双塔'],[-521,-1310,184,'成达综合楼'],
   [-873,-1658,339,'皇庭国际 · 金色塔冠'],[-319,-1949,448,'世纪城会展群'],
   [-557,-2456,279,'桂溪生态公园'],[-517,-2942,225,'SKP · 生机之塔'],[-957,-3180,391,'环球中心 · 海浪屋顶'],
   [-475,352,242,'中国—欧洲中心'],[-669,1489,254,'蓝润置地广场'],[-430,1023,222,'远大购物中心 · A 馆'],[-444,1340,201,'远大购物中心 · B 馆'],
   [148,331,235,'锦江 · 马蹄莲桥'],[184,607,257,'远大海湾云锦'],[-1165,-806,229,'腾讯成都大厦']
 ];
 function insight(c){
    if(!c||c.rig||abs(c.sp)<4.3||blocked()||guard?.phase!=='ready'){seenRoad='';return ''}
    let result='',low=Infinity;
    for(let [x,z,r,n] of sights){
       let X=x-c.x,Z=z-c.z,p=X*sin(c.a)-Z*cos(c.a);
       if(p< -24||p>r||p>245)continue;
       let f=(X*X+Z*Z)/(r*r);if(f>1||f>=low)continue;
       let side=X*cos(c.a)+Z*sin(c.a);
       let loc=abs(side)<12?'前方':side<0?'左侧':'右侧';
       if(loc==='前方'&&p<0)continue;
       low=f;result=loc+'   /   '+n
    }
    seenRoad=result;
    return result
 }
 return {draw,insight,guide,blocked,metres,seen:()=>[laid,seenRoad]}
})();
