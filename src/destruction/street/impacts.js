 function breakProp(o,center,force,falling=false,quiet=false){
    if(o.shelter){
       if(o.streetTag)hidden++;
       if(!RubbleNet.remote)failSupport(o,center,force);
       return false
    }
    const tag=o.streetTag;if(!tag||falling)return false;
    const byCar=impact&&impact.o===o?impact:null;
    const eye=vehicle||player||camera.position;
    if(tag.live){tag.live.retired=true;tag.live=null}
    skyTime.paint=-1;shadowDirty=reflectDirty=true;hidden++;
    const p=camera.position;
    const far=min((o.x-eye.x)**2+(o.z-eye.z)**2,(o.x-p.x)**2+(o.z-p.z)**2)>max(84,budget.liveDistance)**2;
    if(!byCar&&(far||breakCount>210&&active.length>10))return false;
    let dx=byCar?byCar.dx:o.x-center.x,dz=byCar?byCar.dz:o.z-center.z;
    if(abs(dx)+abs(dz)<.031){dx=o.x-eye.x;dz=o.z-eye.z}
    if(abs(dx)+abs(dz)<.031){dx=1;dz=0}
    let direction=unit(dx,dz);
    const pole=lampKind.has(tag.kind);
    if(pole)direction=freeSide(o,direction[0],direction[1]);
    const power=clamp(byCar?byCar.strength:force*.068,.27,1),t={
       tag,dx:direction[0],dz:direction[1],power,age:0,pivot:tag.y0+.167,
       angle:.019,vel:.73+power*1.824,sx:0,sz:0,dip:0,rest:false,loose:false,bounces:0
    };
    if(!quiet||byCar||breakCount<15)react(t,power);
    if(pole){
       t.parts=split(tag);
       trim(active,1);active.push(t);tag.live=t;
       burst(t,o.x,t.pivot+.081,o.z,tag.kind==='sign'?'ground':'electric',byCar?9:5,true)
    }else furniture(t,center);
    return true
 }
 // The road solver has already decided whether the mounting yields.
 // A light knock can flex a lamp. Repeating it never loosens the base.
 function hit(o,p,dx,dz,force){
   const tag=o.streetTag;
   if(!force){
     if(!tag.live&&active.length<24){
       const t={tag,lean:true,pivot:tag.y0+.094,angle:0,dx,dz,sx:0,sz:0,dip:0,age:0,power:.25,
         amplitude:tag.kind==='signal'?.022:lampKind.has(tag.kind)?.056:tag.kind==='stop'?.033:.127};
       trim(active,1);mask(o,true);tag.live=t;active.push(t);react(t,.25);flicks++
     }
     return
   }
   impact={o,dx,dz,strength:clamp(force*.085,.29,1)};
   try{explodePiece(o,p,force,false,true,true)}finally{impact=null}
   if(o.dead)bumped++
 }
