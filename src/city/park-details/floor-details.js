 // Collidable entrance floors are 28 mm deep and split into separate destructible modules.
 // The mat is attached to the entrance panel. No visual grass or puddles inside the lobby.
 function entryFloors(b,east){
   const f=frame(b,0,0),{part,box}=f;
   const slab=(x,z,w,d,tone=0xc6bdaf)=>{
     const o=part('floor',.013,w,.028,d,tone,x,z);
     box(o,x,.013,z,w,.028,d,tone,48);
     const blocks=ceil(w/1.06),rows=ceil(d/1.07);
     for(let k=1;k<blocks;k++)box(o,x+w*(k/blocks-.5),.027,z,.011,.007,d,0x8d8b86);
     for(let j=1;j<rows;j++)box(o,x,.027,z+d*(j/rows-.5),w,.007,.011,0x8d8b86);
     return o
   };
   if(east){
      for(let i=-1;i<=1;i++){
         const x=i*2.51,o=slab(x,0,2.515,3.471,i===0?0xc4c0b6:0xb7b9b4);
         if(i===-1){
           box(o,x,.039,.049,2.371,.018,1.411,0x31444e);
           for(let s of [-1,1])box(o,x,.051,.049+s*.634,2.37,.012,.047,0xf1bb66)
         }
         for(let s of [-1,1])box(o,x,.04,s*1.621,2.512,.017,.121,0x62717a);
      }
   }else{
      for(let i=-1;i<=1;i++){
        const o=slab(-2.65,i*3.654,3.14,3.658,0xbbb8a8);
        if(i===1){
          box(o,-2.643,.04,2.713,2.017,.019,1.928,0x35535e,4);
          for(let s of [-1,1])box(o,-2.643+s*.949,.053,2.713,.039,.01,1.902,0x7ca9a4)
        }
      }
      for(let s of [-1,1]){
        const o=slab(.259,s*4.097,2.681,3.092),q=slab(2.906,s*4.097,2.607,3.092);
        box(o,-.015,.041,s*4.827,1.97,.023,1.444,0x304650);
        box(o,-.015,.055,s*4.248,1.956,.013,.058,0xe8b36b);
        box(q,2.906,.041,s*2.661,2.605,.02,.154,0x79766a)
      }
      const o=slab(.16,0,2.478,2.758,0xc2b6a5);
      for(let s of [-1,1])box(o,.116,.036,1.283*s,2.391,.019,.097,0xb48a5b)
   }
 }
 // The open pilotis in C use the same original footprint as the first floor.
 function ribbonFloors(){
   for(const b of houses){
     if(b.kind!=='campusRibbon'&&!(b.kind==='campusTower'&&/^软件园 (?:C1[012]$|[DC]1 · )/.test(b.name)))continue;
     const n=ceil(b.w/3.65),w=b.w/n,depth=b.d-.197,{part,box}=frame(b,0,0);
     for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*w,o=part('floor',.014,w,.032,depth,0xada59e,x,0);
       box(o,x,.014,0,w,.032,depth,0xada59e,48);
       box(o,x,.034,0,.015,.011,depth,0x807a77)
     }
   }
 }
 // Narrow wayfinding signs hang under the entrance canopy, above the walking clearance.
 function directions(b,u,v,a,id,where){
   const {part,box}=frame(b,u,v,a),o=part('trim',2.347,1.598,.434,.102,iron);
   box(o,0,2.339,0,1.59,.417,.097,0x153547);
   for(let s of [-1,1]){
      box(o,0,2.339,s*.056,1.044,.364,.027,0xffffff,id,0,0,s===1?0:PI);
      const p=.634*where;
      box(o,p,2.33,.061*s,.188,.045,.029,0xffde93,7);
      for(let d of [-1,1])box(o,p+.031*where,2.33+.043*d,.061*s,.136,.042,.029,0xffde93,7,-where*d*.829)
   }
   for(let w of [-.5,.5])box(o,w,2.583,0,.036,.114,.051,coal)
 }
