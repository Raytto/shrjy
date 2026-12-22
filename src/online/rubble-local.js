// Offline saves contain sparse structural changes, never room ownership,
// live physics bodies, or transient particle buffers.
function localSites(){
 const rows=[];
 if(!recordLocal||network)return rows;
 for(const j of jobs.values()){
   if(!j.seen.size&&!j.lot&&!j.fall)continue;
   const row={k:j.k,x:j.x,z:j.z,d:[...j.seen]};
   if(j.b)row.building=[j.b.x,j.b.z,j.b.levels];
   if(j.fall)row.f=j.fall;
   if(j.lot){
     let total=0;
     row.d=[];row.cuts=[];
     for(const {amount,mark,at} of j.lot.hits){
       total+=amount;row.d.push(total*j.lot.step+mark);
       if(at)row.cuts.push([total,round(at.x*50),round(at.y*50),round(at.z*50)])
     }
   }
   rows.push(row)
 }
 return rows
}
function loadSite(row){
 if(!recordLocal||network||!row||typeof row.k!=='string'||row.k.length>96||
   ![row.x,row.z].every(Number.isFinite)||!Array.isArray(row.d)||!row.d.every(Number.isSafeInteger))return false;
 if(row.building){
   // A moved or removed building must not pass damage on to its neighbour.
   const [x,z,levels]=row.building,b=houses[Number(row.k.slice(1))];
   if(!b||abs(b.x-x)>.01||abs(b.z-z)>.01||b.levels!==levels)return false
 }
 const j=site(row.k,row.x,row.z);
 if(!j)return false;
 ++remote;
 try{
   if(row.cuts)Lots.receive(j,{initial:true,d:row.d,cuts:row.cuts});
   else{
     const p=V(j.x,.83,j.z);
     if(row.d.length)replay(j,row.d,p,true);
     if(row.f){fall(j,row.f,p,true);j.fall=row.f}
   }
   return true
 }finally{--remote}
}
