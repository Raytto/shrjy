 // Run the same model builder against a collector only on a real strike.
 // Keep the original slats, posts, wheels and canopies in their world poses,
 // then pass them through the building fracture and rigid fragment solver.
 function scatter(set,part,p,vx,vz){
   const {o,id,area}=set;
   if(PropDebris.far(o.x,o.z))return;
   const rows=[],local=M(),speed=hypot(vx,vz);
   function emit(frame,x,y,z,w,h,d,c,t=0,a=0,pitch=0,roll=0,batch=dyn){
     const l=max(w,h,d);
     if(l<.105||min(w,h,d)<.009)return;
     const m=M().multiplyMatrices(frame,trs(local,x,y,z,w,h,d,a,pitch,roll));
     const metal=t===4||batch===wheel||c===0x263c45||c===0x2b4047||c===0x64777c;
     rows.push({m,B:{g:batch.g},c,t,metal,rank:l*.071+w*h+w*d+h*d})
   }
   emit.part=part;
   // Medium detail keeps small plates and cookware, but omits animated
   // steam, lettering, held food and other non-physical visual effects.
   if(o.entry||o.pack)CityLife.market.scatter(o,24**2,set.paint,emit);
   else set.paint(o,24**2,emit);
   rows.sort((a,b)=>b.rank-a.rank);
   const edge=budget.tier<=1?20:budget.tier<=3?29:38;
   const force=clamp(2.2+speed*.222,2.6,11);
   const source={x:o.x,y:o.y+.52,z:o.z,type:part?'chair':'bench',draw:rows};
   const saved=seed;
   seed=(Math.imul(id,2246822519)^Math.imul(area+1,123733)^part)>>>0;
   try{
     for(let i=0;i<min(edge,rows.length);i++){
       const row=rows[i];source.fracture=row.metal?'metal':'wood';
       SourceCut.row(source,row,p,force,false,false,true,null,b=>{
         const drive=min(.35,12/max(1,speed));
         b.vx+=vx*drive;b.vz+=vz*drive;
         b.vy=clamp(b.vy*.81+speed*.058,1,8.41);
         b.life=min(b.life,13+9*rnd());
         b.streetFixture=id
       })
     }
     Shatter.dust(source,false,false);
     TownSound.material(p,force,o.vendor?'metal':'wood')
   }finally{seed=saved}
 }
